/**
 * WordPress dependencies
 */
import {
	RichText,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

interface Attributes extends Record< string, unknown > {
	heading: string;
}

const ALLOWED_BLOCKS = [ 'core/paragraph', 'core/list' ];
const TEMPLATE: [ string, Record< string, unknown > ][] = [
	[
		'core/paragraph',
		{ placeholder: __( 'Body text…', 'measured-events' ) },
	],
];

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const blockProps = useBlockProps( { className: 'measured-panel__column' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-panel__body' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			// The panel locks its columns; their body text stays editable.
			templateLock: false,
		}
	);

	return (
		<div { ...blockProps }>
			<hr className="measured-panel__rule" />
			<RichText
				tagName="h3"
				className="measured-panel__column-heading"
				value={ attributes.heading }
				allowedFormats={ [] }
				placeholder={ __( 'Column heading', 'measured-events' ) }
				onChange={ ( value: string ) =>
					setAttributes( { heading: value } )
				}
			/>
			<div { ...innerBlocksProps } />
		</div>
	);
}
