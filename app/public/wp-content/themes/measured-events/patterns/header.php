<?php
/**
 * Title: Site header
 * Slug: measured-events/header
 * Categories: measured
 * Block Types: core/template-part/header
 * Inserter: no
 * Description: Logo, menu toggle and full-screen menu (Event types + Sitemap).
 *
 * Menu behaviour: src/ts/header.ts. Styles: src/scss/layout/_header.scss.
 * Without JavaScript, two links stand in for the toggle button and open the
 * menu with CSS :target instead.
 * Menu links come from the "Event types" and "Sitemap" Navigation menus
 * (see inc/navigation.php).
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;
?>
<!-- wp:group {"className":"site-header__bar","layout":{"type":"default"}} -->
<div class="wp-block-group site-header__bar"><!-- wp:html -->
<div class="site-header__inner">
	<a class="site-header__logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
		<span class="screen-reader-text"><?php esc_html_e( 'Measured – home', 'measured-events' ); ?></span>
		<?php echo measured_events_svg( 'logo' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
	</a>
	<button type="button" class="site-header__toggle" aria-expanded="false" aria-controls="site-menu" data-menu-toggle>
		<span class="screen-reader-text"><?php esc_html_e( 'Menu', 'measured-events' ); ?></span>
		<?php echo measured_events_svg( 'icon-menu', 'site-header__icon site-header__icon--menu' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
		<?php echo measured_events_svg( 'icon-close', 'site-header__icon site-header__icon--close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
	</button>
	<?php /* Without JavaScript the button can't work: these links open and close the menu instead (CSS :target). */ ?>
	<a class="site-header__toggle site-header__no-js site-header__no-js--open" href="#site-menu">
		<span class="screen-reader-text"><?php esc_html_e( 'Menu', 'measured-events' ); ?></span>
		<?php echo measured_events_svg( 'icon-menu', 'site-header__icon site-header__icon--menu' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
	</a>
	<a class="site-header__toggle site-header__no-js site-header__no-js--close" href="#menu-closed">
		<span class="screen-reader-text"><?php esc_html_e( 'Close menu', 'measured-events' ); ?></span>
		<?php echo measured_events_svg( 'icon-close', 'site-header__icon site-header__icon--close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Theme SVG. ?>
	</a>
</div>
<!-- /wp:html --></div>
<!-- /wp:group -->

<!-- wp:group {"anchor":"site-menu","className":"site-header__menu","layout":{"type":"default"}} -->
<div id="site-menu" class="wp-block-group site-header__menu"><!-- wp:html -->
<span class="site-header__underlay" aria-hidden="true"></span>
<!-- /wp:html -->

<!-- wp:group {"className":"site-header__menu-inner","layout":{"type":"default"}} -->
<div class="wp-block-group site-header__menu-inner"><!-- wp:group {"className":"site-header__menu-column","layout":{"type":"default"}} -->
<div class="wp-block-group site-header__menu-column"><!-- wp:paragraph {"className":"site-header__menu-heading"} -->
<p class="site-header__menu-heading"><?php esc_html_e( 'Event types', 'measured-events' ); ?></p>
<!-- /wp:paragraph -->

<?php echo measured_events_header_navigation_block( 'event-types' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Block markup. ?></div>
<!-- /wp:group -->

<!-- wp:group {"className":"site-header__menu-column","layout":{"type":"default"}} -->
<div class="wp-block-group site-header__menu-column"><!-- wp:paragraph {"className":"site-header__menu-heading"} -->
<p class="site-header__menu-heading"><?php esc_html_e( 'Sitemap', 'measured-events' ); ?></p>
<!-- /wp:paragraph -->

<?php echo measured_events_header_navigation_block( 'sitemap' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Block markup. ?></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
