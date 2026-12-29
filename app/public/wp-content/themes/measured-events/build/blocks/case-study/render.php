<?php
/**
 * Render: Case study (measured/case-study).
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
$measured_classes = array(
	'measured-case-study',
	'measured-case-study--' . $measured_variant,
);
?>
<article <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', $measured_classes ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-placeholder">
		<p class="measured-placeholder__label"><?php echo esc_html( measured_events_block_title( $block ) ); ?></p>
		<p class="measured-placeholder__meta">
			<?php
			/* translators: %s: variant name. */
			printf( esc_html__( 'Variant: %s', 'measured-events' ), esc_html( ucfirst( str_replace( '-', ' ', $measured_variant ) ) ) );
			?>
		</p>
	</div>
</article>
