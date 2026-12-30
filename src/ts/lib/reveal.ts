/**
 * Shared helpers for front-end scripts that show something once it is ready:
 * an image that has loaded, or a block that has scrolled into view.
 *
 * Each block's view.ts bundles its own copy (they are a few hundred bytes).
 */

/**
 * Resolves once an image has loaded and decoded, so showing it never paints
 * progressively. Also resolves if the image fails, so nothing waits forever.
 *
 * @param image Image element.
 */
export function imageReady( image: HTMLImageElement ): Promise< void > {
	const decode = (): Promise< void > =>
		image.decode().catch( () => undefined );

	if ( image.complete && image.naturalWidth > 0 ) {
		return decode();
	}

	return new Promise< void >( ( resolve ) => {
		image.addEventListener( 'load', () => resolve(), { once: true } );
		image.addEventListener( 'error', () => resolve(), { once: true } );
	} ).then( decode );
}

/**
 * Resolves the first time an element is on screen.
 *
 * @param element   Element to watch.
 * @param threshold Share of the element that must be visible (0 to 1).
 */
export function onScreen(
	element: Element,
	threshold = 0.35
): Promise< void > {
	return new Promise< void >( ( resolve ) => {
		const observer = new IntersectionObserver(
			( entries ) => {
				if ( entries.some( ( entry ) => entry.isIntersecting ) ) {
					observer.disconnect();
					resolve();
				}
			},
			{ threshold }
		);

		observer.observe( element );
	} );
}

/**
 * Run a callback once the DOM is ready (straight away if it already is).
 *
 * @param callback Function to run.
 */
export function domReady( callback: () => void ): void {
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', callback, {
			once: true,
		} );
	} else {
		callback();
	}
}
