<?php
/**
 * Header navigation menus.
 *
 * The header menu is built from two Navigation (wp_navigation) menus, so the
 * links can be edited in Appearance → Editor → Navigation without code:
 *
 *  - "Event types" (slug: event-types)
 *  - "Sitemap"     (slug: sitemap)
 *
 * They are created with default links when the theme is activated, and the
 * header pattern looks them up by slug. If a menu is missing (e.g. on a fresh
 * install before activation ran), the header falls back to the default links.
 *
 * Add the "Coming soon" badge to a link by giving it the description
 * "Coming soon" and the CSS class "is-coming-soon" (Advanced panel).
 *
 * Stop a link from being clicked (e.g. a page that isn't live yet) with the
 * link's "Disable link" setting (Availability panel, src/ts/navigation-link.tsx):
 * it is then rendered as plain text.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/**
 * Default menus and their links.
 *
 * @return array<string, array{title: string, links: array<int, array<string, string>>}>
 */
function measured_events_default_menus(): array {
	return array(
		'event-types' => array(
			'title' => __( 'Event types', 'measured-events' ),
			'links' => array(
				array(
					'label' => __( 'Festivals', 'measured-events' ),
					'url'   => '/festivals/',
				),
				array(
					'label' => __( 'Weddings & parties', 'measured-events' ),
					'url'   => '/weddings-and-parties/',
				),
				array(
					'label' => __( 'Stadiums', 'measured-events' ),
					'url'   => '/stadiums/',
				),
				array(
					'label' => __( 'Brands & agencies', 'measured-events' ),
					'url'   => '/brands-and-agencies/',
				),
				array(
					'label'       => __( 'Masterclasses', 'measured-events' ),
					'url'         => '/masterclasses/',
					'description' => __( 'Coming soon', 'measured-events' ),
					'className'   => 'is-coming-soon',
				),
			),
		),
		'sitemap'     => array(
			'title' => __( 'Sitemap', 'measured-events' ),
			'links' => array(
				array(
					'label' => __( 'Home', 'measured-events' ),
					'url'   => '/',
				),
				array(
					'label' => __( 'Send us a message', 'measured-events' ),
					'url'   => '#contact',
				),
				array(
					'label' => __( 'Terms and privacy', 'measured-events' ),
					'url'   => '/terms-and-privacy/',
				),
			),
		),
	);
}

/**
 * Serialise a list of links as core/navigation-link blocks.
 *
 * @param array<int, array<string, string>> $links Links.
 * @return string Block markup.
 */
function measured_events_navigation_links_markup( array $links ): string {
	$markup = '';

	foreach ( $links as $link ) {
		$url   = $link['url'];
		$attrs = array(
			'label'          => $link['label'],
			'url'            => str_starts_with( $url, '#' ) ? $url : home_url( $url ),
			'kind'           => 'custom',
			'isTopLevelLink' => true,
		);

		if ( ! empty( $link['description'] ) ) {
			$attrs['description'] = $link['description'];
		}

		if ( ! empty( $link['className'] ) ) {
			$attrs['className'] = $link['className'];
		}

		$markup .= get_comment_delimited_block_content( 'core/navigation-link', $attrs, '' );
	}

	return $markup;
}

/**
 * Find a theme navigation menu by slug.
 *
 * @param string $slug Menu slug (post_name).
 * @return int Post ID, or 0 if not found.
 */
function measured_events_get_navigation_id( string $slug ): int {
	$posts = get_posts(
		array(
			'post_type'              => 'wp_navigation',
			'name'                   => $slug,
			'post_status'            => 'publish',
			'numberposts'            => 1,
			'fields'                 => 'ids',
			'no_found_rows'          => true,
			'update_post_term_cache' => false,
			'update_post_meta_cache' => false,
		)
	);

	return $posts ? (int) $posts[0] : 0;
}

/**
 * Create any missing theme navigation menus with their default links.
 */
function measured_events_create_navigation_menus(): void {
	foreach ( measured_events_default_menus() as $slug => $menu ) {
		if ( measured_events_get_navigation_id( $slug ) ) {
			continue;
		}

		// wp_insert_post() unslashes its input, which would strip the
		// backslashes from JSON-escaped block attributes (e.g. \u0026).
		wp_insert_post(
			wp_slash(
				array(
					'post_type'    => 'wp_navigation',
					'post_status'  => 'publish',
					'post_name'    => $slug,
					'post_title'   => $menu['title'],
					'post_content' => measured_events_navigation_links_markup( $menu['links'] ),
				)
			)
		);
	}
}
add_action( 'after_switch_theme', 'measured_events_create_navigation_menus' );

/**
 * Markup for a header Navigation block: by reference when the menu exists,
 * otherwise inline default links.
 *
 * @param string $slug Menu slug.
 * @return string Block markup.
 */
function measured_events_header_navigation_block( string $slug ): string {
	$menus = measured_events_default_menus();
	$menu  = $menus[ $slug ] ?? null;

	if ( ! $menu ) {
		return '';
	}

	$attrs = array(
		'overlayMenu' => 'never',
		'className'   => 'site-header__nav',
		'layout'      => array(
			'type'        => 'flex',
			'orientation' => 'vertical',
		),
	);

	$ref = measured_events_get_navigation_id( $slug );

	if ( $ref ) {
		$attrs['ref'] = $ref;

		return get_comment_delimited_block_content( 'core/navigation', $attrs, '' );
	}

	return get_comment_delimited_block_content(
		'core/navigation',
		$attrs,
		measured_events_navigation_links_markup( $menu['links'] )
	);
}

/**
 * Register the "Disable link" attribute on Navigation links, so the server
 * accepts it (the editor control is in src/ts/navigation-link.tsx).
 *
 * @param array<string, mixed> $args Block type arguments.
 * @param string               $name Block name.
 * @return array<string, mixed>
 */
function measured_events_navigation_link_disabled_attribute( array $args, string $name ): array {
	if ( 'core/navigation-link' === $name ) {
		$args['attributes']['measuredDisabled'] = array(
			'type'    => 'boolean',
			'default' => false,
		);
	}

	return $args;
}
add_filter( 'register_block_type_args', 'measured_events_navigation_link_disabled_attribute', 10, 2 );

/**
 * Render a disabled Navigation link as plain text: the <a> becomes a <span>
 * (same class, no href), so it can't be clicked or tabbed to, and the item
 * gets the class is-disabled.
 *
 * @param string               $content Rendered block.
 * @param array<string, mixed> $block   Parsed block.
 * @return string
 */
function measured_events_render_disabled_navigation_link( string $content, array $block ): string {
	if ( empty( $block['attrs']['measuredDisabled'] ) ) {
		return $content;
	}

	$content = (string) preg_replace_callback(
		'#<a\b([^>]*)>(.*)</a>#s',
		static function ( array $matches ): string {
			$class = preg_match( '#\bclass="([^"]*)"#', $matches[1], $found ) ? $found[1] : 'wp-block-navigation-item__content';

			return '<span class="' . esc_attr( $class ) . '">' . $matches[2] . '</span>';
		},
		$content,
		1
	);

	$tags = new WP_HTML_Tag_Processor( $content );

	if ( $tags->next_tag( 'li' ) ) {
		$tags->add_class( 'is-disabled' );
		$content = $tags->get_updated_html();
	}

	return $content;
}
add_filter( 'render_block_core/navigation-link', 'measured_events_render_disabled_navigation_link', 10, 2 );
