<?php
/**
 * Measured events theme bootstrap.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

define( 'MEASURED_EVENTS_VERSION', wp_get_theme()->get( 'Version' ) );
define( 'MEASURED_EVENTS_DIR', get_template_directory() );
define( 'MEASURED_EVENTS_URI', get_template_directory_uri() );

require_once MEASURED_EVENTS_DIR . '/inc/helpers.php';
require_once MEASURED_EVENTS_DIR . '/inc/setup.php';
require_once MEASURED_EVENTS_DIR . '/inc/enqueue.php';
require_once MEASURED_EVENTS_DIR . '/inc/navigation.php';
require_once MEASURED_EVENTS_DIR . '/inc/site-theme.php';
require_once MEASURED_EVENTS_DIR . '/inc/blocks.php';
require_once MEASURED_EVENTS_DIR . '/inc/patterns.php';
require_once MEASURED_EVENTS_DIR . '/inc/contact-form.php';
