/**
 * Lighthouse CI: measure pages of the site under test against the budgets in
 * lighthouserc.cjs (3 runs each, Lighthouse's mobile settings).
 *
 * - By default (CI, wp-env): publishes the every-block test pages from
 *   tests/e2e/fixtures/all-blocks.ts, measures them, then deletes them.
 * - With LHCI_URLS (e.g. in .env): measures those paths of the site instead,
 *   such as the real pages on Local; nothing is created.
 *
 * Reports are saved in artifacts/lighthouse. Run with `yarn lighthouse`.
 * Uses WP_BASE_URL, WP_USERNAME and WP_PASSWORD like the browser tests.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { request } from '@playwright/test';
import { RequestUtils } from '@wordpress/e2e-test-utils-playwright';
import { allBlocksPages } from '../e2e/fixtures/all-blocks.ts';

const root = path.join( import.meta.dirname, '../..' );

if ( fs.existsSync( path.join( root, '.env' ) ) ) {
	process.loadEnvFile( path.join( root, '.env' ) );
}

const baseURL = process.env.WP_BASE_URL ?? 'http://localhost:8888';
const givenPaths = ( process.env.LHCI_URLS ?? '' )
	.split( ',' )
	.map( ( p ) => p.trim() )
	.filter( Boolean );

const created = { pages: [] as number[], media: [] as number[] };
let requestUtils: RequestUtils | undefined;
const paths = givenPaths;

if ( ! paths.length ) {
	const context = await request.newContext( { baseURL } );
	requestUtils = new RequestUtils( context, {
		baseURL,
		storageStatePath: path.join(
			root,
			'artifacts/storage-states/lighthouse.json'
		),
	} );
	await requestUtils.setupRest();

	const upload = async ( file: string ): Promise< number > => {
		const item: { id: number } = await requestUtils!.uploadMedia(
			path.join( root, 'tests/e2e/fixtures', file )
		);
		created.media.push( item.id );
		return item.id;
	};
	const image = await upload( 'hero.jpg' );
	const video = await upload( 'video-16x9.webm' );

	for ( const { title, content, meta } of allBlocksPages( image, video ) ) {
		const page: { id: number; link: string } = await requestUtils.rest( {
			method: 'POST',
			path: '/wp/v2/pages',
			data: { title, content, meta, status: 'publish' },
		} );
		created.pages.push( page.id );
		const url = new URL( page.link );
		paths.push( url.pathname + url.search );
	}
}

let status = 1;

try {
	const result = spawnSync(
		'lhci',
		[
			'autorun',
			...paths.map( ( p ) => `--collect.url=${ new URL( p, baseURL ) }` ),
		],
		{ cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
	);
	status = result.status ?? 1;
} finally {
	for ( const id of created.pages ) {
		await requestUtils?.rest( {
			method: 'DELETE',
			path: `/wp/v2/pages/${ id }`,
			params: { force: true },
		} );
	}
	for ( const id of created.media ) {
		await requestUtils?.deleteMedia( id );
	}
}

process.exit( status );
