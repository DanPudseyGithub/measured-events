<?php
/**
 * Render: Logo grid (measured/logo-grid). Used for the site-wide
 * "Partner logos" synced pattern, and for one-off logo grids.
 *
 * Figma: Measured - Component - Partner logos (620:18491).
 *
 * A label and a grid of logos between two fine rules. Every cell is the same
 * width; each logo is scaled to fit its cell whole (never cropped). The
 * column counts mirror src/blocks/logo-grid/columns.ts:
 *   desktop  one row up to 10 logos, otherwise two equal rows
 *   tablet   the largest column count up to 6 that divides the count
 *   mobile   3 columns when the count divides by 3, otherwise 2
 *
 * At least 6 logos, in an even number, are enforced in the editor
 * (edit.tsx); this template renders whatever it is given.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused (no inner blocks).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_label = (string) ( $attributes['label'] ?? '' );
$measured_ids   = array_values(
	array_filter(
		array_map(
			static fn( $logo ): int => (int) ( is_array( $logo ) ? ( $logo['id'] ?? 0 ) : 0 ),
			(array) ( $attributes['logos'] ?? array() )
		),
		static fn( int $id ): bool => $id > 0 && wp_attachment_is_image( $id )
	)
);

if ( ! $measured_ids ) {
	return;
}

/**
 * Largest column count up to $max that divides $count evenly.
 *
 * @param int $count Number of logos.
 * @param int $max   Most columns allowed.
 */
$measured_divisor = static function ( int $count, int $max ): int {
	for ( $columns = min( $max, $count ); $columns > 1; $columns-- ) {
		if ( 0 === $count % $columns ) {
			return $columns;
		}
	}

	return max( 1, min( $max, $count ) );
};

$measured_count   = count( $measured_ids );
$measured_columns = array(
	'desktop' => $measured_count <= 10 ? $measured_count : (int) ceil( $measured_count / 2 ),
	'tablet'  => $measured_divisor( $measured_count, 6 ),
	'mobile'  => $measured_divisor( $measured_count, 3 ),
);

// Cell widths for srcset: the content width (minus padding and gaps) over
// the columns at each breakpoint.
$measured_sizes = sprintf(
	'(min-width: 1024px) calc((min(100vw, 1440px) - 128px - %1$dpx) / %2$d), (min-width: 782px) calc((100vw - 128px - %3$dpx) / %4$d), calc((100vw - 40px - %5$dpx) / %6$d)',
	16 * ( $measured_columns['desktop'] - 1 ),
	$measured_columns['desktop'],
	16 * ( $measured_columns['tablet'] - 1 ),
	$measured_columns['tablet'],
	16 * ( $measured_columns['mobile'] - 1 ),
	$measured_columns['mobile']
);

$measured_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'measured-logo-grid',
		'style' => sprintf(
			'--measured-logo-grid-columns:%d;--measured-logo-grid-columns-tablet:%d;--measured-logo-grid-columns-mobile:%d;',
			$measured_columns['desktop'],
			$measured_columns['tablet'],
			$measured_columns['mobile']
		),
	)
);
?>
<section <?php echo $measured_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by get_block_wrapper_attributes(). ?>>
	<div class="measured-logo-grid__inner">
		<hr class="measured-logo-grid__rule" />
		<?php if ( '' !== trim( wp_strip_all_tags( $measured_label ) ) ) : ?>
			<p class="measured-logo-grid__label"><?php echo wp_kses_post( $measured_label ); ?></p>
		<?php endif; ?>
		<ul class="measured-logo-grid__grid" role="list">
			<?php foreach ( $measured_ids as $measured_id ) : ?>
				<?php
				// The logo names the partner: use its alt text, or its title.
				$measured_alt = trim( (string) get_post_meta( $measured_id, '_wp_attachment_image_alt', true ) );

				if ( '' === $measured_alt ) {
					$measured_alt = get_the_title( $measured_id );
				}
				?>
				<li class="measured-logo-grid__item">
					<?php
					echo measured_events_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup.
						(int) $measured_id,
						array(
							'class' => 'measured-logo-grid__logo',
							'alt'   => $measured_alt,
							'sizes' => $measured_sizes,
							'size'  => 'medium_large',
						)
					);
					?>
				</li>
			<?php endforeach; ?>
		</ul>
		<hr class="measured-logo-grid__rule" />
	</div>
</section>
