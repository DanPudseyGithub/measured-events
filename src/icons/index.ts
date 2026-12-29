/**
 * UI icons (Figma icon components, exported as SVG with currentColor).
 *
 * Webpack copies them to the theme's assets/dist/icons/ for
 * measured_events_icon() to inline; the editor imports them as React
 * components (SVGR's named ReactComponent export).
 *
 * TILE_ICONS are the icons an editor can choose for a Panel tile.
 */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import type { ComponentType, SVGProps } from 'react';

/**
 * Internal dependencies
 */
import { ReactComponent as Box } from './box.svg';
import { ReactComponent as Calendar } from './calendar.svg';
import { ReactComponent as ChartPin } from './chart-pin.svg';
import { ReactComponent as Chat } from './chat.svg';
import { ReactComponent as Check } from './check.svg';
import { ReactComponent as CheckRing } from './check-ring.svg';
import { ReactComponent as FileDock } from './file-dock.svg';
import { ReactComponent as LightningRing } from './lightning-ring.svg';
import { ReactComponent as LineAlt } from './line-alt.svg';
import { ReactComponent as Order } from './order.svg';
import { ReactComponent as Package } from './package.svg';
import { ReactComponent as Pipe } from './pipe.svg';
import { ReactComponent as Refresh } from './refresh.svg';
import { ReactComponent as ThumbUp } from './thumb-up.svg';

type Icon = ComponentType< SVGProps< SVGSVGElement > >;

export { Chat as ChatIcon, Check as CheckIcon };

export type TileIconName =
	| 'thumb-up'
	| 'chart-pin'
	| 'file-dock'
	| 'calendar'
	| 'box'
	| 'refresh'
	| 'pipe'
	| 'package'
	| 'order'
	| 'check-ring'
	| 'lightning-ring'
	| 'line-alt';

export const TILE_ICONS: Record<
	TileIconName,
	{ label: string; Component: Icon }
> = {
	'thumb-up': {
		label: __( 'Thumb up', 'measured-events' ),
		Component: ThumbUp,
	},
	'chart-pin': {
		label: __( 'Chart', 'measured-events' ),
		Component: ChartPin,
	},
	'file-dock': {
		label: __( 'Document', 'measured-events' ),
		Component: FileDock,
	},
	calendar: {
		label: __( 'Calendar', 'measured-events' ),
		Component: Calendar,
	},
	box: { label: __( 'Box', 'measured-events' ), Component: Box },
	refresh: { label: __( 'Refresh', 'measured-events' ), Component: Refresh },
	pipe: { label: __( 'Pie chart', 'measured-events' ), Component: Pipe },
	package: { label: __( 'Package', 'measured-events' ), Component: Package },
	order: { label: __( 'List', 'measured-events' ), Component: Order },
	'check-ring': {
		label: __( 'Tick', 'measured-events' ),
		Component: CheckRing,
	},
	'lightning-ring': {
		label: __( 'Lightning', 'measured-events' ),
		Component: LightningRing,
	},
	'line-alt': {
		label: __( 'Line graph', 'measured-events' ),
		Component: LineAlt,
	},
};
