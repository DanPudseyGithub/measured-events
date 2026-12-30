/**
 * Post editor only (enqueued from inc/enqueue.php).
 *
 * The page settings (Site theme panel, page name and slug notes) are a
 * separate script, ./page-settings.ts, so they also load in the Site Editor.
 *
 * Core text blocks are allowed in the post editor (allowed_block_types_all)
 * so they can be used inside Rich text, but they must not be inserted at the
 * top level. Setting `ancestor` keeps them inside measured/rich-text and
 * tabs (measured/tab), and, for paragraphs and lists, inside the body text
 * areas. core/video is only for tabs.
 */

/**
 * WordPress dependencies
 */
import { addFilter } from '@wordpress/hooks';
import type { BlockConfiguration } from '@wordpress/blocks';

const RICH_TEXT_BLOCK = 'measured/rich-text';
const TAB_BLOCK = 'measured/tab';

// Blocks with body text areas made of paragraphs and lists.
const BODY_TEXT_BLOCKS = [
	'measured/panel',
	'measured/case-study',
	'measured/heading-reveal',
];
const BODY_TEXT_ALLOWED = new Set( [ 'core/paragraph', 'core/list' ] );

// Blocks with their own `parent` (core/list-item, core/button) already stay
// inside their container, so they are not listed here.
const RICH_TEXT_ONLY = new Set( [
	'core/paragraph',
	'core/heading',
	'core/list',
	'core/quote',
	'core/image',
	'core/buttons',
	'core/separator',
	'core/table',
	'core/video',
] );

addFilter(
	'blocks.registerBlockType',
	'measured-events/rich-text-only',
	( settings: BlockConfiguration, name: string ): BlockConfiguration => {
		if ( ! RICH_TEXT_ONLY.has( name ) ) {
			return settings;
		}

		return {
			...settings,
			ancestor: BODY_TEXT_ALLOWED.has( name )
				? [ RICH_TEXT_BLOCK, TAB_BLOCK, ...BODY_TEXT_BLOCKS ]
				: [ RICH_TEXT_BLOCK, TAB_BLOCK ],
		};
	}
);
