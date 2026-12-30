<?php
/**
 * Render: Previous work item (measured/previous-work-item).
 *
 * Figma: Measured - Component - Service Block (537:13167). Desktop puts the
 * text on one side and the image on the other (layout); mobile reads the
 * copy, then the image.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_layout  = measured_events_enum_attribute( $attributes, $block, 'layout' );
$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_tagline = (string) ( $attributes['tagline'] ?? '' );
$measured_copy    = (string) ( $attributes['copy'] ?? '' );
$measured_media   = absint( $attributes['mediaId'] ?? 0 );
$measured_focal   = (array) ( $attributes['focalPoint'] ?? array() );

// Tags: up to six, empty ones skipped.
$measured_tags = array_slice(
	array_values(
		array_filter(
			array_map( 'trim', array_map( 'strval', (array) ( $attributes['tags'] ?? array() ) ) ),
			'strlen'
		)
	),
	0,
	6
);

$measured_image = '';

if ( $measured_media ) {
	$measured_x = isset( $measured_focal['x'] ) ? (float) $measured_focal['x'] : 0.5;
	$measured_y = isset( $measured_focal['y'] ) ? (float) $measured_focal['y'] : 0.5;

	$measured_image = wp_get_attachment_image(
		$measured_media,
		'full',
		false,
		array(
			'class'    => 'measured-previous-work-item__image',
			// 894px at 1440 and up, 68% of the item from desktop, full width below.
			'sizes'    => '(min-width: 1440px) 894px, (min-width: 1024px) 62vw, 100vw',
			'loading'  => 'lazy',
			'decoding' => 'async',
			'style'    => sprintf( 'object-position:%s%% %s%%', round( $measured_x * 100, 2 ), round( $measured_y * 100, 2 ) ),
		)
	);
}

$measured_classes = array(
	'measured-previous-work-item',
	'measured-previous-work-item--' . $measured_layout,
	$measured_image ? 'has-image' : '',
);
?>
<article <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', array_filter( $measured_classes ) ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php if ( $measured_image ) : ?>
		<figure class="measured-previous-work-item__media">
			<?php echo $measured_image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
		</figure>
	<?php endif; ?>

	<div class="measured-previous-work-item__details">
		<?php if ( '' !== trim( wp_strip_all_tags( $measured_heading ) ) ) : ?>
			<h3 class="measured-previous-work-item__heading"><?php echo wp_kses_post( $measured_heading ); ?></h3>
		<?php endif; ?>

		<?php if ( '' !== trim( wp_strip_all_tags( $measured_tagline ) ) ) : ?>
			<p class="measured-previous-work-item__tagline"><?php echo wp_kses_post( $measured_tagline ); ?></p>
		<?php endif; ?>

		<?php if ( '' !== trim( wp_strip_all_tags( $measured_copy ) ) ) : ?>
			<p class="measured-previous-work-item__copy"><?php echo wp_kses_post( $measured_copy ); ?></p>
		<?php endif; ?>

		<?php if ( $measured_tags ) : ?>
			<ul class="measured-previous-work-item__tags">
				<?php foreach ( $measured_tags as $measured_tag ) : ?>
					<li class="measured-previous-work-item__tag"><?php echo esc_html( $measured_tag ); ?></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
</article>
