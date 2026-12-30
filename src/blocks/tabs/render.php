<?php
/**
 * Render: Tabs (measured/tabs).
 *
 * Figma: Measured - Component - Tabs (806:24125).
 *
 * A tab list (WAI-ARIA tabs) and one panel per Tab block. Each panel's id is
 * its label as a slug, so a link to #privacy-policy opens that tab (view.ts).
 * The first tab is open; view.ts handles clicks, arrow keys and links.
 * Without JavaScript the tab list is hidden and every panel shows.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused: each tab is rendered here).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

static $measured_used_ids = array();

$measured_tabs = array();

foreach ( $block->inner_blocks as $measured_inner ) {
	if ( 'measured/tab' !== $measured_inner->name ) {
		continue;
	}

	$measured_label = trim( wp_strip_all_tags( (string) ( $measured_inner->attributes['label'] ?? '' ) ) );

	if ( '' === $measured_label ) {
		continue;
	}

	// A unique, readable id per page: the label as a slug.
	$measured_base = sanitize_title( $measured_label );
	$measured_base = '' !== $measured_base ? $measured_base : 'tab';
	$measured_id   = $measured_base;
	$measured_n    = 2;

	while ( isset( $measured_used_ids[ $measured_id ] ) ) {
		$measured_id = $measured_base . '-' . ( $measured_n++ );
	}

	$measured_used_ids[ $measured_id ] = true;

	$measured_tabs[] = array(
		'id'      => $measured_id,
		'label'   => $measured_label,
		'content' => $measured_inner->render(),
	);

	if ( count( $measured_tabs ) >= 5 ) {
		break;
	}
}

if ( ! $measured_tabs ) {
	return;
}
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'measured-tabs' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>>
	<div class="measured-tabs__inner">
		<div class="measured-tabs__list" role="tablist">
			<?php foreach ( $measured_tabs as $measured_index => $measured_tab ) : ?>
				<button type="button" class="measured-tabs__tab" role="tab" id="<?php echo esc_attr( $measured_tab['id'] . '-tab' ); ?>" aria-controls="<?php echo esc_attr( $measured_tab['id'] ); ?>" aria-selected="<?php echo 0 === $measured_index ? 'true' : 'false'; ?>" tabindex="<?php echo 0 === $measured_index ? '0' : '-1'; ?>"><?php echo esc_html( $measured_tab['label'] ); ?></button>
			<?php endforeach; ?>
		</div>

		<?php foreach ( $measured_tabs as $measured_index => $measured_tab ) : ?>
			<div class="measured-tabs__panel" role="tabpanel" id="<?php echo esc_attr( $measured_tab['id'] ); ?>" aria-labelledby="<?php echo esc_attr( $measured_tab['id'] . '-tab' ); ?>" tabindex="0"<?php echo 0 === $measured_index ? '' : ' hidden'; ?>>
				<h2 class="measured-tabs__panel-title"><?php echo esc_html( $measured_tab['label'] ); ?></h2>
				<?php echo $measured_tab['content']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered by the Tab block. ?>
			</div>
		<?php endforeach; ?>
	</div>
</section>
