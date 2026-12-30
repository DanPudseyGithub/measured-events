<?php
/**
 * Site theme: the colour and font treatment of the site header and footer.
 *
 * Figma: the "Furniture" variable collection (modes Light, Dark, Custom).
 *   - Dark   (default): black header and footer, navy contact panel.
 *   - Light : white header and footer.
 *   - Weddings (Figma "Custom"; stored as "custom"): terracotta on white
 *             with a camel contact panel and a Platypi
 *             heading (used on the Weddings & parties page).
 *
 * Each page or post can override the default in the editor sidebar
 * ("Site theme" panel, src/ts/site-theme-panel.tsx). The choice is saved in
 * post meta and output as a body class (site-theme-{name}), which
 * src/scss/base/_site-themes.scss turns into CSS custom properties.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

const MEASURED_EVENTS_SITE_THEME_META = 'measured_site_theme';

/**
 * The site themes, keyed by slug.
 *
 * @return array<string, string> Slug => label.
 */
function measured_events_site_themes(): array {
	return array(
		'dark'   => __( 'Dark', 'measured-events' ),
		'light'  => __( 'Light', 'measured-events' ),
		// Stored as "custom" (the Figma mode name), labelled Weddings.
		'custom' => __( 'Weddings', 'measured-events' ),
	);
}

/**
 * The site theme used when a page has no override.
 *
 * @return string Theme slug.
 */
function measured_events_default_site_theme(): string {
	/**
	 * Filters the default site theme.
	 *
	 * @param string $theme One of dark, light or custom.
	 */
	$theme = (string) apply_filters( 'measured_events_default_site_theme', 'dark' );

	return array_key_exists( $theme, measured_events_site_themes() ) ? $theme : 'dark';
}

/**
 * The site theme for the current request.
 *
 * @return string Theme slug.
 */
function measured_events_current_site_theme(): string {
	if ( is_singular() ) {
		$override = (string) get_post_meta( (int) get_queried_object_id(), MEASURED_EVENTS_SITE_THEME_META, true );

		if ( array_key_exists( $override, measured_events_site_themes() ) ) {
			return $override;
		}
	}

	return measured_events_default_site_theme();
}

/**
 * Register the per-page override. An empty value means "use the default".
 */
function measured_events_register_site_theme_meta(): void {
	foreach ( array( 'page', 'post' ) as $post_type ) {
		register_post_meta(
			$post_type,
			MEASURED_EVENTS_SITE_THEME_META,
			array(
				'type'              => 'string',
				'single'            => true,
				'default'           => '',
				'show_in_rest'      => array(
					'schema' => array(
						'type' => 'string',
						'enum' => array_merge( array( '' ), array_keys( measured_events_site_themes() ) ),
					),
				),
				'sanitize_callback' => static function ( $value ): string {
					$value = sanitize_key( (string) $value );

					return array_key_exists( $value, measured_events_site_themes() ) ? $value : '';
				},
				'auth_callback'     => static function ( $allowed, $meta_key, $post_id ): bool {
					return current_user_can( 'edit_post', (int) $post_id );
				},
			)
		);
	}
}
add_action( 'init', 'measured_events_register_site_theme_meta' );

/**
 * Add the site theme class to <body>.
 *
 * @param string[] $classes Body classes.
 * @return string[]
 */
function measured_events_site_theme_body_class( array $classes ): array {
	$classes[] = 'site-theme-' . measured_events_current_site_theme();

	return $classes;
}
add_filter( 'body_class', 'measured_events_site_theme_body_class' );

/*
 * Page background: the colour of the <html> element, which shows behind the
 * page (e.g. when the page is shorter than the window, or when the browser
 * overscrolls). Dark (black) by default; a page can switch it to Light
 * (white) or Weddings (terracotta) in the editor's "Site theme" panel. Saved in post meta and output
 * as a class on <html> (html-background-{name}), styled in
 * src/scss/base/_base.scss.
 */

const MEASURED_EVENTS_HTML_BACKGROUND_META = 'measured_html_background';

/**
 * The page background options other than the default (Dark), keyed by slug.
 *
 * @return array<string, string> Slug => label.
 */
function measured_events_html_backgrounds(): array {
	return array(
		'light'    => __( 'Light', 'measured-events' ),
		'weddings' => __( 'Weddings', 'measured-events' ),
	);
}

/**
 * The page background for the current request, or '' for the default.
 *
 * @return string Background slug, or ''.
 */
function measured_events_current_html_background(): string {
	if ( ! is_singular() ) {
		return '';
	}

	$value = (string) get_post_meta( (int) get_queried_object_id(), MEASURED_EVENTS_HTML_BACKGROUND_META, true );

	return array_key_exists( $value, measured_events_html_backgrounds() ) ? $value : '';
}

/**
 * Register the per-page page background. An empty value means Dark.
 */
function measured_events_register_html_background_meta(): void {
	foreach ( array( 'page', 'post' ) as $post_type ) {
		register_post_meta(
			$post_type,
			MEASURED_EVENTS_HTML_BACKGROUND_META,
			array(
				'type'              => 'string',
				'single'            => true,
				'default'           => '',
				'show_in_rest'      => array(
					'schema' => array(
						'type' => 'string',
						'enum' => array_merge( array( '' ), array_keys( measured_events_html_backgrounds() ) ),
					),
				),
				'sanitize_callback' => static function ( $value ): string {
					$value = sanitize_key( (string) $value );

					return array_key_exists( $value, measured_events_html_backgrounds() ) ? $value : '';
				},
				'auth_callback'     => static function ( $allowed, $meta_key, $post_id ): bool {
					return current_user_can( 'edit_post', (int) $post_id );
				},
			)
		);
	}
}
add_action( 'init', 'measured_events_register_html_background_meta' );

/**
 * Add the page background class to <html>. Block themes print the <html>
 * tag with language_attributes() (wp-includes/template-canvas.php).
 *
 * @param string $output The attributes for the <html> element.
 * @return string
 */
function measured_events_html_background_attribute( string $output ): string {
	if ( is_admin() ) {
		return $output;
	}

	$background = measured_events_current_html_background();

	if ( '' === $background ) {
		return $output;
	}

	return trim( $output . ' class="html-background-' . esc_attr( $background ) . '"' );
}
add_filter( 'language_attributes', 'measured_events_html_background_attribute' );
