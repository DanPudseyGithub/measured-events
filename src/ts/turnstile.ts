/**
 * Cloudflare Turnstile (the contact form's spam check), loaded only when
 * it's needed.
 *
 * Contact Form 7 adds Turnstile's script to every page, so every visitor
 * downloads it (and the challenge it runs) whether or not they go near the
 * form. The theme removes CF7's copy (inc/contact-form.php) and this loads
 * it instead, the first time either:
 *
 * - a form's widget comes within a screen's height of the viewport, so the
 *   check has usually finished by the time the visitor gets there; or
 * - the visitor focuses or touches a form (e.g. jumping to it by link).
 *
 * The script is loaded with explicit rendering and each widget is rendered
 * from the attributes CF7 writes on it (data-sitekey and so on), so the
 * result is the same as CF7's own set-up. The widgets are reset after each
 * submission, as CF7 does, because a token can only be used once.
 */

const SCRIPT_URL =
	'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const WIDGET = '.cf-turnstile';
// How far ahead of the viewport to start loading.
const LEAD = '0px 0px 100% 0px';

type RenderParams = Record< string, string | number >;

interface TurnstileApi {
	render: ( container: HTMLElement, params: RenderParams ) => string;
	reset: ( widgetId?: string ) => void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

// CF7's data attributes, as Turnstile's render() parameters.
const PARAMS: Record< string, string > = {
	sitekey: 'sitekey',
	action: 'action',
	appearance: 'appearance',
	size: 'size',
	theme: 'theme',
	language: 'language',
	tabindex: 'tabindex',
	responseFieldName: 'response-field-name',
};

/**
 * Turnstile's render() parameters, from the widget's data attributes.
 *
 * @param widget Widget container written by CF7.
 */
function paramsFor( widget: HTMLElement ): RenderParams {
	const params: RenderParams = {};
	for ( const [ key, param ] of Object.entries( PARAMS ) ) {
		const value = widget.dataset[ key ];
		if ( value !== undefined && value !== '' ) {
			params[ param ] = key === 'tabindex' ? Number( value ) : value;
		}
	}
	return params;
}

/**
 * Render every widget on the page, and reset them after each submission.
 *
 * @param widgets Widget containers.
 * @param api     The loaded Turnstile API.
 */
function renderAll( widgets: HTMLElement[], api: TurnstileApi ): void {
	const ids = widgets.map( ( widget ) =>
		api.render( widget, paramsFor( widget ) )
	);

	document.addEventListener( 'wpcf7submit', () =>
		ids.forEach( ( id ) => api.reset( id ) )
	);
}

/**
 * Load Turnstile once any form on the page is close, or in use.
 */
export function initTurnstile(): void {
	const widgets = Array.from(
		document.querySelectorAll< HTMLElement >( WIDGET )
	);
	if ( ! widgets.length ) {
		return;
	}

	const forms = widgets
		.map( ( widget ) => widget.closest( 'form' ) )
		.filter( ( form ): form is HTMLFormElement => form !== null );

	let started = false;
	const observer = new IntersectionObserver(
		( entries ) => {
			if ( entries.some( ( entry ) => entry.isIntersecting ) ) {
				load();
			}
		},
		{ rootMargin: LEAD }
	);

	function load(): void {
		if ( started ) {
			return;
		}
		started = true;
		observer.disconnect();
		forms.forEach( ( form ) => {
			form.removeEventListener( 'focusin', load );
			form.removeEventListener( 'pointerdown', load );
		} );

		const script = document.createElement( 'script' );
		script.src = SCRIPT_URL;
		script.async = true;
		script.addEventListener( 'load', () => {
			if ( window.turnstile ) {
				renderAll( widgets, window.turnstile );
			}
		} );
		document.head.append( script );
	}

	widgets.forEach( ( widget ) => observer.observe( widget ) );
	forms.forEach( ( form ) => {
		form.addEventListener( 'focusin', load );
		form.addEventListener( 'pointerdown', load );
	} );
}
