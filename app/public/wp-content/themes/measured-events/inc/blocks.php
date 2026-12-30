<?php
/**
 * Custom blocks: registration, category and inserter restrictions.
 *
 * Blocks are compiled from /src/blocks into build/blocks by webpack.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/**
 * Core blocks allowed inside Rich text, the body text areas and tabs (and
 * only there: src/ts/editor.ts sets their `ancestor`). core/video is for
 * tabs; Rich text's own allowedBlocks leaves it out.
 *
 * @return string[]
 */
function measured_events_rich_text_blocks(): array {
	return array(
		'core/paragraph',
		'core/heading',
		'core/list',
		'core/list-item',
		'core/quote',
		'core/image',
		'core/buttons',
		'core/button',
		'core/separator',
		'core/table',
		'core/video',
	);
}

/**
 * Register every compiled block in build/blocks.
 */
function measured_events_register_blocks(): void {
	$build_dir = MEASURED_EVENTS_DIR . '/build/blocks';

	if ( ! is_dir( $build_dir ) ) {
		return;
	}

	foreach ( (array) glob( $build_dir . '/*/block.json' ) as $block_json ) {
		register_block_type( dirname( (string) $block_json ) );
	}
}
add_action( 'init', 'measured_events_register_blocks' );

/**
 * Add the "Measured" block category at the top of the inserter.
 *
 * @param array<int, array<string, mixed>> $categories Block categories.
 * @return array<int, array<string, mixed>>
 */
function measured_events_block_category( array $categories ): array {
	array_unshift(
		$categories,
		array(
			'slug'  => 'measured',
			'title' => __( 'Measured', 'measured-events' ),
			'icon'  => null,
		)
	);

	return $categories;
}
add_filter( 'block_categories_all', 'measured_events_block_category' );

/**
 * Restrict the post editor to Measured blocks, the core text blocks that
 * Rich text needs, and synced patterns (core/block), so a section edited once
 * in Patterns (such as Partner logos) can be added to any page. Templates and
 * template parts (Site Editor) are not limited.
 *
 * @param bool|string[]           $allowed Allowed block types.
 * @param WP_Block_Editor_Context $context Editor context.
 * @return bool|string[]
 */
function measured_events_allowed_block_types( $allowed, WP_Block_Editor_Context $context ) {
	if ( 'core/edit-post' !== $context->name ) {
		return $allowed;
	}

	$measured = array_filter(
		array_keys( WP_Block_Type_Registry::get_instance()->get_all_registered() ),
		static fn( string $name ): bool => str_starts_with( $name, 'measured/' )
	);

	return array_values( array_merge( $measured, measured_events_rich_text_blocks(), array( 'core/block' ) ) );
}
add_filter( 'allowed_block_types_all', 'measured_events_allowed_block_types', 10, 2 );
