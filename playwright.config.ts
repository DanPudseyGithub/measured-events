/**
 * Playwright end-to-end tests for the theme's interactive blocks.
 *
 * The tests run against a real WordPress site with the theme active:
 *
 * - CI: a throwaway site from wp-env (see .wp-env.json), at localhost:8888
 *   with the admin / password login wp-env creates.
 * - Locally: any site, e.g. Local. Set WP_BASE_URL, WP_USERNAME and
 *   WP_PASSWORD (an administrator) in the environment or in .env.
 *
 * Each spec creates the pages and media it needs through the REST API and
 * deletes exactly those afterwards, so it never touches the site's own
 * content. The admin login is only used for that; the pages under test are
 * viewed logged out, as a visitor sees them (no admin bar).
 */
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// Local settings (never committed: see .env.example).
if ( fs.existsSync( path.join( __dirname, '.env' ) ) ) {
	process.loadEnvFile( path.join( __dirname, '.env' ) );
}

process.env.WP_BASE_URL ??= 'http://localhost:8888';
process.env.WP_ARTIFACTS_PATH ??= path.join( __dirname, 'artifacts' );
process.env.STORAGE_STATE_PATH ??= path.join(
	process.env.WP_ARTIFACTS_PATH,
	'storage-states/admin.json'
);

export default defineConfig( {
	testDir: './tests/e2e/specs',
	outputDir: path.join( process.env.WP_ARTIFACTS_PATH, 'test-results' ),
	globalSetup: require.resolve( './tests/e2e/global-setup.ts' ),
	forbidOnly: !! process.env.CI,
	retries: process.env.CI ? 2 : 0,
	// Specs share one WordPress site, so run them one at a time.
	workers: 1,
	reporter: process.env.CI ? [ [ 'github' ], [ 'list' ] ] : 'list',
	use: {
		baseURL: process.env.WP_BASE_URL,
		storageState: process.env.STORAGE_STATE_PATH,
		ignoreHTTPSErrors: true,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'desktop',
			use: {
				...devices[ 'Desktop Chrome' ],
				viewport: { width: 1440, height: 900 },
			},
		},
		{
			name: 'mobile',
			use: { ...devices[ 'Pixel 7' ] },
		},
	],
} );
