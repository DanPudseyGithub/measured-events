/**
 * Focal point picked with FocalPointPicker, from 0 to 1 on each axis.
 */
export interface FocalPoint {
	x: number;
	y: number;
}

/** The centre, used when an image is chosen or removed. */
export const CENTRE_FOCAL_POINT: FocalPoint = { x: 0.5, y: 0.5 };

/**
 * CSS object-position for a focal point. Matches
 * measured_events_focal_position() in inc/helpers.php.
 *
 * @param focal Focal point.
 */
export function focalPosition( focal: FocalPoint ): string {
	return `${ focal.x * 100 }% ${ focal.y * 100 }%`;
}
