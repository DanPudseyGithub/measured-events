/**
 * "Disable link" setting for Navigation links (core/navigation-link).
 *
 * For pages that aren't live yet (such as Masterclasses, "Coming soon"): the
 * item still shows in the menu, but on the front end it is plain text rather
 * than a link, so visitors can't click through to a missing page. Rendered
 * by inc/navigation.php, which registers the same attribute.
 *
 * Loaded in the post editor and the Site Editor (inc/enqueue.php), so the
 * attribute is kept wherever a menu is edited.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import type { BlockConfiguration, BlockEditProps } from '@wordpress/blocks';
import { ToggleControl } from '@wordpress/components';
import type { ComponentType } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const BLOCK = 'core/navigation-link';
const ATTRIBUTE = 'measuredDisabled';

type Attributes = Record< string, unknown > & { [ ATTRIBUTE ]?: boolean };

type EditProps = BlockEditProps< Attributes > & { name: string };

addFilter(
	'blocks.registerBlockType',
	'measured-events/navigation-link-disabled-attribute',
	( settings: BlockConfiguration, name: string ): BlockConfiguration => {
		if ( name !== BLOCK ) {
			return settings;
		}

		return {
			...settings,
			attributes: {
				...settings.attributes,
				[ ATTRIBUTE ]: { type: 'boolean', default: false },
			},
		};
	}
);

addFilter(
	'editor.BlockEdit',
	'measured-events/navigation-link-disabled-control',
	( BlockEdit: ComponentType< EditProps > ) => {
		function NavigationLinkEdit( props: EditProps ): JSX.Element {
			if ( props.name !== BLOCK ) {
				return <BlockEdit { ...props } />;
			}

			const { attributes, setAttributes } = props;

			return (
				<>
					<BlockEdit { ...props } />
					{ /*
					 * The "content" group shows in the sidebar's Content tab
					 * and in the Settings popover opened from the menu list
					 * (Site Editor > Navigation).
					 */ }
					<InspectorControls group="content">
						<div style={ { padding: '0 16px 16px' } }>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Disable link',
									'measured-events'
								) }
								help={ __(
									'Shows the item in the menu as plain text, so visitors can’t click through. Use it for pages that aren’t live yet.',
									'measured-events'
								) }
								checked={ Boolean( attributes[ ATTRIBUTE ] ) }
								onChange={ ( value: boolean ) =>
									setAttributes( { [ ATTRIBUTE ]: value } )
								}
							/>
						</div>
					</InspectorControls>
				</>
			);
		}

		return NavigationLinkEdit;
	}
);
