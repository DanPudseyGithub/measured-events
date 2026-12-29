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
	type Option,
} from '../shared';

type Variant = 'default' | 'weddings';

interface Attributes extends Record< string, unknown > {
	variant: Variant;
}

const VARIANT_OPTIONS: Option< Variant >[] = [
	{ label: __( 'Default', 'measured-events' ), value: 'default' },
	{ label: __( 'Weddings', 'measured-events' ), value: 'weddings' },
];

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< Attributes > ) {
	const { variant } = attributes;
	const blockProps = useBlockProps( {
		className: `measured-case-study measured-case-study--${ variant }`,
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
				] }
			/>
			<article { ...blockProps }>
				<BlockPlaceholder
					title={ __( 'Case study', 'measured-events' ) }
					details={ [
						sprintf(
							/* translators: %s: variant name. */
							__( 'Variant: %s', 'measured-events' ),
							optionLabel( VARIANT_OPTIONS, variant )
						),
					] }
				/>
			</article>
		</>
	);
}
