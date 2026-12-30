/**
 * Tabs: WAI-ARIA tabs behaviour.
 *
 * Click or arrow keys (Left / Right, Home / End) switch tabs; focus follows.
 * A link to a panel's id (e.g. #privacy-policy) opens that tab, on load and
 * when the hash changes, and switching tabs updates the address so the open
 * tab can be shared.
 */

const SELECTOR = '.measured-tabs';

function init( element: HTMLElement ): void {
	const tabs = Array.from(
		element.querySelectorAll< HTMLButtonElement >( '[role="tab"]' )
	);
	const panels = tabs.map( ( tab ) =>
		document.getElementById( tab.getAttribute( 'aria-controls' ) ?? '' )
	);

	const activate = ( index: number, focus = false ): void => {
		tabs.forEach( ( tab, i ) => {
			const selected = i === index;
			tab.setAttribute( 'aria-selected', String( selected ) );
			tab.tabIndex = selected ? 0 : -1;
			panels[ i ]?.toggleAttribute( 'hidden', ! selected );
		} );

		if ( focus ) {
			tabs[ index ].focus();
		}
	};

	tabs.forEach( ( tab, index ) => {
		tab.addEventListener( 'click', () => {
			activate( index );
			const id = panels[ index ]?.id;
			if ( id ) {
				window.history.replaceState( null, '', `#${ id }` );
			}
		} );

		tab.addEventListener( 'keydown', ( event: KeyboardEvent ) => {
			const last = tabs.length - 1;
			const next: Record< string, number > = {
				ArrowRight: index === last ? 0 : index + 1,
				ArrowLeft: index === 0 ? last : index - 1,
				Home: 0,
				End: last,
			};

			if ( event.key in next ) {
				event.preventDefault();
				tabs[ next[ event.key ] ].click();
				activate( next[ event.key ], true );
			}
		} );
	} );

	const fromHash = (): void => {
		const id = decodeURIComponent( window.location.hash.slice( 1 ) );
		const index = panels.findIndex( ( panel ) => panel?.id === id );

		if ( index >= 0 ) {
			activate( index );
			element.scrollIntoView( { block: 'start' } );
		}
	};

	fromHash();
	window.addEventListener( 'hashchange', fromHash );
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
