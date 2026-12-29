<?php
/**
 * Render: Panel column (measured/panel-column), inside a three-column Panel.
 * Styles live with the Panel (src/blocks/panel/style.scss).
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Body text (paragraphs and lists).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_heading = (string) ( $attributes['heading'] ?? '' );

if ( '' === $measured_heading && '' === trim( wp_strip_all_tags( $content ) ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-panel__column' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<hr class="measured-panel__rule" />
	<?php if ( '' !== $measured_heading ) : ?>
		<h3 class="measured-panel__column-heading"><?php echo wp_kses_post( $measured_heading ); ?></h3>
	<?php endif; ?>
	<div class="measured-panel__body"><?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
</div>
