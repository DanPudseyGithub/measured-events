/**
 * Front-end entry: global behaviour shared by every page.
 */
import { initHeaderMenus } from './header';
import { initContactForms } from './contact-form';

const init = () => {
	initHeaderMenus();
	initContactForms();
};

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
