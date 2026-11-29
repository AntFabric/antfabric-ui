# 2.0 pilot gate

26–27 November 2026 · branch `feat/2.0` at `531165a` (plus the device fixes below) · plan: `~/.claude/plans/see-my-goall-is-floating-allen.md`

## Verdict

**Go for P2 and P3.** Five of the seven criteria are met, and one more is met with a reason. The bundle-size criterion is not met yet. Its cause is that the kit currently ships two styling systems side by side, and the fix is to finish converting the other components. The criterion is re-measured at the end of P3.

| # | Criterion | Result |
|---|---|---|
| 1 | `~look` equals 1.2 for Button, Input, Separator | **Met.** Button and Separator match 1.2 in every state, OS and theme. Separator is compared against Divider's baseline. Input composed in Field matches TextField and FormField added together. |
| 2 | Behaviour checks pass with zero todos | **Met.** Keys, modal focus, hand-off, pending, handler-only and focus checks all pass. `reports/generic.json` gained no todos. |
| 3 | Overlay code at least 35% smaller | **Met for each component; not yet overall.** Select: 493 → 313 lines (−37%), plus a 99-line spec. Dialog with the focus and layer code it used: −35%. Dialog and AlertDialog together: +13%, since AlertDialog is new and replaces a `kind` prop. `focus.ts`, `roving.ts` and `layer.tsx` (509 lines) stay until the last 1.2 user is converted in P3. |
| 4 | Gzip per entry within +15% of 1.2.0 | **Not met yet** (see "Bundle size"). One web component is 47–57% *smaller* than 1.2. A whole entry is 9–32% larger. |
| 5 | `pnpm check` at most 2× today | **Met.** 127 s, against 143 s at P0. |
| 6 | Phone kit verified on iOS and Android | **iOS met, Android not run.** Checked on the iOS Simulator (iPhone 18 Pro, iOS 27, Expo Go) in light and dark, antfabric and neutral. Three device findings were fixed and re-checked on the simulator. Android needs a device or emulator. |
| 7 | One MISSING_COMPONENTS dialog and anchored popover rebuilt | **Dialog met; Popover is P3.** The Dialog rows of sections 2, 4, 6 and 7 are closed. Popover's `Anchor` lands with the overlays stream in P3. |

## What the pilot built

- **Button** (both kits): `asChild` through Radix Slot; `loading` with the pending contract kept.
- **Separator** (replaces Divider) and **Label**, both new standard names.
- **Input**, **InputGroup** and **Field** (replace TextField and FormField), in both kits.
- **Select**, as Radix parts on the web and a vendored rn-primitives sheet on the phone. Search on the phone stays as `SelectSearch` until Combobox.
- **Dialog** and **AlertDialog**, as Radix parts on the web and a bottom sheet on the phone. The confirm dialog is now AlertDialog.
- **The phone kit draws from the same specs as the web** (`packages/core/src/variants/*`) through Uniwind 1.14. Every phone hash for the leaf components stayed byte-identical.
- **The 2.0 authoring guide (since merged into `AUTHORING.md`):** the pattern later components follow, with section 11 covering the phone.
- **Build:** each source file is kept as its own module in `dist`, so an app's bundler drops what it doesn't import. A Button-only app is 168 KB minified (it was 537 KB on the branch and 454 KB at 1.2.0).

## The look

- **47 snapshot or `~look` acceptances** were added to `reports/parity.json`. Each one names an audit finding, a MISSING_COMPONENTS row or a rename. By component: select 10, pagination 10, form-field 7, dialog 4, button 3, empty-state 3, toast 2, field 2, and one each for sheet, table, text-field, context-menu, workspace-switcher and divider.
- **Visual changes worth knowing about:**
  - **Select:** the washed row in an open list follows keyboard focus (Radix's `data-highlighted`), not a drawn "active" row.
  - **Pagination:** the page-jump Select on the web is no longer searchable past twelve pages. Combobox brings search back in P3.
  - **Field:** inside dialogs and sheets, a field's accessible name now comes from its `FieldLabel`. This was accepted as a rename.
- **New theme roles** that keep antfabric's and neutral's looks apart without component tokens: `rounded-action`, `font-action`, `h-action-sm|md|lg`, `h-field-md`, `opacity-hint`, `tracking-wide`, and `bg-inverse-primary-hover` (one reader so far, against the rule of two).

## Bundle size

App bundles built with esbuild (minified, then gzip -9) from packed tarballs of 1.2.0 and 2.0.0, with react, react-native and lucide external. Uniwind was not external, so the phone figures include its runtime, which an app installs anyway.

| Entry | Everything from the entry | One component |
|---|---|---|
| react `.` | 149.0 → 195.9 KB (+31.5%) | 98.3 → 42.6 KB (−56.7%) |
| react `./data` | 268.2 → 308.7 KB (+15.1%) | 207.4 → 109.9 KB (−47.0%) |
| react `./shell` | 117.7 → 128.2 KB (+9.0%) | 102.0 → 107.8 KB (+5.7%) |
| react `./chat` | 109.7 → 120.3 KB (+9.7%) | 106.5 → 116.7 KB (+9.6%) |
| react-native `.` | 132.5 → 175.0 KB (+32.1%) | 91.6 → 117.1 KB (+27.9%) |
| react-native `./data` | 206.9 → 244.5 KB (+18.2%) | 174.2 → 123.5 KB (−29.1%) |
| react-native `./shell` | 100.6 → 120.5 KB (+19.8%) | 93.2 → 111.9 KB (+20.0%) |
| react-native `./chat` | 100.4 → 132.7 KB (+32.1%) | 97.4 → 129.2 KB (+32.6%) |
| core `.` | 98.8 → 107.9 KB (+9.3%) | 35.1 → 22.8 KB (−35.0%) |

- **Why the whole entries grew:** the kit ships both systems at once. The 1.2 recipe engine, `focus`, `roving`, `layer` and their component tokens serve the roughly 85 components not yet converted. The 2.0 layer (tailwind-merge with its config, the semantic layer, Radix and the vendored primitives) serves the new ones. P3 and P4 remove the first set.
- **Phone, one component:** the extra weight is Uniwind's runtime plus tailwind-merge. Pass Uniwind as external in the next measurement, and check whether the phone needs tailwind-merge at runtime or only for overrides.
- **Next measurement:** at the end of P3, against the same +15% target.

### Decision: the budget is per component (owner, 28 November 2026)

Criterion 4 is read per component, not per whole entry. An app imports a few components, so the gate measures what an app imports: **Button alone** and **a typical screen's set** (Button, Input, Dialog, Select, Card, Avatar, Badge, DropdownMenu; 1.2.0 spells Input and DropdownMenu `TextField` and `Menu`), each within **+15% gzip of 1.2.0**. Whole-entry sizes are reported by `pnpm verify:packages`, not failed.

`scripts/verify-packages.mjs` enforces it (`V12` holds the 1.2.0 numbers, `BUDGET_RATIO` is 1.15). 1.2.0 was measured once from npm in a scratch directory with the same bundler options (esbuild, minified, `platform: neutral`, gzip -9, react, react-native and lucide external; Uniwind inside the phone's).

| Import | 1.2.0 (gzip) | Ceiling (+15%) | 2.0 now |
|---|---|---|---|
| react, Button | 96.2 KB | 110.6 KB | 42.8 KB (−55.5%) |
| react, screen set | 109.1 KB | 125.5 KB | 103.2 KB (−5.4%) |
| react-native, Button | 89.9 KB | 103.4 KB | 74.1 KB (−17.6%) |
| react-native, screen set | 98.8 KB | 113.6 KB | 87.2 KB (−11.7%) |
| react, whole root (reported) | 145.7 KB | none | 250.8 KB |
| react-native, whole root (reported) | 129.8 KB | none | 168.5 KB |

**Under this reading criterion 4 is met.** The whole roots are 72% and 30% larger, for the reason given above, and fall as P3 and P4 remove the 1.2 engine.

**The descriptions waste:** core's root imported `descriptions` (about 81 KB minified, token prose for docs and tools) through `recipe-override.ts`, so every kit root bundled it. It now ships from `@antfabric/ui-core/descriptions` (the naming grammar from `@antfabric/ui-core/naming`), and `verify:packages` proves no root reaches either. That took about 22 KB gzip off each whole root (react 273.2 to 250.8 KB, react-native 190.5 to 168.5 KB).

## Found on the iOS Simulator

| Finding | Status |
|---|---|
| The overlay host was a sibling in the app's layout: a sheet's scrim covered only a strip, and the page lost that height. | Fixed in `packages/react-native/src/theme.tsx` (the host is absolute-fill and lets touches through). |
| Select's phone sheet drew inline under the trigger instead of over the screen. | Fixed: with a host, `SelectContent` renders into it over a full-screen scrim that closes on tap. A hosted Select opens from its trigger, not from `open` alone (the primitive needs the trigger's position). Checked on the simulator. |
| A form dialog's field sat flush against the first button. | 1.2 drew no gap there either, so this is an old flaw rather than a regression. A 28pt gap (the description's) is added to the phone form dialog only, and accepted in `parity.json` (`dialog/mobile#neutral`). **Owner decision:** keep it, or revert to 1.2's flush layout. Checked on the simulator. |
| Uniwind 1.14 writes `px` inside `rgba()` shadows, so a device draws none. | Worked around: token shadows are passed as styles. Report it upstream. |
| antfabric's titles look thin. | Not a kit bug: Satoshi isn't in the repository (licence), so the app has to ship it. Neutral's Geist draws correctly. |

## Still to do

- **Android:** check the phone kit on an Android emulator or device.
- **Tauri on Windows and Linux:** check WebView2 and WebKitGTK 2.40 or newer on real machines (`reports/spikes/tauri-webviews.md`).
- **Catalogue:** an open Radix Select blocks scrolling and clicks on the page. Catalogue pages that show an open Select need open-state pictures in an isolated frame, or closed previews. This belongs to P7.
- **Figma:** re-sync the variables from the new names (P1 carry-over).
- **Deferred to P3:**
  - Combobox (search on the web);
  - the password show/hide state;
  - `onSubmit`, the "copied" announcement and IME handling on Input;
  - Popover `Anchor`.
