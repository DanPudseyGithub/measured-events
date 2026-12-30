<?php
/**
 * Render: Divider (measured/divider).
 *
 * Variants:
 *   simple    Figma: Divider: Simple (880:6397). A 1px Dust rule across the
 *             content column, with 36px of space above and below.
 *   default   Placeholder until its design lands.
 *   weddings  Placeholder until its design lands.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_wrapper = get_block_wrapper_attributes(
	array( 'class' => 'measured-divider measured-divider--' . $measured_variant )
);
?>
<?php if ( 'simple' === $measured_variant ) : ?>
	<div <?php echo $measured_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
		<hr class="measured-divider__rule" />
	</div>
<?php else : ?>
	<div <?php echo $measured_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
		<div class="measured-placeholder">
			<p class="measured-placeholder__label"><?php echo esc_html( measured_events_block_title( $block ) ); ?></p>
			<p class="measured-placeholder__meta">
				<?php
				/* translators: %s: variant name. */
				printf( esc_html__( 'Variant: %s', 'measured-events' ), esc_html( ucfirst( str_replace( '-', ' ', $measured_variant ) ) ) );
				?>
			</p>
		</div>
	</div>
<?php endif; ?>
