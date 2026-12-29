/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/ts/site-theme-panel.tsx"
/*!*************************************!*\
  !*** ./src/ts/site-theme-panel.tsx ***!
  \*************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_core_data__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/core-data */ "@wordpress/core-data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_editor__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/editor */ "@wordpress/editor");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_plugins__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @wordpress/plugins */ "@wordpress/plugins");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/**
 * "Site theme" panel in the post editor's document sidebar.
 *
 * Lets a page (or post) override the default site theme, which sets the
 * page background and the colours and fonts of the site header and footer.
 * Saved in the `measured_site_theme` post meta (registered in
 * inc/site-theme.php).
 *
 * The editor canvas gets the same site-theme-{name} class as the front-end
 * <body>, so it previews the page colours.
 */

/**
 * WordPress dependencies
 */








const META_KEY = 'measured_site_theme';
const OPTIONS = [{
  value: '',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Default (Dark)', 'measured-events')
}, {
  value: 'dark',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Dark', 'measured-events')
}, {
  value: 'light',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Light', 'measured-events')
}, {
  value: 'custom',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Custom', 'measured-events')
}];
const THEMES = ['dark', 'light', 'custom'];
const DEFAULT_THEME = 'dark';
/**
 * The editor canvas body: inside the iframe, or the wrapper when the editor
 * is not iframed (e.g. with meta boxes).
 */
function getCanvasBody() {
  const iframe = document.querySelector('iframe[name="editor-canvas"]');
  return iframe?.contentDocument?.body ?? document.querySelector('.editor-styles-wrapper');
}

/**
 * Keep the site-theme class on the editor canvas in step with the setting.
 * The canvas can appear (or be replaced) after the editor loads, so keep
 * checking until it exists and re-apply when it changes.
 *
 * @param theme Theme slug.
 */
function useCanvasThemeClass(theme) {
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    const className = `site-theme-${theme}`;
    const apply = () => {
      const body = getCanvasBody();
      if (!body || body.classList.contains(className)) {
        return;
      }
      THEMES.forEach(name => body.classList.remove(`site-theme-${name}`));
      body.classList.add(className);
    };
    apply();
    const timer = window.setInterval(apply, 500);
    return () => window.clearInterval(timer);
  }, [theme]);
}
function SiteThemePanel() {
  const {
    postType,
    supportsMeta
  } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_2__.useSelect)(select => {
    const type = select(_wordpress_editor__WEBPACK_IMPORTED_MODULE_4__.store).getCurrentPostType();
    const postTypeObject = select(_wordpress_core_data__WEBPACK_IMPORTED_MODULE_1__.store).getPostType(type);
    return {
      postType: type,
      supportsMeta: Boolean(postTypeObject?.supports?.['custom-fields'])
    };
  }, []);
  const [rawMeta, setRawMeta] = (0,_wordpress_core_data__WEBPACK_IMPORTED_MODULE_1__.useEntityProp)('postType', postType, 'meta');
  const meta = rawMeta;
  const setMeta = setRawMeta;
  const saved = meta?.[META_KEY] ?? '';
  useCanvasThemeClass(THEMES.includes(saved) ? saved : DEFAULT_THEME);
  if (!['page', 'post'].includes(postType) || !meta || !supportsMeta) {
    return null;
  }
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_wordpress_editor__WEBPACK_IMPORTED_MODULE_4__.PluginDocumentSettingPanel, {
    name: "measured-site-theme",
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Site theme', 'measured-events'),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_7__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.SelectControl, {
      __next40pxDefaultSize: true,
      __nextHasNoMarginBottom: true,
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Theme', 'measured-events'),
      help: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Page background, and the colours and fonts of the site header and footer.', 'measured-events'),
      value: meta[META_KEY] ?? '',
      options: OPTIONS,
      onChange: value => setMeta({
        ...meta,
        [META_KEY]: value
      })
    })
  });
}
(0,_wordpress_plugins__WEBPACK_IMPORTED_MODULE_6__.registerPlugin)('measured-site-theme', {
  render: SiteThemePanel
});

/***/ },

/***/ "react/jsx-runtime"
/*!**********************************!*\
  !*** external "ReactJSXRuntime" ***!
  \**********************************/
(module) {

module.exports = window["ReactJSXRuntime"];

/***/ },

/***/ "@wordpress/components"
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
(module) {

module.exports = window["wp"]["components"];

/***/ },

/***/ "@wordpress/core-data"
/*!**********************************!*\
  !*** external ["wp","coreData"] ***!
  \**********************************/
(module) {

module.exports = window["wp"]["coreData"];

/***/ },

/***/ "@wordpress/data"
/*!******************************!*\
  !*** external ["wp","data"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["data"];

/***/ },

/***/ "@wordpress/editor"
/*!********************************!*\
  !*** external ["wp","editor"] ***!
  \********************************/
(module) {

module.exports = window["wp"]["editor"];

/***/ },

/***/ "@wordpress/element"
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["element"];

/***/ },

/***/ "@wordpress/hooks"
/*!*******************************!*\
  !*** external ["wp","hooks"] ***!
  \*******************************/
(module) {

module.exports = window["wp"]["hooks"];

/***/ },

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ },

/***/ "@wordpress/plugins"
/*!*********************************!*\
  !*** external ["wp","plugins"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["plugins"];

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = (exports) => (Object.defineProperties(exports, { [Symbol.toStringTag]: { value: 'Module' }, __esModule: { value: true } }));
/******/ 	
/************************************************************************/
let __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other entry modules.
(() => {
let __webpack_exports__ = {};
/*!**************************!*\
  !*** ./src/ts/editor.ts ***!
  \**************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/hooks */ "@wordpress/hooks");
/* harmony import */ var _site_theme_panel__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./site-theme-panel */ "./src/ts/site-theme-panel.tsx");
/**
 * Post editor only (enqueued from inc/enqueue.php).
 *
 * Registers the "Site theme" document panel (./site-theme-panel.tsx).
 *
 * Core text blocks are allowed in the post editor (allowed_block_types_all)
 * so they can be used inside Rich text, but they must not be inserted at the
 * top level. Setting `ancestor` keeps them inside measured/rich-text (and,
 * for paragraphs and lists, inside the Panel's body text).
 */

/**
 * WordPress dependencies
 */

/**
 * Internal dependencies
 */

const RICH_TEXT_BLOCK = 'measured/rich-text';

// Blocks with body text areas made of paragraphs and lists.
const BODY_TEXT_BLOCKS = ['measured/panel'];
const BODY_TEXT_ALLOWED = new Set(['core/paragraph', 'core/list']);

// Blocks with their own `parent` (core/list-item, core/button) already stay
// inside their container, so they are not listed here.
const RICH_TEXT_ONLY = new Set(['core/paragraph', 'core/heading', 'core/list', 'core/quote', 'core/image', 'core/buttons', 'core/separator', 'core/table']);
(0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_0__.addFilter)('blocks.registerBlockType', 'measured-events/rich-text-only', (settings, name) => {
  if (!RICH_TEXT_ONLY.has(name)) {
    return settings;
  }
  return {
    ...settings,
    ancestor: BODY_TEXT_ALLOWED.has(name) ? [RICH_TEXT_BLOCK, ...BODY_TEXT_BLOCKS] : [RICH_TEXT_BLOCK]
  };
});
})();

// This entry needs to be wrapped in an IIFE because it needs to be isolated against other entry modules.
(() => {
/*!******************************!*\
  !*** ./src/scss/editor.scss ***!
  \******************************/
__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin

})();

/******/ })()
;
//# sourceMappingURL=editor.js.map