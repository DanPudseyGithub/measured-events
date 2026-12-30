/**
 * "Site theme" panel in the post editor's document sidebar.
 *
 * Lets a page (or post) override the default site theme, which sets the
 * page background and the colours and fonts of the site header and footer.
 * Saved in the `measured_site_theme` post meta (registered in
 * inc/site-theme.php).
 *
 * The same panel holds the page background: the colour of the <html>
 * element, Dark by default, Light or Weddings. Saved in the
 * `measured_html_background` post meta.
 *
 * Loaded in the post editor and, for pages, in the Site Editor
 * (./page-settings.ts).
 *
 * The editor canvas gets the same site-theme-{name} class as the front-end
 * <body>, so it previews the page colours.
 */

/**
 * WordPress dependencies
 */
import { SelectControl } from '@wordpress/components';
import { store as coreStore, useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import {
	PluginDocumentSettingPanel,
	store as editorStore,
} from '@wordpress/editor';
import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';

const META_KEY = 'measured_site_theme';
const BACKGROUND_META_KEY = 'measured_html_background';

const OPTIONS = [
	{ value: '', label: __( 'Default (Dark)', 'measured-events' ) },
	{ value: 'dark', label: __( 'Dark', 'measured-events' ) },
	{ value: 'light', label: __( 'Light', 'measured-events' ) },
	// Stored as "custom" (the Figma mode name), labelled Weddings.
	{ value: 'custom', label: __( 'Weddings', 'measured-events' ) },
];

const BACKGROUND_OPTIONS = [
	{ value: '', label: __( 'Default (Dark)', 'measured-events' ) },
	{ value: 'light', label: __( 'Light', 'measured-events' ) },
	{ value: 'weddings', label: __( 'Weddings', 'measured-events' ) },
];

const BACKGROUNDS = [ 'light', 'weddings' ];

const THEMES = [ 'dark', 'light', 'custom' ];
const DEFAULT_THEME = 'dark';

type Meta = Record< string, unknown > & {
	[ META_KEY ]?: string;
	[ BACKGROUND_META_KEY ]?: string;
};

/**
 * The editor canvas body: inside the iframe, or the wrapper when the editor
 * is not iframed (e.g. with meta boxes).
 */
function getCanvasBody(): HTMLElement | null {
	const iframe = document.querySelector< HTMLIFrameElement >(
		'iframe[name="editor-canvas"]'
	);

	return (
		iframe?.contentDocument?.body ??
		document.querySelector< HTMLElement >( '.editor-styles-wrapper' )
	);
}

/**
 * Keep the site-theme class on the editor canvas in step with the setting.
 * The canvas can appear (or be replaced) after the editor loads, so keep
 * checking until it exists and re-apply when it changes.
 *
 * @param theme Theme slug.
 */
function useCanvasThemeClass( theme: string ): void {
	useEffect( () => {
		const className = `site-theme-${ theme }`;

		const apply = () => {
			const body = getCanvasBody();

			if ( ! body || body.classList.contains( className ) ) {
				return;
			}

			THEMES.forEach( ( name ) =>
				body.classList.remove( `site-theme-${ name }` )
			);
			body.classList.add( className );
		};

		apply();
		const timer = window.setInterval( apply, 500 );

		return () => window.clearInterval( timer );
	}, [ theme ] );
}

/**
 * Preview the page background on the editor canvas: the iframe's <html>
 * gets the same html-background-{name} class as the front end. Only when the
 * editor is iframed (otherwise <html> is the admin page itself).
 *
 * @param background Background slug, or '' for the default.
 */
function useCanvasBackgroundClass( background: string ): void {
	useEffect( () => {
		const apply = () => {
			const html = document.querySelector< HTMLIFrameElement >(
				'iframe[name="editor-canvas"]'
			)?.contentDocument?.documentElement;

			if ( ! html ) {
				return;
			}

			BACKGROUNDS.forEach( ( name ) =>
				html.classList.toggle(
					`html-background-${ name }`,
					background === name
				)
			);
		};

		apply();
		const timer = window.setInterval( apply, 500 );

		return () => window.clearInterval( timer );
	}, [ background ] );
}

function SiteThemePanel(): JSX.Element | null {
	const { postType, postId, supportsMeta } = useSelect( ( select ) => {
		const type = select( editorStore ).getCurrentPostType() as string;
		const postTypeObject = select( coreStore ).getPostType( type ) as
			{ supports?: Record< string, unknown > } | undefined;

		return {
			postType: type,
			postId: select( editorStore ).getCurrentPostId() as number,
			supportsMeta: Boolean(
				postTypeObject?.supports?.[ 'custom-fields' ]
			),
		};
	}, [] );

	// The id is passed explicitly: in the Site Editor, plugins render outside
	// the page's entity context.
	const [ rawMeta, setRawMeta ] = useEntityProp(
		'postType',
		postType,
		'meta',
		postId
	);
	const meta = rawMeta as Meta | undefined;
	const setMeta = setRawMeta as ( value: Meta ) => void;
	const saved = meta?.[ META_KEY ] ?? '';

	useCanvasThemeClass( THEMES.includes( saved ) ? saved : DEFAULT_THEME );
	useCanvasBackgroundClass( meta?.[ BACKGROUND_META_KEY ] ?? '' );

	if (
		! [ 'page', 'post' ].includes( postType ) ||
		! meta ||
		! supportsMeta
	) {
		return null;
	}

	return (
		<PluginDocumentSettingPanel
			name="measured-site-theme"
			title={ __( 'Site theme', 'measured-events' ) }
		>
			<SelectControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={ __( 'Theme', 'measured-events' ) }
				help={ __(
					'Page background, and the colours and fonts of the site header and footer.',
					'measured-events'
				) }
				value={ meta[ META_KEY ] ?? '' }
				options={ OPTIONS }
				onChange={ ( value: string ) =>
					setMeta( { ...meta, [ META_KEY ]: value } )
				}
			/>
			<div style={ { marginTop: 16 } }>
				<SelectControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Page background', 'measured-events' ) }
					help={ __(
						'The colour behind the page, seen when the page is shorter than the window or when scrolling past its ends.',
						'measured-events'
					) }
					value={ meta[ BACKGROUND_META_KEY ] ?? '' }
					options={ BACKGROUND_OPTIONS }
					onChange={ ( value: string ) =>
						setMeta( { ...meta, [ BACKGROUND_META_KEY ]: value } )
					}
				/>
			</div>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'measured-site-theme', { render: SiteThemePanel } );
