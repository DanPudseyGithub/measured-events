<?php
/**
 * Render: Panel (measured/panel).
 *
 * Figma: Measured - Component - Panel, layouts
 *   Three column (603:17555), Two column (603:17613),
 *   One column (620:18391), Blocks (627:2261).
 * 4 tiles has no design of its own: its tiles are the Case Study card
 * (493:16246), scaled up for a two-by-two grid.
 *
 * Class names describe the format, not the content:
 *   __feature    wide image with the heading overlapping its foot
 *   __columns    three-column text ($content: measured/panel-column blocks)
 *   __split      text beside media
 *   __body       body text ($content: paragraphs and lists)
 *   __quote      quote card with a citation
 *   __gallery    two stacked images
 *   __list       optional checklist (3, 4 or 6 items)
 *   __statement  optional large closing statement
 *   __intro / __tiles / __closing   the Blocks layout
 *   __image-tiles / __image-tile    the 4 tiles layout
 *
 * Required fields are enforced in the editor (edit.tsx); anything missing
 * here is simply left out.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks (body text or panel columns).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$measured_variant = measured_events_enum_attribute( $attributes, $block, 'variant' );
$measured_heading = (string) ( $attributes['heading'] ?? '' );
$measured_content = trim( $content );

/**
 * Panel image: decorative crop of an attachment (the heading carries the
 * meaning), with the panel overlay drawn in CSS.
 *
 * @param int    $id    Attachment ID.
 * @param string $sizes Sizes attribute.
 * @param string $class_name Extra class for the <figure>.
 * @return string
 */
$measured_media = static fn ( int $id, string $sizes, string $class_name = '' ): string => measured_events_image(
	$id,
	array(
		'class'  => 'measured-panel__image',
		'sizes'  => $sizes,
		'figure' => trim( 'measured-panel__media ' . $class_name ),
	)
);

$measured_heading_html = static function ( string $heading, string $class_name = '' ): string {
	if ( '' === $heading ) {
		return '';
	}

	return sprintf(
		'<h2 class="%s">%s</h2>',
		esc_attr( trim( 'measured-panel__heading ' . $class_name ) ),
		wp_kses_post( $heading )
	);
};

// Headings inside the panel sit one level below its heading, or take its
// place (h2) when it has none, so the page's outline never skips a level.
$measured_sub_tag = '' !== trim( wp_strip_all_tags( $measured_heading ) ) ? 'h3' : 'h2';

ob_start();

switch ( $measured_variant ) {
	// -- Three column ---------------------------------------------------------
	case 'three-column':
		?>
		<div class="measured-panel__feature">
			<?php
			echo $measured_media( (int) ( $attributes['mediaId'] ?? 0 ), '(min-width: 1440px) 1016px, 100vw', 'measured-panel__media--wide' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup.
			echo $measured_heading_html( $measured_heading, 'measured-panel__heading--feature' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure.
			?>
		</div>
		<?php if ( '' !== $measured_content ) : ?>
			<div class="measured-panel__columns"><?php echo $measured_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
		<?php endif; ?>
		<?php
		break;

	// -- Two column -----------------------------------------------------------
	case 'two-column':
		$measured_quote   = (string) ( $attributes['quote'] ?? '' );
		$measured_cite    = (string) ( $attributes['citation'] ?? '' );
		$measured_detail  = (string) ( $attributes['citationDetail'] ?? '' );
		$measured_graphic = measured_events_enum_attribute( $attributes, $block, 'graphic' );
		?>
		<div class="measured-panel__split">
			<div class="measured-panel__text">
				<?php echo $measured_heading_html( $measured_heading ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure. ?>
				<?php if ( '' !== $measured_content ) : ?>
					<div class="measured-panel__body"><?php echo $measured_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
				<?php endif; ?>
			</div>
			<div class="measured-panel__aside">
				<?php echo $measured_media( (int) ( $attributes['mediaId'] ?? 0 ), '(min-width: 1440px) 650px, (min-width: 1024px) 50vw, 100vw', 'measured-panel__media--tall' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
				<?php if ( '' !== $measured_quote ) : ?>
					<figure class="measured-panel__quote">
						<blockquote class="measured-panel__quote-text"><p><?php echo wp_kses_post( $measured_quote ); ?></p></blockquote>
						<?php if ( '' !== $measured_cite || '' !== $measured_detail ) : ?>
							<figcaption class="measured-panel__citation">
								<?php echo measured_events_icon( 'chat', 'measured-panel__citation-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
								<span class="measured-panel__citation-text">
									<?php if ( '' !== $measured_cite ) : ?>
										<cite class="measured-panel__citation-name"><?php echo wp_kses_post( $measured_cite ); ?></cite>
									<?php endif; ?>
									<?php if ( '' !== $measured_detail ) : ?>
										<span class="measured-panel__citation-detail"><?php echo wp_kses_post( $measured_detail ); ?></span>
									<?php endif; ?>
								</span>
							</figcaption>
						<?php endif; ?>
					</figure>
				<?php endif; ?>
				<div class="measured-panel__graphic" aria-hidden="true"><?php echo measured_events_graphic( $measured_graphic ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?></div>
			</div>
		</div>
		<?php
		break;

	// -- One column -----------------------------------------------------------
	case 'one-column':
		$measured_items        = array_values(
			array_filter(
				array_map( 'strval', (array) ( $attributes['listItems'] ?? array() ) ),
				static fn( string $item ): bool => '' !== trim( wp_strip_all_tags( $item ) )
			)
		);
		$measured_list_heading = (string) ( $attributes['listHeading'] ?? '' );
		$measured_statement    = (string) ( $attributes['statement'] ?? '' );

		echo $measured_heading_html( $measured_heading ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure.
		?>
		<div class="measured-panel__split">
			<?php if ( '' !== $measured_content ) : ?>
				<div class="measured-panel__body"><?php echo $measured_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
			<?php endif; ?>
			<div class="measured-panel__gallery">
				<?php
				echo $measured_media( (int) ( $attributes['mediaId'] ?? 0 ), '(min-width: 1440px) 814px, (min-width: 782px) 60vw, 100vw', 'measured-panel__media--primary' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup.
				echo $measured_media( (int) ( $attributes['secondaryMediaId'] ?? 0 ), '(min-width: 1440px) 814px, (min-width: 782px) 60vw, 100vw', 'measured-panel__media--secondary' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup.
				?>
			</div>
		</div>

		<?php if ( ! empty( $attributes['showList'] ) && $measured_items ) : ?>
			<div class="measured-panel__list">
				<?php if ( '' !== $measured_list_heading ) : ?>
					<<?php echo esc_attr( $measured_sub_tag ); ?> class="measured-panel__list-heading"><?php echo wp_kses_post( $measured_list_heading ); ?></<?php echo esc_attr( $measured_sub_tag ); ?>>
				<?php endif; ?>
				<ul class="measured-panel__checklist measured-panel__checklist--<?php echo esc_attr( (string) count( $measured_items ) ); ?>">
					<?php foreach ( $measured_items as $measured_item ) : ?>
						<li class="measured-panel__check-item">
							<?php echo measured_events_icon( 'check', 'measured-panel__check-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
							<span><?php echo wp_kses_post( $measured_item ); ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		<?php endif; ?>

		<?php if ( ! empty( $attributes['showStatement'] ) && '' !== $measured_statement ) : ?>
			<div class="measured-panel__statement">
				<hr class="measured-panel__rule" />
				<p class="measured-panel__statement-text"><?php echo wp_kses_post( $measured_statement ); ?></p>
			</div>
		<?php endif; ?>
		<?php
		break;

	// -- Blocks ---------------------------------------------------------------
	case 'blocks':
		$measured_intro_heading = (string) ( $attributes['introHeading'] ?? '' );
		$measured_intro_text    = (string) ( $attributes['introText'] ?? '' );
		$measured_closing       = (string) ( $attributes['closingText'] ?? '' );
		$measured_tiles         = array_values(
			array_filter(
				(array) ( $attributes['tiles'] ?? array() ),
				static fn( $tile ): bool => is_array( $tile ) && '' !== trim( wp_strip_all_tags( (string) ( $tile['label'] ?? '' ) ) )
			)
		);
		$measured_colors        = array( 'plum', 'wine', 'blood' );

		echo $measured_heading_html( $measured_heading ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure.
		?>
		<?php if ( '' !== $measured_intro_heading || '' !== $measured_intro_text ) : ?>
			<div class="measured-panel__intro">
				<?php if ( '' !== $measured_intro_heading ) : ?>
					<p class="measured-panel__intro-heading"><?php echo wp_kses_post( $measured_intro_heading ); ?></p>
				<?php endif; ?>
				<?php if ( '' !== $measured_intro_text ) : ?>
					<p class="measured-panel__intro-text"><?php echo wp_kses_post( $measured_intro_text ); ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>

		<?php if ( $measured_tiles ) : ?>
			<ol class="measured-panel__tiles">
				<?php foreach ( $measured_tiles as $measured_index => $measured_tile ) : ?>
					<?php
					$measured_color = in_array( $measured_tile['color'] ?? '', $measured_colors, true ) ? $measured_tile['color'] : 'plum';
					$measured_icon  = sanitize_key( (string) ( $measured_tile['icon'] ?? '' ) );
					?>
					<li class="measured-panel__tile measured-panel__tile--<?php echo esc_attr( $measured_color ); ?>">
						<span class="measured-panel__tile-marker" aria-hidden="true">
							<span class="measured-panel__tile-number"><?php echo esc_html( sprintf( '%02d', $measured_index + 1 ) ); ?></span>
							<?php echo measured_events_icon( $measured_icon, 'measured-panel__tile-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
						</span>
						<span class="measured-panel__tile-label"><?php echo wp_kses_post( (string) $measured_tile['label'] ); ?></span>
					</li>
				<?php endforeach; ?>
			</ol>
		<?php endif; ?>

		<?php if ( '' !== $measured_closing ) : ?>
			<p class="measured-panel__closing"><?php echo wp_kses_post( $measured_closing ); ?></p>
		<?php endif; ?>
		<?php
		break;

	// -- 4 tiles --------------------------------------------------------------
	case 'four-tiles':
		$measured_image_tiles = array_values(
			array_filter(
				array_slice( (array) ( $attributes['imageTiles'] ?? array() ), 0, 4 ),
				static fn( $tile ): bool => is_array( $tile ) && '' !== trim( wp_strip_all_tags( (string) ( $tile['title'] ?? '' ) ) )
			)
		);

		echo $measured_heading_html( $measured_heading ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure.
		?>
		<?php if ( $measured_image_tiles ) : ?>
			<ul class="measured-panel__image-tiles">
				<?php foreach ( $measured_image_tiles as $measured_tile ) : ?>
					<?php
					$measured_eyebrow = trim( (string) ( $measured_tile['eyebrow'] ?? '' ) );
					$measured_text    = trim( (string) ( $measured_tile['text'] ?? '' ) );
					?>
					<li class="measured-panel__image-tile">
						<?php echo $measured_media( (int) ( $measured_tile['mediaId'] ?? 0 ), '(min-width: 1276px) 562px, (min-width: 782px) 50vw, 100vw', 'measured-panel__media--tile' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Core image markup. ?>
						<div class="measured-panel__image-tile-text">
							<?php if ( '' !== $measured_eyebrow ) : ?>
								<p class="measured-panel__image-tile-eyebrow"><?php echo wp_kses_post( $measured_eyebrow ); ?></p>
							<?php endif; ?>
							<<?php echo esc_attr( $measured_sub_tag ); ?> class="measured-panel__image-tile-title"><?php echo wp_kses_post( (string) $measured_tile['title'] ); ?></<?php echo esc_attr( $measured_sub_tag ); ?>>
							<?php if ( '' !== $measured_text ) : ?>
								<p class="measured-panel__image-tile-copy"><?php echo wp_kses_post( $measured_text ); ?></p>
							<?php endif; ?>
						</div>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
		<?php
		break;
}

$measured_inner = trim( (string) ob_get_clean() );

if ( '' === $measured_inner ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-panel measured-panel--' . $measured_variant ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-panel__inner">
		<?php echo $measured_inner; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built and escaped above. ?>
	</div>
</section>
