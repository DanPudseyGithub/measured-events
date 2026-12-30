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
	TextControl,
	__experimentalHStack as HStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { GRAPHICS, type GraphicName } from '../../graphics';
import {
	RequiredFieldsNotice,
	useRequiredFields,
	type Option,
} from '../shared';

type Variant = 'default' | 'weddings';
type Graphic = GraphicName | 'none';
type Speed = 'slow' | 'medium' | 'fast';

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
	ribbonWords: string[];
	ribbonSpeed: Speed;
}

interface Media {
	id: number;
	url: string;
}

const MAX_PILLARS = 4;
const MIN_WORDS = 4;
const MAX_WORDS = 12;

// Pixels per second; the same values as render.php.
const PACE: Record< Speed, number > = { slow: 40, medium: 80, fast: 140 };

const SPEED_OPTIONS: Option< Speed >[] = [
	{ label: __( 'Slow', 'measured-events' ), value: 'slow' },
	{ label: __( 'Medium', 'measured-events' ), value: 'medium' },
	{ label: __( 'Fast', 'measured-events' ), value: 'fast' },
];

// Each variant's own default graphic.
const DEFAULT_GRAPHIC: Record< Variant, Graphic > = {
	default: 'festivals',
	weddings: 'weddings',
};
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

/**
 * The ribbon as render.php builds it: the words repeated to fill a wide
 * screen, twice over, with the loop's duration estimated from their length.
 *
 * @param props       Props.
 * @param props.words The words.
 * @param props.speed The chosen speed.
 */
function Ribbon( { words, speed }: { words: string[]; speed: Speed } ) {
	const width = words.reduce(
		( sum, word ) => sum + word.length * 14 + 70,
		0
	);
	const copies = Math.max( 1, Math.ceil( 2600 / Math.max( 1, width ) ) );
	const set = Array.from( { length: copies }, () => words ).flat();
	const group = (
		<div className="measured-hero__ribbon-group">
			{ set.map( ( word, index ) => (
				<span key={ index } style={ { display: 'contents' } }>
					<span className="measured-hero__ribbon-word">{ word }</span>
					<span className="measured-hero__ribbon-dot" />
				</span>
			) ) }
		</div>
	);

	return (
		<div
			className="measured-hero__ribbon"
			style={
				{
					'--measured-hero-ribbon-duration': `${ (
						( width * copies ) /
						PACE[ speed ]
					).toFixed( 2 ) }s`,
				} as React.CSSProperties
			}
			aria-hidden="true"
		>
			<div className="measured-hero__ribbon-track">
				{ group }
				{ group }
			</div>
		</div>
	);
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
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
		ribbonWords = [],
		ribbonSpeed = 'medium',
	} = attributes;

	const isWeddings = variant === 'weddings';
	const visiblePillars = isWeddings ? [] : pillars.slice( 0, MAX_PILLARS );
	const words = ribbonWords.slice( 0, MAX_WORDS );
	const filledWords = words.map( ( word ) => word.trim() ).filter( Boolean );

	const missing: string[] = [];
	if ( isWeddings ) {
		words.forEach( ( word, index ) => {
			if ( ! word.trim() ) {
				missing.push(
					sprintf(
						/* translators: %d: ribbon word number. */
						__( 'Ribbon word %d', 'measured-events' ),
						index + 1
					)
				);
			}
		} );
	}
	useRequiredFields( clientId, missing );

	const setVariant = ( next: Variant ) =>
		setAttributes( {
			variant: next,
			// Swap to the new variant's graphic unless one was chosen.
			...( graphic === DEFAULT_GRAPHIC[ variant ]
				? { graphic: DEFAULT_GRAPHIC[ next ] }
				: {} ),
		} );

	const setWord = ( index: number, value: string ) =>
		setAttributes( {
			ribbonWords: words.map( ( word, i ) =>
				i === index ? value : word
			),
		} );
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
								setVariant( value as Variant )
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
						{ ! isWeddings && (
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
						) }
					</VStack>
				</PanelBody>

				{ isWeddings && (
					<PanelBody title={ __( 'Ribbon', 'measured-events' ) }>
						<VStack spacing={ 4 }>
							<RequiredFieldsNotice missing={ missing } />
							<SelectControl
								__next40pxDefaultSize
								label={ __( 'Speed', 'measured-events' ) }
								value={ ribbonSpeed }
								options={ SPEED_OPTIONS }
								onChange={ ( value: string ) =>
									setAttributes( {
										ribbonSpeed: value as Speed,
									} )
								}
							/>
							{ words.map( ( word, index ) => (
								<HStack key={ index } alignment="bottom">
									<TextControl
										__next40pxDefaultSize
										__nextHasNoMarginBottom
										label={ sprintf(
											/* translators: %d: ribbon word number. */
											__( 'Word %d', 'measured-events' ),
											index + 1
										) }
										value={ word }
										onChange={ ( value: string ) =>
											setWord( index, value )
										}
									/>
									<Button
										__next40pxDefaultSize
										icon="no-alt"
										label={ sprintf(
											/* translators: %d: ribbon word number. */
											__(
												'Remove word %d',
												'measured-events'
											),
											index + 1
										) }
										disabled={ words.length <= MIN_WORDS }
										onClick={ () =>
											setAttributes( {
												ribbonWords: words.filter(
													( _, i ) => i !== index
												),
											} )
										}
									/>
								</HStack>
							) ) }
							<Button
								__next40pxDefaultSize
								variant="secondary"
								disabled={ words.length >= MAX_WORDS }
								onClick={ () =>
									setAttributes( {
										ribbonWords: [ ...words, '' ],
									} )
								}
							>
								{ __( 'Add word', 'measured-events' ) }
							</Button>
							<p className="measured-hero-help">
								{ sprintf(
									/* translators: 1: minimum, 2: maximum number of words. */
									__(
										'Between %1$d and %2$d words.',
										'measured-events'
									),
									MIN_WORDS,
									MAX_WORDS
								) }
							</p>
						</VStack>
					</PanelBody>
				) }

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

				{ isWeddings && (
					<div
						className="measured-hero__overlay"
						aria-hidden="true"
					/>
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

				{ isWeddings && filledWords.length > 0 && (
					<Ribbon words={ filledWords } speed={ ribbonSpeed } />
				) }
			</section>
		</>
	);
}
