/**
 * Brand graphics (Figma: Measured - Component - Hero Tile - Graphic).
 *
 * The SVGs use stroke="currentColor", so colour (Fawn, Straw on hover) is set
 * with CSS. Webpack copies them to the theme's assets/dist/graphics/ for
 * measured_events_graphic() to inline; the editor imports them as React
 * components (SVGR's named ReactComponent export; the default export is a URL).
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import type { ComponentType, SVGProps } from 'react';

/**
 * Internal dependencies
 */
import { ReactComponent as Brands } from './brands.svg';
import { ReactComponent as Festivals } from './festivals.svg';
import { ReactComponent as Masterclasses } from './masterclasses.svg';
import { ReactComponent as Stadium } from './stadium.svg';
import { ReactComponent as Weddings } from './weddings.svg';

export type GraphicName =
	'festivals' | 'weddings' | 'brands' | 'masterclasses' | 'stadium';

export const GRAPHICS: Record<
	GraphicName,
	{ label: string; Component: ComponentType< SVGProps< SVGSVGElement > > }
> = {
	festivals: {
		label: __( 'Festivals (contour)', 'measured-events' ),
		Component: Festivals,
	},
	weddings: {
		label: __( 'Weddings & parties (rings)', 'measured-events' ),
		Component: Weddings,
	},
	brands: {
		label: __( 'Brands & agencies (lattice)', 'measured-events' ),
		Component: Brands,
	},
	masterclasses: {
		label: __( 'Masterclasses (sunburst)', 'measured-events' ),
		Component: Masterclasses,
	},
	stadium: {
		label: __( 'Stadium (track)', 'measured-events' ),
		Component: Stadium,
	},
};
