<?php
/**
 * Render: Previous work overview (measured/previous-work).
 *
 * Figma: Measured - Component - Panel (635:7856).
 * A heading, then work items (measured/previous-work-item) and testimonial
 * rows (measured/previous-work-testimonials) in the order the editor set.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    The work items and testimonial rows.
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_items   = trim( $content );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-previous-work' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-previous-work__inner">
		<?php if ( '' !== trim( wp_strip_all_tags( $measured_heading ) ) ) : ?>
			<h2 class="measured-previous-work__heading"><?php echo wp_kses_post( $measured_heading ); ?></h2>
		<?php endif; ?>

		<?php if ( '' !== $measured_items ) : ?>
			<div class="measured-previous-work__items">
				<?php echo $measured_items; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?>
			</div>
		<?php endif; ?>
	</div>
</section>
