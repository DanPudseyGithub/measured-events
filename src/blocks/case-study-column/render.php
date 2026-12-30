<?php
/**
 * Render: Case study column (measured/case-study-column), inside a Case study.
 * Styles live with the Case study (src/blocks/case-study/style.scss).
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Body text (paragraphs and lists).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_eyebrow = (string) ( $attributes['eyebrow'] ?? '' );
$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_body    = trim( $content );

if ( '' === $measured_heading && '' === trim( wp_strip_all_tags( $measured_body ) ) ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-case-study__column' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php if ( '' !== $measured_eyebrow ) : ?>
		<p class="measured-case-study__eyebrow"><?php echo wp_kses_post( $measured_eyebrow ); ?></p>
	<?php endif; ?>
	<?php if ( '' !== $measured_heading ) : ?>
		<h3 class="measured-case-study__heading"><?php echo wp_kses_post( $measured_heading ); ?></h3>
	<?php endif; ?>
	<?php if ( '' !== $measured_body ) : ?>
		<div class="measured-case-study__body"><?php echo $measured_body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
	<?php endif; ?>
</div>
