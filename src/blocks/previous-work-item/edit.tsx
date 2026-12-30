/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	MediaPlaceholder,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	FocalPointPicker,
	FormTokenField,
	PanelBody,
	SelectControl,
	ToolbarButton,
	ToolbarGroup,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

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

type Layout = 'text-left' | 'text-right';

interface FocalPoint {
	x: number;
	y: number;
}

interface Attributes extends Record< string, unknown > {
	layout: Layout;
	heading: string;
	tagline: string;
	copy: string;
	tags: string[];
	mediaId: number;
	mediaUrl: string;
	focalPoint: FocalPoint;
}

const MAX_TAGS = 6;
const IMAGE_TYPES = [ 'image' ];
const INLINE_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

const LAYOUT_OPTIONS: Option< Layout >[] = [
	{
		label: __( 'Text left, image right', 'measured-events' ),
		value: 'text-left',
	},
	{
		label: __( 'Text right, image left', 'measured-events' ),
		value: 'text-right',
	},
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const {
		layout,
		heading,
		tagline,
		copy,
		tags,
		mediaId,
		mediaUrl,
		focalPoint,
	} = attributes;

	const missing: string[] = [];
	if ( plainText( heading ) === '' ) {
		missing.push( __( 'Heading', 'measured-events' ) );
	}
	if ( plainText( copy ) === '' ) {
		missing.push( __( 'Copy', 'measured-events' ) );
	}
	if ( ! mediaUrl ) {
		missing.push( __( 'Image', 'measured-events' ) );
	}
	useRequiredFields( clientId, missing );

	const onSelectMedia = ( media: Media ) =>
		setAttributes( {
			mediaId: media.id,
			mediaUrl: media.url,
			focalPoint: { x: 0.5, y: 0.5 },
		} );

	const blockProps = useBlockProps( {
		className: [
			'measured-previous-work-item',
			`measured-previous-work-item--${ layout }`,
			mediaUrl ? 'has-image' : '',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon="align-pull-left"
						label={ __(
							'Text left, image right',
							'measured-events'
						) }
						isPressed={ layout === 'text-left' }
						onClick={ () =>
							setAttributes( { layout: 'text-left' } )
						}
					/>
					<ToolbarButton
						icon="align-pull-right"
						label={ __(
							'Text right, image left',
							'measured-events'
						) }
						isPressed={ layout === 'text-right' }
						onClick={ () =>
							setAttributes( { layout: 'text-right' } )
						}
					/>
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<RequiredFieldsNotice missing={ missing } />
						<SelectControl
							__next40pxDefaultSize
							label={ __( 'Layout', 'measured-events' ) }
							help={ __(
								'On mobile the copy always comes first, then the image.',
								'measured-events'
							) }
							value={ layout }
							options={ LAYOUT_OPTIONS }
							onChange={ ( value: string ) =>
								setAttributes( { layout: value as Layout } )
							}
						/>
						<FormTokenField
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ sprintf(
								/* translators: %d: maximum number of tags. */
								__( 'Tags (up to %d)', 'measured-events' ),
								MAX_TAGS
							) }
							value={ tags }
							maxLength={ MAX_TAGS }
							__experimentalShowHowTo={ false }
							onChange={ ( value ) =>
								setAttributes( {
									tags: value
										.map( ( tag ) =>
											( typeof tag === 'string'
												? tag
												: tag.value
											).trim()
										)
										.filter( Boolean )
										.slice( 0, MAX_TAGS ),
								} )
							}
						/>
						<p className="measured-previous-work-item-help">
							{ __(
								'Optional. Press Enter or type a comma after each tag.',
								'measured-events'
							) }
						</p>
					</VStack>
				</PanelBody>

				<PanelBody title={ __( 'Image', 'measured-events' ) }>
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
							onSelect={ onSelectMedia }
							onRemove={ () =>
								setAttributes( { mediaId: 0, mediaUrl: '' } )
							}
						/>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<article { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />

				<figure className="measured-previous-work-item__media">
					{ mediaUrl ? (
						<img
							className="measured-previous-work-item__image"
							src={ mediaUrl }
							alt=""
							style={ {
								objectPosition: `${ focalPoint.x * 100 }% ${
									focalPoint.y * 100
								}%`,
							} }
						/>
					) : (
						<MediaPlaceholder
							icon="format-image"
							labels={ {
								title: __( 'Image', 'measured-events' ),
								instructions: '',
							} }
							accept="image/*"
							allowedTypes={ IMAGE_TYPES }
							onSelect={ onSelectMedia }
						/>
					) }
				</figure>

				<div className="measured-previous-work-item__details">
					<RichText
						tagName="h3"
						className="measured-previous-work-item__heading"
						value={ heading }
						allowedFormats={ [] }
						placeholder={ __( 'Heading', 'measured-events' ) }
						onChange={ ( value: string ) =>
							setAttributes( { heading: value } )
						}
					/>
					<RichText
						tagName="p"
						className="measured-previous-work-item__tagline"
						value={ tagline }
						allowedFormats={ INLINE_FORMATS }
						placeholder={ __(
							'Tagline (optional)',
							'measured-events'
						) }
						onChange={ ( value: string ) =>
							setAttributes( { tagline: value } )
						}
					/>
					<RichText
						tagName="p"
						className="measured-previous-work-item__copy"
						value={ copy }
						allowedFormats={ INLINE_FORMATS }
						placeholder={ __( 'Copy', 'measured-events' ) }
						onChange={ ( value: string ) =>
							setAttributes( { copy: value } )
						}
					/>
					{ tags.length > 0 && (
						<ul className="measured-previous-work-item__tags">
							{ tags.slice( 0, MAX_TAGS ).map( ( tag, index ) => (
								<li
									key={ `${ tag }-${ index }` }
									className="measured-previous-work-item__tag"
								>
									{ tag }
								</li>
							) ) }
						</ul>
					) }
				</div>
			</article>
		</>
	);
}
