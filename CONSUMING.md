# Using AntFabric UI in an app or a plugin

For a team starting a product or a surface on AntFabric UI 2.0: the web (any React 19 framework; AntFabric's is TanStack Start), the desktop (Tauri), a React plugin or the phone (Expo). Follow the steps in order; each ends with something you can check. An agent can follow it as written: every value to fill in is named, and nothing is guessed. How the components are written is in [`AUTHORING.md`](AUTHORING.md); what each one does is in the catalogue.

| You build | Install | Peers |
|---|---|---|
| Web, desktop, a React plugin | `@antfabric/ui-react` | `react` and `react-dom` 19.1+, `lucide-react`, and Tailwind v4 in your build |
| The phone | `@antfabric/ui-react-native` | `react` 19.1+, `react-native` 0.81+, `react-native-svg`, `lucide-react-native`, `uniwind` exactly `1.14.0` with `tailwindcss` v4, optionally `expo-glass-effect` |

`@antfabric/ui-core` holds the tokens, the themes (`defineTheme`, `themes`), each component's spec of classes, the Tailwind vocabulary (`theme.css`, `native.css`) and the Geist font files. Both kits depend on it. Keep all three packages on one version.

2.0 builds the web and desktop kit on Radix and the phone kit on rn-primitives (vendored inside the kit). Components have the standard names and parts (`Dialog`, `DialogContent`, `DialogTitle`), as shadcn's do, and both kits take the same props. Styling is Tailwind v4 over CSS variables: Tailwind compiles the kit's classes on the web, Uniwind on the phone, so **your build compiles the kit's styles**, and a step below adds them. With no theme every component draws `themes.neutral`; AntFabric's own coral look is `themes.antfabric`. Light or dark is `scheme`; the look is `theme`.

**Coming from 1.2?** Follow [`MIGRATION-2.0.md`](MIGRATION-2.0.md): it has every break and what to write instead. **On 0.1, 1.0 or 1.1?** Go through [`MIGRATION.md`](MIGRATION.md) to 1.2 first.

Each kit also has three subpaths, in the same package: `./data` (charts, KPIs, panels and tables), `./shell` (the app frame and the native surfaces around it) and `./chat` (messages, threads and the composer). The web kit has a fourth, `./templates`: whole frames, such as `WorkspaceShell`, to start an app from. They are not part of the root, so an app that never imports one carries none of it: `./data` is the one that brings recharts (web) or react-native-gifted-charts (phone), which are the kit's own dependencies, not yours.

## 1. Before you start

- **Node and pnpm.** The kits are built and tested on Node 26 with pnpm; npm and yarn work too, and the commands below are pnpm's.
- **React 19.1 or later** (and React Native 0.81 or later on the phone).
- **Tailwind v4** on the web and the desktop (Tailwind 4.1 is what the packed tarballs were checked with). On the phone too: Uniwind takes `tailwindcss` (v4) as a peer, so the Expo app installs it beside `uniwind`.

## 2. Install

The packages are on npm in the `@antfabric` scope, named `ui-*`. Install the kit for your platform:

```bash
# web, desktop, plugin
pnpm add @antfabric/ui-react @antfabric/ui-core lucide-react tailwindcss

# phone
pnpm add @antfabric/ui-react-native @antfabric/ui-core lucide-react-native uniwind@1.14.0 tailwindcss
npx expo install react-native-svg expo-font expo-glass-effect
```

On the web, add Tailwind v4 to the app as Tailwind's own install says for your bundler. On the phone, `uniwind` must be exactly `1.14.0`, and Uniwind's own install names its peers. `@antfabric/ui-react` ships its own Radix (`radix-ui`), `tailwind-merge`, `clsx`, `cmdk`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `embla-carousel-react` and `recharts` as dependencies: you install nothing for them. If your app imports `@radix-ui/*` packages itself, they are separate copies and share no context with the kit.

`expo-glass-effect` is optional: without it iOS 26 draws the kit's own glass look instead of the system material.

`@antfabric/ui-react-native/data` also needs a gradient package, `expo-linear-gradient` (`npx expo install expo-linear-gradient`) or `react-native-linear-gradient`: react-native-gifted-charts requires one when the module loads, and Metro does not tree-shake, so importing anything from `./data` (even `Table`) crashes the app without one. An app that never imports `./data` does not need it.

**Check:** `pnpm add` finishes and `pnpm ls @antfabric/ui-core` prints one `2.0.x` version.

**Jest.** The packages are ES modules only. With `jest-expo` or another Jest preset, add `@antfabric/ui-.*` to `transformIgnorePatterns`' allow-list so Jest transforms them.

**Trying an unreleased change.** Build the packages from a checkout of this repository and install the tarballs:

```bash
pnpm install && pnpm build:packages
for p in core react react-native; do pnpm --dir packages/$p pack --pack-destination "$PWD/release"; done
```

Copy `release/*.tgz` into the app (say `vendor/`), depend on them as `"@antfabric/ui-core": "file:vendor/antfabric-ui-core-<version>.tgz"` (and `react` or `react-native` the same way), and add `overrides: { "@antfabric/ui-core": "file:vendor/antfabric-ui-core-<version>.tgz" }` to the app's `pnpm-workspace.yaml` (with npm, `"overrides"` in `package.json`), because the kits ask for core by version.

## 3. Set up the web, the desktop and a plugin

**The stylesheet.** The kit's classes are Tailwind v4 utilities, so your build compiles them. Add one stylesheet that imports Tailwind and the kit's vocabulary, and points Tailwind at the packages' built files:

```css
@import "tailwindcss";
@import "@antfabric/ui-core/theme.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react/dist";
```

The `@source` paths are relative to the stylesheet: the lines above are for a stylesheet in `src/`, with `node_modules` beside `src`. `theme.css` registers the kit's names as Tailwind's theme (`bg-primary`, `text-muted-foreground`, `h-control-md`, `rounded-card`, `shadow-menu`) and the variants `desktop:`, `mobile:`, `mac:`, `windows:`, `linux:`, `ios:`, `android:` and `dark:`. It empties Tailwind's default scales, so `bg-red-500`, `text-sm`, `rounded-lg` and `sm:` produce nothing: the kit has one vocabulary, and its spacing scale is 4px. The space scale is also named, `3xs`, `2xs`, `xs`, `sm`, `sm-md`, `md`, `md-lg`, `lg`, `lg-xl`, `xl`, `2xl`, `3xl`, `4xl`, `5xl` (2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 32, 40 and 56px, from `space.*`, so a theme that sets them moves them), under every spacing utility: `gap-sm`, `px-md`, `p-2xs`, `mt-lg`, `inset-xs`. Tailwind v4 reads the spacing scale before container sizes for `w-`, `max-w-` and `basis-`, so `max-w-sm` is 8px here, not a container: write a layout width with the kit's width names (`max-w-content-reading`, `w-sidebar`) or `max-w-(--container-…)`. Without this stylesheet the markup is there and the classes do nothing.

**The root.** Wrap the app once, and import the fonts once. `AntFabricRoot` sets the attributes the token variables hang from, carries the token stylesheet and the theme's sheet, and tells the components where they are.

```tsx
import "@antfabric/ui-core/fonts.css";                      // Geist (section 5)
import { AntFabricRoot } from "@antfabric/ui-react";

// web (TanStack Start): in the root route
<AntFabricRoot platform="web" scheme={scheme}>{children}</AntFabricRoot>

// desktop (Tauri)
<AntFabricRoot platform="desktop" os="mac" osVersion={26} scheme={scheme}>{children}</AntFabricRoot>
```

- `platform`: `"web"` or `"desktop"`. It sets the density: a control is 36px on the web and 34px on the desktop app.
- `os`: `browser` (the default on the web), `mac`, `windows` or `linux`. It decides the shortcut glyphs, the title-bar buttons and Windows' square corners. Tauri reports `macos`; pass `mac`.
- `osVersion`: the major version. Pass it on macOS: an omitted version counts as 26 and draws Liquid Glass. Glass is on only for macOS 26 and later.
- `scheme`: `"light"` or `"dark"`. The kit does not read `prefers-color-scheme`; the app decides and changes the prop. A switch changes an attribute, so nothing re-renders.
- `theme`: your product's look, a theme from `defineTheme` (section 6). Left out, the kit draws `neutral`; `themes.antfabric` is AntFabric's own coral look. A string here (`theme="dark"`) throws: light or dark is `scheme`.
- `css={false}`: leaves the token stylesheet out, for an app that already ships it, and `css="theme"` ships only the theme's sheet, for an app that ships the kit's once (below). Pass `theme` with either, and add `themeCss(theme)` to the app's stylesheet.
- `strings`, `locale`, `dir`: the kit's built-in text for the whole tree, per component id (`{ field: { required: "Obligatoire" } }`, section 9), the locale it formats in, and the reading direction.
- `portal`: `false` draws overlays where they stand instead of through a portal (a catalogue or a server render of an open overlay). Left out, overlays (menus, dialogs, popovers, tooltips, selects) portal into a host element the root keeps at the end of `<body>`, which carries the root's attributes and font, so they draw with the root's tokens and theme out of any overflow or stacking on your layout. A `container` you pass to a `*Portal` part still wins.

The token stylesheet is injected with the root as a hoisted `<style href="antfabric-ui@<version>">` (React 19), so it is server-rendered in the `<head>` and added once however many roots there are (once per kit version on the page). A theme's sheet is server-rendered the same way; once mounted, the root holds it itself, and the last root drawing a theme takes its sheet out of the `<head>`. The Tailwind classes are in your own compiled stylesheet.

**A strict Content Security Policy.** The root's two sheets are inline `<style>` elements, and some components still write a `style` attribute (a dynamic CSS variable, the root's font and colour). The root's `nonce` prop does not cover them, so the page's `style-src` needs `'unsafe-inline'`.

**React Server Components** (the Next.js App Router). Every file of both kits starts with `"use client"`, so a Server Component can import a component from any entry (the root, `./data`, `./shell`, `./chat`) and render it as a client component. It can pass only what a server can send to the client: data, not functions, so a component with `onClick` belongs in a client file. The root's helpers (`t`, `rootAttrs`) are client references there; use them in client files. `@antfabric/ui-core` does not carry the directive: put `AntFabricRoot`, and the `defineTheme` call or `themes` import, in a `"use client"` file (say `providers.tsx`) and render that from the layout.

For AntFabric's own look (an AntFabric app or plugin), pass the theme once, at the root:

```tsx
import { themes } from "@antfabric/ui-core";
import { antfabricStrings } from "@antfabric/ui-core/antfabric";
<AntFabricRoot platform="web" scheme={scheme} theme={themes.antfabric} strings={antfabricStrings}>{children}</AntFabricRoot>
```

`themes.antfabric` is the look; `antfabricStrings` is AntFabric's own wording, which ships from the opt-in entry `@antfabric/ui-core/antfabric`. Without it the kit speaks its generic copy. The phone is the same: `<ThemeProvider scheme={scheme} theme={themes.antfabric} strings={antfabricStrings}>`.

**Check:** render `<Button>Send invite</Button>` from `@antfabric/ui-react` inside the root. It draws a filled button in your theme's primary (ink under `neutral`, coral under `themes.antfabric`), the root element carries `data-af-platform="web"`, and `getComputedStyle(document.body).getPropertyValue("--primary")` is not empty inside the root. The font is Geist under every theme. Open a `DropdownMenu`: its panel has rounded corners and a shadow, and `closest("[data-af-platform]")` from it is the root's overlay host in `<body>` (`data-af-portal-host`).

**A plugin** inside a host that already mounts the root only imports components; the host's attributes, theme and stylesheets reach it, as long as the host's Tailwind build has an `@source` line for the kit. A plugin that renders into its own tree wraps it in `AntFabricRoot` with the host's platform, OS and theme.

### Without `AntFabricRoot`

Write the attributes on `<html>` (or any container) with `rootAttrs`, ship the token stylesheet with the theme's sheet in it, and pass the same theme to `AntFabricProvider`, which tells the components the OS, the scheme and the theme. All three come from one theme; a provider without one draws `neutral` on a page whose sheet is not neutral's, and warns once in development. The Tailwind stylesheet above is still needed.

```tsx
import { AntFabricProvider, rootAttrs } from "@antfabric/ui-react";
import { kitCss, themeCss, tokensCss } from "@antfabric/ui-core";
import { theme } from "./theme";                    // section 6; `themes.neutral` if you have none

const platform = "web", os = "browser", scheme = "light";

// <html {...rootAttrs({ platform, os, scheme, theme })}>
// <head><style>{tokensCss() + kitCss + themeCss(theme)}</style></head>   (or write that string to a .css file at build time)
<AntFabricProvider platform={platform} os={os} scheme={scheme} theme={theme}>{children}</AntFabricProvider>
```

`rootAttrs` returns `data-af-platform`, `data-af-theme` (the scheme), `data-af-os` and, for any theme but `themes.antfabric`, `data-af-theme-id`. Change `scheme` in both places when the user switches.

`AntFabricRoot` also sets `font-family` and `color` on its element. With the attributes on `<html>`, set them yourself: `font-family: var(--af-font-family-sans); color: var(--af-color-text-body)`.

Put the attributes on `<html>`, not on an inner container: without a root, overlays portal to `document.body`, and only attributes on `<html>` (or `<body>`) reach them there. On a container, a menu or dialog loses its radius, type, sizes and layer.

**Check:** the root element carries `data-af-theme-id` (unless the theme is `themes.antfabric`), the stylesheet declares `--af-color-background-brand-default` under `[data-af-theme-id="<id>"]`, and a `Button` draws that theme's primary and radius.

## 4. Set up the phone

**Uniwind.** Wrap your Metro config with Uniwind's plugin. It routes every `react-native` import, the kit's included, to Uniwind's `className` wrappers:

```js
// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);
module.exports = withUniwindConfig(config, { cssEntryFile: "./global.css" });
```

**The CSS entry**, the plugin's `cssEntryFile`:

```css
/* global.css */
@import "tailwindcss";
@import "uniwind";
@import "@antfabric/ui-core/theme.css";
@import "@antfabric/ui-core/native.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react-native/dist";
```

`native.css` redeclares the variants for the phone (`mobile:` always, `desktop:` never), maps font weights to font files and writes shadows as one declaration. Uniwind compiles only the classes it finds, which is what `@source` is for. Uniwind's free version has no `group-active:`; the kit does not use it, and neither should your classes. The phone reads its shadows from the tokens as styles (Uniwind 1.14 writes `px` inside `rgba()`, which a device draws as none), so a `shadow-*` class on your own phone element does not apply: pass `style`.

**Fonts and the provider.** Load the fonts, then wrap the app in `ThemeProvider`. Render nothing until the fonts are loaded; otherwise Android draws a faked bold. With no theme the phone draws `neutral`, whose fonts are Geist: register the `Geist-*` files under those names.

```tsx
import "./global.css";
import { useFonts } from "expo-font";
import { useColorScheme } from "react-native";
import { ThemeProvider } from "@antfabric/ui-react-native";

export default function App() {
  const scheme = useColorScheme() ?? "light";
  const [loaded] = useFonts({
    "Geist-Regular": require("@antfabric/ui-core/fonts/Geist-Regular.ttf"),
    "Geist-Medium": require("@antfabric/ui-core/fonts/Geist-Medium.ttf"),
    "Geist-SemiBold": require("@antfabric/ui-core/fonts/Geist-SemiBold.ttf"),
    "Geist-Bold": require("@antfabric/ui-core/fonts/Geist-Bold.ttf"),
  });
  if (!loaded) return null;
  return <ThemeProvider scheme={scheme} portalHost>{/* the app */}</ThemeProvider>;
}
```

`ThemeProvider` is the outermost provider. It gives its subtree Uniwind's values (the kit's names and the font files) and the scheme; nothing else is needed (no `Uniwind.updateCSSVariables` call). `themes.antfabric` uses the same four font files. A theme with its own fonts loads those (section 6); charts from `./data` always draw their text in Geist, so an app that draws them also loads the four `Geist-*` files above, whatever its theme. Skip this and the phone draws the system font, and Expo logs an error for each family name the theme asks for.

- `scheme`: `"light"` or `"dark"`. Pass the device's `useColorScheme()` or the user's choice.
- `portalHost`: set it on the outermost `ThemeProvider`, inside a parent that fills the screen, so Dialog, Popover, DropdownMenu, Select and the rest draw full screen over a scrim. Without it they draw in place under their trigger.
- `theme`: your product's look, a theme from `defineTheme` (section 6). Left out, the kit draws `neutral`. A string here (`theme="dark"`) throws: light or dark is `scheme`.
- `strings`, `locale`, `dir`: as on the web root (section 9).
- `os`, `osVersion`: default to the device. Set them only to draw the other OS (the catalogue does).
- There is no profile prop: this kit is the mobile profile, in points (a control is 44pt).
- Glass is on for iOS 26 and later, through `expo-glass-effect` when the app has it.

**Check:** render `<Button onPress={() => {}}>Send invite</Button>` from `@antfabric/ui-react-native`. It draws its fill, the label is Geist SemiBold on both iOS and Android (under `themes.antfabric` too), and a `Dialog` opens over the whole screen.

## 5. Fonts

Body text, headlines and chart text are Geist under every theme, `neutral` and `themes.antfabric` alike. It ships with `@antfabric/ui-core` (`fonts.css` for the web and the desktop; `Geist-*.ttf` for the phone, section 4). Without the files the web kit falls back to the system font and nothing breaks, but it does not look like AntFabric.

- **Geist ships with `@antfabric/ui-core`** (OFL) and is the kit's only typeface. `@antfabric/ui-core/fonts.css` declares one variable face (`Geist-Variable.woff2`, weights 100 to 900, so a 450 draws as a 450) for the web and the desktop, and the four static TTFs are at `@antfabric/ui-core/fonts/Geist-*.ttf` for the phone (Geist has no ExtraBold, so the heaviest weight is Bold). In Tauri the bundler copies them like any other asset.
- **Geist Mono does not ship.** `font.family.mono` asks for it and falls back to the system monospace. An app that wants it loads its own copy under the family name `Geist Mono`.
- **A product with its own type** loads its own families and names them in the theme's brand (section 6). Charts from `./data` draw their text in Geist on every theme, so a phone app that draws them keeps the Geist files too.

## 6. Your product's look: themes and classes

A product changes the kit's look in two ways: a theme, for what every component shares (colours, fonts, the radius of an action, a control's height), and classes, for one part in one place.

**A theme** is `defineTheme({ name, extends, brand, fonts, tokens })` from `@antfabric/ui-core`. Keep it in one module and pass it to the root as `theme`. Without a theme the kit draws `neutral`.

```tsx
// theme.ts
import { defineTheme, themes } from "@antfabric/ui-core";

export const theme = defineTheme({
  name: "Acme",
  extends: themes.neutral,
  brand: {
    primary: "#4f46e5",
    accent: "#0ea5e9",
    fonts: { sans: "Inter", display: "Inter" },
  },
  tokens: {
    shared: {
      radius: { action: 999 },                  // pill buttons: rounded-action
      font: { weight: { action: 600 } },        // font-action
    },
  },
});

// web, desktop
<AntFabricRoot platform="web" scheme={scheme} theme={theme}>…</AntFabricRoot>
// phone
<ThemeProvider scheme={scheme} theme={theme}>…</ThemeProvider>
```

**`extends` defaults to `themes.neutral`.** A `defineTheme` call with no `extends` sits on neutral. `extends: themes.antfabric` starts from AntFabric's coral look. `extends: null` starts from the raw schema; only the presets need it.

**Colours.** `brand.primary` and `brand.accent` are `#rgb` or `#rrggbb` (anything else throws). Optionally add a hand-picked `soft`, `softHover`, `onSoft` or `tint`, each as `{ light, dark }`.

- Hover, pressed, the soft tints, the link colour, the border and the unread tint derive from `primary`. A hand-picked tint wins over the derived one.
- Only the brand family moves: `brand.*`, `accent.*`, `color.text.onBrandSoft`, `color.text.link`, `color.border.brand`, `color.background.unread`, and `color.text.onBrand`. Neutrals, status colours and identity colours stay put, and `color.background.identity.agent` (Fabric) is never a tenant's.
- **Text on the brand fill** follows the primary: white while white reaches 3:1 on it, ink (`#0e1828`) on a primary too light for that. Check your primary: white on coral is 3.4:1, which is under 4.5:1 for the 12 to 13px semibold button label.

**Fonts.** `brand.fonts.sans` is body text, `brand.fonts.display` headlines. Each is a family name, or `{ family, files }`.

- **Web and desktop:** load the family yourself with `@font-face` (or Google Fonts, or `@fontsource`), under exactly the name you pass. The kit puts it in front of its own stack, so text still draws while it loads.
- **Phone:** register one file per weight with `useFonts`, named `<family>-Regular`, `-Medium`, `-SemiBold`, `-Bold` and `-ExtraBold` (`Inter-SemiBold`). A family whose files are named otherwise names them: `{ family: "Fraunces", files: { semibold: "Fraunces-Medium" } }`; a weight left out keeps the default name.
- A family name is a name only: no quotes, no `;`, nothing empty (it throws).

**Roles.** `tokens` overrides any public token by its path, per set (`shared`, the scheme, the profile, the OS). The places where `neutral` and `themes.antfabric` differ are semantic roles a theme sets: `radius.action` (`rounded-action`, Button's radius), `font.weight.action` (`font-action`), `size.control.actionSm` / `actionMd` / `actionLg` (`h-action-*`), `size.control.fieldMd` (`h-field-md`), `color.border.input` (`border-input`), `radius.segment`, `opacity.hint`, `radius.tile` and the rest listed in [`MIGRATION-2.0.md`](MIGRATION-2.0.md), "Themes". A theme that sets none of them draws what `neutral` draws. A token name renamed in 1.1 or 1.2 throws, naming its new path. There is no `recipes` key: one given throws.

**Your own variables.** A product's values that are not kit tokens (a find bar's width, a tray's padding) go in the theme too, as `vars`: CSS variables written as you name them, in the same sets as `tokens` (shared, then the scheme, the profile, the OS; the narrower wins), scoped with the theme and inherited through `extends`:

```ts
export const productTheme = defineTheme({
  name: "Product",
  extends: themes.neutral,
  vars: {
    shared: { "--ds-size-findbar": "320px", "--ds-space-tray": "12px" },
    schemes: { dark: { "--ds-color-tray-edge": "#3f3f46" } },
    profiles: { desktop: { "--ds-space-tray": "8px" } },
  },
});
// <div className="w-(--ds-size-findbar) p-(--ds-space-tray)">
```

A name starts with `--` and a lower-case letter, in kebab case, and never with `--af-` (the kit's) or `--tw-` (Tailwind's); a value is a string, written as it is (`"320px"`, not `320`). A class over a variable in Tailwind's variable form (`w-(--ds-size-findbar)`) merges with the kit's own classes, so it replaces a part's width. Web and desktop only: the phone's `ThemeProvider` warns once in development and does not read them yet.

**Classes, per part.** Every part draws `data-slot` and takes `className`; a pattern (a component built from parts, such as `Composer` or `KpiCard`) takes `className` for its root and `classNames` for its other parts, keyed by slot:

```tsx
<Button className="rounded-control">Save</Button>
<DialogContent className="max-w-none">…</DialogContent>
<Composer classNames={{ "composer-toolbar": "gap-2" }} />
```

Your classes win: the kit merges with tailwind-merge, extended with its own vocabulary, so `className="rounded-control"` replaces the kit's radius and `className="h-10"` its height. Find a part's slot name on its catalogue page, in `/components.json`, or in the DOM (`data-slot="composer-toolbar"`). `style` on the root still comes last. On the phone, a Button's `className` ink reaches its label and icons.

A trigger that should be your own element takes `asChild`: `<DialogTrigger asChild><Button>Open</Button></DialogTrigger>`. With `asChild` the kit draws its look and behaviour on your one child.

**Check:** the primary button is your primary; a `DialogTitle` is your display face; body text is your sans. On the web, the root element carries `data-af-theme-id` and the theme's sheet declares `--af-color-background-brand-default` and `--af-font-family-sans` under it.

- Build the theme once, in a module. Both kits key a theme by its id (its content), so one built inline does not re-theme the tree on every render, but it does rebuild the theme.
- A theme must go through `defineTheme` (a theme stored as JSON goes back through it); its values may not carry `;{}<>`, backslashes or comment markers.
- A host that does not use `AntFabricRoot` (or passes `css={false}`) writes the attributes with `rootAttrs({ platform, os, scheme, theme })`, puts `themeCss(theme)` in its stylesheet, and passes the same `theme` to `AntFabricProvider` (section 3); the sheet holds both schemes' values.

## 7. Tokens and classes in app code

Use the kit's names in your own markup, so it follows the theme, the scheme and the density. In a class, the Tailwind vocabulary from `theme.css`; in code, the token itself. Do not copy a value.

```tsx
<div className="bg-card text-foreground p-4 rounded-card shadow-card" />   // web: compiled by your Tailwind build
<View className="bg-card p-4 rounded-card" />                              // phone: compiled by Uniwind

import { t } from "@antfabric/ui-react";
<div style={{ padding: t.space.md, background: t.color.background.card }} />
// t.space.md is the string "var(--af-space-md)". A key that starts with a digit takes brackets: t.space["2xs"].

import { useTheme } from "@antfabric/ui-react-native";
const { t } = useTheme();   // numbers and colour strings for this scheme, OS and theme: t.size.control.md is 44
```

| Tailwind role | Token |
|---|---|
| `bg-background`, `text-foreground` | `color.background.page`, `color.text.body` |
| `text-muted-foreground` | `color.text.muted` |
| `bg-card`, `bg-primary`, `text-primary-foreground` | `color.background.card`, `color.background.brand.default`, `color.text.onBrand` |
| `bg-destructive`, `text-success`, `text-warning`, `text-info` | `color.background.danger.default`, each status's ink |
| `border-border`, `border-input`, `ring` | `color.border.default`, the field edge, the focus ring |
| `h-control-sm`, `-md`, `-input`; `h-action-sm`, `-md`, `-lg` | `size.control.*` |
| `rounded-card`, `rounded-panel`, `rounded-control`, `rounded-action` | `radius.*` |
| `text-body`, `text-body-sm`, `text-h1` (size and line height); `text-size-<role>` (size alone) | `font.size.*` with `font.lineHeight.*` |
| `shadow-menu`, `shadow-card`, `z-modal`, `duration-fast`, `ease-standard` | `elevation.shadow.*`, `zIndex.modal`, `motion.*` |

The full mapping is `@antfabric/ui-core/semantic.json`. A colour with an opacity modifier (`bg-primary/50`), `color-mix()`, Tailwind's default palette (`bg-red-500`), container queries and `sm:` breakpoints are not part of the vocabulary.

- **`tokens.json`:** every token in the W3C Design Tokens format, with its description and its light, dark and per-platform values: `import tokens from "@antfabric/ui-core/tokens.json"`, or the same file at `/tokens.json` on the catalogue.
- **Outside React:** `resolveTokens("desktop", "dark", { os: "mac" })` from `@antfabric/ui-core` returns the resolved values; `tokensCss()` is the token stylesheet.

## 8. Import components

One import per kit. The catalogue lists each component's parts and props, and the same props work on the web, the desktop app and the phone unless a prop is marked for some platforms.

```tsx
import { Button, Fab, Toggle, ToggleGroup, ToggleGroupItem } from "@antfabric/ui-react";                                  // actions
import { Field, FieldLabel, Input, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@antfabric/ui-react"; // inputs
import { Avatar, Badge, Card, CardHeader, CardTitle, CardContent, Item, Kbd, Separator } from "@antfabric/ui-react";        // display
import { Alert, Empty, Progress, Skeleton, Toast, Toaster } from "@antfabric/ui-react";                                      // feedback
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Popover, Tooltip, Drawer, Command } from "@antfabric/ui-react"; // overlays
import { Tabs, TabsList, TabsTrigger, TabsContent, Breadcrumb, NavigationMenu, Menubar } from "@antfabric/ui-react";          // navigation

// The three subpaths, not part of the root:
import { AppShell, AppShellInset, AppShellTrigger, NavRail, Sidebar, SidebarHeader, SidebarItem, TitleBar, WebTopBar, AppMenuBar, WorkspaceSwitcher, OsNotification, TrayMenu, AppBadge } from "@antfabric/ui-react/shell"; // the app frame
import { Message, MessageActions, Composer, ReactionPill, ThreadSummary, TypingIndicator, MessageDivider } from "@antfabric/ui-react/chat";  // the conversation
import { Chart, BarChart, LineChart, KpiCard, DataTable, Table } from "@antfabric/ui-react/data";                                          // charts, KPIs, tables
import { WorkspaceShell } from "@antfabric/ui-react/templates";                                                                          // a whole frame (web)
```

**The app frame.** `AppShell` is the canvas with the app's navigation (a `NavRail`) on it and the module in an `AppShellInset` beside it. It owns whether the navigation is expanded: pass `defaultNavExpanded` from a cookie (so a server render draws the same width) and save it in `onNavExpandedChange`; the kit never touches storage. A module's header holds an `AppShellTrigger`, and anything inside reads the state with `useAppShell()`. `WorkspaceShell` (`./templates`) is that frame in one import, with a header (trigger, title, buttons), the module's sidebar and its body; its colours, canvas and corners are your theme's, so start from `defineTheme({ extends: themes.neutral, brand, tokens })`.

The phone has the same names from `@antfabric/ui-react-native`, minus what a phone has no use for (`Kbd`, `Tooltip`, `HoverCard`, `Breadcrumb`, `NavigationMenu`, `Menubar`, `NavRail`, `TitleBar`, `WebTopBar`, `AppMenuBar`, `TrayMenu`, `MessageActions`) and plus `SwipeRow` (root), `TabBar` and `MobileHeader` (`./shell`). Each component's page in the catalogue, and `platforms.<p>.import` in `/components.json`, give its exact import line.

**A navigation drawer on the phone.** `MobileHeader` takes a `leadingAction` (an `IconActionItem`, drawn before a main header's large title) and reports its press through `onAction`; a `Sheet` whose `SheetContent` is at `side="left"` slides in from the left edge, the screen's height:

```tsx
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody, registerIcons } from "@antfabric/ui-react-native";
import { MobileHeader } from "@antfabric/ui-react-native/shell";
import { Menu } from "lucide-react-native";

registerIcons({ Menu }); // once, at start-up

const [open, setOpen] = useState(false);

<MobileHeader title="Messages" leadingAction={{ key: "menu", icon: "menu", label: "Menu" }} onAction={(a) => a.key === "menu" && setOpen(true)} />
<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="left">
    <SheetHeader><SheetTitle>Workspace</SheetTitle></SheetHeader>
    <SheetBody>{/* the destinations */}</SheetBody>
  </SheetContent>
</Sheet>
```

It needs the outermost `ThemeProvider portalHost`, as every overlay does. Its backdrop, a drag towards its edge, Android's back and the ✕ close it. `side="right"` is the same panel from the right; left out, the phone draws its bottom sheet.

Things to know:

- **A component is its parts.** `<Dialog><DialogTrigger asChild><Button>Open</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>…</DialogTitle></DialogHeader>…</DialogContent></Dialog>`. Content is `children`: a Button's words, an `<Icon name="send" />` before them, a `<Kbd keys="Mod+Enter" />` after; a list is its item parts (`<SelectItem value="a">A</SelectItem>`). A field is a `Field` with `FieldLabel`, `FieldDescription` and `FieldError` around the control.
- **Events are the platform's.** On the web a press is `onClick(event)` and a menu row's is Radix's `onSelect(event)`; on the phone a press is `onPress()`, with no arguments. An `Input` or `Textarea` on the web has its element's `onChange(event)`; the phone's has `onChangeText(text)`. Never pass one handler to both platforms' props from a shared wrapper (`onClick={onPress}`).
- **Controlled or not.** A value the component owns is reported by `on<Prop>Change(next)`: `onValueChange`, `onCheckedChange`, `onOpenChange`, `onExpandedChange`, `onPressedChange`. It is controlled when you pass the value with its event: you own the state, and the component shows what you pass. Pass only the value and the component keeps its own state, starting from it. An overlay is `open`; a panel, rail or section that opens and closes is `expanded`.
- **A request is not a result.** A press that asks your app for something (send, retry, approve) shows a pending state until your props change or the handler's promise settles; the component never shows the outcome before you confirm it.
- **Props are the documented ones, plus the element's own.** On the web every part takes its element's props (`id`, `aria-*`, `data-*`, `ref`, `className`), spread on its root after the kit's own attributes, so your `aria-label` names the instance (`data-af-*` is the kit's). On the phone the pass-through is `testID` (the prefix of its parts' ids: `<testID>.<part>`), `nativeID`, `accessibilityLabel`, `accessibilityHint` and `ref`. An icon-only `Button size="icon"` is named by its `aria-label` (phone: `accessibilityLabel`).
- **Status is announced.** A component says its status through the page's announcer, not a live region: a test asserts the announcement, not `getByRole("status")`.
- **The full emoji set is opt-in.** `EmojiPicker` lists a small built-in set (about seventy emoji) unless you pass `emojis`. The full Unicode set (about 1,900 emoji in nine groups, with skin tones and Slack's shortcodes, from emojibase-data) is the entry `@antfabric/ui-core/emoji-data`, which no root imports, so an app that never names it carries none of it. Load it when the picker opens, so it stays out of your first bundle: `<EmojiPicker emojis={() => import("@antfabric/ui-core/emoji-data").then((m) => m.EMOJI_FULL)} categories={EMOJI_GROUPS}>`, with `EMOJI_GROUPS` (the nine groups) imported from the root of `@antfabric/ui-core`: a static import of the data entry would put the data back in your first bundle. An app that does not mind can import `EMOJI_FULL` and `EMOJI_GROUPS` from the entry and pass `emojis={EMOJI_FULL}`. `EmojiPickerLoading` shows until the loader settles. The data is bundled, never fetched, so it works offline and under a strict CSP. `emojiVersion` leaves out emoji newer than an OS's font; the phone guesses it from `ThemeProvider`'s `os` and `osVersion` unless you pass it. `searchEmoji`, `emojiSuggestions` and `replaceShortcodes` (root of `@antfabric/ui-core`) give the same search and `:shortcode:` handling to your own fields.
- **The Composer's `:` emoji list is yours to answer.** Typing `:` and two characters (at the start of the draft or after a space) calls `onSuggestionQueryChange(":", query)`, as `@` and `/` do; the Composer holds no emoji data. Answer it with core's helpers and pass the rows in `suggestions`: `setRows(trigger === ":" ? emojiSuggestions(searchEmoji(query, EMOJI_FULL)) : …)`, with `EMOJI_FULL` from `@antfabric/ui-core/emoji-data` (load it once, the first time `:` is typed, to keep it out of your first bundle) or your own set. Each row carries the glyph, the name and the `:shortcode:`; picking one puts the glyph in the draft. With `replaceShortcodes` (on by default), typing the closing `:` of a `:code:` your current rows hold puts its glyph in too; on the web one Backspace takes it back.
- **The Composer's field is rich text on the web and the desktop.** It shows bold, italic, lists, code, links and mention pills as they are typed (on Tiptap, a dependency of `@antfabric/ui-react` reached only by the `./chat` entry), while `value`, `onValueChange` and `onSend` stay the same markdown string RichText draws, so your store and server need no change. The field formats the selection itself: `onFormat(format, selection)` now tells you after the fact, and a format button no longer waits for you to change `value`. For your own buttons, shortcuts and pickers, pass `editorRef` and call its commands (`toggleBold()`, `setLink(href)`, `insertText(glyph)`, `insertMarkdown("@[Name](id) ")`, `getSelection()`…). `fieldRef` is the editable element now (an `HTMLElement`, not the `<textarea>`): code that read `selectionStart` or called `setSelectionRange` moves to `editorRef`. `maxLength` counts the markdown. The phone keeps its plain text field over the same markdown.
- **Icons are lucide names in kebab case**: `<Icon name="plus" />`. The kit registers only the icons it draws itself, so a name it does not use draws an empty box (and warns once in development) until you register it, once, at start-up: `registerIcons({ GitBranch, Rocket })` with the components from `lucide-react` (or `lucide-react-native`), or pass the component itself: `<Icon name={GitBranch} />`. Either way your bundle holds the icons you name, not all of lucide.

## 9. Strings

Every word the kit draws by itself (an aria label, "Not now", "Required", a counter) comes from a dictionary keyed by component id, in English by default. Override it for the whole tree with `strings` on the root (`AntFabricRoot`, `AntFabricProvider` or `ThemeProvider`), or for one instance with the component's own `strings` prop:

```tsx
<AntFabricRoot platform="web" scheme={scheme} strings={{ field: { required: "Obligatoire" } }} locale="fr">…</AntFabricRoot>
<Button strings={{ loading: "Envoi…" }} loading>Envoyer</Button>
```

A template is one string with `{name}` placeholders, or `{ one, other }` plural forms chosen by `count` in `locale`. `locale` also formats numbers, dates and sorting; `dir` is the reading direction. A nested provider merges its strings over its parent's, key by key. `KitStrings` (from `@antfabric/ui-core`) types every key; an unknown key is a type error. AntFabric's own wording is `antfabricStrings` from `@antfabric/ui-core/antfabric` (section 3).

**Check:** with the `strings` above at the root, a `FieldTag` with no words of its own (a required field's pill) reads "Obligatoire".

## 10. Versions

The three packages share one version, tagged in git as `v<version>`, with a `CHANGELOG.md` each. Pin the version you have tested, and keep core and the kits on the same one: the specs live in core and both kits read them. A rename or a removal is a major; a minor adds, a patch fixes. 2.0 broke 1.2 once: [`MIGRATION-2.0.md`](MIGRATION-2.0.md) is the upgrade guide, and [`MIGRATION.md`](MIGRATION.md) covers 0.1 to 1.2. Every push to the library's `main` publishes a new version from GitHub Actions: [`RELEASING.md`](RELEASING.md).

**Check:** `pnpm ls @antfabric/ui-core @antfabric/ui-react` (or `react-native`) prints one version for every package, and it is the one you tested.
