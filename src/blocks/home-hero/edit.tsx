/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	FocalPointPicker,
	PanelBody,
	SelectControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { GRAPHICS, type GraphicName } from '../../graphics';
import {
	MediaButtons,
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
	type Media,
	CENTRE_FOCAL_POINT,
	focalPosition,
	type FocalPoint,
} from '../shared';

interface Tile {
	title: string;
	text: string;
	pageId: number;
}

interface Attributes extends Record< string, unknown > {
	heading: string;
	eyebrow: string;
	intro: string;
	mediaId: number;
	mediaUrl: string;
	focalPoint: FocalPoint;
	tiles: Tile[];
}

interface PageRecord {
	id: number;
	title: { rendered: string };
}

// Each tile slot keeps its colour scheme and graphic (Figma: Event).
const SLOTS: GraphicName[] = [
	'festivals',
	'weddings',
	'brands',
	'stadium',
	'masterclasses',
];

const EMPTY_TILE: Tile = { title: '', text: '', pageId: 0 };
const IMAGE_TYPES = [ 'image' ];
const INLINE_FORMATS = [ 'core/bold', 'core/italic' ];

function tilesOf( tiles: Tile[] ): Tile[] {
	return SLOTS.map( ( _, index ) => ( {
		...EMPTY_TILE,
		...( tiles[ index ] ?? {} ),
	} ) );
}

function number( index: number ): string {
	return String( index + 1 ).padStart( 2, '0' );
}

function decode( html: string ): string {
	const element = document.createElement( 'textarea' );
	element.innerHTML = html;
	return element.value;
}

function Arrow() {
	return (
		<svg
			className="measured-home-hero__arrow"
			width="20"
			height="20"
			viewBox="0 0 20 20"
			fill="none"
			aria-hidden="true"
		>
			<path
				d="M5 15L15 5M15 13V5H7"
				stroke="currentColor"
				strokeWidth="1.45"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const { heading, eyebrow, intro, mediaId, mediaUrl, focalPoint } =
		attributes;
	const tiles = tilesOf( attributes.tiles );

	const pages = useSelect(
		( select ) =>
			( select( coreStore ).getEntityRecords( 'postType', 'page', {
				per_page: -1,
				status: 'publish',
				orderby: 'title',
				order: 'asc',
				_fields: 'id,title',
			} ) as PageRecord[] | null ) ?? [],
		[]
	);

	const missing: string[] = [];
	if ( plainText( heading ) === '' ) {
		missing.push( __( 'Heading', 'measured-events' ) );
	}
	tiles.forEach( ( tile, index ) => {
		if ( plainText( tile.title ) === '' ) {
			missing.push(
				sprintf(
					/* translators: %s: tile number, e.g. 01. */
					__( 'Tile %s title', 'measured-events' ),
					number( index )
				)
			);
		}
	} );
	useRequiredFields( clientId, missing );

	const setTile = ( index: number, patch: Partial< Tile > ) =>
		setAttributes( {
			tiles: tiles.map( ( tile, i ) =>
				i === index ? { ...tile, ...patch } : tile
			),
		} );

	const pageOptions = [
		{
			label: __( 'No page yet (Coming soon)', 'measured-events' ),
			value: '0',
		},
		...pages.map( ( page ) => ( {
			label: decode( page.title.rendered ) || `#${ page.id }`,
			value: String( page.id ),
		} ) ),
	];

	const blockProps = useBlockProps( {
		className: [
			'measured-home-hero',
			mediaUrl ? 'has-image' : '',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Tiles', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						<p className="measured-home-hero-help">
							{ __(
								'Each tile links to its page. A tile with no page shows Coming soon and is not clickable.',
								'measured-events'
							) }
						</p>
						{ tiles.map( ( tile, index ) => (
							<SelectControl
								key={ SLOTS[ index ] }
								__next40pxDefaultSize
								label={ sprintf(
									/* translators: %s: tile number, e.g. 01. */
									__( 'Tile %s page', 'measured-events' ),
									number( index )
								) }
								value={ String( tile.pageId ) }
								options={ pageOptions }
								onChange={ ( value: string ) =>
									setTile( index, {
										pageId: Number( value ),
									} )
								}
							/>
						) ) }
					</VStack>
				</PanelBody>

				<PanelBody
					title={ __( 'Background image', 'measured-events' ) }
					initialOpen={ false }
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
							onSelect={ ( media: Media ) =>
								setAttributes( {
									mediaId: media.id,
									mediaUrl: media.url,
									focalPoint: CENTRE_FOCAL_POINT,
								} )
							}
							onRemove={ () =>
								setAttributes( { mediaId: 0, mediaUrl: '' } )
							}
						/>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />

				<div className="measured-home-hero__media" aria-hidden="true">
					{ mediaUrl && (
						<img
							className="measured-home-hero__image"
							src={ mediaUrl }
							alt=""
							style={ {
								objectPosition: focalPosition( focalPoint ),
							} }
						/>
					) }
				</div>

				<div className="measured-home-hero__stage">
					<div className="measured-home-hero__directory">
						<header className="measured-home-hero__header">
							<RichText
								tagName="h1"
								className="measured-home-hero__heading"
								value={ heading }
								allowedFormats={ INLINE_FORMATS }
								placeholder={ __(
									'Heading',
									'measured-events'
								) }
								onChange={ ( value: string ) =>
									setAttributes( { heading: value } )
								}
							/>
							<div className="measured-home-hero__summary">
								<RichText
									tagName="p"
									className="measured-home-hero__eyebrow"
									value={ eyebrow }
									allowedFormats={ [] }
									placeholder={ __(
										'Eyebrow',
										'measured-events'
									) }
									onChange={ ( value: string ) =>
										setAttributes( { eyebrow: value } )
									}
								/>
								<RichText
									tagName="p"
									className="measured-home-hero__lede"
									value={ intro }
									allowedFormats={ INLINE_FORMATS }
									placeholder={ __(
										'Introduction',
										'measured-events'
									) }
									onChange={ ( value: string ) =>
										setAttributes( { intro: value } )
									}
								/>
							</div>
						</header>

						<ul className="measured-home-hero__tiles">
							{ tiles.map( ( tile, index ) => {
								const slot = SLOTS[ index ];
								const { Component: Graphic } = GRAPHICS[ slot ];
								const isFeature = index === 0;
								const isComingSoon =
									! tile.pageId ||
									! pages.some(
										( page ) => page.id === tile.pageId
									);

								return (
									<li
										key={ slot }
										className={ [
											'measured-home-hero__item',
											isFeature
												? 'measured-home-hero__item--feature'
												: '',
										]
											.filter( Boolean )
											.join( ' ' ) }
									>
										<div
											className={ [
												'measured-home-hero__tile',
												`measured-home-hero__tile--${ slot }`,
												isFeature
													? 'measured-home-hero__tile--feature'
													: '',
												isComingSoon
													? 'is-coming-soon'
													: '',
											]
												.filter( Boolean )
												.join( ' ' ) }
										>
											<span
												className="measured-home-hero__graphic"
												aria-hidden="true"
											>
												<Graphic />
											</span>

											<span className="measured-home-hero__tile-top">
												<span className="measured-home-hero__index">
													{ number( index ) }
												</span>
												{ isComingSoon ? (
													<span className="measured-home-hero__badge">
														{ __(
															'Coming soon',
															'measured-events'
														) }
													</span>
												) : (
													<span className="measured-home-hero__action">
														<Arrow />
													</span>
												) }
											</span>

											<div className="measured-home-hero__tile-text">
												<RichText
													tagName="h2"
													className="measured-home-hero__tile-title"
													value={ tile.title }
													allowedFormats={ [] }
													placeholder={ __(
														'Event type',
														'measured-events'
													) }
													onChange={ (
														value: string
													) =>
														setTile( index, {
															title: value,
														} )
													}
												/>
												<RichText
													tagName="p"
													className="measured-home-hero__tile-detail"
													value={ tile.text }
													allowedFormats={ [] }
													placeholder={ __(
														'Short description',
														'measured-events'
													) }
													onChange={ (
														value: string
													) =>
														setTile( index, {
															text: value,
														} )
													}
												/>
											</div>
										</div>
									</li>
								);
							} ) }
						</ul>
					</div>
				</div>
			</section>
		</>
	);
}
