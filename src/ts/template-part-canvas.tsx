/**
 * Style the header, the footer and the menus when they are edited on their
 * own in the Site Editor (Patterns → Header or Footer, and Navigation).
 *
 * On a page, the header and footer template parts' wrappers carry the
 * site-header or site-footer class that all their styles hang off, and the
 * header's Navigation blocks carry site-header__nav. Edited on their own,
 * none of these wrappers exist, so the blocks show unstyled. This adds a
 * class to the editor canvas body, and the styles target the canvas's root
 * container instead:
 *
 * - measured-editing-header / measured-editing-footer, from the template
 *   part's area: src/scss/layout/_header.scss and _footer.scss.
 * - measured-editing-navigation, for a Navigation menu: src/scss/editor.scss.
 *   The menu's title goes in --measured-menu-title, shown as the column
 *   heading (eyebrow) above it, as in the site menu.
 *
 * Editor only: nothing here runs on the front end.
 */

/**
 * WordPress dependencies
 */
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { registerPlugin } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import { useEditorCanvas } from './lib/editor-canvas';

const KINDS = [ 'header', 'footer', 'navigation' ];

type EditedRecord = {
	area?: string;
	title?: string | { raw?: string; rendered?: string };
};

function recordTitle( record: EditedRecord | undefined ): string {
	const title = record?.title;

	return typeof title === 'string' ? title : ( title?.raw ?? '' );
}

function PartCanvas(): null {
	const { kind, title } = useSelect( ( select ) => {
		const editor = select( editorStore );
		const postType = editor.getCurrentPostType() as string;

		if ( postType !== 'wp_template_part' && postType !== 'wp_navigation' ) {
			return { kind: '', title: '' };
		}

		const record = select( coreStore ).getEditedEntityRecord(
			'postType',
			postType,
			editor.getCurrentPostId() as string | number
		) as EditedRecord | undefined;

		return postType === 'wp_navigation'
			? { kind: 'navigation', title: recordTitle( record ) }
			: { kind: record?.area ?? '', title: '' };
	}, [] );

	useEditorCanvas(
		( { doc, iframed } ) => {
			// Only the canvas iframe: never the admin page's own body.
			if ( ! iframed ) {
				return;
			}

			KINDS.forEach( ( name ) =>
				doc.body.classList.toggle(
					`measured-editing-${ name }`,
					name === kind
				)
			);

			if ( kind === 'navigation' && title ) {
				// A CSS string, for `content`.
				doc.body.style.setProperty(
					'--measured-menu-title',
					JSON.stringify( title )
				);
			} else {
				doc.body.style.removeProperty( '--measured-menu-title' );
			}
		},
		[ kind, title ]
	);

	return null;
}

registerPlugin( 'measured-events-part-canvas', {
	render: PartCanvas,
} );
