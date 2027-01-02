/**
 * Automated accessibility checks (axe-core) against WCAG 2.2 A and AA, plus
 * axe's best practices, on:
 *
 * - test pages with every block and variant (fixtures/all-blocks.ts), with
 *   the header menu open as well as closed;
 * - the single post, 404, blog index, archive and search templates;
 * - optionally, real pages of the site under test: list their paths in
 *   A11Y_PATHS, e.g. A11Y_PATHS=/,/festivals/ in .env.
 *
 * Automated checks find roughly a third of accessibility problems; they
 * don't replace trying the site with a keyboard and a screen reader.
 *
 * Accepted exceptions, kept as designed: camel and terracotta together
 * (3.53:1, under the 4.5:1 AA minimum for small text) in the Weddings case
 * study band and in the Weddings site theme's footer contact panel. Only
 * the contrast rule is skipped there; every other rule, and contrast
 * everywhere else, is still checked.
 */
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { Result } from 'axe-core';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';
import { allBlocksPages } from '../fixtures/all-blocks';

const TAGS = [
	'wcag2a',
	'wcag2aa',
	'wcag21a',
	'wcag21aa',
	'wcag22aa',
	'best-practice',
];

const CONTRAST_EXCEPTIONS = [
	'.measured-case-study--weddings .measured-case-study__band',
	'.site-theme-custom .site-footer__contact',
];

const pages: FixturePage[] = [];
const media: number[] = [];
let postId: number | undefined;
let postPath = '';

test.beforeAll( async ( { requestUtils } ) => {
	const upload = async ( file: string ) => {
		const item: { id: number } = await requestUtils.uploadMedia(
			path.join( __dirname, '../fixtures', file )
		);
		media.push( item.id );
		return item.id;
	};

	const image = await upload( 'hero.jpg' );
	const video = await upload( 'video-16x9.webm' );
	// Images that carry meaning need alt text, as an editor would add.
	await requestUtils.rest( {
		method: 'POST',
		path: `/wp/v2/media/${ image }`,
		data: { alt_text: 'A bar at an outdoor event' },
	} );

	for ( const { title, content, meta } of allBlocksPages( image, video ) ) {
		pages.push(
			await createFixturePage( requestUtils, title, content, { meta } )
		);
	}

	const post: { id: number; link: string } = await requestUtils.rest( {
		method: 'POST',
		path: '/wp/v2/posts',
		data: {
			title: 'E2E post',
			content:
				'<!-- wp:paragraph --><p>A post, for the single template.</p><!-- /wp:paragraph -->',
			status: 'publish',
		},
	} );
	postId = post.id;
	const url = new URL( post.link );
	postPath = url.pathname + url.search;
} );

/**
 * Sites with the Beautiful Cookie Consent plugin (the live site and Local)
 * show its banner, a role="dialog", until it's dismissed. axe passes "page
 * has a level-one heading" whenever a dialog is open, which hid a missing
 * h1 on posts locally while CI, without the plugin, caught it. The banner
 * is dismissed up front, as a returning visitor would have it, so every
 * site is checked the same way.
 */
test.beforeEach( async ( { context, baseURL } ) => {
	await context.addCookies( [
		{ name: 'cookieconsent_status', value: 'dismiss', url: baseURL },
	] );
} );

test.afterAll( async ( { requestUtils } ) => {
	for ( const page of pages ) {
		await deleteFixturePage( requestUtils, page );
	}
	if ( postId ) {
		await requestUtils.rest( {
			method: 'DELETE',
			path: `/wp/v2/posts/${ postId }`,
			params: { force: true },
		} );
	}
	for ( const id of media ) {
		await requestUtils.deleteMedia( id );
	}
} );

/**
 * Scroll to the bottom and back, so blocks that reveal on scroll have done
 * so, then wait for every animation that ends (intros, reveals, fades) to
 * finish: axe measures colours as they are, so a half-faded element would
 * fail contrast. Endless ones (the Weddings ribbon) are ignored.
 *
 * @param page The page.
 */
async function settle( page: Page ): Promise< void > {
	await page.evaluate( async () => {
		const step = window.innerHeight / 2;
		for ( let y = 0; y < document.body.scrollHeight; y += step ) {
			window.scrollTo( 0, y );
			await new Promise( ( resolve ) => setTimeout( resolve, 50 ) );
		}
		window.scrollTo( 0, 0 );
		// Let anything the scroll started begin.
		await new Promise( ( resolve ) => setTimeout( resolve, 100 ) );

		const finite = document
			.getAnimations()
			.filter(
				( animation ) =>
					animation.effect?.getComputedTiming().endTime !== Infinity
			);
		await Promise.race( [
			Promise.all(
				finite.map( ( animation ) =>
					animation.finished.catch( () => undefined )
				)
			),
			new Promise( ( resolve ) => setTimeout( resolve, 10_000 ) ),
		] );
	} );
}

/**
 * Run axe on the page (or part of it) and return the violations.
 *
 * @param page    The page.
 * @param include Optional selector to limit the scan to.
 */
async function scan( page: Page, include?: string ): Promise< Result[] > {
	const builder = () => {
		// Frames aren't scanned. The only one is the Cloudflare Turnstile
		// widget in the contact form, when it's configured: not ours to fix,
		// and it sits in a closed shadow root, so it can't be excluded by
		// selector. options() replaces all options, so it comes first.
		const axe = new AxeBuilder( { page } )
			.options( { iframes: false } )
			.withTags( TAGS );
		return include ? axe.include( include ) : axe;
	};

	const everythingButContrast = await builder()
		.disableRules( [ 'color-contrast' ] )
		.analyze();

	let contrast = builder().withRules( [ 'color-contrast' ] );
	for ( const selector of CONTRAST_EXCEPTIONS ) {
		contrast = contrast.exclude( selector );
	}

	return [
		...everythingButContrast.violations,
		...( await contrast.analyze() ).violations,
	];
}

/**
 * The violations as short readable lines (rule, help link, first few
 * elements), so a failure lists what's wrong rather than axe's full output.
 *
 * @param violations Axe violations.
 */
const report = ( violations: Result[] ): string[] =>
	violations.map(
		( v ) =>
			`[${ v.impact }] ${ v.id }: ${ v.help }\n  ${ v.helpUrl }\n` +
			v.nodes
				.slice( 0, 5 )
				.map( ( n ) => `  - ${ n.target.join( ' ' ) }` )
				.join( '\n' )
	);

test.describe( 'Accessibility', () => {
	test( 'every block and variant', async ( { page } ) => {
		for ( const fixture of pages ) {
			await page.goto( fixture.path );
			await settle( page );

			const violations = await scan( page );
			expect( report( violations ), fixture.path ).toEqual( [] );
		}
	} );

	test( 'the header menu, open', async ( { page } ) => {
		await page.goto( pages[ 0 ].path );
		await page.getByRole( 'button', { name: 'Menu' } ).click();
		await expect( page.locator( '#site-menu' ) ).toHaveJSProperty(
			'inert',
			false
		);
		await settle( page );

		const violations = await scan( page, '.site-header' );
		expect( report( violations ) ).toEqual( [] );
	} );

	const templates: [ string, () => string ][] = [
		[ 'single post', () => postPath ],
		[ '404', () => '/e2e-this-page-does-not-exist/' ],
		[ 'blog index', () => '/?post_type=post' ],
		[ 'archive', () => '/?cat=1' ],
		[ 'search', () => '/?s=e2e' ],
	];

	for ( const [ name, target ] of templates ) {
		test( `the ${ name } template`, async ( { page } ) => {
			await page.goto( target() );
			await settle( page );

			const violations = await scan( page );
			expect( report( violations ), target() ).toEqual( [] );
		} );
	}

	const realPaths = ( process.env.A11Y_PATHS ?? '' )
		.split( ',' )
		.map( ( p ) => p.trim() )
		.filter( Boolean );

	for ( const target of realPaths ) {
		test( `site page ${ target }`, async ( { page } ) => {
			await page.goto( target );
			await settle( page );

			const violations = await scan( page );
			expect( report( violations ) ).toEqual( [] );
		} );
	}
} );
