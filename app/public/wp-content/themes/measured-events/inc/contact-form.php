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
 * Don't load Cloudflare Turnstile (the form's spam check) on every page.
 *
 * CF7 adds its script to every page, with an inline script that resets the
 * widget after each submission. The theme loads it instead, only when the
 * form comes close to the screen or is used (src/ts/turnstile.ts), which
 * saves the script and its challenge for visitors who never reach the form.
 * Runs after CF7 adds the script (priority 10).
 */
function measured_events_defer_turnstile(): void {
	wp_dequeue_script( 'cloudflare-turnstile' );
}
add_action( 'wp_enqueue_scripts', 'measured_events_defer_turnstile', 11 );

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

/**
 * Reject names that contain a link or an email address.
 *
 * The name goes into the autoresponder's subject and heading, which are sent
 * to whatever address the visitor enters. Spammers put links in the name to
 * use the autoresponder to send them on. Real names never contain links.
 *
 * @param WPCF7_Validation $result Validation result.
 * @param WPCF7_FormTag[]  $tags   The form's tags.
 * @return WPCF7_Validation
 */
function measured_events_validate_name( $result, $tags ) {
	$submission = WPCF7_Submission::get_instance();

	if ( ! $submission ) {
		return $result;
	}

	foreach ( $tags as $tag ) {
		if ( 'your-name' !== $tag->name || 'text' !== $tag->basetype || ! $result->is_valid( $tag->name ) ) {
			continue;
		}

		if ( measured_events_contains_link( (string) $submission->get_posted_data( $tag->name ) ) ) {
			$result->invalidate( $tag, __( 'Please enter your name without links or email addresses.', 'measured-events' ) );
		}
	}

	return $result;
}
add_filter( 'wpcf7_validate', 'measured_events_validate_name', 20, 2 );

/**
 * Whether text contains a link, a web address or an email address.
 *
 * @param string $text Text to check.
 * @return bool
 */
function measured_events_contains_link( string $text ): bool {
	return 1 === preg_match(
		'~https?:|://|www\.|@|\b[a-z0-9-]+\.(?:com|net|org|io|co|uk|ru|cn|xyz|top|info|biz|online|site|shop|store|link|click|app|me|ly)\b~i',
		$text
	);
}
