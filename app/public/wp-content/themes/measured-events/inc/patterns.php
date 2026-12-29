<?php
/**
 * Patterns: only this theme's own patterns are available.
 *
 * Removes every other pattern source: core patterns, the remote pattern
 * directory (wordpress.org), featured patterns and anything a plugin
 * registers. Theme patterns live in /patterns and use the
 * "measured-events/" slug prefix.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

// No remote patterns from the wordpress.org pattern directory.
add_filter( 'should_load_remote_block_patterns', '__return_false' );

/**
 * Register the theme's own pattern category.
 */
function measured_events_register_pattern_category(): void {
	register_block_pattern_category(
		'measured',
		array(
			'label'       => __( 'Measured', 'measured-events' ),
			'description' => __( 'Patterns for the Measured events theme.', 'measured-events' ),
		)
	);
}
add_action( 'init', 'measured_events_register_pattern_category', 9 );

/**
 * Unregister every pattern and pattern category that is not the theme's own.
 *
 * Runs late on init so it catches core and plugin registrations.
 */
function measured_events_unregister_foreign_patterns(): void {
	$patterns = WP_Block_Patterns_Registry::get_instance();

	foreach ( $patterns->get_all_registered() as $pattern ) {
		if ( ! str_starts_with( $pattern['name'], 'measured-events/' ) ) {
			unregister_block_pattern( $pattern['name'] );
		}
	}

	$categories = WP_Block_Pattern_Categories_Registry::get_instance();

	foreach ( $categories->get_all_registered() as $category ) {
		if ( 'measured' !== $category['name'] ) {
			unregister_block_pattern_category( $category['name'] );
		}
	}
}
add_action( 'init', 'measured_events_unregister_foreign_patterns', PHP_INT_MAX );

// Belt and braces for anything registered after init (e.g. during REST requests).
add_action( 'rest_api_init', 'measured_events_unregister_foreign_patterns', PHP_INT_MAX );

// Don't register core patterns or categories at all (they'd be removed anyway).
remove_action( 'init', '_register_core_block_patterns_and_categories' );
