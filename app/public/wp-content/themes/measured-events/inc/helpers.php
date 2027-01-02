<?php
/**
 * Small template helpers.
 *
 * @package MeasuredEvents
 */

defined( 'ABSPATH' ) || exit;

/**
 * Inline an SVG file, marked as decorative.
 *
 * @param string $file       Absolute path to the SVG.
 * @param string $class_name Optional class for the <svg> element.
 * @return string SVG markup, or an empty string if the file is missing.
 */
function measured_events_inline_svg( string $file, string $class_name = '' ): string {
	if ( ! is_readable( $file ) ) {
		return '';
	}

	$svg   = (string) file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
	$attrs = ' aria-hidden="true" focusable="false"';

	if ( '' !== $class_name ) {
		$attrs .= ' class="' . esc_attr( $class_name ) . '"';
	}

	return (string) preg_replace( '/<svg\b/', '<svg' . $attrs, trim( $svg ), 1 );
}

/**
 * Inline SVG from assets/images (logo, icons).
 *
 * @param string $name       File name without extension.
 * @param string $class_name Optional class for the <svg> element.
 * @return string
 */
function measured_events_svg( string $name, string $class_name = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/images/' . sanitize_file_name( $name ) . '.svg',
		$class_name
	);
}

/**
 * Inline UI icon (compiled from /src/icons to assets/dist/icons).
 * Icons use currentColor, so the colour is set in CSS.
 *
 * @param string $name       Icon name, e.g. "check".
 * @param string $class_name Optional class for the <svg> element.
 * @return string
 */
function measured_events_icon( string $name, string $class_name = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/dist/icons/' . sanitize_file_name( $name ) . '.svg',
		$class_name
	);
}

/**
 * Inline brand graphic (compiled from /src/graphics to assets/dist/graphics).
 * Strokes use currentColor, so the colour is set in CSS.
 *
 * @param string $name       Graphic name, e.g. "festivals".
 * @param string $class_name Optional class for the <svg> element.
 * @return string
 */
function measured_events_graphic( string $name, string $class_name = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/dist/graphics/' . sanitize_file_name( $name ) . '.svg',
		$class_name
	);
}

/**
 * Read the compiled asset manifest (.asset.php) for a global entry.
 *
 * @param string $entry Entry name in assets/dist (e.g. "main").
 * @return array{dependencies: string[], version: string}
 */
function measured_events_asset( string $entry ): array {
	$file = MEASURED_EVENTS_DIR . '/assets/dist/' . $entry . '.asset.php';

	if ( is_readable( $file ) ) {
		$asset = require $file;

		if ( is_array( $asset ) ) {
			return array(
				'dependencies' => $asset['dependencies'] ?? array(),
				'version'      => $asset['version'] ?? MEASURED_EVENTS_VERSION,
			);
		}
	}

	return array(
		'dependencies' => array(),
		'version'      => MEASURED_EVENTS_VERSION,
	);
}

/**
 * Get a validated enum attribute (e.g. variant) for a dynamic block.
 *
 * Falls back to the attribute's default when the stored value is not in the
 * enum declared in block.json.
 *
 * @param array    $attributes Block attributes.
 * @param WP_Block $block      Block instance.
 * @param string   $name       Attribute name.
 * @return string
 */
function measured_events_enum_attribute( array $attributes, WP_Block $block, string $name = 'variant' ): string {
	$schema  = $block->block_type->attributes[ $name ] ?? array();
	$allowed = $schema['enum'] ?? array();
	$default = (string) ( $schema['default'] ?? '' );
	$value   = isset( $attributes[ $name ] ) ? (string) $attributes[ $name ] : $default;

	return in_array( $value, $allowed, true ) ? $value : $default;
}

/**
 * Human-readable block title from its block.json, for placeholders.
 *
 * @param WP_Block $block Block instance.
 * @return string
 */
function measured_events_block_title( WP_Block $block ): string {
	return (string) ( $block->block_type->title ?? $block->name );
}

/**
 * An HTML id that is unique on the page: the base, or base-2, base-3, ...
 * if it has already been used.
 *
 * Kept here rather than as a static in a block's render.php: PHP does not
 * reliably keep a static variable between includes of a template, so two
 * blocks could be given the same id.
 *
 * @param string $base Preferred id (already sanitized).
 * @return string
 */
function measured_events_unique_id( string $base ): string {
	static $used = array();

	$id = $base;
	$n  = 2;

	while ( isset( $used[ $id ] ) ) {
		$id = $base . '-' . $n;
		++$n;
	}

	$used[ $id ] = true;

	return $id;
}

/**
 * CSS object-position for a focal point picked in the editor.
 *
 * @param mixed $focal Focal point attribute: array with x and y from 0 to 1.
 * @return string e.g. "object-position:50% 30%".
 */
function measured_events_focal_position( $focal ): string {
	$focal = (array) $focal;
	$x     = isset( $focal['x'] ) ? (float) $focal['x'] : 0.5;
	$y     = isset( $focal['y'] ) ? (float) $focal['y'] : 0.5;

	return sprintf( 'object-position:%s%% %s%%', round( $x * 100, 2 ), round( $y * 100, 2 ) );
}

/**
 * Responsive image markup for a block, built on wp_get_attachment_image().
 *
 * Images are lazy-loaded and decoded asynchronously unless `priority` is set,
 * which loads them eagerly with fetchpriority="high" (use it only for the
 * image most likely to be the page's largest, such as a hero background).
 *
 * @param int   $id   Attachment ID.
 * @param array $args {
 *     Optional. Settings.
 *
 *     @type string      $class    Class for the <img>.
 *     @type string      $sizes    Sizes attribute. Default '100vw'.
 *     @type string      $size     Image size to start from. Default 'full'.
 *     @type string|null $alt      Alt text. Null (default) uses the Media Library text;
 *                                 '' marks the image as decorative.
 *     @type bool        $hidden   Hide the image from assistive technology. Default false.
 *     @type bool        $priority Load eagerly with high fetch priority. Default false.
 *     @type mixed       $focal    Focal point attribute, applied as object-position.
 *     @type string      $figure   Class for a <figure> wrapper. Default '' (no wrapper).
 * }
 * @return string Image markup, or an empty string when there is no image.
 */
function measured_events_image( int $id, array $args = array() ): string {
	if ( ! $id ) {
		return '';
	}

	$args = wp_parse_args(
		$args,
		array(
			'class'    => '',
			'sizes'    => '100vw',
			'size'     => 'full',
			'alt'      => null,
			'hidden'   => false,
			'priority' => false,
			'focal'    => null,
			'figure'   => '',
		)
	);

	$attr = array(
		'sizes'    => $args['sizes'],
		'loading'  => $args['priority'] ? 'eager' : 'lazy',
		'decoding' => 'async',
	);

	if ( '' !== $args['class'] ) {
		$attr['class'] = $args['class'];
	}

	if ( $args['priority'] ) {
		$attr['fetchpriority'] = 'high';
	}

	if ( null !== $args['alt'] ) {
		$attr['alt'] = (string) $args['alt'];
	}

	if ( $args['hidden'] ) {
		$attr['aria-hidden'] = 'true';
	}

	if ( null !== $args['focal'] ) {
		$attr['style'] = measured_events_focal_position( $args['focal'] );
	}

	$image = wp_get_attachment_image( $id, $args['size'], false, $attr );

	if ( ! $image || '' === $args['figure'] ) {
		return (string) $image;
	}

	return sprintf( '<figure class="%s">%s</figure>', esc_attr( $args['figure'] ), $image );
}
