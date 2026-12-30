/**
 * Heading: Mask reveal: reveal the background image once.
 *
 * The image is revealed from the centre (CSS clip-path, .is-revealed) the
 * first time the block is on screen and the image has loaded, and then stays
 * on show. With prefers-reduced-motion it shows straight away (style.scss).
 */

const SELECTOR = '.measured-heading-reveal.has-image';

function loaded( image: HTMLImageElement ): Promise< void > {
	if ( image.complete && image.naturalWidth > 0 ) {
		return image.decode().catch( () => undefined );
	}

	return new Promise< void >( ( resolve ) => {
		const done = () => resolve();
		image.addEventListener( 'load', done, { once: true } );
		image.addEventListener( 'error', done, { once: true } );
	} ).then( () => image.decode().catch( () => undefined ) );
}

function init( element: HTMLElement ): void {
	const image = element.querySelector< HTMLImageElement >(
		'.measured-heading-reveal__image'
	);

	if ( ! image ) {
		return;
	}

	// The reveal starts on screen, so start loading the (lazy) image now.
	image.loading = 'eager';
	element.classList.add( 'is-waiting' );

	const observer = new IntersectionObserver(
		( entries ) => {
			if ( ! entries.some( ( entry ) => entry.isIntersecting ) ) {
				return;
			}

			observer.disconnect();
			loaded( image ).then( () => {
				element.classList.remove( 'is-waiting' );
				element.classList.add( 'is-revealed' );
			} );
		},
		{ threshold: 0.35 }
	);

	observer.observe( element );
}

function initAll(): void {
	document.querySelectorAll< HTMLElement >( SELECTOR ).forEach( init );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAll );
} else {
	initAll();
}

// Module scope (keeps this file's names out of the global scope).
export {};
