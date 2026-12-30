<?php
/**
 * Render: Homepage hero (measured/home-hero).
 *
 * Figma: Hero (429:15165), Measured - Component - Homepage Hero Animation
 * (429:15551) and Measured - Component - Hero Tile (434:169).
 *
 * The intro is CSS only (style.scss): the "m" logo opens out into the full
 * "measured" logo, which then fades into the event directory. The directory
 * is always in the markup, so it works without JavaScript and for screen
 * readers; with reduced motion it shows straight away.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

// Each tile slot has a fixed colour scheme and graphic (Figma: Event).
$measured_slots = array( 'festivals', 'weddings', 'brands', 'stadium', 'masterclasses' );

$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_eyebrow = (string) ( $attributes['eyebrow'] ?? '' );
$measured_intro   = (string) ( $attributes['intro'] ?? '' );
$measured_media   = absint( $attributes['mediaId'] ?? 0 );
$measured_focal   = (array) ( $attributes['focalPoint'] ?? array() );
$measured_tiles   = array_values( (array) ( $attributes['tiles'] ?? array() ) );

// Background image.
$measured_image = '';

if ( $measured_media ) {
	$measured_x = isset( $measured_focal['x'] ) ? (float) $measured_focal['x'] : 0.5;
	$measured_y = isset( $measured_focal['y'] ) ? (float) $measured_focal['y'] : 0.5;

	$measured_image = wp_get_attachment_image(
		$measured_media,
		'full',
		false,
		array(
			'class'         => 'measured-home-hero__image',
			'alt'           => '',
			'aria-hidden'   => 'true',
			'sizes'         => '100vw',
			'loading'       => 'eager',
			'fetchpriority' => 'high',
			'decoding'      => 'async',
			'style'         => sprintf( 'object-position:%s%% %s%%', round( $measured_x * 100, 2 ), round( $measured_y * 100, 2 ) ),
		)
	);
}

$measured_classes = array(
	'measured-home-hero',
	$measured_image ? 'has-image' : '',
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', array_filter( $measured_classes ) ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-home-hero__media" aria-hidden="true">
		<?php echo $measured_image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
	</div>

	<div class="measured-home-hero__stage">
		<div class="measured-home-hero__intro" aria-hidden="true">
			<div class="measured-home-hero__logo">
				<span class="measured-home-hero__corner measured-home-hero__corner--start"></span>
				<span class="measured-home-hero__word">
					<?php echo measured_events_svg( 'wordmark', 'measured-home-hero__wordmark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
				</span>
				<span class="measured-home-hero__corner measured-home-hero__corner--end"></span>
			</div>
		</div>

		<div class="measured-home-hero__directory">
			<header class="measured-home-hero__header">
				<?php if ( '' !== trim( wp_strip_all_tags( $measured_heading ) ) ) : ?>
					<h1 class="measured-home-hero__heading"><?php echo wp_kses_post( $measured_heading ); ?></h1>
				<?php endif; ?>

				<?php if ( '' !== $measured_eyebrow || '' !== $measured_intro ) : ?>
					<div class="measured-home-hero__summary">
						<?php if ( '' !== $measured_eyebrow ) : ?>
							<p class="measured-home-hero__eyebrow"><?php echo wp_kses_post( $measured_eyebrow ); ?></p>
						<?php endif; ?>
						<?php if ( '' !== $measured_intro ) : ?>
							<p class="measured-home-hero__lede"><?php echo wp_kses_post( $measured_intro ); ?></p>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</header>

			<ul class="measured-home-hero__tiles">
				<?php
				foreach ( $measured_slots as $measured_index => $measured_slot ) :
					$measured_tile  = (array) ( $measured_tiles[ $measured_index ] ?? array() );
					$measured_title = (string) ( $measured_tile['title'] ?? '' );
					$measured_text  = (string) ( $measured_tile['text'] ?? '' );
					$measured_page  = absint( $measured_tile['pageId'] ?? 0 );

					// Only published pages link; anything else is "Coming soon".
					$measured_url = $measured_page && 'publish' === get_post_status( $measured_page )
						? get_permalink( $measured_page )
						: '';

					$measured_tag        = $measured_url ? 'a' : 'div';
					$measured_tile_class = array(
						'measured-home-hero__tile',
						'measured-home-hero__tile--' . $measured_slot,
						0 === $measured_index ? 'measured-home-hero__tile--feature' : '',
						$measured_url ? '' : 'is-coming-soon',
					);
					?>
					<li class="measured-home-hero__item<?php echo 0 === $measured_index ? ' measured-home-hero__item--feature' : ''; ?>">
						<<?php echo $measured_tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed tag name. ?> class="<?php echo esc_attr( implode( ' ', array_filter( $measured_tile_class ) ) ); ?>"<?php echo $measured_url ? ' href="' . esc_url( $measured_url ) . '"' : ''; ?>>
							<span class="measured-home-hero__graphic" aria-hidden="true">
								<?php echo measured_events_graphic( $measured_slot ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
							</span>

							<span class="measured-home-hero__tile-top">
								<span class="measured-home-hero__index" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $measured_index + 1 ) ); ?></span>
								<?php if ( $measured_url ) : ?>
									<span class="measured-home-hero__action" aria-hidden="true">
										<?php echo measured_events_icon( 'arrow-north-east', 'measured-home-hero__arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
									</span>
								<?php else : ?>
									<span class="measured-home-hero__badge"><?php esc_html_e( 'Coming soon', 'measured-events' ); ?></span>
								<?php endif; ?>
							</span>

							<div class="measured-home-hero__tile-text">
								<h2 class="measured-home-hero__tile-title"><?php echo wp_kses_post( $measured_title ); ?></h2>
								<?php if ( '' !== $measured_text ) : ?>
									<p class="measured-home-hero__tile-detail"><?php echo wp_kses_post( $measured_text ); ?></p>
								<?php endif; ?>
							</div>
						</<?php echo $measured_tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed tag name. ?>>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	</div>
</section>
