/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import Edit from './edit';
import metadata from './block.json';
import './style.scss';
import './editor.scss';

// Dynamic block: markup comes from render.php, so nothing is saved.
registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
