# Spike P0(a): hashing Tailwind classes as resolved declarations

**Question.** Can `pnpm check`'s snapshot keep hashing resolved declarations when a component moves from inline `style` to Tailwind v4 classes?

**Verdict: yes.** The 1.2 Button and a Button drawn only with Tailwind classes give the **same hash in 432 of 432 renders** through today's `normalise()`, with no change to `snapshot-hash.ts`. That covers 6 variants × 3 sizes × 5 states (rest, hover, pressed, focus, disabled), plus 18 extra shapes (no icon, trailing icon with `full`, a real `disabled` attribute), on web and desktop, light and dark, in the antfabric theme.

This holds when the classes produce the declarations 1.2 writes. Where 1.2 writes a shorthand that no Tailwind utility emits (`background`, `text-decoration`, a bare `box-shadow`, a multi-timing `transition`), the class is an arbitrary property (`[background:var(…)]`). Written the way a 2.0 author would write them (`bg-brand`, `no-underline`, `shadow-focus`, `ms-3xs`, the transition utilities), the same Button matches **0 of 432** under today's `normalise()`. With five candidate normaliser rules for the planned `~look` key it matches **432 of 432**, apart from one real visual difference (the transition easing, below).

Reproduce:

```bash
pnpm install
npx tsx --tsconfig apps/catalogue/scripts/tsconfig.json --import ./apps/catalogue/scripts/native.mjs spikes/cascade/compare.ts [--diff] [--json]
```

## Files

- `apps/catalogue/scripts/css-cascade.ts`: the engine (`createEngine(entryCss, base)` → `engine.apply(html, ctx)`).
- `spikes/cascade/entry.css`: the Tailwind entry. It has utilities only (no preflight), plus a `@theme inline` that maps utility names onto the **existing** `--af-*` variables (`--color-brand: var(--af-color-background-brand-default)` → `bg-brand`, `--spacing-control-md: var(--af-size-control-md)` → `h-control-md`). It also holds the forced-state variants: `@custom-variant hover (&:hover, [data-af-force~=hover] &)`, the same for `active`/`pressed`, `focus-visible`/`focus` and `disabled`.
- `spikes/cascade/button.tsx`: the 1.2 Button's markup with classes in place of styles, in three flavours (`exact`, `idiomatic`, `idiomatic-transition`).
- `spikes/cascade/compare.ts`: the matrix, the hashing, the controls, the cause list and the timings.
- `apps/catalogue/package.json`: devDependencies `tailwindcss@4.1.18` and `@tailwindcss/node@4.1.18`. linkedom was already there.

No kit file, `reports/*.json` or `snapshot-hash.ts` changed. `pnpm typecheck` and the full `pnpm check` pass on this branch.

## How the engine works

1. **Compile once.** It calls `compile(entryCss, { base })` once. On each render, it collects the class tokens in the markup and calls `build(newOnes)` only when a class has not been seen before (16 incremental builds over the whole run).
2. **Parse.** A small parser reads Tailwind's output, which is nested CSS with `&` substituted. It flattens `@layer` into a rank (unlayered wins) and keeps `@media` / `@supports` as conditions:
   - `(hover: hover)` is true, `@supports` is true, and `prefers-reduced-motion` comes from the render's context.
   - It reads `@property` for each `--tw-*` initial value and inherit flag.
   - It skips `@layer properties`, Tailwind's `@property` polyfill for old browsers, which holds the same values.
3. **Index.** A single-class selector (`.bg-brand`, and `.x::before` as a pseudo entry) is a map lookup, cached per class string. Any other selector is keyed by its subject's last class (or `*`). Only those go through `el.matches()` on a linkedom tree, which is parsed only when such a candidate exists. A selector with a dynamic pseudo-class (`:hover`, `:active`, `:focus-visible`) never matches, because nothing is hovered in a server render. States are forced through `data-af-force`.
4. **Cascade per element.** Rules are sorted by layer, then specificity, then order, with `!important` in reverse layer order. Custom properties that are not tokens (`--tw-*`) resolve through the element's own declarations, then inheritance, then the `@property` initial value, then the fallback. Invalid at computed time becomes `unset`. The custom properties are then dropped. The declarations go into `style` ahead of the inline ones. Every class the sheet knows is removed (`lucide lucide-plus` stays), and `data-af-force` is dropped.
5. **Normalise.** `normalise()` then runs unchanged: `--af-*` → the value for that platform, scheme and theme, then `calc()`, longhands, and sorting.

## Controls

- **States are told apart.** The 432 real renders give 384 distinct hashes. The 48 repeats are renders that really draw the same, such as soft and danger, where hover and pressed share a fill.
- **A missing state is caught.** A spike Button drawn *without* its forced state never passed for the forced one: 0 of 288.
- **Every selector was supported.** No selector threw in linkedom's `matches()`, and `:disabled` from a real attribute matched natively.

## Mismatches and their causes

`exact` has none. The `idiomatic` causes below are counted per render (432 per flavour):

| Cause | 1.2 inline | Tailwind emits | Renders | Fixable? |
|---|---|---|---|---|
| Fill shorthand | `background: #fe4632` | `background-color: #fe4632` | 432 | Yes. Expand `background: <one colour>` to `background-color` in the `~look` normaliser, or use `[background:…]` to keep the frozen keys. |
| Text decoration | `text-decoration: none` | `text-decoration-line: none` | 432 | Yes, the same way. |
| Transition shorthand | `transition: background 120ms E, color 120ms, transform 120ms` | `transition-property`, `-duration`, `-timing-function` | 432 | Yes for the form: expand `transition` and repeat the lists to length. |
| Transition easing | `color` and `transform` ease with `ease` | all three take the standard easing | 432 | **A real visual difference, not a hashing artefact.** Accept it as a fix in `parity.json`, or keep the arbitrary `[transition:…]`. `idiomatic-transition` proves this is the last cause: 432 of 432 under the lenient rules. |
| Focus ring | `box-shadow: <ring>` | `box-shadow: 0 0 #0000, 0 0 #0000, 0 0 #0000, 0 0 #0000, <ring>` | 72 | Yes. Drop transparent `0 0 #0000` layers in the normaliser, or use `[box-shadow:…]`. |
| Logical margin | `margin-left` (1.2's `rtl()` mirrors at render) | `margin-inline-start` (`ms-3xs`) | 360 | Yes. The `~look` normaliser maps logical to physical by the root's `dir`. |

Found and fixed while writing the engine (worth knowing for P1):

- **Comma spacing inside an arbitrary value.** `[transition:a,b]` compiles to `a,b`, and 1.2 writes `a, b`. `canonical()` compares the text, so the class has to be written as `,_b` (or the normaliser has to collapse whitespace after commas).
- **Border width utilities also set `border-style`.** They emit `border-style: var(--tw-border-style)`, which only matched because the engine seeds `--tw-border-style` from `@property` (`solid`).
- **The extra `--tw-*` declarations** (`--tw-leading`, `--tw-tracking`, `--tw-font-weight`) would break every hash if they were kept. The engine drops them after resolving.

## Timings (Apple Silicon, Node 26)

| Step | Time |
|---|---|
| Tailwind `compile()` of the entry | 12–21 ms, once per run |
| `build()` with new candidates | 0.6–4 ms each (16 builds in the run; candidates arrive lazily from the markup) |
| Real Button: `renderToString` + `normalise` | 0.18–0.22 ms per render |
| Spike Button: `renderToString` | 0.07 ms |
| Spike Button: `engine.apply` (cascade) | 0.19–0.21 ms, of which linkedom parse + `matches()` is about 0.10 ms |
| Spike Button: `normalise` | 0.08 ms |

That is about 0.027 ms per element (the Button renders are about 7 elements), and about half of it is linkedom. For scale, `pnpm check` drew 12,119 renders, again under neutral, plus 661 bare. Roughly 58% of the snapshot's renders are web or desktop. At 30–50 elements per render the engine would add about 10–20 s per full run as written. A DOM-free fast path for the one complex shape the kit uses (`[data-af-force~=x] .cls`, answered from the tag stack the engine already keeps) would remove most of the linkedom half. The pilot gate allows at most 2× today's `pnpm check`.

## What would change for real

**`snapshot-hash.ts`**

- **A cascade hook.** `normalise(html, platform, scheme, drawnIn)` takes an optional `cascade?: { engine, ctx }` and calls `engine.apply` before `resolveVars`. Today's keys are untouched when it is absent.
- **The token predicate.** `resolveVars` resolves only names starting `--af-`, and the engine resolves everything else. In 2.0 the semantic names are unprefixed (`--primary`, `--control-md`), so both must share one predicate from the generated token table: "a token → the table; anything else → the cascade". Otherwise `--primary` is left unresolved and named in `unknownVars`.
- **Instrumentation marks.** Add `data-slot` (and `data-af-force`, if Stage writes it before the engine runs) to the marks that are not hashed, as `PART_MARKS` does today.
- **A `lenient()`-style normaliser for the `~look` key.** It holds five rules: `background`, `text-decoration`, `box-shadow` zero layers, logical → physical by `dir`, and `transition` expansion with whitespace after commas collapsed. Keep it out of the frozen keys: applying it to them would move every hash that uses `background` or `transition`.
- **Pseudo-elements.** The engine writes them as `data-af-pseudo-before="…"` so their declarations are hashed. `canonical()` should sort those values as it sorts `style`.

**`check.tsx` and `rerender.tsx`**

- **Create the engine once.** `await createEngine(kitEntryCss, base)` at the top of `check.tsx` (the catalogue package is ESM, so top-level await works). The entry is `packages/core/theme.css`, the kit's utilities and the forced-state variants above. No `@source` scan is needed, because candidates come from the rendered markup.
- **Record through the engine.** `record()` calls `normalise(engine.apply(html, { reducedMotion }), …)`. `reducedMotion` comes from the existing `reduced-motion.ts`. `rerender.tsx` does the same on the mounted `outerHTML` (the engine is string-in, string-out, so happy-dom's own style engine is not needed). The focus check becomes "the ring host's declarations from `engine.apply` changed" rather than a comparison of `outerHTML`.
- **Forced states.** `Stage` passes the forced state as `data-af-force` on `AntFabricRoot`, which needs a prop. The kit's `ForceState` context can stay for the phone and for components not yet converted.
- **Themes.** A theme's CSS (`themeCss(theme)`, and theme rules on `[data-slot=…]`) must reach the engine as a second sheet per theme. The engine caches it per theme id, and its `--*` declarations scoped by `[data-af-theme-id]` must feed the token table (or the cascade) for that render.
- **The "every class compiles" rule.** It falls out of the engine for free: any class left on an element that is neither known to the sheet nor on an allowlist (`lucide*`, React Native Web's `r-*`) is an error.
- **React Native Web.** Its `r-*` classes keep going through `classRules` in `canonical()`. The engine leaves classes it does not know.

## Risks for P1

1. **Selector coverage.** The Button needed only single classes, one ancestor attribute and `:disabled`. Several things Tailwind emits have not been exercised:
   - `:where()` (`space-*`, `divide-*`), `:is()` / `:has()` (the `group-*`, `peer-*`, `has-*` and `in-*` variants), `*:` and `**:` child variants, `[data-state=open]`, and `:nth-*`.
   - linkedom's css-select handles most of these, and the specificity calculator approximates them.
   - `@container` queries are not handled at all, since there is no container size on the server.

   **Mitigation:** a selector test table, plus banning `@container` and width breakpoints (`sm:`) in the kit in favour of the `desktop:` / `mobile:` attribute variants.
2. **The two flavours are a decision, not a detail.** The `exact` style (arbitrary properties) keeps parity keys bit-for-bit but reads worse and fights tailwind-merge. The idiomatic style needs the `~look` key and its normaliser, and turns every transition easing like this one into a `parity.json` acceptance.

   **Recommendation:** idiomatic classes plus `~look`, as the plan says. Use `exact` only where a value has no utility.
3. **Declared, not computed.** Like today's hash, the engine hashes what each element declares, not what it inherits. Moving `text-body` from a span to its button changes the hash even when no pixel moves. The `~look` key could compute inherited properties (color, font-*) down the tag stack, which the engine already walks, at a small cost.
4. **Preflight and base styles.** If the kit ships Tailwind's preflight or base rules, they match every element and move every hash. Decide in P1 to treat `@layer base` as user-agent styles (excluded from the hash), or to include it from the first 2.0 snapshot.
5. **Tailwind version drift.** Utility sort order and emitted declarations (for example `border-*` setting `border-style`, the box-shadow layer list) can change between Tailwind releases and silently move hashes. Pin Tailwind exactly, and treat an upgrade like a token change: re-run, inspect, accept.
6. **Colour functions.** Opacity modifiers (`bg-primary/50`) and `color-mix()` compile to `color-mix(in oklab, …)`, which `normalise()` does not evaluate, where 1.2 has precomputed `rgba()`. These would need a colour evaluator in the normaliser, or an acceptance per component.
7. **Performance at catalogue scale** is untested beyond the Button. The DOM-free fast path and caching each element's whole result by (class string, ancestor force attribute) should be built in P1 before the pilot gate measures `pnpm check` time.
8. **Custom property edge cases.** These are handled minimally: `inherit` / `initial` / `unset` as values, `!important` inside custom properties, and `--af-*` set by a rule on an element (not in the token table). Each needs a test once the theme CSS and the 2.0 tokens land.
