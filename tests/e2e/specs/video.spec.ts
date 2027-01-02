/**
 * Video (src/blocks/video).
 *
 * Simple / Showreel: the Play button swaps the poster for the video, plays
 * it and moves focus to it. Showreel then grows or shrinks its frame to the
 * video's own shape, never taller than the screen; with reduced motion it
 * jumps there. Without JavaScript the native player shows.
 *
 * Mask reveal: the background video is revealed and starts once the block
 * scrolls into view, and isn't downloaded before then; its pause button
 * works. With reduced motion it is
 * shown at once, paused.
 *
 * The clips in ../fixtures are tiny generated WebMs (Playwright's Chromium
 * plays open formats only): one 16:9, one portrait 9:16.
 */
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';
import {
	test,
	expect,
	createFixturePage,
	deleteFixturePage,
	type FixturePage,
} from '../utils';

const media: Record< 'poster' | 'wide' | 'tall', number > = {
	poster: 0,
	wide: 0,
	tall: 0,
};
let fixture: FixturePage | undefined;

const block = ( attributes: Record< string, unknown > ) =>
	`<!-- wp:measured/video ${ JSON.stringify( attributes ) } /-->`;

test.beforeAll( async ( { requestUtils } ) => {
	const upload = async ( file: string ) =>
		(
			await requestUtils.uploadMedia(
				path.join( __dirname, '../fixtures', file )
			)
		).id as number;

	media.poster = await upload( 'hero.jpg' );
	media.wide = await upload( 'video-16x9.webm' );
	media.tall = await upload( 'video-9x16.webm' );

	fixture = await createFixturePage(
		requestUtils,
		'E2E video',
		'<!-- wp:measured/hero {"title":"E2E video","graphic":"none"} /-->' +
			block( {
				variant: 'simple',
				className: 'e2e-simple',
				videoId: media.wide,
				posterId: media.poster,
				buttonLabel: 'Watch the film',
			} ) +
			block( {
				variant: 'showreel',
				className: 'e2e-showreel',
				videoId: media.wide,
				posterId: media.poster,
			} ) +
			block( {
				variant: 'showreel',
				className: 'e2e-portrait',
				videoId: media.tall,
				posterId: media.poster,
			} ) +
			// Far enough down that the mask reveal starts off screen.
			'<!-- wp:spacer {"height":"2000px"} --><div style="height:2000px" aria-hidden="true" class="wp-block-spacer"></div><!-- /wp:spacer -->' +
			block( {
				variant: 'mask-reveal',
				className: 'e2e-mask',
				videoId: media.wide,
				heading: 'Behind the bar',
			} )
	);
} );

test.afterAll( async ( { requestUtils } ) => {
	await deleteFixturePage( requestUtils, fixture );
	for ( const id of Object.values( media ) ) {
		if ( id ) {
			await requestUtils.deleteMedia( id );
		}
	}
} );

const isPlaying = ( video: Locator ) =>
	video.evaluate(
		( el: HTMLVideoElement ) => ! el.paused && el.currentTime > 0
	);

const frameOf = ( page: Page, name: string ) =>
	page.locator( `.e2e-${ name } .measured-video__frame` );

/**
 * Click Play and record the frame's height on every animation frame for
 * a second.
 *
 * @param page The page.
 * @param name Block class suffix.
 * @return Distinct heights, in order.
 */
async function playAndSample( page: Page, name: string ): Promise< number[] > {
	const frame = frameOf( page, name );
	await frame.scrollIntoViewIfNeeded();

	const samples = frame.evaluate(
		( el ) =>
			new Promise< number[] >( ( resolve ) => {
				const heights: number[] = [];
				const start = performance.now();
				const tick = () => {
					const h = Math.round( el.getBoundingClientRect().height );
					if ( heights[ heights.length - 1 ] !== h ) {
						heights.push( h );
					}
					if ( performance.now() - start < 1500 ) {
						requestAnimationFrame( tick );
					} else {
						resolve( heights );
					}
				};
				tick();
			} )
	);

	await page
		.locator( `.e2e-${ name }` )
		.getByRole( 'button', { name: /^Play/ } )
		.click();

	return samples;
}

/**
 * Width / height of the frame.
 *
 * @param frame The frame.
 */
const ratio = ( frame: Locator ) =>
	frame.evaluate( ( el ) => {
		const r = el.getBoundingClientRect();
		return r.width / r.height;
	} );

test.describe( 'Video: Simple and Showreel', () => {
	test.beforeEach( async ( { page } ) => {
		await page.goto( fixture!.path );
	} );

	test( 'Play swaps the poster for the playing video', async ( { page } ) => {
		const section = page.locator( '.e2e-simple' );
		const play = section.getByRole( 'button', { name: 'Watch the film' } );
		const video = section.locator( 'video' );

		await expect(
			section.locator( '.measured-video__poster' )
		).toBeVisible();
		await expect( video ).toBeHidden();

		await play.click();

		await expect( section ).toHaveClass( /\bis-playing\b/ );
		await expect( play ).toBeHidden();
		await expect(
			section.locator( '.measured-video__poster' )
		).toBeHidden();
		await expect( video ).toBeVisible();
		await expect( video ).toBeFocused();
		await expect( video ).toHaveAttribute( 'controls', '' );
		await expect.poll( () => isPlaying( video ) ).toBe( true );
	} );

	test( 'Play works from the keyboard', async ( { page } ) => {
		const section = page.locator( '.e2e-simple' );

		await section.getByRole( 'button', { name: 'Watch the film' } ).focus();
		await page.keyboard.press( 'Enter' );

		await expect( section.locator( 'video' ) ).toBeFocused();
		await expect
			.poll( () => isPlaying( section.locator( 'video' ) ) )
			.toBe( true );
	} );

	test( 'Simple keeps its frame', async ( { page } ) => {
		const frame = frameOf( page, 'simple' );
		const before = await ratio( frame );

		await page
			.locator( '.e2e-simple' )
			.getByRole( 'button', { name: 'Watch the film' } )
			.click();
		await expect
			.poll( () => isPlaying( frame.locator( 'video' ) ) )
			.toBe( true );

		await expect( page.locator( '.e2e-simple' ) ).not.toHaveClass(
			/\bis-fitted\b/
		);
		expect( await ratio( frame ) ).toBeCloseTo( before, 2 );
	} );

	test( 'Showreel eases its frame to the video’s shape', async ( {
		page,
	} ) => {
		const heights = await playAndSample( page, 'showreel' );
		const frame = frameOf( page, 'showreel' );

		await expect( page.locator( '.e2e-showreel' ) ).toHaveClass(
			/\bis-fitted\b/
		);
		// 16:9, full width (a 1% tolerance for rounding).
		expect( await ratio( frame ) ).toBeCloseTo( 16 / 9, 1 );
		// It moved through in-between heights rather than jumping.
		expect( heights.length ).toBeGreaterThan( 3 );
	} );

	test( 'Showreel is never taller than the screen', async ( { page } ) => {
		await playAndSample( page, 'portrait' );
		const frame = frameOf( page, 'portrait' );

		await expect( page.locator( '.e2e-portrait' ) ).toHaveClass(
			/\bis-fitted\b/
		);
		const [ height, viewport ] = await frame.evaluate( ( el ) => [
			el.getBoundingClientRect().height,
			window.innerHeight,
		] );
		expect( height ).toBeLessThanOrEqual( viewport - 48 + 1 );
	} );

	test.describe( 'with reduced motion', () => {
		test.use( { contextOptions: { reducedMotion: 'reduce' } } );

		test( 'Showreel jumps to its new shape', async ( { page } ) => {
			const heights = await playAndSample( page, 'showreel' );

			// From the poster's height straight to the video's.
			expect( heights ).toHaveLength( 2 );
			expect( await ratio( frameOf( page, 'showreel' ) ) ).toBeCloseTo(
				16 / 9,
				1
			);
		} );
	} );

	test.describe( 'with JavaScript off', () => {
		test.use( { javaScriptEnabled: false } );

		test( 'the native player shows', async ( { page } ) => {
			const section = page.locator( '.e2e-simple' );

			await expect( section.locator( 'video' ) ).toBeVisible();
			await expect( section.locator( 'video' ) ).toHaveAttribute(
				'controls',
				''
			);
			await expect(
				section.getByRole( 'button', { name: 'Watch the film' } )
			).toBeHidden();
		} );
	} );
} );

test.describe( 'Video: Mask reveal', () => {
	const section = ( page: Page ) => page.locator( '.e2e-mask' );
	const pause = ( page: Page ) =>
		section( page ).getByRole( 'button', { name: /background video/ } );
	const video = ( page: Page ) => section( page ).locator( 'video' );

	test( 'waits until on screen, then reveals and plays', async ( {
		page,
	} ) => {
		await page.goto( fixture!.path );

		await expect( section( page ) ).toHaveClass( /\bis-waiting\b/ );
		expect( await isPlaying( video( page ) ) ).toBe( false );

		await section( page ).scrollIntoViewIfNeeded();

		await expect( section( page ) ).toHaveClass( /\bis-revealed\b/ );
		await expect.poll( () => isPlaying( video( page ) ) ).toBe( true );
	} );

	test( 'downloads nothing until it starts', async ( { page } ) => {
		// Every video on the page waits: the players until Play, the mask
		// reveal until it's on screen.
		const videoRequests: string[] = [];
		page.on( 'request', ( request ) => {
			if ( /\.webm(\?|$)/.test( request.url() ) ) {
				videoRequests.push( request.url() );
			}
		} );

		await page.goto( fixture!.path );
		// Not 'networkidle': third-party scripts (Turnstile) never go quiet.
		await page.waitForTimeout( 1500 );
		expect( videoRequests ).toEqual( [] );

		await section( page ).scrollIntoViewIfNeeded();
		await expect.poll( () => isPlaying( video( page ) ) ).toBe( true );
		expect( videoRequests.length ).toBeGreaterThan( 0 );
	} );

	test( 'the pause button stops and restarts the video', async ( {
		page,
	} ) => {
		await page.goto( fixture!.path );
		await section( page ).scrollIntoViewIfNeeded();
		await expect.poll( () => isPlaying( video( page ) ) ).toBe( true );

		await expect( pause( page ) ).toHaveAccessibleName(
			'Pause background video'
		);
		await expect( pause( page ) ).toHaveAttribute(
			'aria-pressed',
			'false'
		);

		await pause( page ).click();

		await expect( pause( page ) ).toHaveAttribute( 'aria-pressed', 'true' );
		await expect( pause( page ) ).toHaveAccessibleName(
			'Play background video'
		);
		await expect.poll( () => isPlaying( video( page ) ) ).toBe( false );

		await pause( page ).click();

		await expect( pause( page ) ).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		await expect.poll( () => isPlaying( video( page ) ) ).toBe( true );
	} );

	test.describe( 'with reduced motion', () => {
		test.use( { contextOptions: { reducedMotion: 'reduce' } } );

		test( 'shows at once, paused', async ( { page } ) => {
			await page.goto( fixture!.path );

			await expect( section( page ) ).toHaveClass( /\bis-revealed\b/ );
			await section( page ).scrollIntoViewIfNeeded();
			await expect( pause( page ) ).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			expect( await isPlaying( video( page ) ) ).toBe( false );
		} );
	} );
} );
