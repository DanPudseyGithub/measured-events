/**
 * Settings for both the post editor and the Site Editor (enqueued from
 * inc/enqueue.php).
 *
 * - The "Site theme" document panel (./site-theme-panel.tsx) and the page
 *   name and slug notes around the title (./title-meta.tsx). Both show only
 *   for pages and posts, so templates in the Site Editor are unaffected.
 * - The "Disable link" setting on Navigation links (./navigation-link.tsx).
 * - Header and footer styles when those parts are edited on their own in
 *   the Site Editor (./template-part-canvas.tsx).
 */

/**
 * Internal dependencies
 */
import './site-theme-panel';
import './title-meta';
import './navigation-link';
import './template-part-canvas';
