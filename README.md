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
