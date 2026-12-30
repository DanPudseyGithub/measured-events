<?php
/**
 * Enqueue compiled global assets.
 *
 * Dependencies and versions come from the .asset.php files webpack writes
 * alongside each compiled entry in assets/dist/.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/**
 * Front end: global styles and the header menu script.
 */
function measured_events_enqueue_front_end(): void {
	$asset = measured_events_asset( 'main' );

	if ( file_exists( MEASURED_EVENTS_DIR . '/assets/dist/main.css' ) ) {
		wp_enqueue_style(
			'measured-events',
			MEASURED_EVENTS_URI . '/assets/dist/main.css',
			array(),
			$asset['version']
		);
	}

	if ( file_exists( MEASURED_EVENTS_DIR . '/assets/dist/main.js' ) ) {
		wp_enqueue_script(
			'measured-events',
			MEASURED_EVENTS_URI . '/assets/dist/main.js',
			$asset['dependencies'],
			$asset['version'],
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);
	}
}
add_action( 'wp_enqueue_scripts', 'measured_events_enqueue_front_end' );

/**
 * Block editor scripts.
 *
 * - page-settings (post editor and Site Editor): the Site theme panel and the
 *   page name and slug notes. They show only for pages and posts, so in the
 *   Site Editor they appear when a page is being edited.
 * - editor (post editor only): restrict where core text blocks can go. The
 *   Site Editor edits templates and parts, which use core blocks freely.
 *
 * Content styles for the editor canvas are added with add_editor_style() in
 * inc/setup.php, so they are scoped to the iframe.
 */
function measured_events_enqueue_block_editor(): void {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

	if ( ! $screen || ! in_array( $screen->base, array( 'post', 'site-editor' ), true ) ) {
		return;
	}

	$scripts = array( 'page-settings' );

	if ( 'post' === $screen->base ) {
		$scripts[] = 'editor';
	}

	foreach ( $scripts as $name ) {
		if ( ! file_exists( MEASURED_EVENTS_DIR . '/assets/dist/' . $name . '.js' ) ) {
			continue;
		}

		$asset = measured_events_asset( $name );

		wp_enqueue_script(
			'measured-events-' . $name,
			MEASURED_EVENTS_URI . '/assets/dist/' . $name . '.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);
	}
}
add_action( 'enqueue_block_editor_assets', 'measured_events_enqueue_block_editor' );
