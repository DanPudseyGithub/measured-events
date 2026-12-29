/**
 * Video: front-end behaviour.
 *
 * Simple / Showreel: the "Play" button hides the poster and plays the video
 * in place, with native controls, and moves focus to the player.
 *
 * Mask reveal: the background video is revealed (CSS clip-path, .is-revealed)
 * the first time the block scrolls into view. A pause button stops the moving
 * image; with prefers-reduced-motion the video starts paused and the reveal
 * is skipped (see style.scss).
 */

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
		video.play().catch( () => {
			// Autoplay with sound refused: the native controls are showing.
		} );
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
		video.removeAttribute( 'autoplay' );
		setPaused( true );
		element.classList.add( 'is-revealed' );
		return;
	}

	// Hold the reveal (and playback) until the block is on screen.
	video.pause();
	element.classList.add( 'is-waiting' );

	const observer = new IntersectionObserver(
		( entries ) => {
			if ( ! entries.some( ( entry ) => entry.isIntersecting ) ) {
				return;
			}

			observer.disconnect();
			element.classList.remove( 'is-waiting' );
			element.classList.add( 'is-revealed' );
			setPaused( false );
		},
		{ threshold: 0.35 }
	);

	observer.observe( element );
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

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAll );
} else {
	initAll();
}

// Module scope (keeps this file's names out of the global scope).
export {};
