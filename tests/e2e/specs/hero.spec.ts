/**
 * Hero background image (src/blocks/hero/view.ts + style.scss).
 *
 * The image is hidden until it has fully loaded, then fades in, so it never
 * paints progressively. It must still appear if the script never runs: with
 * JavaScript off (@media (scripting: none)), or with JavaScript on but the
 * script blocked, failed or delayed (the CSS failsafe after 3s).
 */
import path from 'node:path';
import type { Locator } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

const VIEW_SCRIPT = '**/build/blocks/hero/view.js*';

let mediaId: number | undefined;
const pages: Partial< Record< 'default' | 'weddings', FixturePage > > = {};

test.beforeAll( async ( { requestUtils } ) => {
	const media = await requestUtils.uploadMedia(
		path.join( __dirname, '../fixtures/hero.jpg' )
	);
	mediaId = media.id;

	for ( const variant of [ 'default', 'weddings' ] as const ) {
		const attributes = JSON.stringify( {
			variant,
			title: `E2E ${ variant } hero`,
			mediaId,
		} );
		pages[ variant ] = await createFixturePage(
			requestUtils,
			`E2E hero ${ variant }`,
			`<!-- wp:measured/hero ${ attributes } /-->`
		);
	}
} );

test.afterAll( async ( { requestUtils } ) => {
	for ( const page of Object.values( pages ) ) {
		await deleteFixturePage( requestUtils, page );
	}
	if ( mediaId ) {
		await requestUtils.deleteMedia( mediaId );
	}
} );

const opacity = ( image: Locator ) =>
	image.evaluate( ( el ) => Number( getComputedStyle( el ).opacity ) );

test.describe( 'Hero image', () => {
	test( 'fades in once loaded', async ( { page } ) => {
		await page.goto( pages.default!.path );
		const image = page.locator( '.measured-hero__image' );

		await expect( image ).toHaveClass( /\bis-loaded\b/ );
		await expect.poll( () => opacity( image ) ).toBe( 1 );
	} );

	test( 'Weddings shows the photograph at 70%', async ( { page } ) => {
		await page.goto( pages.weddings!.path );
		const image = page.locator( '.measured-hero__image' );

		await expect( image ).toHaveClass( /\bis-loaded\b/ );
		await expect.poll( () => opacity( image ) ).toBe( 0.7 );
	} );

	test( 'still appears if the script never runs', async ( { page } ) => {
		await page.route( VIEW_SCRIPT, ( route ) => route.abort() );
		await page.goto( pages.default!.path );
		const image = page.locator( '.measured-hero__image' );

		// Hidden at first, as if waiting for the script...
		expect( await opacity( image ) ).toBe( 0 );
		// ...then the CSS failsafe shows it (3s delay + 150ms fade).
		await expect
			.poll( () => opacity( image ), { timeout: 6_000 } )
			.toBe( 1 );
		await expect( image ).not.toHaveClass( /\bis-loaded\b/ );
	} );

	test.describe( 'with JavaScript off', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'shows straight away', async ( { page } ) => {
			await page.goto( pages.default!.path );

			expect(
				await opacity( page.locator( '.measured-hero__image' ) )
			).toBe( 1 );
		} );
	} );
} );
