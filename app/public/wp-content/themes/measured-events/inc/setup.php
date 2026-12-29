<?php
/**
 * Theme setup.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register theme supports and editor styles.
 */
function measured_events_setup(): void {
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );

	// Our own patterns only: see inc/patterns.php.
	remove_theme_support( 'core-block-patterns' );

	// Editor canvas: global styles (header, footer, tokens) + editor-only tweaks.
	add_editor_style(
		array(
			'assets/dist/main.css',
			'assets/dist/editor.css',
		)
	);
}
add_action( 'after_setup_theme', 'measured_events_setup' );
