/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export interface Option< T extends string > {
	label: string;
	value: T;
}

export interface SelectSetting< T extends string > {
	label: string;
	value: T;
	options: Option< T >[];
	onChange: ( value: T ) => void;
	help?: string;
}

interface Props {
	/** Panel title in the block sidebar. */
	title?: string;
	settings: SelectSetting< string >[];
}

/**
 * Block sidebar panel with one SelectControl per setting (e.g. variant,
 * spacing above/below).
 *
 * @param props          Component props.
 * @param props.title    Panel title.
 * @param props.settings Select controls to render.
 */
export function SettingsPanel( { title, settings }: Props ) {
	return (
		<InspectorControls>
			<PanelBody title={ title ?? __( 'Settings', 'measured-events' ) }>
				{ settings.map( ( setting ) => (
					<SelectControl
						key={ setting.label }
						__next40pxDefaultSize
						label={ setting.label }
						help={ setting.help }
						value={ setting.value }
						options={ setting.options }
						onChange={ ( value: string ) =>
							setting.onChange( value )
						}
					/>
				) ) }
			</PanelBody>
		</InspectorControls>
	);
}

/**
 * Typed helper so each block keeps its own string union.
 *
 * @param setting Select setting.
 */
export function selectSetting< T extends string >(
	setting: SelectSetting< T >
): SelectSetting< string > {
	return setting as unknown as SelectSetting< string >;
}
