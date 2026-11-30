# Spike P0(e): Tailwind v4 CSS in Tauri 2 webviews

Date: 2026-11-26. Research only; nothing in the repo changed except this file.

## Verdict

Tailwind v4's compiled CSS works in every webview Tauri 2 can reasonably be asked to support, **if we state a floor** of WebKit 16.4 / Chromium 111 (Tailwind's own floor). Below that floor it does not degrade gracefully, it breaks (see "gaps"). Three platform consequences:

- **macOS**: Tauri's documented minimum (Catalina 10.15) is below the floor. WKWebView on Catalina tops out at WebKit 15.x. State macOS 12 Monterey (updated) or newer.
- **Windows**: WebView2 is evergreen Chromium, so Windows 10/11 is fine. Windows 7/8/8.1 (frozen at WebView2 109, per my recollection, not re-verified here) is below the floor. State Windows 10+.
- **Linux**: this is the real constraint. WebKitGTK must be >= 2.40 (about Safari 16.4). Ubuntu 22.04 and Debian 12 ship 2.50.x through updates, which passes. Ubuntu 22.04 *installs fresh from the release pocket with 2.36* until updated, which fails. State Ubuntu 22.04 (fully updated) / Debian 12 / Fedora current or newer.

No polyfill exists for `@property`. We avoid needing one by keeping the floor at Safari 16.4+, which supports it.

## What Tailwind v4 relies on

Tailwind documents the floor as **Safari 16.4, Chrome 111, Firefox 128** and says it depends on native CSS variables, native nesting (flattened by Lightning CSS), `color-mix()`, and native math functions. Its docs give no fallback advice beyond "avoid unsupported features". Source: https://tailwindcss.com/docs/compatibility

I compiled a test file with `tailwindcss@4.3.5` + `lightningcss-cli@1.33.0` (scratchpad `tauri-spike/`, output `out.css`, `low154.css`, `out2.css`, `low2.css`) and read the output:

- **Cascade layers**: `@layer properties; @layer theme, base, components, utilities;` wraps everything. Layers are not lowered by Lightning CSS (5 `@layer` rules remain when targeting Safari 15.4). Unlayered CSS (a product's own styles, a reset) beats all layered utilities, which matters for authoring.
- **`@property`**: 24 `@property --tw-*` rules in the sample (gradients, shadows, rings, border-style). They give `--tw-*` typed initial values so utilities that compose variables work.
- **Fallback for missing `@property`**: Tailwind emits `@layer properties { @supports ((-webkit-hyphens: none) and (not (margin-trim: block))) or ((-moz-orient: inline) and (not (color:rgb(from red r g b)))) { *, ::before, ::after, ::backdrop { --tw-…: initial-values } } }`. That is a feature-detected fallback for **Safari < 16.4 and Firefox < 128**: it declares the initial values on `*`. It does not replace `@property`'s inheritance control, but keeps gradients, shadows and rings rendering. So Tailwind itself carries a partial fallback for old Safari.
- **Opacity modifiers** (`bg-brand/50`) compile to `color-mix(in oklab, <colour> 50%, transparent)`. In 4.3.5 the output is two rules: a plain `background-color: var(--af-color-brand)` (full opacity, no alpha), then the same selector inside `@supports (color: color-mix(in lab, red, red))`. A webview without `color-mix` gets the **opaque** colour, not the translucent one: it renders, but wrong.
- **Gradients** `bg-linear-to-r`: interpolation `in oklab` is gated by `@supports (background-image: linear-gradient(in lab, red, red))`, so older engines get plain sRGB interpolation.
- **`oklch()`** appears only if the theme declares it (Tailwind's default palette is oklch; our tokens are not required to be). With `@theme inline { --color-x: var(--af-…) }` the oklch is ours to choose.
- **Nesting**: the v4 core output did not contain nesting in the sample; our own nested CSS is flattened by Lightning CSS (documented: https://lightningcss.dev/transpilation.html).

## Webview versions per platform

| Platform | Engine | Source of version | Notes |
|---|---|---|---|
| macOS | WKWebView, the OS's WebKit | Tauri: https://v2.tauri.app/reference/webview-versions/ | Tauri prerequisites say Catalina 10.15+: https://v2.tauri.app/start/prerequisites/ . Catalina's last Safari is 15.6.1 (below floor). Big Sur gets Safari 16.6, Monterey 17.6 (WebKit updates ship with Safari on those OSs; to verify on a real machine). |
| Windows | WebView2 (Chromium, evergreen) | same | Tauri says Win 7+ (prerequisites page says WebView2 preinstalled on Win 10 1803+ and 11). Win 7/8/8.1 stop at Chromium 109 (recollection; Microsoft page fetch did not confirm). |
| Linux | WebKitGTK via `webkit2gtk-4.1` | https://v2.tauri.app/start/prerequisites/ | Tauri states no minimum WebKitGTK version; its version table stops at 2.36 (Ubuntu 22.04 release pocket) and is stale. |

### Linux distros (the 4.1 ABI is Tauri 2's requirement; package `libwebkit2gtk-4.1-0`)

| Distro | WebKitGTK | Approx. Safari level | Source |
|---|---|---|---|
| Ubuntu 22.04, release pocket (fresh install) | 2.36.0 | ~15.4 | https://packages.ubuntu.com/search?keywords=libwebkit2gtk-4.1-0&searchon=names&suite=all&section=all |
| Ubuntu 22.04 with jammy-updates/security | 2.50.4 (all architectures) | ~26 | same |
| Ubuntu 24.04, release pocket | 2.44.0 (arm64 and other ports) | ~17.4 | same |
| Ubuntu 24.04 with noble-updates | 2.52.6 | newer than 26.0 | same |
| Ubuntu 26.04 | 2.52.6 | same | same |
| Debian 12 bookworm | 2.50.6 | ~26 | https://tracker.debian.org/pkg/webkit2gtk |
| Debian 13 trixie | 2.52.6 (security 2.54.3) | newer | same |
| Fedora 43 / 44 / 45 | 2.54.2 / 2.54.2 / 2.54.3 | newer | https://packages.fedoraproject.org/pkgs/webkitgtk/webkit2gtk4.1/ |

The Safari mapping is approximate. WebKitGTK stable branches ship every six months (https://webkitgtk.org/ release announcements) and follow Safari's engine of the same period: 2.36 (Mar 2022) is Safari 15.4-era, 2.40 (Mar 2023) is Safari 16.4-era, 2.42 is Safari 17.0, 2.44 is 17.4, 2.50 (Sep 2025) is Safari 26. I could not find a primary page that states the mapping; verify by reading `navigator.userAgent` and the feature checks below on a real machine. The 2.50 announcement itself does not state a Safari number (https://webkitgtk.org/2025/09/17/webkitgtk2.50.0-released.html).

Caveat: the numbers above are what distros ship in their repositories. Tauri apps on Linux use the system library, so users who never ran `apt upgrade` on Ubuntu 22.04 are on 2.36. A bundled .deb/.rpm declares a dependency but the dependency resolver accepts 2.36; AppImage bundles its own libs at build time (verify what Tauri's AppImage pulls in from the CI runner).

## Feature x engine

Legend: Y supported, N not supported, P partial. Versions are first-support, from WebKit's release notes and caniuse knowledge; where I fetched a source it is named.

| Feature | Safari 15.4 / WebKitGTK 2.36 | Safari 16.4 / WebKitGTK 2.40 | Safari 17.2+ / 2.44+ | WebView2 Chromium 109 | WebView2 Chromium 111+ |
|---|---|---|---|---|---|
| CSS variables | Y | Y | Y | Y | Y |
| Cascade layers `@layer` | Y (15.4) | Y | Y | Y (99) | Y |
| `@property` | **N** (Tailwind falls back to initial values on `*`) | Y (https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) | Y | Y (85) | Y |
| `color-mix()` | **N** (16.2) | Y (16.2; `currentcolor` inside it 16.4) | Y | **N** (111) | Y |
| Native nesting | N | P (16.5 shipped with the stricter syntax) | Y (17.2) | N (112/120) | P to Y (120 for relaxed syntax) |
| `oklch()` / `oklab()` | Y (15.4) | Y | Y | N (111) | Y |
| `linear-gradient(in oklab, …)` | N | Y (16.2) | Y | N | Y |
| Relative colour syntax | N | Y (16.4, per WebKit post) | Y | N | Y (119) |
| `:where()` / `:is()` | Y (14) | Y | Y | Y | Y |
| Logical properties | Y | Y | Y | Y | Y |
| `@supports` | Y | Y | Y | Y | Y |

Gap summary:

1. **Safari < 16.4 / WebKitGTK < 2.40 / WebView2 < 111**: `color-mix` and `@property` are missing. Tailwind's output still loads (everything sits behind `@supports` or is an ignorable at-rule) but opacity-modified colours render opaque and gradient/shadow/ring composition relies on the `*` initial-value fallback. This is a visible-but-not-fatal degradation, which is why a stated floor is enough rather than a polyfill.
2. **Cascade layers** are fine on every engine that can run Tailwind at all (Safari 15.4+). Layers cannot be lowered, but nothing in our floor needs it.
3. **Nesting** is the one Lightning CSS can always flatten, so it is not a gap if the build lowers it.
4. **`oklch`** is supported from Safari 15.4 and Chromium 111. Lightning CSS adds an RGB fallback for it.

## Mitigations

- **Lightning CSS lowering** (https://lightningcss.dev/transpilation.html): flattens nesting; evaluates `color-mix()` to a static colour **only when every input is known** (a literal, not `var()` or `currentcolor`); adds RGB fallbacks for `lab/lch/oklab/oklch`; rewrites logical properties to `:dir()` rules; converts media range syntax. It does **not** lower `@layer` (verified: 5 left after targeting Safari 15.4) and does **not** polyfill `@property` (24 left). Tested: with the target `safari 15.4` and a literal `oklch` token, `bg-brand/50` became a static `oklab(60% … / .5)`; with a `var(--af-color-brand)` token, the `color-mix` stayed, wrapped in `@supports`, over an opaque fallback.
- **Opacity modifiers on token colours.** Because our colours are `var(--af-…)` (themeable at runtime), Lightning CSS cannot fold `bg-brand/50`. On a floor-compliant engine it is fine; below the floor it is opaque. Because the floor already excludes those engines, banning is **recommended, not required**: it makes the kit independent of `color-mix` and lets us lower the floor later. Where an alpha is needed, define it as a token (`--af-color-surface-scrim`) with the alpha in the value.
- **Tailwind's own fallbacks**: the `@layer properties` `@supports` block (Safari < 16.4, Firefox < 128), the opaque rule before every `color-mix` rule, and the sRGB gradient before `in oklab`. These make failure soft but not correct.
- **Minimum distro**: see below.

## Minimums to state

| Platform | State this | Why |
|---|---|---|
| macOS | macOS 12 Monterey or newer, system updated (WebKit 16.4+) | Catalina is stuck on Safari 15.6.1. Big Sur (Safari 16.6) works if updated; not stated as a promise. |
| Windows | Windows 10 (supported releases) and 11, WebView2 Evergreen Runtime | Chromium >= 111 guaranteed on supported Windows; Win 7/8/8.1 excluded. |
| Linux | WebKitGTK >= 2.40 with the 4.1 ABI. In practice Ubuntu 22.04 fully updated (2.50), Ubuntu 24.04, Debian 12, Fedora 43+ | A fresh Ubuntu 22.04 reports 2.36 until updates are applied. |

Ask the Tauri app to check the webview version at start-up on Linux (`webkit2gtk` API `webkit_get_major_version / minor`) and show an "update your system" message below 2.40.

## Build settings

Tailwind v4's CLI and Vite plugin run Lightning CSS themselves; set the target in the build config:

```jsonc
// package.json (browserslist is read by Lightning CSS via Vite/PostCSS only; set targets explicitly in Vite)
"browserslist": ["safari >= 16.4", "chrome >= 111"]
```

```ts
// vite.config.ts, for the desktop app (Tauri)
import { browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";
export default {
  css: {
    transformer: "lightningcss",
    lightningcss: { targets: browserslistToTargets(browserslist("safari >= 16.4, chrome >= 111")) },
  },
  build: { cssMinify: "lightningcss", target: ["safari16.4", "chrome111"] },
};
```

WebKitGTK has no browserslist name; use `safari 16.4` for it (2.40). Do not lower the target below `safari 16.4`: it buys only the `color-mix` folding for literal colours and costs larger CSS, and nothing can polyfill `@property`.

## Authoring rules for the class scanner

1. No opacity modifiers on token colours (`bg-brand/50`, `text-fg/70`, `border-line/40`). Use a token that carries the alpha. Literal one-off colours may use them (Lightning CSS folds them).
2. Do not rely on `color-mix()` in our own CSS with `var()` inputs; the same applies to relative colour syntax (`rgb(from var(--x) r g b / .5)`).
3. Prefer `@theme inline` tokens that resolve to `var(--af-…)`, so theme overrides at runtime work and nothing is baked at build time.
4. Keep our own unlayered CSS to a minimum; it beats every Tailwind layer. Put product styles in `@layer components`.
5. Avoid the bleeding-edge utilities Tailwind lists as opt-in (`field-sizing`, `@starting-style`, `text-wrap: balance`, per https://tailwindcss.com/docs/compatibility) unless the surface can lack them.
6. Logical properties (`ms-*`, `ps-*`) are fine on every engine in scope.
7. Gradients: accept the sRGB fallback on older engines, or set `bg-linear-to-r/srgb`.

## What remains to verify on real machines

- **Quick local check done, partly.** The compile and Lightning CSS lowering were run here and the outputs inspected. I did **not** open the CSS in Safari: this Mac runs Safari 27.2, far above the floor, so it proves nothing about the floor.
- macOS 12 and 13 machines (or VMs): the WKWebView's `navigator.userAgent`, `CSS.supports("color","color-mix(in oklab, red, blue)")`, and `CSS.registerProperty`. Also whether Big Sur's WebKit gets the 16.4 features through Safari updates.
- Ubuntu 22.04 fresh and updated, Ubuntu 24.04 fresh, Debian 12, Fedora current, on amd64 and arm64: the actual `webkit2gtk-4.1` version, and that Tauri renders the kit (including hardware-acceleration / DMA-BUF issues that are a separate class of bug).
- What the Tauri AppImage and .deb dependency metadata do on a stock Ubuntu 22.04.
- Windows 10 oldest supported build with the Evergreen Runtime, and Windows 11: the Chromium version.
- A screenshot comparison of one rendered page (the token-opacity cases, gradients, shadow, ring) on WebKitGTK 2.40 against 2.50 to confirm the `@property` fallback in practice.
- The WebKitGTK to Safari mapping, with a primary source or a measured feature probe.
- WebView2 Win 7/8 end of support (Chromium 109): confirm with Microsoft's lifecycle page.
