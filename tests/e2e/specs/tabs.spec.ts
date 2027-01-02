/**
 * Tabs (src/blocks/tabs): the WAI-ARIA tabs pattern.
 *
 * - One tab is selected and in the Tab order; its panel alone is shown.
 * - Click, Left / Right (wrapping) and Home / End switch tabs; focus follows.
 * - A link to a panel's id opens that tab, on load and on hash change, and
 *   switching tabs updates the address.
 * - Ids are unique when two Tabs blocks share a label.
 * - Without JavaScript every panel shows, with its title, and the tab list
 *   is hidden.
 */
import type { Page } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

const tab = ( label: string, body: string ) =>
	`<!-- wp:measured/tab {"label":"${ label }"} -->` +
	`<!-- wp:paragraph --><p>${ body }</p><!-- /wp:paragraph -->` +
	`<!-- /wp:measured/tab -->`;

const CONTENT =
	// A hero first, as on the Terms and privacy page: it keeps the tabs
	// clear of the fixed site header.
	`<!-- wp:measured/hero {"title":"E2E tabs","graphic":"none"} /-->` +
	`<!-- wp:measured/tabs -->` +
	tab(
		'Terms',
		'Terms body. See the <a href="#cookies">cookie policy</a>.'
	) +
	tab( 'Privacy policy', 'Privacy body.' ) +
	tab( 'Cookies', 'Cookies body.' ) +
	`<!-- /wp:measured/tabs -->` +
	// A second block reusing a label, to check ids stay unique.
	`<!-- wp:measured/tabs -->` +
	tab( 'Terms', 'Second terms body.' ) +
	tab( 'FAQs', 'FAQs body.' ) +
	`<!-- /wp:measured/tabs -->`;

let fixture: FixturePage | undefined;

test.beforeAll( async ( { requestUtils } ) => {
	fixture = await createFixturePage( requestUtils, 'E2E tabs', CONTENT );
} );

test.afterAll( async ( { requestUtils } ) => {
	await deleteFixturePage( requestUtils, fixture );
} );

/**
 * The first Tabs block on the page.
 * @param page
 */
const first = ( page: Page ) => page.locator( '.measured-tabs' ).first();

/**
 * Expect exactly this tab (of the first block) to be open.
 *
 * @param page  The page.
 * @param label The tab's label.
 */
async function expectOpen( page: Page, label: string ): Promise< void > {
	const tabs = first( page ).getByRole( 'tab' );

	for ( const other of await tabs.all() ) {
		const selected = ( await other.textContent() ) === label;
		await expect( other ).toHaveAttribute(
			'aria-selected',
			String( selected )
		);
		await expect( other ).toHaveAttribute(
			'tabindex',
			selected ? '0' : '-1'
		);
	}

	// Only the open tab's panel is shown, and it's labelled by that tab.
	const panel = first( page ).getByRole( 'tabpanel' );
	await expect( panel ).toHaveCount( 1 );
	await expect( panel ).toHaveAccessibleName( label );
}

test.describe( 'Tabs', () => {
	test( 'the first tab starts open', async ( { page } ) => {
		await page.goto( fixture!.path );

		await expect( first( page ).getByRole( 'tablist' ) ).toBeVisible();
		await expectOpen( page, 'Terms' );
		await expect( first( page ).getByRole( 'tabpanel' ) ).toContainText(
			'Terms body.'
		);
	} );

	test( 'clicking a tab opens it and updates the address', async ( {
		page,
	} ) => {
		await page.goto( fixture!.path );
		await first( page )
			.getByRole( 'tab', { name: 'Privacy policy' } )
			.click();

		await expectOpen( page, 'Privacy policy' );
		await expect( first( page ).getByRole( 'tabpanel' ) ).toContainText(
			'Privacy body.'
		);
		await expect( page ).toHaveURL( /#privacy-policy$/ );
	} );

	test( 'arrow keys, Home and End move between tabs', async ( { page } ) => {
		await page.goto( fixture!.path );
		const byName = ( name: string ) =>
			first( page ).getByRole( 'tab', { name } );

		await byName( 'Terms' ).focus();

		// [key, tab that should then be open and focused]
		const steps: Array< [ string, string ] > = [
			[ 'ArrowRight', 'Privacy policy' ],
			[ 'ArrowRight', 'Cookies' ],
			[ 'ArrowRight', 'Terms' ], // Wraps to the first.
			[ 'ArrowLeft', 'Cookies' ], // Wraps to the last.
			[ 'Home', 'Terms' ],
			[ 'End', 'Cookies' ],
		];

		for ( const [ key, label ] of steps ) {
			await page.keyboard.press( key );
			await expect(
				byName( label ),
				`${ key } → ${ label }`
			).toBeFocused();
			await expectOpen( page, label );
		}
	} );

	test( 'Tab moves from the open tab into its panel', async ( { page } ) => {
		await page.goto( fixture!.path );
		await first( page ).getByRole( 'tab', { name: 'Terms' } ).focus();

		await page.keyboard.press( 'Tab' );

		// Not to the next tab: only the open one is in the Tab order.
		await expect( first( page ).getByRole( 'tabpanel' ) ).toBeFocused();
	} );

	test( 'a link to a panel opens its tab on load', async ( { page } ) => {
		await page.goto( `${ fixture!.path }#cookies` );

		await expectOpen( page, 'Cookies' );
	} );

	test( 'a link to a panel on the page opens its tab', async ( { page } ) => {
		await page.goto( fixture!.path );
		await first( page )
			.getByRole( 'link', { name: 'cookie policy' } )
			.click();

		await expectOpen( page, 'Cookies' );
	} );

	test( 'two blocks with the same label get unique ids', async ( {
		page,
	} ) => {
		await page.goto( fixture!.path );
		const second = page.locator( '.measured-tabs' ).nth( 1 );

		await expect( first( page ).getByRole( 'tabpanel' ) ).toHaveId(
			'terms'
		);
		await expect( second.getByRole( 'tabpanel' ) ).toHaveId( 'terms-2' );

		// Each block switches on its own.
		await second.getByRole( 'tab', { name: 'FAQs' } ).click();
		await expect( second.getByRole( 'tabpanel' ) ).toContainText(
			'FAQs body.'
		);
		await expectOpen( page, 'Terms' );
	} );

	test.describe( 'with JavaScript off', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'every panel shows, with its title', async ( { page } ) => {
			await page.goto( fixture!.path );

			await expect( first( page ).getByRole( 'tablist' ) ).toBeHidden();

			for ( const label of [ 'Terms', 'Privacy policy', 'Cookies' ] ) {
				await expect(
					first( page ).getByRole( 'heading', { name: label } )
				).toBeVisible();
			}
			await expect( first( page ) ).toContainText( 'Cookies body.' );
		} );
	} );
} );
