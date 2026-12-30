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
	PanelBody,
	SelectControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import type { CSSProperties } from 'react';

/**
 * Internal dependencies
 */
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

type Variant = 'default' | 'weddings';

interface Stat {
	value: string;
	label: string;
	detail: string;
}

interface Image {
	id: number;
	url: string;
}

interface Attributes extends Record< string, unknown > {
	variant: Variant;
	label: string;
	meta: string;
	stats: Stat[];
	images: Image[];
	quote: string;
	citation: string;
}

interface InnerBlock {
	attributes: Record< string, unknown >;
	innerBlocks: InnerBlock[];
}

const VARIANT_OPTIONS: Option< Variant >[] = [
	{ label: __( 'Default', 'measured-events' ), value: 'default' },
	{ label: __( 'Weddings', 'measured-events' ), value: 'weddings' },
];

const STAT_COUNTS = [ 2, 3, 4 ];
const IMAGE_COUNT = 4;
const IMAGE_TYPES = [ 'image' ];
const EMPTY_STAT: Stat = { value: '', label: '', detail: '' };
const EMPTY_IMAGE: Image = { id: 0, url: '' };

const COLUMN_BLOCK = 'measured/case-study-column';
// New case studies start with these eyebrows; editors can change them.
const COLUMN_TEMPLATE: [ string, Record< string, unknown > ][] = [
	[ COLUMN_BLOCK, { eyebrow: __( 'The brief', 'measured-events' ) } ],
	[ COLUMN_BLOCK, { eyebrow: __( 'Delivery', 'measured-events' ) } ],
];

// Image slots, named by their place in the 2 × 2 set.
const IMAGE_LABELS = [
	__( 'Large image (top row)', 'measured-events' ),
	__( 'Narrow image (top row)', 'measured-events' ),
	__( 'Narrow image (bottom row)', 'measured-events' ),
	__( 'Wide image (bottom row)', 'measured-events' ),
];

function imagesOf( images: Image[] ): Image[] {
	return Array.from(
		{ length: IMAGE_COUNT },
		( _, index ) => images[ index ] ?? EMPTY_IMAGE
	);
}

function missingFields(
	attributes: Attributes,
	columns: InnerBlock[]
): string[] {
	const missing: string[] = [];
	const need = ( value: unknown, label: string ) => {
		if ( plainText( value ) === '' ) {
			missing.push( label );
		}
	};

	need( attributes.label, __( 'Label', 'measured-events' ) );

	columns.forEach( ( column, index ) => {
		const n = index + 1;
		need(
			column.attributes.eyebrow,
			/* translators: %d: column number. */
			sprintf( __( 'Column %d eyebrow', 'measured-events' ), n )
		);
		need(
			column.attributes.heading,
			/* translators: %d: column number. */
			sprintf( __( 'Column %d heading', 'measured-events' ), n )
		);
		if ( ! blocksHaveText( column.innerBlocks ) ) {
			missing.push(
				/* translators: %d: column number. */
				sprintf( __( 'Column %d text', 'measured-events' ), n )
			);
		}
	} );

	attributes.stats.forEach( ( stat, index ) => {
		const n = index + 1;
		need(
			stat.value,
			/* translators: %d: statistic number. */
			sprintf( __( 'Statistic %d number', 'measured-events' ), n )
		);
		need(
			stat.label,
			/* translators: %d: statistic number. */
			sprintf( __( 'Statistic %d label', 'measured-events' ), n )
		);
	} );

	imagesOf( attributes.images ).forEach( ( image, index ) => {
		if ( ! image.url ) {
			missing.push( IMAGE_LABELS[ index ] );
		}
	} );

	need( attributes.quote, __( 'Quote', 'measured-events' ) );
	need( attributes.citation, __( 'Quote credit', 'measured-events' ) );

	return missing;
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const { variant, label, meta, stats, quote, citation } = attributes;
	const images = imagesOf( attributes.images );

	const columns = useSelect(
		( select ) =>
			select( blockEditorStore ).getBlocks( clientId ) as InnerBlock[],
		[ clientId ]
	);

	const missing = missingFields( attributes, columns );
	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [
			'measured-case-study',
			`measured-case-study--${ variant }`,
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'measured-case-study__narrative' },
		{
			allowedBlocks: [ COLUMN_BLOCK ],
			template: COLUMN_TEMPLATE,
			templateLock: 'all',
		}
	);

	const updateStat = ( index: number, changes: Partial< Stat > ) =>
		setAttributes( {
			stats: stats.map( ( stat, i ) =>
				i === index ? { ...stat, ...changes } : stat
			),
		} );

	const setStatCount = ( count: number ) => {
		const next = stats.slice( 0, count );
		while ( next.length < count ) {
			next.push( { ...EMPTY_STAT } );
		}
		setAttributes( { stats: next } );
	};

	const setImage = ( index: number, value: Image ) =>
		setAttributes( {
			images: images.map( ( image, i ) =>
				i === index ? { id: value.id, url: value.url } : image
			),
		} );

	const text = (
		tagName: string,
		className: string,
		value: string,
		onChange: ( next: string ) => void,
		placeholder: string
	) => (
		<RichText
			tagName={ tagName as 'p' }
			className={ className }
			value={ value }
			allowedFormats={ [] }
			placeholder={ placeholder }
			onChange={ onChange }
		/>
	);

	const image = ( index: number, className: string ) => {
		const { url } = images[ index ];
		return (
			<figure className={ `measured-case-study__media ${ className }` }>
				{ url ? (
					<img
						className="measured-case-study__image"
						src={ url }
						alt=""
					/>
				) : (
					<MediaPlaceholder
						icon="format-image"
						labels={ { title: IMAGE_LABELS[ index ] } }
						allowedTypes={ IMAGE_TYPES }
						accept="image/*"
						onSelect={ ( value ) =>
							setImage( index, value as unknown as Image )
						}
					/>
				) }
			</figure>
		);
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __( 'Variant', 'measured-events' ) }
							value={ variant }
							options={ VARIANT_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { variant: value as Variant } )
							}
						/>
						<SelectControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __( 'Statistics', 'measured-events' ) }
							value={ String( stats.length ) }
							options={ STAT_COUNTS.map( ( count ) => ( {
								label: String( count ),
								value: String( count ),
							} ) ) }
							onChange={ ( value: string ) =>
								setStatCount( Number( value ) )
							}
						/>
					</VStack>
				</PanelBody>
				<PanelBody
					title={ __( 'Images', 'measured-events' ) }
					initialOpen={ false }
				>
					<VStack spacing={ 4 }>
						{ images.map( ( item, index ) => (
							<div key={ index }>
								<p className="measured-case-study-settings__label">
									{ IMAGE_LABELS[ index ] }
								</p>
								<MediaButtons
									id={ item.id }
									url={ item.url }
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
										setImage( index, value )
									}
									onRemove={ () =>
										setImage( index, EMPTY_IMAGE )
									}
								/>
							</div>
						) ) }
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				<div className="measured-case-study__inner">
					<header className="measured-case-study__header">
						{ text(
							'h2',
							'measured-case-study__label',
							label,
							( value ) => setAttributes( { label: value } ),
							__( 'Case study 01', 'measured-events' )
						) }
						{ text(
							'p',
							'measured-case-study__meta',
							meta,
							( value ) => setAttributes( { meta: value } ),
							__(
								'Client, location (optional)',
								'measured-events'
							)
						) }
					</header>
					<div { ...innerBlocksProps } />
				</div>

				<div className="measured-case-study__band">
					<ul
						className="measured-case-study__stats"
						style={
							{
								'--measured-case-study-stats': stats.length,
							} as CSSProperties
						}
					>
						{ stats.map( ( stat, index ) => (
							<li
								key={ index }
								className="measured-case-study__stat"
							>
								{ text(
									'p',
									'measured-case-study__stat-value',
									stat.value,
									( value ) => updateStat( index, { value } ),
									__( 'Number', 'measured-events' )
								) }
								{ text(
									'p',
									'measured-case-study__stat-label',
									stat.label,
									( value ) =>
										updateStat( index, { label: value } ),
									__( 'Label', 'measured-events' )
								) }
								{ text(
									'p',
									'measured-case-study__stat-detail',
									stat.detail,
									( value ) =>
										updateStat( index, { detail: value } ),
									__( 'Detail (optional)', 'measured-events' )
								) }
							</li>
						) ) }
					</ul>
				</div>

				<div className="measured-case-study__inner">
					<div className="measured-case-study__gallery">
						<div className="measured-case-study__gallery-row measured-case-study__gallery-row--top">
							{ image( 0, 'measured-case-study__media--large' ) }
							{ image( 1, 'measured-case-study__media--narrow' ) }
						</div>
						<div className="measured-case-study__gallery-row measured-case-study__gallery-row--bottom">
							{ image( 2, 'measured-case-study__media--narrow' ) }
							{ image( 3, 'measured-case-study__media--wide' ) }
						</div>
					</div>
					<figure className="measured-case-study__quote">
						{ text(
							'blockquote',
							'measured-case-study__quote-text',
							quote,
							( value ) => setAttributes( { quote: value } ),
							__( '“Quote”', 'measured-events' )
						) }
						<figcaption className="measured-case-study__citation">
							{ text(
								'span',
								'measured-case-study__citation-text',
								citation,
								( value ) =>
									setAttributes( { citation: value } ),
								__( 'Name, role', 'measured-events' )
							) }
						</figcaption>
					</figure>
				</div>
			</section>
		</>
	);
}
