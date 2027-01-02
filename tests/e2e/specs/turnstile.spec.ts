/**
 * Cloudflare Turnstile loads only when the contact form is near or in use
 * (src/ts/turnstile.ts), not on every page.
 *
 * Turnstile's script is replaced by a stub that records what the theme asks
 * of it, so nothing is fetched from Cloudflare and no form is submitted.
 * Needs Turnstile switched on in CF7 (Contact → Integration); wp-env sets
 * Cloudflare's test keys (.wp-env.json). Skipped on sites without it.
 */
import type { Page } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

const FORM = `<label class="measured-form__field">
	<span class="measured-form__label">Your name</span>
	[text* your-name placeholder "Your name"]
</label>

<div class="measured-form__actions">
	[submit class:measured-form__submit "Send message"]
</div>`;

const CLOUDFLARE = /challenges\.cloudflare\.com/;

// Stands in for Turnstile's api.js: records renders and resets, and fills
// in the response field as the real widget does.
const STUB = `
window.e2eTurnstile = { renders: [], resets: [] };
window.turnstile = {
	render( container, params ) {
		const input = document.createElement( 'input' );
		input.type = 'hidden';
		input.name = params[ 'response-field-name' ];
		input.value = 'e2e-token';
		container.append( input );
		window.e2eTurnstile.renders.push( params );
		return 'widget-' + window.e2eTurnstile.renders.length;
	},
	reset( id ) {
		window.e2eTurnstile.resets.push( id );
	},
};`;

type Recorded = {
	renders: Record< string, string | number >[];
	resets: string[];
};

let formId: number | undefined;
let fixture: FixturePage | undefined;
let requests: string[] = [];

test.beforeAll( async ( { requestUtils } ) => {
	const form: { id: number } = await requestUtils.rest( {
		method: 'POST',
		path: '/contact-form-7/v1/contact-forms',
		data: {
			context: 'save',
			title: 'E2E Turnstile form',
			form: FORM,
			mail: {
				recipient: 'e2e@example.invalid',
				subject: 'E2E',
				body: 'E2E',
			},
		},
	} );
	formId = form.id;

	// The form sits well below the first screen.
	fixture = await createFixturePage(
		requestUtils,
		'E2E Turnstile',
		'<!-- wp:spacer {"height":"4000px"} --><div style="height:4000px" aria-hidden="true" class="wp-block-spacer"></div><!-- /wp:spacer -->' +
			'<!-- wp:group {"className":"e2e-turnstile"} --><div class="wp-block-group e2e-turnstile">' +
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
	requests = [];
	await page.route( CLOUDFLARE, ( route ) => {
		requests.push( route.request().url() );
		return route.fulfill( {
			contentType: 'text/javascript',
			body: STUB,
		} );
	} );
	await page.goto( fixture!.path );

	const widgets = await page
		.locator( '.e2e-turnstile .cf-turnstile' )
		.count();
	test.skip( widgets === 0, 'Turnstile is not switched on in CF7' );
} );

const form = ( page: Page ) => page.locator( '.e2e-turnstile form' );

const recorded = ( page: Page ): Promise< Recorded | undefined > =>
	page.evaluate(
		() => ( window as unknown as { e2eTurnstile?: Recorded } ).e2eTurnstile
	);

test.describe( 'Turnstile', () => {
	test( 'is not downloaded while the form is far away', async ( {
		page,
	} ) => {
		// Enough time for an eager script to have been requested.
		await page.waitForTimeout( 1000 );
		expect( requests ).toEqual( [] );
	} );

	test( 'loads once the form comes near, with CF7’s settings', async ( {
		page,
	} ) => {
		await form( page ).scrollIntoViewIfNeeded();

		await expect.poll( () => requests.length ).toBe( 1 );
		expect( requests[ 0 ] ).toContain( 'render=explicit' );

		const widget = form( page ).locator( '.cf-turnstile' );
		await expect(
			widget.locator( 'input[name="_wpcf7_turnstile_response"]' )
		).toHaveValue( 'e2e-token' );

		const sitekey = await widget.getAttribute( 'data-sitekey' );
		const { renders } = ( await recorded( page ) )!;
		expect( renders ).toContainEqual(
			expect.objectContaining( {
				sitekey,
				'response-field-name': '_wpcf7_turnstile_response',
			} )
		);

		// Scrolling away and back doesn't load it again.
		await page.mouse.wheel( 0, -3000 );
		await form( page ).scrollIntoViewIfNeeded();
		await page.waitForTimeout( 300 );
		expect( requests ).toHaveLength( 1 );
	} );

	test( 'loads as soon as the form is used', async ( { page } ) => {
		// A press on the form, without scrolling to it.
		await form( page ).dispatchEvent( 'pointerdown' );

		await expect.poll( () => requests.length ).toBe( 1 );
	} );

	test( 'resets the widgets after each submission', async ( { page } ) => {
		await form( page ).scrollIntoViewIfNeeded();
		await expect
			.poll( async () => ( await recorded( page ) )?.renders.length )
			.toBeGreaterThan( 0 );

		// CF7's event after a submission, without submitting anything.
		await form( page ).evaluate( ( el ) =>
			el.dispatchEvent(
				new CustomEvent( 'wpcf7submit', { bubbles: true } )
			)
		);

		const { renders, resets } = ( await recorded( page ) )!;
		expect( resets ).toHaveLength( renders.length );
	} );
} );
