# AntFabric UI

One component library for AntFabric's three apps, written as real components: **React** for the web app and the desktop app, **React
Native** for the phone. Both kits take the same props and draw the same parts with the same names. An Astro catalogue draws the components
themselves, live, in a **Web**, a **Desktop** and a **Mobile** tab, and shows how each one works inside the apps, step by step.

| Platform | App | Kit |
|---|---|---|
| Web | TanStack Start | `@antfabric/ui-react` |
| Desktop | Tauri 2 | `@antfabric/ui-react` |
| Mobile | Expo | `@antfabric/ui-react-native` |

## What 2.0 is

2.0 is a rebuild, not an upgrade of 1.x: the components are new parts with new names, the styling is compiled by your Tailwind (or Uniwind)
build, and the 1.x `styles` prop, recipes and renamed token names are gone. An app on 1.x moves with [`MIGRATION-2.0.md`](MIGRATION-2.0.md),
which lists every break and what to write instead; there is no compatibility layer.

- **Web and desktop are built on Radix** (`radix-ui`, a dependency of the kit). A component is a set of parts (`Dialog`, `DialogContent`,
  `DialogTitle`), as shadcn's are, and each part is a real element: it takes `className`, `ref` and the element's own props.
- **The phone is built on rn-primitives**, vendored inside the kit, and draws the same parts with the same names.
- **Standard names.** `DropdownMenu`, `Input`, `Separator`, `Button size="icon"`, `variant="destructive"`; text is `children`, a value the
  component owns is reported by `on<Prop>Change`, a press is `onClick(event)` on the web and `onPress()` on the phone.
- **Tailwind v4 and CSS variables.** Each component has one spec of classes in `@antfabric/ui-core`, and both kits read it: Tailwind
  compiles it on the web, Uniwind 1.14 on the phone. The vocabulary (`bg-primary`, `h-control-md`, `rounded-card`) is an alias of the design
  tokens, so a theme moves every component at once.
- **Themes.** With no theme every component draws `themes.neutral`; AntFabric's coral look is `themes.antfabric`. A product's own is
  `defineTheme({ name, brand, fonts, tokens })`, and one part is restyled with `className` (or a pattern's `classNames`, keyed by
  `data-slot`).

## Using the packages

Three packages are published to npm, on one version:

- **`@antfabric/ui-core`**: the design system's foundation. Tokens, themes (`defineTheme`), the Tailwind vocabulary (`theme.css`), one spec
  of classes per component, the built-in strings and the Geist fonts. It has no components; both kits read it.
- **`@antfabric/ui-react`**: the components for web and desktop, built on Radix.
- **`@antfabric/ui-react-native`**: the same components for the phone, built on rn-primitives and styled through Uniwind.

An app installs core and the one kit for its platform:

```bash
pnpm add @antfabric/ui-core @antfabric/ui-react lucide-react tailwindcss                                  # web and desktop
pnpm add @antfabric/ui-core @antfabric/ui-react-native lucide-react-native react-native-svg uniwind@1.14.0 tailwindcss  # Expo
```

The kits need React 19.1 or later (React Native 0.81 or later on the phone), Tailwind v4 in the app's build, and Uniwind at exactly 1.14.0 on
the phone (Uniwind takes Tailwind as a peer, so the Expo app installs it too).

The web build compiles the kit's classes:

```css
@import "tailwindcss";
@import "@antfabric/ui-core/theme.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react/dist";
```

On Expo, Uniwind's Metro plugin and a `global.css` do the same, and `ThemeProvider` wraps the app. Each kit has four entries: the root,
`./data` (charts, KPIs, tables; brings recharts or gifted-charts), `./shell` (the app frame and native surfaces) and `./chat` (messages and
the composer). The web kit has a fifth, `./templates` (whole frames such as `WorkspaceShell`).

The catalogue explains the rest for a newcomer: Getting started (Packages, How the design system works, Install) and How to use (change
the theme, restyle one part, use tokens in your code, change built-in text, build for each platform).

- [`CONSUMING.md`](CONSUMING.md): install, the stylesheet, `AntFabricRoot` and `ThemeProvider`, fonts, themes, classes, tokens, imports and
  strings. The catalogue's `/install` page is the same guide.
- [`MIGRATION-2.0.md`](MIGRATION-2.0.md): from 1.2 to 2.0, every break and what to write instead.
- [`MIGRATION.md`](MIGRATION.md): from 0.1 to 1.0, 1.1 and 1.2.
- [`AUTHORING.md`](AUTHORING.md): how a component is written.
- [`RELEASING.md`](RELEASING.md): how a change reaches npm. Every push to `main` publishes a new version.

## Working on the library

Node 26 (`.nvmrc`) and the pnpm version pinned in `package.json`.

```bash
pnpm install
pnpm dev        # the catalogue on http://localhost:4321
pnpm check      # the test suite (about three minutes): type-check, docs against kits, every case rendered on every OS and in two themes
pnpm describe <id>                 # one component's props, parts, spec, examples and files
pnpm frames <id> [platform] [os]   # where each flow frame's press lands
pnpm build      # check + static build of the catalogue
pnpm verify:packages  # pack the three packages, install them in a scratch app, render, type-check, hold the size budget
```

`pnpm check` draws the phone kit through React Native Web, which misses some native behaviour (percentage heights, flex shrink, hit slop,
letter spacing in `em`); check a phone change in an Expo app on a simulator or device too. [`CLAUDE.md`](CLAUDE.md) describes every check.

Open decisions and bugs go in [GitHub issues](https://github.com/AntFabric/antfabric-ui/issues).

```
packages/core/          what both kits share: tokens, themes, each component's spec of classes (src/variants/),
                        the Tailwind vocabulary (theme.css, native.css), strings, chart maths, Geist
packages/react/         @antfabric/ui-react — web and desktop, one file per component, Radix through src/primitives/
packages/react-native/  @antfabric/ui-react-native — the phone, Uniwind over vendored rn-primitives, motion with Animated
packages/docs/          what the catalogue says about each component: parts and props as documented, examples,
                        edge cases, platform notes, flows; the platform tables
apps/catalogue/         the Astro site; previews are React islands that draw the kits (the phone kit through
                        React Native Web); screens/ holds whole-screen compositions
apps/catalogue/scripts/ check.tsx, rerender.tsx, frames.tsx and the other repo scripts
scripts/                build-packages.mjs, verify-packages.mjs and publish-packages.mjs (the npm tarballs),
                        release-version.mjs
```

## CI and releases

GitHub Actions: `.github/workflows/ci.yml` runs `pnpm build` (which runs `pnpm check`), `pnpm verify:packages` and a publish dry run on every
pull request. `.github/workflows/release.yml` runs on every push to `main` and publishes the three packages to npm at the next version,
tagging the commit. See [`RELEASING.md`](RELEASING.md).

## License

[MIT](LICENSE). The Geist font files in `packages/core/fonts` are under the SIL Open Font License 1.1 (their `*-OFL.txt` files). The vendored
rn-primitives in `packages/react-native/src/primitives` keep their own MIT licence (`LICENSE`, `NOTICE`).

## Status

- The tokens are copied from AntFabric's desktop app and mobile app. The web token profile is a proposal, because there is no AntFabric web
  app to copy values from.
- AntFabric's own apps move to 2.0 after 2.0.0 is released.
- The phone has been run on the iOS Simulator; it has not been run on Android, and Tauri has not been run on Windows or Linux.
