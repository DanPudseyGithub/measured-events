/**
 * Page settings, for the post editor and for pages edited in the Site Editor
 * (enqueued from inc/enqueue.php).
 *
 * Registers the "Site theme" document panel (./site-theme-panel.tsx) and the
 * page name and slug notes around the title (./title-meta.tsx). Both show
 * only for pages and posts, so templates in the Site Editor are unaffected.
 */

/**
 * Internal dependencies
 */
import './site-theme-panel';
import './title-meta';
