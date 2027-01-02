<?php
/**
 * Render: Video (measured/video).
 *
 * Figma:
 *   Showreel    – Measured - Component - Video showreel, Default (880:22116)
 *   Simple      – Measured - Component - Video showreel, Variant2 (880:22129)
 *   Mask reveal – Measured - Component - Video with overlay (853:23153)
 *
 * Simple / Showreel: poster image, scrim and a "Play" button. view.ts swaps
 * in the video and plays it in place. Without JS the native player shows.
 *
 * Mask reveal: muted looping background video revealed from the centre
 * when the block scrolls into view (view.ts adds .is-revealed), with
 * a pause button for the moving image. The video isn't downloaded until it
 * starts (no autoplay, preload="none"): background videos are often large,
 * and most visitors never scroll that far. Without JavaScript it doesn't
 * play; the heading and text still show.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_video   = ! empty( $attributes['videoId'] ) ? (string) wp_get_attachment_url( (int) $attributes['videoId'] ) : '';

if ( '' === $measured_video && ! empty( $attributes['videoUrl'] ) ) {
	$measured_video = (string) $attributes['videoUrl'];
}

$measured_classes = array(
	'measured-video',
	'measured-video--' . $measured_variant,
	'' !== $measured_video ? 'has-video' : 'no-video',
);

// -- Mask reveal --------------------------------------------------------------
if ( 'mask-reveal' === $measured_variant ) {
	$measured_heading = (string) ( $attributes['heading'] ?? '' );
	$measured_text    = (string) ( $attributes['text'] ?? '' );

	if ( '' === $measured_video && '' === $measured_heading && '' === $measured_text ) {
		return;
	}
	?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', $measured_classes ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php if ( '' !== $measured_video ) : ?>
		<div class="measured-video__mask" aria-hidden="true">
			<video class="measured-video__background" src="<?php echo esc_url( $measured_video ); ?>" muted loop playsinline disablepictureinpicture preload="none" tabindex="-1"></video>
		</div>
	<?php endif; ?>

	<div class="measured-video__content">
		<?php if ( '' !== $measured_heading ) : ?>
			<h2 class="measured-video__heading"><?php echo wp_kses_post( $measured_heading ); ?></h2>
		<?php endif; ?>
		<?php if ( '' !== $measured_text ) : ?>
			<p class="measured-video__text"><?php echo wp_kses_post( $measured_text ); ?></p>
		<?php endif; ?>
	</div>

	<?php if ( '' !== $measured_video ) : ?>
		<button type="button" class="measured-video__pause" aria-pressed="false" data-pause-label="<?php esc_attr_e( 'Pause background video', 'measured-events' ); ?>" data-play-label="<?php esc_attr_e( 'Play background video', 'measured-events' ); ?>" hidden>
			<span class="screen-reader-text"><?php esc_html_e( 'Pause background video', 'measured-events' ); ?></span>
			<?php echo measured_events_svg( 'icon-pause', 'measured-video__pause-icon measured-video__pause-icon--pause' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
			<?php echo measured_events_svg( 'icon-play', 'measured-video__pause-icon measured-video__pause-icon--play' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
		</button>
	<?php endif; ?>
</section>
	<?php
	return;
}

// -- Simple / Showreel ----------------------------------------------------------
$measured_poster_id = (int) ( $attributes['posterId'] ?? 0 );

if ( '' === $measured_video && ! $measured_poster_id ) {
	return;
}

$measured_label = trim( (string) ( $attributes['buttonLabel'] ?? '' ) );

if ( '' === $measured_label ) {
	$measured_label = 'showreel' === $measured_variant
		? __( 'Play showreel', 'measured-events' )
		: __( 'Play video', 'measured-events' );
}

$measured_poster = measured_events_image(
	$measured_poster_id,
	array(
		'class' => 'measured-video__poster',
		'alt'   => '',
		'sizes' => 'showreel' === $measured_variant
			? '(min-width: 1440px) 1392px, calc(100vw - 48px)'
			: '(min-width: 1128px) 1080px, calc(100vw - 48px)',
	)
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', $measured_classes ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-video__frame">
		<?php echo $measured_poster; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
		<span class="measured-video__scrim" aria-hidden="true"></span>

		<?php if ( '' !== $measured_video ) : ?>
			<video class="measured-video__player" src="<?php echo esc_url( $measured_video ); ?>" controls playsinline preload="none" aria-label="<?php echo esc_attr( wp_strip_all_tags( $measured_label ) ); ?>"></video>

			<button type="button" class="measured-video__play">
				<?php echo measured_events_svg( 'icon-video', 'measured-video__play-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
				<span class="measured-video__play-label"><?php echo esc_html( wp_strip_all_tags( $measured_label ) ); ?></span>
			</button>
		<?php endif; ?>
	</div>
</section>
