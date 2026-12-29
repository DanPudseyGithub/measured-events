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
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	PanelBody,
	SelectControl,
	TextControl,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { MediaButtons, type Media, type Option } from '../shared';

type Variant = 'simple' | 'showreel' | 'mask-reveal';

interface Attributes extends Record< string, unknown > {
	variant: Variant;
	videoId: number;
	videoUrl: string;
	posterId: number;
	posterUrl: string;
	buttonLabel: string;
	heading: string;
	text: string;
}

const VIDEO_TYPES = [ 'video' ];
const IMAGE_TYPES = [ 'image' ];
const INLINE_FORMATS = [ 'core/bold', 'core/italic', 'core/link' ];

const VARIANT_OPTIONS: Option< Variant >[] = [
	{ label: __( 'Simple', 'measured-events' ), value: 'simple' },
	{ label: __( 'Showreel', 'measured-events' ), value: 'showreel' },
	{ label: __( 'Mask reveal', 'measured-events' ), value: 'mask-reveal' },
];

const defaultButtonLabel = ( variant: Variant ) =>
	variant === 'showreel'
		? __( 'Play showreel', 'measured-events' )
		: __( 'Play video', 'measured-events' );

/** Figma "Icon - Video" (same file as assets/images/icon-video.svg). */
const PlayIcon = () => (
	<svg
		className="measured-video__play-icon"
		width="36"
		height="36"
		viewBox="0 0 36 36"
		aria-hidden="true"
		focusable="false"
	>
		<path
			fill="currentColor"
			d="M18 4.5C25.4558 4.5 31.5 10.5442 31.5 18C31.5 25.4558 25.4558 31.5 18 31.5C10.5442 31.5 4.5 25.4558 4.5 18C4.5 10.5442 10.5442 4.5 18 4.5ZM15.2832 11.4902C14.4835 11.0459 13.5003 11.6243 13.5 12.5391V23.4609C13.5003 24.3757 14.4835 24.9541 15.2832 24.5098L25.4268 18.874C26.1122 18.493 26.1122 17.507 25.4268 17.126L15.2832 11.4902Z"
		/>
	</svg>
);

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const {
		variant,
		videoId,
		videoUrl,
		posterId,
		posterUrl,
		buttonLabel,
		heading,
		text,
	} = attributes;

	const isMask = variant === 'mask-reveal';

	const blockProps = useBlockProps( {
		className: [
			'measured-video',
			`measured-video--${ variant }`,
			videoUrl ? 'has-video' : 'no-video',
		].join( ' ' ),
	} );

	const onSelectVideo = ( media: Media ) =>
		setAttributes( { videoId: media.id, videoUrl: media.url } );
	const onRemoveVideo = () => setAttributes( { videoId: 0, videoUrl: '' } );
	const onSelectPoster = ( media: Media ) =>
		setAttributes( { posterId: media.id, posterUrl: media.url } );
	const onRemovePoster = () =>
		setAttributes( { posterId: 0, posterUrl: '' } );

	const videoPlaceholder = (
		<MediaPlaceholder
			icon="video-alt3"
			labels={ {
				title: __( 'Video', 'measured-events' ),
				instructions: __(
					'Upload a video file or choose one from the media library.',
					'measured-events'
				),
			} }
			allowedTypes={ VIDEO_TYPES }
			accept="video/*"
			onSelect={ onSelectVideo }
		/>
	);

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					mediaId={ videoId }
					mediaURL={ videoUrl }
					allowedTypes={ VIDEO_TYPES }
					accept="video/*"
					onSelect={ onSelectVideo }
					name={
						videoUrl
							? __( 'Replace video', 'measured-events' )
							: __( 'Add video', 'measured-events' )
					}
				/>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'measured-events' ) }>
					<SelectControl
						__next40pxDefaultSize
						label={ __( 'Variant', 'measured-events' ) }
						value={ variant }
						options={ VARIANT_OPTIONS }
						onChange={ ( value: string ) =>
							setAttributes( { variant: value as Variant } )
						}
					/>
				</PanelBody>

				<PanelBody title={ __( 'Video', 'measured-events' ) }>
					<VStack spacing={ 4 }>
						<MediaButtons
							id={ videoId }
							url={ videoUrl }
							types={ VIDEO_TYPES }
							chooseLabel={ __(
								'Choose video',
								'measured-events'
							) }
							replaceLabel={ __(
								'Replace video',
								'measured-events'
							) }
							removeLabel={ __(
								'Remove video',
								'measured-events'
							) }
							onSelect={ onSelectVideo }
							onRemove={ onRemoveVideo }
						/>
						{ isMask && (
							<p className="components-base-control__help">
								{ __(
									'Plays muted and on a loop, revealed as the block scrolls into view.',
									'measured-events'
								) }
							</p>
						) }
					</VStack>
				</PanelBody>

				{ ! isMask && (
					<PanelBody title={ __( 'Poster', 'measured-events' ) }>
						<VStack spacing={ 4 }>
							{ posterUrl && (
								<img
									src={ posterUrl }
									alt=""
									style={ { width: '100%', height: 'auto' } }
								/>
							) }
							<MediaButtons
								id={ posterId }
								url={ posterUrl }
								types={ IMAGE_TYPES }
								chooseLabel={ __(
									'Choose poster image',
									'measured-events'
								) }
								replaceLabel={ __(
									'Replace poster image',
									'measured-events'
								) }
								removeLabel={ __(
									'Remove poster image',
									'measured-events'
								) }
								onSelect={ onSelectPoster }
								onRemove={ onRemovePoster }
							/>
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __(
									'Button label',
									'measured-events'
								) }
								placeholder={ defaultButtonLabel( variant ) }
								value={ buttonLabel }
								onChange={ ( value: string ) =>
									setAttributes( { buttonLabel: value } )
								}
							/>
						</VStack>
					</PanelBody>
				) }
			</InspectorControls>

			<section { ...blockProps }>
				{ isMask ? (
					<>
						{ videoUrl && (
							<div
								className="measured-video__mask"
								aria-hidden="true"
							>
								<video
									className="measured-video__background"
									src={ videoUrl }
									muted
									loop
									playsInline
									preload="metadata"
								/>
							</div>
						) }
						<div className="measured-video__content">
							<RichText
								tagName="h2"
								className="measured-video__heading"
								value={ heading }
								allowedFormats={ [] }
								placeholder={ __(
									'Weddings',
									'measured-events'
								) }
								onChange={ ( value: string ) =>
									setAttributes( { heading: value } )
								}
							/>
							<RichText
								tagName="p"
								className="measured-video__text"
								value={ text }
								allowedFormats={ INLINE_FORMATS }
								placeholder={ __(
									'Bespoke bars, considered menus and a team who know when to step forward and when to disappear, so you and your guests can simply enjoy the day.',
									'measured-events'
								) }
								onChange={ ( value: string ) =>
									setAttributes( { text: value } )
								}
							/>
						</div>
					</>
				) : (
					<div className="measured-video__frame">
						{ ! videoUrl && ! posterUrl ? (
							videoPlaceholder
						) : (
							<>
								{ posterUrl && (
									<img
										className="measured-video__poster"
										src={ posterUrl }
										alt=""
									/>
								) }
								<span
									className="measured-video__scrim"
									aria-hidden="true"
								/>
								<div className="measured-video__play">
									<PlayIcon />
									<RichText
										tagName="span"
										className="measured-video__play-label"
										value={ buttonLabel }
										allowedFormats={ [] }
										withoutInteractiveFormatting
										placeholder={ defaultButtonLabel(
											variant
										) }
										onChange={ ( value: string ) =>
											setAttributes( {
												buttonLabel: value,
											} )
										}
									/>
								</div>
							</>
						) }
					</div>
				) }
			</section>
		</>
	);
}
