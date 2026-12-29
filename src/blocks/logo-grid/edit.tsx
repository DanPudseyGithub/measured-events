/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import {
	Button,
	PanelBody,
	__experimentalVStack as VStack, // eslint-disable-line @wordpress/no-unsafe-wp-apis
} from '@wordpress/components';
import { __, _n, sprintf } from '@wordpress/i18n';
import type { CSSProperties } from 'react';

/**
 * Internal dependencies
 */
import {
	RequiredFieldsBadge,
	RequiredFieldsNotice,
	plainText,
	useRequiredFields,
} from '../shared';
import { MAX_LOGOS, MIN_LOGOS, getColumns } from './columns';

interface Logo {
	id: number;
	url: string;
}

interface Attributes extends Record< string, unknown > {
	label: string;
	logos: Logo[];
}

interface MediaItem {
	id: number;
	url: string;
}

const ALLOWED_TYPES = [ 'image' ];

function missingFields( { label, logos }: Attributes ): string[] {
	const missing: string[] = [];
	const count = logos.length;

	if ( ! plainText( label ) ) {
		missing.push( __( 'Label', 'measured-events' ) );
	}

	if ( count < MIN_LOGOS ) {
		missing.push(
			sprintf(
				/* translators: 1: Minimum number of logos, 2: Logos still needed. */
				__(
					'At least %1$d logos (%2$d more needed)',
					'measured-events'
				),
				MIN_LOGOS,
				MIN_LOGOS - count
			)
		);
	} else if ( count % 2 !== 0 ) {
		missing.push(
			__(
				'An even number of logos (add or remove one)',
				'measured-events'
			)
		);
	}

	if ( count > MAX_LOGOS ) {
		missing.push(
			sprintf(
				/* translators: %d: Maximum number of logos. */
				__( 'No more than %d logos', 'measured-events' ),
				MAX_LOGOS
			)
		);
	}

	return missing;
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
}: BlockEditProps< Attributes > ) {
	const { label, logos } = attributes;
	const missing = missingFields( attributes );
	const columns = getColumns( logos.length );

	useRequiredFields( clientId, missing );

	const blockProps = useBlockProps( {
		className: [
			'measured-logo-grid',
			missing.length ? 'is-incomplete' : '',
		]
			.filter( Boolean )
			.join( ' ' ),
		style: {
			'--measured-logo-grid-columns': columns.desktop,
			'--measured-logo-grid-columns-tablet': columns.tablet,
			'--measured-logo-grid-columns-mobile': columns.mobile,
		} as CSSProperties,
	} );

	const setLogos = ( media: MediaItem[] ) =>
		setAttributes( {
			logos: media
				.filter( ( item ) => item.id && item.url )
				.map( ( item ) => ( { id: item.id, url: item.url } ) ),
		} );

	const move = ( from: number, to: number ) => {
		const next = [ ...logos ];
		const [ item ] = next.splice( from, 1 );
		next.splice( to, 0, item );
		setAttributes( { logos: next } );
	};

	const remove = ( index: number ) =>
		setAttributes( { logos: logos.filter( ( _, i ) => i !== index ) } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Logos', 'measured-events' ) }>
					<VStack spacing={ 3 }>
						<RequiredFieldsNotice missing={ missing } />
						<p className="measured-logo-grid-settings__count">
							{ sprintf(
								/* translators: %d: Number of logos. */
								_n(
									'%d logo',
									'%d logos',
									logos.length,
									'measured-events'
								),
								logos.length
							) }
							{ ' · ' }
							{ __(
								'At least 6, in an even number. Up to 10 sit on one row; more split into two equal rows.',
								'measured-events'
							) }
						</p>
						<MediaUploadCheck>
							<MediaUpload
								multiple
								gallery
								allowedTypes={ ALLOWED_TYPES }
								value={ logos.map( ( logo ) => logo.id ) }
								onSelect={ ( media: MediaItem[] ) =>
									setLogos( media )
								}
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
										__next40pxDefaultSize
									>
										{ logos.length
											? __(
													'Add, remove or reorder logos',
													'measured-events'
												)
											: __(
													'Choose logos',
													'measured-events'
												) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ logos.length > 0 && (
							<ol className="measured-logo-grid-settings__list">
								{ logos.map( ( logo, index ) => (
									<li key={ `${ logo.id }-${ index }` }>
										<img src={ logo.url } alt="" />
										<span>{ index + 1 }</span>
										<Button
											size="small"
											icon="arrow-up-alt2"
											label={ __(
												'Move up',
												'measured-events'
											) }
											disabled={ index === 0 }
											onClick={ () =>
												move( index, index - 1 )
											}
										/>
										<Button
											size="small"
											icon="arrow-down-alt2"
											label={ __(
												'Move down',
												'measured-events'
											) }
											disabled={
												index === logos.length - 1
											}
											onClick={ () =>
												move( index, index + 1 )
											}
										/>
										<Button
											size="small"
											icon="no-alt"
											label={ __(
												'Remove logo',
												'measured-events'
											) }
											isDestructive
											onClick={ () => remove( index ) }
										/>
									</li>
								) ) }
							</ol>
						) }
						<p className="measured-logo-grid-settings__help">
							{ __(
								'Logos are shown whole, never cropped, in equal-width cells. Each logo’s alt text (or its title) names the partner for screen readers.',
								'measured-events'
							) }
						</p>
					</VStack>
				</PanelBody>
			</InspectorControls>

			<section { ...blockProps }>
				<RequiredFieldsBadge missing={ missing } />
				<div className="measured-logo-grid__inner">
					<hr className="measured-logo-grid__rule" />
					<RichText
						tagName="p"
						className="measured-logo-grid__label"
						value={ label }
						onChange={ ( value: string ) =>
							setAttributes( { label: value } )
						}
						placeholder={ __( 'Label…', 'measured-events' ) }
						allowedFormats={ [] }
					/>
					{ logos.length ? (
						<ul className="measured-logo-grid__grid">
							{ logos.map( ( logo, index ) => (
								<li
									key={ `${ logo.id }-${ index }` }
									className="measured-logo-grid__item"
								>
									<img
										className="measured-logo-grid__logo"
										src={ logo.url }
										alt=""
									/>
								</li>
							) ) }
						</ul>
					) : (
						<MediaPlaceholder
							icon="grid-view"
							labels={ {
								title: __( 'Partner logos', 'measured-events' ),
								instructions: __(
									'Choose at least 6 logos, in an even number.',
									'measured-events'
								),
							} }
							multiple
							allowedTypes={ ALLOWED_TYPES }
							onSelect={ ( media ) =>
								setLogos( media as unknown as MediaItem[] )
							}
						/>
					) }
					<hr className="measured-logo-grid__rule" />
				</div>
			</section>
		</>
	);
}
