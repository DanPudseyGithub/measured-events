<?php
/**
 * Render: Hero (measured/hero).
 *
 * Figma: Measured - Component - Hero (603:1973); Weddings (735:21798) with
 * its Ribbon (806:24147).
 *
 * The Weddings hero has a centred serif title, no pillars, and a ribbon of
 * 4–12 words that scrolls on a linear loop (style.scss; view.ts measures it
 * so each speed keeps the same pace whatever the words).
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_graphic = measured_events_enum_attribute( $attributes, $block, 'graphic' );
$measured_title   = (string) ( $attributes['title'] ?? '' );
$measured_intro   = (string) ( $attributes['intro'] ?? '' );
$measured_media   = absint( $attributes['mediaId'] ?? 0 );
$measured_focal   = (array) ( $attributes['focalPoint'] ?? array() );
$measured_wedding = 'weddings' === $measured_variant;

// Pillars: at most four; empty ones are skipped.
$measured_pillars = array();

foreach ( $measured_wedding ? array() : array_slice( (array) ( $attributes['pillars'] ?? array() ), 0, 4 ) as $measured_index => $measured_pillar ) {
	$measured_text = trim( (string) ( $measured_pillar['text'] ?? '' ) );

	if ( '' === wp_strip_all_tags( $measured_text ) ) {
		continue;
	}

	$measured_label     = trim( (string) ( $measured_pillar['label'] ?? '' ) );
	$measured_pillars[] = array(
		'label' => '' !== $measured_label ? $measured_label : sprintf( '%02d', $measured_index + 1 ),
		'text'  => $measured_text,
	);
}

// Background image (fades in once fully loaded: see view.ts).
$measured_image = '';

if ( $measured_media ) {
	$measured_x = isset( $measured_focal['x'] ) ? (float) $measured_focal['x'] : 0.5;
	$measured_y = isset( $measured_focal['y'] ) ? (float) $measured_focal['y'] : 0.5;

	$measured_image = wp_get_attachment_image(
		$measured_media,
		'full',
		false,
		array(
			'class'         => 'measured-hero__image',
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

// Ribbon (Weddings): the words, then enough copies of them to fill a wide
// screen. The track holds two identical groups and moves by one group's
// width, so the loop is seamless.
$measured_ribbon = '';

if ( $measured_wedding ) {
	$measured_words = array_slice(
		array_values(
			array_filter(
				array_map( static fn( $word ): string => trim( wp_strip_all_tags( (string) $word ) ), (array) ( $attributes['ribbonWords'] ?? array() ) ),
				static fn( string $word ): bool => '' !== $word
			)
		),
		0,
		12
	);

	if ( $measured_words ) {
		$measured_speed  = measured_events_enum_attribute( $attributes, $block, 'ribbonSpeed' );
		$measured_pace   = array(
			'slow'   => 40,
			'medium' => 80,
			'fast'   => 140,
		)[ $measured_speed ];
		$measured_set    = '';
		$measured_width  = 0;

		foreach ( $measured_words as $measured_word ) {
			$measured_set .= '<span class="measured-hero__ribbon-word">' . esc_html( $measured_word ) . '</span><span class="measured-hero__ribbon-dot"></span>';
			// Rough width at 25px bold, plus the dot and its gaps (70px).
			$measured_width += mb_strlen( $measured_word ) * 14 + 70;
		}

		// Fill 2600px (view.ts adds more on wider screens).
		$measured_copies = max( 1, (int) ceil( 2600 / max( 1, $measured_width ) ) );
		$measured_group  = str_repeat( $measured_set, $measured_copies );
		$measured_items  = '';

		foreach ( $measured_words as $measured_word ) {
			$measured_items .= '<li>' . esc_html( $measured_word ) . '</li>';
		}

		$measured_ribbon = sprintf(
			'<div class="measured-hero__ribbon" data-pace="%1$d" style="--measured-hero-ribbon-duration:%2$ss"><ul class="measured-hero__ribbon-list">%3$s</ul><div class="measured-hero__ribbon-track" aria-hidden="true"><div class="measured-hero__ribbon-group">%4$s</div><div class="measured-hero__ribbon-group">%4$s</div></div></div>',
			$measured_pace,
			round( $measured_width * $measured_copies / $measured_pace, 2 ),
			$measured_items,
			$measured_group // Escaped above.
		);
	}
}

$measured_classes = array(
	'measured-hero',
	'measured-hero--' . $measured_variant,
	$measured_image ? 'has-image' : '',
	'none' !== $measured_graphic ? 'has-graphic' : '',
);
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => implode( ' ', array_filter( $measured_classes ) ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php if ( $measured_image ) : ?>
		<div class="measured-hero__media" aria-hidden="true">
			<?php echo $measured_image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
		</div>
	<?php endif; ?>

	<?php if ( $measured_wedding ) : ?>
		<div class="measured-hero__overlay" aria-hidden="true"></div>
	<?php endif; ?>

	<div class="measured-hero__header">
		<div class="measured-hero__grid">
			<?php if ( '' !== $measured_title ) : ?>
				<h1 class="measured-hero__title"><?php echo wp_kses_post( $measured_title ); ?></h1>
			<?php endif; ?>

			<?php if ( 'none' !== $measured_graphic ) : ?>
				<div class="measured-hero__graphic">
					<?php echo measured_events_graphic( $measured_graphic ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
				</div>
			<?php endif; ?>
		</div>
	</div>

	<?php if ( '' !== $measured_intro || $measured_pillars ) : ?>
		<div class="measured-hero__body">
			<?php if ( '' !== $measured_intro ) : ?>
				<p class="measured-hero__intro"><?php echo wp_kses_post( $measured_intro ); ?></p>
			<?php endif; ?>

			<?php if ( $measured_pillars ) : ?>
				<ul class="measured-hero__pillars">
					<?php foreach ( $measured_pillars as $measured_pillar ) : ?>
						<li class="measured-hero__pillar">
							<span class="measured-hero__pillar-label"><?php echo wp_kses_post( $measured_pillar['label'] ); ?></span>
							<p class="measured-hero__pillar-text"><?php echo wp_kses_post( $measured_pillar['text'] ); ?></p>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<?php echo $measured_ribbon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped when built. ?>
</section>
