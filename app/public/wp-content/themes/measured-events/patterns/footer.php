<?php
/**
 * Title: Site footer
 * Slug: measured-events/footer
 * Categories: measured
 * Block Types: core/template-part/footer
 * Inserter: no
 * Description: Contact section (details + form slot) and the legal bar.
 *
 * Styles: src/scss/layout/_footer.scss.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;
?>
<!-- wp:group {"anchor":"contact","className":"site-footer__contact","layout":{"type":"default"}} -->
<div id="contact" class="wp-block-group site-footer__contact"><!-- wp:group {"className":"site-footer__intro","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__intro"><!-- wp:paragraph {"className":"site-footer__eyebrow"} -->
<p class="site-footer__eyebrow"><?php esc_html_e( 'Contact us', 'measured-events' ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"className":"site-footer__heading"} -->
<h2 class="wp-block-heading site-footer__heading"><?php esc_html_e( 'Let’s talk', 'measured-events' ); ?></h2>
<!-- /wp:heading -->

<!-- wp:separator {"className":"site-footer__rule is-style-default"} -->
<hr class="wp-block-separator has-alpha-channel-opacity site-footer__rule is-style-default"/>
<!-- /wp:separator --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-footer__columns","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__columns"><!-- wp:group {"className":"site-footer__details","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__details"><!-- wp:group {"className":"site-footer__contact-item","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__contact-item"><!-- wp:heading {"level":3,"className":"site-footer__contact-heading"} -->
<h3 class="wp-block-heading site-footer__contact-heading"><?php esc_html_e( 'Public & private event bars', 'measured-events' ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"site-footer__contact-link"} -->
<p class="site-footer__contact-link"><a href="mailto:jamie@measured.events">jamie@measured.events</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-footer__contact-item","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__contact-item"><!-- wp:heading {"level":3,"className":"site-footer__contact-heading"} -->
<h3 class="wp-block-heading site-footer__contact-heading"><?php esc_html_e( 'Event production & brand partnerships', 'measured-events' ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"site-footer__contact-link"} -->
<p class="site-footer__contact-link"><a href="mailto:louis@measured.events">louis@measured.events</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-footer__contact-item","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__contact-item"><!-- wp:heading {"level":3,"className":"site-footer__contact-heading"} -->
<h3 class="wp-block-heading site-footer__contact-heading"><?php esc_html_e( 'General', 'measured-events' ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"site-footer__contact-link"} -->
<p class="site-footer__contact-link"><a href="mailto:live@measured.events">live@measured.events</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:paragraph {"className":"site-footer__address"} -->
<p class="site-footer__address">124 City Road, London, EC1V 2NX</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"metadata":{"name":"Contact form slot (add the form plugin block here)"},"className":"site-footer__form-slot","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__form-slot"></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-footer__bar","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__bar"><!-- wp:group {"className":"site-footer__brand","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__brand"><!-- wp:html -->
<a class="site-footer__logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
	<span class="screen-reader-text"><?php esc_html_e( 'Measured – home', 'measured-events' ); ?></span>
	<?php echo measured_events_svg( 'logo' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
</a>
<!-- /wp:html -->

<!-- wp:paragraph {"className":"site-footer__copyright"} -->
<p class="site-footer__copyright">© measured</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-footer__legal","layout":{"type":"default"}} -->
<div class="wp-block-group site-footer__legal"><!-- wp:paragraph -->
<p><a href="<?php echo esc_url( home_url( '/terms/' ) ); ?>"><?php esc_html_e( 'Terms of Service', 'measured-events' ); ?></a></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><a href="<?php echo esc_url( home_url( '/privacy/' ) ); ?>"><?php esc_html_e( 'Privacy Policy', 'measured-events' ); ?></a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
