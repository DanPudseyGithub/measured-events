/**
 * Heading: Mask reveal: reveal the background image once.
 *
 * The image is revealed from the centre (CSS clip-path, .is-revealed) the
 * first time the block is on screen and the image has loaded, and then stays
 * on show. With prefers-reduced-motion it shows straight away (style.scss).
 */

import { domReady, imageReady, onScreen } from '../../ts/lib/reveal';

const SELECTOR = '.measured-heading-reveal.has-image';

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

	onScreen( element )
		.then( () => imageReady( image ) )
		.then( () => {
			element.classList.remove( 'is-waiting' );
			element.classList.add( 'is-revealed' );
		} );
}

function initAll(): void {
	document.querySelectorAll< HTMLElement >( SELECTOR ).forEach( init );
}

domReady( initAll );
