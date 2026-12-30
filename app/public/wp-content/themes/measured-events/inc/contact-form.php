<?php
/**
 * Contact Form 7 integration.
 *
 * The form sits in the footer's "Contact form" slot (a Shortcode block, edited
 * in Appearance → Editor → Patterns → Footer). Its fields are written in the
 * form's own editor (Contact → Contact Forms) using the markup in the
 * README (Contact form), and styled in src/scss/components/_contact-form.scss.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/*
 * Don't let CF7 wrap the form markup in <p> and <br>: the fields are laid out
 * in CSS instead.
 */
add_filter( 'wpcf7_autop_or_not', '__return_false' );

/*
 * Don't load CF7's own stylesheet: it's render-blocking on every page and the
 * theme styles the whole form, including the few CF7 rules it needs.
 */
add_filter( 'wpcf7_load_css', '__return_false' );
