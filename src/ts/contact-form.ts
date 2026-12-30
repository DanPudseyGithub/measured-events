/**
 * Contact form (Contact Form 7): smooth validation and form messages.
 *
 * CF7 adds and removes its field errors (.wpcf7-not-valid-tip) and shows and
 * hides the form message (.wpcf7-response-output) instantly, which makes the
 * form below jump. This watches the form and animates those changes instead:
 *
 * - Appearing: the message grows from zero height and fades in.
 * - Disappearing: CF7 has already removed or hidden it, so a "ghost" copy is
 *   put back in its place, then shrinks, fades out and is removed.
 * - While sending: CF7 clears every message, then adds the new ones when the
 *   reply arrives. The old ones stay as dimmed ghosts until then, and morph
 *   into the new message (or shrink away if there isn't one).
 *
 * Ghosts have their own classes so CF7 never finds them; they are styled with
 * the real elements in src/scss/components/_contact-form.scss. With
 * prefers-reduced-motion, nothing animates.
 */

const TIP = 'wpcf7-not-valid-tip';
const TIP_GHOST = 'measured-form__tip-ghost';
const OUTPUT = 'wpcf7-response-output';
const OUTPUT_GHOST = 'measured-form__message-ghost';
// The form is busy (old messages are held) while sending, and while it
// resets after a successful send.
const BUSY_CLASSES = [ 'submitting', 'resetting' ];

const DURATION = 300;
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';
const HELD_OPACITY = 0.4;

const reducedMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' );

type GhostState = 'held' | 'leaving';
const ghostStates = new WeakMap< HTMLElement, GhostState >();

/**
 * The element's box as a keyframe: what a reveal ends on and a collapse
 * starts from.
 *
 * @param el Element to measure.
 */
function openFrame( el: HTMLElement ): Keyframe {
	const style = getComputedStyle( el );
	return {
		height: `${ el.offsetHeight }px`,
		marginTop: style.marginTop,
		paddingTop: style.paddingTop,
		paddingBottom: style.paddingBottom,
		borderTopWidth: style.borderTopWidth,
		borderBottomWidth: style.borderBottomWidth,
		opacity: 1,
	};
}

/**
 * The element folded away to nothing. In a flex or grid column, a negative
 * top margin cancels the parent's gap so that doesn't jump either.
 *
 * @param el Element to fold away.
 */
function closedFrame( el: HTMLElement ): Keyframe {
	const parent = el.parentElement;
	const gap = parent ? parseFloat( getComputedStyle( parent ).rowGap ) : 0;
	return {
		height: '0px',
		marginTop: gap > 0 ? `${ -gap }px` : '0px',
		paddingTop: '0px',
		paddingBottom: '0px',
		borderTopWidth: '0px',
		borderBottomWidth: '0px',
		opacity: 0,
	};
}

/**
 * Animate a newly shown message open: from nothing, or from the ghost of the
 * message it replaces (which is then removed).
 *
 * @param el    The message.
 * @param ghost Ghost of the message it replaces, if any.
 */
function reveal( el: HTMLElement, ghost: HTMLElement | null ): void {
	const from = ghost
		? { ...openFrame( ghost ), opacity: 0 }
		: closedFrame( el );
	ghost?.remove();

	if ( reducedMotion.matches ) {
		return;
	}

	el.style.overflow = 'hidden';
	el.animate( [ from, openFrame( el ) ], {
		duration: DURATION,
		easing: EASING,
	} ).finished.finally( () => {
		el.style.overflow = '';
	} );
}

/**
 * Shrink a ghost away, then remove it.
 *
 * @param ghost Ghost to remove.
 */
function collapse( ghost: HTMLElement ): void {
	ghostStates.set( ghost, 'leaving' );

	if ( reducedMotion.matches ) {
		ghost.remove();
		return;
	}

	ghost.style.overflow = 'hidden';
	ghost.getAnimations().forEach( ( animation ) => animation.cancel() );
	ghost
		.animate( [ openFrame( ghost ), closedFrame( ghost ) ], {
			duration: DURATION,
			easing: EASING,
			fill: 'forwards',
		} )
		.finished.then(
			() => ghost.remove(),
			() => ghost.remove()
		);
}

/**
 * Keep a ghost in place, dimmed, while the form is sending.
 *
 * @param ghost Ghost to hold.
 */
function hold( ghost: HTMLElement ): void {
	ghostStates.set( ghost, 'held' );

	if ( ! reducedMotion.matches ) {
		ghost.animate( [ { opacity: 1 }, { opacity: HELD_OPACITY } ], {
			duration: DURATION,
			easing: EASING,
			fill: 'forwards',
		} );
	}
}

/**
 * Make a ghost from a message: same classes and text, but a class CF7
 * doesn't look for, and hidden from assistive technology (CF7 has already
 * announced the change).
 *
 * @param el         Message to copy.
 * @param realClass  The message's CF7 class.
 * @param ghostClass The ghost's class.
 * @param text       The ghost's text.
 */
function makeGhost(
	el: HTMLElement,
	realClass: string,
	ghostClass: string,
	text: string
): HTMLElement {
	const ghost = el.cloneNode( false ) as HTMLElement;
	ghost.classList.replace( realClass, ghostClass );
	ghost.removeAttribute( 'id' );
	ghost.removeAttribute( 'role' );
	ghost.setAttribute( 'aria-hidden', 'true' );
	ghost.textContent = text;
	return ghost;
}

/**
 * Find the ghost directly next to (after) an element, if it has one.
 *
 * @param el         Element.
 * @param ghostClass Ghost class to look for.
 */
function ghostAfter( el: Element, ghostClass: string ): HTMLElement | null {
	const next = el.nextElementSibling;
	return next instanceof HTMLElement && next.classList.contains( ghostClass )
		? next
		: null;
}

/**
 * Watch one CF7 form.
 *
 * @param form The form.
 */
function initContactForm( form: HTMLFormElement ): void {
	const output = form.querySelector< HTMLElement >( `.${ OUTPUT }` );
	let outputShown = output ? output.getClientRects().length > 0 : false;
	let outputText = output?.textContent?.trim() ?? '';

	const isBusy = () =>
		BUSY_CLASSES.some( ( name ) => form.classList.contains( name ) );

	const onMutations = ( records: MutationRecord[] ) => {
		// 1. Field errors CF7 removed: put a ghost back in their place.
		for ( const record of records ) {
			record.removedNodes.forEach( ( node ) => {
				if (
					node instanceof HTMLElement &&
					node.classList.contains( TIP ) &&
					record.target.isConnected
				) {
					record.target.appendChild(
						makeGhost(
							node,
							TIP,
							TIP_GHOST,
							node.textContent ?? ''
						)
					);
				}
			} );
		}

		// 2. Field errors CF7 added: open them (from the ghost of the error
		//    they replace, if any).
		for ( const record of records ) {
			record.addedNodes.forEach( ( node ) => {
				if (
					node instanceof HTMLElement &&
					node.classList.contains( TIP ) &&
					node.isConnected
				) {
					const ghost =
						node.parentElement?.querySelector< HTMLElement >(
							`.${ TIP_GHOST }`
						);
					// Re-checked with the same error: no change to show.
					if ( ghost && ghost.textContent === node.textContent ) {
						ghost.remove();
						return;
					}
					reveal( node, ghost ?? null );
				}
			} );
		}

		// 3. The form message: compare with how it was.
		if ( output ) {
			const shown = output.getClientRects().length > 0;
			const text = output.textContent?.trim() ?? '';

			if ( outputShown && ! shown ) {
				output.after(
					makeGhost( output, OUTPUT, OUTPUT_GHOST, outputText )
				);
			} else if ( ! outputShown && shown ) {
				reveal( output, ghostAfter( output, OUTPUT_GHOST ) );
			}

			outputShown = shown;
			if ( shown ) {
				outputText = text;
			}
		}

		// 4. Ghosts: hold them while the form is sending, otherwise let them go.
		const busy = isBusy();
		form.querySelectorAll< HTMLElement >(
			`.${ TIP_GHOST }, .${ OUTPUT_GHOST }`
		).forEach( ( ghost ) => {
			const state = ghostStates.get( ghost );
			if ( ! busy && state !== 'leaving' ) {
				collapse( ghost );
			} else if ( busy && ! state ) {
				hold( ghost );
			}
		} );
	};

	new MutationObserver( onMutations ).observe( form, {
		subtree: true,
		childList: true,
		characterData: true,
		attributes: true,
		attributeFilter: [ 'class' ],
	} );
}

/**
 * Watch every CF7 form on the page.
 */
export function initContactForms(): void {
	document
		.querySelectorAll< HTMLFormElement >( 'form.wpcf7-form' )
		.forEach( initContactForm );
}
