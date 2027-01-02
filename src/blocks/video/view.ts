/**
 * Video: front-end behaviour.
 *
 * Simple / Showreel: the "Play" button hides the poster and plays the video
 * in place, with native controls, and moves focus to the player. Showreel:
 * the frame then grows from the poster's banner shape to the video's own
 * shape at full width, once the video's size is known (it isn't preloaded).
 *
 * Mask reveal: the background video is revealed (CSS clip-path, .is-revealed)
 * and starts the first time the block scrolls into view; it isn't downloaded
 * before then (render.php). A pause button stops the moving image; with
 * prefers-reduced-motion the video stays paused on its first frame and the
 * reveal is skipped (see style.scss).
 */

import { domReady, onScreen } from '../../ts/lib/reveal';

const SELECTOR = '.wp-block-measured-video';
const REDUCED_MOTION = window.matchMedia( '(prefers-reduced-motion: reduce)' );

function initPlayer( element: HTMLElement ): void {
	const button = element.querySelector< HTMLButtonElement >(
		'.measured-video__play'
	);
	const video = element.querySelector< HTMLVideoElement >(
		'.measured-video__player'
	);

	if ( ! button || ! video ) {
		return;
	}

	button.addEventListener( 'click', () => {
		element.classList.add( 'is-playing' );
		video.focus();
		// Play inside the click, so the browser allows sound.
		video.play().catch( () => {
			// Autoplay with sound refused: the native controls are showing.
		} );

		if ( element.classList.contains( 'measured-video--showreel' ) ) {
			videoSize( video ).then( ( size ) => {
				if ( size ) {
					fitFrame( element, size );
				}
			} );
		}
	} );
}

type Size = { width: number; height: number };

/**
 * The video's size, once its metadata has loaded (null if it fails).
 *
 * @param video Video element.
 */
function videoSize( video: HTMLVideoElement ): Promise< Size | null > {
	const read = (): Size | null =>
		video.videoWidth > 0 && video.videoHeight > 0
			? { width: video.videoWidth, height: video.videoHeight }
			: null;

	if ( video.readyState >= HTMLMediaElement.HAVE_METADATA ) {
		return Promise.resolve( read() );
	}

	return new Promise( ( resolve ) => {
		video.addEventListener( 'loadedmetadata', () => resolve( read() ), {
			once: true,
		} );
		video.addEventListener( 'error', () => resolve( null ), {
			once: true,
		} );
	} );
}

/**
 * Grow (or shrink) the frame to the video's shape, animating its height.
 * The new shape is set as aspect-ratio, so it holds when the window is
 * resized; the CSS caps the height at the viewport (style.scss).
 *
 * @param element Video block.
 * @param size    Video size.
 */
function fitFrame( element: HTMLElement, size: Size ): void {
	const frame = element.querySelector< HTMLElement >(
		'.measured-video__frame'
	);

	if ( ! frame ) {
		return;
	}

	const from = frame.getBoundingClientRect().height;

	frame.style.aspectRatio = `${ size.width } / ${ size.height }`;
	element.classList.add( 'is-fitted' );

	const to = frame.getBoundingClientRect().height;

	if ( REDUCED_MOTION.matches || Math.abs( to - from ) < 1 ) {
		return;
	}

	frame.animate( [ { height: `${ from }px` }, { height: `${ to }px` } ], {
		duration: 600,
		easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
	} );
}

function initMaskReveal( element: HTMLElement ): void {
	const video = element.querySelector< HTMLVideoElement >(
		'.measured-video__background'
	);
	const pause = element.querySelector< HTMLButtonElement >(
		'.measured-video__pause'
	);
	const pauseLabel = pause?.querySelector( '.screen-reader-text' );

	if ( ! video ) {
		element.classList.add( 'is-revealed' );
		return;
	}

	// Translated labels come from render.php.
	const labels = {
		pause: pause?.dataset.pauseLabel ?? '',
		play: pause?.dataset.playLabel ?? '',
	};

	const setPaused = ( paused: boolean ): void => {
		if ( paused ) {
			video.pause();
		} else {
			video.play().catch( () => {} );
		}

		if ( pause ) {
			pause.setAttribute( 'aria-pressed', String( paused ) );

			if ( pauseLabel ) {
				pauseLabel.textContent = paused ? labels.play : labels.pause;
			}
		}
	};

	if ( pause ) {
		pause.hidden = false;
		pause.addEventListener( 'click', () =>
			setPaused( pause.getAttribute( 'aria-pressed' ) !== 'true' )
		);
	}

	if ( REDUCED_MOTION.matches ) {
		// Just enough to show the first frame.
		video.preload = 'metadata';
		setPaused( true );
		element.classList.add( 'is-revealed' );
		return;
	}

	// Hold the reveal (and the download) until the block is on screen.
	element.classList.add( 'is-waiting' );

	onScreen( element ).then( () => {
		element.classList.remove( 'is-waiting' );
		element.classList.add( 'is-revealed' );
		setPaused( false );
	} );
}

function initVideo( element: HTMLElement ): void {
	if ( element.dataset.measuredReady === 'true' ) {
		return;
	}

	element.dataset.measuredReady = 'true';

	if ( element.classList.contains( 'measured-video--mask-reveal' ) ) {
		initMaskReveal( element );
	} else {
		initPlayer( element );
	}
}

function initAll(): void {
	document.querySelectorAll< HTMLElement >( SELECTOR ).forEach( initVideo );
}

domReady( initAll );
