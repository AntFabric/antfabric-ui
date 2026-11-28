# Authoring a 2.0 component

How to convert a 1.2 component to 2.0, written from the reference slice (Button, Separator, Label). Copy those files; this page says why
they are the way they are. `AUTHORING.md` still holds for everything 1.2 that is not converted yet.

## 1. Files

| What | Where | Reference |
|---|---|---|
| The spec (one per component, both kits read it) | `packages/core/src/variants/<category>/<id>.ts`, listed in `packages/core/src/variants/index.ts` (`variantSpecs`) and exported from `packages/core/src/index.ts` | `variants/actions/button.ts` |
| Web and desktop | `packages/react/src/components/<category>/<id>.tsx`, exported from the category `index.ts` | `actions/button.tsx` |
| Phone | `packages/react-native/src/components/<category>/<id>.tsx`, same exports | `actions/button.tsx` |
| Behaviour | Radix only through `packages/react/src/primitives/<name>.ts`; rn-primitives only through `packages/react-native/src/primitives/` | `primitives/slot.ts`, `separator.ts`, `label.ts` |
| Docs | `packages/docs/src/components/<category>/<id>.ts` (schema v2), listed in `components/index.ts` | `actions/button.ts` |
| Baseline of the 1.2 look | `reports/look-1.2.json` | `slotNames`, `renamedFrom` |

A renamed component (Divider → Separator) deletes the old files, recipe, docs and exports in the same change; there are no aliases.
Every kit file that drew the old API moves to the new one in that change too (`grep -rn "<Button\b" packages/*/src`).

## 2. The spec

```ts
export const buttonSpec = {
  slots: { button: "…", "button-icon": "…", "button-spinner": "…", "button-shortcut": "…" },
  variants: { variant: { primary: { button: "…" }, … }, size: { sm: { button: "…", "button-icon": "…" }, … } },
  defaultVariants: { variant: "primary", size: "md" },
} as const satisfies VariantSpec;
```

- A slot's key is the `data-slot` it draws. The root's is the component id (`button`); every other is `<id>-<part>` (`button-icon`).
- Variant names and values equal the root part's documented `enum` / `boolean` props exactly (`pnpm check recipes` holds it).
- **Semantic utilities and the 4px scale only.** No arbitrary value (`h-[13px]`, `[background:var(--x)]`); the only brackets allowed hold a
  CSS-wide keyword (`leading-[inherit]`, `[font-style:inherit]`) or one of `none`, `auto` and `transparent` (`[background:none]`,
  `[outline:none]`: the reset a native `<button>` or `<input>` needs, which keeps 1.2's declaration exact; `KEYWORD` in `class-checks.ts` is
  the rule). If no utility says it, the vocabulary is missing a role: see section 7.
- Platform and OS differences are variants, never code: `desktop:` `mobile:` `mac:` `windows:` `linux:` `ios:` `android:`, and `dark:`.
- States are CSS variants: `hover:` `active:` `focus-visible:` `disabled:` (each also matches `[data-af-force~=<state>]`, which `Stage`
  writes to force a state), plus Tailwind's attribute ones (`aria-busy:`, `data-[state=open]:`).
- Motion is the kit's: `transition-control` (1.2's pressable transition), `duration-*`, `ease-*`. Never Tailwind's `transition` defaults.
- A size without its line height is `text-size-<role>` (`text-size-caption`); `text-<role>` sets both.
- Never `bg-x/50`, `color-mix`, the default palette, `@container` or `sm:` breakpoints (`pnpm check literals` fails them).

The kit turns it into classes once: `const button = defineVariants(buttonSpec, { merge: cn })`, then `button({ variant, size })` gives a
string per slot.

## 3. Parts and `data-slot`

- Every element that is a part draws `data-slot="<slot>"`. A wrapper that is not a part (a label span, a Radix wrapper) draws none.
- Parts the app passes as children (an `<Icon>`, a `<Kbd>`) are styled through `PartClasses` (`src/lib/part-classes.tsx` in each kit):
  the component provides `{ icon: { slot, className } }` and the child reads it. A child outside such a component draws as before.
- On the phone `data-slot` is `slotProps(slot)` (`dataSet` on React Native Web, nothing on a device); the `testID` stays `partId(...)`.

## 4. Props

Web root:

```tsx
export interface ButtonProps extends ComponentProps<"button"> {
  children?: ReactNode; variant?: ButtonVariant; size?: ButtonSize; asChild?: boolean; loading?: boolean;
  disabled?: boolean; type?: "button" | "submit" | "reset"; className?: string; style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLButtonElement>; strings?: Partial<KitStrings["button"]>;
}
```

- **Native props spread.** Extend the element's (`ComponentProps<"button">`) or the primitive's (`ComponentProps<typeof Primitive.Root>`)
  props and spread `...props` onto the root last-but-one; `RootProps` and `styles` are gone.
- **Redeclare every documented prop** in the interface body, even when the base has it: `pnpm check code` reads the body only.
- **`asChild`** where the root is one element: `const Comp = asChild ? Slot.Root : "button"`, and with `asChild` pass `children` through
  untouched (no label span, no spinner). Phone: `Slot` from `primitives/slot`.
- **`className` per part**: the root merges `cn(classes.<root slot>, className)`. A primitive's other parts take their own `className`
  (they are children) or none (drawn inside from the spec). Only pattern components take `classNames`.
- **Events per platform**: the web's are the DOM's (`onClick`, called with the event); the phone's are React Native's (`onPress`, called with
  no args). Document each with `platforms`. Never pass a handler straight through (`onClick={onPress}`): wrap it.
- **Text is `children`** (`label` is gone); icons are `<Icon>` children; a shortcut is a `<Kbd keys>` child; `full` is
  `className="self-stretch w-full"` on both kits (the kit's own 1.2 phone components still pass `style={stretch}`, `src/lib/layout.ts`).
- Kit behaviour stays the kit's: `loading` keeps `aria-busy`, `aria-disabled`, `announce(s("loading"))` and the blocked click.

## 5. Strings and icons

- Words the component owns come from `useStrings("<id>", strings)` as before (`packages/core/src/strings/<category>.ts`).
- `Icon` takes `className`; inside a part it reads its slot and classes from `PartClasses` and writes only `stroke-width` (and `color`)
  inline. Icon names still come from the kit's registry (`src/lib/icons.ts`).

## 6. Docs v2

```ts
{ id: "button", kind: "primitive", props: {}, parts: { root: { slot: "button", element: "button",
  primitive: "radix-ui#Slot.Root", required: true, description: "…", props: { children: { type: "node", sample: "Send invite",
  required: true }, variant: { … }, onClick: { type: "event", platforms: ["web", "desktop"] }, onPress: { type: "event", platforms: ["mobile"] } } } } }
```

- `kind: "primitive"` for one element with behaviour; `"pattern"` composes primitives. `props` is `{}`; the root part holds the props.
- `className` and `style` are documented on the root when an example or a scene passes them.
- Examples keep 1.2's names, order and count (the look is a count of renders). Children are a list of text and scenes:
  `children: [{ el: "icon", icon: "send" }, "Send invite"]`; a component among the words is drawn bare
  (`{ el: "component", use: "kbd", props: { keys: "Mod+Enter" } }`).
- Other docs' scenes that drew the component move too (`use: "button", props: { label }` → `props: { children }`).

## 7. A theme's look: semantic roles

The two themes must draw what 1.2 drew. Where they differ (1.2's `recipes:` in `themes/neutral.ts`), add a semantic role each theme sets,
never a component token:

1. a 1.2 token in `tokens.ts`, an alias of AntFabric's value (`radius.action: ref.number("radius.pill")`), with its description
   (`descriptions.ts`) and `"proposal"` entry (`tokens.map.json`);
2. neutral's value in `themes/neutral.ts`, beside a comment saying which recipe override it replaces;
3. the 2.0 name in `semantic.ts`, then `pnpm tokens:build`; list it in `reports/2.0/semantic-tokens.md`.

Roles so far: `rounded-action`, `font-action`, `h-action-sm|md|lg`, `opacity-hint`, `bg-inverse-primary-hover`, `tracking-wide`. If a look
cannot be kept without a component token, stop and ask.

**A structural `@utility`** (`theme.css`, registered in `semantic-build.ts`) is allowed only when no stock or scale class spells the declaration
without an arbitrary value. It reads only `--spacing`, existing variables, motion tokens and the unitless ratios or `em` values 1.2 wrote inline
(a ratio the literal ratchet does not count either). It is named by behaviour, never by component. Before adding one, merge into an existing
utility that differs only in duration or curve. When that merge would move a held hash (a utility cannot take a curve as a parameter, and adding
`duration-*` writes longhands), keep both, and the comment names its twin and why. Its comment names its readers. (Amended 28 November 2026 after the
P4 data review: `transition-fill-out` / `transition-fill`, `transition-dim` / `transition-dismiss`, `text-size-affix`, `mx-affix`, `leading-figure`.)

**Fixed geometry is a scale class in the spec, not a role** (wave-1 review). A size, width, offset or radius that one component draws is
written in the spec with the 4px scale, fractions allowed (`size-3.75`, `w-7.5 h-4.5 p-0.5`, `translate-x-3`, `min-w-55`); a platform
difference is a `mobile:` class. A new semantic role needs **two or more components** that read it, and a name made of whole words (no
`w`, `h`, `p`, `py` steps). A one-to-one mapping onto a 1.2 component token (`checkbox.size` → `--checkbox`) is a component tier by another
name and is refused in review.

**The one exception** (owner decision, 27 November 2026): `track-off`, `track-thumb`, `radius-checkbox` and `shadow-switch-thumb` stay as
roles with a single reader each. They are a colour, a radius and a shadow, which no scale class spells without an arbitrary value. Slider
and Toggle reuse `track-off` / `track-thumb` when they land. Also `bg-inverse-success` (Toast's success mark: the brand in antfabric,
the success ink in neutral; owner decision, 27 November 2026). Also `opacity-pending` (a row still being sent, Message's sending
state: `opacity-muted` in antfabric, 1 in neutral; owner decision, 28 November 2026). It is a generic "pending" fade, so AttachmentCard's
upload or a pending Toast reuses it rather than adding another. Also (owner decision, 28 November 2026), each replacing a neutral recipe
override so both themes keep their 1.2 look:
- `border-entry`: a typed entry inside a panel, QuestionPanel's fields. `border-muted` in antfabric; neutral's 3:1 `border-default`.
- `h-action-inline`: an inline text action, ConnectionBanner's Try now. 22 in antfabric; 24 in neutral, the WCAG 2.2 target.
- `rounded-banner`: UpdateBanner's inverse pill. A pill in antfabric; 10 in neutral.

Add nothing to this list without the owner.

## 8. Proving the look

- **Before converting**, capture the 1.2 look: `pnpm check --capture-look <id>` writes `<id>/<platform>~look` to `reports/look-1.2.json`.
- Map the 1.2 part names to the slots in `slotNames` (`{ "root": "button", "icon": "button-icon" }`); a renamed id goes in
  `renamedFrom` (`{ "separator": "divider" }`).
- After converting, `pnpm check <id>` compares each `~look` (every state, OS and example, `antfabric` theme) with the baseline. It must be
  equal. A look is accepted only by its own key in `reports/parity.json` (`"button/web~look"` or `"button~look"`); an id accepted for
  its 1.2 fixes does not cover a conversion.
- The frozen snapshot keys must stay equal too, the component's and every parent's: the cascade writes class declarations the way 1.2
  wrote the same ones inline (`spell12` in `css-cascade.ts`), so equal pixels give equal hashes. When one moves, diff the render
  (`AF_DUMP=<key> AF_DUMP_FILE=<file>` before and after) and fix the cause.
- A change that is meant goes in `reports/parity.json` `accepted`, keyed by snapshot key, with a reason that is an audit finding id
  (`reports/audit/2026-11-23-component-review.md`, `COMPONENTS-AUDIT.md`), a MISSING_COMPONENTS row, or a pure rename. Then
  `pnpm check <ids> --update-snapshot` and commit both files.
- **Before converting, list what 1.2 did, and keep all of it** (lost-behaviour sweep, 27 November 2026: twelve were dropped in wave 2).
  Read `git show v1.2.0:<file>` in both kits and write down every behaviour: Liquid Glass (`GlassSurface`), entrance and exit motion
  (`Enter`, slides, pops, fades), gestures and hit slop, `useBackHandler`, keyboard avoidance, accessibility actions and focus moves,
  `announce()` calls, `textContentType` / `autoComplete` / `maxLength`, and every string. Each must exist in 2.0 or have a source (audit,
  MISSING_COMPONENTS row, owner). A `parity.json` reason never says "gone", "dropped" or "deferred" without that source.
- **A conversion is accepted per snapshot key, never per id**, and its reason lists each declaration that moves. "Rename" is a valid reason
  only when no declaration moves (the markup and names change, the drawing does not). An id-level entry already in `parity.json` (a 1.2
  fix, the Geist decision) never covers a conversion: add the keyed entry anyway, so a later regression in that id stays visible.

## 9. Checks to run

```bash
pnpm check <id> <parent ids…> --no-rerender   # while iterating: docs, code, variants, className probe, look, snapshot
pnpm check                                    # once, everything
pnpm rerender                                 # focus, keys, handler-only, pending: zero new todos in reports/generic.json
pnpm api:lock                                 # the public surface moved: commit reports/api.lock.json
pnpm build:packages && pnpm verify:packages
```

## 10. Checklist

- [ ] 1.2 look captured (`--capture-look`) before any edit; `slotNames` / `renamedFrom` written.
- [ ] Spec in `variants/<category>/<id>.ts`, in `variantSpecs`, semantic utilities only; slot keys are the `data-slot` values.
- [ ] Web file: element or primitive props extended and spread, documented props redeclared, `asChild` where it makes sense, `cn()` on
      the root's `className`, `data-slot` on every part, no inline style but dynamic CSS variables.
- [ ] Phone file (section 11): same props and names, `onPress`, the spec through `defineVariants(spec, { merge: nativeClasses })`,
      `className` on every part, type on the `Text` (`splitType`), state through `data-af-force`, `slotProps` on every part, vendored primitive.
- [ ] Phone hashes unchanged (the component's and every phone parent's): what a view restates goes, what the phone must say is `mobile:`.
- [ ] Old files, recipe, docs and exports removed; every kit call site and docs scene moved to the new API.
- [ ] Docs v2: `kind`, `parts.root`, per-platform events, examples unchanged in number.
- [ ] New theme differences are semantic roles (section 7), listed in `reports/2.0/semantic-tokens.md`.
- [ ] `~look` equal; snapshot unchanged except `parity.json` entries with a finding id or a rename.
- [ ] `pnpm typecheck`, `pnpm check`, `pnpm rerender`, `pnpm api:lock`, `pnpm build:packages`, `pnpm verify:packages`.

## 11. The phone: the same spec through Uniwind

The phone kit draws the web's spec with Uniwind (Tailwind v4 for React Native, pinned at 1.14.0, a peer of the kit). Uniwind's native runtime
turns `className` into React Native style objects, so the phone gets plain styles and the hash reads them as it read 1.2's. Reference files:
`packages/react-native/src/components/actions/button.tsx`, `display/separator.tsx`, `inputs/label.tsx`.

### What an app sets up (and the catalogue and the check do the same)

- Uniwind's Metro plugin (`withUniwindConfig` in `metro.config.js`): it routes every `react-native` import, the kit's included, to Uniwind's
  className wrappers, and compiles the CSS entry per platform.
- A CSS entry (`global.css`, the plugin's `cssEntryFile`):

  ```css
  @import "tailwindcss";
  @import "uniwind";
  @import "@antfabric/ui-core/theme.css";
  @import "@antfabric/ui-core/native.css";
  @source "../node_modules/@antfabric/ui-core/dist";
  ```

  `theme.css` is the vocabulary; `native.css` (generated beside it) redeclares the variants for the phone, maps weights to font files and
  writes shadows as one declaration. The `@source` is where the specs' classes are (Uniwind compiles only the classes it finds).
- The kit's `ThemeProvider` around the app. It gives its subtree the values (`ScopedVariables`: `semanticVars` plus the font files) and the
  scheme (`ScopedTheme`), for its theme, scheme and OS; nothing else is needed (no `Uniwind.updateCSSVariables`).

In the repository the same three are `apps/catalogue/scripts/uniwind/`: `hooks.mjs` routes the phone kit's `react-native` to the wrappers (the
check, under tsx), `vite-plugin.mjs` does it for the catalogue's phone tab, `compile.mjs` compiles the kit's entry (`kitEntry()`) per OS
with Uniwind's own Metro transformer, and `Stage` applies the OS's stylesheet (`src/preview/uniwind.ts`) before it draws the phone.

### Variants on the phone (`native.css`)

| Write | On the phone |
|---|---|
| `mobile:` | always (`@media native`) |
| `desktop:` `mac:` `windows:` `linux:` | never |
| `ios:` `android:` | Uniwind's, folded per platform stylesheet |
| `dark:` | the provider's scheme |
| `active:` | the Pressable's press, or `data-af-force="active"` on the element |
| `focus-visible:` | the Pressable's focus, or `data-af-force="focus-visible"` |
| `disabled:` | the element's `disabled` prop, or `data-af-force="disabled"` |
| `hover:` `peer-*` `group-*` `aria-*:` | never (Uniwind's free version has no `group-active:`: do not write it) |

**One way for each phone concern** (wave-1 review):

- The phone always reads the shared spec through `defineVariants`. Phone-only parts are a `VariantSpec` sheet beside the web spec
  (`gridSheet`'s shape), never a bag of plain strings.
- Shadows on the phone go through one place: `nativeClasses` drops every `shadow-*` class, and the shared `shadowStyle(t, role)` helper in
  `packages/react-native/src/lib/utils.ts` writes the token shadow as a style (Uniwind 1.14 writes `px` inside `rgba()`). No per-file
  regex, filter or `PHONE_OFF` list.
- Classes for an element that is not a part still live in the spec (add the slot), never as a constant in the kit file.
- Overlays pass `modal` through (`aria-modal={modal}`); none hard-codes it.
- One concept, one prop name across components: `tone` (surface colour), `radius`, `shadow` (Surface's names), and `variant` for a
  component's look. Card and later components use the same names.

### The file

```tsx
import { Pressable, Text } from "react-native";          // Uniwind's wrappers, by the app's (or the check's) resolver
import { buttonSpec, defineVariants } from "@antfabric/ui-core";
import { nativeClasses, splitType } from "../../lib/utils";

const button = defineVariants(buttonSpec, { merge: nativeClasses });

export function Button({ variant = "primary", size = "md", disabled = false, className, style, testID, children, ...rest }: ButtonProps) {
  const press = usePress({ disabled });                    // real press and focus, and a forced state (`ForceState`)
  const classes = button({ variant, size });
  const root = splitType(classes.button);                  // { view, text }
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <Pressable testID={partId(testID, "button", "root")} {...slotProps("button")} disabled={press.disabled} {...press.handlers}
      className={nativeClasses(root.view, className)} data-af-force={force} style={style}>
      <PartClasses.Provider value={{ icon: { slot: "button-icon", className: classes["button-icon"], colorClassName: root.text, force } }}>
        <Text maxFontSizeMultiplier={fontScale.control} className={root.text} data-af-force={force}>{children}</Text>
      </PartClasses.Provider>
    </Pressable>
  );
}
```

- **The spec, once.** `defineVariants(spec, { merge: nativeClasses })`: `cn()`, then the classes a React Native view or text already is left
  out (`nativeClasses` in `src/lib/utils.ts`: a `<button>`'s reset, `flex`, `flex-col`, `block`, `border-0` with its `border-transparent`,
  `cursor-*`, `select-*`, `transition-*`, `duration-*`, `ease-*`). A part that must still say one on the phone writes it under `mobile:`
  (`mobile:flex-col`, `mobile:flex-row`), which is never dropped and never applies on the web. Phone-only looks go the same way
  (`mobile:active:scale-97`, `mobile:min-h-action-md`): the web's hash does not move, since `mobile:` never matches there.
- **`className` per part.** Every element that is a part takes its slot's classes; the root merges the product's `className` last
  (`nativeClasses(classes.<slot>, className)`), so tailwind-merge resolves the conflict (Uniwind applies conflicting classes in stylesheet
  order, not string order). `style` still beats every class (Uniwind's wrappers draw `[classes, style]`).
- **Type goes on the `Text`.** React Native has no inherited type: a web part that sets its words' colour, size and weight on itself (a
  Button's root) is split with `splitType(classes)` into `view` (the Pressable) and `text` (its `Text`). A part that is only text (a
  separator's label) takes its slot's classes as they are. Every `Text` keeps `maxFontSizeMultiplier={fontScale.<kind>}` (Dynamic Type).
- **Weights are font files.** `font-sans font-semibold` draws `Geist-SemiBold` on a device, with no `fontWeight` (Android would fake a bold),
  and the face's CSS stack with weight 600 on React Native Web: `native.css` maps each weight to `--font-file-<weight>`, and the provider gives
  those variables from `font()`'s table (`fontVars`, `src/lib/type.ts`). Never write a family name in a class.
- **States.** A Pressable's `active:` / `focus-visible:` / `disabled:` are Uniwind's own. Every other part learns its control's state
  through `data-af-force` (the label's `active:` ink while the button is pressed, a Label's `disabled:` ink): pass the same value to each
  part, computed from `usePress` so `ForceState` reaches it. React Native Web drops the attribute, so nothing new is drawn. A blocked but
  not greyed state (a loading Button) leaves the `disabled:` classes out of the root instead of dropping `disabled`.
- **Icons with colour.** An icon takes a size and a colour, never a style. Inside a part, `Icon` and `Spinner` read
  `{ slot, className, colorClassName, force }` from `PartClasses` and resolve their size from `className`'s width (`size-icon-md`) and their
  colour from `colorClassName`'s `color` (the root's `text`, `active:` included), through `withUniwind`. An icon outside a part still needs
  `color`.
- **Portals.** Overlay content renders into the vendored `PortalHost` (`src/primitives/portal.tsx`), which `ThemeProvider portalHost` mounts
  inside its `ScopedVariables`: portalled parts get the same values. It is opt-in, on the app's outermost provider; the catalogue and the
  check draw overlays in place.
- **testID prefixes.** Unchanged: every part's `testID` is `partId(testID, "<id>", "<part>")` (`<id>.<part>`, or the product's prefix), and
  `slotProps(slot)` gives React Native Web its `data-slot`. The checks find phone parts by both.
- **Tokens in code** only where no class can say it: a touch area (`hitSlopTo(t.size.target.min, drawn)`), granted by the recipe's `reads`.

### Proving it

- The hash reads Uniwind's output as it read 1.2's inline styles; `canonical()` folds the two spellings Uniwind adds (a shadow's `0px` and
  empty layers, `scaleX(a) scaleY(a)`). Run `pnpm check <id> <every phone parent> --no-rerender`: the phone keys must not move. When one
  does, `AF_DUMP=<id>/mobile AF_DUMP_FILE=<file>` before and after, and fix the class (a restated default to drop, a 1.2 declaration to add
  under `mobile:`), not the hash.
- `pnpm rerender <id>` mounts the phone through Uniwind too (presses reach `active:` through the Pressable and `data-af-force`).


## 12. Data components

The chart pattern, from BarChart and LineChart (P4). The other data components convert to it; copy those two files per kit. A data component
ships from each kit's `./data` subpath only (CLAUDE.md, "Data components"): recharts lives under `packages/react/src/data/` and
`packages/react/src/components/data/`, gifted-charts under the same two folders of the phone kit, and nothing of either reaches a root entry.

### The vocabulary (`chart`, shadcn's chart API)

| Part | Web and desktop | Phone |
|---|---|---|
| `Chart` (also `ChartContainer`) | the figure (`role="figure"`, named by `label`), measured width, `height` a step of the 4px scale (`"60"` is `h-60`, 240), `config`, and the loading, empty and error states | one image (`accessibilityRole="image"`), `onLayout` width, the same props, `interactive` for a plot of controls |
| `ChartTooltip` | recharts' `Tooltip` with the kit's glide, crosshair and card | none: hand the card to gifted-charts' `renderTooltip` / `pointerLabelComponent` |
| `ChartTooltipContent` | the card (`chart-tooltip-content`, `className`), from `tip` (`tipRows`) or recharts' `payload` through the config (`nameKey`, `labelKey`, shadcn's `formatter`) | the same card in Views and Texts |
| `ChartLegend` | recharts' `Legend`, for a key inside the plot | none |
| `ChartLegendContent` | the series toggles (`aria-pressed`, struck through when off), from `series` or the config | the same toggles (`selected`) |
| `useChart()` | `{ config, colors, labels, width, height }` inside a Chart | the same |

- **`config`** names and colours each series key (`{ fabric: { label: "Fabric", color?, theme?: { light, dark } } }`): a key with no colour takes its scheme's (`theme`), else the palette's at its
  place (`chartColors`, core's `chart/config.ts`). The web writes `--color-<key>` on the figure for a product's own drawing; a library is
  always handed `useChart().colors[key]`, a plain colour. The snapshot hash leaves the `--color-*` declarations out (`canonical()`), since the
  same colours are hashed where they are drawn.
- **Where the files go.** The spec is `packages/core/src/variants/data/chart.ts` (`chartSpec`, and each chart's spec beside it), registered
  in `variantSpecs` by id. The vocabulary is `components/data/chart.tsx` in each kit; what the charts share and the vocabulary is built over
  stays in `src/data/` (`frame.tsx` is the Chart's drawing, `legend.tsx` and `tooltip.tsx` the key and the card, `bars.tsx` / `lines.tsx`
  the recharts and gifted-charts plots, `theme.ts` the tokens as the libraries' props, `chrome.tsx` the ready-made card).
- **A tooltip's rows are found by key as shadcn finds them** (`payloadKey`): the row's `nameKey` field, else the item's `dataKey` when the config
  has it, else its name. A pie's `dataKey` is its value field, so a pie's tooltip passes `nameKey` (or keys its config by segment name).
- **Structural utilities for a chart's own geometry.** What 1.2 drew inline and no utility spells (DonutChart's key: `grid-cols-chart-key`, `grid-cols-chart-keys`, `inset-chart-key-toggle`) is an `@utility` in `semantic-build.ts` (then `pnpm tokens:build`), read only from the 4px scale and existing variables, as `grid-cols-choice-cards` is: never a token, a role or an arbitrary value.
- **Chart colours have no utility.** The plot, the tooltip card and the legend's keys are drawn in `chart.*` and `data.*` (never `brand.*`,
  `success.*`, `danger.*`, `warning.*`), read as resolved tokens (`useChartTokens()`), as the libraries need them. They are not given roles:
  each has one reader, which section 7 refuses. Only the frame, the body, the state box, the key's row and the chrome are classes.

### A ready-made chart

- **The chrome is a Card composition, the states are the Chart's.** `ChartChrome` (`src/data/chrome.tsx`) draws the Card frame (`pad="none"`,
  none when `bare`) as the chart's root: it carries `data-slot="<id>"`, the product's `className`, `style` and native props (`id`, `aria-*`, on the
  phone `nativeID` and the `<id>.root` testID), so a grid span or a width acts on the frame; the inset is `<id>-body` inside it. A bare chart's root
  is its body. Inside: the header (title, description, the legend and "View as table" in `-actions`), the optional headline (MetricValue, Delta,
  period) and, in place of the plot, DataTable. The plot's loading, empty and error states belong to `Chart`, so a bare chart in a message has
  them too and a product composing its own chart gets them for free.
- **The spec.** `chartChrome("<id>")` gives the chrome's slots by the chart's id (`<id>` the frame, `-body`, `-header`, `-titles`, `-title`, `-description`,
  `-actions`, `-headline`, `-meta`, `-period`); the title is CardTitle's classes by reference (`cardSpec.slots["card-title"]`). Add the chart's
  own slots (`<id>-plot`, and its parts), and `bare` as a variant. The slots stay per chart, not shared `chart-header` / `chart-title`: the
  variants check holds a spec to the slots its own renders draw (`<id>-*`), and CardHeader / CardDescription would move the look (an inner
  stack with its own gap and basis, a declared family). The phone reads `chartChromeSheet("<id>")` (no wrap on the header, the type
  on each `Text`) and a sheet of its own parts (`barChartPhone`, `donutChartPhone`).
- **Props.** The 1.2 props stay, with `height` a scale step (`chartHeightProp`, never px), `config` (shadcn's, over `labels` and the palette), `bare`, `error`,
  `classNames` keyed by the chart's slots and `className` (`chart2Props(id)` in `chart-samples.ts`). Native props spread onto the chart's root,
  the Card. The plot is always a `Chart` (`ChartContainer`); a plot that grows with its content (DonutChart's ring over its key) passes `grow`, so
  the body takes `min-h-<step>`. `styles` and the
  recipe go: delete `recipes/data/<id>.ts` and its line in `recipes/data/index.ts`.
- **The plot** is the shared helper with the spec's plot classes (`plotSlot`, `plotClassName` on `RechartsBars` / `RechartsLines`): the
  focus edge is `focus-within:`, so recharts' surface inside it draws it.
- **Docs v2.** `kind: "pattern"`, `props: {}`, `parts.root` with the props; keep every 1.2 example, edge case and flow (the look is a count
  of renders). A new behaviour with no 1.2 render (`bare`, `error`) is an edge case's text, not a new example, so the keys stay held.

### Proving it

- Capture first: `pnpm check --capture-look <id>`. Then in `reports/look-1.2.json` map the 1.2 parts to the slots (`slotNames`: `root` to
  `<id>-body`, `head` to `<id>-header`, `subtitle` to `<id>-description`, `plot` to `<id>-plot`, …) and add the id to `withParts`: MetricValue's
  and Delta's 1.2 `root` parts are in the baseline's `root`.
- `pnpm check <id> --no-rerender` holds the server keys and the `~look`; `pnpm check <id>` (with the re-render pass) holds the `@mounted` keys,
  which hash the libraries' geometry after mount. Every key must hold; when one moves, dump it before and after
  (`AF_DUMP=<id>/mobile@mounted AF_DUMP_FILE=<file> pnpm rerender <id>`, the "before" from the 1.2 files checked out over a WIP commit) and
  diff the tags.
- The pass-through check holds a 2.0 chart's outermost element (the Card) to the passed `id`, `aria-label` and, on the web, `className`
  (`ROOT_CLASS_PATTERNS` in `check.tsx`).

### The phone (gifted-charts)

- gifted-charts takes numbers and plain colours: widths from the Chart's measured width, heights from the scale step, colours from
  `useChart().colors` or the series. It draws only once mounted under React Native Web with its animation off (`giftedAnimated`).
- **A view whose style is dynamic or wraps keeps 1.2's StyleSheet path.** A wrapping row (`flexWrap`: the legend's row, the headline's meta)
  and a view whose values are the data's (a ranked bar's fill, made with `StyleSheet.create` as it draws, as 1.2's `partStyle` made it) are
  React Native Web classes in 1.2's hashes; a class through Uniwind would be an inline style, which the mounted hash spells otherwise. A
  `Text` whose figures are tabular sets `fontVariant` as a style (Uniwind does not hand it to React Native Web once mounted).
- Tracking is points on a phone: `parseFloat(letterSpacing) * fontSize` as a style (Uniwind hands React Native the token's em as it is).
- A colour no utility has (`chart.trackColor`) is a style from `useChartTokens()`.
- A position computed from a part's classes (DonutChart's toggle, centred over the row's swatch) reads them back with Uniwind's
  `useResolveClassNames(className)`, so a product's `classNames` padding moves it too; never a token the class may no longer say.
- The mounted pass compacts a class-styled view's colours (`uniwindColours` in `rerender.tsx`); a chart's root and the vocabulary's parts are
  containers whose 1.2 and library content keeps its own spelling (the regex beside Card's there).
