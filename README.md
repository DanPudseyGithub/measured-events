# measured-events
A Wordpress powered CMS site for events company

## Theme development

The **Measured events** block theme lives in `app/public/wp-content/themes/measured-events/`.
That folder is the deployable artefact: copy it as-is to any WordPress 6.5+ install.
Source files and tooling live at the project root and compile **into** it; the
compiled output is committed.

```
src/scss/     global styles (tokens, base, header, footer, utilities)
src/ts/       global scripts (header menu, editor restrictions)
src/blocks/   custom blocks (block.json, edit.tsx, render.php, *.scss, view.ts)
```

| Command             | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `yarn start`     | Watch and rebuild into the theme folder (with source maps) |
| `yarn build`     | Production build: minified, no source maps                 |
| `yarn lint`      | ESLint + Stylelint (WordPress configs)                     |
| `yarn typecheck` | `tsc --noEmit`                                             |
| `yarn format`    | Prettier (WordPress config) over `src/`                    |

Run `yarn build` before committing so the theme folder never ships dev output.
Design tokens live in `theme.json`; `src/scss/_tokens.scss` maps them to SCSS.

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

Styles: `src/scss/components/_contact-form.scss`. The theme turns off CF7's own stylesheet and its automatic `<p>`/`<br>` tags (`inc/contact-form.php`).
