/**
 * WordPress dependencies
 */
import { useBlockProps } from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
	BlockPlaceholder,
	SettingsPanel,
	optionLabel,
	selectSetting,
	SPACING_OPTIONS,
	type Spacing,
	type Option,
} from '../shared';

type Variant = 'default' | 'weddings' | 'simple';

interface Attributes extends Record< string, unknown > {
	variant: Variant;
	spacingAbove: Spacing;
	spacingBelow: Spacing;
}

const VARIANT_OPTIONS: Option< Variant >[] = [
	{ label: __( 'Default', 'measured-events' ), value: 'default' },
	{ label: __( 'Weddings', 'measured-events' ), value: 'weddings' },
	{ label: __( 'Simple', 'measured-events' ), value: 'simple' },
];

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const { variant, spacingAbove, spacingBelow } = attributes;
	const blockProps = useBlockProps( {
		className: [
			'measured-blockquote',
			`measured-blockquote--${ variant }`,
			`has-spacing-above-${ spacingAbove }`,
			`has-spacing-below-${ spacingBelow }`,
		].join( ' ' ),
	} );

	return (
		<>
			<SettingsPanel
				settings={ [
					selectSetting< Variant >( {
						label: __( 'Variant', 'measured-events' ),
						value: variant,
						options: VARIANT_OPTIONS,
						onChange: ( value ) =>
							setAttributes( { variant: value } ),
					} ),
					selectSetting< Spacing >( {
						label: __( 'Spacing above', 'measured-events' ),
						value: spacingAbove,
						options: SPACING_OPTIONS,
						onChange: ( value ) =>
							setAttributes( { spacingAbove: value } ),
					} ),
					selectSetting< Spacing >( {
						label: __( 'Spacing below', 'measured-events' ),
						value: spacingBelow,
						options: SPACING_OPTIONS,
						onChange: ( value ) =>
							setAttributes( { spacingBelow: value } ),
					} ),
				] }
			/>
			<figure { ...blockProps }>
				<BlockPlaceholder
					title={ __( 'Blockquote', 'measured-events' ) }
					details={ [
						sprintf(
							/* translators: %s: variant name. */
							__( 'Variant: %s', 'measured-events' ),
							optionLabel( VARIANT_OPTIONS, variant )
						),
						sprintf(
							/* translators: %s: spacing size. */
							__( 'Spacing above: %s', 'measured-events' ),
							optionLabel( SPACING_OPTIONS, spacingAbove )
						),
						sprintf(
							/* translators: %s: spacing size. */
							__( 'Spacing below: %s', 'measured-events' ),
							optionLabel( SPACING_OPTIONS, spacingBelow )
						),
					] }
				/>
			</figure>
		</>
	);
}
