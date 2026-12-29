/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { Option } from './variant-control';

export type Spacing = 'small' | 'medium' | 'large';

export const SPACING_OPTIONS: Option< Spacing >[] = [
	{ label: __( 'Small', 'measured-events' ), value: 'small' },
	{ label: __( 'Medium', 'measured-events' ), value: 'medium' },
	{ label: __( 'Large', 'measured-events' ), value: 'large' },
];

/**
 * Label for an option value, falling back to the value itself.
 *
 * @param options Options.
 * @param value   Selected value.
 */
export function optionLabel< T extends string >(
	options: Option< T >[],
	value: T
): string {
	return options.find( ( option ) => option.value === value )?.label ?? value;
}
