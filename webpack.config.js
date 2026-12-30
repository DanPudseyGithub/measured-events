/**
 * Webpack config for the Measured events theme.
 *
 * Extends @wordpress/scripts so blocks get block.json / render.php copying and
 * `.asset.php` dependency files for free. Everything compiles INTO the
 * deployable theme folder; nothing in the theme folder is source.
 *
 * Two builds:
 *  1. Blocks: src/blocks/* → <theme>/build/blocks/* (entries discovered from block.json)
 *  2. Global: src/scss + src/ts → <theme>/assets/dist/
 */
const path = require( 'path' );
const CopyWebpackPlugin = require( 'copy-webpack-plugin' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const THEME_DIR = path.resolve(
	__dirname,
	'app/public/wp-content/themes/measured-events'
);

// Plugins from the default config that only make sense for blocks.
const BLOCK_ONLY_PLUGINS = [
	'CopyPlugin',
	'PhpFilePathsPlugin',
	'RtlCssPlugin',
	'BlocksManifestPlugin',
];

const blocksConfig = {
	...defaultConfig,
	output: {
		...defaultConfig.output,
		path: path.join( THEME_DIR, 'build/blocks' ),
		clean: true,
	},
};

const globalConfig = {
	...defaultConfig,
	entry: {
		// Front end: global styles (tokens, base, header, footer) + header menu script.
		main: [ './src/ts/main.ts', './src/scss/main.scss' ],
		// Block editor (post editor): inserter restrictions + editor-only styles.
		editor: [ './src/ts/editor.ts', './src/scss/editor.scss' ],
		// Page settings (Site theme panel, page name and slug notes): post
		// editor and Site Editor.
		'page-settings': './src/ts/page-settings.ts',
	},
	output: {
		...defaultConfig.output,
		path: path.join( THEME_DIR, 'assets/dist' ),
		clean: true,
	},
	plugins: [
		...defaultConfig.plugins.filter(
			( plugin ) =>
				plugin &&
				! BLOCK_ONLY_PLUGINS.includes( plugin.constructor.name )
		),
		// SVGs copied into the theme for PHP to inline.
		new CopyWebpackPlugin( {
			patterns: [
				// Brand graphics → assets/dist/graphics/, inlined by measured_events_graphic().
				{
					from: 'src/graphics/*.svg',
					to: 'graphics/[name][ext]',
				},
				// UI icons → assets/dist/icons/, inlined by measured_events_icon().
				{
					from: 'src/icons/*.svg',
					to: 'icons/[name][ext]',
				},
			],
		} ),
	],
	// Only the blocks build runs the dev server.
	devServer: undefined,
};

module.exports = [ blocksConfig, globalConfig ];
