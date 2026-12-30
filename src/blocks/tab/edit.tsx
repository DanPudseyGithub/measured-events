/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { plainText } from '../shared';

interface Attributes extends Record< string, unknown > {
	label: string;
}

// Rich text, images and video. These core blocks are only allowed inside
// Rich text, the body text areas and tabs (src/ts/editor.ts).
export const TAB_BLOCKS = [
	'core/paragraph',
	'core/heading',
	'core/list',
	'core/quote',
	'core/table',
	'core/buttons',
	'core/separator',
	'core/image',
	'core/video',
];

const TEMPLATE: [ string, Record< string, unknown > ][] = [
	[
		'core/paragraph',
		{
			placeholder: __(
				'Tab content: text, images and video…',
				'measured-events'
			),
		},
	],
];

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const blockProps = useBlockProps( { className: 'measured-tabs__panel' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-tab__content' },
		{ allowedBlocks: TAB_BLOCKS, template: TEMPLATE }
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Tab', 'measured-events' ) }>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Label', 'measured-events' ) }
						help={ __(
							'Also names the tab’s link, e.g. #privacy-policy.',
							'measured-events'
						) }
						value={ plainText( attributes.label ) }
						onChange={ ( value: string ) =>
							setAttributes( { label: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
