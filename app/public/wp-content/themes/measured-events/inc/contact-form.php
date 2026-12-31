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

/**
 * Keep the line breaks in multi-line answers (the message) in HTML emails.
 *
 * The theme turns CF7's automatic paragraphs off (above), which also stops
 * it converting line breaks in emails. HTML ignores plain line breaks, so a
 * message typed over several lines would arrive as one paragraph.
 *
 * @param string|null        $replaced  Value for the mail-tag, already escaped for HTML.
 * @param mixed              $submitted Submitted value.
 * @param bool               $html      Whether the email is HTML.
 * @param WPCF7_MailTag|null $mail_tag  The mail-tag.
 * @return string|null
 */
function measured_events_mail_line_breaks( $replaced, $submitted, $html, $mail_tag ) {
	unset( $submitted );

	if ( ! $html || ! is_string( $replaced ) || ! $mail_tag instanceof WPCF7_MailTag ) {
		return $replaced;
	}

	$form_tag = $mail_tag->corresponding_form_tag();

	if ( $form_tag && 'textarea' === $form_tag->basetype ) {
		return nl2br( trim( $replaced ), false );
	}

	return $replaced;
}
add_filter( 'wpcf7_mail_tag_replaced', 'measured_events_mail_line_breaks', 10, 4 );
