/**
 * Front-end entry: global behaviour shared by every page.
 */
import { initHeaderMenus } from './header';

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initHeaderMenus );
} else {
	initHeaderMenus();
}
