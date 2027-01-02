/**
 * Front-end entry: global behaviour shared by every page.
 */
import { initHeaderMenus } from './header';
import { initContactForms } from './contact-form';
import { initTurnstile } from './turnstile';
import { domReady } from './lib/reveal';

const init = () => {
	initHeaderMenus();
	initContactForms();
	initTurnstile();
};

domReady( init );
