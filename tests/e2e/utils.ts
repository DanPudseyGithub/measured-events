/**
 * Shared helpers for the specs.
 */
import {
	test as base,
	expect,
	type RequestUtils,
} from '@wordpress/e2e-test-utils-playwright';

export type FixturePage = { id: number; path: string };

/**
 * Publish a page with the given block markup; returns its id and path.
 *
 * @param requestUtils REST helpers (logged in as the administrator).
 * @param title        Page title (also used for the slug).
 * @param content      Block markup.
 * @param extra        Other fields for the page, e.g. { meta: { ... } }.
 */
export async function createFixturePage(
	requestUtils: RequestUtils,
	title: string,
	content: string,
	extra: Record< string, unknown > = {}
): Promise< FixturePage > {
	const page: { id: number; link: string } = await requestUtils.rest( {
		method: 'POST',
		path: '/wp/v2/pages',
		data: { ...extra, title, content, status: 'publish' },
	} );

	// Path and query, so plain permalinks (?page_id=1) work too.
	const url = new URL( page.link );

	return { id: page.id, path: url.pathname + url.search };
}

/**
 * Permanently delete a page made by createFixturePage().
 *
 * @param requestUtils REST helpers (logged in as the administrator).
 * @param page         The page.
 */
export async function deleteFixturePage(
	requestUtils: RequestUtils,
	page: FixturePage | undefined
): Promise< void > {
	if ( page ) {
		await requestUtils.rest( {
			method: 'DELETE',
			path: `/wp/v2/pages/${ page.id }`,
			params: { force: true },
		} );
	}
}

/**
 * The tests: as @wordpress/e2e-test-utils-playwright, but every page is
 * viewed logged out, as a visitor sees it (no admin bar). REST calls from
 * requestUtils still use the admin login.
 */
export const test = base.extend( {
	storageState: { cookies: [], origins: [] },
} );

export { expect };
