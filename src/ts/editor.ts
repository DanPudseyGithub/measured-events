/**
 * Post editor only (enqueued from inc/enqueue.php).
 *
 * Registers the "Site theme" document panel (./site-theme-panel.tsx) and the
 * page name and slug notes around the title (./title-meta.tsx).
 *
 * Core text blocks are allowed in the post editor (allowed_block_types_all)
 * so they can be used inside Rich text, but they must not be inserted at the
 * top level. Setting `ancestor` keeps them inside measured/rich-text (and,
 * for paragraphs and lists, inside the Panel's body text).
 */

/**
 * WordPress dependencies
 */
import { addFilter } from '@wordpress/hooks';
import type { BlockConfiguration } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import './site-theme-panel';
import './title-meta';

const RICH_TEXT_BLOCK = 'measured/rich-text';

// Blocks with body text areas made of paragraphs and lists.
const BODY_TEXT_BLOCKS = [ 'measured/panel' ];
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
				? [ RICH_TEXT_BLOCK, ...BODY_TEXT_BLOCKS ]
				: [ RICH_TEXT_BLOCK ],
		};
	}
);
