# Writing a component

How an AntFabric UI 2.0 component is written, from the reference slice: Button, Separator and Label. Copy those files; this page says why they
are the way they are. Every component has one spec of classes in `@antfabric/ui-core` that both kits read: the web and desktop kit draws it
with Tailwind v4 over Radix, the phone kit draws it with Uniwind over vendored rn-primitives. Both kits take the same props and draw the same
parts with the same names.

`pnpm describe button` is the finished example in one read: its props, parts, spec, a11y notes and file paths. `pnpm describe <id>` does the
same for any component, and `pnpm describe tokens <group>` prints a token group with its variables, values per mode and descriptions. Add
`--json` to any of them for data.

`pnpm check <id>` must pass before a component is done (section 9). `pnpm frames <id> [platform] [os]` shows where each flow frame's `press`
lands.

## 1. Files

| What | Where | Reference |
|---|---|---|
| The spec (one per component, both kits read it) | `packages/core/src/variants/<category>/<id>.ts`, listed in `packages/core/src/variants/index.ts` (`variantSpecs`) and exported from `packages/core/src/index.ts` | `variants/actions/button.ts` |
| Web and desktop | `packages/react/src/components/<category>/<id>.tsx`, exported from the category `index.ts` | `actions/button.tsx` |
| Phone | `packages/react-native/src/components/<category>/<id>.tsx`, same exports | `actions/button.tsx` |
| Behaviour | Radix only through `packages/react/src/primitives/<name>.ts`; rn-primitives only through `packages/react-native/src/primitives/` (vendored, with its `LICENSE` and `NOTICE`) | `primitives/slot.ts`, `separator.ts`, `label.ts` |
| Docs | `packages/docs/src/components/<category>/<id>.ts` (schema v2, section 6), listed in `packages/docs/src/components/index.ts` | `actions/button.ts` |

One component per file, named `PascalCase(id)` (`alert-dialog` → `AlertDialog`), with an exported `<Id>Props` interface and one
`<Id><Part>Props` per part (`DialogContentProps`). Export any type a prop uses. A renamed component deletes the old files, spec, docs and
exports in the same change; there are no aliases. Every kit file that drew the old API moves to the new one in that change too
(`grep -rn "<Button\b" packages/*/src`).

**Which entry.** A component ships from its kit's root, except a data component (`./data`, section 12), the app frame and the pictures of
native surfaces (`./shell`: its line goes in `src/shell/index.ts`), and the conversation idiom (`./chat`: Message, Composer, FileViewer, ReactionPill,
ThreadSummary, TypingIndicator, MessageDivider, RichText, and MessageActions on the web; its line goes in `src/chat/index.ts`). The line is then taken
out of the category's `index.ts`, and `pnpm check code` fails when anything outside the subpath's folder imports its entry or a file it
re-exports.

**Level.** Every docs file names the component's `level`, in atomic design's terms, and the catalogue lists components by it, smallest
first. An `atom` is one control or mark (Button, Badge, Tooltip); a `molecule` is a few atoms doing one job (Item, DropdownMenu); an
`organism` is a whole region of a screen (Dialog, Composer, NavRail). A component may import only components at its own level or below:
`pnpm check` reads each kit file's imports and fails when an atom draws a molecule. Import siblings from their files (`../actions/button`),
never from the kit's index.

## 2. The spec

```ts
export const buttonSpec = {
  slots: { button: "…", "button-icon": "…", "button-spinner": "…", "button-shortcut": "…" },
  variants: { variant: { primary: { button: "…" }, … }, size: { sm: { button: "…", "button-icon": "…" }, … } },
  defaultVariants: { variant: "primary", size: "md" },
} as const satisfies VariantSpec;
```

- A slot's key is the `data-slot` it draws. The root's is the component id (`button`); every other is `<id>-<part>` (`button-icon`).
- Variant names and values equal the documented `enum` / `boolean` props of the part that takes them exactly (`pnpm check variants` holds
  it). A style that depends on two props together is a `compoundVariants` entry (`{ when: { variant, size }, class: { <slot>: "…" } }`).
- **Semantic utilities and the 4px scale only.** No arbitrary value (`h-[13px]`, `[background:var(--x)]`); the only brackets allowed hold a
  CSS-wide keyword (`leading-[inherit]`, `[font-style:inherit]`) or one of `none`, `auto` and `transparent` (`[background:none]`,
  `[outline:none]`: the reset a native `<button>` or `<input>` needs; `KEYWORD` in `class-checks.ts` is the rule). If no utility says it,
  the vocabulary is missing a role: see section 7.
- Platform and OS differences are variants, never code: `desktop:` `mobile:` `mac:` `windows:` `linux:` `ios:` `android:`, and `dark:`.
- States are CSS variants: `hover:` `active:` `focus-visible:` `disabled:` (each also matches `[data-af-force~=<state>]`, which `Stage`
  writes to force a state), plus Tailwind's attribute ones (`aria-busy:`, `data-[state=open]:`).
- Motion is the kit's: `transition-control` (the pressable transition), `duration-*`, `ease-*`. Never Tailwind's `transition` defaults.
- A size without its line height is `text-size-<role>` (`text-size-caption`); `text-<role>` sets both.
- Never `bg-x/50`, `color-mix`, the default palette, `@container` or `sm:` breakpoints (`pnpm check literals` fails them). `theme.css`
  empties Tailwind's default scales, so they would draw nothing anyway.

The kit turns it into classes once: `const button = defineVariants(buttonSpec, { merge: cn })`, then `button({ variant, size })` gives a
string per slot. `cn()` (`src/lib/utils.ts`) is clsx with tailwind-merge, extended with the kit's vocabulary
(`packages/core/src/tw-merge-config.ts`, generated by `pnpm tokens:build`).

## 3. Parts and `data-slot`

- Every element that is a part draws `data-slot="<slot>"`. A wrapper that is not a part (a label span, a Radix wrapper) draws none.
- Parts the app passes as children (an `<Icon>`, a `<Kbd>`) are styled through `PartClasses` (`src/lib/part-classes.tsx` in each kit):
  the component provides `{ icon: { slot, className } }` and the child reads it. A child outside such a component draws as it would alone.
- On the phone `data-slot` is `slotProps(slot)` (`dataSet` on React Native Web, nothing on a device), and each part's `testID` is
  `partId(testID, "<id>", "<part>")`.

## 4. Props

Web root:

```tsx
export interface ButtonProps extends ComponentProps<"button"> {
  children?: ReactNode; variant?: ButtonVariant; size?: ButtonSize; asChild?: boolean; loading?: boolean;
  disabled?: boolean; type?: "button" | "submit" | "reset"; className?: string; style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLButtonElement>; strings?: Partial<KitStrings["button"]>;
}
```

- **Native props spread.** On the web, extend the element's (`ComponentProps<"button">`) or the primitive's
  (`ComponentProps<typeof Primitive.Root>`) props and spread `...props` onto the root last but one. There is no `styles` prop.
- **Redeclare every documented prop** in the interface body, even when the base has it: `pnpm check code` reads the body only.
- **`asChild`** where the root is one element: `const Comp = asChild ? Slot.Root : "button"`, and with `asChild` pass `children` through
  untouched (no label span, no spinner). Phone: `Slot` from `primitives/slot`.
- **`className` per part**: the root merges `cn(classes.<root slot>, className)`. A primitive's other parts take their own `className`
  (they are children) or none (drawn inside from the spec). Only pattern components take `classNames`, keyed by slot and merged with
  `withClassNames(classes, classNames)` (`src/lib/class-names.ts`).
- **Events per platform**: the web's are the DOM's (`onClick`, called with the event); the phone's are React Native's (`onPress`, called with
  no args). Document each with `platforms`. Never pass a handler straight through (`onClick={onPress}`): wrap it.
- **Text is `children`**; icons are `<Icon>` children; a shortcut is a `<Kbd keys>` child; a stretched control is
  `className="self-stretch w-full"`.
- **Defaults** in the destructuring match the docs' `default`. `pnpm check defaults` draws each component with all its documented defaults
  and again with each one left out, and fails when the markup differs.
- Kit behaviour stays the kit's: `loading` keeps `aria-busy`, `aria-disabled`, `announce(s("loading"))` and the blocked click.

**Pass-through on the phone.** The phone has no element props to extend, so its props extend `RootProps` (`lib/root-props.ts`): `testID`
(the prefix of its parts' ids), `nativeID`, the accessibility label and hint, and `ref`. Spread `rootProps(rest)` on the root, or on the
element that carries the role when the root wraps it (a field's input, a sheet's dialog panel). On the web, when the root wraps the one
element with the role, `id`, `aria-*` and `ref` go to that element and `className`, `data-*` and `style` stay on the root
(`splitRootProps`). A product's `aria-describedby` (`accessibilityHint`) is joined after the kit's, never in place of it; an element with a
ref of its own merges the product's with `setRef(ref, el)`. `pnpm check generic` holds it: every drawing with an `id` and an `aria-label`
passed carries both on one element (`passThroughTodo` in `reports/generic.json` is the ratchet).

## 5. Strings and icons

**Built-in text.** A component has no fixed words of its own (aria labels, "Not now", "Required", a counter): it reads them from the
dictionary in `packages/core/src/strings/<category>.ts`, keyed by its docs id. A product overrides them per tree (`strings` on
`AntFabricRoot`, `AntFabricProvider` or `ThemeProvider`, with `locale`) or per instance (the component's `strings` prop).

- A key is named for what it says, not where it sits (`required`, `copied`, `characterCount`), and is one template: `"Reply to {name}"`, or
  `{ one: "{count} reply", other: "{count} replies" }`, where `count` picks the form. Words several components share ("Close") go in
  `common.ts`.
- In the file: `strings?: Partial<KitStrings["<id>"]>` in the props, then `const s = useStrings("<id>", strings)`, and `s("key", { name })`
  wherever the text is drawn, in `aria-label`s and announcements too. Where JSX would write `{n} mentions` (two text nodes), the web kit
  draws `{s.parts("mentions", { n })}`. `pnpm check literals` counts the fixed text left in a file (`text` in `literals.allow.json`): run
  `pnpm literals:tighten` when it falls.
- **What `pnpm check strings` holds**, read from each kit file's syntax tree: every key is read by every kit that draws the component, unless
  it is declared platform-only next to the keys (`export const displayOnly = { card: { select: ["mobile"] } } as const satisfies
  OnlyOn<typeof display>`; only the named kit reads it, and the other must not). A call whose result is thrown away (`void s("select")`) is
  an error. The variables are the template's placeholders (and `count` for a plural). An unknown key is an error. `stringsTodo` in
  `reports/generic.json` lists what breaks a rule (empty) and only shrinks.

**Icons.** `Icon` takes a lucide name in kebab case or the icon component, and `className`. Inside a part it reads its slot and classes from
`PartClasses` and writes only `stroke-width` (and `color`) inline. A name is drawn from the kit's registry, `src/lib/icons.ts`, which imports
exactly the lucide icons the kit draws, one by one. A name you add to kit code goes in the registry in the same change (`pnpm check code`
fails both ways), spelled out where it is drawn (`tone === "danger" ? "circle-alert" : "info"`, never `` `chevron-${dir}` ``). No other kit
file imports lucide. An app adds names with `registerIcons`.

**Shortcuts** are written once (`Mod+Enter`) and drawn with `formatShortcut(keys, os)` from `@antfabric/ui-core`, or as a `<Kbd keys>`.

## 6. The docs file

```ts
const docs: ComponentDocs = {
  id: "button", name: "Button", category: "actions", level: "atom", status: "stable", kind: "primitive",
  description: "…", props: {},
  parts: { root: { slot: "button", element: "button", primitive: "radix-ui#Slot.Root", required: true, description: "…",
    props: { children: { type: "node", sample: "Send invite", required: true }, variant: { … },
      onClick: { type: "event", platforms: ["web", "desktop"] }, onPress: { type: "event", platforms: ["mobile"] } } } },
  platforms: { web: { status, base, import, notes, keyboard }, desktop: { … }, mobile: { … } },
  a11y, examples, matrix, states, edgeCases, related, flows,
};
```

- `kind: "primitive"` for one element with behaviour; `"pattern"` composes primitives. `props` is `{}`; each part holds its own props
  (`parts.root` the root's). A part's `slot` is kebab-case, starts with the component id and repeats no other part's; `primitive` is
  `pkg#Name` (`pnpm check docs` holds these).
- `className` and `style` are documented on the root when an example or a scene passes them. `strings` and the pass-through props are
  universal: the docs do not list them.
- **`default` and `sample`.** A prop's `default` is the component's own: what a product gets when it passes nothing, generic, often empty.
  Where the catalogue should show AntFabric's content, that value is the prop's `sample`: every render, the playground and the usage code
  start from `sample ?? default`. A `required` prop has no `default`; the catalogue draws it with its `sample`. Shared sample data lives in
  `packages/docs/src/samples/<category>.ts`; AntFabric's copy lives in core's opt-in `@antfabric/ui-core/antfabric` (`antfabricStrings`),
  which the catalogue's `Stage` passes as `strings`.
- **Examples, edge cases and flow frames** pass props by name. Children are a list of text and scenes:
  `children: [{ el: "icon", icon: "send" }, "Send invite"]`; a component among the words is `{ el: "component", use: "kbd", props: { keys:
  "Mod+Enter" } }`, and a part is `use: "<id>.<part>"`. A scene is `{ el: "view" | "text" | "icon" | "component", use, props, style,
  children }`, drawn with either kit. Other docs' scenes that draw a component move with its API.
- **`matrix`** draws one prop across its values (`{ prop }`, or `{ prop, values }`). A row over something that is not one prop's value is
  `{ prop, cases: [{ name, props }] }`: each case drawn with `props`, captioned `name`.
- **`platforms.<p>.base`** says what the component is built on in its kit, honestly ("Radix Dialog; the look from its spec").
- **Two statuses.** The component's own `status` is `"stable"`, `"beta"` or `"draft"` (a new one is `"draft"`; the owner moves it up). Each
  platform's `platforms.<p>.status` is `"ready"`, `"partial"` (gaps in `notes`), `"planned"` or `"not-applicable"` (with an `alternative`).
- **`keyboard`** keys are written `Mod+K`; the page draws them per OS. **`gestures`** are mostly the phone's.
- **API conventions** (`reports/api/conventions.md`; `pnpm check conventions`):
  1. A prop a component can change is reported by `on<Prop>Change(next)`, declared `changes: "<prop>"` and run through `useControllable`.
     There is no `onChange` (except an `Input`'s or a `Textarea`'s own DOM event); `open` / `onOpenChange` is only for overlays.
  2. An item in a list is named by `key: string` (or Radix's `value`), and a prop that names an item holds one.
  3. A panel, section, rail or bar that opens and closes takes `expanded` / `onExpandedChange`, positive. No `collapsed`.
  4. An axis chart reads `x` and `y`; a part-of-whole chart reads `name` and `value`. `label` is only ever the accessible name.

  `variant` is a component's look, `tone` a surface colour, `status` a state the app reports; one concept keeps one name across components
  (`tone`, `radius`, `shadow` as Surface spells them). A rename goes in `reports/migration/`, before → after.
- **Item shapes** (`packages/core/src/items.ts`): `MenuItem`, `NavItem`, `ActionItem` and `AppMark`. A component that needs more extends one in
  its own file. Items carry no functions, except an `icon` that is an icon component.

## 7. Tokens and semantic roles

A colour, size, radius, shadow or motion in a spec is a semantic utility over a token (`bg-primary`, `h-control-md`, `rounded-card`). The
utilities are `packages/core/src/semantic.ts`, each an alias of one token path in `tokens.ts`; `pnpm tokens:build` writes them into
`theme.css` (web), `native.css` (phone), `semantic.json` and the tailwind-merge config. `reports/2.0/semantic-tokens.md` lists them.

**Fixed geometry is a scale class in the spec, not a role.** A size, width, offset or radius that one component draws is written with the 4px
scale, fractions allowed (`size-3.75`, `w-7.5 h-4.5 p-0.5`, `translate-x-3`, `min-w-55`); a platform difference is a `mobile:` class. Never add
a component token for it.

**A theme's look is a semantic role.** Where the two shipped themes (`antfabric` and `neutral`) must draw a component differently, add a
role each theme sets, never a component token:

1. a token in `tokens.ts`, an alias of AntFabric's value (`radius.action: ref.number("radius.pill")`), with its description
   (`descriptions.ts`) and a `"proposal"` entry (`tokens.map.json`);
2. neutral's value in `themes/neutral.ts`;
3. the utility in `semantic.ts`, then `pnpm tokens:build`; list it in `reports/2.0/semantic-tokens.md`.

A new role needs **two or more components** that read it, and a name made of whole words (no `w`, `h`, `p`, `py` steps). A one-to-one
mapping onto one component's value is a component tier by another name and is refused in review. Roles so far: `rounded-action`,
`font-action`, `h-action-sm|md|lg`, `h-field-md`, `border-input`, `rounded-segment`, `h-segment`, `opacity-hint`, `bg-inverse-primary-hover`,
`rounded-tile`, `tracking-wide`.

**The single-reader exceptions** (owner decisions, 27 and 28 November 2026): `track-off`, `track-thumb`, `radius-checkbox` and
`shadow-switch-thumb` (a colour, a radius and a shadow no scale class spells; Slider and Toggle reuse the track roles); `bg-inverse-success`
(Toast's success mark); `opacity-pending` (a row still being sent; a generic "pending" fade others reuse); `border-entry` (a typed entry inside
a panel); `h-action-inline` (an inline text action, 22 in antfabric, 24 in neutral); `rounded-banner` (UpdateBanner's inverse pill). Add
nothing to this list without the owner. If a look cannot be kept without a component token, stop and ask.

**A structural `@utility`** (`theme.css`, registered in `semantic-build.ts`) is allowed only when no stock or scale class spells the
declaration without an arbitrary value. It reads only `--spacing`, existing variables, motion tokens and unitless ratios or `em` values. It is
named by behaviour, never by component, and its comment names its readers. Before adding one, merge into an existing utility that differs only
in duration or curve; when that merge would move a held hash, keep both, and the comment names its twin and why
(`transition-fill-out` / `transition-fill`, `transition-dim` / `transition-dismiss`, `text-size-affix`, `mx-affix`, `leading-figure`).

**Naming** (`packages/core/src/naming.ts`, `pnpm check names`): a semantic token is `category.property.role` (`color.text.muted`,
`size.control.md`, `font.size.bodySm`), with fixed categories and properties (a new one is the owner's decision: open an issue); whole words
(`Height`, `PaddingX`, never `H`, `Pad`); never a mode in a name (light and dark, web and mobile are values of one token); an alias points down
the tiers. The token groups `tokens.ts` still holds for components (`chart`, `kpi`, the OS pictures) are declared in
`packages/core/src/token-registry.ts`; new work does not add to them. A description says what the token is for.

**A token a component stops reading** goes into `packages/core/src/deprecated-keys.ts` in the same change: its path under its group in
`deprecatedKeys`, and in `instead` what a product writes instead (the class the spec now draws, or the role to set) when the group's default
says too little. `pnpm tokens:build` then writes its `@deprecated` line in `tokens.ts`, its `$deprecated` in `tokens.json` and its row in
MIGRATION-2.0.md, and `defineTheme` warns about it in development. `pnpm check readers` fails until it is listed (it prints the line to paste),
and fails while a listed key is read. The token stays, still written and themeable, until the next major removes it.

**Tokens in code** only where no class can say it: a touch area (`hitSlopTo(t.size.target.min, drawn)`), a chart library's plain colours
(section 12), a value the phone must hand React Native as a style. The web reads `t` (every token as `var(--af-…)`), the phone `useTheme().t`.

## 8. Proving the look

`pnpm check` hashes every render of every component (each example, variant, state, edge case and flow frame, on every OS) into
`reports/renders.snapshot.json`, over what is drawn, not how it is written: each class is read back through a CSS cascade over the kit's
Tailwind entry, each `var(--af-…)` is resolved, and the declarations are compared, not their order or spelling. So "no pixel moved" is
provable.

- **A new component** adds keys. Accept them with `pnpm check <id> --update-snapshot` and read the diff: only new keys for `<id>`.
- **A change to an existing component** must keep its keys, and every parent's, unless the change is meant. When one moves, diff the render
  (`AF_DUMP=<key> AF_DUMP_FILE=<file>` before and after) and fix the cause.
- **A meant change** goes in `reports/parity.json` `accepted`, keyed by snapshot key (`"button/web"`, `"button/web#neutral"`), with a reason:
  an audit finding id, an owner decision, an issue, or a pure rename ("rename" only when no declaration moves). Then
  `pnpm check <ids> --update-snapshot` and commit both files. `--update-snapshot` does not rewrite a key parity holds until it is accepted.
- **The `~look`** (`reports/look-1.2.json`): each component that draws `data-slot` is also compared, part by part, with the look 1.2 drew
  (captured before it was converted; `slotNames` maps a 1.2 part to its slot, `renamedFrom` a renamed id). A look is accepted only by its own
  key in `parity.json` (`"button/web~look"` or `"button~look"`). A component with no baseline is named, not failed.
- **Keep what a component does.** A change keeps every behaviour the component had: Liquid Glass, entrance and exit motion, gestures and hit
  slop, `useBackHandler`, keyboard avoidance, accessibility actions and focus moves, `announce()` calls, `textContentType` / `autoComplete` /
  `maxLength`, and every string. A `parity.json` reason never says "gone", "dropped" or "deferred" without a source (an audit finding, an
  issue, the owner).

## 9. Checks to run

```bash
pnpm check <id> <parent ids…> --no-rerender   # while iterating: docs, code, variants, className probe, look, snapshot
pnpm check <id>                                # the same with the re-render pass: focus, keys, handler-only, pending, @mounted keys
pnpm check                                     # once, everything
pnpm rerender [id…]                            # only the re-render pass: zero new todos in reports/generic.json
pnpm check readers                             # a component stopped reading a token: it must be in deprecated-keys.ts (section 7)
pnpm api:lock                                  # the public surface moved: commit reports/api.lock.json
pnpm build:packages && pnpm verify:packages    # before a pull request
```

## 10. Checklist

In this order (`<id>` is the docs id, kebab-case):

- [ ] Spec in `packages/core/src/variants/<category>/<id>.ts`, in `variantSpecs`, exported from core's index; semantic utilities and the
      scale only; slot keys are the `data-slot` values.
- [ ] Docs in `packages/docs/src/components/<category>/<id>.ts` with its `level` and `kind`, `parts.root` holding the props, per-platform
      events; its line in `packages/docs/src/components/index.ts`.
- [ ] Web file: element or primitive props extended and spread, documented props redeclared, `asChild` where it makes sense, `cn()` on the
      root's `className`, `data-slot` on every part, no inline style but dynamic CSS variables.
- [ ] Phone file (section 11): same props and names, `onPress`, the spec through `defineVariants(spec, { merge: nativeClasses })`,
      `className` on every part, type on the `Text` (`splitType`), state through `data-af-force`, `slotProps` on every part, vendored
      primitive.
- [ ] Exports: the component and its props types from each kit's category `index.ts` (or the `./data`, `./shell` or `./chat` entry).
- [ ] A theme difference is a semantic role (section 7), listed in `reports/2.0/semantic-tokens.md`.
- [ ] `pnpm tokens:build`: regenerates `tokens.json`, `theme.css`, `native.css`, `semantic.json`, `components.json` and `llms.txt`
      (committed; `pnpm check` fails when one is stale).
- [ ] `pnpm check <id>` until it passes, then `--update-snapshot` for the new keys only.
- [ ] `pnpm typecheck`, `pnpm check`, `pnpm api:lock`, `pnpm build:packages`, `pnpm verify:packages`.

## 11. The phone: the same spec through Uniwind

The phone kit draws the web's spec with Uniwind (Tailwind v4 for React Native, pinned at 1.14.0, a peer of the kit). Uniwind's native runtime
turns `className` into React Native style objects. Reference files: `packages/react-native/src/components/actions/button.tsx`,
`display/separator.tsx`, `inputs/label.tsx`.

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
  @source "../node_modules/@antfabric/ui-react-native/dist";
  ```

  `theme.css` is the vocabulary; `native.css` (generated beside it) redeclares the variants for the phone, maps weights to font files and
  writes shadows as one declaration. The `@source` lines are where the classes are (Uniwind compiles only the classes it finds).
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
| `hover:` `peer-*` `group-*` `aria-*:` | never (Uniwind's free version has no `group-active:` or `group-focus:`: do not write them) |

**One way for each phone concern:**

- The phone always reads the shared spec through `defineVariants`. Phone-only parts are a `VariantSpec` sheet beside the web spec
  (`gridSheet`'s shape), never a bag of plain strings.
- Shadows on the phone go through one place: `nativeClasses` drops every `shadow-*` class, and `shadowStyle(t, role)` in
  `packages/react-native/src/lib/utils.ts` writes the token shadow as a style (Uniwind 1.14 writes `px` inside `rgba()`, which a device draws
  as none).
- Classes for an element that is not a part still live in the spec (add the slot), never as a constant in the kit file.
- Overlays pass `modal` through (`aria-modal={modal}`); none hard-codes it.
- A percentage height (`h-full`, `size-full`, `min-h-full`) on a slot also sets a `mobile:` height that is not a percentage, or is listed in
  `PERCENT_HEIGHT_BOUNDED` (`scripts/class-checks.ts`) with why its parent is bounded: Yoga takes a percentage of an auto-height parent, so
  inside a ScrollView the box grows to the viewport.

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
  (`mobile:active:scale-97`, `mobile:min-h-action-md`).
- **`className` per part.** Every element that is a part takes its slot's classes; the root merges the product's `className` last
  (`nativeClasses(classes.<slot>, className)`), so tailwind-merge resolves the conflict (Uniwind applies conflicting classes in stylesheet
  order, not string order). `style` still beats every class.
- **Type goes on the `Text`.** React Native has no inherited type: a web part that sets its words' colour, size and weight on itself (a
  Button's root) is split with `splitType(classes)` into `view` (the Pressable) and `text` (its `Text`). A part that is only text takes its
  slot's classes as they are. Every `Text` keeps `maxFontSizeMultiplier={fontScale.<kind>}` (Dynamic Type), and a control that holds a label
  has a minimum height, not a fixed one.
- **Weights are font files.** `font-sans font-semibold` draws `Geist-SemiBold` on a device, with no `fontWeight` (Android would fake a bold),
  and the face's CSS stack with weight 600 on React Native Web: `native.css` maps each weight to `--font-file-<weight>`, and the provider gives
  those variables from `font()`'s table (`fontVars`, `src/lib/type.ts`). Never write a family name in a class.
- **States.** A Pressable's `active:` / `focus-visible:` / `disabled:` are Uniwind's own. Every other part learns its control's state
  through `data-af-force`: pass the same value to each part, computed from `usePress` so `ForceState` reaches it. A blocked but not greyed
  state (a loading Button) leaves the `disabled:` classes out of the root instead of dropping `disabled`.
- **Icons with colour.** An icon takes a size and a colour, never a style. Inside a part, `Icon` and `Spinner` read
  `{ slot, className, colorClassName, force }` from `PartClasses` and resolve their size from `className`'s width (`size-icon-md`) and their
  colour from `colorClassName`'s `color`. An icon outside a part still needs `color`.
- **Never `{value && <X />}` with a string or number**: an empty string becomes a text node inside a View, which React Native rejects. Use
  `{value ? <X /> : null}`.
- **Portals.** Overlay content renders into the vendored `PortalHost` (`src/primitives/portal.tsx`), which `ThemeProvider portalHost` mounts
  inside its `ScopedVariables`, so portalled parts get the same values. It is opt-in, on the app's outermost provider; the catalogue and the
  check draw overlays in place.
- **Accessibility.** `accessibilityRole`, `accessibilityLabel`, `accessibilityState`. A control drawn under 44pt gets
  `hitSlop={hitSlopTo(t.size.target.min, height, width)}` (`lib/a11y.ts`); an overlay closes on Android's back (`useBackHandler`).
- **Motion** is React Native's `Animated` on the native driver: `<Enter motion="pop">` for an entrance, `useEnter`, and `Animated` /
  `PanResponder` for gestures. No Reanimated. Reduce Motion is `useReducedMotion()` (`lib/motion.tsx`), never read once at import.
- **Glass:** `<GlassSurface>` draws iOS 26's system material through expo-glass-effect when the app has it, and an approximation elsewhere.
- **Wrapping and data-driven views.** A wrapping row (`flexWrap`) and a view whose values are the data's (a ranked bar's width) stay
  `StyleSheet` styles (`createStyles`), as their hashes were taken that way.

### Proving it

- The hash reads Uniwind's output; `canonical()` folds the two spellings Uniwind adds (a shadow's `0px` and empty layers,
  `scaleX(a) scaleY(a)`). Run `pnpm check <id> <every phone parent> --no-rerender`: the phone keys must not move. When one does,
  `AF_DUMP=<id>/mobile AF_DUMP_FILE=<file>` before and after, and fix the class (a restated default to drop, a declaration to add under
  `mobile:`), not the hash.
- Every class a phone render asks for must have a rule in that OS's stylesheet; `UNRULED_OK` in `apps/catalogue/scripts/uniwind/runner.ts`
  lists what is meant to be absent, with why.
- `pnpm rerender <id>` mounts the phone through Uniwind too (presses reach `active:` through the Pressable and `data-af-force`).

## 12. Data components

The chart pattern, from BarChart and LineChart; copy those two files per kit. A data component ships from each kit's `./data` subpath only:
recharts lives under `packages/react/src/data/` and `packages/react/src/components/data/`, gifted-charts under the same two folders of the
phone kit, and nothing of either reaches a root entry (`pnpm verify:packages` bundles a root-only consumer to prove it).

### The vocabulary (`chart`, shadcn's chart API)

| Part | Web and desktop | Phone |
|---|---|---|
| `Chart` (also `ChartContainer`) | the figure (`role="figure"`, named by `label`), measured width, `height` a step of the 4px scale (`"60"` is `h-60`, 240), `config`, and the loading, empty and error states | one image (`accessibilityRole="image"`), `onLayout` width, the same props, `interactive` for a plot of controls |
| `ChartTooltip` | recharts' `Tooltip` with the kit's glide, crosshair and card | none: hand the card to gifted-charts' `renderTooltip` / `pointerLabelComponent` |
| `ChartTooltipContent` | the card (`chart-tooltip-content`, `className`), from `tip` (`tipRows`) or recharts' `payload` through the config (`nameKey`, `labelKey`, shadcn's `formatter`) | the same card in Views and Texts |
| `ChartLegend` | recharts' `Legend`, for a key inside the plot | none |
| `ChartLegendContent` | the series toggles (`aria-pressed`, struck through when off), from `series` or the config | the same toggles (`selected`) |
| `useChart()` | `{ config, colors, labels, width, height }` inside a Chart | the same |

- **`config`** names and colours each series key (`{ fabric: { label: "Fabric", color?, theme?: { light, dark } } }`): a key with no colour
  takes its scheme's (`theme`), else the palette's at its place (`chartColors`, core's `chart/config.ts`). The web writes `--color-<key>` on
  the figure for a product's own drawing; a library is always handed `useChart().colors[key]`, a plain colour.
- **Where the files go.** The spec is `packages/core/src/variants/data/chart.ts` (`chartSpec`, and each chart's spec beside it), registered
  in `variantSpecs` by id. The vocabulary is `components/data/chart.tsx` in each kit; what the charts share stays in `src/data/`
  (`frame.tsx` the Chart's drawing, `legend.tsx` and `tooltip.tsx` the key and the card, `bars.tsx` / `lines.tsx` the plots, `theme.ts` the
  tokens as the libraries' props, `chrome.tsx` the ready-made card).
- **A tooltip's rows are found by key as shadcn finds them** (`payloadKey`): the row's `nameKey` field, else the item's `dataKey` when the
  config has it, else its name. A pie's tooltip passes `nameKey` (or keys its config by segment name).
- **Chart colours have no utility.** The plot, the tooltip card and the legend's keys are drawn in `chart.*` and `data.*` (never `brand.*`,
  `success.*`, `danger.*`, `warning.*`), read as resolved tokens (`useChartTokens()`), as the libraries need plain colours. Only the frame,
  the body, the state box, the key's row and the chrome are classes. What a chart's own geometry needs and no utility spells is a structural
  `@utility` (section 7).

### A ready-made chart

- **The chrome is a Card composition, the states are the Chart's.** `ChartChrome` (`src/data/chrome.tsx`) draws the Card frame as the chart's
  root: it carries `data-slot="<id>"`, the product's `className`, `style` and native props, so a grid span or a width acts on the frame; the
  inset is `<id>-body` inside it. A bare chart's root is its body. Inside: the header (title, description, the legend and "View as table"),
  the optional headline and, in place of the plot, DataTable. The plot's loading, empty and error states belong to `Chart`.
- **The spec.** `chartChrome("<id>")` gives the chrome's slots by the chart's id (`<id>`, `-body`, `-header`, `-titles`, `-title`,
  `-description`, `-actions`, `-headline`, `-meta`, `-period`). Add the chart's own slots (`<id>-plot`, and its parts), and `bare` as a
  variant. The phone reads `chartChromeSheet("<id>")` and a sheet of its own parts (`barChartPhone`).
- **Props.** `height` a scale step (`chartHeightProp`, never px), `config`, `bare`, `error`, `classNames` keyed by the chart's slots and
  `className`. Native props spread onto the Card. A plot that grows with its content passes `grow`.
- **The plot** is the shared helper with the spec's plot classes (`plotSlot`, `plotClassName`): the focus edge is `focus-within:`.

### The phone (gifted-charts)

- gifted-charts takes numbers and plain colours: widths from the Chart's measured width, heights from the scale step, colours from
  `useChart().colors`. It draws only once mounted, with its animation off under React Native Web (`giftedAnimated`).
- A `Text` whose figures are tabular sets `fontVariant` as a style. Tracking is points on a phone: `parseFloat(letterSpacing) * fontSize`.
- A position computed from a part's classes reads them back with Uniwind's `useResolveClassNames(className)`, so a product's `classNames`
  moves it too.

### Proving it

The server render of a chart is only its frame. `pnpm check <id> --no-rerender` holds the server keys and the `~look`; `pnpm check <id>` holds
the `@mounted` keys too, which hash the libraries' geometry after mount. When one moves, dump it before and after
(`AF_DUMP=<id>/mobile@mounted AF_DUMP_FILE=<file> pnpm rerender <id>`) and diff.

## 13. Behaviour both kits keep

- **Controlled or not.** A prop a press changes (`checked`, `open`, `value`) goes through `useControllable(value, onEvent)`, and the docs
  declare the event with `changes: "<prop>"`. Never default that prop in the destructuring; default the result:
  `const [on = false, setOn] = useControllable(checked, onCheckedChange)` (`pnpm check conventions`, rule `controllable-default`). The
  re-render pass mounts each with only the handler and checks a press changes what is drawn (`controlTodo`).
- **A request is not a result.** A press that asks the app for something (send, retry, approve, sign in) never shows the outcome itself: it
  runs the handler through `usePending(answer)` (`const { pending, run } = usePending([status, error])`, then `run(onRetry)`), shows `pending`
  on the pressed control (a spinner, `aria-busy`, no second press), and draws the outcome only from the props the app passes. Pending ends
  when a value in `answer` changes or the handler's promise settles. Only pure UI state (expanded, a hover, a selection tick) moves on its
  own. `PENDING_CASES` in `scripts/rerender.tsx` holds it (`pendingTodo`).
- **Keyboard and focus** (WAI-ARIA APG), held by the re-render pass on the web and the desktop:
  - Every control a keyboard reaches draws a focus state (`focus-visible:` in its spec); `kitCss` outlines it in Windows High Contrast.
  - A composite group (menu, menubar, toolbar, tablist, radiogroup, listbox) is one tab stop and moves with the arrows: Radix does this for
    its primitives; a kit-drawn group uses `useRovingKeys` (`lib/roving.ts`).
  - An overlay takes focus when it opens, traps Tab when modal, closes on Escape and gives focus back to its opener (Radix, or
    `useOverlayFocus` in `lib/focus.ts` for one the kit draws). A focused control that is replaced or goes away hands focus on
    (`useFocusHandoff`, `focusNear`); a busy control stays focusable (`aria-disabled`), never `disabled`.
  - A handler that consumes Escape or Enter calls `e.preventDefault()`, and returns first when `isComposing(e)` (`lib/keys.ts`).
  - `focusTodo` and `keysTodo` in `reports/generic.json` are the ratchets (empty).
- **Overlays portal into the root's host.** On the web and the desktop every overlay part's portal is `inlinePortal(X.Portal)` (or
  `Portal`) from `primitives/portal-mode.tsx`, never Radix's `Portal` straight. Portalled, it renders into the host element the nearest
  `AntFabricRoot` keeps at the end of `<body>` (`useOverlayHost` in `platform.tsx`), which carries the root's attributes and font, so the
  token variables (scoped to `[data-af-platform]`) and the theme's sheet reach the overlay; `portal={false}` draws it in place. The phone's
  counterpart is `PortalHost` (§11). The re-render pass holds it ("portal host" in the web root probes).
- **Status is announced, not a live region.** `announce()` (`lib/announce.ts` on the web, `lib/a11y.ts` on the phone) for a status that
  appears; `useAnnounce(text)` for one that changes in place. No component draws `aria-live`, `role="status"`, `role="alert"` or
  `accessibilityLiveRegion` with text in it (`pnpm check generic`, `liveTodo`).
- **Locale and direction.** Numbers, dates, currency and sorting use `useLocale()`, never a hard-coded `"en-US"`. A side in a class is
  logical where it should mirror (`ps-*`, `me-*`); the web's inline styles go through `rtl(style, useDirection())`; a transform or swipe
  direction reads `I18nManager.isRTL` on the phone.
- **Entrances** (menus and dialogs pop, sheets slide up, banners drop, toasts rise) play on mount, with the names in `MOTION`
  (`@antfabric/ui-core`). Reduced motion turns them off.
- **Liquid Glass** is on for iOS 26+ (`useTheme().glass`) and macOS 26+ (`usePlatform().glass`), never elsewhere. Only the control layer gets
  glass: bars, floating buttons, sheets, menus, banners.
- **Static components** (a separator, a heading) have no handlers but still mark their parts. A separator is `role="separator"` on the web
  (Radix's Separator, `decorative` for `role="none"`); on the phone, where `accessibilityRole` has no separator value, a line that only
  draws is hidden with `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`. Say which in the docs' `a11y`.
- **Generic, not AntFabric.** No product content in kit code (no fixed menus, product names, "Fabric", desktop-app actions): a product passes
  it through props and children. Sample data is AntFabric's own, in the docs (`#platform-eng`, `#design-crit`, real-sounding names from
  many cultures, AI agents called "Fabric"), never lorem ipsum. Copy is plain and specific. Coral means it needs you; one primary action per
  view. Every icon-only control has an accessible label.

## 14. Flows

A flow shows how a component works inside the apps, one step at a time: where its data comes from, what the person does, which event fires,
whose state changes, what moves, and what they see after. The component page draws it as a swimlane flowchart (Person, the component, App
state, Server · OS), one node per step with its `code`, and plays it on a live stage drawn by the kit.

- **Step kinds**, in the order they usually come: `data` (where the props come from), `trigger` (what the person does, or what arrives),
  `event` (the callback and its payload), `state` (what changes and who owns it), `effect` (a request, navigation, an OS call), `motion`
  (what moves, with `enter` naming the entrance), and `result` (what they see after).
- **The lane follows the kind**: `trigger` and `result` are the person's, `event` and `motion` the component's, `data` and `state` the app's,
  `effect` the server's or the OS's. A trigger that arrives rather than being done (a socket event, the connection dropping) says
  `lane: "system"`.
- **A step that differs per platform is two steps**, each with its own `platforms`.
- **`replay` frames** draw the component with `props`, or a `scene` composed from components (the CTA and the dialog it opens). Each frame
  names the `step` it starts at and holds for `hold` ms; a step with no frame keeps the frame before it. Keep a scene's structure the same
  between frames and only add or remove children: a component that appears plays its entrance.
- **`press`** draws a tap on the nth pressable of the frame (from 0, outermost pressables in document order), on the root of the component it
  names, or on the control whose label or text it is (`"press": "Back"`). Prefer the label: it survives a control added before it (Windows
  and Linux add a ☰ to the title bar). `pnpm frames <id> desktop windows` shows where each press lands.
