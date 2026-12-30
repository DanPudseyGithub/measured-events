<?php
/**
 * Render: Case study (measured/case-study).
 *
 * Figma: Measured - Component - Private Events - Case studies
 *   Brand=Standard (853:24263) → variant "default"
 *   Brand=Wedding  (875:5192)  → variant "weddings"
 *
 * Class names describe the format, not the content:
 *   __header     label (h2) on the left, optional meta line on the right
 *   __narrative  two text columns ($content: measured/case-study-column)
 *   __band       full-width band holding the __stats row
 *   __gallery    four images in two rows (large + narrow, narrow + wide)
 *   __quote      large quote with a credit
 *
 * Required fields are enforced in the editor (edit.tsx); anything missing
 * here is simply left out.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    The two text columns.
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant  = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_label    = (string) ( $attributes['label'] ?? '' );
$measured_meta     = (string) ( $attributes['meta'] ?? '' );
$measured_quote    = (string) ( $attributes['quote'] ?? '' );
$measured_citation = (string) ( $attributes['citation'] ?? '' );
$measured_columns  = trim( $content );

$measured_has_text = static fn( string $value ): bool => '' !== trim( wp_strip_all_tags( $value ) );

$measured_stats = array_values(
	array_filter(
		(array) ( $attributes['stats'] ?? array() ),
		static fn( $stat ): bool => is_array( $stat ) && $measured_has_text( (string) ( $stat['value'] ?? '' ) . (string) ( $stat['label'] ?? '' ) )
	)
);

$measured_images = array_map(
	static fn( $image ): int => (int) ( is_array( $image ) ? ( $image['id'] ?? 0 ) : 0 ),
	array_slice( (array) ( $attributes['images'] ?? array() ), 0, 4 )
);

if ( ! $measured_has_text( $measured_label ) && '' === $measured_columns && ! $measured_stats && ! array_filter( $measured_images ) && ! $measured_has_text( $measured_quote ) ) {
	return;
}

/**
 * One gallery image, cropped to its slot.
 *
 * @param int    $index Image slot (0–3).
 * @param string $slot  Slot modifier: large, narrow or wide.
 * @param string $sizes Sizes attribute.
 */
$measured_image = static function ( int $index, string $slot, string $sizes ) use ( $measured_images ): string {
	$id = $measured_images[ $index ] ?? 0;

	if ( ! $id ) {
		return '';
	}

	$image = wp_get_attachment_image(
		$id,
		'full',
		false,
		array(
			'class'   => 'measured-case-study__image',
			'loading' => 'lazy',
			'sizes'   => $sizes,
		)
	);

	return $image ? sprintf(
		'<figure class="measured-case-study__media measured-case-study__media--%1$s">%2$s</figure>',
		esc_attr( $slot ),
		$image
	) : '';
};

// Slot widths in the 1148px content column (Figma), full width when stacked.
$measured_sizes = static fn( int $width ): string => sprintf(
	'(min-width: 1188px) %1$dpx, (min-width: 782px) calc((100vw - 128px) * %2$s), calc(100vw - 40px)',
	$width,
	number_format( $width / 1148, 4, '.', '' )
);

$measured_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'measured-case-study measured-case-study--' . $measured_variant,
	)
);

$measured_top    = $measured_image( 0, 'large', $measured_sizes( 820 ) ) . $measured_image( 1, 'narrow', $measured_sizes( 308 ) );
$measured_bottom = $measured_image( 2, 'narrow', $measured_sizes( 420 ) ) . $measured_image( 3, 'wide', $measured_sizes( 708 ) );
?>
<section <?php echo $measured_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-case-study__inner">
		<?php if ( $measured_has_text( $measured_label ) || $measured_has_text( $measured_meta ) ) : ?>
			<header class="measured-case-study__header">
				<?php if ( $measured_has_text( $measured_label ) ) : ?>
					<h2 class="measured-case-study__label"><?php echo wp_kses_post( $measured_label ); ?></h2>
				<?php endif; ?>
				<?php if ( $measured_has_text( $measured_meta ) ) : ?>
					<p class="measured-case-study__meta"><?php echo wp_kses_post( $measured_meta ); ?></p>
				<?php endif; ?>
			</header>
		<?php endif; ?>

		<?php if ( '' !== $measured_columns ) : ?>
			<div class="measured-case-study__narrative">
				<?php echo $measured_columns; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?>
			</div>
		<?php endif; ?>
	</div>

	<?php if ( $measured_stats ) : ?>
		<div class="measured-case-study__band">
			<ul class="measured-case-study__stats" role="list" style="--measured-case-study-stats:<?php echo (int) count( $measured_stats ); ?>">
				<?php foreach ( $measured_stats as $measured_stat ) : ?>
					<li class="measured-case-study__stat">
						<p class="measured-case-study__stat-value"><?php echo wp_kses_post( (string) ( $measured_stat['value'] ?? '' ) ); ?></p>
						<p class="measured-case-study__stat-label"><?php echo wp_kses_post( (string) ( $measured_stat['label'] ?? '' ) ); ?></p>
						<?php if ( $measured_has_text( (string) ( $measured_stat['detail'] ?? '' ) ) ) : ?>
							<p class="measured-case-study__stat-detail"><?php echo wp_kses_post( (string) $measured_stat['detail'] ); ?></p>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endif; ?>

	<?php if ( '' !== $measured_top . $measured_bottom || $measured_has_text( $measured_quote ) ) : ?>
		<div class="measured-case-study__inner">
			<?php if ( '' !== $measured_top . $measured_bottom ) : ?>
				<div class="measured-case-study__gallery">
					<?php if ( '' !== $measured_top ) : ?>
						<div class="measured-case-study__gallery-row measured-case-study__gallery-row--top"><?php echo $measured_top; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from wp_get_attachment_image(). ?></div>
					<?php endif; ?>
					<?php if ( '' !== $measured_bottom ) : ?>
						<div class="measured-case-study__gallery-row measured-case-study__gallery-row--bottom"><?php echo $measured_bottom; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from wp_get_attachment_image(). ?></div>
					<?php endif; ?>
				</div>
			<?php endif; ?>

			<?php if ( $measured_has_text( $measured_quote ) ) : ?>
				<figure class="measured-case-study__quote">
					<blockquote class="measured-case-study__quote-text"><p><?php echo wp_kses_post( $measured_quote ); ?></p></blockquote>
					<?php if ( $measured_has_text( $measured_citation ) ) : ?>
						<figcaption class="measured-case-study__citation">
							<span class="measured-case-study__citation-text"><?php echo wp_kses_post( $measured_citation ); ?></span>
						</figcaption>
					<?php endif; ?>
				</figure>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</section>
