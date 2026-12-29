/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/blocks/blockquote/edit.tsx"
/*!****************************************!*\
  !*** ./src/blocks/blockquote/edit.tsx ***!
  \****************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ Edit)
/* harmony export */ });
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _shared__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../shared */ "./src/blocks/shared/index.ts");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/**
 * WordPress dependencies
 */



/**
 * Internal dependencies
 */


const VARIANT_OPTIONS = [{
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Default', 'measured-events'),
  value: 'default'
}, {
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Weddings', 'measured-events'),
  value: 'weddings'
}, {
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Simple', 'measured-events'),
  value: 'simple'
}];
function Edit({
  attributes,
  setAttributes
}) {
  const {
    variant,
    spacingAbove,
    spacingBelow
  } = attributes;
  const blockProps = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useBlockProps)({
    className: ['measured-blockquote', `measured-blockquote--${variant}`, `has-spacing-above-${spacingAbove}`, `has-spacing-below-${spacingBelow}`].join(' ')
  });
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shared__WEBPACK_IMPORTED_MODULE_2__.SettingsPanel, {
      settings: [(0,_shared__WEBPACK_IMPORTED_MODULE_2__.selectSetting)({
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Variant', 'measured-events'),
        value: variant,
        options: VARIANT_OPTIONS,
        onChange: value => setAttributes({
          variant: value
        })
      }), (0,_shared__WEBPACK_IMPORTED_MODULE_2__.selectSetting)({
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Spacing above', 'measured-events'),
        value: spacingAbove,
        options: _shared__WEBPACK_IMPORTED_MODULE_2__.SPACING_OPTIONS,
        onChange: value => setAttributes({
          spacingAbove: value
        })
      }), (0,_shared__WEBPACK_IMPORTED_MODULE_2__.selectSetting)({
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Spacing below', 'measured-events'),
        value: spacingBelow,
        options: _shared__WEBPACK_IMPORTED_MODULE_2__.SPACING_OPTIONS,
        onChange: value => setAttributes({
          spacingBelow: value
        })
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("figure", {
      ...blockProps,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_shared__WEBPACK_IMPORTED_MODULE_2__.BlockPlaceholder, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Blockquote', 'measured-events'),
        details: [(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.sprintf)(/* translators: %s: variant name. */
        (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Variant: %s', 'measured-events'), (0,_shared__WEBPACK_IMPORTED_MODULE_2__.optionLabel)(VARIANT_OPTIONS, variant)), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.sprintf)(/* translators: %s: spacing size. */
        (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Spacing above: %s', 'measured-events'), (0,_shared__WEBPACK_IMPORTED_MODULE_2__.optionLabel)(_shared__WEBPACK_IMPORTED_MODULE_2__.SPACING_OPTIONS, spacingAbove)), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.sprintf)(/* translators: %s: spacing size. */
        (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_1__.__)('Spacing below: %s', 'measured-events'), (0,_shared__WEBPACK_IMPORTED_MODULE_2__.optionLabel)(_shared__WEBPACK_IMPORTED_MODULE_2__.SPACING_OPTIONS, spacingBelow))]
      })
    })]
  });
}

/***/ },

/***/ "./src/blocks/blockquote/index.tsx"
/*!*****************************************!*\
  !*** ./src/blocks/blockquote/index.tsx ***!
  \*****************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _edit__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./edit */ "./src/blocks/blockquote/edit.tsx");
/* harmony import */ var _block_json__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./block.json */ "./src/blocks/blockquote/block.json");
/* harmony import */ var _style_scss__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./style.scss */ "./src/blocks/blockquote/style.scss");
/* harmony import */ var _editor_scss__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./editor.scss */ "./src/blocks/blockquote/editor.scss");
/**
 * WordPress dependencies
 */


/**
 * Internal dependencies
 */





// Dynamic block: markup comes from render.php, so nothing is saved.
(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__.registerBlockType)(_block_json__WEBPACK_IMPORTED_MODULE_2__.name, {
  edit: _edit__WEBPACK_IMPORTED_MODULE_1__["default"],
  save: () => null
});

/***/ },

/***/ "./src/blocks/shared/block-placeholder.tsx"
/*!*************************************************!*\
  !*** ./src/blocks/shared/block-placeholder.tsx ***!
  \*************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BlockPlaceholder: () => (/* binding */ BlockPlaceholder)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");

/**
 * Editor preview matching the placeholder markup in each block's render.php.
 * Remove once the block is designed.
 *
 * @param props         Component props.
 * @param props.title   Block title.
 * @param props.details Lines of detail (variant, spacing…).
 */
function BlockPlaceholder({
  title,
  details = []
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", {
    className: "measured-placeholder",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", {
      className: "measured-placeholder__label",
      children: title
    }), details.map(detail => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", {
      className: "measured-placeholder__meta",
      children: detail
    }, detail))]
  });
}

/***/ },

/***/ "./src/blocks/shared/index.ts"
/*!************************************!*\
  !*** ./src/blocks/shared/index.ts ***!
  \************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BlockPlaceholder: () => (/* reexport safe */ _block_placeholder__WEBPACK_IMPORTED_MODULE_1__.BlockPlaceholder),
/* harmony export */   MediaButtons: () => (/* reexport safe */ _media_buttons__WEBPACK_IMPORTED_MODULE_3__.MediaButtons),
/* harmony export */   RequiredFieldsBadge: () => (/* reexport safe */ _required_fields__WEBPACK_IMPORTED_MODULE_4__.RequiredFieldsBadge),
/* harmony export */   RequiredFieldsNotice: () => (/* reexport safe */ _required_fields__WEBPACK_IMPORTED_MODULE_4__.RequiredFieldsNotice),
/* harmony export */   SPACING_OPTIONS: () => (/* reexport safe */ _options__WEBPACK_IMPORTED_MODULE_2__.SPACING_OPTIONS),
/* harmony export */   SettingsPanel: () => (/* reexport safe */ _variant_control__WEBPACK_IMPORTED_MODULE_0__.SettingsPanel),
/* harmony export */   blocksHaveText: () => (/* reexport safe */ _required_fields__WEBPACK_IMPORTED_MODULE_4__.blocksHaveText),
/* harmony export */   optionLabel: () => (/* reexport safe */ _options__WEBPACK_IMPORTED_MODULE_2__.optionLabel),
/* harmony export */   plainText: () => (/* reexport safe */ _required_fields__WEBPACK_IMPORTED_MODULE_4__.plainText),
/* harmony export */   selectSetting: () => (/* reexport safe */ _variant_control__WEBPACK_IMPORTED_MODULE_0__.selectSetting),
/* harmony export */   useRequiredFields: () => (/* reexport safe */ _required_fields__WEBPACK_IMPORTED_MODULE_4__.useRequiredFields)
/* harmony export */ });
/* harmony import */ var _variant_control__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./variant-control */ "./src/blocks/shared/variant-control.tsx");
/* harmony import */ var _block_placeholder__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./block-placeholder */ "./src/blocks/shared/block-placeholder.tsx");
/* harmony import */ var _options__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./options */ "./src/blocks/shared/options.ts");
/* harmony import */ var _media_buttons__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./media-buttons */ "./src/blocks/shared/media-buttons.tsx");
/* harmony import */ var _required_fields__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./required-fields */ "./src/blocks/shared/required-fields.tsx");






/***/ },

/***/ "./src/blocks/shared/media-buttons.tsx"
/*!*********************************************!*\
  !*** ./src/blocks/shared/media-buttons.tsx ***!
  \*********************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MediaButtons: () => (/* binding */ MediaButtons)
/* harmony export */ });
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/**
 * WordPress dependencies
 */



/**
 * Choose / Replace / Remove buttons for one media attribute (block sidebar).
 *
 * @param props              Component props.
 * @param props.id           Attachment ID.
 * @param props.url          Attachment URL.
 * @param props.types        Allowed media types.
 * @param props.chooseLabel  Button label with no media.
 * @param props.replaceLabel Button label with media.
 * @param props.removeLabel  Remove button label.
 * @param props.onSelect     Called with the chosen media.
 * @param props.onRemove     Called when the media is removed.
 */
function MediaButtons({
  id,
  url,
  types,
  chooseLabel,
  replaceLabel,
  removeLabel,
  onSelect,
  onRemove
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.MediaUploadCheck, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.MediaUpload, {
        onSelect: onSelect,
        allowedTypes: types,
        value: id,
        render: ({
          open
        }) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          __next40pxDefaultSize: true,
          variant: "secondary",
          onClick: open,
          children: url ? replaceLabel : chooseLabel
        })
      })
    }), url && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
      __next40pxDefaultSize: true,
      variant: "tertiary",
      isDestructive: true,
      onClick: onRemove,
      children: removeLabel
    })]
  });
}

/***/ },

/***/ "./src/blocks/shared/options.ts"
/*!**************************************!*\
  !*** ./src/blocks/shared/options.ts ***!
  \**************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SPACING_OPTIONS: () => (/* binding */ SPACING_OPTIONS),
/* harmony export */   optionLabel: () => (/* binding */ optionLabel)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/**
 * WordPress dependencies
 */


/**
 * Internal dependencies
 */

const SPACING_OPTIONS = [{
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Small', 'measured-events'),
  value: 'small'
}, {
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Medium', 'measured-events'),
  value: 'medium'
}, {
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Large', 'measured-events'),
  value: 'large'
}];

/**
 * Label for an option value, falling back to the value itself.
 *
 * @param options Options.
 * @param value   Selected value.
 */
function optionLabel(options, value) {
  return options.find(option => option.value === value)?.label ?? value;
}

/***/ },

/***/ "./src/blocks/shared/required-fields.tsx"
/*!***********************************************!*\
  !*** ./src/blocks/shared/required-fields.tsx ***!
  \***********************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RequiredFieldsBadge: () => (/* binding */ RequiredFieldsBadge),
/* harmony export */   RequiredFieldsNotice: () => (/* binding */ RequiredFieldsNotice),
/* harmony export */   blocksHaveText: () => (/* binding */ blocksHaveText),
/* harmony export */   plainText: () => (/* binding */ plainText),
/* harmony export */   useRequiredFields: () => (/* binding */ useRequiredFields)
/* harmony export */ });
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_editor__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/editor */ "@wordpress/editor");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/**
 * Required fields for a block.
 *
 * While any required field is empty the block shows what is missing (in the
 * sidebar and on the canvas) and the post cannot be saved or published:
 * the hook holds an editor saving lock until everything is filled in.
 */

/**
 * WordPress dependencies
 */






/**
 * Hold a saving lock while `missing` is not empty.
 *
 * @param clientId Block client ID (names the lock).
 * @param missing  Labels of the empty required fields.
 */

function useRequiredFields(clientId, missing) {
  const {
    lockPostSaving,
    unlockPostSaving
  } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_1__.useDispatch)(_wordpress_editor__WEBPACK_IMPORTED_MODULE_2__.store);
  const lockName = `measured-required-${clientId}`;
  const isMissing = missing.length > 0;
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    if (isMissing) {
      lockPostSaving(lockName);
    } else {
      unlockPostSaving(lockName);
    }
    return () => {
      unlockPostSaving(lockName);
    };
  }, [isMissing, lockName, lockPostSaving, unlockPostSaving]);
}
/**
 * Sidebar notice listing the empty required fields.
 *
 * @param props         Component props.
 * @param props.missing Labels of the empty required fields.
 */
function RequiredFieldsNotice({
  missing
}) {
  if (!missing.length) {
    return null;
  }
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.Notice, {
    status: "warning",
    isDismissible: false,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
      children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Fill in the required fields to save this page:', 'measured-events')
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("ul", {
      style: {
        listStyle: 'disc',
        paddingInlineStart: '1.25em'
      },
      children: missing.map(label => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("li", {
        children: label
      }, label))
    })]
  });
}

/**
 * Short canvas badge, e.g. "3 required fields missing".
 *
 * @param props         Component props.
 * @param props.missing Labels of the empty required fields.
 */
function RequiredFieldsBadge({
  missing
}) {
  if (!missing.length) {
    return null;
  }
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
    className: "measured-required-badge",
    children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(/* translators: %d: number of empty required fields. */
    (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Required fields missing: %d', 'measured-events'), missing.length)
  });
}

/**
 * Plain text of a RichText value (string or RichTextData).
 *
 * @param value RichText value.
 */
function plainText(value) {
  return String(value ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}
/**
 * Whether any of these blocks (or their inner blocks) contains text.
 *
 * @param blocks Blocks to check.
 */
function blocksHaveText(blocks) {
  return blocks.some(block => plainText(block.attributes.content) !== '' || blocksHaveText(block.innerBlocks));
}

/***/ },

/***/ "./src/blocks/shared/variant-control.tsx"
/*!***********************************************!*\
  !*** ./src/blocks/shared/variant-control.tsx ***!
  \***********************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SettingsPanel: () => (/* binding */ SettingsPanel),
/* harmony export */   selectSetting: () => (/* binding */ selectSetting)
/* harmony export */ });
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/**
 * WordPress dependencies
 */




/**
 * Block sidebar panel with one SelectControl per setting (e.g. variant,
 * spacing above/below).
 *
 * @param props          Component props.
 * @param props.title    Panel title.
 * @param props.settings Select controls to render.
 */
function SettingsPanel({
  title,
  settings
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.InspectorControls, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
      title: title ?? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Settings', 'measured-events'),
      children: settings.map(setting => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.SelectControl, {
        __next40pxDefaultSize: true,
        label: setting.label,
        help: setting.help,
        value: setting.value,
        options: setting.options,
        onChange: value => setting.onChange(value)
      }, setting.label))
    })
  });
}

/**
 * Typed helper so each block keeps its own string union.
 *
 * @param setting Select setting.
 */
function selectSetting(setting) {
  return setting;
}

/***/ },

/***/ "./src/blocks/blockquote/editor.scss"
/*!*******************************************!*\
  !*** ./src/blocks/blockquote/editor.scss ***!
  \*******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "./src/blocks/blockquote/style.scss"
/*!******************************************!*\
  !*** ./src/blocks/blockquote/style.scss ***!
  \******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "react/jsx-runtime"
/*!**********************************!*\
  !*** external "ReactJSXRuntime" ***!
  \**********************************/
(module) {

module.exports = window["ReactJSXRuntime"];

/***/ },

/***/ "@wordpress/block-editor"
/*!*************************************!*\
  !*** external ["wp","blockEditor"] ***!
  \*************************************/
(module) {

module.exports = window["wp"]["blockEditor"];

/***/ },

/***/ "@wordpress/blocks"
/*!********************************!*\
  !*** external ["wp","blocks"] ***!
  \********************************/
(module) {

module.exports = window["wp"]["blocks"];

/***/ },

/***/ "@wordpress/components"
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
(module) {

module.exports = window["wp"]["components"];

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

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ },

/***/ "./src/blocks/blockquote/block.json"
/*!******************************************!*\
  !*** ./src/blocks/blockquote/block.json ***!
  \******************************************/
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"$schema":"https://schemas.wp.org/trunk/block.json","apiVersion":3,"name":"measured/blockquote","version":"0.1.0","title":"Blockquote","category":"measured","icon":"format-quote","description":"Pull quote with spacing controls. Scaffold only.","keywords":["measured"],"textdomain":"measured-events","attributes":{"variant":{"type":"string","enum":["default","weddings","simple"],"default":"default"},"spacingAbove":{"type":"string","enum":["small","medium","large"],"default":"medium"},"spacingBelow":{"type":"string","enum":["small","medium","large"],"default":"medium"}},"supports":{"html":false,"anchor":true,"align":false},"variations":[{"name":"default","title":"Blockquote","description":"Blockquote, default variant.","attributes":{"variant":"default"},"isActive":["variant"],"scope":["inserter","transform"],"isDefault":true},{"name":"weddings","title":"Blockquote: Weddings","description":"Blockquote, weddings variant.","attributes":{"variant":"weddings"},"isActive":["variant"],"scope":["inserter","transform"]},{"name":"simple","title":"Blockquote: Simple","description":"Blockquote, simple variant.","attributes":{"variant":"simple"},"isActive":["variant"],"scope":["inserter","transform"]}],"editorScript":"file:./index.js","editorStyle":"file:./index.css","style":"file:./style-index.css","render":"file:./render.php"}');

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
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn) => {
/******/ 			if(chunkIds) {
/******/ 				deferred.push([chunkIds, fn]);
/******/ 				return;
/******/ 			}
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				let [chunkIds, fn] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if (__webpack_require__.O.j(chunkIds[j])) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	// define getter/value functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	__webpack_require__.o = (obj, prop) => (Object.hasOwn(obj, prop));
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = (exports) => (Object.defineProperties(exports, { [Symbol.toStringTag]: { value: 'Module' }, __esModule: { value: true } }));
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"blockquote/index": 0,
/******/ 			"blockquote/style-index": 0
/******/ 		};
/******/ 		
/******/ 		// no chunk on demand loading
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			let [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				Object.assign(__webpack_require__.m, moreModules);
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(chunkId of chunkIds) {
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = globalThis["webpackChunkmeasured_events"];
/******/ 		if(!Array.isArray(chunkLoadingGlobal)) chunkLoadingGlobal = globalThis["webpackChunkmeasured_events"] = [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(0, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(0, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 	let __webpack_exports__ = __webpack_require__.O(undefined, ["blockquote/style-index"], () => (__webpack_require__("./src/blocks/blockquote/index.tsx")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
//# sourceMappingURL=index.js.map