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
	eyebrow: string;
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
	const blockProps = useBlockProps( {
		className: 'measured-case-study__column',
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-case-study__body' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			// The case study locks its columns; their body text stays editable.
			templateLock: false,
		}
	);

	return (
		<div { ...blockProps }>
			<RichText
				tagName="p"
				className="measured-case-study__eyebrow"
				value={ attributes.eyebrow }
				allowedFormats={ [] }
				placeholder={ __( 'Eyebrow', 'measured-events' ) }
				onChange={ ( value: string ) =>
					setAttributes( { eyebrow: value } )
				}
			/>
			<RichText
				tagName="h3"
				className="measured-case-study__heading"
				value={ attributes.heading }
				allowedFormats={ [] }
				placeholder={ __( 'Heading', 'measured-events' ) }
				onChange={ ( value: string ) =>
					setAttributes( { heading: value } )
				}
			/>
			<div { ...innerBlocksProps } />
		</div>
	);
}
