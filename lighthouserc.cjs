/**
 * Lighthouse CI budgets (run with `yarn lighthouse`: tests/lighthouse/run.ts
 * chooses the pages). Lighthouse's default mobile settings: a mid-range
 * phone on a slow 4G connection, the median of 3 runs.
 *
 * Errors fail the build: accessibility, best practices, SEO, layout shift,
 * blocking time and the weight of what a page downloads. Speed scores (the
 * performance category and LCP) only warn: they swing with the machine
 * running the test, which makes them noisy in CI.
 */
module.exports = {
	ci: {
		collect: {
			numberOfRuns: 3,
		},
		assert: {
			assertions: {
				'categories:accessibility': [ 'error', { minScore: 0.95 } ],
				'categories:best-practices': [ 'error', { minScore: 0.95 } ],
				'categories:seo': [ 'error', { minScore: 0.9 } ],
				'categories:performance': [ 'warn', { minScore: 0.85 } ],

				'cumulative-layout-shift': [
					'error',
					{ maxNumericValue: 0.1 },
				],
				'total-blocking-time': [ 'error', { maxNumericValue: 300 } ],
				'largest-contentful-paint': [
					'warn',
					{ maxNumericValue: 4000 },
				],

				// What a page downloads before it finishes loading (bytes,
				// as transferred).
				'resource-summary:total:size': [
					'error',
					{ maxNumericValue: 3_000_000 },
				],
				'resource-summary:script:size': [
					'error',
					{ maxNumericValue: 250_000 },
				],
				'resource-summary:stylesheet:size': [
					'error',
					{ maxNumericValue: 60_000 },
				],
				'resource-summary:font:size': [
					'error',
					{ maxNumericValue: 150_000 },
				],
				'resource-summary:image:size': [
					'warn',
					{ maxNumericValue: 1_500_000 },
				],
			},
		},
		upload: {
			target: 'filesystem',
			outputDir: 'artifacts/lighthouse',
		},
	},
};
