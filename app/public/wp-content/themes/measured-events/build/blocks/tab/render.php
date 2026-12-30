<?php
/**
 * Render: Tab (measured/tab).
 *
 * Only the content: the Tabs block (measured/tabs) wraps each tab in its
 * tab panel and builds the tab list from the labels.
 *
 * @package MeasuredEvents
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Tab content (inner blocks).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="measured-tab__content"><?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks. ?></div>
