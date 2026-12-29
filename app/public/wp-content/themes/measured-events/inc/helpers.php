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
 * @param string $file  Absolute path to the SVG.
 * @param string $class Optional class for the <svg> element.
 * @return string SVG markup, or an empty string if the file is missing.
 */
function measured_events_inline_svg( string $file, string $class = '' ): string {
	if ( ! is_readable( $file ) ) {
		return '';
	}

	$svg   = (string) file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme file.
	$attrs = ' aria-hidden="true" focusable="false"';

	if ( '' !== $class ) {
		$attrs .= ' class="' . esc_attr( $class ) . '"';
	}

	return (string) preg_replace( '/<svg\b/', '<svg' . $attrs, trim( $svg ), 1 );
}

/**
 * Inline SVG from assets/images (logo, icons).
 *
 * @param string $name  File name without extension.
 * @param string $class Optional class for the <svg> element.
 * @return string
 */
function measured_events_svg( string $name, string $class = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/images/' . sanitize_file_name( $name ) . '.svg',
		$class
	);
}

/**
 * Inline UI icon (compiled from /src/icons to assets/dist/icons).
 * Icons use currentColor, so the colour is set in CSS.
 *
 * @param string $name  Icon name, e.g. "check".
 * @param string $class Optional class for the <svg> element.
 * @return string
 */
function measured_events_icon( string $name, string $class = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/dist/icons/' . sanitize_file_name( $name ) . '.svg',
		$class
	);
}

/**
 * Inline brand graphic (compiled from /src/graphics to assets/dist/graphics).
 * Strokes use currentColor, so the colour is set in CSS.
 *
 * @param string $name  Graphic name, e.g. "festivals".
 * @param string $class Optional class for the <svg> element.
 * @return string
 */
function measured_events_graphic( string $name, string $class = '' ): string {
	return measured_events_inline_svg(
		MEASURED_EVENTS_DIR . '/assets/dist/graphics/' . sanitize_file_name( $name ) . '.svg',
		$class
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
