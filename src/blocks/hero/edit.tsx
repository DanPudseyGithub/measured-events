/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	MediaReplaceFlow,
	MediaUpload,
	MediaUploadCheck,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	Button,
	FocalPointPicker,
	PanelBody,
	SelectControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { GRAPHICS, type GraphicName } from '../../graphics';
import type { Option } from '../shared';

type Variant = 'default' | 'weddings';
type Graphic = GraphicName | 'none';

interface Pillar {
	label: string;
	text: string;
}

interface FocalPoint {
	x: number;
	y: number;
}

interface Attributes extends Record< string, unknown > {
	variant: Variant;
	title: string;
	intro: string;
	graphic: Graphic;
	mediaId: number;
	mediaUrl: string;
	focalPoint: FocalPoint;
	pillars: Pillar[];
}

interface Media {
	id: number;
	url: string;
}

const MAX_PILLARS = 4;
const ALLOWED_MEDIA_TYPES = [ 'image' ];
const INLINE_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

const VARIANT_OPTIONS: Option< Variant >[] = [
	{ label: __( 'Default (black)', 'measured-events' ), value: 'default' },
	{
		label: __( 'Weddings (terracotta)', 'measured-events' ),
		value: 'weddings',
	},
];

const GRAPHIC_OPTIONS: Option< Graphic >[] = [
	{ label: __( 'None', 'measured-events' ), value: 'none' },
	...( Object.keys( GRAPHICS ) as GraphicName[] ).map( ( value ) => ( {
		label: GRAPHICS[ value ].label,
		value,
	} ) ),
];

const PILLAR_COUNT_OPTIONS = Array.from(
	{ length: MAX_PILLARS + 1 },
	( _, count ) => ( {
		label: count === 0 ? __( 'None', 'measured-events' ) : String( count ),
		value: String( count ),
	} )
);

// Figma copy, used as placeholders.
const PILLAR_PLACEHOLDERS = [
	__(
		'Listening carefully to understand our clients’ goals & objectives',
		'measured-events'
	),
	__(
		'Sophisticated bars & staff with seamless operations to save time & stress',
		'measured-events'
	),
	__(
		'Carefully considered menus with premium, delicious products',
		'measured-events'
	),
	__(
		'Discerning & discreet customer service from a sober team',
		'measured-events'
	),
];

const pillarNumber = ( index: number ) =>
	String( index + 1 ).padStart( 2, '0' );

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const {
		variant,
		title,
		intro,
		graphic,
		mediaId,
		mediaUrl,
		focalPoint,
		pillars = [],
	} = attributes;

	const visiblePillars = pillars.slice( 0, MAX_PILLARS );
	const GraphicComponent =
		graphic !== 'none' ? GRAPHICS[ graphic ]?.Component : undefined;

	const blockProps = useBlockProps( {
		className: [
			'measured-hero',
			`measured-hero--${ variant }`,
			mediaUrl ? 'has-image' : '',
			GraphicComponent ? 'has-graphic' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const onSelectMedia = ( media: Media ) =>
		setAttributes( {
			mediaId: media.id,
			mediaUrl: media.url,
			focalPoint: { x: 0.5, y: 0.5 },
		} );

	const onRemoveMedia = () =>
		setAttributes( {
			mediaId: 0,
			mediaUrl: '',
			focalPoint: { x: 0.5, y: 0.5 },
		} );

	const setPillarCount = ( count: number ) => {
		const next = visiblePillars.slice( 0, count );

		while ( next.length < count ) {
			next.push( { label: '', text: '' } );
		}

		setAttributes( { pillars: next } );
	};

	const updatePillar = ( index: number, changes: Partial< Pillar > ) =>
		setAttributes( {
			pillars: visiblePillars.map( ( pillar, i ) =>
				i === index ? { ...pillar, ...changes } : pillar
			),
		} );

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					mediaId={ mediaId }
					mediaURL={ mediaUrl }
					allowedTypes={ ALLOWED_MEDIA_TYPES }
					accept="image/*"
					onSelect={ onSelectMedia }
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
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Variant', 'measured-events' ) }
							value={ variant }
							options={ VARIANT_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { variant: value as Variant } )
							}
						/>
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Hero graphic', 'measured-events' ) }
							help={ __(
								'Hidden on mobile.',
								'measured-events'
							) }
							value={ graphic }
							options={ GRAPHIC_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { graphic: value as Graphic } )
							}
						/>
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Pillars', 'measured-events' ) }
							help={ __(
								'Each pillar is a quarter of the width.',
								'measured-events'
							) }
							value={ String( visiblePillars.length ) }
							options={ PILLAR_COUNT_OPTIONS }
							onChange={ ( value: string ) =>
								setPillarCount( Number( value ) )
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
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelectMedia }
								allowedTypes={ ALLOWED_MEDIA_TYPES }
								value={ mediaId }
								render={ ( { open }: { open: () => void } ) => (
									<Button
										__next40pxDefaultSize
										variant="secondary"
										onClick={ open }
									>
										{ mediaUrl
											? __(
													'Replace image',
													'measured-events'
												)
											: __(
													'Choose image',
													'measured-events'
												) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ mediaUrl && (
							<Button
								__next40pxDefaultSize
								variant="tertiary"
								isDestructive
								onClick={ onRemoveMedia }
							>
								{ __( 'Remove image', 'measured-events' ) }
							</Button>
						) }
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				{ mediaUrl && (
					<div className="measured-hero__media" aria-hidden="true">
						<img
							className="measured-hero__image is-loaded"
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

				<div className="measured-hero__header">
					<div className="measured-hero__grid">
						<RichText
							tagName="h1"
							className="measured-hero__title"
							value={ title }
							allowedFormats={ [] }
							placeholder={ __(
								'Hero title',
								'measured-events'
							) }
							onChange={ ( value: string ) =>
								setAttributes( { title: value } )
							}
						/>
						{ GraphicComponent && (
							<div className="measured-hero__graphic">
								<GraphicComponent
									aria-hidden="true"
									focusable="false"
								/>
							</div>
						) }
					</div>
				</div>

				<div className="measured-hero__body">
					<RichText
						tagName="p"
						className="measured-hero__intro"
						value={ intro }
						allowedFormats={ INLINE_FORMATS }
						placeholder={ __(
							'Introduction: a sentence or two about this page.',
							'measured-events'
						) }
						onChange={ ( value: string ) =>
							setAttributes( { intro: value } )
						}
					/>

					{ visiblePillars.length > 0 && (
						<ul className="measured-hero__pillars">
							{ visiblePillars.map( ( pillar, index ) => (
								<li
									className="measured-hero__pillar"
									key={ index }
								>
									<RichText
										tagName="span"
										className="measured-hero__pillar-label"
										value={ pillar.label }
										allowedFormats={ [] }
										placeholder={ pillarNumber( index ) }
										aria-label={ sprintf(
											/* translators: %d: pillar number. */
											__(
												'Pillar %d label',
												'measured-events'
											),
											index + 1
										) }
										onChange={ ( value: string ) =>
											updatePillar( index, {
												label: value,
											} )
										}
									/>
									<RichText
										tagName="p"
										className="measured-hero__pillar-text"
										value={ pillar.text }
										allowedFormats={ INLINE_FORMATS }
										placeholder={
											PILLAR_PLACEHOLDERS[ index ]
										}
										aria-label={ sprintf(
											/* translators: %d: pillar number. */
											__(
												'Pillar %d text',
												'measured-events'
											),
											index + 1
										) }
										onChange={ ( value: string ) =>
											updatePillar( index, {
												text: value,
											} )
										}
									/>
								</li>
							) ) }
						</ul>
					) }
				</div>
			</section>
		</>
	);
}
