/**
 * Contact form: Contact Form 7 with the theme's floating labels
 * (src/scss/components/_contact-form.scss) and animated messages
 * (src/ts/contact-form.ts).
 *
 * The spec creates a real CF7 form (the markup from the README) on a page of
 * its own, so CF7's own front-end script runs as it does on the site. Only
 * the submission is faked: every request to CF7's feedback endpoint is
 * answered by the test, so nothing is validated or stored on the server and
 * no email is ever sent. Cloudflare Turnstile is blocked for the same reason.
 */
import type { Locator, Page, Route } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

const FORM = `<label class="measured-form__field">
	<span class="measured-form__label">Your name</span>
	[text* your-name autocomplete:name placeholder "Your name"]
</label>

<label class="measured-form__field">
	<span class="measured-form__label">Email address</span>
	[email* your-email autocomplete:email placeholder "Email address"]
</label>

<label class="measured-form__field">
	<span class="measured-form__label">Your message</span>
	[textarea your-message placeholder "Your message"]
</label>

<div class="measured-form__actions">
	[submit class:measured-form__submit "Send message"]
</div>`;

const FEEDBACK = /\/contact-form-7\/v1\/contact-forms\/\d+\/feedback(?:\?|$)/;
const NAME_ERROR = 'Please enter your name without links or email addresses.';
const INVALID = 'One or more fields have an error. Please check and try again.';
const SENT = 'Thank you for your message. It has been sent.';
const FAILED = 'There was an error trying to send your message.';

let formId: number | undefined;
let fixture: FixturePage | undefined;

test.beforeAll( async ( { requestUtils } ) => {
	const form: { id: number } = await requestUtils.rest( {
		method: 'POST',
		path: '/contact-form-7/v1/contact-forms',
		data: {
			// Without context "save", CF7 returns the form without storing it.
			context: 'save',
			title: 'E2E contact form',
			form: FORM,
			// Never used (submissions are faked), but never a real inbox.
			mail: {
				recipient: 'e2e@example.invalid',
				subject: 'E2E',
				body: 'E2E',
			},
		},
	} );
	formId = form.id;

	fixture = await createFixturePage(
		requestUtils,
		'E2E contact form',
		// A hero first keeps the form clear of the fixed header.
		'<!-- wp:measured/hero {"title":"E2E contact form","graphic":"none"} /-->' +
			'<!-- wp:group {"className":"e2e-contact"} --><div class="wp-block-group e2e-contact">' +
			`<!-- wp:shortcode -->[contact-form-7 id=${ formId }]<!-- /wp:shortcode -->` +
			'</div><!-- /wp:group -->'
	);
} );

test.afterAll( async ( { requestUtils } ) => {
	await deleteFixturePage( requestUtils, fixture );
	if ( formId ) {
		await requestUtils.rest( {
			method: 'DELETE',
			path: `/contact-form-7/v1/contact-forms/${ formId }`,
		} );
	}
} );

test.beforeEach( async ( { page } ) => {
	await page.route( /challenges\.cloudflare\.com/, ( route ) =>
		route.abort()
	);
	// Fail loudly if a submission ever gets past the test's own fakes.
	await page.route( FEEDBACK, ( route ) => route.abort( 'blockedbyclient' ) );
	await page.goto( fixture!.path );
} );

/**
 * The test's form (Local's footer has the site's real form too).
 * @param page
 */
const form = ( page: Page ) => page.locator( '.e2e-contact form.wpcf7-form' );

type Reply = {
	status: 'mail_sent' | 'validation_failed' | 'mail_failed';
	message: string;
	invalid?: Array< [ field: string, message: string ] >;
};

/**
 * Answer the next submission as CF7's feedback endpoint would.
 *
 * @param page  The page.
 * @param reply The answer.
 * @param gate  Optional promise to wait for before answering (to look at
 *              the form while it's sending).
 * @return `sent`: the submitted form data, once the form has been sent. (In
 *         an object: an async function can't return a bare promise.)
 */
async function answerNextSubmission(
	page: Page,
	reply: Reply,
	gate?: Promise< void >
): Promise< { sent: Promise< string > } > {
	const unitTag = await form( page )
		.locator( 'input[name="_wpcf7_unit_tag"]' )
		.inputValue();
	let resolveBody: ( body: string ) => void = () => undefined;
	const body = new Promise< string >( ( resolve ) => {
		resolveBody = resolve;
	} );

	await page.unroute( FEEDBACK );
	await page.route( FEEDBACK, async ( route: Route ) => {
		resolveBody( route.request().postData() ?? '' );
		await gate;
		await route.fulfill( {
			contentType: 'application/json',
			json: {
				contact_form_id: formId,
				status: reply.status,
				message: reply.message,
				posted_data_hash: '',
				into: `#${ unitTag }`,
				invalid_fields: ( reply.invalid ?? [] ).map(
					( [ field, message ] ) => ( {
						field,
						message,
						idref: null,
						error_id: `${ unitTag }-ve-${ field }`,
					} )
				),
			},
		} );
	} );

	return { sent: body };
}

async function fillIn( page: Page ): Promise< void > {
	await form( page )
		.getByRole( 'textbox', { name: 'Your name', exact: true } )
		.fill( 'Ada Lovelace' );
	await form( page )
		.getByRole( 'textbox', { name: 'Email address', exact: true } )
		.fill( 'ada@example.com' );
	await form( page )
		.getByRole( 'textbox', { name: 'Your message', exact: true } )
		.fill( 'Hello,\nwe would like a bar.' );
}

const submit = ( page: Page ) =>
	form( page ).getByRole( 'button', { name: 'Send message' } ).click();

/**
 * Whether a field's label is floated: centred on the field's top edge,
 * rather than inside the field.
 *
 * @param field The form control.
 */
async function isFloated( field: Locator ): Promise< boolean > {
	return field.evaluate( ( control ) => {
		const label = control
			.closest( '.measured-form__field' )!
			.querySelector( '.measured-form__label' )!;
		const l = label.getBoundingClientRect();
		const c = control.getBoundingClientRect();

		return Math.abs( l.top + l.height / 2 - c.top ) <= 3;
	} );
}

test.describe( 'Contact form', () => {
	test( 'each field is named by its label', async ( { page } ) => {
		for ( const label of [
			'Your name',
			'Email address',
			'Your message',
		] ) {
			await expect(
				form( page ).getByRole( 'textbox', {
					name: label,
					exact: true,
				} )
			).toBeVisible();
		}
		await expect(
			form( page ).getByRole( 'textbox', {
				name: 'Your name',
				exact: true,
			} )
		).toHaveAttribute( 'autocomplete', 'name' );
	} );

	test( 'labels float when a field is focused or filled', async ( {
		page,
	} ) => {
		const name = form( page ).getByRole( 'textbox', {
			name: 'Your name',
			exact: true,
		} );

		expect( await isFloated( name ) ).toBe( false );

		await name.focus();
		await expect.poll( () => isFloated( name ) ).toBe( true );

		// Filled: stays floated after leaving the field.
		await name.fill( 'Ada' );
		await name.blur();
		await expect.poll( () => isFloated( name ) ).toBe( true );

		// Emptied: goes back inside.
		await name.fill( '' );
		await name.blur();
		await expect.poll( () => isFloated( name ) ).toBe( false );
	} );

	test( 'shows field errors from the server', async ( { page } ) => {
		await fillIn( page );
		await answerNextSubmission( page, {
			status: 'validation_failed',
			message: INVALID,
			invalid: [ [ 'your-name', NAME_ERROR ] ],
		} );
		await submit( page );

		const name = form( page ).getByRole( 'textbox', {
			name: 'Your name',
			exact: true,
		} );
		await expect( name ).toHaveAttribute( 'aria-invalid', 'true' );
		// The error is announced with the field.
		await expect( name ).toHaveAccessibleDescription( NAME_ERROR );
		await expect(
			form( page ).locator( '.wpcf7-response-output' )
		).toHaveText( INVALID );
		// The other fields are fine.
		await expect(
			form( page ).getByRole( 'textbox', {
				name: 'Email address',
				exact: true,
			} )
		).toHaveAttribute( 'aria-invalid', 'false' );
	} );

	test( 'holds old errors while sending, then clears them', async ( {
		page,
	} ) => {
		await fillIn( page );
		await answerNextSubmission( page, {
			status: 'validation_failed',
			message: INVALID,
			invalid: [ [ 'your-name', NAME_ERROR ] ],
		} );
		await submit( page );
		await expect(
			form( page ).locator( '.wpcf7-not-valid-tip' )
		).toHaveText( NAME_ERROR );

		// Send again, and hold the reply to look at the form meanwhile.
		let release: () => void = () => undefined;
		const gate = new Promise< void >( ( resolve ) => {
			release = resolve;
		} );
		const { sent } = await answerNextSubmission(
			page,
			{ status: 'mail_sent', message: SENT },
			gate
		);
		await submit( page );

		// CF7 has removed the error; the theme leaves a dimmed copy in its
		// place (hidden from screen readers) so the form doesn't jump.
		await expect( form( page ) ).toHaveClass( /\bsubmitting\b/ );
		const ghost = form( page ).locator( '.measured-form__tip-ghost' );
		await expect( ghost ).toHaveText( NAME_ERROR );
		await expect( ghost ).toHaveAttribute( 'aria-hidden', 'true' );
		await expect
			.poll( () =>
				ghost.evaluate( ( el ) =>
					Number( getComputedStyle( el ).opacity )
				)
			)
			.toBeLessThan( 0.5 );

		// What was sent.
		expect( await sent ).toContain( 'Ada Lovelace' );

		release();

		await expect(
			form( page ).locator( '.wpcf7-response-output' )
		).toHaveText( SENT );
		await expect( ghost ).toHaveCount( 0 );
		await expect(
			form( page ).locator( '.wpcf7-not-valid-tip' )
		).toHaveCount( 0 );
		// Sent: the form is emptied and the labels go back inside.
		const name = form( page ).getByRole( 'textbox', {
			name: 'Your name',
			exact: true,
		} );
		await expect( name ).toHaveValue( '' );
		await expect( name ).toHaveAttribute( 'aria-invalid', 'false' );
		await expect.poll( () => isFloated( name ) ).toBe( false );
	} );

	test( 'keeps what was typed if sending fails', async ( { page } ) => {
		await fillIn( page );
		await answerNextSubmission( page, {
			status: 'mail_failed',
			message: FAILED,
		} );
		await submit( page );

		await expect(
			form( page ).locator( '.wpcf7-response-output' )
		).toHaveText( FAILED );
		await expect( form( page ) ).toHaveClass( /\bfailed\b/ );
		await expect(
			form( page ).getByRole( 'textbox', {
				name: 'Your name',
				exact: true,
			} )
		).toHaveValue( 'Ada Lovelace' );
	} );

	test.describe( 'with reduced motion', () => {
		test.use( { contextOptions: { reducedMotion: 'reduce' } } );

		test( 'nothing moves: messages and labels change in place', async ( {
			page,
		} ) => {
			await fillIn( page );
			await answerNextSubmission( page, {
				status: 'validation_failed',
				message: INVALID,
				invalid: [ [ 'your-name', NAME_ERROR ] ],
			} );
			await submit( page );
			await expect(
				form( page ).locator( '.wpcf7-not-valid-tip' )
			).toBeVisible();

			// No scripted animations (src/ts/contact-form.ts) and no CSS
			// transitions that move anything; colour fades are fine.
			const moving = await form( page ).evaluate( ( el ) =>
				el
					.getAnimations( { subtree: true } )
					.filter(
						( animation ) =>
							! ( animation instanceof CSSTransition ) ||
							[ 'transform', 'translate', 'height' ].includes(
								animation.transitionProperty
							)
					)
					.map( ( animation ) => animation.constructor.name )
			);
			expect( moving ).toEqual( [] );
		} );
	} );
} );
