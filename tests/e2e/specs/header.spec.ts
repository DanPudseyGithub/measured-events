/**
 * Site header menu (src/ts/header.ts): the full-screen menu opens and closes
 * from the toggle, Esc closes it and returns focus, Tab stays inside it, and
 * the page behind can't be scrolled or reached while it's open. Without
 * JavaScript, links stand in for the toggle and open the menu with CSS.
 */
import type { Page } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

let fixture: FixturePage | undefined;

test.beforeAll( async ( { requestUtils } ) => {
	fixture = await createFixturePage(
		requestUtils,
		'E2E header menu',
		'<!-- wp:paragraph --><p><a href="#after">A link behind the menu</a></p><!-- /wp:paragraph -->'
	);
} );

test.afterAll( async ( { requestUtils } ) => {
	await deleteFixturePage( requestUtils, fixture );
} );

test.describe( 'Site header menu', () => {
	test.beforeEach( async ( { page } ) => {
		await page.goto( fixture!.path );
	} );

	const toggle = ( page: Page ) =>
		page.getByRole( 'button', { name: 'Menu' } );
	const menu = ( page: Page ) => page.locator( '#site-menu' );

	test( 'starts closed and out of reach', async ( { page } ) => {
		await expect( toggle( page ) ).toHaveAttribute(
			'aria-expanded',
			'false'
		);
		await expect( toggle( page ) ).toHaveAttribute(
			'aria-controls',
			'site-menu'
		);
		await expect( menu( page ) ).toHaveJSProperty( 'inert', true );
		// The no-JavaScript stand-ins stay hidden.
		await expect( page.locator( '.site-header__no-js' ) ).toHaveCount( 2 );
		for ( const link of await page
			.locator( '.site-header__no-js' )
			.all() ) {
			await expect( link ).toBeHidden();
		}
	} );

	test( 'the toggle opens and closes the menu', async ( { page } ) => {
		await toggle( page ).click();

		await expect( toggle( page ) ).toHaveAttribute(
			'aria-expanded',
			'true'
		);
		await expect( menu( page ) ).toHaveJSProperty( 'inert', false );
		await expect(
			menu( page ).getByRole( 'link', { name: 'Festivals' } )
		).toBeVisible();
		// Page scroll is locked while the menu is open.
		await expect( page.locator( 'html' ) ).toHaveClass(
			/\bhas-menu-open\b/
		);

		await toggle( page ).click();

		await expect( toggle( page ) ).toHaveAttribute(
			'aria-expanded',
			'false'
		);
		await expect( menu( page ) ).toHaveJSProperty( 'inert', true );
		await expect( page.locator( 'html' ) ).not.toHaveClass(
			/\bhas-menu-open\b/
		);
	} );

	test( 'Esc closes the menu and returns focus to the toggle', async ( {
		page,
	} ) => {
		await toggle( page ).focus();
		await page.keyboard.press( 'Enter' );
		await expect( toggle( page ) ).toHaveAttribute(
			'aria-expanded',
			'true'
		);

		await page.keyboard.press( 'Tab' );
		await expect( toggle( page ) ).not.toBeFocused();

		await page.keyboard.press( 'Escape' );

		await expect( toggle( page ) ).toHaveAttribute(
			'aria-expanded',
			'false'
		);
		await expect( toggle( page ) ).toBeFocused();
	} );

	test( 'Tab and Shift+Tab stay inside the open menu', async ( { page } ) => {
		await toggle( page ).click();
		await expect( menu( page ) ).toHaveJSProperty( 'inert', false );

		const focusedInHeader = page.locator( '.site-header :focus' );

		// More presses than there are links, so focus has to wrap round.
		for ( const key of [ 'Tab', 'Shift+Tab' ] ) {
			for ( let i = 0; i < 20; i++ ) {
				await page.keyboard.press( key );
				await expect(
					focusedInHeader,
					`${ key } #${ i + 1 }`
				).toHaveCount( 1 );
			}
		}
	} );
} );

test.describe( 'Site header menu without JavaScript', () => {
	test.use( { javaScriptEnabled: false } );

	test.beforeEach( async ( { page } ) => {
		await page.goto( fixture!.path );
	} );

	const menuLink = ( page: Page ) =>
		page.getByRole( 'link', { name: 'Menu', exact: true } );
	const closeLink = ( page: Page ) =>
		page.getByRole( 'link', { name: 'Close menu' } );
	const festivals = ( page: Page ) =>
		page.locator( '#site-menu' ).getByRole( 'link', { name: 'Festivals' } );

	test( 'a link stands in for the toggle button', async ( { page } ) => {
		await expect( page.locator( '[data-menu-toggle]' ) ).toBeHidden();
		await expect( menuLink( page ) ).toBeVisible();
		await expect( closeLink( page ) ).toBeHidden();
		await expect( festivals( page ) ).toBeHidden();
	} );

	test( 'the links open and close the menu', async ( { page } ) => {
		await menuLink( page ).focus();
		await page.keyboard.press( 'Enter' );

		await expect( festivals( page ) ).toBeVisible();
		await expect( menuLink( page ) ).toBeHidden();
		// The menu's links can be reached from the keyboard.
		await page.keyboard.press( 'Tab' );
		await expect( page.locator( '#site-menu a:focus' ) ).toHaveCount( 1 );

		await closeLink( page ).click();

		await expect( festivals( page ) ).toBeHidden();
		await expect( menuLink( page ) ).toBeVisible();
	} );
} );
