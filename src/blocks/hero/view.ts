/**
 * Hero: fade the background image in once it has fully loaded, and size the
 * Weddings ribbon.
 *
 * The image starts transparent (style.scss) and only gets .is-loaded after
 * the file has been fetched in full and decoded, so it never paints
 * progressively. The 150ms fade itself is CSS.
 *
 * Ribbon: render.php fills each of the two groups for a 2600px screen and
 * estimates the loop's duration. Here the groups are topped up for wider
 * screens, and the duration is set from the real width so the chosen speed
 * (data-pace, pixels per second) holds whatever the words.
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

const RIBBON = '.measured-hero__ribbon';
const GROUP = '.measured-hero__ribbon-group';

function sizeRibbon( ribbon: HTMLElement ): void {
	const pace = Number( ribbon.dataset.pace ) || 80;
	const groups = ribbon.querySelectorAll< HTMLElement >( GROUP );

	if ( groups.length !== 2 ) {
		return;
	}

	// Each group must be at least as wide as the ribbon, or a gap shows.
	const original = Array.from( groups[ 0 ].children );
	for (
		let i = 0;
		i < 8 && groups[ 0 ].offsetWidth < ribbon.offsetWidth;
		i++
	) {
		groups.forEach( ( group ) =>
			original.forEach( ( node ) =>
				group.appendChild( node.cloneNode( true ) )
			)
		);
	}

	const width = groups[ 0 ].getBoundingClientRect().width;

	if ( width > 0 ) {
		ribbon.style.setProperty(
			'--measured-hero-ribbon-duration',
			`${ ( width / pace ).toFixed( 2 ) }s`
		);
	}
}

function sizeRibbons(): void {
	document.querySelectorAll< HTMLElement >( RIBBON ).forEach( sizeRibbon );
}

function initAll(): void {
	document
		.querySelectorAll< HTMLImageElement >( SELECTOR )
		.forEach( whenLoaded );

	if ( document.querySelector( RIBBON ) ) {
		sizeRibbons();
		// Widths change once the web font arrives, and on resize.
		document.fonts?.ready.then( sizeRibbons );
		let timer = 0;
		window.addEventListener( 'resize', () => {
			window.clearTimeout( timer );
			timer = window.setTimeout( sizeRibbons, 200 );
		} );
	}
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAll );
} else {
	initAll();
}

// Module scope (keeps this file's names out of the global scope).
export {};
