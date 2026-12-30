/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	MediaPlaceholder,
	RichText,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	Button,
	PanelBody,
	SelectControl,
	ToggleControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { GRAPHICS, type GraphicName } from '../../graphics';
import {
	CheckIcon,
	ChatIcon,
	TILE_ICONS,
	type TileIconName,
} from '../../icons';
import {
	MediaButtons,
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	blocksHaveText,
	plainText,
	useRequiredFields,
	type Media,
	type Option,
} from '../shared';

type Variant =
	'three-column' | 'two-column' | 'one-column' | 'blocks' | 'four-tiles';
type TileColor = 'plum' | 'wine' | 'blood';

interface Tile {
	label: string;
	icon: TileIconName;
	color: TileColor;
}

interface ImageTile {
	eyebrow: string;
	title: string;
	text: string;
	mediaId: number;
	mediaUrl: string;
}

interface Attributes extends Record< string, unknown > {
	variant: Variant;
	heading: string;
	mediaId: number;
	mediaUrl: string;
	secondaryMediaId: number;
	secondaryMediaUrl: string;
	quote: string;
	citation: string;
	citationDetail: string;
	graphic: GraphicName;
	showList: boolean;
	listHeading: string;
	listItems: string[];
	showStatement: boolean;
	statement: string;
	introHeading: string;
	introText: string;
	tiles: Tile[];
	closingText: string;
	imageTiles: ImageTile[];
}

interface InnerBlock {
	name: string;
	attributes: Record< string, unknown >;
	innerBlocks: InnerBlock[];
}

const IMAGE_TYPES = [ 'image' ];
const INLINE_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];
const BODY_BLOCKS = [ 'core/paragraph', 'core/list' ];
const COLUMN_COUNT = 3;
const LIST_SIZES = [ 3, 4, 6 ];
const MAX_TILES = 18;
const IMAGE_TILE_COUNT = 4;
const EMPTY_IMAGE_TILE: ImageTile = {
	eyebrow: '',
	title: '',
	text: '',
	mediaId: 0,
	mediaUrl: '',
};

/**
 * Always exactly four tiles, whatever was saved.
 *
 * @param saved The saved tiles.
 */
const fourTiles = ( saved: ImageTile[] = [] ): ImageTile[] =>
	Array.from( { length: IMAGE_TILE_COUNT }, ( _, index ) => ( {
		...EMPTY_IMAGE_TILE,
		...saved[ index ],
	} ) );

const COLUMN_TEMPLATE: [ string ][] = Array.from(
	{ length: COLUMN_COUNT },
	() => [ 'measured/panel-column' ]
);
const BODY_TEMPLATE: [ string, Record< string, unknown > ][] = [
	[
		'core/paragraph',
		{ placeholder: __( 'Body text…', 'measured-events' ) },
	],
];

const GRAPHIC_OPTIONS: Option< GraphicName >[] = (
	Object.keys( GRAPHICS ) as GraphicName[]
 ).map( ( value ) => ( { label: GRAPHICS[ value ].label, value } ) );

const ICON_OPTIONS: Option< TileIconName >[] = (
	Object.keys( TILE_ICONS ) as TileIconName[]
 ).map( ( value ) => ( { label: TILE_ICONS[ value ].label, value } ) );

const COLOR_OPTIONS: Option< TileColor >[] = [
	{ label: __( 'Plum', 'measured-events' ), value: 'plum' },
	{ label: __( 'Wine', 'measured-events' ), value: 'wine' },
	{ label: __( 'Blood', 'measured-events' ), value: 'blood' },
];

// New tiles continue the Figma icon and colour sequence.
const TILE_SEQUENCE: Pick< Tile, 'icon' | 'color' >[] = [
	{ icon: 'thumb-up', color: 'plum' },
	{ icon: 'chart-pin', color: 'wine' },
	{ icon: 'file-dock', color: 'plum' },
	{ icon: 'calendar', color: 'blood' },
	{ icon: 'box', color: 'plum' },
	{ icon: 'refresh', color: 'wine' },
	{ icon: 'pipe', color: 'blood' },
	{ icon: 'package', color: 'plum' },
	{ icon: 'order', color: 'blood' },
	{ icon: 'check-ring', color: 'plum' },
	{ icon: 'lightning-ring', color: 'wine' },
	{ icon: 'line-alt', color: 'plum' },
];

const number = ( index: number ) => String( index + 1 ).padStart( 2, '0' );

/**
 * Labels of the empty required fields for the current layout.
 *
 * @param attributes  Block attributes.
 * @param innerBlocks The panel's inner blocks.
 */
function missingFields(
	attributes: Attributes,
	innerBlocks: InnerBlock[]
): string[] {
	const missing: string[] = [];
	const need = ( value: unknown, label: string ) => {
		if ( plainText( value ) === '' ) {
			missing.push( label );
		}
	};

	// The 4 tiles heading is optional; every other layout needs one.
	if ( attributes.variant !== 'four-tiles' ) {
		need( attributes.heading, __( 'Heading', 'measured-events' ) );
	}

	switch ( attributes.variant ) {
		case 'three-column':
			need( attributes.mediaUrl, __( 'Image', 'measured-events' ) );
			innerBlocks.forEach( ( column, index ) => {
				const label = sprintf(
					/* translators: %d: column number. */
					__( 'Column %d', 'measured-events' ),
					index + 1
				);
				need(
					column.attributes.heading,
					sprintf(
						/* translators: %s: column label, e.g. "Column 1". */
						__( '%s heading', 'measured-events' ),
						label
					)
				);
				if ( ! blocksHaveText( column.innerBlocks ) ) {
					missing.push(
						sprintf(
							/* translators: %s: column label, e.g. "Column 1". */
							__( '%s text', 'measured-events' ),
							label
						)
					);
				}
			} );
			break;

		case 'two-column':
			if ( ! blocksHaveText( innerBlocks ) ) {
				missing.push( __( 'Body text', 'measured-events' ) );
			}
			need( attributes.mediaUrl, __( 'Image', 'measured-events' ) );
			need( attributes.quote, __( 'Quote', 'measured-events' ) );
			need( attributes.citation, __( 'Quote name', 'measured-events' ) );
			need(
				attributes.citationDetail,
				__( 'Quote detail', 'measured-events' )
			);
			break;

		case 'one-column':
			if ( ! blocksHaveText( innerBlocks ) ) {
				missing.push( __( 'Body text', 'measured-events' ) );
			}
			need( attributes.mediaUrl, __( 'First image', 'measured-events' ) );
			need(
				attributes.secondaryMediaUrl,
				__( 'Second image', 'measured-events' )
			);
			if ( attributes.showList ) {
				need(
					attributes.listHeading,
					__( 'List heading', 'measured-events' )
				);
				attributes.listItems.forEach( ( item, index ) =>
					need(
						item,
						sprintf(
							/* translators: %d: list item number. */
							__( 'List item %d', 'measured-events' ),
							index + 1
						)
					)
				);
			}
			if ( attributes.showStatement ) {
				need(
					attributes.statement,
					__( 'Statement', 'measured-events' )
				);
			}
			break;

		case 'blocks':
			need(
				attributes.introHeading,
				__( 'Intro heading', 'measured-events' )
			);
			need( attributes.introText, __( 'Intro text', 'measured-events' ) );
			if ( ! attributes.tiles.length ) {
				missing.push( __( 'At least one tile', 'measured-events' ) );
			}
			attributes.tiles.forEach( ( tile, index ) =>
				need(
					tile.label,
					sprintf(
						/* translators: %d: tile number. */
						__( 'Tile %d label', 'measured-events' ),
						index + 1
					)
				)
			);
			need(
				attributes.closingText,
				__( 'Closing text', 'measured-events' )
			);
			break;

		case 'four-tiles':
			fourTiles( attributes.imageTiles ).forEach( ( tile, index ) => {
				const n = index + 1;
				need(
					tile.mediaUrl,
					/* translators: %d: tile number. */
					sprintf( __( 'Tile %d image', 'measured-events' ), n )
				);
				need(
					tile.title,
					/* translators: %d: tile number. */
					sprintf( __( 'Tile %d heading', 'measured-events' ), n )
				);
				need(
					tile.text,
					/* translators: %d: tile number. */
					sprintf( __( 'Tile %d text', 'measured-events' ), n )
				);
			} );
			break;
	}

	return missing;
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const {
		variant,
		mediaId,
		mediaUrl,
		secondaryMediaId,
		secondaryMediaUrl,
		graphic,
		showList,
		listItems,
		showStatement,
		tiles,
	} = attributes;
	const imageTiles = fourTiles( attributes.imageTiles );

	const innerBlocks = useSelect(
		( select ) =>
			select( blockEditorStore ).getBlocks( clientId ) as InnerBlock[],
		[ clientId ]
	);

	const missing = missingFields( attributes, innerBlocks );
	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [
			'measured-panel',
			`measured-panel--${ variant }`,
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const isColumns = variant === 'three-column';
	const innerBlocksProps = useInnerBlocksProps(
		{
			className: isColumns
				? 'measured-panel__columns'
				: 'measured-panel__body',
		},
		isColumns
			? {
					allowedBlocks: [ 'measured/panel-column' ],
					template: COLUMN_TEMPLATE,
					templateLock: 'all',
				}
			: {
					allowedBlocks: BODY_BLOCKS,
					template: BODY_TEMPLATE,
				}
	);

	const GraphicComponent = GRAPHICS[ graphic ]?.Component;

	// -- Field helpers -------------------------------------------------------
	const text = (
		tagName: string,
		className: string,
		key: keyof Attributes,
		placeholder: string,
		formats: string[] = []
	) => (
		<RichText
			tagName={ tagName as 'p' }
			className={ className }
			value={ attributes[ key ] as string }
			allowedFormats={ formats }
			placeholder={ placeholder }
			onChange={ ( value: string ) =>
				setAttributes( { [ key ]: value } )
			}
		/>
	);

	const headingField = ( className = 'measured-panel__heading' ) =>
		text( 'h2', className, 'heading', __( 'Heading', 'measured-events' ) );

	const media = (
		url: string,
		onSelect: ( value: Media ) => void,
		className: string,
		label: string
	) => (
		<figure className={ `measured-panel__media ${ className }` }>
			{ url ? (
				<img className="measured-panel__image" src={ url } alt="" />
			) : (
				<MediaPlaceholder
					icon="format-image"
					labels={ { title: label } }
					allowedTypes={ IMAGE_TYPES }
					accept="image/*"
					onSelect={ onSelect }
				/>
			) }
		</figure>
	);

	const setPrimary = ( value: Media ) =>
		setAttributes( { mediaId: value.id, mediaUrl: value.url } );
	const setSecondary = ( value: Media ) =>
		setAttributes( {
			secondaryMediaId: value.id,
			secondaryMediaUrl: value.url,
		} );

	const setListSize = ( size: number ) => {
		const next = listItems.slice( 0, size );
		while ( next.length < size ) {
			next.push( '' );
		}
		setAttributes( { listItems: next } );
	};

	const updateTile = ( index: number, changes: Partial< Tile > ) =>
		setAttributes( {
			tiles: tiles.map( ( tile, i ) =>
				i === index ? { ...tile, ...changes } : tile
			),
		} );

	const addTile = () =>
		setAttributes( {
			tiles: [
				...tiles,
				{
					label: '',
					...TILE_SEQUENCE[ tiles.length % TILE_SEQUENCE.length ],
				},
			],
		} );

	const removeTile = ( index: number ) =>
		setAttributes( { tiles: tiles.filter( ( _, i ) => i !== index ) } );

	const updateImageTile = ( index: number, changes: Partial< ImageTile > ) =>
		setAttributes( {
			imageTiles: imageTiles.map( ( tile, i ) =>
				i === index ? { ...tile, ...changes } : tile
			),
		} );

	const tileText = (
		index: number,
		key: 'eyebrow' | 'title' | 'text',
		tagName: string,
		placeholder: string,
		formats: string[] = []
	) => (
		<RichText
			tagName={ tagName as 'p' }
			className={ `measured-panel__image-tile-${
				key === 'text' ? 'copy' : key
			}` }
			value={ imageTiles[ index ][ key ] }
			allowedFormats={ formats }
			placeholder={ placeholder }
			onChange={ ( value: string ) =>
				updateImageTile( index, { [ key ]: value } )
			}
		/>
	);

	// -- Layouts -------------------------------------------------------------
	const layouts: Record< Variant, JSX.Element > = {
		'three-column': (
			<>
				<div className="measured-panel__feature">
					{ media(
						mediaUrl,
						setPrimary,
						'measured-panel__media--wide',
						__( 'Image', 'measured-events' )
					) }
					{ headingField(
						'measured-panel__heading measured-panel__heading--feature'
					) }
				</div>
				<div { ...innerBlocksProps } />
			</>
		),

		'two-column': (
			<div className="measured-panel__split">
				<div className="measured-panel__text">
					{ headingField() }
					<div { ...innerBlocksProps } />
				</div>
				<div className="measured-panel__aside">
					{ media(
						mediaUrl,
						setPrimary,
						'measured-panel__media--tall',
						__( 'Image', 'measured-events' )
					) }
					<figure className="measured-panel__quote">
						{ text(
							'p',
							'measured-panel__quote-text',
							'quote',
							__( 'Quote…', 'measured-events' ),
							INLINE_FORMATS
						) }
						<figcaption className="measured-panel__citation">
							<ChatIcon className="measured-panel__citation-icon" />
							<span className="measured-panel__citation-text">
								{ text(
									'span',
									'measured-panel__citation-name',
									'citation',
									__( 'Name', 'measured-events' )
								) }
								{ text(
									'span',
									'measured-panel__citation-detail',
									'citationDetail',
									__( 'Company or role', 'measured-events' )
								) }
							</span>
						</figcaption>
					</figure>
					{ GraphicComponent && (
						<div
							className="measured-panel__graphic"
							aria-hidden="true"
						>
							<GraphicComponent />
						</div>
					) }
				</div>
			</div>
		),

		'one-column': (
			<>
				{ headingField() }
				<div className="measured-panel__split">
					<div { ...innerBlocksProps } />
					<div className="measured-panel__gallery">
						{ media(
							mediaUrl,
							setPrimary,
							'measured-panel__media--primary',
							__( 'First image', 'measured-events' )
						) }
						{ media(
							secondaryMediaUrl,
							setSecondary,
							'measured-panel__media--secondary',
							__( 'Second image', 'measured-events' )
						) }
					</div>
				</div>
				{ showList && (
					<div className="measured-panel__list">
						{ text(
							'h3',
							'measured-panel__list-heading',
							'listHeading',
							__( 'List heading', 'measured-events' )
						) }
						<ul
							className={ `measured-panel__checklist measured-panel__checklist--${ listItems.length }` }
						>
							{ listItems.map( ( item, index ) => (
								<li
									key={ index }
									className="measured-panel__check-item"
								>
									<CheckIcon className="measured-panel__check-icon" />
									<RichText
										tagName="span"
										value={ item }
										allowedFormats={ [] }
										placeholder={ sprintf(
											/* translators: %d: list item number. */
											__(
												'List item %d',
												'measured-events'
											),
											index + 1
										) }
										onChange={ ( value: string ) =>
											setAttributes( {
												listItems: listItems.map(
													( current, i ) =>
														i === index
															? value
															: current
												),
											} )
										}
									/>
								</li>
							) ) }
						</ul>
					</div>
				) }
				{ showStatement && (
					<div className="measured-panel__statement">
						<hr className="measured-panel__rule" />
						{ text(
							'p',
							'measured-panel__statement-text',
							'statement',
							__( 'Statement', 'measured-events' )
						) }
					</div>
				) }
			</>
		),

		blocks: (
			<>
				{ headingField() }
				<div className="measured-panel__intro">
					{ text(
						'p',
						'measured-panel__intro-heading',
						'introHeading',
						__( 'Intro heading', 'measured-events' )
					) }
					{ text(
						'p',
						'measured-panel__intro-text',
						'introText',
						__( 'Intro text', 'measured-events' ),
						INLINE_FORMATS
					) }
				</div>
				<ol className="measured-panel__tiles">
					{ tiles.map( ( tile, index ) => {
						const Icon = TILE_ICONS[ tile.icon ]?.Component;
						return (
							<li
								key={ index }
								className={ `measured-panel__tile measured-panel__tile--${ tile.color }` }
							>
								<span
									className="measured-panel__tile-marker"
									aria-hidden="true"
								>
									<span className="measured-panel__tile-number">
										{ number( index ) }
									</span>
									{ Icon && (
										<Icon className="measured-panel__tile-icon" />
									) }
								</span>
								<RichText
									tagName="span"
									className="measured-panel__tile-label"
									value={ tile.label }
									allowedFormats={ [] }
									placeholder={ __(
										'Tile label',
										'measured-events'
									) }
									onChange={ ( value: string ) =>
										updateTile( index, { label: value } )
									}
								/>
							</li>
						);
					} ) }
				</ol>
				{ text(
					'p',
					'measured-panel__closing',
					'closingText',
					__( 'Closing text', 'measured-events' ),
					INLINE_FORMATS
				) }
			</>
		),

		'four-tiles': (
			<>
				{ text(
					'h2',
					'measured-panel__heading',
					'heading',
					__( 'Heading (optional)', 'measured-events' )
				) }
				<ul className="measured-panel__image-tiles">
					{ imageTiles.map( ( tile, index ) => (
						<li
							key={ index }
							className="measured-panel__image-tile"
						>
							{ media(
								tile.mediaUrl,
								( value ) =>
									updateImageTile( index, {
										mediaId: value.id,
										mediaUrl: value.url,
									} ),
								'measured-panel__media--tile',
								sprintf(
									/* translators: %d: tile number. */
									__( 'Tile %d image', 'measured-events' ),
									index + 1
								)
							) }
							<div className="measured-panel__image-tile-text">
								{ tileText(
									index,
									'eyebrow',
									'p',
									__(
										'Eyebrow (optional)',
										'measured-events'
									)
								) }
								{ tileText(
									index,
									'title',
									'h3',
									__( 'Tile heading', 'measured-events' )
								) }
								{ tileText(
									index,
									'text',
									'p',
									__( 'Tile text', 'measured-events' ),
									INLINE_FORMATS
								) }
							</div>
						</li>
					) ) }
				</ul>
			</>
		),
	};

	// -- Sidebar -------------------------------------------------------------
	const hasImages = variant !== 'blocks' && variant !== 'four-tiles';

	return (
		<>
			<InspectorControls>
				<div style={ { padding: '0 16px' } }>
					<RequiredFieldsNotice missing={ missing } />
				</div>

				{ variant === 'two-column' && (
					<PanelBody title={ __( 'Settings', 'measured-events' ) }>
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Graphic', 'measured-events' ) }
							value={ graphic }
							options={ GRAPHIC_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( {
									graphic: value as GraphicName,
								} )
							}
						/>
					</PanelBody>
				) }

				{ variant === 'one-column' && (
					<PanelBody
						title={ __( 'Optional sections', 'measured-events' ) }
					>
						<VStack spacing={ 4 }>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __( 'Checklist', 'measured-events' ) }
								checked={ showList }
								onChange={ ( value: boolean ) =>
									setAttributes( { showList: value } )
								}
							/>
							{ showList && (
								<SelectControl
									__next40pxDefaultSize
									label={ __(
										'Checklist items',
										'measured-events'
									) }
									help={ __(
										'A checklist needs 3, 4 or 6 items.',
										'measured-events'
									) }
									value={ String( listItems.length ) }
									options={ LIST_SIZES.map( ( size ) => ( {
										label: String( size ),
										value: String( size ),
									} ) ) }
									onChange={ ( value: string ) =>
										setListSize( Number( value ) )
									}
								/>
							) }
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __( 'Statement', 'measured-events' ) }
								checked={ showStatement }
								onChange={ ( value: boolean ) =>
									setAttributes( { showStatement: value } )
								}
							/>
						</VStack>
					</PanelBody>
				) }

				{ variant === 'blocks' && (
					<PanelBody title={ __( 'Tiles', 'measured-events' ) }>
						<VStack spacing={ 4 }>
							{ tiles.map( ( tile, index ) => (
								<fieldset
									key={ index }
									className="measured-panel-tile-settings"
								>
									<legend>
										{ sprintf(
											/* translators: %s: tile number, e.g. 02. */
											__( 'Tile %s', 'measured-events' ),
											number( index )
										) }
									</legend>
									<SelectControl
										__next40pxDefaultSize
										label={ __(
											'Icon',
											'measured-events'
										) }
										value={ tile.icon }
										options={ ICON_OPTIONS }
										onChange={ ( value: string ) =>
											updateTile( index, {
												icon: value as TileIconName,
											} )
										}
									/>
									<SelectControl
										__next40pxDefaultSize
										label={ __(
											'Colour',
											'measured-events'
										) }
										value={ tile.color }
										options={ COLOR_OPTIONS }
										onChange={ ( value: string ) =>
											updateTile( index, {
												color: value as TileColor,
											} )
										}
									/>
									<Button
										variant="link"
										isDestructive
										onClick={ () => removeTile( index ) }
									>
										{ __(
											'Remove tile',
											'measured-events'
										) }
									</Button>
								</fieldset>
							) ) }
							<Button
								__next40pxDefaultSize
								variant="secondary"
								disabled={ tiles.length >= MAX_TILES }
								onClick={ addTile }
							>
								{ __( 'Add tile', 'measured-events' ) }
							</Button>
						</VStack>
					</PanelBody>
				) }

				{ variant === 'four-tiles' && (
					<PanelBody title={ __( 'Images', 'measured-events' ) }>
						<VStack spacing={ 4 }>
							<p className="measured-panel-help">
								{ __(
									'Landscape images work best: they are cropped to 3:2.',
									'measured-events'
								) }
							</p>
							{ imageTiles.map( ( tile, index ) => (
								<fieldset
									key={ index }
									className="measured-panel-tile-settings"
								>
									<legend>
										{ sprintf(
											/* translators: %s: tile number, e.g. 02. */
											__( 'Tile %s', 'measured-events' ),
											number( index )
										) }
									</legend>
									<MediaButtons
										id={ tile.mediaId }
										url={ tile.mediaUrl }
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
										onSelect={ ( value: Media ) =>
											updateImageTile( index, {
												mediaId: value.id,
												mediaUrl: value.url,
											} )
										}
										onRemove={ () =>
											updateImageTile( index, {
												mediaId: 0,
												mediaUrl: '',
											} )
										}
									/>
								</fieldset>
							) ) }
						</VStack>
					</PanelBody>
				) }

				{ hasImages && (
					<PanelBody title={ __( 'Images', 'measured-events' ) }>
						<VStack spacing={ 4 }>
							<MediaButtons
								id={ mediaId }
								url={ mediaUrl }
								types={ IMAGE_TYPES }
								chooseLabel={
									variant === 'one-column'
										? __(
												'Choose first image',
												'measured-events'
											)
										: __(
												'Choose image',
												'measured-events'
											)
								}
								replaceLabel={
									variant === 'one-column'
										? __(
												'Replace first image',
												'measured-events'
											)
										: __(
												'Replace image',
												'measured-events'
											)
								}
								removeLabel={
									variant === 'one-column'
										? __(
												'Remove first image',
												'measured-events'
											)
										: __(
												'Remove image',
												'measured-events'
											)
								}
								onSelect={ setPrimary }
								onRemove={ () =>
									setAttributes( {
										mediaId: 0,
										mediaUrl: '',
									} )
								}
							/>
							{ variant === 'one-column' && (
								<MediaButtons
									id={ secondaryMediaId }
									url={ secondaryMediaUrl }
									types={ IMAGE_TYPES }
									chooseLabel={ __(
										'Choose second image',
										'measured-events'
									) }
									replaceLabel={ __(
										'Replace second image',
										'measured-events'
									) }
									removeLabel={ __(
										'Remove second image',
										'measured-events'
									) }
									onSelect={ setSecondary }
									onRemove={ () =>
										setAttributes( {
											secondaryMediaId: 0,
											secondaryMediaUrl: '',
										} )
									}
								/>
							) }
						</VStack>
					</PanelBody>
				) }
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				<div className="measured-panel__inner">
					{ layouts[ variant ] }
				</div>
			</section>
		</>
	);
}
