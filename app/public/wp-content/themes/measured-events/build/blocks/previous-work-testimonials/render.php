<?php
/**
 * Render: Testimonials (measured/previous-work-testimonials).
 *
 * Figma: Measured - Component - Testimonial card (541:1649), placed as in
 * the Previous work overview (635:7856): the first card on the left with the
 * chosen graphic behind it (Festivals by default, as in Figma), the second on the right, right-aligned.
 *
 * Quote marks are added here, so any the editor typed are trimmed first.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_graphic = measured_events_enum_attribute( $attributes, $block, 'graphic' );
$measured_cards   = array();

foreach ( array_slice( (array) ( $attributes['testimonials'] ?? array() ), 0, 2 ) as $measured_testimonial ) {
	$measured_quote = trim( (string) ( $measured_testimonial['quote'] ?? '' ) );
	// Strip the editor's own quote marks (straight or curly) from either end.
	$measured_quote = (string) preg_replace( '/^(?:["\x{201C}\x{201D}\x{2018}\x{2019}\']|&quot;)+|(?:["\x{201C}\x{201D}\x{2018}\x{2019}\']|&quot;)+$/u', '', $measured_quote );

	if ( '' === trim( wp_strip_all_tags( $measured_quote ) ) ) {
		continue;
	}

	$measured_cards[] = array(
		'quote'   => $measured_quote,
		'name'    => trim( (string) ( $measured_testimonial['name'] ?? '' ) ),
		'company' => trim( (string) ( $measured_testimonial['company'] ?? '' ) ),
	);
}

if ( ! $measured_cards ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-previous-work-testimonials' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<?php foreach ( $measured_cards as $measured_index => $measured_card ) : ?>
		<figure class="measured-previous-work-testimonials__card measured-previous-work-testimonials__card--<?php echo 0 === $measured_index ? 'start' : 'end'; ?>">
			<?php if ( 0 === $measured_index && 'none' !== $measured_graphic ) : ?>
				<span class="measured-previous-work-testimonials__graphic" aria-hidden="true">
					<?php echo measured_events_graphic( $measured_graphic ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
				</span>
			<?php endif; ?>

			<blockquote class="measured-previous-work-testimonials__quote">
				<p>&#8220;<?php echo wp_kses_post( $measured_card['quote'] ); ?>&#8221;</p>
			</blockquote>

			<?php if ( '' !== $measured_card['name'] || '' !== $measured_card['company'] ) : ?>
				<figcaption class="measured-previous-work-testimonials__author">
					<?php echo measured_events_icon( 'chat-alt-fill', 'measured-previous-work-testimonials__icon' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
					<span class="measured-previous-work-testimonials__attribution">
						<?php if ( '' !== $measured_card['name'] ) : ?>
							<span class="measured-previous-work-testimonials__name"><?php echo wp_kses_post( $measured_card['name'] ); ?></span>
						<?php endif; ?>
						<?php if ( '' !== $measured_card['company'] ) : ?>
							<span class="measured-previous-work-testimonials__company"><?php echo wp_kses_post( $measured_card['company'] ); ?></span>
						<?php endif; ?>
					</span>
				</figcaption>
			<?php endif; ?>
		</figure>
	<?php endforeach; ?>
</div>
