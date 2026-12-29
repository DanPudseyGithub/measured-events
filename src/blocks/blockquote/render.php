<?php
/**
 * Render: Blockquote (measured/blockquote).
 *
 * Placeholder scaffold: replace the placeholder markup when the design lands.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_above   = measured_events_enum_attribute( $attributes, $block, 'spacingAbove' );
$measured_below   = measured_events_enum_attribute( $attributes, $block, 'spacingBelow' );
$measured_classes = array(
	'measured-blockquote',
	'measured-blockquote--' . $measured_variant,
	'has-spacing-above-' . $measured_above,
	'has-spacing-below-' . $measured_below,
);
?>
<figure <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', $measured_classes ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-placeholder">
		<p class="measured-placeholder__label"><?php echo esc_html( measured_events_block_title( $block ) ); ?></p>
		<p class="measured-placeholder__meta">
			<?php
			/* translators: %s: variant name. */
			printf( esc_html__( 'Variant: %s', 'measured-events' ), esc_html( ucfirst( str_replace( '-', ' ', $measured_variant ) ) ) );
			?>
		</p>
		<p class="measured-placeholder__meta">
			<?php
			/* translators: %s: spacing size. */
			printf( esc_html__( 'Spacing above: %s', 'measured-events' ), esc_html( ucfirst( $measured_above ) ) );
			?>
		</p>
		<p class="measured-placeholder__meta">
			<?php
			/* translators: %s: spacing size. */
			printf( esc_html__( 'Spacing below: %s', 'measured-events' ), esc_html( ucfirst( $measured_below ) ) );
			?>
		</p>
	</div>
</figure>
