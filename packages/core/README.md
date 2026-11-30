# @antfabric/ui-core

What both AntFabric UI kits share: the design tokens, the themes (`defineTheme`, `themes`), each component's spec of classes (`defineVariants`), the Tailwind v4 vocabulary the kits draw with (`theme.css` for the web, `native.css` for Uniwind on the phone), the built-in strings, shortcut formatting, the entrance motions and, from `/chart`, the formatters and scales behind every chart. A theme changes colours, fonts and the roles the components share; the kits draw `themes.neutral` until you give one.

You usually install it beside a kit, on the kit's version, not on its own:

```bash
pnpm add @antfabric/ui-core @antfabric/ui-react          # web and desktop
pnpm add @antfabric/ui-core @antfabric/ui-react-native   # React Native and Expo
```

## Entries

| Import | What it is |
|---|---|
| `@antfabric/ui-core` | tokens, `defineTheme`, `themes`, `tokensCss()`, `themeCss()`, `resolveTokens()`, the specs and `defineVariants`, `formatShortcut`, `MOTION` |
| `@antfabric/ui-core/theme.css` | the vocabulary as Tailwind v4's theme (`bg-primary`, `h-control-md`, `rounded-card`) and the platform variants: import it in your Tailwind stylesheet |
| `@antfabric/ui-core/native.css` | the phone's variants, font files and shadows, for Uniwind's `global.css` |
| `@antfabric/ui-core/semantic.json` | the vocabulary as W3C Design Tokens, each a reference into `tokens.json` |
| `@antfabric/ui-core/chart` | number and date formatters and the scales the chart components use |
| `@antfabric/ui-core/dtcg` | the tokens as a W3C Design Tokens tree |
| `@antfabric/ui-core/antfabric` | AntFabric's own wording (`antfabricStrings`), opt-in |
| `@antfabric/ui-core/descriptions`, `/naming` | the token prose and the naming functions, for docs and tools |
| `@antfabric/ui-core/tokens.json` | the W3C Design Tokens file |
| `@antfabric/ui-core/fonts.css` | `@font-face` for Geist, with the font files beside it |

## Docs

- [Using AntFabric UI in an app](https://github.com/AntFabric/antfabric-ui/blob/main/CONSUMING.md): install, the stylesheet, the root, fonts, themes, classes, tokens and imports.
- [Coming from 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION-2.0.md), and [from 0.1 to 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION.md).
- [Changelog](./CHANGELOG.md).

## License

MIT. The Geist fonts in `fonts/` are under the SIL Open Font License 1.1 (`Geist-OFL.txt`).
