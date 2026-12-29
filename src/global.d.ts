declare module '*.scss';

// @wordpress/scripts runs SVGR + url-loader: the default export is a URL,
// the React component is the named ReactComponent export.
declare module '*.svg' {
	import type { ComponentType, SVGProps } from 'react';
	export const ReactComponent: ComponentType< SVGProps< SVGSVGElement > >;
	const url: string;
	export default url;
}
