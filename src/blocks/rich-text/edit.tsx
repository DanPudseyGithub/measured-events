/**
 * WordPress dependencies
 */
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import type { synchronizeBlocksWithTemplate } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import metadata from './block.json';

type Template = NonNullable<
	Parameters< typeof synchronizeBlocksWithTemplate >[ 1 ]
>;

const TEMPLATE: Template = [
	[
		'core/paragraph',
		{ placeholder: __( 'Start writing…', 'measured-events' ) },
	],
];

export default function Edit() {
	const blockProps = useBlockProps( { className: 'measured-rich-text' } );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: metadata.allowedBlocks,
		template: TEMPLATE,
		templateLock: false,
	} );

	return <div { ...innerBlocksProps } />;
}
