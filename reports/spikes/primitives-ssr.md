# Spike P0(c)+(d): Radix and @rn-primitives under `pnpm check`

Versions: `radix-ui` 1.8.1 (unified package, MIT, 105 KB unpacked, depends on the per-primitive `@radix-ui/*`), `@rn-primitives/*` 1.5.2 (portal 1.5.3), React 19.1.10, happy-dom 20.0.11, Node 26.13. All code is in `spikes/primitives/`; nothing under `packages/` or `reports/*.json` was touched. Dev dependencies were added to `apps/catalogue/package.json` (and the lockfile); the spike resolves them through a `node_modules` symlink that git ignores.

Scripts (from `spikes/primitives/`):

| Script | Answers |
|---|---|
| `npx tsx ssr.tsx [print]` | Q1, server markup |
| `npx tsx dom.tsx [--stubs]` | Q2, happy-dom checks |
| `RNP_BUILD=native\|web npx tsx --import ../../apps/catalogue/scripts/native.mjs --import ./rnp-hooks.mjs native-probe.tsx` | Q3, resolution |
| `RNP_BUILD=native\|web npx tsx --import ../../apps/catalogue/scripts/native.mjs --import ./rnp-hooks.mjs ssr-native.tsx [print]` | Q3, phone server render |
| `node vite-probe/build.mjs [--no-fix]` | Q3, what Vite picks |

## Q1. Radix on the server, drawn open through an inline portal

Yes, all six. With Radix's own `Portal` the server render has the trigger only (content missing, as expected). With `PortalContext = false` our `*Portal` part renders its children in place, and `renderToString` includes everything. Markup is byte-identical across repeated renders in one process, including after other renders (ids restart at `«R0»` for every `renderToString`, so no counter drift). No React warnings.

| Component | Real Portal | Inline, open | Stable | Roles / ARIA / data-state | Workaround |
|---|---|---|---|---|---|
| Dialog | trigger only | content + overlay | yes | `role=dialog`, `aria-labelledby`/`describedby` ids, `data-state=open`, trigger `aria-expanded=true aria-controls` | none |
| AlertDialog | trigger only | content + overlay | yes | `role=alertdialog`, `data-state=open` | none |
| Popover | trigger only | content | yes | `role=dialog`, `data-state=open`, `data-side/align` | popper wrapper style, see below |
| DropdownMenu | trigger only | menu, items, separator | yes | `role=menu`, `menuitem`, `aria-disabled`+`data-disabled`, `aria-orientation` | popper wrapper style |
| Select | trigger + hidden `<select>` | listbox, options | yes | `role=combobox` / `listbox` / `option`, `data-state=checked` on the chosen option | trigger text, popper wrapper style, see below |
| Tooltip | trigger only | tooltip | yes | `role=tooltip`, `aria-describedby`, `data-state=instant-open` | popper wrapper style |

Findings that matter for the design:

- **Ids.** `radix-«R0»` style (React `useId`, uppercase `R` on the server, lowercase `r` once mounted). Server hashes are fine without folding. Mounted hashes (the `@mounted` pass) are covered by `foldUseIds`, whose regex `«r[0-9a-z]+»` already matches inside `radix-«r0»`. Select's item ids are long (`«R1aj»`) but deterministic.
- **Popper wrapper.** Popover, DropdownMenu, Select (popper position) and Tooltip render `<div data-radix-popper-content-wrapper style="position:fixed;left:0;top:0;transform:translate(0,-200%);min-width:max-content">` on the server: the content sits off-screen until floating-ui measures. For the catalogue's inline mode to be visible and for the hash to be stable, `AntFabricRoot portal={false}` should also set an attribute (say `data-af-inline`) that our CSS uses to override the wrapper: `[data-af-inline] [data-radix-popper-content-wrapper]{position:static!important;transform:none!important}`. The hash is taken over resolved declarations, so this must go through the CSS cascade resolver the plan adds (or be an inline `style` on our `*Content`).
- **Select trigger is empty on the server.** `Select.Value` is filled by the selected item's text portalled in an effect, so the server trigger shows nothing (not even the placeholder when a value is set). Fix in our `SelectValue`: when the value is known, pass its label as children (`<Select.Value>{label}</Select.Value>`; verified: text is then drawn on the server). The kit would need a value-to-label lookup from its items, which a data-driven `Select` already has.
- **Dialog inline.** Overlay renders with `pointer-events:auto`, content has `tabindex=-1` and no `aria-hidden` siblings (that is an effect). Fine for the snapshot; on the client an inline modal sets `pointer-events:none` on `body`, so the catalogue's Stage should render inline modals with `modal={false}` or accept it in the rerender pass (it passed, see Q2).
- `aria-selected` on the checked Select option is `false` on the server (Radix sets it only for the focused item). It is Radix's behaviour; just snapshot it.

## Q2. Radix in happy-dom (rerender pass)

Set-up as `apps/catalogue/scripts/rerender.tsx` (GlobalRegistrator, no animation frames, reduced motion, `IS_REACT_ACT_ENVIRONMENT`). Every check was run for the real Portal (content in `document.body`) and for the inline portal.

| Check | Portal | Inline | Needs |
|---|---|---|---|
| Dialog: opens on click, focus moves into content, Tab wraps from last to first, Esc closes, focus returns to the trigger | pass | pass | nothing |
| AlertDialog: same | pass | pass | nothing |
| Popover: opens, focus moves in, Esc closes, focus returns to trigger | pass | pass | nothing |
| DropdownMenu: `pointerdown` opens, ArrowDown, ArrowDown moves focus item 1 then 2, Enter fires `onSelect` | pass | pass | nothing (items work without pointer-capture stubs) |
| Select: ArrowDown on the trigger opens, ArrowDown moves, Enter selects | pass | pass | nothing |
| Select: `pointerdown` opens, pointer move/up on an option selects | **fail** | **fail** | `Element.prototype.hasPointerCapture` (Radix calls it on pointerdown) |
| Tooltip: opens on focus, closes on Esc | pass | pass | nothing |
| Tooltip: opens on `pointermove` after `delayDuration` | pass | pass | wait inside `act` (the delay timer), no stub |

happy-dom 20.0.11 already provides `ResizeObserver`, `IntersectionObserver`, `scrollIntoView` and `PointerEvent`. `getBoundingClientRect` returns zeros, which Radix tolerates (no stub needed; content stays at the zero position).

Stubs to add to `rerender.tsx`, all that was needed:

```ts
const proto = Element.prototype as any;
proto.hasPointerCapture ??= () => false;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
```

`--stubs` in `dom.tsx` also installs `ResizeObserver` and `scrollIntoView` fallbacks as insurance; with them every check passes (16/16); without any stub 14/16 pass. Not covered by this spike: Radix `Toast` (not used), hover-card, nested submenus, typeahead, `DirectionProvider` with `dir=rtl`, and the real `HANDOFF_CASES` / `focusables` interplay in `rerender.tsx` (the focus-return behaviour passed in isolation).

## Q3. @rn-primitives on the phone kit

### Which build is resolved

| Where | Resolution | Result |
|---|---|---|
| Node (`tsx` + `native.mjs`, i.e. `pnpm check`) | `exports` `import` -> `dist/index.mjs` -> `./dialog`: the **native** build (`dialog.mjs`). Node ignores `.web.*`. | Cannot load as shipped (see below) |
| Vite (catalogue; `resolve.extensions` starts with `.web.mjs`) | `./dialog` -> `dialog.web.mjs`: the **web** build | Imports `@radix-ui/react-*`; 450 KB bundled for Dialog + Select alone |
| Metro (the real phone app) | native build | n/a |

So the **catalogue's phone tab exercises Radix (through react-native-web), not native code**, while `pnpm check` (Node) would exercise native code. The two kits' phone renders would therefore differ in structure between the catalogue and the check unless Vite is made to prefer the native build or the primitives are vendored.

Two blockers in the published `dist`, both found by trying:

1. **JSX is shipped unpreprocessed** in `dist/*.js` and `dist/*.mjs` (tsup `jsx: preserve`). Node fails with "The JSX syntax extension is not currently enabled"; Vite/rolldown fails with `PARSE_ERROR Unexpected JSX expression` (reproduced with `node vite-probe/build.mjs --no-fix`). Metro handles it; nothing else does. The spike's workaround is a 10-line load hook (`rnp-hooks.mjs`) and a 10-line Vite `transform` plugin (`vite-probe/build.mjs`) running esbuild's `jsx` loader over `@rn-primitives/**`.
2. **Extensionless relative imports** (`export * from "./dialog"`) in `.mjs`, which Node ESM cannot resolve. The same hook adds the extension (`.web.mjs` first only when `RNP_BUILD=web`).

With both hooks, all seven packages import under `react-native` = react-native-web in both builds.

### Server render (PortalHost, open, inline)

| Component | Native build, PortalHost | Native, inline | Web build, PortalHost | Web, inline |
|---|---|---|---|---|
| Dialog (`open` prop exists) | trigger only | **content drawn** (`role=dialog`, title, body) | trigger only | **content drawn** (Radix) |
| Popover | trigger only | trigger only; `forceMount` on Portal and Content draws it | trigger only | trigger only; `forceMount` draws it |
| DropdownMenu | trigger only | trigger only; `forceMount` draws it (`role=menu`, `menuitem`) | trigger only | trigger only; `forceMount` draws it |
| Select | trigger shows the value | trigger only; `forceMount` draws list + options | trigger, **empty text** | **nothing, even with `forceMount`** (Radix Select content is closed; the wrapper has no `open` prop) |

Why: the portal renders into a `PortalHost` through a zustand store set in an effect, so nothing reaches the host on the server. And, unlike Dialog, **`Select.Root`, `Popover.Root` and `DropdownMenu.Root` have no `open` / `defaultOpen` prop on the phone** (only `onOpenChange`); open state is internal, set by the Trigger's press. Native `Portal` also returns null until the trigger has been measured (`triggerPosition`, set in `onLayout`), so a server render cannot draw them open without `forceMount` on every part. `forceMount` works in the native build; in the web build Select ignores it.

### Size and licence (npm, unpacked)

| Package | Version | Unpacked | Licence | Depends on |
|---|---|---|---|---|
| dialog | 1.5.2 | 39 KB | MIT | `@radix-ui/react-dialog`, hooks, slot, types |
| select | 1.5.2 | 63 KB | MIT | `@radix-ui/react-select`, hooks, slot, types |
| popover | 1.5.2 | 40 KB | MIT | `@radix-ui/react-popover`, hooks, slot, types |
| dropdown-menu | 1.5.2 | 83 KB | MIT | `@radix-ui/react-dropdown-menu`, hooks, slot, types, utils |
| slot | 1.5.2 | 19 KB | MIT | none |
| portal | 1.5.3 | 9 KB | MIT | `zustand` |
| hooks | 1.5.2 | 31 KB | MIT | types |
| types | 1.5.2 | 8 KB | MIT | none |

The native files themselves are small: `dialog.mjs` 4.6 KB, `popover` 6.2 KB, `select` 9.1 KB, `dropdown-menu` 12.4 KB (33 KB of JSX for the four, against 28 KB for the four `.web.mjs`). Each package depends on `@radix-ui/*` for its web build, so a phone kit that depends on them also pulls Radix into every Expo app's install (and into the Metro web bundle).

## Recommended inline-portal design

1. `AntFabricRoot portal={false}` (web) provides `PortalContext = false`; the default is `true`. Each kit's `src/primitives/<name>.ts` exports `Portal` as `portal ? Radix.Portal : Fragment`, exactly the `inline()` helper in `web-primitives.tsx`. This is the only layer that knows about it; components import the part from the primitive.
2. The same root sets `data-af-inline`, and the kit's CSS neutralises `[data-radix-popper-content-wrapper]` (static, no transform) under it, so inline overlays sit in the Stage and the resolved declarations are stable.
3. `Select` takes the item label from its data and passes it as `Select.Value` children, so the trigger draws on the server.
4. Controlled `open` is how overlays are drawn open (Dialog, AlertDialog, Popover, DropdownMenu, Tooltip, Select all accept `open` on the web). Keep `forceMount` out of the web design.
5. Phone: the same context in the phone root; `Portal` becomes a Fragment, and every overlay part is passed `forceMount` when inline (works in the native build). Because Select/Popover/DropdownMenu have no `open` prop, drawing them open in Stage needs `forceMount`, not state.
6. happy-dom: add the three pointer-capture stubs above to `rerender.tsx`; nothing else.

## Vendor recommendation (phone kit)

**Yes: vendor the native builds into `packages/react-native/src/primitives/`, do not depend on `@rn-primitives/*`.** Reasons:

- The published packages cannot be loaded by Node or Vite without a JSX transform and an extension resolver; the plan's check runs under Node, and the catalogue under Vite.
- A dependency means Vite picks the web build (Radix inside the phone tab) while Node picks the native one, so neither render is the phone's. A vendored native-only copy makes both draw the code Metro runs.
- A dependency pulls `@radix-ui/*` and `zustand` into every Expo install for no use there.
- The code needed is small: slot (19 KB), portal (9 KB), the hooks actually used (a subset of 31 KB) and four components of 4.6 to 12.4 KB each. MIT permits it; keep each file's copyright header and add a `NOTICE` entry.
- It also lets the kit add an `open` / `defaultOpen` prop to Popover, Select and DropdownMenu (a few lines each), which is what makes them drawable open without `forceMount`.

Practicalities: copy from the upstream TypeScript source (react-native-reusables monorepo, tag 1.5.x), not from `dist` (compiled output with JSX preserved and no types); drop every `.web.*` file; pin the upstream tag in a comment; the plan's import rule changes to "vendored primitives only under `src/primitives/**`" with the Text/Pressable already the kit's. Cost estimate: about half a day for the four plus slot and portal, plus the `open` prop. Re-sync is manual (upstream moves slowly: 1.5.2 now).

If vendoring is rejected: depend on the packages, add the JSX transform to `native-hooks.mjs` and to `astro.config.mjs` (`vite.plugins`), add an `.mjs`-extension hook for Node, force `.web.*` off for `@rn-primitives` in Vite, and accept `forceMount`-only open drawing.
