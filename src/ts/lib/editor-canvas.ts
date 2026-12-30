/**
 * Run code against the block editor canvas, and again whenever the canvas
 * changes.
 *
 * The canvas is an iframe (or the admin page itself when the editor isn't
 * iframed). It can appear after the editor loads and be replaced at any time
 * (device preview, code editor, template preview), so a one-off effect
 * isn't enough. Instead of polling, this watches the admin page (for the
 * iframe being added or swapped), the iframe's load event (its document is
 * replaced once it loads) and the canvas itself (for its content being
 * re-rendered). Changes are batched into one call per animation frame, and
 * nothing runs while the editor is idle.
 *
 * The callback must be idempotent and cheap: it should check the canvas and
 * change it only when needed. Changes it makes to the canvas's elements
 * trigger one more call, which then finds nothing to do.
 */

/**
 * WordPress dependencies
 */
import { useEffect } from '@wordpress/element';

const IFRAME = 'iframe[name="editor-canvas"]';

/**
 * The editor canvas.
 *
 * `iframed` is false when the editor renders straight into the admin page,
 * in which case `doc` is the admin page's own document.
 */
export interface EditorCanvas {
	doc: Document;
	iframed: boolean;
}

/**
 * Call `apply` with the editor canvas now, whenever the canvas changes, and
 * whenever `deps` change.
 *
 * @param apply Callback; must be idempotent.
 * @param deps  Values the callback reads.
 */
export function useEditorCanvas(
	apply: ( canvas: EditorCanvas ) => void,
	deps: unknown[]
): void {
	useEffect( () => {
		let iframe: HTMLIFrameElement | null = null;
		let doc: Document | null = null;
		let frame = 0;

		const inner = new MutationObserver( () => schedule() );
		const outer = new MutationObserver( () => schedule() );

		function run(): void {
			frame = 0;

			const nextIframe =
				document.querySelector< HTMLIFrameElement >( IFRAME );

			if ( nextIframe !== iframe ) {
				iframe?.removeEventListener( 'load', schedule );
				nextIframe?.addEventListener( 'load', schedule );
				iframe = nextIframe;
			}

			const nextDoc = iframe?.contentDocument ?? document;

			if ( nextDoc !== doc ) {
				inner.disconnect();
				doc = nextDoc;

				// The admin page is already watched by `outer`.
				if ( doc !== document ) {
					inner.observe( doc, { childList: true, subtree: true } );
				}
			}

			// A new iframe's document is empty until it loads; its load
			// event calls this again.
			if ( doc.body ) {
				apply( { doc, iframed: doc !== document } );
			}
		}

		function schedule(): void {
			if ( ! frame ) {
				frame = window.requestAnimationFrame( run );
			}
		}

		outer.observe( document.body, { childList: true, subtree: true } );
		run();

		return () => {
			window.cancelAnimationFrame( frame );
			outer.disconnect();
			inner.disconnect();
			iframe?.removeEventListener( 'load', schedule );
		};
		// The caller's deps decide when `apply` changes.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, deps );
}
