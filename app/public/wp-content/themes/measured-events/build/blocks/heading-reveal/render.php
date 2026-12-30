<?php
/**
 * Render: Heading: Mask reveal (measured/heading-reveal).
 *
 * Figma: Measured - Component - Header (858:24756), the Weddings theme.
 * Default uses the Panel heading (Outfit bold) instead of the serif.
 *
 * The background image is revealed from the centre once, the first time the
 * block is on screen and the image has loaded (view.ts adds .is-revealed),
 * and stays on show afterwards.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Body text (inner blocks: paragraphs and lists).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_theme   = measured_events_enum_attribute( $attributes, $block, 'theme' );
$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_body    = trim( $content );
$measured_media   = absint( $attributes['mediaId'] ?? 0 );
$measured_focal   = (array) ( $attributes['focalPoint'] ?? array() );

if ( '' === trim( wp_strip_all_tags( $measured_heading ) ) && '' === $measured_body ) {
	return;
}

$measured_image = '';

if ( $measured_media ) {
	$measured_image = wp_get_attachment_image(
		$measured_media,
		'full',
		false,
		array(
			'class'    => 'measured-heading-reveal__image',
			'alt'      => '',
			'sizes'    => '100vw',
			'loading'  => 'lazy',
			'decoding' => 'async',
			'style'    => sprintf(
				'object-position:%s%% %s%%',
				round( ( isset( $measured_focal['x'] ) ? (float) $measured_focal['x'] : 0.5 ) * 100, 2 ),
				round( ( isset( $measured_focal['y'] ) ? (float) $measured_focal['y'] : 0.5 ) * 100, 2 )
			),
		)
	);
}

$measured_classes = array(
	'measured-heading-reveal',
	'measured-heading-reveal--' . $measured_theme,
	$measured_image ? 'has-image' : 'no-image',
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', $measured_classes ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php if ( $measured_image ) : ?>
		<div class="measured-heading-reveal__mask" aria-hidden="true">
			<?php echo $measured_image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
		</div>
	<?php endif; ?>

	<div class="measured-heading-reveal__inner">
		<div class="measured-heading-reveal__content">
			<?php if ( '' !== $measured_heading ) : ?>
				<h2 class="measured-heading-reveal__heading"><?php echo wp_kses_post( $measured_heading ); ?></h2>
			<?php endif; ?>
			<?php if ( '' !== $measured_body ) : ?>
				<div class="measured-heading-reveal__body"><?php echo $measured_body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
			<?php endif; ?>
		</div>
	</div>
</section>
