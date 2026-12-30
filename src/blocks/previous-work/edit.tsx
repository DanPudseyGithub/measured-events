/**
 * WordPress dependencies
 */
import {
	InnerBlocks,
	InspectorControls,
	RichText,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
} from '../shared';

interface Attributes extends Record< string, unknown > {
	heading: string;
}

const ITEM_BLOCK = 'measured/previous-work-item';
const TESTIMONIALS_BLOCK = 'measured/previous-work-testimonials';
const ALLOWED_BLOCKS = [ ITEM_BLOCK, TESTIMONIALS_BLOCK ];

// New overviews start with one item each way round, then a testimonial row.
const TEMPLATE: [ string, Record< string, unknown > ][] = [
	[ ITEM_BLOCK, { layout: 'text-left' } ],
	[ ITEM_BLOCK, { layout: 'text-right' } ],
	[ TESTIMONIALS_BLOCK, {} ],
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const { heading } = attributes;

	const childCount = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ),
		[ clientId ]
	);

	const missing: string[] = [];
	if ( plainText( heading ) === '' ) {
		missing.push( __( 'Heading', 'measured-events' ) );
	}
	if ( childCount === 0 ) {
		missing.push(
			__( 'At least one work item or testimonial row', 'measured-events' )
		);
	}
	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [
			'measured-previous-work',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-previous-work__items' },
		{
			allowedBlocks: ALLOWED_BLOCKS,
			template: TEMPLATE,
			templateLock: false,
			renderAppender: InnerBlocks.ButtonBlockAppender,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<RequiredFieldsNotice missing={ missing } />
					<p className="measured-previous-work-help">
						{ __(
							'Add work items and testimonial rows with the + button, and drag them into any order. Each work item has its own layout setting.',
							'measured-events'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				<div className="measured-previous-work__inner">
					<RichText
						tagName="h2"
						className="measured-previous-work__heading"
						value={ heading }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						placeholder={ __( 'Heading', 'measured-events' ) }
						onChange={ ( value: string ) =>
							setAttributes( { heading: value } )
						}
					/>
					<div { ...innerBlocksProps } />
				</div>
			</section>
		</>
	);
}
