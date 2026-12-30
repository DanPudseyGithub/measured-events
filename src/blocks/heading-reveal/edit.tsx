/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	MediaPlaceholder,
	MediaReplaceFlow,
	RichText,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	FocalPointPicker,
	PanelBody,
	SelectControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	MediaButtons,
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
	type Media,
	type Option,
} from '../shared';

type Theme = 'default' | 'weddings';

interface FocalPoint {
	x: number;
	y: number;
}

interface Attributes extends Record< string, unknown > {
	theme: Theme;
	heading: string;
	mediaId: number;
	mediaUrl: string;
	focalPoint: FocalPoint;
}

const IMAGE_TYPES = [ 'image' ];
const BODY_BLOCKS = [ 'core/paragraph', 'core/list' ];
const BODY_TEMPLATE: [ string, Record< string, unknown > ][] = [
	[
		'core/paragraph',
		{ placeholder: __( 'Body text (optional)…', 'measured-events' ) },
	],
];

const THEME_OPTIONS: Option< Theme >[] = [
	{ label: __( 'Default', 'measured-events' ), value: 'default' },
	{ label: __( 'Weddings', 'measured-events' ), value: 'weddings' },
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const { theme, heading, mediaId, mediaUrl, focalPoint } = attributes;

	const missing: string[] = [];
	if ( plainText( heading ) === '' ) {
		missing.push( __( 'Heading', 'measured-events' ) );
	}
	if ( ! mediaUrl ) {
		missing.push( __( 'Image', 'measured-events' ) );
	}
	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [
			'measured-heading-reveal',
			`measured-heading-reveal--${ theme }`,
			mediaUrl ? 'has-image' : 'no-image',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-heading-reveal__body' },
		{ allowedBlocks: BODY_BLOCKS, template: BODY_TEMPLATE }
	);

	const onSelect = ( media: Media ) =>
		setAttributes( {
			mediaId: media.id,
			mediaUrl: media.url,
			focalPoint: { x: 0.5, y: 0.5 },
		} );

	const onRemove = () =>
		setAttributes( {
			mediaId: 0,
			mediaUrl: '',
			focalPoint: { x: 0.5, y: 0.5 },
		} );

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					mediaId={ mediaId }
					mediaURL={ mediaUrl }
					allowedTypes={ IMAGE_TYPES }
					accept="image/*"
					onSelect={ onSelect }
					name={
						mediaUrl
							? __( 'Replace image', 'measured-events' )
							: __( 'Add image', 'measured-events' )
					}
				/>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Theme', 'measured-events' ) }
							help={ __(
								'Default uses the Panel heading; Weddings uses the serif heading.',
								'measured-events'
							) }
							value={ theme }
							options={ THEME_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { theme: value as Theme } )
							}
						/>
					</VStack>
				</PanelBody>
				<PanelBody
					title={ __( 'Background image', 'measured-events' ) }
				>
					<VStack spacing={ 4 }>
						{ mediaUrl && (
							<FocalPointPicker
								__nextHasNoMarginBottom
								label={ __( 'Focal point', 'measured-events' ) }
								url={ mediaUrl }
								value={ focalPoint }
								onChange={ ( value: FocalPoint ) =>
									setAttributes( { focalPoint: value } )
								}
							/>
						) }
						<MediaButtons
							id={ mediaId }
							url={ mediaUrl }
							types={ IMAGE_TYPES }
							chooseLabel={ __(
								'Choose image',
								'measured-events'
							) }
							replaceLabel={ __(
								'Replace image',
								'measured-events'
							) }
							removeLabel={ __(
								'Remove image',
								'measured-events'
							) }
							onSelect={ onSelect }
							onRemove={ onRemove }
						/>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				{ mediaUrl && (
					<div
						className="measured-heading-reveal__mask"
						aria-hidden="true"
					>
						<img
							className="measured-heading-reveal__image"
							src={ mediaUrl }
							alt=""
							style={ {
								objectPosition: `${ focalPoint.x * 100 }% ${
									focalPoint.y * 100
								}%`,
							} }
						/>
					</div>
				) }
				<div className="measured-heading-reveal__inner">
					<div className="measured-heading-reveal__content">
						<RichText
							tagName="h2"
							className="measured-heading-reveal__heading"
							value={ heading }
							allowedFormats={ [] }
							placeholder={ __( 'Heading', 'measured-events' ) }
							onChange={ ( value: string ) =>
								setAttributes( { heading: value } )
							}
						/>
						<div { ...innerBlocksProps } />
					</div>
				</div>
				{ ! mediaUrl && (
					<div className="measured-heading-reveal__placeholder">
						<MediaPlaceholder
							icon="format-image"
							labels={ {
								title: __(
									'Background image',
									'measured-events'
								),
							} }
							allowedTypes={ IMAGE_TYPES }
							accept="image/*"
							onSelect={ onSelect }
						/>
					</div>
				) }
			</section>
		</>
	);
}
