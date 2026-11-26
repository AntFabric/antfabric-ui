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
  CSS-wide keyword (`leading-[inherit]`, `[font-style:inherit]`). If no utility says it, the vocabulary is missing a role: see section 7.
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
  `className="self-stretch w-full"` on the web and `style={stretch}` (`src/lib/layout.ts`) on the phone, which has no Uniwind yet.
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
- [ ] Phone file: same props and names, `onPress`, `slotProps` on every part, vendored primitive.
- [ ] Old files, recipe, docs and exports removed; every kit call site and docs scene moved to the new API.
- [ ] Docs v2: `kind`, `parts.root`, per-platform events, examples unchanged in number.
- [ ] New theme differences are semantic roles (section 7), listed in `reports/2.0/semantic-tokens.md`.
- [ ] `~look` equal; snapshot unchanged except `parity.json` entries with a finding id or a rename.
- [ ] `pnpm typecheck`, `pnpm check`, `pnpm rerender`, `pnpm api:lock`, `pnpm build:packages`, `pnpm verify:packages`.
