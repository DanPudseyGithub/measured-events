/**
 * Column counts for the logo grid (mirrored in render.php).
 *
 * The count is even, so the logos always split into equal rows:
 * - desktop: one row up to MAX_SINGLE_ROW logos, otherwise two equal rows;
 * - tablet: the largest column count up to 6 that divides the count;
 * - mobile: three columns when the count divides by 3, otherwise two.
 */

export const MIN_LOGOS = 6;
export const MAX_LOGOS = 24;
export const MAX_SINGLE_ROW = 10;

export interface Columns {
	desktop: number;
	tablet: number;
	mobile: number;
}

function largestDivisor( count: number, max: number ): number {
	for ( let columns = Math.min( max, count ); columns > 1; columns-- ) {
		if ( count % columns === 0 ) {
			return columns;
		}
	}

	return Math.max( 1, Math.min( max, count ) );
}

export function getColumns( count: number ): Columns {
	return {
		desktop:
			count <= MAX_SINGLE_ROW
				? Math.max( 1, count )
				: Math.ceil( count / 2 ),
		tablet: largestDivisor( count, 6 ),
		mobile: largestDivisor( count, 3 ),
	};
}
