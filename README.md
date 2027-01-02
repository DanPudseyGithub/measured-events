# measured-events

The WordPress site for Measured, a UK event bar and event production company. It runs on a custom block theme, **Measured events**.

## Requirements

- **WordPress 6.6 or later.** It's built and tested on 7.2. 6.6 is the oldest version with what the build needs (React's JSX runtime and theme.json version 3).
- **PHP 8.3 or later on the server.** The theme itself runs on 8.0+, but Contact Form 7 needs 8.3.
- **Node 20** (see `.nvmrc`) and **Yarn 1**, for building the theme.
- **PHP and Composer on your path**, only for `yarn lint:php`. Local's "Open site shell" provides both, or install PHP with Homebrew (`brew install php composer`).

Locally the site runs in Local (by WP Engine). WordPress itself lives in `app/public`; only `wp-content` is in git, without plugins or uploads.

## Getting started

```
yarn install
composer install
yarn build
```

The compiled CSS and JavaScript aren't committed, so the theme won't work on a fresh clone until you've run `yarn build` (or `yarn start`).

## Project layout

The deployable theme is `app/public/wp-content/themes/measured-events/`. Its PHP, templates and theme.json are edited in place. Its CSS and JavaScript are compiled from `src/` into two folders, which git ignores:

- `build/blocks/`
- `assets/dist/`

```
src/blocks/          custom blocks: block.json, edit.tsx, render.php, style.scss, view.ts
src/blocks/shared/   editor code shared by blocks (variant control, media buttons, focal point)
src/scss/            global styles: tokens, mixins, base, header, footer, contact form
src/ts/              global scripts: header menu, contact form, editor settings
src/ts/lib/          shared helpers (see "Shared code" below)
src/graphics/        brand graphics (inlined by measured_events_graphic())
src/icons/           UI icons (inlined by measured_events_icon())
tests/e2e/specs/     Playwright browser tests (see "Tests" below)
tests/php/           PHPUnit unit tests for the theme's PHP functions
```

## Commands

| Command             | What it does |
| ------------------- | ------------ |
| `yarn start`        | Watch and rebuild into the theme folder (dev build with source maps). Restart it after changing `webpack.config.js`. |
| `yarn build`        | Production build: minified, no source maps. |
| `yarn package`      | Production build, then the installable theme zip in `dist/measured-events.zip`. |
| `yarn lint`         | All linters: ESLint, Stylelint and PHP_CodeSniffer (WordPress coding standards). |
| `yarn lint:js`      | ESLint (WordPress config). |
| `yarn lint:style`   | Stylelint (WordPress config). |
| `yarn lint:php`     | PHP_CodeSniffer: WordPress coding standards and PHP 8.0+ / WordPress 6.6+ compatibility (`phpcs.xml.dist`). |
| `yarn lint:php:fix` | Fix what PHP_CodeSniffer can fix automatically. |
| `yarn typecheck`    | `tsc --noEmit`, for the theme code and the tests. |
| `yarn format`       | Prettier (WordPress config) over `src/`. |
| `yarn test:php`     | PHPUnit unit tests for the theme's PHP functions (`tests/php`). Needs PHP and `composer install`. |
| `yarn test:e2e`     | Playwright browser tests (see "Tests" below). `yarn test:e2e:ui` opens Playwright's UI mode. |
| `yarn lighthouse`   | Lighthouse CI: measure pages against the budgets in `lighthouserc.cjs` (see "Tests" below). |
| `yarn env`          | wp-env (`yarn env start`, `yarn env stop`): a throwaway WordPress site for the tests. Needs Docker. |

## Tests

### PHP unit tests

`tests/php/` tests the theme's own PHP functions with PHPUnit. They run in a fraction of a second without WordPress: Brain Monkey stands in for the WordPress functions they call, and `tests/php/stubs.php` for the few WordPress and Contact Form 7 classes. Run them with `yarn test:php` (or `composer test`). CI runs them in the `build` job.

- **Name spam filter:** real names that must pass (apostrophes, hyphens, accents, initials, "St.", "Smith & Co.", non-Latin scripts) and links, web addresses and email addresses that must not. Also checks that only the name field is checked, so the message may still contain links, and that an existing error, such as "required", is kept.
- **Email line breaks:** the message's line breaks become `<br>` in HTML emails only, and other fields are left alone.
- **Helpers:** unique ids (`terms`, `terms-2`...), focal points to `object-position`, enum attributes falling back to their default, and `measured_events_image()` passing the right loading, priority, alt, class and focal attributes to WordPress.

The name filter only knows the domain endings in its list (`.com`, `.co.uk`, `.xyz` and so on), so a web address ending in something else, such as `.ai`, gets through. Add endings to the pattern in `inc/contact-form.php`, with a test case, if spam starts using them.

### Browser tests

`tests/e2e/specs/` has Playwright tests for the interactive parts of the theme. Each runs at desktop (1440 × 900) and mobile (Pixel 7) sizes:

- **Header menu:** opening and closing, Esc returning focus to the toggle, Tab staying inside the open menu, the page scroll lock, and the menu still opening and closing without JavaScript (links stand in for the toggle button and open it with CSS `:target`).
- **Hero image:** fading in once loaded, the Weddings 70% opacity, and still showing if the script never runs or JavaScript is off.
- **Tabs:** the ARIA states (`aria-selected`, roving `tabindex`, one visible panel labelled by its tab), click, arrow keys with wrapping, Home/End, Tab into the panel, links to a panel (on load and on the page), the address updating, unique ids when two Tabs blocks share a label, and every panel showing without JavaScript.
- **Contact form:** fields named by their labels, floating labels, errors from the server (announced with the field), old errors held while sending then cleared, the form emptying after a successful send and keeping its values after a failed one, and nothing moving with reduced motion. The spec creates its own CF7 form, and fakes every submission in the browser, so nothing reaches the server and no email is sent.
- **Video:** Play swapping the poster for the playing video and moving focus to it (by mouse and keyboard), Simple keeping its frame, Showreel easing to the video's shape (16:9) and never growing taller than the screen (a portrait clip), Showreel jumping there with reduced motion, and the native player without JavaScript. Mask reveal: waiting until on screen then revealing and playing, the pause button (state and label), and starting paused with reduced motion. The clips in `tests/e2e/fixtures/` are tiny generated WebMs, because Playwright's Chromium plays open formats only.
- **Turnstile:** not downloaded while the form is far away; loaded once it comes near or is used, with CF7's settings, and only once; reset after each submission. Turnstile's script is stubbed, so nothing is fetched from Cloudflare and nothing is submitted. wp-env sets Cloudflare's always-pass test keys; on a site without Turnstile the tests skip.
- **Accessibility:** axe-core against WCAG 2.2 A and AA plus axe's best practices, on test pages with every block and variant (`tests/e2e/fixtures/all-blocks.ts`: keep it in step when adding a block or variant), the header menu open, and the single post, 404, blog index, archive and search templates. The cookie banner is dismissed before each scan: axe counts any open dialog as meeting "page has a level-one heading", which hid a missing h1 on Local. Frames (the Turnstile widget) aren't scanned. Set `A11Y_PATHS` in `.env` (e.g. `A11Y_PATHS=/,/festivals/`) to scan real pages of the site under test as well. Automated checks catch roughly a third of accessibility problems, so keyboard and screen reader testing still matter.

**Accepted accessibility exceptions.** Camel and terracotta together measure 3.53:1, under the 4.5:1 WCAG AA minimum for small text. The pair is kept as designed in two places: the Weddings case study band, and the Weddings site theme's footer contact panel. The accessibility spec skips only the contrast rule there (`CONTRAST_EXCEPTIONS`); every other rule, and contrast everywhere else, is still checked.

Each spec creates the pages and media it needs through the REST API and deletes exactly those afterwards. Pages are viewed logged out, as a visitor sees them.

### Lighthouse CI

`yarn lighthouse` (`tests/lighthouse/run.ts`) measures pages with Lighthouse, at its mobile settings (a mid-range phone on slow 4G), taking the median of 3 runs. It checks them against the budgets in `lighthouserc.cjs`:

- **These fail the build:**
  - Accessibility and best practices below 95.
  - SEO below 90.
  - Layout shift over 0.1.
  - Blocking time over 300 ms.
  - Page weight over 3 MB.
  - JavaScript over 250 KB, CSS over 60 KB, or fonts over 150 KB.
- **These only warn:** performance score below 85, the main image (LCP) taking over 4 s, and images over 1.5 MB. Speed varies with the machine running the test, so as errors they would be noisy in CI.

By default it publishes the every-block test pages, measures them and deletes them. That's what CI does, after the browser tests, on the same wp-env site. Set `LHCI_URLS` in `.env` to measure real pages instead (e.g. your pages on Local). It needs Google Chrome, or set `CHROME_PATH`. Reports are saved in `artifacts/lighthouse` (CI attaches them as `lighthouse-reports`); open the `.html` files in a browser.

On the real pages, what fails or warns comes down to content, not code:

- **Weddings & parties:** 20.8 MB. The Mask reveal background is a 4K (3840 × 2160) MP4 of 17.5 MB, and on phones it's on screen at load, so it plays, and downloads, straight away. A 1080p or 720p version, compressed (HandBrake's "Web" presets), would be around 2–4 MB. Its photos include PNGs of up to 980 KB; JPEG or WebP would be a fraction of that.
- **Stadiums:** the main image arrives after 5.6 s because the hero photo is a PNG. Save photos as JPEG or WebP.
- **Home:** the main image arrives after 4.1 s, mostly because of the designed intro animation, which holds the tiles back.
- **Home, Send us a message:** no meta description. Add one in All in One SEO.

**In CI** the `e2e` job starts a fresh site with wp-env (`.wp-env.json`: latest WordPress, PHP 8.3, Contact Form 7, this theme active) and runs the tests. When a test fails, the job attaches screenshots and traces as `e2e-results`. Open a trace with `npx playwright show-trace <file>`.

**Locally** the tests can run against Local instead of wp-env:

1. Build the theme: `yarn build`, or keep `yarn start` running.
2. Copy `.env.example` to `.env`, and fill in your Local URL and an administrator's username and password. `.env` is never committed.
3. Run `npx playwright install chromium`, the first time only.
4. Run `yarn test:e2e`.

wp-env is run through `npx` at a pinned version, not installed as a dependency. Its current release needs Node 24.18 or newer to install.

## Deploying

Compiled assets are never committed, so a dev build from `yarn start` can't reach the repo or the live site. Deploy the production build, in one of two ways:

- **From CI:** every push to `main` and every pull request runs `.github/workflows/ci.yml`. It lints, type-checks and builds, then attaches `measured-events-theme` (the theme zip) to the run, ready to upload in Appearance → Themes or to unzip on the server.
- **From your machine:** run `yarn package` and upload `dist/measured-events.zip`.

Plugins and uploads aren't in git: install and sync them on the server. The site uses Contact Form 7, Contact Form CFDB7, WP Mail SMTP, All in One SEO and Beautiful and Responsive Cookie Consent.

## Blocks

All custom blocks are in the "Measured" inserter category.

| Block | Notes |
| ----- | ----- |
| Hero | Page hero, Default and Weddings variants. Its background image fades in once loaded. |
| Homepage hero | Logo intro and the five-tile event directory. |
| Panel | Content panel in five layouts. Three column uses Panel column blocks. |
| Case study | Label, two Case study columns, statistics, four images and a quote. |
| Previous work overview | Previous work items and Testimonials rows. |
| Heading: Mask reveal | Heading and text over an image revealed from the centre on scroll. |
| Video | Simple, Showreel and Mask reveal. |
| Tabs | Two to five Tab blocks. |
| Logo grid | Labelled grid of logos. |
| Divider | Simple: a fine rule. Default and Weddings are placeholders for now. |
| Rich text | Standard text editing. Core text blocks are only allowed here, in body text areas and in tabs. |
| Blockquote | Scaffold only. |

## Editor settings

- **Site theme** (document sidebar): Dark (default), Light or Weddings. It sets the header and footer colours and fonts, saved in `measured_site_theme`. The stored value for Weddings is `custom`.
- **Page background** (same panel): Dark (default), Light or Weddings, saved in `measured_html_background`.
- Both preview on the editor canvas, and both are available for pages in the Site Editor.
- **Page name and slug notes** around the title. Page titles aren't shown on the page: they name the page in the navigation and the CMS.
- **Disable link** on Navigation links: the item shows as plain text, for pages that are "Coming soon".
- **Posts, archives, search results and the 404 page** have no hero, so their templates show the title as the page's h1 and push the content below the fixed header (`site-main--clear-header`, in `src/scss/layout/_templates.scss`).
- **Header and footer** are template parts. The footer has been edited in the Site Editor to add the contact form, so it now lives in the database. Changes to `patterns/footer.php` won't show until the footer is reset in Appearance → Editor.

## Shared code

Use these rather than writing the same code again:

- **`measured_events_image( $id, $args )`** (`inc/helpers.php`): every block image. It handles sizes, lazy or priority loading, alt text, decorative images, the focal point and an optional `<figure>` wrapper.
- **`measured_events_focal_position( $focal )`** (PHP) and **`focalPosition()`** (`src/blocks/shared/focal-point.ts`): the same `object-position` on the front end and in the editor.
- **`src/ts/lib/reveal.ts`**: `imageReady()` (loaded and decoded), `onScreen()` (first time in view) and `domReady()`, for front-end scripts.
- **`src/ts/lib/editor-canvas.ts`**: `useEditorCanvas()` runs code against the editor canvas whenever it changes, for editor scripts. Use it instead of polling.
- **SCSS:** see the next section.

## Design tokens and text styles

Values come from `theme.json` (font sizes, line heights, letter spacing, colours) and are mapped to SCSS in `src/scss/_tokens.scss`. In block styles:

- **Text:** use the text-style mixins in `src/scss/_mixins.scss` rather than setting sizes by hand:
  - `text-section`: the 88px section heading.
  - `text-feature` and `text-feature-serif`: 74px.
  - `text-lead`: 25px.
  - `text-quote`: 24px.
  - `text-body`: 19px.
  - `text-caption-name` and `text-caption-detail`: quote credits.
  - `eyebrow`: small uppercase labels.
- **Fluid sizes:** every size that scales with the screen reaches its full Figma desktop size at 1440px, starting from its mobile size at 390px. For a one-off size, use `fluid($min, $max)`, which uses the same formula as the theme.json presets.
- **Side gutter:** `var(--measured-gutter)`, which is 20–24px on phones and 64px from tablet.
- **Space below a content section:** `@include section-space-bottom`, which is 64px on phones and 108px from tablet.

## Contact form

The footer form is Contact Form 7 (PHP 8.3+). It sits in the footer's "Contact form" group, added with the Contact Form 7 block in Appearance → Editor → Patterns → Footer.

Write each field in the form editor (Contact → Contact Forms) like this, so it gets the floating label. Repeat the label text as the placeholder: the placeholder is hidden, but CSS uses it to tell whether the field is empty.

```
<label class="measured-form__field">
	<span class="measured-form__label">Your name</span>
	[text* your-name autocomplete:name placeholder "Your name"]
</label>

<label class="measured-form__field">
	<span class="measured-form__label">Email address</span>
	[email* your-email autocomplete:email placeholder "Email address"]
</label>

<label class="measured-form__field">
	<span class="measured-form__label">Your message</span>
	[textarea your-message placeholder "Your message"]
</label>

<div class="measured-form__actions">
	[submit class:measured-form__submit "Send message"]
</div>
```

**Emails.** Both emails are in `docs/emails/`, ready to paste into the form's Message body fields with "Use HTML content type" ticked:

- `contact-form-notification.html`: the email Measured receives (Mail tab).
- `contact-form-autoresponder.html`: the reply the sender receives (Mail (2) tab).

The live copies live in the CMS, so keep these files in step with them. Their images (the white logo as PNG, and the button arrow) ship in the theme's `assets/images/`, and the templates load them from `[_site_url]`, so they work on any environment once the theme is deployed. Paste the templates while logged in as an administrator: for other users, CF7 filters the HTML and can strip the `<style>` block that loads the Outfit font. The theme keeps line breaks in the message (`inc/contact-form.php`), because it turns CF7's automatic paragraphs off.

**Spam protection.** Cloudflare Turnstile blocks most bots. CF7 would load it on every page, so the theme removes CF7's copy and loads it only when the form comes within a screen of the viewport, or is focused or pressed (`src/ts/turnstile.ts`). Visitors who never reach the form don't download it. The theme also rejects a name that contains a link or an email address (`inc/contact-form.php`), because the name appears in the autoresponder that goes to whatever address is entered. For the same reason, the autoresponder doesn't repeat the visitor's message.

Styles: `src/scss/components/_contact-form.scss`. The theme turns off CF7's own stylesheet and its automatic `<p>`/`<br>` tags (`inc/contact-form.php`).
