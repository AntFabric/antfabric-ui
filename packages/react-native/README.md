# @antfabric/ui-react-native

A generic, themeable component kit for React Native and Expo. Built on rn-primitives (vendored inside the kit), with the same component and part names and the same props as [`@antfabric/ui-react`](https://www.npmjs.com/package/@antfabric/ui-react), and styled with Uniwind (Tailwind v4 for React Native) over the tokens from [`@antfabric/ui-core`](https://www.npmjs.com/package/@antfabric/ui-core). The look is a theme passed to `ThemeProvider`; one part is restyled with `className`.

```bash
pnpm add @antfabric/ui-react-native @antfabric/ui-core lucide-react-native uniwind@1.14.0 tailwindcss
npx expo install react-native-svg expo-font expo-glass-effect
```

Peers: `react` 19.1 or later, `react-native` 0.81 or later, `react-native-svg`, `lucide-react-native`, `uniwind` exactly 1.14.0 (with `tailwindcss` v4, its peer), and optionally `expo-glass-effect` (iOS 26's system glass; without it the kit draws its own) and `expo-linear-gradient` (needed by `./data`).

Wrap your Metro config with `withUniwindConfig(config, { cssEntryFile: "./global.css" })` from `uniwind/metro`, and add the CSS entry:

```css
/* global.css */
@import "tailwindcss";
@import "uniwind";
@import "@antfabric/ui-core/theme.css";
@import "@antfabric/ui-core/native.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react-native/dist";
```

Then make `ThemeProvider` the outermost provider, with `portalHost` so overlays draw full screen.

## Entries

| Import | What it is |
|---|---|
| `@antfabric/ui-react-native` | `ThemeProvider` and the generic components |
| `@antfabric/ui-react-native/data` | charts, KPIs, panels and tables (brings react-native-gifted-charts) |
| `@antfabric/ui-react-native/shell` | the app frame and pictures of native surfaces |
| `@antfabric/ui-react-native/chat` | messages, threads and the composer |

The packages are ES modules only. With Jest (`jest-expo`), add `@antfabric/ui-.*` to the `transformIgnorePatterns` allow-list.

## Docs

- [Using AntFabric UI in an app](https://github.com/AntFabric/antfabric-ui/blob/main/CONSUMING.md): install, Uniwind, `ThemeProvider`, fonts, themes, classes, tokens and imports.
- [Coming from 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION-2.0.md), and [from 0.1 to 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION.md).
- [Changelog](./CHANGELOG.md).

## License

MIT. The vendored rn-primitives are MIT too, by roninoss ([`LICENSE` and `NOTICE`](https://github.com/AntFabric/antfabric-ui/tree/main/packages/react-native/src/primitives) in the repository).
