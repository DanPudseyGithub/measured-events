/**
 * Log in once as the administrator and save the cookies and REST nonce, so
 * specs can create their fixture pages through the REST API.
 *
 * Unlike the @wordpress/scripts default, this does not reset the site (delete
 * all posts, pages and media): it may be pointed at a real development site.
 */
import { request, type FullConfig } from '@playwright/test';
import { RequestUtils } from '@wordpress/e2e-test-utils-playwright';

export default async function globalSetup(
	config: FullConfig
): Promise< void > {
	const { baseURL } = config.projects[ 0 ].use;
	const requestContext = await request.newContext( {
		baseURL,
		ignoreHTTPSErrors: true,
	} );

	const requestUtils = new RequestUtils( requestContext, {
		storageStatePath: process.env.STORAGE_STATE_PATH,
		baseURL,
	} );

	await requestUtils.setupRest();
	await requestContext.dispose();
}
