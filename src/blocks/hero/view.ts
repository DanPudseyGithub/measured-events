/**
 * Hero: fade the background image in once it has fully loaded.
 *
 * The image starts transparent (style.scss) and only gets .is-loaded after
 * the file has been fetched in full and decoded, so it never paints
 * progressively. The 150ms fade itself is CSS.
 */

const SELECTOR = '.measured-hero__image:not(.is-loaded)';

function reveal( image: HTMLImageElement ): void {
	image.classList.add( 'is-loaded' );
}

function whenLoaded( image: HTMLImageElement ): void {
	const show = (): void => {
		// decode() resolves once the image is ready to paint without jank.
		image
			.decode()
			.catch( () => undefined )
			.then( () => reveal( image ) );
	};

	if ( image.complete && image.naturalWidth > 0 ) {
		show();
		return;
	}

	image.addEventListener( 'load', show, { once: true } );
}

function initAll(): void {
	document
		.querySelectorAll< HTMLImageElement >( SELECTOR )
		.forEach( whenLoaded );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAll );
} else {
	initAll();
}

// Module scope (keeps this file's names out of the global scope).
export {};
