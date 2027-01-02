<?php
/**
 * Load the theme's functions for unit testing, without WordPress.
 *
 * The files are loaded as WordPress would (their add_filter() calls go to
 * Brain Monkey, which Composer loads), with stand-ins for the few WordPress
 * and Contact Form 7 classes they use (stubs.php).
 *
 * @package MeasuredEvents\Tests
 */

require dirname( __DIR__, 2 ) . '/vendor/autoload.php';
require __DIR__ . '/stubs.php';

define( 'ABSPATH', __DIR__ . '/' );

$measured_theme = dirname( __DIR__, 2 ) . '/app/public/wp-content/themes/measured-events';

// The files register hooks as they load: Brain Monkey takes those calls.
Brain\Monkey\setUp();
require $measured_theme . '/inc/helpers.php';
require $measured_theme . '/inc/contact-form.php';
Brain\Monkey\tearDown();
