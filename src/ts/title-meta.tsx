/**
 * Notes around the post title in the editor canvas.
 *
 * Page titles aren't shown as a heading on the page (page.html has no Title
 * block), so the title field is labelled as the page's name, used in the site
 * navigation and the CMS. Below it, the slug is shown; clicking it opens the
 * document sidebar's Slug field.
 *
 * The title lives in the editor canvas (an iframe, or the page itself when
 * the editor isn't iframed) and core has no slot there, so two host elements
 * are added around the title and the notes are rendered into them with
 * portals. The canvas can be replaced at any time (device preview, code
 * editor, template preview), so the hosts are re-attached when they go
 * missing.
 */

/**
 * WordPress dependencies
 */
import { useDispatch, useSelect } from '@wordpress/data';
import { createPortal, useEffect, useRef, useState } from '@wordpress/element';
import { store as editorStore } from '@wordpress/editor';
import { __, sprintf } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import { useEditorCanvas } from './lib/editor-canvas';

// Post types whose title isn't shown as a heading on the page.
const CMS_ONLY_TITLE = new Set( [ 'page' ] );

// Post types that get the notes at all (not patterns or other types).
const POST_TYPES = new Set( [ 'page', 'post' ] );

// The document sidebar, shared by the post editor and the Site Editor (both
// open it through the interface store, in the "core" scope).
const DOCUMENT_SIDEBAR = 'edit-post/document';
// The Slug row's edit button. Newer editors build the summary with DataForm
// rows (matched by the row's value, so it works in any language); older ones
// use PostURLPanel.
const DATAFORM_TRIGGER = '.dataforms-layouts-panel__field-trigger';
const DATAFORM_VALUE = '.dataforms-layouts-panel__field-control';
const DATAFORM_BUTTON = '.dataforms-layouts-panel__field-trigger-icon';
const LEGACY_TOGGLE = '.editor-post-url__panel-toggle';

function findSlugButton( slug: string ): HTMLButtonElement | null {
	const row = Array.from(
		document.querySelectorAll( `.editor-sidebar ${ DATAFORM_TRIGGER }` )
	).find(
		( el ) =>
			el.querySelector( DATAFORM_VALUE )?.textContent?.trim() === slug
	);

	return (
		row?.querySelector< HTMLButtonElement >( DATAFORM_BUTTON ) ??
		document.querySelector< HTMLButtonElement >( LEGACY_TOGGLE )
	);
}

type Hosts = { before: HTMLElement; after: HTMLElement } | null;

function decodeSlug( slug: string ): string {
	try {
		return decodeURIComponent( slug );
	} catch {
		return slug;
	}
}

const TITLE = '.editor-visual-editor__post-title-wrapper .editor-post-title';

/**
 * Keep a host element before and after the title, and return them.
 */
function useTitleHosts(): Hosts {
	const [ hosts, setHosts ] = useState< Hosts >( null );
	const current = useRef< Hosts >( null );

	useEditorCanvas( ( { doc } ) => {
		const title = doc.querySelector< HTMLElement >( TITLE );
		const attached = current.current;

		if (
			attached &&
			title &&
			attached.before.nextElementSibling === title &&
			attached.after.previousElementSibling === title
		) {
			return;
		}

		if ( ! attached && ! title ) {
			return;
		}

		attached?.before.remove();
		attached?.after.remove();
		current.current = null;

		if ( title ) {
			const make = ( position: string ) => {
				const el = title.ownerDocument.createElement( 'div' );
				el.className = `measured-title-meta measured-title-meta--${ position }`;
				el.contentEditable = 'false';
				return el;
			};

			current.current = {
				before: make( 'before' ),
				after: make( 'after' ),
			};
			title.before( current.current.before );
			title.after( current.current.after );
		}

		setHosts( current.current );
	}, [] );

	// Take the hosts out when the editor closes.
	useEffect(
		() => () => {
			current.current?.before.remove();
			current.current?.after.remove();
		},
		[]
	);

	return hosts;
}

/**
 * Open the document sidebar and its Slug field.
 *
 * @param slug The current slug, decoded, as the sidebar shows it.
 */
function useOpenSlugField( slug: string ): () => void {
	const { enableComplementaryArea } = useDispatch( 'core/interface' ) as {
		enableComplementaryArea: ( scope: string, name: string ) => void;
	};

	return () => {
		enableComplementaryArea( 'core', DOCUMENT_SIDEBAR );

		// The sidebar renders after the dispatch; wait for the slug row.
		let tries = 0;
		const open = () => {
			const toggle = findSlugButton( slug );

			if ( ! toggle ) {
				if ( ++tries < 20 ) {
					window.setTimeout( open, 50 );
				}
				return;
			}

			toggle.scrollIntoView( { block: 'nearest' } );

			// Opening the dropdown moves focus into the slug input.
			if ( toggle.getAttribute( 'aria-expanded' ) !== 'true' ) {
				toggle.click();
			} else {
				toggle.focus();
			}
		};

		open();
	};
}

function TitleMeta(): JSX.Element | null {
	const { postType, slug } = useSelect(
		( select ) => ( {
			postType: select( editorStore ).getCurrentPostType() as string,
			slug: select( editorStore ).getEditedPostSlug() as string,
		} ),
		[]
	);
	const hosts = useTitleHosts();
	const decodedSlug = decodeSlug( slug ?? '' );
	const openSlugField = useOpenSlugField( decodedSlug );

	if ( ! hosts || ! POST_TYPES.has( postType ) ) {
		return null;
	}

	const slugText = decodedSlug
		? `/${ decodedSlug }/`
		: __( 'Not set yet', 'measured-events' );
	const cmsOnly = CMS_ONLY_TITLE.has( postType );

	return (
		<>
			{ cmsOnly &&
				createPortal(
					<p className="measured-title-meta__label">
						{ __( 'Page name', 'measured-events' ) }
					</p>,
					hosts.before
				) }
			{ createPortal(
				<>
					{ cmsOnly && (
						<p className="measured-title-meta__help">
							{ __(
								'Used for the site navigation on the site and in the CMS',
								'measured-events'
							) }
						</p>
					) }
					<p className="measured-title-meta__slug-row">
						<span className="measured-title-meta__slug-label">
							{ __( 'Slug', 'measured-events' ) }
						</span>
						<button
							type="button"
							className="measured-title-meta__slug"
							onClick={ openSlugField }
							aria-label={ sprintf(
								/* translators: %s: The page's slug. */
								__( 'Edit slug: %s', 'measured-events' ),
								slugText
							) }
						>
							{ slugText }
						</button>
					</p>
				</>,
				hosts.after
			) }
		</>
	);
}

registerPlugin( 'measured-title-meta', { render: TitleMeta } );
