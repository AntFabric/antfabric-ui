/**
 * `pnpm check [id…]` — the library's tests.
 *
 *   docs     every prop an example, edge case or flow frame passes is declared; icons, tokens and
 *            component ids exist; flows line up (steps, frames, platforms); events' `args` and
 *            `changes` make sense; a `sample` is a valid value (an enum's option, an icon lucide has, never on an event); a matrix row
 *            of `cases` passes only declared props, under unique names, and never beside `values`. `pnpm check docs` also proves the two
 *            mechanisms on a Button fixture: `sample ?? default` and a cases row draw the very markup, count and order the plain docs do
 *   tokens   every token in tokens.ts has an entry in packages/core/tokens.map.json (where it came
 *            from), and every entry names a token that exists; sources are well formed and an
 *            `unmapped` one says why
 *   primitives  packages/core/src/primitives.ts (the product's Tier 1, written by `pnpm primitives`) is well formed: every primitive is text
 *            or a number and has a CSS variable, a type and a place in `primitiveMeta` (and no entry stands without a primitive), no two
 *            become one `--af-p-…` variable, and the pin says where it came from; every `"{primitives.…}"` in tokens.ts names a primitive
 *            that exists; no component or kit file reads a primitive. It is not compared with the product (CI has no checkout):
 *            `pnpm primitives --check` does that
 *   tokens.json  packages/core/tokens.json (the W3C Design Tokens file, `pnpm tokens:build`) equals what `tokensJson()` writes now,
 *            every token has a `$type` (its own or its group's), a `$value` of the shape that type needs and a description, no key is
 *            neither a `$` key nor a group, and its tokens are exactly the leaves of tokens.map.json
 *   semantic  the 2.0 vocabulary (part of `tokens`; `checkSemantic` says what it holds): theme.css, semantic.json and the tailwind-merge
 *            extension are current, each name is its 1.2 token in every cascade (a nested theme included) and in `semanticVars`, theme.css
 *            compiles with Tailwind to exactly the vocabulary and its variants, and `cn()` and `defineVariants` behave
 *   palette  the chart palette (part of `tokens`; `pnpm check tokens` runs it): for each theme the eight series against `color.background.card` hold OKLCH
 *            lightness in a band (light 0.43–0.77, dark 0.48–0.67), chroma of at least 0.10, neighbours at least 8 apart under protan and
 *            deutan vision (OKLab ΔE × 100, Machado–Oliveira–Fernandes 2009 at severity 1) and at least 15 apart in normal vision. A series
 *            under 3:1 on the card, and the last colour beside the first (where a ninth series wraps), are notes: the relief is the tooltip and
 *            "View as table" on every chart, and the lists that print each name and number (the read-aloud summary is heard, not printed)
 *   chart    the shared chart engine, `@antfabric/ui-core/chart` (`pnpm check chart`): a table of inputs and the outputs expected of the
 *            formatters, `valueDomain`, `niceScale`, `summarize`, `chartTable`, `tipRows`, `prepare` and `lttb`
 *   agent    the files an agent reads (`pnpm check agent`): packages/docs/components.json and llms.txt equal what `pnpm tokens:build` writes now
 *            (so a docs, recipe or token change that was not rebuilt shows), they parse, every component is in components.json with its
 *            props and recipe, and every path components.json cites exists
 *   architecture  the Architecture page can read the repository: `scan()` (the one `pnpm report` prints, so
 *            the page's totals equal the report's) runs and finds both kits, every `file:line` the
 *            page or a finding cites names a real line, a finding's counts resolve, and each h2
 *            has the id the search index links to
 *   literals  no component file holds more colour literals (hex, rgb), dimension literals (a number on a size key) or fixed text (JSX
 *            text, a string given to `aria-label`, `title`, `label` and the like) than its entry in `packages/<kit>/literals.allow.json`
 *            (a file with no entry may hold none): the ratchet. Fewer is a warning to
 *            run `pnpm literals:tighten`, which rewrites the files to the current counts and never raises one. What counts is
 *            described at the top of `src/lib/scan.ts` (`fixedText` for the text); ratios (`opacity: 0.5`) are reported, not banned
 *   strings  built-in text (`packages/core/src/strings`), read from each kit file's syntax tree (scripts/strings-ast.ts, no regular
 *            expressions): every id in `defaultStrings` (but `common`) is a docs id; a component that calls `useStrings("<id>", strings)`
 *            declares the `strings` prop and passes it; every call of the binding (`s(…)`, `s.parts(…)`, under any name) names a key the
 *            dictionary or `common` has, passes the template's placeholders as its variables (and `count` for a plural) and uses its result;
 *            every key is read by every kit that draws the component unless it is declared platform-only (`<category>Only`, typed by `OnlyOn`,
 *            collected by strings/index.ts: the named kit reads it, the other must not). Components that break one are in `stringsTodo` in
 *            reports/generic.json, their reasons printed, and the list only shrinks. The reader and the rules are tested on source written
 *            in `checkStrings`
 *   recipes  every component with a recipe in packages/core/src/recipes: each `$token` exists (for the platforms that read it), only
 *            vocabulary keys are used, every variant prop and value is a documented prop's option, every part is drawn (a
 *            `data-af-part` on the web, a `testID` of `<id>.<part>` on the phone, in at least one render), and each kit file reads
 *            no token the recipe does not grant (its entries for that kit, its `reads`, and the structural allowance: `space.*`,
 *            `duration.*`, `ease.*`). `pnpm check recipes` renders and checks just the components that have one. A theme's recipe
 *            overrides: `recipeFor` changes exactly the fixture's cells in every context, keeps identity, gives the recipe itself
 *            without an override, and `defineTheme` throws on every kind of bad override (`scripts/recipe-override.types.ts` is the types' half)
 *   helpers  no file under packages/react/src/lib is byte-identical to one under packages/react-native/src/lib (a fix would land in one
 *            copy only), and no kit declares a function or component that core also exports under the same name: a kit may re-export
 *            core's binding, not write its own. `pnpm check helpers` runs just this
 *   themes   themes and tenant branding (`pnpm check themes`, or `pnpm check brand`): a brand is a theme's (`defineTheme({ name, brand })`); resolving with
 *            one changes only the brand family and its dependents (`BRAND_PATHS`) and, for `fonts`, the two families and on the phone their files
 *            (`BRAND_FONT_PATHS`), an empty brand is no theme (id `""`, the plain profile, scheme and OS), the same inputs give the same (frozen)
 *            object, a bad colour or family throws, the web's variables under it are exactly the ones `brandValues` has, and the sample tenant's
 *            components draw on both kits (snapshot keys `brand/mobile` and `brand/web`).
 *            Themes: the `antfabric` preset is the empty theme (id `""`, no sheet, the very object `resolveTokens` gives without one); a fixture
 *            theme (a shared radius, a colour per scheme, a mobile size, an Android leaf, a brand and fonts) resolves as the precedence says
 *            (shared, scheme, profile, OS; base then theme at each) on every profile × scheme × OS through `tokenValues` and `resolveTokens`, and
 *            the base sheet plus `themeCss(fixture)`, cascaded as a browser would for each element, gives what `tokenValues` says; ids are stable
 *            (key order does not matter, a value does, one is pinned) and a bad path throws naming it. With no theme given, and with no root or
 *            provider at all, both kits draw `neutral`
 *   code     each kit's `XProps` has exactly the documented props for its platforms (plus `style`, `children`, `testID`, `part` and
 *            `strings`, which are not documented), every
 *            `useControllable(value, onEvent)` is declared as `onEvent.changes`, and no component imports one
 *            at a higher level than its own (an atom drawing a molecule, a molecule drawing an organism). It also holds the
 *            packages' import rules (`pnpm check code` runs just them): `recharts` only under packages/react/src/data/ and
 *            packages/react/src/components/data/, `react-native-gifted-charts` and `gifted-charts-core` only under the same two folders of
 *            packages/react-native/src/, `@tanstack/table-core`
 *            only under packages/core/src/table/, nothing third-party under packages/core/src/chart/, `lucide-react` and
 *            `lucide-react-native` only in their kit's src/lib/icons.ts, whose registry holds exactly the icon names the kit's source
 *            spells (`icons-ast.ts`), and a file under
 *            packages/{react,react-native}/src/templates/ imports only its kit's public entries (and core's). The app frame ships from
 *            each kit's `./shell` (`src/shell/index.ts`): no kit file outside src/shell/ imports that entry, or a file it re-exports (a
 *            category's every file when it re-exports the category's index), so the root and `./data` never reach it; the same of `./chat`
 *            (`src/chat/index.ts`, the conversation idiom), which neither the root, `./data` nor `./shell` reaches
 *   generic  the per-part `styles` prop (`pnpm check generic`, and part of `code`): a component that declares `styles` types it exactly
 *            `PartStyles<"<its id>">`, passes it to `useRecipe`, and does not document it (it is universal); a component with a recipe that
 *            does not declare it in every kit it has is listed in `stylesTodo` in reports/generic.json (sorted ids), and a listed one that
 *            now declares it must be taken off: the list only shrinks. Also a proof on Button: `styles` changes the part it names and
 *            nothing else, in both kits; `partStyle` (the recipe, the kit's inline styles, then `styles[part]`) on a table; and a probe over
 *            every component that declares `styles`: each drawing is drawn with `styles` giving every part a declaration no kit writes and
 *            every size, spacing, radius, colour, opacity and cursor it already had set to another value, and every part that appears must
 *            carry them (`styles` wins over the kit's own inline styles). A component that fails is in `stylesProofTodo` with its parts
 *            The probe also fails a component whose recipe has a `root` part when a drawing shows its parts and no root of its own
 *            (the web: its outermost part is not `root`; the phone: a part of it with no `<id>.root`); today's are in `stylesProofTodo` as `<kit>:root`.
 *            And the pass-through props: every drawing of every component, in both kits, drawn with an `id` and an `aria-label` (the phone's
 *            `nativeID` and `accessibilityLabel`), must carry both, once, on the element they name (a single-control composite's control, a
 *            sheet's dialog, else the root; `PASS_THROUGH_TARGET`), the product's name over the kit's; what fails is `passThroughTodo`
 *   conventions  reports/api/conventions.md as far as a machine reads it (`pnpm check conventions`, and part of `code`): no component declares
 *            `onChange` or `collapsed` (docs or either kit), a `required` prop has no documented `default`, every `changes: "<prop>"` event is named
 *            `on<Prop>Change`, and a prop passed to `useControllable` with its event has no destructuring default (handler only keeps its own state). What breaks a rule today is in `conventionsTodo` in reports/generic.json (`{ id: ["<rule>: <detail>"] }`): a violation not
 *            listed fails and a listed one that now passes must come off, so the list only shrinks
 *   defaults  a documented non-event prop with a `default` (not `required`) is the kit's: in the web and the phone kit, the component drawn
 *            with every documented default and again with that one left out draws the same markup. Mismatches are in `defaultsTodo`
 *            (`<id>.<prop>`) in reports/generic.json, and the list only shrinks
 *   renders  every example, variant, state, edge case and flow frame, drawn by the kit on every
 *            OS (and both iOS / macOS versions) on the server, with React's and React Native
 *            Web's warnings counted as failures; each frame's `press` must land on a control
 *   snapshot  one hash per component × platform (and per screen) of everything `renders` drew, with every
 *            `var(--af-…)` replaced by the value it has for that render's platform and theme (so a token's
 *            value changing shows, and a token's name changing does not), compared with
 *            reports/renders.snapshot.json so a refactor that claims "no pixel changes" has to prove it;
 *            `--update-snapshot` accepts a change (and with ids, only theirs). Every render is drawn twice, in two themes: first in
 *            `antfabric` (the keys `button/web`, `screen/inbox`, `button/web@mounted`, which parity holds) and then, as a second pass over the same
 *            set, in `neutral` (`button/web#neutral`, `screen/inbox#neutral`, `button/web@mounted#neutral`: what the kits draw with no theme).
 *            A third pass, `button/web#bare` (components only), is the rest render as a product gets it: the kit's defaults only (a `required` prop
 *            takes its `sample`), no `ANTFABRIC_STRINGS` and the `neutral` theme, on every OS
 *            The hash is over each element's *declarations*, not
 *            how they were written: their order, `border` against its longhands, and React Native Web classes against inline style
 *            do not change it, so moving a style table into another file can be proved to change no pixel
 *   parity   the look the library had at the commit reports/parity.json names stays (`pnpm check parity` draws everything, then
 *            compares reports/renders.snapshot.json with that commit's copy of it): every snapshot key the commit had, `@mounted` keys and
 *            screens included, is still there with the same hash and render count, unless its component or screen id is in the file's
 *            `accepted` (`{ "brand": "why it moved" }`); keys added since are free. Every token leaf in packages/core/tokens.json that the
 *            commit had keeps its `$value` and every mode under `$extensions` (new leaves are fine). `--update-snapshot` does not rewrite a
 *            parity key whose id is not accepted, and names the file to edit. Without git history for the commit (a shallow clone) the
 *            comparisons are skipped with a warning
 *
 *   cascade  every render goes through the cascade engine (css-cascade.ts) over the kit's Tailwind entry before `normalise()`: a class the
 *            sheet knows is hashed as its declarations; a render with none (every 1.2 one) takes the fast path, unchanged
 *   look     `<id>/<platform>~look` (look.ts) for a component that draws `data-slot`: its parts' declarations through the lenient rules, held to
 *            reports/look-1.2.json unless parity.json accepts it; `--capture-look <id…>` writes a 1.2 component's look there before conversion
 *   classes  the class pipeline's proofs on the fixtures (fixtures/proofs.tsx): cascade hash, forced state, ~look, class scanner, variants
 *            check, className probe and Uniwind render, each with a case it must pass and one it must fail (the focus proof: rerender.tsx).
 *            `literals` also holds the class rules (scan.ts `classFindings`, and every class compiling); the variants check and the className
 *            probe (class-checks.ts) run on real components once they draw `data-slot`
 *
 * Components a kit does not have yet are counted, not failed.
 */

// First, before either kit loads: the phone's reduced-motion answer is the run's, not the clock's (reduced-motion.ts says why).
import { reducedMotion, setReducedMotion } from "./reduced-motion";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { Platform as RN, View } from "react-native";
import { renderToString } from "react-dom/server";
import { dirname, join } from "node:path";
import { parseHTML } from "linkedom";
import { icons as lucide } from "lucide";
import { BRAND_FONT_PATHS, BRAND_PATHS, OS_VERSIONS, defaultStrings, formatParts, formatString, mergeStrings, stringsFor, stringsKey, PLATFORM_OS, PLATFORMS, STYLE_KEYS, antfabric, themes, brandValues, cssVarName, defineTheme, resolveTokens, tokens, tokensCss, themeCss, pascal, isReference, isTokenReference, tokenReferencePath, resolveAliases, primitiveAt, primitiveMeta, primitiveValue, primitiveVar, primitives, primitivesFrom, platformOf, recipeEntries, recipeFor, recipeLayers, mergeLayers, recipes, referencedPrimitives, referencePath, tokenMeta, tokenOf, tokenRegistry, tokenSource, tokenValues, type InteractionState, type OS, type Platform, type Recipe, type RecipeContext, type Scheme, type StateKey, type StyleKey, type StyleValue, type Theme, type ThemeInput } from "@antfabric/ui-core";
import * as Core from "@antfabric/ui-core";
import * as Naming from "@antfabric/ui-core/naming";
import { LegacyFab } from "./fixtures/legacy-fab";
import { LegacyFabNative } from "./fixtures/legacy-fab-native";
import * as ReactKit from "@antfabric/ui-react";
import * as NativeKit from "@antfabric/ui-react-native";
import * as ReactData from "@antfabric/ui-react/data";
import * as NativeData from "@antfabric/ui-react-native/data";
import * as ReactShell from "@antfabric/ui-react/shell";
import * as NativeShell from "@antfabric/ui-react-native/shell";
import * as ReactChat from "@antfabric/ui-react/chat";
import * as NativeChat from "@antfabric/ui-react-native/chat";
import { components, ownProps, registry, screens, shownValue, type ComponentDocs, type PropDoc, type Scene } from "@antfabric/ui-docs";
import { DefaultsProvider, STAGE_TODAY, SceneNode, Stage, Thing, kitComponent, resolveProps } from "../src/preview/kit";
import { pressTarget } from "../src/preview/press";
import { casesFor, defaultsFor, matrixCases, usedIds, withDefaults } from "../src/lib/library";
import { BRAND_SAMPLE, SAMPLE_TENANT } from "../src/lib/brand";
import { currentCounts, readAllowance, repoRoot, scan, stripComments } from "../src/lib/scan";
import { FINDINGS } from "../src/lib/findings";
import { brokenFindingRefs, citedRefs, countOf } from "../src/lib/architecture";
import { slug } from "../src/lib/search";
import { sourceFile } from "./sources";
import { missingPart, undeclaredPartProp, validDocsV2 } from "./fixtures/docs-v2";
import * as ReactRecipe from "../../../packages/react/src/lib/recipe";
import * as NativeRecipe from "../../../packages/react-native/src/lib/recipe";
import { placeholdersOf, readStrings, type FileStrings } from "./strings-ast";
import { readControllable } from "./controllable-ast";
import { readIconNames, readIconRegistry } from "./icons-ast";
import { platformOnly, type PlatformOnly, type StringTemplate } from "../../../packages/core/src/strings";
import { PART_MARKS, canonical, normalise, unknownVars, type DrawnIn } from "./snapshot-hash";
import { engineFor, kitEntry } from "./css-cascade";
import { LookRecorder, compareLooks, lookEntries, lookScope, readLookFile, writeLookFile } from "./look";
import { checkVariantSpec, classNameProbe, classRuleErrors } from "./class-checks";
import { kitPhoneEngineEntry, prepareUniwind, takeUnruled } from "./uniwind/runner";
import { applyUniwindOS } from "../src/preview/uniwind";
import { runClassProofs } from "./fixtures/proofs";
import type { AnySpec as VariantSpec } from "./class-checks";
import { citedPaths, componentsJson, llmsTxt } from "./agent-surface";
import { tokensJson, EXTENSION, REFERENCE } from "@antfabric/ui-core/dtcg";
import { tokenLeaves, tokenPaths } from "./token-leaves";
import { aliasTable, followAliases } from "../../../packages/core/src/alias";
import { flatten as flattenCss } from "../../../packages/core/src/css";
import { DEPRECATED_GEN, RENAMES_FILE, deprecatedGen, readRenames } from "./deprecated-gen";
import { rewrite as rewriteRenames } from "../../../packages/core/codemod/rename-tokens.mjs";
import { API_LOCK, apiDiff, apiSurface, breaking, major, readLock, type ApiSurface } from "./api-surface";
import { barLayout, barScale, bySign, chartTable, clampScore, easeFn, cellText as coreCellText, fitLabel, fmt as coreFmt, gaugeState, labelWidth, lineScale, goalsOf, lttb, meterReading as coreMeterReading, meterShown, meterTone, moved as coreMoved, nearestAxis, niceScale, onHalfRing, pickState, prepare as corePrepare, rowIds, segmentAt, segmentsOf, shareOf, sortRows, sparseLabels, summarize as coreSummarize, summarizeCompare as coreSummarizeCompare, summarizeGauge as coreSummarizeGauge, summarizeGoals as coreSummarizeGoals, summarizeSegments as coreSummarizeSegments, tipRows as coreTipRows, toggleRow, totalOf, valueDomain, valueParts as coreValueParts, whenOf, withAlpha, withoutSign, type CompareWords, type FormatSpec, type FormatWords, type GaugeWords, type GoalWords, type SegmentWords, type SummaryWords } from "@antfabric/ui-core/chart";
import { exceptZero, radarPoint, seriesMark, shortNumber, texturePath } from "@antfabric/ui-core/chart";
import { contrast, lightnessChroma, separation } from "../src/lib/palette";
import { rowCount } from "../src/lib/token-ref";

/** The words a format writes, in English: `defaultStrings.common`'s, filled the way every data component fills them from its own strings. */
const EN_WORDS: FormatWords = {
  unavailable: formatString(defaultStrings.common.unavailable),
  points: ({ value }) => formatString(defaultStrings.common.formatPoints, { value }),
  duration: ({ minutes, seconds }) => formatString(defaultStrings.common.formatDuration, { minutes, seconds }),
};
// The core helpers with English words, so the tests below read what each prints; a test of the words themselves passes another set.
const fmt = (spec: FormatSpec | undefined, value: unknown, locale?: string) => coreFmt(spec, value, EN_WORDS, locale);
const summarize = (i: Omit<Parameters<typeof coreSummarize>[0], "formatWords">, w: SummaryWords) => coreSummarize({ ...i, formatWords: EN_WORDS }, w);
const summarizeCompare = (i: Omit<Parameters<typeof coreSummarizeCompare>[0], "formatWords">, w: CompareWords) => coreSummarizeCompare({ ...i, formatWords: EN_WORDS }, w);
const summarizeGoals = (i: Omit<Parameters<typeof coreSummarizeGoals>[0], "formatWords">, w: GoalWords) => coreSummarizeGoals({ ...i, formatWords: EN_WORDS }, w);
const summarizeSegments = (i: Omit<Parameters<typeof coreSummarizeSegments>[0], "formatWords">, w: SegmentWords) => coreSummarizeSegments({ ...i, formatWords: EN_WORDS }, w);
const summarizeGauge = (i: Omit<Parameters<typeof coreSummarizeGauge>[0], "formatWords">, w: GaugeWords) => coreSummarizeGauge({ ...i, formatWords: EN_WORDS }, w);
const tipRows = (row: Parameters<typeof coreTipRows>[0], i: Omit<Parameters<typeof coreTipRows>[1], "formatWords">) => coreTipRows(row, { ...i, formatWords: EN_WORDS });
const valueParts = (spec: FormatSpec | undefined, value: unknown) => coreValueParts(spec, value, EN_WORDS);
const moved = (delta: number, format?: FormatSpec) => coreMoved(delta, EN_WORDS, format);
const meterReading = (value: number, max: number, format?: FormatSpec) => coreMeterReading(value, max, EN_WORDS, format);
const prepare = (data: Parameters<typeof corePrepare>[0], x: string, xFormat?: FormatSpec) => corePrepare(data, x, EN_WORDS, xFormat);

const only: string[] = [];
for (const a of process.argv.slice(2)) if (!a.startsWith("-")) only.push(a);
const parityRun = only.includes("parity");
const quiet = process.argv.includes("--quiet");
const updateSnapshot = process.argv.includes("--update-snapshot");
let errors = 0;
let warnings = 0;
let renders = 0;
let neutralRenders = 0;
let bareRenders = 0;
const waiting = new Map<string, number>();
/**
 * The cascade engine over the kit's Tailwind entry (`kitEntry()`, css-cascade.ts), compiled once for the run. Every render goes through it
 * before `normalise()`; a render with no class the sheet knows (every 1.2 render) takes its fast path and comes back as it was.
 */
const kitEngine = await engineFor(kitEntry());
/** `--capture-look <id…>`: write the named components' current (1.2) looks into reports/look-1.2.json, from this run's renders. */
const captureLook = process.argv.includes("--capture-look");
const err = (at: string, m: string) => {
  errors++;
  console.error(`  ✗ ${at}: ${m}`);
};
/** `--timing` prints how long each of the slower sections took. */
function timed(name: string, run: () => void) {
  const from = performance.now();
  run();
  if (process.argv.includes("--timing")) console.log(`  ${name}: ${((performance.now() - from) / 1000).toFixed(1)}s`);
}
const warn = (at: string, m: string) => {
  warnings++;
  if (!quiet) console.warn(`  ! ${at}: ${m}`);
};

/* ---------- tokens and icons ---------- */

const TOKENS = new Set<string>(tokenPaths());

// A token added or renamed without saying where it came from (or a map entry left behind for one that is gone) leaves provenance and drift unknowable.
function checkTokenMap() {
  const file = fileURLToPath(new URL("../../../packages/core/tokens.map.json", import.meta.url));
  const map = JSON.parse(readFileSync(file, "utf8")) as Record<string, { source?: string; mobile?: string; note?: string }>;
  const at = "tokens.map.json";
  for (const path of TOKENS) if (!map[path]) err(at, `token "${path}" has no entry`);
  // Two paths that kebab-case to one `--af-…` name (`size.control.md` and `control.h-md`) would silently share a value in the stylesheet.
  const named = new Map<string, string>();
  for (const path of TOKENS) {
    const v = cssVarName(path);
    const other = named.get(v);
    if (other) err(at, `"${other}" and "${path}" are both ${v}`);
    named.set(v, path);
  }
  for (const [path, e] of Object.entries(map)) {
    if (path.startsWith("$")) continue;
    if (!TOKENS.has(path)) err(at, `"${path}" is not a token in tokens.ts`);
    if (!/^(--[a-z0-9-]+|mobile:[A-Za-z0-9.]+|proposal|unmapped)$/.test(e.source ?? "")) err(at, `"${path}" has source "${e.source}": expected a product name (--fg-body), mobile:<path>, proposal or unmapped`);
    if (e.mobile && !/^mobile:[A-Za-z0-9.]+$/.test(e.mobile)) err(at, `"${path}" has mobile "${e.mobile}": expected mobile:<path>`);
    if (e.source === "unmapped" && !e.note) err(at, `"${path}" is unmapped without a note saying why`);
  }
}
// A primitives.ts that was hand-edited or half generated (a path with no variable, a value that is an object, two paths that become one `--af-p-…`) breaks every reference to it without the product being involved.
/**
 * `packages/core/src/token-registry.ts` against the tokens and the docs: every top-level group of `tokens.ts` is declared and every declared
 * group has a token; a component group names its owners, each a component the docs have, and a semantic group names none; and every
 * component that reads a component group in its recipe is one of that group's owners, so the list says who a change reaches.
 */
function checkRegistry() {
  const at = "packages/core/src/token-registry.ts";
  const groups = new Set(tokenPaths().map((p) => p.split(".")[0]!));
  for (const g of groups) if (!(g in tokenRegistry)) err(at, `the token group "${g}" is not declared`);
  const ids = new Set(components.map((c) => c.id));
  for (const [name, g] of Object.entries(tokenRegistry)) {
    if (!groups.has(name)) err(at, `"${name}" is declared and tokens.ts has no such group`);
    if (g.tier === "component" && !g.owners?.length) err(at, `"${name}" is a component group with no owners`);
    if (g.tier === "semantic" && g.owners?.length) err(at, `"${name}" is semantic and names owners: a role belongs to no component`);
    for (const o of g.owners ?? []) if (!ids.has(o)) err(at, `"${name}" is owned by "${o}", which is not a component id`);
    if (g.owners && [...g.owners].sort().join() !== g.owners.join()) err(at, `"${name}": owners are not in alphabetical order`);
    for (const key of g.internal ?? []) if (!TOKENS.has(`${name}.${key}`)) err(at, `"${name}" lists "${key}" as internal and ${name}.${key} is not a token`);
    if (g.internal && new Set(g.internal).size !== g.internal.length) err(at, `"${name}" lists an internal key twice`);
    if (g.internal && g.visibility === "internal") err(at, `"${name}" is internal as a whole and also lists internal keys`);
  }
  for (const p of tokenPaths()) if (p.split(".")[0]! in tokenRegistry) tokenMeta(p);
  for (const [id, recipe] of Object.entries(recipes)) {
    const read = new Set<string>();
    JSON.stringify(recipe, (_, v) => (typeof v === "string" && v.startsWith("$") ? (read.add(v.slice(1).split(".")[0]!), v) : v));
    for (const g of read) {
      const entry = tokenRegistry[g];
      if (entry?.tier === "component" && !entry.owners?.includes(id)) err(at, `recipe ${id} reads the component group "${g}" and is not one of its owners (${entry.owners?.join(", ")})`);
    }
  }
}

/**
 * The public surface against `reports/api.lock.json` (`scripts/api-surface.ts`): every token and every exported name is in the lock and
 * the lock holds nothing else, so the lock's diff is exactly what a change does to the people who installed the last version. `pnpm api:lock`
 * writes it, and refuses a removal without a major version. And against the lock the last release carried, when this version is already
 * tagged: a push after a release publishes the next patch, so nothing may have left (a major) or arrived (a minor) since that tag.
 */
function checkApi() {
  const lock = readLock();
  if (!lock) return err(API_LOCK, "is missing or not JSON: run `pnpm api:lock`");
  const now = apiSurface();
  const list = (lines: string[]) => `${lines.slice(0, 6).join("; ")}${lines.length > 6 ? `; and ${lines.length - 6} more` : ""}`;
  const diff = apiDiff(lock, now);
  if (lock.version !== now.version) err(API_LOCK, `was written at ${lock.version} and the packages are at ${now.version}: run \`pnpm api:lock\``);
  if (diff.added.length) err(API_LOCK, `${diff.added.length} public name(s) are not in the lock (${list(diff.added)}): run \`pnpm api:lock\` and commit it`);
  if (diff.removed.length) err(API_LOCK, `${diff.removed.length} name(s) in the lock are gone (${list(diff.removed)}): a removal breaks whoever installed ${lock.version}; keep a deprecated alias, or raise the major version and run \`pnpm api:lock\``);
  if (diff.changed.length) err(API_LOCK, `${diff.changed.length} token(s) are not what the lock says (${list(diff.changed)}): run \`pnpm api:lock\``);

  const tag = `v${now.version}`;
  if (git("rev-parse", "-q", "--verify", `refs/tags/${tag}`).status !== 0) return;
  const then = git("show", `${tag}:${API_LOCK}`);
  if (then.status !== 0) return;
  const since = apiDiff(JSON.parse(then.stdout) as ApiSurface, now);
  const broke = breaking(since);
  const [x, y] = now.version.split(".");
  if (broke.length) err("api", `${broke.length} breaking change(s) since ${tag} was released (${list(broke)}): the next push would publish them as a patch. Raise the version to ${major(now.version) + 1}.0.0 in packages/*/package.json`);
  else if (since.added.length) err("api", `${since.added.length} public name(s) were added since ${tag} was released (${list(since.added)}): the next push would publish them as a patch. Raise the version to ${x}.${Number(y) + 1}.0 in packages/*/package.json`);
}

/**
 * Aliases: a token whose value is another token (`"{border.subtle}"`). `tokens.ts` already refused, when it loaded, an alias whose target its
 * set does not have and one that comes back to itself. Here:
 *   - the two are one type (a colour is not a size);
 *   - the alias points down the tiers or along its own: at a semantic token, or at a token of its own component group. Never from a
 *     role at a component's token, never from one component's group at another's;
 *   - where a set laid over the alias's (a profile over shared, an OS over its profile) gives the target a value of its own, it declares
 *     the alias too. Otherwise the sheet's `var(--af-target)` follows the target there and `tokens` would not, and the readers disagree.
 * Then the engine itself, on a document of its own, so it is proven before `tokens.ts` holds an alias and after.
 */
function checkAliases() {
  const at = "packages/core/src/tokens.ts";
  const leaves = (tree: object, prefix = "", out = new Map<string, string | number>()) => {
    for (const [k, v] of Object.entries(tree)) {
      if (k.startsWith("$")) continue;
      if (typeof v === "object" && v) leaves(v, `${prefix}${k}.`, out);
      else out.set(`${prefix}${k}`, v as string | number);
    }
    return out;
  };
  const src = tokenSource as { shared: object; themes: Record<string, object>; profiles: Record<string, object>; os: Record<string, object> };
  const profiles = Object.entries(src.profiles).map(([name, set]) => ({ name: `profiles.${name}`, platform: name, set: leaves(set) }));
  const oses = Object.entries(src.os).map(([name, set]) => ({ name: `os.${name}`, platform: platformOf(name as OS) as string, set: leaves(set) }));
  // Each set with the sets laid over it.
  const sets: { name: string; set: Map<string, string | number>; over: { name: string; set: Map<string, string | number> }[] }[] = [
    { name: "shared", set: leaves(src.shared), over: [...profiles, ...oses] },
    ...Object.entries(src.themes).map(([name, set]) => ({ name: `themes.${name}`, set: leaves(set), over: [] })),
    ...profiles.map((p) => ({ name: p.name, set: p.set, over: oses.filter((o) => o.platform === p.platform) })),
    ...oses.map((o) => ({ name: o.name, set: o.set, over: [] })),
  ];
  let count = 0;
  for (const { name, set, over } of sets)
    for (const [path, v] of set) {
      if (!isTokenReference(v)) continue;
      count++;
      const to = tokenReferencePath(v);
      if (!set.has(to)) continue; // tokens.ts threw on this already
      const [a, b] = [tokenMeta(path), tokenMeta(to)];
      if (a.type !== b.type) err(at, `${name}.${path} is ${v}: a ${a.type} cannot be an alias of a ${b.type}`);
      if (!(b.tier === "semantic" || (a.tier === "component" && a.group === b.group)))
        err(at, `${name}.${path} is ${v}: an alias points at a semantic token or at one of its own group, never ${a.tier === "semantic" ? "from a role at a component's token" : "at another component's"}`);
      for (const o of over) if (o.set.has(to) && !o.set.has(path)) err(at, `${name}.${path} is ${v}, and ${o.name} gives ${to} a value of its own without declaring ${path}: add ${path} to ${o.name}, as the same alias or a value`);
    }

  // The engine, on its own document.
  const eng = "alias engine";
  const expect = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) err(eng, `${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  };
  const throws = (what: string, run: () => unknown, message: RegExp) => {
    try {
      run();
      err(eng, `${what} did not throw`);
    } catch (e) {
      if (!message.test(e instanceof Error ? e.message : String(e))) err(eng, `${what} threw "${e instanceof Error ? e.message : e}"`);
    }
  };
  expect("a chain resolves to its end", resolveAliases({ grid: { line: "{edge.soft}" }, edge: { soft: "{edge.base}", base: 5 } }, "t"), { grid: { line: 5 }, edge: { soft: 5, base: 5 } });
  throws("a cycle", () => resolveAliases({ a: { x: "{a.y}", y: "{a.x}" } }, "t"), /comes back to itself/);
  throws("a target the set does not have", () => resolveAliases({ a: { x: "{b.y}" } }, "t"), /has no token b\.y/);
  expect("the sheet writes an alias as its target's variable", flattenCss({ grid: { lineW: "{edge.softW}" }, edge: { softW: 1 } }, "", [], new Set()), [["--af-grid-line-w", "var(--af-edge-soft-w)"], ["--af-edge-soft-w", "1px"]]);
  const doc = {
    shared: { grid: { line: "{edge.soft}", rule: "{grid.line}" }, edge: { soft: 1 } },
    themes: { light: {
      ink: {
        chart: "{ink.body}",
        body: "#111",
      },
    }, dark: {
      ink: {
        chart: "{ink.body}",
        body: "#eee",
      },
    } },
    profiles: { web: {}, desktop: {}, mobile: {
      grid: {
        line: 9,
      },
    } },
    os: { android: {} },
  };
  const table = aliasTable(doc);
  const under = (c: { platform: Platform; scheme: Scheme; os?: OS }, theme: Parameters<typeof followAliases>[1], base: Record<string, string | number>) => {
    const out: Record<string, string | number> = { ...base };
    for (const layer of [theme.shared, theme.schemes[c.scheme], theme.profiles[c.platform], c.os ? theme.os[c.os] : undefined]) Object.assign(out, layer ?? {});
    followAliases(c, theme, (p) => out[p], (p, v) => void (out[p] = v), table);
    return out;
  };
  const desktop = { "grid.line": 1, "grid.rule": 1, "edge.soft": 1, "ink.chart": "#111", "ink.body": "#111" };
  const phone = { ...desktop, "grid.line": 9, "grid.rule": 9 };
  const none = { schemes: {}, profiles: {}, os: {} };
  expect("a theme that sets a target moves its alias, and the alias of that alias", under({ platform: "desktop", scheme: "light" }, { ...none, shared: { "edge.soft": 3 } }, desktop), { ...desktop, "edge.soft": 3, "grid.line": 3, "grid.rule": 3 });
  expect("a theme that sets the alias itself has said what it is", under({ platform: "desktop", scheme: "light" }, { ...none, shared: { "edge.soft": 3, "grid.line": 7 } }, desktop), { ...desktop, "edge.soft": 3, "grid.line": 7, "grid.rule": 7 });
  expect("a later base layer's own value beats the alias under it", under({ platform: "mobile", scheme: "light" }, { ...none, shared: { "edge.soft": 3 } }, phone), { ...phone, "edge.soft": 3 });
  expect("a scheme's alias follows that scheme's target", under({ platform: "desktop", scheme: "dark" }, { ...none, schemes: { dark: { "ink.body": "#fff" } } }, { ...desktop, "ink.chart": "#eee", "ink.body": "#eee" }), { ...desktop, "ink.chart": "#fff", "ink.body": "#fff" });

  // And through the real readers: a theme that sets a target and not its alias moves both, on the web and on the phone, in that scheme only.
  if (count) {
    const moved = defineTheme({ name: "alias follows", extends: null, tokens: { schemes: { light: {
      color: {
        border: {
          subtle: "#123456",
        },
      },
    } } } });
    expect("tokenValues follows a theme's target", tokenValues("web", "light", undefined, moved)[cssVarName("chart.gridColor")], "#123456");
    expect("resolveTokens follows a theme's target", resolveTokens("mobile", "light", { theme: moved }).chart.grid, "#123456");
    expect("the other scheme is left alone", tokenValues("web", "dark", undefined, moved)[cssVarName("chart.gridColor")], tokenValues("web", "dark")[cssVarName("color.border.subtle")]);
    const held = defineTheme({ name: "alias held", extends: null, tokens: { schemes: { light: {
      color: {
        border: {
          subtle: "#123456",
        },
      },
      chart: {
        gridColor: "#654321",
      },
    } } } });
    expect("a theme that sets the alias too keeps it", [tokenValues("web", "light", undefined, held)[cssVarName("chart.gridColor")], resolveTokens("mobile", "light", { theme: held }).chart.grid], ["#654321", "#654321"]);
    if (!themeCss(moved).includes("--af-color-border-subtle:#123456") || themeCss(moved).includes("--af-chart-grid-color")) err(eng, `themeCss sets the target and leaves the alias to follow: ${themeCss(moved)}`);
  }
  if (!quiet) console.log(`  aliases: ${count} in tokens.ts`);
}

/**
 * Renamed tokens (`packages/core/renames.json`, `packages/core/src/deprecated.ts`):
 *   - the generated file is what the list gives; each old path is gone from `tokens.ts` and each new one is a token there; no new path is
 *     itself an old one (a chain); an old path and a current one never need the same key to be a value and a group at once, so `t` can hold both;
 *   - no two names, old or new, become one CSS variable;
 *   - the old name still works where a consumer can have written it: the sheet declares its variable as the new one's, `t` holds it in
 *     both kits, a theme may set it, and `tokens.json` lists it as a deprecated alias;
 *   - nothing in this repository still reads one: the codemod, run dry over the packages, the catalogue and the docs, finds nothing.
 */
function checkDeprecated() {
  const at = RENAMES_FILE;
  const map = readRenames();
  if (readFileSync(join(repoRoot(), DEPRECATED_GEN), "utf8") !== deprecatedGen(map)) err(DEPRECATED_GEN, "is not what packages/core/renames.json gives: run `pnpm tokens:build`");
  const live = new Set(tokenPaths());
  const groupsOf = (paths: Iterable<string>) => new Set([...paths].flatMap((p) => p.split(".").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("."))));
  const [liveGroups, oldGroups] = [groupsOf(live), groupsOf(Object.keys(map))];
  const vars = new Map<string, string>([...live].map((p) => [cssVarName(p), p]));
  for (const [old, now] of Object.entries(map)) {
    if (live.has(old)) err(at, `${old} is renamed and is still a token in tokens.ts`);
    if (!live.has(now)) err(at, `${old} is renamed to ${now}, which is not a token`);
    if (now in map) err(at, `${old} is renamed to ${now}, which is itself renamed: name the last one`);
    if (liveGroups.has(old)) err(at, `the old name ${old} is a group of current tokens, so t.${old} cannot be a value`);
    if (oldGroups.has(now)) err(at, `${now} is a group of old names, so t.${now} cannot be a value while they are kept`);
    // A rename that only moved a dot keeps its variable (`font.weightBold` and `font.weight.bold` are both `--af-font-weight-bold`): that is one name, not two.
    const name = cssVarName(old);
    if (vars.has(name) && vars.get(name) !== now) err(at, `${old} and ${vars.get(name)} are both ${name}`);
    vars.set(name, old);
  }
  const n = Object.keys(map).length;
  if (n) {
    const [old, now] = Object.entries(map)[0]!;
    const sheet = tokensCss();
    const bare = tokensCss({ deprecated: false });
    for (const [o, w] of Object.entries(map)) {
      if (cssVarName(o) === cssVarName(w)) continue;
      if (!sheet.includes(`${cssVarName(o)}:var(${cssVarName(w)})`)) err(at, `tokensCss() does not declare ${cssVarName(o)} as ${cssVarName(w)}`);
      if (bare.includes(`${cssVarName(o)}:`)) err(at, `tokensCss({ deprecated: false }) still declares ${cssVarName(o)}`);
    }
    const read = (tree: unknown, path: string) => path.split(".").reduce<unknown>((x, k) => (x as Record<string, unknown> | undefined)?.[k], tree);
    for (const [o, w] of Object.entries(map)) {
      if (read(ReactKit.t, w) !== undefined && read(ReactKit.t, o) !== read(ReactKit.t, w)) err(at, `t.${o} is not t.${w} in the React kit`);
      const phone = resolveTokens("mobile", "light");
      if (read(phone, w) !== undefined && read(phone, o) !== read(phone, w)) err(at, `t.${o} is not t.${w} on the phone`);
    }
  }
  // The codemod leaves every current name alone, however it is written, so running it twice is running it once.
  const current = [...live].map((p) => `t.${p} tokens.themes.light.${p} "$${p}" ${cssVarName(p)} "${p}"`).join("\n");
  if (rewriteRenames(current, { strings: true }).text !== current) err(at, "the codemod rewrites a current token name: a new path reads as an old one somewhere");
  // Nothing here reads an old name. The files that are about the old names are left out.
  const SKIP = /(^|\/)(node_modules|dist|\.astro)\/|deprecated(\.gen)?\.ts$|primitives\.ts$|renames\.json$|CHANGELOG\.md$|MIGRATION\.md$|codemod\/|\.snapshot\.json$|components\.json$|tokens\.json$|tokens\.map\.json$/;
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = `${dir}/${f}`; return SKIP.test(p) ? [] : statSync(p).isDirectory() ? walk(p) : /\.(tsx?|mts|mjs|astro|css|md)$/.test(f) ? [p] : []; });
  if (n)
    for (const dir of ["packages/core/src", "packages/react/src", "packages/react-native/src", "packages/docs/src", "apps/catalogue/src"])
      for (const file of walk(join(repoRoot(), dir))) {
        const before = readFileSync(file, "utf8");
        const { count, text } = rewriteRenames(before);
        if (count && text !== before) err(file.slice(repoRoot().length + 1), `reads ${count} renamed token name(s): run \`node packages/core/codemod/rename-tokens.mjs ${dir}\``);
        // A read through the chart tokens (`const tk = useChartTokens()`, then `tk.kpi.loadS`) is a read of `t` the codemod's `t.` root does not see: spelt as `t.` here, it is found the same way.
        for (const name of new Set([...before.matchAll(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*useChartTokens\(\)/g)].map((m) => m[1]!)).values()) {
          if (name === "t") continue;
          const spelt = before.replace(new RegExp(`(?<![\\w$.])${name.replace(/\$/g, "\\$")}\\.`, "g"), "t.");
          const hit = rewriteRenames(spelt).count;
          if (hit) err(file.slice(repoRoot().length + 1), `reads ${hit} renamed token name(s) through \`${name} = useChartTokens()\`: run the codemod with a root of \`${name}\`, or rename them by hand (\`${name}.kpi.loadS\` is \`${name}.kpi.loadWidthSm\`)`);
        }
      }
}

/**
 * Every token's name against the grammar (`packages/core/src/naming.ts`): a semantic token is `category.property.role` with a property
 * its category has and no platform in it; a component token is `componentId.key` with a key in whole words that says what the value is.
 * What breaks a rule today is in `reports/names.allow.json` with the rule it breaks: a name not listed fails, and a listed one that now
 * passes must come off, so the list only shrinks. `naming.json` is what `namingJson()` writes.
 */
function checkNames() {
  const at = "names";
  const file = "reports/names.allow.json";
  const allowed = JSON.parse(readFileSync(join(repoRoot(), file), "utf8")) as Record<string, string[]>;
  if (readFileSync(join(repoRoot(), "packages/core/naming.json"), "utf8") !== Naming.namingJson()) err("packages/core/naming.json", "is stale: run `pnpm tokens:build`");
  if (readFileSync(join(repoRoot(), "GLOSSARY.md"), "utf8") !== Naming.glossaryMd()) err("GLOSSARY.md", "is stale: run `pnpm tokens:build`");
  // tokens.json against tokens.schema.json: every token's extension holds only what the schema declares, of the kind it declares.
  const schema = JSON.parse(readFileSync(join(repoRoot(), "packages/core/tokens.schema.json"), "utf8")) as { required: string[]; properties: Record<string, { enum?: unknown[]; const?: unknown; type?: string; pattern?: string }> };
  const visit = (node: Record<string, unknown>, path: string) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("$") || !v || typeof v !== "object") continue;
      const p = path ? `${path}.${k}` : k;
      if (!("$value" in v)) { visit(v as Record<string, unknown>, p); continue; }
      const ext = ((v as { $extensions?: Record<string, Record<string, unknown>> }).$extensions ?? {})[EXTENSION] ?? {};
      if (!p.startsWith("primitives.")) for (const r of schema.required) if (!(r in ext)) err("packages/core/tokens.schema.json", `${p} has no "${r}"`);
      for (const [key, value] of Object.entries(ext)) {
        const rule = schema.properties[key];
        if (!rule) err("packages/core/tokens.schema.json", `${p} carries "${key}", which the schema does not declare`);
        else if (rule.enum && !rule.enum.includes(value)) err("packages/core/tokens.schema.json", `${p}: ${key} is ${JSON.stringify(value)}, not one of ${rule.enum.join(", ")}`);
        else if (rule.const !== undefined && value !== rule.const) err("packages/core/tokens.schema.json", `${p}: ${key} is ${JSON.stringify(value)}, not ${String(rule.const)}`);
        else if (rule.type === "array" && !Array.isArray(value)) err("packages/core/tokens.schema.json", `${p}: ${key} is not a list`);
        else if (rule.type === "string" && (typeof value !== "string" || (rule.pattern !== undefined && !new RegExp(rule.pattern).test(value)))) err("packages/core/tokens.schema.json", `${p}: ${key} is ${JSON.stringify(value)}, which the schema does not allow`);
      }
    }
  };
  visit(JSON.parse(readFileSync(join(repoRoot(), "packages/core/tokens.json"), "utf8")) as Record<string, unknown>, "");
  // The 2.0 vocabulary (semantic.ts) against its grammar (`naming.vocabulary`): no exceptions.
  for (const [kind, names] of Object.entries(Core.semantic)) for (const name of Object.keys(names)) for (const p of Naming.semanticNameProblems(kind, name)) err("packages/core/src/semantic.ts", `${kind} "${name}": ${p}`);
  const found: Record<string, string[]> = {};
  for (const path of tokenPaths()) {
    const problems = Naming.tokenNameProblems(path);
    if (problems.length) found[path] = problems;
  }
  if (process.env.AF_TODO_WRITE === "1") return void writeFileSync(join(repoRoot(), file), `${JSON.stringify(found, null, 2)}\n`);
  for (const [path, problems] of Object.entries(found)) if (!(path in allowed)) err(at, `${path}: ${problems.join("; ")}. Rename it (with its old name in packages/core/renames.json), or it is the owner's call`);
  for (const path of Object.keys(allowed)) if (!(path in found)) err(file, `${path} is listed and its name now passes: take it off`);
}

function checkPrimitives() {
  const at = "primitives.ts";
  const flat = new Map<string, string | number>();
  const walk = (node: object, path: string) => {
    for (const [k, v] of Object.entries(node)) {
      const p = path ? `${path}.${k}` : k;
      if (typeof v === "string" || typeof v === "number") flat.set(p, v);
      else if (v && typeof v === "object") walk(v, p);
      else err(at, `${p} is ${JSON.stringify(v)}, not text, a number or a group`);
    }
  };
  walk(primitives, "");
  if (!flat.size) return err(at, "has no primitives");
  const TYPES = new Set(["color", "dimension", "duration", "cubicBezier", "fontFamily", "fontWeight", "number", "shadow", "gradient"]);
  const vars = new Map<string, string>();
  for (const [path, v] of flat) {
    if (typeof v === "string" && !v.trim()) err(at, `${path} is empty`);
    if (typeof v === "number" && !Number.isFinite(v)) err(at, `${path} is not a finite number`);
    const meta = primitiveMeta[path];
    if (!meta) {
      err(at, `${path} has no entry in primitiveMeta`);
      continue;
    }
    if (!/^--af-[a-z0-9-]+$/.test(meta.cssVar)) err(at, `${path} has cssVar "${meta.cssVar}", expected the product's --af-… name`);
    if (!TYPES.has(meta.type)) err(at, `${path} has type "${meta.type}", which tokens.json does not know`);
    if (meta.type === "fontWeight" && typeof v !== "number") err(at, `${path} is a fontWeight but not a number`);
    const name = primitiveVar(path);
    const other = vars.get(name);
    if (other) err(at, `"${other}" and "${path}" are both ${name}`);
    vars.set(name, path);
  }
  for (const path of Object.keys(primitiveMeta)) if (!flat.has(path)) err(at, `primitiveMeta has "${path}" but primitives has no such value`);
  if (!/^\d+\.\d+\.\d+/.test(primitivesFrom.version) || !primitivesFrom.commit) err(at, `primitivesFrom does not say where the mirror came from: ${JSON.stringify(primitivesFrom)}`);

  // A reference that names nothing (a typo, a primitive the product dropped) reaches a component as `undefined` or `never`.
  const refs = (node: object, where: string) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("$")) continue;
      if (typeof v === "object" && v) refs(v, `${where}.${k}`);
      else if (typeof v === "string" && v.startsWith("{")) {
        if (isTokenReference(v)) continue; // an alias of another token: checkAliases holds those
        if (!isReference(v)) err(at, `${where}.${k} is "${v}": a reference is {primitives.<path>}, or an alias {group.key}`);
        else if (primitiveAt(referencePath(v)) === undefined) err(at, `${where}.${k} points at ${v}, which primitives.ts does not have`);
      }
    }
  };
  refs(tokenSource.shared, "shared");
  for (const [m, t] of Object.entries(tokenSource.themes)) refs(t, `themes.${m}`);
  for (const [m, t] of Object.entries(tokenSource.profiles)) refs(t, `profiles.${m}`);
  for (const [m, t] of Object.entries(tokenSource.os)) refs(t, `os.${m}`);

  // Primitives are the product's layer under the roles; a component that read one would hold a literal the roles cannot move.
  const NAMES = ["primitives", "primitiveMeta", "primitivesFrom", "primitiveAt", "primitiveValue", "primitiveVar", "referencedPrimitives"];
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(`${dir}/${f}`).isDirectory() ? files(`${dir}/${f}`) : /\.tsx?$/.test(f) ? [`${dir}/${f}`] : []));
  const root = repoRoot();
  for (const kit of ["react", "react-native"]) {
    for (const file of files(`${root}/packages/${kit}/src`)) {
      const src = stripComments(readFileSync(file, "utf8"));
      const where = file.slice(root.length + 1);
      if (/\bt\.primitives\b|\bt\["primitives"\]|--af-p-/.test(src)) err(where, "reads a primitive (t.primitives or --af-p-…); components read roles");
      for (const m of src.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*"@antfabric\/ui-core"/g)) {
        const named = m[1]!.split(",").map((n) => n.trim().split(/\s+as\s+/)[0]!.replace(/^type\s+/, ""));
        const hit = named.find((n) => NAMES.includes(n));
        if (hit) err(where, `imports ${hit} from @antfabric/ui-core; components read roles, not primitives`);
      }
    }
  }
}
// A tokens.json that was not rebuilt after tokens.ts, descriptions.ts or the map changed ships stale values to every tool that reads it, and a token the format cannot read is ignored without a word.
function checkTokensJson() {
  const at = "tokens.json";
  const file = fileURLToPath(new URL("../../../packages/core/tokens.json", import.meta.url));
  let built: string;
  try {
    built = tokensJson();
  } catch (e) {
    return err(at, `tokensJson() throws: ${e instanceof Error ? e.message : String(e)}`);
  }
  const saved = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (saved !== built) err(at, `${saved ? "is stale" : "is missing"}: run \`pnpm tokens:build\` and commit packages/core/tokens.json`);
  let doc: Record<string, unknown>;
  try {
    doc = JSON.parse(saved);
  } catch {
    return err(at, "is not valid JSON");
  }

  const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  const dimension = (v: unknown) => isObj(v) && isNum(v.value) && (v.unit === "px" || v.unit === "rem");
  const colour = (v: unknown) =>
    isObj(v) && v.colorSpace === "srgb" && Array.isArray(v.components) && v.components.length === 3 && v.components.every((c) => isNum(c) && c >= 0 && c <= 1) &&
    (v.alpha === undefined || (isNum(v.alpha) && v.alpha >= 0 && v.alpha <= 1)) && (v.hex === undefined || (typeof v.hex === "string" && /^#[0-9a-f]{6}$/i.test(v.hex)));
  const layer = (v: unknown) =>
    isObj(v) && colour(v.color) && dimension(v.offsetX) && dimension(v.offsetY) && dimension(v.blur) && dimension(v.spread) && (v.inset === undefined || typeof v.inset === "boolean");
  const SHAPES: Record<string, [string, (v: unknown) => boolean]> = {
    color: ["a srgb colour object", colour],
    dimension: ["{ value, unit: px | rem }", dimension],
    duration: ["{ value, unit: ms | s }", (v) => isObj(v) && isNum(v.value) && (v.unit === "ms" || v.unit === "s")],
    cubicBezier: ["four numbers, x in 0..1", (v) => Array.isArray(v) && v.length === 4 && v.every(isNum) && (v as number[]).every((n, i) => i % 2 === 1 || (n >= 0 && n <= 1))],
    fontFamily: ["a string or a list of strings", (v) => typeof v === "string" || (Array.isArray(v) && v.length > 0 && v.every((f) => typeof f === "string"))],
    fontWeight: ["a number from 1 to 1000", (v) => isNum(v) && v >= 1 && v <= 1000],
    number: ["a number", isNum],
    shadow: ["a shadow object or a list of them", (v) => (Array.isArray(v) ? v.length > 0 && v.every(layer) : layer(v))],
    gradient: ["a list of { color, position 0..1 }", (v) => Array.isArray(v) && v.length > 1 && v.every((s) => isObj(s) && colour(s.color) && isNum(s.position) && s.position >= 0 && s.position <= 1)],
  };
  const valid = (type: string, v: unknown) => (typeof v === "string" && REFERENCE.test(v)) || SHAPES[type]![1](v);

  const found = new Set<string>();
  const renamed = new Set<string>();
  const pointedAt = new Set<string>();
  const walk = (node: Record<string, unknown>, path: string, inherited: string | undefined) => {
    const type = typeof node.$type === "string" ? node.$type : inherited;
    if (node.$type !== undefined && !(typeof node.$type === "string" && node.$type in SHAPES)) err(at, `${path || "root"} has $type ${JSON.stringify(node.$type)}, which is not one this file uses`);
    const where = path || "root";
    if ("$value" in node) {
      found.add(path);
      if (!type || !(type in SHAPES)) err(at, `${where} has no $type, its own or its group's`);
      else if (!valid(type, node.$value)) err(at, `${where} has a $value that is not ${SHAPES[type]![0]}: ${JSON.stringify(node.$value).slice(0, 80)}`);
      if (typeof node.$description !== "string" || !node.$description.trim()) err(at, `${where} has no $description`);
      const ext = isObj(node.$extensions) ? node.$extensions[EXTENSION] : undefined;
      const modes = isObj(ext) ? ext.modes : undefined;
      if (isObj(modes) && type && type in SHAPES) {
        for (const [m, v] of Object.entries(modes)) if (!valid(type, v)) err(at, `${where}: mode ${m} is not ${SHAPES[type]![0]}`);
      }
      for (const v of [node.$value, ...(isObj(modes) ? Object.values(modes) : [])]) if (typeof v === "string" && REFERENCE.test(v)) pointedAt.add(v.slice(1, -1));
      // A renamed token's old path stays as a deprecated alias (the format's `$deprecated`); it has no map entry of its own.
      if ("$deprecated" in node) renamed.add(where);
      for (const k of Object.keys(node)) if (!["$type", "$value", "$description", "$extensions", "$deprecated"].includes(k)) err(at, `${where} has "${k}", which a token does not`);
      return;
    }
    for (const [k, child] of Object.entries(node)) {
      if (k.startsWith("$")) continue;
      if (!isObj(child)) err(at, `${where}.${k} is neither a group nor a token`);
      else walk(child, path ? `${path}.${k}` : k, type);
    }
  };
  walk(doc, "", undefined);
  for (const [old, now] of Object.entries(readRenames())) if (!renamed.has(old)) err(at, `${old} was renamed to ${now} and tokens.json does not keep it as a deprecated alias`);

  // The `primitives` group is the product's, not a leaf of tokens.ts, so it has no map entry; what points into it must exist.
  const mapped = new Set(Object.keys(JSON.parse(readFileSync(fileURLToPath(new URL("../../../packages/core/tokens.map.json", import.meta.url)), "utf8"))).filter((k) => !k.startsWith("$")));
  const ours = new Set([...found].filter((p) => !p.startsWith("primitives.") && !renamed.has(p)));
  for (const p of mapped) if (!ours.has(p)) err(at, `tokens.map.json has "${p}" but tokens.json has no such token`);
  for (const p of ours) if (!mapped.has(p)) err(at, `"${p}" is in tokens.json but not in tokens.map.json`);
  for (const p of pointedAt) if (!found.has(p)) err(at, `a token points at {${p}}, which tokens.json does not declare`);
}
// A components.json or llms.txt that was not rebuilt after the docs, a recipe or a token changed hands an agent a component that is no longer there, a prop that moved, or a path that 404s.
function checkAgent() {
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const saved = (path: string) => (existsSync(root + path) ? readFileSync(root + path, "utf8") : "");
  let json: string;
  let text: string;
  try {
    json = componentsJson();
    text = llmsTxt();
  } catch (e) {
    return err("agent", `building components.json or llms.txt throws: ${e instanceof Error ? e.message : String(e)}`);
  }
  for (const [path, built] of [["packages/docs/components.json", json], ["llms.txt", text]] as const) {
    const have = saved(path);
    if (have !== built) err(path, `${have ? "is stale" : "is missing"}: run \`pnpm tokens:build\` and commit ${path}`);
  }
  let doc: { components?: Record<string, { props?: object; recipe?: object | null }> };
  try {
    doc = JSON.parse(json);
  } catch (e) {
    return err("components.json", `does not parse: ${e instanceof Error ? e.message : String(e)}`);
  }
  for (const c of components) {
    const entry = doc.components?.[c.id];
    if (!entry) err(`components.json ${c.id}`, "is missing");
    else if (!entry.props || ((recipes as Record<string, Recipe>)[c.id] && !entry.recipe)) err(`components.json ${c.id}`, "has no props or no recipe");
  }
  for (const { id, path } of citedPaths(json)) if (!existsSync(root + path)) err(`components.json ${id}`, `cites ${path}, which does not exist`);
  // llms.txt names the files to copy, and where the data and the templates are: each backticked path that looks like one must be there.
  for (const m of text.matchAll(/`((?:packages|apps)\/[A-Za-z0-9_./-]+|[A-Z-]+\.md)`/g)) {
    if (!existsSync(root + m[1]!)) err("llms.txt", `cites ${m[1]}, which does not exist`);
  }
}
// The Architecture page quotes the repository, so a scan that throws, a kit it cannot find, a cited line that has moved
// out of its file or a heading whose id search does not link to would leave the page wrong or blank. The page calls the
// same `scan(repoRoot())` that `pnpm report` prints, so its totals are equal by construction and need no second count.
function checkArchitecture() {
  const at = "architecture";
  const root = repoRoot();
  let result: ReturnType<typeof scan>;
  try {
    result = scan(root);
  } catch (e) {
    err(at, `scan() throws: ${e instanceof Error ? e.message : String(e)}`);
    return;
  }
  if (result.kits.length !== 2) err(at, `scan() found ${result.kits.length} kits, expected React and React Native`);
  for (const k of result.kits) if (!k.totals.files) err(at, `scan() found no component files in ${k.kit}`);
  if (!result.tokens.total) err(at, "scan() found no token leaves");

  try {
    citedRefs(root, result);
  } catch (e) {
    err(at, `a line the page cites is gone: ${e instanceof Error ? e.message : String(e)}`);
  }
  for (const m of brokenFindingRefs(root)) err("findings", m);

  const ids = new Set<string>();
  for (const f of FINDINGS) {
    if (ids.has(f.id)) err("findings", `id "${f.id}" is used twice`);
    ids.add(f.id);
    if (!f.count) continue;
    const now = countOf(result, f.count.key);
    if (!Number.isFinite(now)) err("findings", `${f.id}: ${f.count.key} is not a number the scan computes`);
    else if (now !== f.count.claimed) warn("findings", `${f.id} says ${f.count.key} is ${f.count.claimed}; the scan now says ${now}`);
  }

  const page = readFileSync(fileURLToPath(new URL("../src/pages/architecture.astro", import.meta.url)), "utf8");
  for (const m of page.matchAll(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g)) {
    const text = m[2]!.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const id = /\bid="([^"]+)"/.exec(m[1]!)?.[1];
    if (text.includes("{")) err(at, `h2 "${text}" is drawn from data, so search cannot index it`);
    else if (id !== slug(text)) err(at, `h2 "${text}" has id ${id ? `"${id}"` : "none"}; search links to "#${slug(text)}"`);
  }
}

// A component that takes a new colour or size literal where a token should be read (or any file whose count rose above its allowance) lets the debt grow while the burn-down is under way.
async function checkLiterals() {
  const root = repoRoot();
  const result = scan(root);
  // Class strings (2.0): the rules the text breaks, every class compiling, and none compiling to color-mix() over a variable. The phone kit's
  // classes compile against Uniwind's entry, built only when a phone file has any.
  for (const kit of result.kits) {
    const phone = kit.kit.endsWith("react-native");
    const withClasses = kit.files.filter((f) => f.classes.length);
    if (!withClasses.length) continue;
    const engine = phone ? await engineFor(kitPhoneEngineEntry()) : kitEngine;
    for (const f of withClasses) for (const e of classRuleErrors(f.classes, engine, { phone })) err(f.file, e);
  }
  for (const kit of result.kits) {
    const allow = readAllowance(root, kit.kit);
    const at = `literals ${kit.kit.replace("packages/", "")}`;
    if (!allow) {
      err(at, `${kit.kit}/literals.allow.json is missing: run \`pnpm literals:tighten\``);
      continue;
    }
    const now = currentCounts(kit);
    for (const f of kit.files) {
      const a = allow[f.file] ?? { colours: 0, dimensions: 0, text: 0 };
      for (const [what, found, max] of [["colours", f.colours, a.colours], ["dimensions", f.dimensions, a.dimensions], ["text", f.text, a.text ?? 0]] as const) {
        if (found.length <= max) continue;
        const lines = found.map((l) => `    line ${l.line}: ${l.prop ? `${l.prop}: ` : ""}${l.value}`).join("\n");
        if (what === "text") err(f.file, `${found.length} fixed text, allowed ${max}: a component's words come from useStrings (see AUTHORING.md, Built-in text), not from the file\n${lines}`);
        else err(f.file, `${found.length} ${what}, allowed ${max}: a new literal needs a token (or take another out first)\n${lines}`);
      }
    }
    const files = new Set(kit.files.map((f) => f.file));
    for (const file of Object.keys(allow)) {
      if (!files.has(file)) warn(file, "is in literals.allow.json but is not a component file: run `pnpm literals:tighten`");
      else if (allow[file]!.colours > (now[file]?.colours ?? 0) || allow[file]!.dimensions > (now[file]?.dimensions ?? 0) || (allow[file]!.text ?? 0) > (now[file]?.text ?? 0)) {
        const n = now[file] ?? { colours: 0, dimensions: 0, text: 0 };
        warn(file, `holds ${n.colours} colours, ${n.dimensions} dimensions and ${n.text} fixed text, allowed ${allow[file]!.colours}, ${allow[file]!.dimensions} and ${allow[file]!.text ?? 0}: run \`pnpm literals:tighten\``);
      }
    }
  }
}

// Text and marks hold their contrast in both shipped themes and two tenant probes, light and dark (WCAG 1.4.3 and 1.4.11): 4.5:1 for text on the
// brand fill (at rest, hovered and pressed) and body text on the surfaces, 3:1 for a chart mark and the focus ring on the card. A colour with alpha
// is laid over what it sits on first. What fails today and is out of reach is in `contrastTodo` (reports/generic.json) with its reason; the list only shrinks.
function checkContrast() {
  const at = "contrast";
  const todo = readGeneric().contrastTodo ?? {};
  type RGBA = [number, number, number, number];
  const parse = (v: string): RGBA => {
    const s = v.trim();
    const h = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s)?.[1];
    if (h) {
      const full = h.length <= 4 ? [...h].map((c) => c + c).join("") : h;
      const n = [0, 2, 4, 6].map((i) => (i < full.length ? parseInt(full.slice(i, i + 2), 16) : 255));
      return [n[0]!, n[1]!, n[2]!, n[3]! / 255];
    }
    const m = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(s);
    if (!m) throw new Error(`"${v}" is not a colour the contrast check reads`);
    const a = m[4] === undefined ? 1 : Number(m[4]) / (m[5] ? 100 : 1);
    return [Number(m[1]), Number(m[2]), Number(m[3]), a];
  };
  const over = ([r, g, b, a]: RGBA, [R, G, B]: RGBA): RGBA => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];
  const lum = ([r, g, b]: RGBA) => {
    const l = [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * l[0]! + 0.7152 * l[1]! + 0.0722 * l[2]!;
  };
  const ratio = (a: RGBA, b: RGBA) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
    return (x + 0.05) / (y + 0.05);
  };
  const SURFACES = ["color.background.page", "color.background.card", "color.background.raised", "color.background.sidebar"];
  const MARKS = [...Array.from({ length: 8 }, (_, i) => `chart.series${i + 1}Color`), "chart.previousColor", "chart.otherColor", "color.background.data.accent", "color.background.data.positive", "color.background.data.negative", "color.background.data.warning", "color.border.focus"];
  const pairs: [fg: string, bg: string, min: number][] = [
    ...["color.background.brand.default", "color.background.brand.hover", "color.background.brand.pressed"].map((bg) => ["color.text.onBrand", bg, 4.5] as [string, string, number]),
    ...["color.text.body", "color.text.muted"].flatMap((fg) => SURFACES.map((bg) => [fg, bg, 4.5] as [string, string, number])),
    ...MARKS.map((fg) => [fg, "color.background.card", 3] as [string, string, number]),
  ];
  const probes: [string, Theme][] = [
    ["antfabric", antfabric],
    ["neutral", themes.neutral],
    ["indigo", defineTheme({ name: "Indigo", brand: { primary: "#4F46E5" } })],
    ["yellow", defineTheme({ name: "Yellow", brand: { primary: "#FACC15" } })],
  ];
  const seen = new Set<string>();
  const rows: string[] = [];
  for (const [name, theme] of probes)
    for (const scheme of ["light", "dark"] as const) {
      // The web's values (not `resolveTokens`, whose memo is bounded and would push out what `checkBrand` holds it to).
      const values = tokenValues("web", scheme, undefined, theme);
      const get = (path: string) => parse(values[cssVarName(path)]!);
      const page = over(get("color.background.page"), scheme === "light" ? [255, 255, 255, 1] : [0, 0, 0, 1]);
      for (const [fg, bg, min] of pairs) {
        const ground = bg === "color.background.page" ? page : over(get(bg), page);
        const r = ratio(over(get(fg), ground), ground);
        const key = `${name}/${scheme}: ${fg} on ${bg}`;
        seen.add(key);
        const listed = key in todo;
        if (r + 0.005 < min && !listed) err(at, `${key} is ${r.toFixed(2)}:1, under ${min}:1. Fix the token, or list "${key}" in contrastTodo in reports/generic.json with the reason`);
        else if (r + 0.005 >= min && listed) err(GENERIC_AT, `contrastTodo lists "${key}", which now holds ${r.toFixed(2)}:1: take it off`);
        else if (listed) rows.push(`${key} ${r.toFixed(2)}:1`);
      }
    }
  // The 2.0 vocabulary's pairs: every colour `X` that has an `X-foreground`, in both presets and schemes. Measured and reported, not held:
  // a pair under 4.5:1 is a warning (P1 changes no value; reports/2.0/semantic-tokens.md lists them).
  const colours = Core.semantic.color as Record<string, string>;
  const under: string[] = [];
  for (const [name, theme] of [["antfabric", antfabric], ["neutral", themes.neutral]] as const)
    for (const scheme of ["light", "dark"] as const) {
      const values = tokenValues("web", scheme, undefined, theme);
      const get = (path: string) => parse(values[cssVarName(path)]!);
      const page = over(get("color.background.page"), scheme === "light" ? [255, 255, 255, 1] : [0, 0, 0, 1]);
      for (const [role, source] of Object.entries(colours)) {
        const fg = colours[`${role}-foreground`];
        if (!fg) continue;
        const ground = over(get(source), page);
        const r = ratio(over(get(fg), ground), ground);
        if (r + 0.005 < 4.5) under.push(`${name}/${scheme}: ${role}-foreground on ${role} ${r.toFixed(2)}:1`);
      }
    }
  if (under.length) warn(at, `(2.0 pairs under 4.5:1, reported only) ${under.join("; ")}`);
  const keys = Object.keys(todo);
  if (keys.some((k, i) => i > 0 && keys[i - 1]! >= k)) err(GENERIC_AT, "contrastTodo is not sorted");
  for (const [k, why] of Object.entries(todo)) {
    if (!seen.has(k)) err(GENERIC_AT, `contrastTodo: "${k}" is not a pair the contrast check measures`);
    if (!why.trim()) err(GENERIC_AT, `contrastTodo: "${k}" has no reason`);
  }
  if (!quiet && rows.length) console.warn(`  ! ${at}: (contrastTodo) ${rows.join("; ")}`);
}

// A chart palette whose colours sit too light or too close together fails the people it is for: a series that vanishes on the card, two that merge for someone who cannot tell red from green.
function checkPalette() {
  const at = "palette";
  const BAND = { light: [0.43, 0.77], dark: [0.48, 0.67] } as const;
  const MIN_CHROMA = 0.099; // 0.10, less what the colours' rounding to a hex costs
  const MIN_BLIND = 8;
  const MIN_NORMAL = 15;
  const EPS = 0.0005; // lightness is held to three places
  for (const theme of ["light", "dark"] as const) {
    const t = tokens.themes[theme];
    const series = Object.keys(t.chart).filter((k) => /^series\d+Color$/.test(k)).sort() as (keyof typeof t.chart)[];
    if (series.length !== 8) err(at, `${theme}: ${series.length} series colours, expected 8`);
    const colours = series.map((k) => t.chart[k]) as string[];
    const [lo, hi] = BAND[theme];
    const lc = colours.map(lightnessChroma);
    colours.forEach((c, i) => {
      if (lc[i]!.l < lo - EPS || lc[i]!.l > hi + EPS) err(at, `${theme} series ${i + 1} ${c}: lightness ${lc[i]!.l.toFixed(3)} is outside ${lo}–${hi}`);
      if (lc[i]!.c < MIN_CHROMA) err(at, `${theme} series ${i + 1} ${c}: chroma ${lc[i]!.c.toFixed(3)} is under 0.10`);
    });
    let blind = Infinity;
    let normal = Infinity;
    for (let i = 0; i < colours.length - 1; i++) {
      const s = separation(colours[i]!, colours[i + 1]!);
      blind = Math.min(blind, s.colourBlind);
      normal = Math.min(normal, s.normal);
      if (s.colourBlind < MIN_BLIND) err(at, `${theme} series ${i + 1} and ${i + 2}: ${s.colourBlind.toFixed(1)} apart under protan or deutan vision, need ${MIN_BLIND}`);
      if (s.normal < MIN_NORMAL) err(at, `${theme} series ${i + 1} and ${i + 2}: ${s.normal.toFixed(1)} apart, need ${MIN_NORMAL}`);
    }
    const card = t.color.background.card;
    const low = colours.flatMap((c, i) => (contrast(c, card) < 3 ? [i + 1] : []));
    const wrap = separation(colours[colours.length - 1]!, colours[0]!);
    if (!quiet) {
      console.log(
        `  palette ${theme}: ${colours.length} series, lightness ${Math.min(...lc.map((x) => x.l)).toFixed(3)}–${Math.max(...lc.map((x) => x.l)).toFixed(3)}, chroma ≥ ${Math.min(...lc.map((x) => x.c)).toFixed(3)}, neighbours ≥ ${blind.toFixed(1)} colour-blind and ≥ ${normal.toFixed(1)} normal; ` +
          `under 3:1 on the card: ${low.length ? low.join(", ") : "none"}; 8 beside 1 (a ninth series wraps): ${wrap.colourBlind.toFixed(1)} colour-blind, ${wrap.normal.toFixed(1)} normal`,
      );
    }
  }
}

// The shared chart engine has no unit framework to lean on: each case is an input and the output it must give, so a change to a format or a tick shows as a line here.
function checkChart() {
  const at = "chart";
  let cases = 0;
  const same = (what: string, got: unknown, want: unknown) => {
    cases++;
    if (JSON.stringify(got) !== JSON.stringify(want)) err(at, `${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  };
  const utc = Date.UTC(2026, 2, 15);

  // Formatters, through Intl: a name, its options, a locale; a missing value is an en dash.
  const fmts: [string, Parameters<typeof fmt>, string][] = [
    ["integer", ["integer", 1234.6], "1,235"],
    ["integer, de-DE", ["integer", 1234.6, "de-DE"], "1.235"],
    ["decimal with a unit", [{ type: "decimal", unit: "ms" }, 12.34], "12.3ms"],
    ["decimal, digits", [{ type: "decimal", digits: 2 }, 12.345], "12.35"],
    ["compact thousands", ["compact", 12400], "12.4K"],
    ["compact millions", ["compact", 3_200_000], "3.2M"],
    ["compact, under a thousand", ["compact", 987], "987"],
    ["percent", ["percent", 0.124], "12.4%"],
    ["percent, digits 0", [{ type: "percent", digits: 0 }, 0.126], "13%"],
    ["percent, signed gain", [{ type: "percent", sign: true }, 0.124], "+12.4%"],
    ["percent, signed loss", [{ type: "percent", sign: true }, -0.05], "-5%"],
    ["percent, signed zero", [{ type: "percent", sign: true }, 0], "0%"],
    ["points, gain", ["points", 0.032], "+3.2 pts"],
    ["points, loss", ["points", -0.032], "-3.2 pts"],
    ["points, zero", ["points", 0], "0.0 pts"],
    ["points, unsigned", [{ type: "points", sign: false }, -0.032], "3.2 pts"],
    ["currency", ["currency", 12400], "$12,400"],
    ["currency, compact", [{ type: "currency", compact: true }, 12400], "$12.4K"],
    ["currency, euro", [{ type: "currency", currency: "EUR" }, 1234], "€1,234"],
    ["month", [{ type: "month", timeZone: "UTC" }, new Date(utc)], "Mar"],
    ["day", [{ type: "day", timeZone: "UTC" }, new Date(utc)], "Mar 15"],
    ["date", [{ type: "date", timeZone: "UTC" }, new Date(utc)], "Mar 15, 2026"],
    ["date from a timestamp", [{ type: "date", timeZone: "UTC" }, utc], "Mar 15, 2026"],
    ["duration", ["duration", 125], "2m 05s"],
    ["duration, under a minute", ["duration", 45], "0m 45s"],
    ["duration, rounds up to the minute", ["duration", 59.6], "1m 00s"],
    ["a function", [(v: number) => `${v}!`, 3], "3!"],
    ["no spec, a number", [undefined, 42], "42"],
    ["no spec, text", [undefined, "Mon"], "Mon"],
    ["missing", ["integer", null], "–"],
    ["undefined", ["integer", undefined], "–"],
    ["NaN", ["compact", NaN], "–"],
    // The review's inputs (reports/audit/2026-11-23-component-review.md, batch 5).
    ["date, an ISO date-only string (H8)", ["date", "2026-05-01"], "May 1, 2026"],
    ["month, an ISO date-only string (H8)", ["month", "2026-05-01"], "May"],
    ["day, an ISO date-only string (H8)", ["day", "2026-03-01"], "Mar 1"],
    ["date, a full ISO date-time is its instant", [{ type: "date", timeZone: "UTC" }, "2026-03-15T12:00:00Z"], "Mar 15, 2026"],
    ["date, text that is not a date (H8)", ["date", "soon"], "–"],
    ["date, an invalid Date", ["date", new Date(Number.NaN)], "–"],
    ["date, a timestamp past what a Date holds", ["date", Infinity], "–"],
    ["no spec, an invalid Date", [undefined, new Date(Number.NaN)], "–"],
    ["currency keeps whole units by default (M44)", ["currency", 19.99], "$20"],
    ["currency, digits 2 prints cents (M44)", [{ type: "currency", digits: 2 }, 19.99], "$19.99"],
    ["currency, digits leave compact alone (M44)", [{ type: "currency", compact: true, digits: 2 }, 12400], "$12.4K"],
    ["points, a loss that rounds to nothing (L64)", ["points", -0.0001], "0.0 pts"],
    ["points, a gain that rounds to nothing (L64)", ["points", 0.0001], "0.0 pts"],
    ["points, numeric text", ["points", "0.032"], "+3.2 pts"],
    ["duration, negative (L64)", ["duration", -150], "-2m 30s"],
    ["duration, negative under a second is zero (L64)", ["duration", -0.4], "0m 00s"],
    ["integer, text that is not a number (L64)", ["integer", "abc"], "–"],
    ["percent, text that is not a number (L64)", ["percent", "abc"], "–"],
    ["duration, text that is not a number (L64)", ["duration", "abc"], "–"],
    ["integer, empty text", ["integer", ""], "–"],
    ["integer, numeric text", ["integer", "1234.6"], "1,235"],
  ];
  for (const [what, args, want] of fmts) same(`fmt ${what}`, fmt(...args), want);
  // The words a format writes are the caller's: another language's set changes the dash, the points and the duration, and nothing else.
  const other: FormatWords = { unavailable: "n/d", points: ({ value }) => `${value} pp`, duration: ({ minutes, seconds }) => `${minutes} min ${seconds} s` };
  same("fmt, the dash in other words", [coreFmt("integer", null, other), coreFmt("compact", NaN, other)], ["n/d", "n/d"]);
  same("fmt, points in other words", [coreFmt("points", 0.031, other), coreFmt("points", -0.031, other), coreFmt({ type: "points", sign: false }, 0.031, other)], ["+3.1 pp", "-3.1 pp", "3.1 pp"]);
  same("fmt, a duration in other words", coreFmt("duration", 125, other), "2 min 05 s");
  same("fmt, other words leave numbers and dates alone", [coreFmt("integer", 1234.6, other), coreFmt({ type: "month", timeZone: "UTC" }, new Date(utc), other)], ["1,235", "Mar"]);
  same("cellText, a blank is the words' dash", [coreCellText({ key: "n", label: "N" }, null, other), coreCellText({ key: "n", label: "N", cell: "number", format: "duration" }, 61, other)], ["n/d", "1 min 01 s"]);
  // A date-only string is a calendar day: its own day in every zone (and so on the server and the client alike), while a full date-time is an
  // instant and the zone decides its day (H9). The zones are passed in, so the result does not hang on the zone this check runs in.
  for (const timeZone of ["UTC", "America/Los_Angeles", "Asia/Tokyo", "Pacific/Kiritimati", "Pacific/Pago_Pago"]) {
    same(`fmt, a date-only string is its own day in ${timeZone} (H9)`, [fmt({ type: "date", timeZone }, "2026-03-01"), fmt({ type: "day", timeZone }, "2026-12-31"), fmt({ type: "month", timeZone }, "2026-01-01")], ["Mar 1, 2026", "Dec 31", "Jan"]);
    same(`cellText, a date-only string is its own day in ${timeZone} (H9)`, coreCellText({ key: "d", label: "D", cell: "date", format: { type: "date", timeZone } }, "2026-03-01", EN_WORDS), "Mar 1, 2026");
  }
  same("cellText, a date-only string in the viewer's own zone (H9)", coreCellText({ key: "d", label: "D", cell: "date" }, "2026-03-01", EN_WORDS), "Mar 1, 2026");
  same("fmt, a date-time keeps its zone", [fmt({ type: "date", timeZone: "America/Los_Angeles" }, "2026-03-01T03:00:00Z"), fmt({ type: "date", timeZone: "Asia/Tokyo" }, "2026-03-01T03:00:00Z")], ["Feb 28, 2026", "Mar 1, 2026"]);
  same("cellText, a date function is handed the timestamp", coreCellText({ key: "d", label: "D", cell: "date", format: (v: number) => String(v) }, "2026-03-01", EN_WORDS), String(Date.UTC(2026, 2, 1)));
  same("cellText, text that is not a date (H8)", coreCellText({ key: "d", label: "D", cell: "date" }, "soon", EN_WORDS), "–");
  same("whenOf", [whenOf("2026-03-01"), whenOf("soon"), whenOf(new Date(Number.NaN)), whenOf(utc)], [Date.UTC(2026, 2, 1), undefined, undefined, utc]);
  // Sorting by a date: what is not a date goes last whichever way, in the order it came (L65).
  const dated = [{ i: 0, d: "2026-03-01" }, { i: 1, d: "not a date" }, { i: 2, d: new Date(Number.NaN) }, { i: 3, d: "2026-01-01" }, { i: 4, d: new Date(Date.UTC(2026, 1, 1)) }];
  const dateColumn = [{ key: "d", label: "D", cell: "date" as const }];
  same("sortRows, invalid dates last, ascending (L65)", sortRows(dated, dateColumn, { column: "d", direction: "asc" }).map((r) => r.i), [3, 4, 0, 1, 2]);
  same("sortRows, invalid dates last, descending (L65)", sortRows(dated, dateColumn, { column: "d", direction: "desc" }).map((r) => r.i), [0, 4, 3, 1, 2]);
  // A row's id: its rowKey field, or its index in the rows as they came, so one box ticks one row (M51).
  const keyless = [{ a: "x" }, { a: "y" }, { a: "z" }];
  same("rowIds, rows without the field are their index (M51)", rowIds(keyless, keyless, "key"), ["0", "1", "2"]);
  same("rowIds, the index is the row's own, sorted or paged (M51)", rowIds([keyless[2]!, keyless[0]!], keyless, "key"), ["2", "0"]);
  same("rowIds, the field when it is there", rowIds([{ key: "acc-1" }, { key: 7 }], [{ key: "acc-1" }, { key: 7 }], "key"), ["acc-1", "7"]);
  const mixed = [{ key: "1", name: "A" }, { name: "B" }, { key: "#1", name: "C" }];
  same("rowIds, a keyless row's index never takes a row's own key", rowIds(mixed, mixed, "key"), ["1", "##1", "#1"]);
  same("rowIds, ticking one keyless row ticks one (M51)", pickState(rowIds(keyless, keyless, "key"), toggleRow(rowIds(keyless, keyless, "key")[1]!, [])), { all: false, some: true });
  same("withoutSign on a name", withoutSign("percent"), { type: "percent", sign: false });
  same("withoutSign keeps options", withoutSign({ type: "percent", digits: 0, sign: true }), { type: "percent", digits: 0, sign: false });
  same("withoutSign leaves a function", typeof withoutSign((v: number) => String(v)), "function");

  // The value domain: bars keep zero, lines need not, stacks sum each sign apart, targets are included.
  const rows = [{ a: 3, b: -2 }, { a: 7, b: 4 }];
  const prices = [{ v: 120 }, { v: 180 }];
  same("domain, mixed signs", valueDomain(rows, ["a", "b"]), [-2, 7]);
  same("domain, stacked", valueDomain(rows, ["a", "b"], { stacked: true }), [-2, 11]);
  same("domain, bars keep zero", valueDomain(prices, ["v"]), [0, 180]);
  same("domain, a line need not", valueDomain(prices, ["v"], { zero: false }), [120, 180]);
  same("domain, a target outside", valueDomain(prices, ["v"], { include: [250] }), [0, 250]);
  same("domain, a target below a line", valueDomain(prices, ["v"], { zero: false, include: [90] }), [90, 180]);
  same("domain, nulls are skipped", valueDomain([{ v: null }, { v: 5 }], ["v"], { zero: false }), [5, 5]);
  same("domain, no rows", valueDomain([], ["v"]), [0, 1]);
  same("domain, all null", valueDomain([{ v: null }], ["v"], { zero: false }), [0, 1]);

  // Nice ticks.
  const ticks: [string, Parameters<typeof niceScale>, number[]][] = [
    ["0 to 97", [[0, 97]], [0, 25, 50, 75, 100]],
    ["0 to 100", [[0, 100]], [0, 25, 50, 75, 100]],
    ["0 to 1", [[0, 1]], [0, 0.25, 0.5, 0.75, 1]],
    ["0 to 7", [[0, 7]], [0, 2, 4, 6, 8]],
    ["-30 to 80", [[-30, 80]], [-50, 0, 50, 100]],
    ["0 to 12,400", [[0, 12400]], [0, 5000, 10000, 15000]],
    ["count 2", [[0, 97], { count: 2 }], [0, 50, 100]],
    ["a line, padded", [[120, 180], { pad: 0.1 }], [100, 120, 140, 160, 180, 200]],
    ["a single value", [[5, 5]], [4, 4.5, 5, 5.5, 6]],
    ["all zero", [[0, 0]], [0, 0.25, 0.5, 0.75, 1]],
    ["a single small value stays above zero", [[0.5, 0.5]], [0, 0.5, 1, 1.5]],
    ["a single negative value stays below zero", [[-0.5, -0.5]], [-1.5, -1, -0.5, 0]],
    ["padding stops at zero", [[3, 100], { pad: 0.1 }], [0, 50, 100, 150]],
    ["padding stops at zero, below", [[-100, -3], { pad: 0.1 }], [-150, -100, -50, 0]],
    // The review's inputs (M41): a small range at a large magnitude steps no finer than 12 significant digits tell apart.
    ["near 1e16, a range of 10 (M41)", [[1e16, 1e16 + 10]], [1e16, 1e16 + 1e6]],
    ["near 1e12, a range of 3 (M41)", [[1e12, 1e12 + 3]], [1e12, 1e12 + 100]],
    ["a side that is NaN takes the other's (M41)", [[Number.NaN, 1]], [0, 0.5, 1, 1.5, 2]],
    ["a side that is Infinity takes the other's (M41)", [[0, Infinity]], [0, 0.25, 0.5, 0.75, 1]],
    ["neither side a number (M41)", [[Number.NaN, Number.NaN]], [0, 0.25, 0.5, 0.75, 1]],
    ["a reversed domain", [[97, 0]], [0, 25, 50, 75, 100]],
    ["count 0 is 4 (M41)", [[0, 97], { count: 0 }], [0, 25, 50, 75, 100]],
    ["a negative count is 4 (M41)", [[0, 97], { count: -2 }], [0, 25, 50, 75, 100]],
    ["a count that is NaN is 4 (M41)", [[0, 97], { count: Number.NaN }], [0, 25, 50, 75, 100]],
  ];
  for (const [what, args, want] of ticks) {
    const got = niceScale(...args);
    same(`niceScale ${what}`, got.ticks, want);
    same(`niceScale ${what}: min, max and step agree`, [got.min, got.max, +(got.ticks[1]! - got.ticks[0]!).toPrecision(12)], [want[0], want[want.length - 1], got.step]);
  }
  // Whatever the domain, the ticks are finite, distinct, rising, cover what is a number of it, and are a short list, made quickly (M41).
  const hard: [number, number][] = [[1e16, 1e16 + 1], [1e16, 1e16 + 10], [-1e16 - 10, -1e16], [9.99999999999e15, 9.99999999999e15 + 3e4], [1e12, 1e12 + 3], [1e-12, 1e-12 + 1e-20], [Number.NaN, 1], [0, Infinity], [-Infinity, Infinity], [3, 3]];
  for (const domain of hard)
    for (const count of [4, 1, 0, 1e9]) {
      const began = performance.now();
      const { ticks: tk } = niceScale(domain, { count });
      const took = performance.now() - began;
      const finite = domain.filter(Number.isFinite);
      same(`niceScale [${domain}] count ${count}: finite, distinct, rising, covering, short and quick`, [tk.every(Number.isFinite), tk.every((v, k) => k === 0 || v > tk[k - 1]!), tk.length >= 2 && tk.length <= 1002, finite.every((v) => v >= tk[0]! && v <= tk[tk.length - 1]!), took < 50], [true, true, true, true, true]);
    }

  // The sentence a screen reader hears. Core works out what there is to say; the words are the chart's, so these tests give it the English the dictionary has, read as a kit reads it.
  const wordsOf = <W,>(id: Parameters<typeof stringsFor>[0], keys: Record<string, string>): W => {
    const say = stringsFor(id, undefined, undefined);
    return Object.fromEntries(Object.entries(keys).map(([name, key]) => [name, (v?: Record<string, string | number>) => say(key as never, v)])) as W;
  };
  const seriesWords = wordsOf<SummaryWords>("bar-chart", { noData: "noData", noValues: "summaryNoValues", extremes: "summaryExtremes", single: "summarySingle", held: "summaryHeld", rose: "summaryRose", fell: "summaryFell", peak: "summaryPeak", range: "summaryRange", separator: "summarySeparator", summary: "summary" });
  const segmentWords = wordsOf<SegmentWords>("donut-chart", { noData: "noData", allZero: "summaryAllZero", more: "summaryMore", part: "summaryPart", separator: "summarySeparator", summary: "summary" });
  const gaugeWords = wordsOf<GaugeWords>("gauge-chart", { noValue: "summaryNoValue", caption: "summaryCaption", over: "summaryOver", target: "summaryTarget", summary: "summary" });
  const goalWords = wordsOf<GoalWords>("goal-rings", { noGoals: "summaryNoGoals", goal: "summaryGoal", noGoal: "summaryNoGoal", separator: "summarySeparator", summary: "summary" });
  const compareWords = wordsOf<CompareWords>("period-compare", { noData: "noData", noValues: "summaryNoValues", extremes: "summaryExtremes", same: "summarySame", up: "summaryUp", down: "summaryDown", separator: "summarySeparator", summary: "summary" });
  const months = ["Jan", "Feb", "Mar"];
  const mrr = { label: "Revenue", keys: months, fields: ["v"], labels: { v: "MRR" }, format: { type: "currency", compact: true } as const };
  same("summarize, a trend", summarize({ ...mrr, ordered: true, data: [{ v: 100 }, { v: 140 }, { v: 120 }] }, seriesWords), "Revenue, Jan to Mar: MRR rose from $100 to $120, highest in Feb.");
  same("summarize, a fall", summarize({ ...mrr, ordered: true, data: [{ v: 100 }, { v: 90 }, { v: 40 }] }, seriesWords), "Revenue, Jan to Mar: MRR fell from $100 to $40, highest in Jan.");
  same("summarize, held", summarize({ ...mrr, ordered: true, data: [{ v: 100 }, { v: 130 }, { v: 100.5 }] }, seriesWords), "Revenue, Jan to Mar: MRR held at $100.5, highest in Feb.");
  same("summarize, categories", summarize({ label: "Tickets", keys: ["Mon", "Tue"], fields: ["n"], labels: { n: "Open" }, format: "integer", data: [{ n: 12 }, { n: 3 }] }, seriesWords), "Tickets: Open: highest Mon (12), lowest Tue (3).");
  same("summarize, one point", summarize({ ...mrr, ordered: true, keys: ["Jan"], data: [{ v: 100 }] }, seriesWords), "Revenue: MRR is $100.");
  same("summarize, two series", summarize({ label: "Chart", keys: ["A", "B"], fields: ["x", "y"], labels: { y: "Why" }, format: "integer", data: [{ x: 1, y: 5 }, { x: 4, y: 2 }] }, seriesWords), "Chart: x: highest B (4), lowest A (1); Why: highest A (5), lowest B (2).");
  same("summarize, no rows", summarize({ ...mrr, data: [] }, seriesWords), "Revenue: no data.");
  same("summarize, no values", summarize({ ...mrr, data: [{ v: null }] }, seriesWords), "Revenue: MRR: no values.");
  // The review's inputs (M47): from 0 the direction is the sign; NaN and text that is not a number are gaps; numeric text is its number.
  same("summarize, 0 to a loss fell (M47)", summarize({ ...mrr, ordered: true, data: [{ v: 0 }, { v: -2 }, { v: -5 }] }, seriesWords), "Revenue, Jan to Mar: MRR fell from $0 to -$5, highest in Jan.");
  same("summarize, 0 to a gain rose (M47)", summarize({ ...mrr, ordered: true, data: [{ v: 0 }, { v: 2 }, { v: 5 }] }, seriesWords), "Revenue, Jan to Mar: MRR rose from $0 to $5, highest in Mar.");
  same("summarize, NaN is a gap (M47)", summarize({ ...mrr, ordered: true, data: [{ v: 100 }, { v: Number.NaN }, { v: 120 }] }, seriesWords), "Revenue, Jan to Mar: MRR rose from $100 to $120.");
  same("summarize, numeric text is its number (M47)", summarize({ ...mrr, ordered: true, data: [{ v: "100" }, { v: "140" }, { v: "120" }] }, seriesWords), "Revenue, Jan to Mar: MRR rose from $100 to $120, highest in Feb.");
  same("summarize, text that is not a number is a gap (M47)", summarize({ label: "Tickets", keys: ["Mon", "Tue", "Wed"], fields: ["n"], labels: { n: "Open" }, format: "integer", data: [{ n: "n/a" }, { n: 12 }, { n: "3" }] }, seriesWords), "Tickets: Open: highest Tue (12), lowest Wed (3).");
  same("summarize, only NaN has no values (M47)", summarize({ ...mrr, data: [{ v: Number.NaN }] }, seriesWords), "Revenue: MRR: no values.");

  // A chart's rows as a table, a tooltip's rows, and rows as the libraries take them.
  const t = chartTable({ data: [{ month: "Jan", mrr: 1, cost: 2 }], x: "month", y: ["mrr", "cost"], labels: { mrr: "MRR" }, format: "integer" });
  same("chartTable columns", t.columns.map((c) => [c.key, c.label, c.cell, c.priority, c.align ?? null]), [["month", "Month", "text", 1, null], ["mrr", "MRR", "number", 2, "end"], ["cost", "cost", "number", 3, "end"]]);
  same("chartTable rows", t.rows, [{ month: "Jan", mrr: 1, cost: 2, key: "row-0" }]);
  same("chartTable, one field", chartTable({ data: [], x: "day", y: "n", xLabel: "Date" }).columns.map((c) => c.label), ["Date", "n"]);
  same("chartTable names its rows by the Table's default", t.rowKey, "key");
  const keyed = chartTable({ data: [{ key: "Jan", n: 1 }, { key: "Jan", n: 2 }], x: "key", y: "n" });
  same("chartTable keeps a data field named key (L61)", [keyed.rowKey, keyed.rows], ["_key", [{ key: "Jan", n: 1, _key: "row-0" }, { key: "Jan", n: 2, _key: "row-1" }]]);
  same("chartTable, and one named _key too (L61)", chartTable({ data: [{ key: 1, _key: 2 }], x: "key", y: "_key" }).rowKey, "__key");
  const colorOf = (f: string) => ({ a: "#a", b: "#b" })[f as "a" | "b"];
  same("tipRows", tipRows({ __x: "Jan", a: 1200, b: -300 }, { fields: ["a", "b"], labels: { a: "Alpha" }, colorOf, format: "compact" }), { title: "Jan", rows: [{ key: "a", label: "Alpha", value: "1.2K", color: "#a" }, { key: "b", label: "b", value: "-300", color: "#b" }], total: null });
  same("tipRows, stacked total", tipRows({ __x: "Jan", a: 1200, b: 300 }, { fields: ["a", "b"], labels: {}, colorOf, format: "compact", stacked: true }).total, "1.5K");
  same("tipRows, one stacked series has no total", tipRows({ __x: "Jan", a: 1 }, { fields: ["a"], labels: {}, colorOf, stacked: true }).total, null);
  same("tipRows, sign colours", tipRows({ __x: "Jan", a: 5, b: -5 }, { fields: ["a", "b"], labels: {}, colorOf, signColors: { positive: "#+", negative: "#-" } }).rows.map((r) => r.color), ["#+", "#-"]);
  const p = prepare([{ d: new Date(utc), n: 1 }, { d: new Date(utc + 40 * 864e5), n: 2 }], "d", { type: "month", timeZone: "UTC" });
  same("prepare, dates", [p.keys, p.ordered, p.rows.map((r) => r.__i)], [["Mar", "Apr"], true, [0, 1]]);
  const q = prepare([{ k: "Fabric", n: 1 }], "k");
  same("prepare, categories", [q.keys, q.ordered, q.rows[0]!.__x], [["Fabric"], false, "Fabric"]);

  // LTTB: the first and last stay, the count is the threshold, and a spike survives a cut that a plain stride would miss.
  const line = Array.from({ length: 100 }, (_, i) => ({ i, v: i === 37 ? 100 : 0 }));
  const cut = lttb(line, 10, (r) => r.i, (r) => r.v);
  same("lttb keeps the count", cut.length, 10);
  same("lttb keeps the ends", [cut[0]!.i, cut[cut.length - 1]!.i], [0, 99]);
  same("lttb keeps a spike", cut.some((r) => r.v === 100), true);
  same("lttb stays in order", cut.every((r, k) => k === 0 || r.i > cut[k - 1]!.i), true);
  same("lttb returns the rows themselves", cut.every((r) => line.includes(r)), true);
  same("lttb, data within the threshold", lttb(line.slice(0, 5), 10, (r) => r.i, (r) => r.v).length, 5);
  same("lttb, a threshold under 3", lttb(line, 2, (r) => r.i, (r) => r.v).length, 100);
  same("lttb, empty", lttb([], 10, () => 0, () => 0), []);
  // Worked by hand: bucket one keeps 2 (triangle 3 against 1.5), two keeps the peak at 4 (13), three keeps 5 (10.5 against 7 and 3.5).
  same("lttb, a hand-worked ramp and peak", lttb([0, 1, 2, 3, 10, 4, 5, 6, 7].map((v, i) => ({ i, v })), 5, (r) => r.i, (r) => r.v).map((r) => r.i), [0, 2, 4, 5, 8]);
  const big = Array.from({ length: 50_000 }, (_, i) => ({ i, v: Math.sin(i / 300) * 50 + (i % 977 === 0 ? 40 : 0) }));
  same("lttb, 50,000 rows to 1,000", lttb(big, 1000, (r) => r.i, (r) => r.v).length, 1000);

  // A KPI's value as the digits and what is around them (the symbol and unit drawn smaller), and what a card says moved.
  const parts: [string, Parameters<typeof valueParts>, [string, boolean][]][] = [
    ["currency", [{ type: "currency" }, 184200], [["$", false], ["184,200", true]]],
    ["compact currency", [{ type: "currency", compact: true }, 184200], [["$", false], ["184.2", true], ["K", false]]],
    ["percent", ["percent", 0.583], [["58.3", true], ["%", false]]],
    ["a duration has two units", ["duration", 134], [["2", true], ["m ", false], ["14", true], ["s", false]]],
    ["a plain integer", ["integer", 12480], [["12,480", true]]],
    ["a sign stays with the digits", [{ type: "percent", sign: true }, 0.044], [["+4.4", true], ["%", false]]],
    ["a minus before the symbol is the digits'", [{ type: "currency" }, -4200], [["-", true], ["$", false], ["4,200", true]]],
    ["a unit after a space", [{ type: "decimal", unit: " GB" }, 9.4], [["9.4", true], [" GB", false]]],
    ["no digits at all is all digits", ["integer", NaN], [["–", true]]],
    ["a word is all digits", [() => "Fabric", 1], [["Fabric", true]]],
  ];
  for (const [what, args, want] of parts) same(`valueParts ${what}`, valueParts(...args).map((p) => [p.s, p.digits]), want);
  same("moved, up", moved(0.044), { direction: "up", known: true, value: "4.4%" });
  same("moved, down", moved(-0.101), { direction: "down", known: true, value: "10.1%" });
  same("moved, in points", moved(0.038, "points"), { direction: "up", known: true, value: "3.8 pts" });
  same("moved, flat", moved(0), { direction: "flat", known: true, value: "" });
  same("moved, not a number", moved(NaN), { direction: "flat", known: false, value: "" });
  // The spoken change is in the locale the figure beside it is printed in (L62).
  same("moved, in the locale", coreMoved(0.113, EN_WORDS, undefined, "de-DE").value, "11,3 %");
  // An engine without `signDisplay` or `notation: "compact"` (Hermes may lack them, L59) gets the same text from the fallbacks, checked here against Node's Intl.
  const pct = (l: string) => new Intl.NumberFormat(l, { style: "percent", maximumFractionDigits: 1 });
  for (const [l, v] of [["en-US", 0.124], ["en-US", -0.05], ["en-US", 0], ["en-US", 0.00001], ["en-US", -0.00001], ["de-DE", 0.113], ["de-DE", -0.113]] as const)
    same(`exceptZero ${l} ${v}`, exceptZero(pct(l), v), new Intl.NumberFormat(l, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(v));
  const one = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  for (const v of [0, 987, -987, 1234, 12400, -12400, 999_949, 999_950, 3_200_000, 4.5e9, 7e12])
    same(`shortNumber ${v}`, shortNumber(one, v), new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v));
  // A radar's points where gifted-charts puts them (its outer ring at 0.8 of the half-size, the first axis straight up, clockwise): the phone's markers sit on its polygons.
  same("radarPoint, the first axis at full", radarPoint(0, 3, 100, 100, 280), { x: 140, y: 28 });
  same("radarPoint, the second axis at half", [radarPoint(1, 4, 50, 100, 280)].map((p) => [Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000])[0], [196, 140]);
  same("texturePath, none is nothing", texturePath("none"), "");
  same("seriesMark, the first series is plain and the textures follow the dashes", [0, 1, 2, 3, 4].map((i) => seriesMark(i).texture), ["none", "rising", "falling", "cross", "dots"]);
  same("shortNumber, a currency", shortNumber(new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 1 }), 184200), "$184.2K");
  // The words for it are the dictionary's: a KPI card, a stat tile and a period comparison say them the same way.
  const say = stringsFor("kpi-card", undefined, undefined);
  same("the sentence about a change", [say("up", { value: "4.4%" }), say("down", { value: "10.1%" }), say("noChange"), say("changeUnavailable"), say("againstPeriod", { change: say("up", { value: "4.4%" }), period: "on September" })], ["Up 4.4%", "Down 10.1%", "No change", "Change unavailable", "Up 4.4% on September"]);

  // A Meter's state against its thresholds, and the text beside it.
  const tones: [string, Parameters<typeof meterTone>, string][] = [
    ["usage, fine", ["usage", 0.42], "ok"],
    ["usage, at the caution line", ["usage", 0.75], "warning"],
    ["usage, over the loss line", ["usage", 0.9], "danger"],
    ["usage, over capacity", ["usage", 1.12], "danger"],
    ["score, fine", ["score", 0.76], "ok"],
    ["score, at the caution line", ["score", 0.6], "warning"],
    ["score, under the loss line", ["score", 0.34], "danger"],
    ["score, zero", ["score", 0], "danger"],
    ["your own thresholds", ["usage", 0.7, { warning: 0.6, danger: 0.8 }], "warning"],
  ];
  for (const [what, args, want] of tones) same(`meterTone ${what}`, meterTone(...args), want);
  same("meterReading, the share", meterReading(0.42, 1), { kind: "share", value: "42%" });
  same("meterReading, a value of a max", meterReading(455, 600, "integer"), { kind: "of", value: "455", max: "600" });
  same("meterReading, with a unit", meterReading(9.4, 10, { type: "decimal", unit: " GB" }), { kind: "of", value: "9.4 GB", max: "10 GB" });
  same("meterReading, over capacity says the real share", meterReading(1.12, 1), { kind: "share", value: "112%" });
  same("meterReading, no capacity", meterReading(12, 0), { kind: "unavailable" });
  same("meterReading, not a number", meterReading(NaN, 1), { kind: "unavailable" });

  // The easing the digits take, and a colour at an opacity.
  const out = easeFn("cubic-bezier(.16,1,.3,1)");
  same("easeFn, the ends", [out(0), out(1)], [0, 1]);
  same("easeFn, ease-out is past halfway at halfway", out(0.5) > 0.5, true);
  same("easeFn, an unknown curve is an ease-out cubic", easeFn("linear")(0.5), 0.875);
  same("barLayout, room for the gap", barLayout(96, 12, 3), { gap: 3, barWidth: 5.25 });
  same("barLayout, the gap closes before the bars thin", [barLayout(96, 30, 3).barWidth, barLayout(96, 30, 3).gap < 3], [2, true]);
  same("barLayout, one bar has no gap", barLayout(96, 1, 3), { gap: 0, barWidth: 96 });
  same("withAlpha", withAlpha("#86b7f6", 0.45), "rgba(134, 183, 246, 0.45)");
  same("withAlpha leaves what is not a hex", withAlpha("rgb(1, 2, 3)", 0.5), "rgb(1, 2, 3)");

  same("prepare, a timestamp under a date format is ordered", prepare([{ m: Date.UTC(2026, 4, 1) }], "m", { type: "month", timeZone: "UTC" }), { rows: [{ m: Date.UTC(2026, 4, 1), __x: "May", __i: 0 }], keys: ["May"], ordered: true });
  same("prepare, a number with no date format is not", prepare([{ m: 4 }], "m").ordered, false);
  same("prepare, a Date is ordered", prepare([{ m: new Date(Date.UTC(2026, 4, 1)) }], "m", { type: "month", timeZone: "UTC" }).ordered, true);

  // What the ready-made charts work out before they hand a library anything: each kind's scale, label widths, a sparser run of labels, colouring by sign.
  const trend = [{ v: 412 }, { v: 436 }, { v: 470 }, { v: 455 }];
  same("lineScale does not force zero", lineScale(trend, ["v"]).min > 0, true);
  same("lineScale includes a target", lineScale(trend, ["v"], 520).max >= 520, true);
  same("barScale keeps zero", barScale(trend, ["v"]).min, 0);
  same("barScale, a stack's extent is its sums, 11 rounded up to a step of 5", barScale([{ a: 3, b: 4 }, { a: 5, b: 6 }], ["a", "b"], { stacked: true }).max, 15);
  same("barScale, negatives are in the scale", barScale([{ v: -12 }, { v: 51 }], ["v"]).min <= -12, true);
  same("labelWidth, the longest label sets it", labelWidth(["Oct", "September"], 11), Math.ceil(9 * 11 * 0.6) + 10);
  same("labelWidth, no labels is only the gutter", labelWidth([], 11), 10);
  same("fitLabel, a label that fits is left alone", fitLabel("#support", 120, 11), "#support");
  same("fitLabel, a long one is cut with an ellipsis", fitLabel("#customer-success-enterprise-escalations", 120, 11), "#customer-success…");
  same("fitLabel, never cut to nothing", fitLabel("#support", 1, 11), "#…");
  const days = Array.from({ length: 14 }, (_, i) => `Oct ${12 + i}`);
  same("sparseLabels, room for all keeps all", sparseLabels(days, 80, 11), days);
  same("sparseLabels, a narrow plot keeps one in a few", sparseLabels(days, 24, 11).filter(Boolean).length < days.length, true);
  same("sparseLabels, the first label always stays", sparseLabels(days, 24, 11)[0], "Oct 12");
  same("sparseLabels, the rest are empty, not dropped", sparseLabels(days, 24, 11).length, days.length);
  same("bySign, one series with a loss", bySign([{ net: 4 }, { net: -2 }], ["net"], false), true);
  same("bySign, no loss", bySign([{ net: 4 }], ["net"], false), false);
  same("bySign, two series keep their own colours", bySign([{ a: -1, b: 2 }], ["a", "b"], false), false);
  same("bySign, a stack keeps its own colours", bySign([{ net: -1 }], ["net"], true), false);

  // A donut's segments: up to eight keep their own, the rest fold into "Other"; a share is never negative; the whole of nothing has no shares.
  const channels = [["#support", 212], ["#billing", 148], ["#platform-eng", 101], ["#onboarding", 86], ["Email", 62], ["#design-crit", 48], ["#sales-ops", 38], ["#security", 27], ["Slack Connect", 22], ["Chat widget", 16], ["Phone", 9]].map(([channel, tickets]) => ({ channel, tickets }));
  const segs = segmentsOf(channels, "channel", "tickets", "Other");
  same("segmentsOf, eleven rows are eight and Other", segs.length, 9);
  same("segmentsOf, Other is the ninth row on", segs[8], { key: "Other", label: "Other", value: 47, folded: 3 });
  same("segmentsOf, a name that repeats is two segments (L66)", segmentsOf([{ a: "Email", v: 1 }, { a: "Chat", v: 2 }, { a: "Email", v: 3 }], "a", "v", "Other").map((s) => s.key), ["Email", "Chat", "Email#2"]);
  same("segmentsOf, the first eight are as given", segs.slice(0, 8).map((s) => s.label), channels.slice(0, 8).map((r) => r.channel));
  same("segmentsOf, the total is the rows' total", totalOf(segs), 769);
  same("segmentsOf, eight rows are not folded", segmentsOf(channels.slice(0, 8), "channel", "tickets", "Other").some((s) => s.folded), false);
  same("segmentsOf, a negative value counts as 0", segmentsOf([{ a: "x", v: -4 }, { a: "y", v: 3 }], "a", "v", "Other").map((s) => s.value), [0, 3]);
  same("segmentsOf, a value that is not a number counts as 0", segmentsOf([{ a: "x", v: "n/a" }], "a", "v", "Other")[0]!.value, 0);
  same("shareOf, a part of the whole", shareOf(158, 769), 158 / 769);
  same("shareOf, the whole of nothing is not a number", Number.isNaN(shareOf(0, 0)), true);
  same("summarizeSegments", summarizeSegments({ label: "Tickets", segments: [{ label: "#support", value: 3 }, { label: "Email", value: 1 }], format: "integer" }, segmentWords), "Tickets: #support 3 (75%), Email 1 (25%); total 4.");
  same("summarizeSegments, Other says how many it holds", summarizeSegments({ label: "T", segments: [{ label: "Other", value: 47, folded: 3 }, { label: "A", value: 53 }], format: "integer" }, segmentWords), "T: Other, 3 more, 47 (47%), A 53 (53%); total 100.");
  same("summarizeSegments, all zero", summarizeSegments({ label: "T", segments: [{ label: "A", value: 0 }], format: "integer" }, segmentWords), "T: every value is 0.");
  same("summarizeSegments, no rows", summarizeSegments({ label: "T", segments: [] }, segmentWords), "T: no data.");
  // Where a point is on a ring: clockwise from twelve o'clock, between the hole and the edge.
  same("segmentAt, just right of twelve is the first", segmentAt(110, 20, 200, 60, 100, [1, 1, 2]), 0);
  same("segmentAt, the bottom is the third", segmentAt(100, 180, 200, 60, 100, [1, 1, 2]), 2);
  same("segmentAt, three o'clock is the second", segmentAt(180, 100, 200, 60, 100, [1, 1, 2]), 1);
  same("segmentAt, in the hole is none", segmentAt(100, 100, 200, 60, 100, [1, 1, 2]), -1);
  same("segmentAt, past the edge is none", segmentAt(2, 2, 200, 60, 100, [1, 1, 2]), -1);
  same("segmentAt, a whole of nothing is none", segmentAt(110, 20, 200, 60, 100, [0, 0]), -1);
  // A gauge: Meter's thresholds, the share held between 0 and 1, the target's place.
  same("gaugeState, a score above the caution line is fine", gaugeState({ value: 0.583, max: 1, target: 0.6, thresholds: { warning: 0.5, danger: 0.4 } }), { known: true, share: 0.583, over: false, tone: "ok", targetShare: 0.6 });
  same("gaugeState, a score on Meter's own lines", gaugeState({ value: 0.583, max: 1 }).tone, "warning");
  same("gaugeState, a score under the loss line", gaugeState({ value: 0.31, max: 1 }).tone, "danger");
  same("gaugeState, usage turns as it fills", gaugeState({ value: 42, max: 50, kind: "usage" }).tone, "warning");
  same("gaugeState, over max is full and says so", gaugeState({ value: 1.12, max: 1 }), { known: true, share: 1, over: true, tone: "ok", targetShare: null });
  same("gaugeState, a negative value is empty", gaugeState({ value: -3, max: 10 }).share, 0);
  same("gaugeState, a target past max is at the end", gaugeState({ value: 1, max: 2, target: 5 }).targetShare, 1);
  same("gaugeState, no number is unknown", gaugeState({ value: Number.NaN, max: 1 }).known, false);
  same("gaugeState, a capacity of nothing is unknown", gaugeState({ value: 3, max: 0 }).known, false);
  same("summarizeGauge", summarizeGauge({ label: "Resolved by Fabric", value: 0.583, max: 1, target: 0.6, caption: "of resolved tickets", format: "percent" }, gaugeWords), "Resolved by Fabric: 58.3% of resolved tickets, target 60%.");
  same("summarizeGauge, over", summarizeGauge({ label: "G", value: 1.12, max: 1, format: "percent" }, gaugeWords), "G: 112%, over the 100% it is measured against.");
  same("summarizeGauge, no value", summarizeGauge({ label: "G", value: Number.NaN, max: 1 }, gaugeWords), "G: no value.");
  // A percent format prints a share of max, as Meter does (M43).
  same("meterShown", [meterShown(58, 100, "percent"), meterShown(58, 100, { type: "percent", digits: 0 }), meterShown(42, 50, "integer"), meterShown(42, 50, undefined)], [0.58, 0.58, 42, 42]);
  same("summarizeGauge, a percent of a max of 100 (M43)", summarizeGauge({ label: "G", value: 58, max: 100, target: 70, format: "percent" }, gaugeWords), "G: 58%, target 70%.");
  same("summarizeGauge, over a max of 100 (M43)", summarizeGauge({ label: "G", value: 112, max: 100, format: "percent" }, gaugeWords), "G: 112%, over the 100% it is measured against.");
  same("summarizeGauge, another format prints the value", summarizeGauge({ label: "Seats", value: 42, max: 50, format: "integer" }, gaugeWords), "Seats: 42.");
  same("summarizeGauge, no format prints the value", summarizeGauge({ label: "G", value: 58, max: 100 }, gaugeWords), "G: 58.");
  // The gauge and a score meter drawn by both kits: the gauge says 58% of 100 (M43); a meter with no value has no state icon (L60).
  for (const [platform, os] of [["web", "browser"], ["mobile", "ios"]] as const) {
    const drawn = (id: string, props: Record<string, unknown>) => renderToString(createElement(Stage, { platform, os, scheme: "light", theme: antfabric, children: createElement(Thing, { id, platform, props }) }));
    const gauge = drawn("gauge-chart", { value: 58, max: 100, target: 70, title: "Resolved", format: "percent" });
    same(`gauge-chart on ${platform} prints the share of max (M43)`, [gauge.includes("5,800"), gauge.includes("10,000"), gauge.includes("58"), gauge.includes("100%")], [false, false, true, true]);
    const icons = (value: number) => (drawn("meter", { value, kind: "score", showState: true, label: "Goal" }).match(/<svg/g) ?? []).length;
    same(`meter on ${platform}: a low score has its icon, no value has none (L60)`, [icons(0.1) > icons(Number.NaN), icons(Number.NaN), icons(0.9)], [true, 0, 0]);
  }
  const week = [{ day: "Mon", a: 3, b: 2 }, { day: "Tue", a: 5, b: 4 }];
  const weeks: { label: string; keys: string[]; fields: [string, string]; labels: Record<string, string>; format: "integer" } = { label: "Tickets", keys: ["Mon", "Tue"], fields: ["a", "b"], labels: { a: "This week", b: "Last week" }, format: "integer" };
  same("summarizeCompare", summarizeCompare({ ...weeks, data: week }, compareWords), "Tickets: This week 8 against Last week 6, up 33.3%. This week: highest Tue (5), lowest Mon (3); Last week: highest Tue (4), lowest Mon (2).");
  same("summarizeCompare, no change", summarizeCompare({ ...weeks, data: [{ day: "Mon", a: 2, b: 2 }] }, compareWords), "Tickets: This week 2 against Last week 2, no change. This week: highest Mon (2), lowest Mon (2); Last week: highest Mon (2), lowest Mon (2).");
  same("summarizeCompare, a last period of nothing has no change to say", summarizeCompare({ ...weeks, data: [{ day: "Mon", a: 2, b: 0 }] }, compareWords), "Tickets: This week 2 against Last week 0. This week: highest Mon (2), lowest Mon (2); Last week: highest Mon (0), lowest Mon (0).");
  same("summarizeCompare, no rows", summarizeCompare({ ...weeks, data: [] }, compareWords), "Tickets: no data.");
  const goals = goalsOf([{ g: "A", d: 455, t: 600 }, { g: "B", d: 0, t: 0 }], "g", "d", "t");
  same("summarizeGoals", summarizeGoals({ label: "Q4", goals }, goalWords), "Q4: A 455 of 600 (76%); B has no goal; 38% done overall.");
  same("summarizeGoals, no goals", summarizeGoals({ label: "Q4", goals: [] }, goalWords), "Q4: no goals.");
  const end = onHalfRing(1, 100, 100, 50);
  same("onHalfRing, the right end", [Math.round(end.x), Math.round(end.y)], [150, 100]);
  const top = onHalfRing(0.5, 100, 100, 50);
  same("onHalfRing, the top", [Math.round(top.x), Math.round(top.y)], [100, 50]);
  // A radar: a score held to the scale, and the axis under a finger.
  same("clampScore, past the scale is the scale", clampScore(112, 100), 100);
  same("clampScore, under zero is zero", clampScore(-4, 100), 0);
  same("clampScore, not a number is zero", clampScore("n/a", 100), 0);
  same("nearestAxis, straight up is the first of six", nearestAxis(100, 5, 200, 6), 0);
  same("nearestAxis, clockwise, the next is up and to the right", nearestAxis(180, 55, 200, 6), 1);
  same("nearestAxis, straight down is the fourth of six", nearestAxis(100, 195, 200, 6), 3);
  same("nearestAxis, anticlockwise reverses it", nearestAxis(180, 55, 200, 6, { clockwise: false }), 5);
  if (!quiet) console.log(`  chart: ${cases} cases`);
}

const hasIcon = (name: string) => !!(lucide as Record<string, unknown>)[pascal(name)];

const scenesIn = (v: unknown, out: Scene[] = []): Scene[] => {
  if (Array.isArray(v)) v.forEach((x) => scenesIn(x, out));
  else if (v && typeof v === "object") {
    if (typeof (v as Scene).el === "string") out.push(v as Scene);
    Object.values(v).forEach((x) => scenesIn(x, out));
  }
  return out;
};

/* ---------- docs ---------- */

const SLOT = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const PRIMITIVE = /^[A-Za-z@][\w@./-]*#[A-Za-z][\w.]*$/;

/** Docs schema v2, the parts themselves: slots are unique kebab-case and start with the component id, `primitive` reads `pkg#Name`. */
function checkDocsParts(doc: ComponentDocs, fail: (at: string, msg: string) => void) {
  const slots = new Map<string, string>();
  for (const [name, p] of Object.entries(doc.parts ?? {})) {
    const where = `parts.${name}`;
    if (!/^[a-z][A-Za-z0-9]*$/.test(name)) fail(doc.id, `${where}: a part's name is camelCase, starting lower-case`);
    if (!SLOT.test(p.slot)) fail(doc.id, `${where}.slot "${p.slot}" is not kebab-case`);
    else if (p.slot !== doc.id && !p.slot.startsWith(`${doc.id}-`)) fail(doc.id, `${where}.slot "${p.slot}" does not start with the component id "${doc.id}"`);
    const other = slots.get(p.slot);
    if (other) fail(doc.id, `${where}.slot "${p.slot}" is also the slot of parts.${other}`);
    slots.set(p.slot, name);
    if (!p.element) fail(doc.id, `${where}.element is empty (name the element, or "Fragment")`);
    if (p.primitive !== undefined && !PRIMITIVE.test(p.primitive)) fail(doc.id, `${where}.primitive "${p.primitive}" is not of the form pkg#Name`);
  }
}

/**
 * A scene that draws a part (`use: "<id>.<part>"`, or the bare id of a component that has parts, which is its `root`): the part is one
 * the component declares, and every prop the scene passes is declared on that part. A plain v1 `use` (a component without parts) is not read here.
 */
function checkScenePart(doc: ComponentDocs, s: Scene, fail: (at: string, msg: string) => void) {
  const [id = "", part] = (s.use ?? "").split(".");
  const target = id === doc.id ? doc : registry[id];
  if (part === undefined && !target?.parts) return;
  if (!target) return void fail(doc.id, `a scene uses "${s.use}": no component "${id}"`);
  const name = part ?? "root";
  const p = target.parts?.[name];
  if (!p) return void fail(doc.id, `a scene uses part "${s.use}", which ${id} does not declare (it has ${Object.keys(target.parts ?? {}).join(", ") || "no parts"})`);
  for (const k of Object.keys(s.props ?? {})) if (!p.props[k]) fail(doc.id, `a scene passes undeclared prop "${k}" to part "${id}.${name}"`);
}

/** Checks one component's docs. `fail` is where a problem goes: the run's `err`, or a list (the mechanics fixture reads what it says). */
function checkDocs(doc: ComponentDocs, fail: (at: string, msg: string) => void = err) {
  const at = doc.id;
  // A v2 component (`parts`) lists its props per part: what an example, edge case or frame passes to the component itself is the root part's.
  const ownProps = doc.parts ? (doc.parts.root?.props ?? {}) : doc.props;
  const declared = (props: Record<string, unknown> | undefined, where: string) => {
    for (const k of Object.keys(props ?? {})) if (!ownProps[k]) fail(at, `${where} passes undeclared prop "${k}"`);
  };
  checkDocsParts(doc, fail);
  doc.examples.forEach((e) => declared(e.props, `example "${e.name}"`));
  doc.edgeCases?.forEach((e) => declared(e.example?.props, `edge case "${e.title}"`));
  for (const m of doc.matrix ?? []) {
    // A row of `cases` is headed by `prop` (a removed `kind` still names its row), so only its cases' props must be declared.
    if (!m.cases) {
      if (!ownProps[m.prop]) fail(at, `matrix prop "${m.prop}" is not declared`);
      continue;
    }
    if (m.values) fail(at, `matrix "${m.prop}": give values or cases, not both`);
    if (!m.cases.length) fail(at, `matrix "${m.prop}": cases is empty`);
    const names = new Set<string>();
    for (const c of m.cases) {
      if (!c.name) fail(at, `matrix "${m.prop}": a case has no name`);
      else if (names.has(c.name)) fail(at, `matrix "${m.prop}": two cases are named "${c.name}"`);
      names.add(c.name);
      declared(c.props, `matrix "${m.prop}" case "${c.name}"`);
    }
  }
  // The component's own props, then each part's (reported as `parts.<part>.props.<prop>`).
  const propSets: [string, Record<string, PropDoc>][] = [["props", doc.props], ...Object.entries(doc.parts ?? {}).map(([name, p]): [string, Record<string, PropDoc>] => [`parts.${name}.props`, p.props])];
  for (const [prefix, set] of propSets) {
    for (const [k, d] of Object.entries(set)) {
      const here = `${prefix}.${k}`;
      if (d.args && d.type !== "event") fail(at, `${here}.args: only events take args`);
      if (d.changes && d.type !== "event") fail(at, `${here}.changes: only events report changes`);
      if (d.changes && !set[d.changes]) fail(at, `${here}.changes: no prop "${d.changes}"`);
      if (d.sample !== undefined && d.type === "event") fail(at, `${here}.sample: an event has no sample (the docs pass data, never a handler)`);
      for (const field of ["default", "sample"] as const) {
        const v = d[field];
        if (d.type === "enum" && v !== undefined && v !== "" && !d.options?.includes(v as string)) fail(at, `${here}.${field} is not one of its options`);
        if (d.type === "icon" && typeof v === "string" && v && !hasIcon(v)) fail(at, `${here}${field === "sample" ? ".sample" : ""}: lucide has no icon "${v}"`);
      }
    }
  }
  const text = JSON.stringify(doc);
  for (const m of text.matchAll(/\$([a-z][a-z0-9]*(?:\.[a-z0-9][a-z0-9-]*)+)/gi)) if (!TOKENS.has(m[1]!)) fail(at, `unknown token $${m[1]}`);
  for (const s of scenesIn(doc)) {
    if (s.el === "component" && !s.use?.includes(".") && !registry[s.use ?? ""] && s.use !== doc.id) fail(at, `a scene uses unknown component "${s.use}"`);
    if (s.el === "component" && s.use) checkScenePart(doc, s, fail);
    if (s.el === "icon" && s.icon && !hasIcon(s.icon)) fail(at, `lucide has no icon "${s.icon}"`);
  }
  for (const r of doc.related ?? []) if (!registry[r]) warn(at, `related "${r}" is not in the library yet`);
  const flowIds = new Set<string>();
  for (const flow of doc.flows ?? []) {
    const f = `${at} flow "${flow.id}"`;
    if (flowIds.has(flow.id)) fail(f, "duplicate id");
    flowIds.add(flow.id);
    for (const p of flow.platforms) {
      if (doc.platforms[p].status === "not-applicable") fail(f, `${p} is not-applicable for this component`);
      if (!flow.steps.some((s) => !s.platforms || s.platforms.includes(p))) fail(f, `no step applies on ${p}`);
    }
    flow.steps.forEach((s, i) => {
      for (const p of s.platforms ?? []) if (!flow.platforms.includes(p)) fail(f, `step ${i}: ${p} is not one of the flow's platforms`);
    });
    for (const [i, fr] of (flow.replay ?? []).entries()) {
      if (fr.step >= flow.steps.length) fail(f, `frame ${i}: step ${fr.step} does not exist`);
      declared(fr.props, `${flow.id} frame ${i}`);
    }
  }
}

/**
 * The two docs mechanisms the 1.0 chrome rewrite moves AntFabric's content into, proved on a fixture so they hold before any docs file
 * uses them: `PropDoc.sample` (every render, control and usage line starts from `sample ?? default`) and matrix `cases` (a row of named
 * prop bundles, drawn in the place and order of the old values). Button stands in for a component: its docs with a sample and a cases
 * matrix must draw exactly the markup, count and order its real docs draw, and the docs check must name each mistake. Web only, and drawn
 * after every snapshot render, so React Native Web's class sheet and the run's render count are untouched.
 */
function checkDocsMechanics() {
  const at = "docs mechanics";
  // Fab's docs with their props as a v1 file wrote them (Button is docs v2 since 2.0, and so is Fab): the mechanisms are the props' own, and the drawing is the real Fab's.
  const fabDocs = registry["fab"]!;
  const real: ComponentDocs = { ...fabDocs, kind: undefined, parts: undefined, props: ownProps(fabDocs) };
  const label = real.props.label!;
  const variant = real.props.variant!;
  if (variant.type !== "enum" || !variant.options?.length) return err(at, "the fixture expects Fab's `variant` to be an enum with options");
  // The real label is a `sample` (a required prop has no `default`); the fixture gives it a generic default beneath it: what a chrome prop's AntFabric value does in W7–W9.
  const sampled: ComponentDocs = {
    ...real,
    props: { ...real.props, label: { ...label, default: "Button", sample: label.sample ?? label.default } },
    matrix: [{ prop: "variant" }],
  };
  // The same row as named bundles, as a removed `kind` becomes; `prop` heads it and need not be declared.
  const bundled: ComponentDocs = {
    ...sampled,
    matrix: [{ prop: "look", cases: variant.options.map((v) => ({ name: String(v), props: { variant: v } })) }],
  };
  const same = (what: string, got: unknown, want: unknown) => JSON.stringify(got) !== JSON.stringify(want) && err(at, `${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);

  // sample ?? default, events never.
  same("withDefaults takes the sample over the default", withDefaults(sampled), withDefaults({ ...real, matrix: [{ prop: "variant" }] }));
  same("withDefaults: a later prop wins over the sample", withDefaults(sampled, { label: "Save" }).label, "Save");
  same("withDefaults leaves events out", Object.keys(withDefaults(sampled)).filter((k) => sampled.props[k]?.type === "event"), []);
  same("defaultsFor is withDefaults on the platform", defaultsFor(["fab"], "desktop")["fab"], Object.fromEntries(Object.entries(withDefaults(real)).filter(([k]) => !real.props[k]?.platforms || real.props[k]!.platforms!.includes("desktop"))));

  // A plain row is one case per value, captioned with it; a cases row is its cases, as written.
  const plain = casesFor(sampled, "desktop").matrix[0]!;
  same("a plain row's cases", plain.cases, variant.options.filter((v) => v !== "").map((v) => ({ name: String(v), props: { variant: v } })));
  const viaCases = casesFor(bundled, "desktop").matrix[0]!;
  same("a cases row's heading", viaCases.prop, "look");
  same("a cases row's cases are as written", viaCases.cases, bundled.matrix![0]!.cases);
  same("a boolean row is false, then true", matrixCases({ ...real, props: { ...real.props, full: { type: "boolean" } } }, { prop: "full" }).map((c) => c.name), ["false", "true"]);

  // Drawn as checkRenders draws them (the same Stage, theme and defaults), the three docs give one markup, render for render.
  const drawAll = (doc: ComponentDocs) => {
    const defaults = { fab: withDefaults(doc) };
    const out: string[] = [];
    const one = (props?: Record<string, unknown>) =>
      out.push(renderToString(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform: "desktop", os: "mac", scheme: "light", theme: antfabric, children: createElement(Thing, { id: "fab", platform: "desktop", props }) }))));
    one();
    for (const m of casesFor(doc, "desktop").matrix) for (const c of m.cases) one(c.props);
    return out;
  };
  const before = drawAll({ ...real, matrix: [{ prop: "variant" }] });
  const viaSample = drawAll(sampled);
  const viaBundle = drawAll(bundled);
  if (before.length !== 1 + variant.options.filter((v) => v !== "").length) err(at, `the plain matrix drew ${before.length} renders`);
  same("renders with a sample and a plain matrix (count)", viaSample.length, before.length);
  same("renders with a sample and a cases matrix (count)", viaBundle.length, before.length);
  viaSample.forEach((h, i) => h !== before[i] && err(at, `render ${i} with the label as a sample differs from the label as the default`));
  viaBundle.forEach((h, i) => h !== before[i] && err(at, `render ${i} of the cases matrix differs from the plain matrix's`));

  // The docs check: the fixtures pass, and every mistake is named.
  const said = (doc: ComponentDocs) => {
    const out: string[] = [];
    checkDocs(doc, (_, msg) => out.push(msg));
    return out;
  };
  same("the docs check on the sample fixture", said(sampled), []);
  same("the docs check on the cases fixture", said(bundled), []);
  const wrong = (what: string, doc: ComponentDocs, want: string) => !said(doc).includes(want) && err(at, `the docs check does not say "${want}" for ${what} (it says ${JSON.stringify(said(doc))})`);
  wrong("an undeclared prop in a case", { ...bundled, matrix: [{ prop: "look", cases: [{ name: "x", props: { flavour: "brand" } }] }] }, `matrix "look" case "x" passes undeclared prop "flavour"`);
  wrong("values beside cases", { ...bundled, matrix: [{ prop: "look", values: ["a"], cases: [{ name: "x", props: {} }] }] }, `matrix "look": give values or cases, not both`);
  wrong("two cases with one name", { ...bundled, matrix: [{ prop: "look", cases: [{ name: "x", props: {} }, { name: "x", props: {} }] }] }, `matrix "look": two cases are named "x"`);
  wrong("an empty cases row", { ...bundled, matrix: [{ prop: "look", cases: [] }] }, `matrix "look": cases is empty`);
  wrong("an undeclared plain row", { ...sampled, matrix: [{ prop: "look" }] }, `matrix prop "look" is not declared`);
  wrong("a sample outside an enum's options", { ...sampled, props: { ...sampled.props, variant: { ...variant, sample: "nope" } } }, "props.variant.sample is not one of its options");
  wrong("a sample on an event", { ...sampled, props: { ...sampled.props, onPress: { type: "event", sample: "x" } } }, "props.onPress.sample: an event has no sample (the docs pass data, never a handler)");
  wrong("a sample icon lucide lacks", { ...sampled, props: { ...sampled.props, iconLeading: { type: "icon", sample: "no-such-icon" } } }, `props.iconLeading.sample: lucide has no icon "no-such-icon"`);
  if (!quiet) console.log(`  docs mechanics: sample and cases draw ${before.length} renders each, as the plain docs do`);
}

/**
 * Docs schema v2 proved on a fixture (`fixtures/docs-v2.ts`, a two-part component no kit ships): the valid docs pass the docs check, and each
 * mistake is named: a `use:` of a part the component does not declare, a prop a scene passes to a part that does not declare it, a slot that
 * repeats or does not start with the component id, a `primitive` that is not `pkg#Name`. Docs only, nothing drawn.
 */
function checkDocsV2() {
  const at = "docs v2";
  const said = (doc: ComponentDocs) => {
    const out: string[] = [];
    checkDocs(doc, (_, msg) => out.push(msg));
    return out;
  };
  const clean = said(validDocsV2);
  if (clean.length) err(at, `the valid v2 fixture is not clean: ${JSON.stringify(clean)}`);
  const wrong = (what: string, doc: ComponentDocs, want: string) => !said(doc).includes(want) && err(at, `the docs check does not say "${want}" for ${what} (it says ${JSON.stringify(said(doc))})`);
  wrong("an undeclared part prop", undeclaredPartProp, `a scene passes undeclared prop "padding" to part "panel.body"`);
  wrong("a use: of a missing part", missingPart, `a scene uses part "panel.footer", which panel does not declare (it has root, body)`);
  const { body, root } = validDocsV2.parts!;
  const withParts = (parts: NonNullable<ComponentDocs["parts"]>): ComponentDocs => ({ ...validDocsV2, parts });
  wrong("a slot that repeats", withParts({ root: root!, body: { ...body!, slot: "panel" } }), `parts.body.slot "panel" is also the slot of parts.root`);
  wrong("a slot of another component", withParts({ root: root!, body: { ...body!, slot: "dialog-body" } }), `parts.body.slot "dialog-body" does not start with the component id "panel"`);
  wrong("a slot that is not kebab-case", withParts({ root: root!, body: { ...body!, slot: "panel_body" } }), `parts.body.slot "panel_body" is not kebab-case`);
  wrong("a primitive without #", withParts({ root: root!, body: { ...body!, primitive: "radix-ui" } }), `parts.body.primitive "radix-ui" is not of the form pkg#Name`);
  // Every fixture that must fail, does (a clean answer to an invalid doc is as wrong as a crash).
  for (const [what, doc] of [["undeclaredPartProp", undeclaredPartProp], ["missingPart", missingPart]] as const) if (!said(doc).length) err(at, `${what} passes the docs check`);
  if (!quiet) console.log("  docs v2: the parts fixture passes, and 6 mistakes are named");
}

/* ---------- code ---------- */

/**
 * `testID` (React Native) and `part` (the web) name the recipe part a shared piece draws inside another component: instrumentation, not an API.
 * `id`, `className`, `ref`, `nativeID` and the phone's `accessibilityLabel` / `accessibilityHint` are the pass-through props (`RootProps` in each
 * kit's `lib/root-props.ts`), universal like `style`: a kit that declares one by name is not adding an API the docs must list.
 */
const ALWAYS_OK = new Set(["style", "styles", "strings", "children", "className", "testID", "part", "id", "ref", "nativeID", "accessibilityLabel", "accessibilityHint"]);

/** Top-level members of `export interface XProps { … }`. */
function propsOf(src: string, name: string): string[] | null {
  const start = src.search(new RegExp(`export interface ${name}Props\\b[^{]*\\{`));
  if (start < 0) return null;
  let i = src.indexOf("{", start) + 1;
  let depth = 1;
  let line = "";
  const out: string[] = [];
  for (; i < src.length && depth > 0; i++) {
    const c = src[i]!;
    if (c === "{" || c === "(" || c === "[" || c === "<") depth++;
    else if (c === "}" || c === ")" || c === "]" || (c === ">" && src[i - 1] !== "=")) depth--;
    if (c === "\n") {
      // A quoted member is a prop too (`"aria-label"?: string`, a part that documents the name it takes).
      const m = /^\s*(?:readonly\s+)?(?:([A-Za-z_][A-Za-z0-9_]*)|"([a-z][a-z0-9-]*)")\??\s*:/.exec(line);
      if (m && line.startsWith(" ".repeat(2)) && !line.startsWith(" ".repeat(3))) out.push((m[1] ?? m[2])!);
      line = "";
    } else if (depth === 1 || c !== "}") line += c;
  }
  return out;
}

function checkCode(doc: ComponentDocs, platform: Platform) {
  const kit = platform === "mobile" ? "react-native" : "react";
  const file = sourceFile(kit, doc.id);
  if (!file) return;
  const at = `${doc.id} (${kit})`;
  const src = readFileSync(file, "utf8");
  const kitPlatforms: Platform[] = platform === "mobile" ? ["mobile"] : ["web", "desktop"];
  // Docs schema v2: each part the kit draws exports `<Id><Part>Props` holding the part's documented props (names only).
  if (doc.parts) {
    for (const [name, part] of Object.entries(doc.parts)) {
      if (part.platforms && !part.platforms.some((p) => kitPlatforms.includes(p))) continue;
      const type = pascal(doc.id) + (name === "root" ? "" : pascal(name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)));
      const has = propsOf(src, type);
      if (!has) {
        err(at, `no exported ${type}Props interface for part "${name}"`);
        continue;
      }
      for (const [k, d] of Object.entries(part.props)) if ((!d.platforms || d.platforms.some((p) => kitPlatforms.includes(p))) && !has.includes(k)) err(at, `documented prop "${k}" of part "${name}" is not in ${type}Props`);
    }
    return;
  }
  const members = propsOf(src, pascal(doc.id));
  if (!members) return err(at, `no exported ${pascal(doc.id)}Props interface`);
  const documented = Object.entries(doc.props).filter(([, d]) => !d.platforms || d.platforms.some((p) => kitPlatforms.includes(p) && doc.platforms[p].status !== "not-applicable"));
  for (const [k] of documented) if (!members.includes(k)) err(at, `documented prop "${k}" is not in ${pascal(doc.id)}Props`);
  if (members.includes("styles")) {
    if (doc.props.styles) err(at, "props.styles: `styles` is a universal prop and is not documented per component");
    const decl = new RegExp(`export interface ${pascal(doc.id)}Props\\b[^{]*\\{(?:(?!\\n\\}\\n)[\\s\\S])*?\\n  styles(\\??):\\s*([^;\\n]+);`).exec(src);
    if (!decl) err(at, `${pascal(doc.id)}Props.styles: could not read its declaration`);
    else {
      if (decl[1] !== "?") err(at, `${pascal(doc.id)}Props.styles is required: make it optional (\`styles?:\`)`);
      if (decl[2]!.trim() !== `PartStyles<"${doc.id}">`) err(at, `${pascal(doc.id)}Props.styles is typed \`${decl[2]!.trim()}\`, not \`PartStyles<"${doc.id}">\``);
    }
    if (!/\buseRecipe\([^;]*\bstyles\b[^;]*\);/.test(src)) err(at, "declares `styles` but no useRecipe(…) call is passed it");
  }
  for (const m of members) if (!doc.props[m] && !ALWAYS_OK.has(m)) err(at, `${pascal(doc.id)}Props.${m} is not documented`);
  for (const m of src.matchAll(/\bon(?:Click|Press|PointerDown|KeyDown)=\{(on[A-Z][A-Za-z0-9]*)\}/g)) {
    err(at, `${m[0]} hands the app the DOM or native event — call it with its documented args: () => ${m[1]}?.(…)`);
  }
  // Read from the syntax tree, so a renamed local (`{ checked: checkedProp }`) still names its prop.
  for (const c of readControllable(file, src)) {
    const prop = c.prop ?? (/^[A-Za-z_]\w*$/.test(c.arg) ? c.arg : undefined);
    if (!prop || !c.handler || !/^on[A-Z]/.test(c.handler)) continue;
    if (doc.props[c.handler]?.changes !== prop) err(at, `useControllable(${c.arg}, ${c.handler}) — declare it in the docs as ${c.handler}: { changes: "${prop}" }`);
  }
  // Atomic design holds in the code, not only in the catalogue's order: what a component draws is never bigger than it.
  for (const m of src.matchAll(/from\s+"\.\.?\/(?:[a-z-]+\/)?([a-z0-9-]+)"/g)) {
    const used = registry[m[1]!];
    if (!used || used.id === doc.id) continue;
    if (LEVEL_RANK[used.level] > LEVEL_RANK[doc.level]) err(at, `${an(doc.level)} draws ${used.id}, ${an(used.level)}: raise ${doc.id}'s level, or lower ${used.id}'s`);
  }
}

// The API conventions that a machine can read (reports/api/conventions.md), held for every documented component. A violation that is not in
// `conventionsTodo` (reports/generic.json) fails, and an entry that now passes must come off: the list only shrinks. Each violation is `<rule>: <detail>`.
//   no-onChange        no component declares `onChange` (docs or either kit): a changed value is `on<Prop>Change` (rule 1)
//   no-collapsed       no component declares `collapsed`: a panel that opens and closes takes `expanded` (rule 3)
//   required-no-default  a `required` prop has no documented `default`: its catalogue value is its `sample` (rule 6)
//   change-event-name  every event that is declared `changes: "<prop>"` is named `on<Prop>Change` (rule 1)
//   controllable-default  a prop passed to `useControllable(<prop>, on<Prop>Change)` has no default in the destructuring (either kit, read from the
//                      syntax tree by scripts/controllable-ast.ts): with one, the handler alone would hold it at the default. Default the result
//                      instead, `const [on = false, setOn] = useControllable(checked, onCheckedChange)` (rule 1)
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
function conventionViolations(doc: ComponentDocs): string[] {
  const out = new Set<string>();
  const declared = new Set(Object.keys(doc.props));
  for (const kit of ["react", "react-native"] as const) {
    const file = sourceFile(kit, doc.id);
    for (const m of (file && propsOf(readFileSync(file, "utf8"), pascal(doc.id))) || []) declared.add(m);
  }
  for (const kit of ["react", "react-native"] as const) {
    const file = sourceFile(kit, doc.id);
    for (const c of file ? readControllable(file, readFileSync(file, "utf8")) : []) if (c.defaulted && c.handler) out.add(`controllable-default: ${c.prop}`);
  }
  if (declared.has("onChange")) out.add("no-onChange: onChange");
  if (declared.has("collapsed")) out.add("no-collapsed: collapsed");
  for (const [name, d] of Object.entries(ownProps(doc))) {
    if (d.required && d.default !== undefined) out.add(`required-no-default: ${name}`);
    if (d.changes !== undefined && name !== `on${upperFirst(d.changes)}Change`) out.add(`change-event-name: ${name} should be on${upperFirst(d.changes)}Change`);
  }
  return [...out].sort();
}

function checkConventions() {
  const at = "conventions";
  const todo = readGeneric().conventionsTodo ?? {};
  const ids = Object.keys(todo);
  if (ids.some((id, i) => i > 0 && ids[i - 1]! >= id)) err(GENERIC_AT, "conventionsTodo is not sorted, one id each");
  for (const id of ids) {
    if (!registry[id]) err(GENERIC_AT, `conventionsTodo: "${id}" is not a component`);
    const listed = todo[id]!;
    if (listed.some((e, i) => i > 0 && listed[i - 1]! >= e)) err(GENERIC_AT, `conventionsTodo["${id}"] is not sorted`);
  }
  for (const doc of components) {
    const now = conventionViolations(doc);
    const listed = todo[doc.id] ?? [];
    const fresh = now.filter((v) => !listed.includes(v));
    const gone = listed.filter((v) => !now.includes(v));
    if (fresh.length) err(`${at} ${doc.id}`, `${fresh.join("; ")} (reports/api/conventions.md). Fix it, or list ${fresh.length === 1 ? "it" : "them"} in conventionsTodo["${doc.id}"] in reports/generic.json`);
    if (gone.length) err(GENERIC_AT, `conventionsTodo["${doc.id}"] lists ${gone.map((v) => `"${v}"`).join(", ")}, which now pass${gone.length === listed.length ? `: take "${doc.id}" off the list` : ""}`);
    if (!fresh.length && !gone.length && now.length) warn(`${at} ${doc.id}`, `(conventionsTodo) ${now.join("; ")}`);
  }
}

// `styles` on every recipe-backed component, a sweep at a time: `reports/generic.json`'s `stylesTodo` is the ratchet. A component is done when
// it declares `styles` in every kit it has; in one kit alone the two kits would take different props.
const GENERIC_FILE = fileURLToPath(new URL("../../../reports/generic.json", import.meta.url));
const GENERIC_AT = "reports/generic.json";
/** The ratchet lists: each holds the ids (or `<id>.<prop>`, or `<id>: <parts>`) that break a rule today, sorted, and only ever shrinks. */
interface Generic {
  stylesTodo?: string[];
  stringsTodo?: string[];
  stylesProofTodo?: Record<string, string[]>;
  defaultsTodo?: string[];
  /** `{ "<id>": ["<rule>: <detail>", …] }`: the API conventions (reports/api/conventions.md) a component still breaks. */
  conventionsTodo?: Record<string, string[]>;
  /** `{ "<theme>/<scheme>: <fg> on <bg>": "<reason>" }`: the pairs `checkContrast` measures that fall short today. */
  contrastTodo?: Record<string, string>;
  /** `"<id>/<kit>: <what>"`: a passed `id` or `aria-label` that does not reach the element it names (checkPassThrough). */
  passThroughTodo?: string[];
  /** `"<id>/<platform>: <region>"`: a live region a component mounts with its text (`checkLiveRegions`). */
  liveTodo?: string[];
}
const readGeneric = () => JSON.parse(readFileSync(GENERIC_FILE, "utf8")) as Generic;
/** A 2.0 component (its spec is in core's `variantSpecs`): styled by classes, so `styles` and the recipe's probes are not its contract (`className` is). */
const isSpecced = (id: string) => id in (((Core as Record<string, unknown>).variantSpecs ?? {}) as Record<string, unknown>);
function checkStyles() {
  const at = GENERIC_AT;
  const todo = readGeneric().stylesTodo ?? [];
  if (todo.some((id, i) => i > 0 && todo[i - 1]! >= id)) err(at, "stylesTodo is not sorted, one id each");
  const ids = recipes as Record<string, Recipe>;
  for (const id of todo) if (!ids[id]) err(at, `stylesTodo: "${id}" has no recipe`);
  for (const id of Object.keys(ids).sort().filter((x) => !isSpecced(x))) {
    const kits = (["react", "react-native"] as const).flatMap((kit) => {
      const file = sourceFile(kit, id);
      return file ? [{ kit, has: propsOf(readFileSync(file, "utf8"), pascal(id))?.includes("styles") ?? false }] : [];
    });
    if (kits.some((k) => k.has) && !kits.every((k) => k.has)) err(id, `declares \`styles\` in ${kits.filter((k) => k.has).map((k) => k.kit).join(", ")} and not in ${kits.filter((k) => !k.has).map((k) => k.kit).join(", ")}: the kits take the same props`);
    const declares = kits.length > 0 && kits.every((k) => k.has);
    if (declares && todo.includes(id)) err(at, `stylesTodo lists "${id}", which now declares \`styles\`: remove it`);
    if (!declares && !todo.includes(id)) err(id, `has a recipe and does not declare \`styles?: PartStyles<"${id}">\` in every kit: add it, or list "${id}" in stylesTodo in reports/generic.json`);
  }
}

// `styles` over a 1.2 component's root changes what it names in both kits and nothing else: the root's other declarations and the rest of the markup are the
// same. Drawn on the 1.2 Fab kept as a fixture (`fixtures/legacy-fab.tsx`: Button, IconButton and now Fab are class-styled since 2.0 and take `className` instead).
// Three cases: the key the recipe writes (`borderRadius`), a longhand of a shorthand the recipe writes (`borderTopLeftRadius` beside its `borderRadius`, and
// `backgroundColor` beside its `background`: the other three corners and the rest of the background stay the recipe's), and every other part's whole style
// (`styles.icon.opacity` reaches the icon, `styles.spinner.opacity` the spinner).
function checkStylesProof() {
  const at = "styles proof";
  const rootOf = (html: string, mark: string): string | undefined => html.match(new RegExp(`<[a-zA-Z]+[^<>]*${mark}[^<>]*>`))?.[0];
  const decls = (tag: string): Map<string, string> => new Map((/ style="([^"]*)"/.exec(tag)?.[1] ?? "").split(";").filter(Boolean).map((d) => [d.slice(0, d.indexOf(":")), d.slice(d.indexOf(":") + 1)]));
  const CORNERS = ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"];
  // `sets`: what the part must come out as (a phone writes `red` as `rgba(255,0,0,1.00)`); `moves`: declarations that change with it and nothing else does (the
  // recipe's `background` becomes the longhand `backgroundColor`, so the `background: none` the button resets with is what the shorthand then reads).
  const cases: { name: string; styles: object; sets: Record<string, string | string[]>; moves?: string[] }[] = [
    { name: "borderRadius", styles: { root: { borderRadius: 2 } }, sets: Object.fromEntries(CORNERS.map((c) => [c, "2px"])) },
    { name: "borderTopLeftRadius", styles: { root: { borderTopLeftRadius: 2 } }, sets: { "border-top-left-radius": "2px" } },
    { name: "backgroundColor", styles: { root: { backgroundColor: "red" } }, sets: { "background-color": ["red", "rgba(255,0,0,1.00)"] }, moves: ["background"] },
  ];
  for (const [platform, os, mark, Button] of [["desktop", "mac", 'data-af-part="root"', LegacyFab], ["mobile", "ios", 'data-testid="fab.root"', LegacyFabNative]] as const) {
    const of = (styles?: object, props?: object) => draw(`${at} ${platform}`, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, children: createElement(Button as never, { icon: "x", label: "Save", ...props, ...(styles ? { styles } : {}) }) }));
    const plain = of();
    if (plain === null) continue;
    // `canonical` is what the snapshot hashes: classes and inline declarations as one computed style, shorthands expanded.
    const a = canonical(plain);
    const ra = rootOf(a, mark);
    if (!ra) {
      err(`${at} ${platform}`, `no element marked ${mark} in Button's markup`);
      continue;
    }
    for (const c of cases) {
      const styled = of(c.styles);
      if (styled === null) continue;
      const b = canonical(styled);
      const rb = rootOf(b, mark);
      if (!rb) {
        err(`${at} ${platform}`, `no element marked ${mark} in Button's markup with styles.root.${c.name}`);
        continue;
      }
      const [da, db] = [decls(ra), decls(rb)];
      for (const [prop, wants] of Object.entries(c.sets)) {
        const want = [wants].flat();
        if (!want.includes(db.get(prop) ?? "")) err(`${at} ${platform}`, `styles.root.${c.name} left the root's ${prop} as ${db.get(prop)}, not ${want.join(" or ")}`);
        if (want.includes(da.get(prop) ?? "")) err(`${at} ${platform}`, `Button without \`styles\` already has ${prop} ${want[0]}: the proof proves nothing`);
        da.delete(prop);
        db.delete(prop);
      }
      for (const prop of c.moves ?? []) {
        da.delete(prop);
        db.delete(prop);
      }
      if ([...da].map((e) => e.join(":")).join(";") !== [...db].map((e) => e.join(":")).join(";")) err(`${at} ${platform}`, `styles.root.${c.name} moved another declaration of the root`);
      if (a.replace(ra, "") !== b.replace(rb, "")) err(`${at} ${platform}`, `styles on the root (${c.name}) changed something outside the root`);
    }
    // The other parts: the icon takes its whole style, so a key nobody reads for the size still reaches it.
    for (const [part, props] of [["icon", {}]] as const) {
      const mark2 = platform !== "mobile" ? `data-af-part="${part}"` : `data-testid="fab.${part}"`;
      const base = of(undefined, props);
      const styled = of({ [part]: { opacity: 0.5 } }, props);
      if (base === null || styled === null) continue;
      const y = rootOf(canonical(styled), mark2);
      if (!rootOf(canonical(base), mark2) || !y) {
        err(`${at} ${platform}`, `no element marked ${mark2} in Button's markup (${part})`);
        continue;
      }
      if (decls(y).get("opacity") !== "0.5") err(`${at} ${platform}`, `styles.${part}.opacity 0.5 did not reach Button's ${part}: its opacity is ${decls(y).get("opacity")}`);
    }
  }
}

// `partStyle` is the order the library promises: the recipe, the kit's inline styles, then `styles[part]`. Without `styles` it is what `css(r.part, …inline)` was.
function checkPartStyle() {
  const at = "partStyle";
  const said = (what: string, got: unknown, want: unknown) => JSON.stringify(got) !== JSON.stringify(want) && err(`${at} ${what}`, `expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  const ctx = { variants: { variant: "primary", size: "md" } };
  // The web.
  const web = (styles?: object) => ReactRecipe.recipeStyles(recipes.button, { platform: "web", os: "browser", ...ctx }, styles as never);
  const plain = web();
  said("web: with no styles it is css(r.part, …inline)", ReactRecipe.partStyle(plain, "root", { cursor: "progress" }, false, { opacity: 0.5 }), { ...plain.root, cursor: "progress", opacity: 0.5 });
  said("web: with no inline and no styles it is the part", ReactRecipe.partStyle(plain, "root"), plain.root);
  const given = web({ root: { cursor: "help", paddingLeft: 3 } });
  said("web: styles beat the kit's inline", [ReactRecipe.partStyle(given, "root", { cursor: "progress" }).cursor, ReactRecipe.partStyle(given, "root", { paddingLeft: 9 }).paddingLeft], ["help", 3]);
  said("web: an inline the styles do not name stays", ReactRecipe.partStyle(given, "root", { opacity: 0.5 }).opacity, 0.5);
  said("web: the recipe's own keys are what styles refine", ReactRecipe.partStyle(web({ root: { borderTopLeftRadius: 2 } }), "root", {}).borderTopLeftRadius, 2);
  said("web: r.part already holds styles", given.root.cursor, "help");
  said("web: a part of another recipe's result has none to add", ReactRecipe.partStyle({ root: { cursor: "x" } }, "root", { opacity: 1 }), { cursor: "x", opacity: 1 });
  // The phone.
  const t = resolveTokens("mobile", "light", { os: "ios", theme: antfabric });
  const phone = (styles?: object) => NativeRecipe.recipeStyles(recipes.button, { platform: "mobile", os: "ios", ...ctx }, t, styles as never);
  const bare = phone();
  said("phone: with no styles it is the recipe's view and text under the inline", [NativeRecipe.partStyle(bare, "root", { view: { opacity: 0.5 }, text: { fontSize: 99 } })].map((p) => [{ ...p.view }, p.text.fontSize]), [[{ ...bare.root.view, opacity: 0.5 }, 99]]);
  said("phone: with no inline and no styles it is the part itself", NativeRecipe.partStyle(bare, "root") === bare.root, true);
  const over = phone({ root: { opacity: 0.77, fontSize: 31 } });
  const both = NativeRecipe.partStyle(over, "root", { view: { opacity: 0.5 }, text: { fontSize: 99 } });
  said("phone: styles beat the kit's inline, text keys on the text", [both.view.opacity, both.text.fontSize], [0.77, 31]);
  said("phone: an inline the styles do not name stays", NativeRecipe.partStyle(over, "root", { view: { margin: 4 } }).view.margin, 4);
  said("phone: r.part already holds styles", over.root.view.opacity, 0.77);
}

/**
 * What a component draws for one tree, for the checks below that only read the markup: no snapshot record, no failure. `ok` is false when it threw or
 * React or React Native Web warned (a different markup may be the reason, and the caller says so in its own words).
 */
function drawQuiet(node: ReactNode): { html: string | null; ok: boolean } {
  const logged: string[] = [];
  const keep = { error: console.error, warn: console.warn };
  console.error = (...a: unknown[]) => logged.push(a.map(String).join(" "));
  console.warn = (...a: unknown[]) => logged.push(a.map(String).join(" "));
  let html: string | null = null;
  let thrown = false;
  try {
    html = renderToString(node);
  } catch {
    thrown = true;
  } finally {
    console.error = keep.error;
    console.warn = keep.warn;
  }
  return { html, ok: !thrown && logged.length === 0 };
}

/** Every drawing a component page shows, as the props each takes: the rest, the examples that apply, the edge cases, and each matrix value on its own. */
function propSets(doc: ComponentDocs, platform: Platform): { name: string; props: Record<string, unknown>; state?: InteractionState; os?: OS }[] {
  const cases = casesFor(doc, platform);
  return [
    { name: "rest", props: {} },
    ...cases.examples.map((e) => ({ name: `example "${e.name}"`, props: e.props ?? {}, state: e.state, os: e.os })),
    ...cases.edge.flatMap((e) => (e.example && (!e.example.platforms || e.example.platforms.includes(platform)) ? [{ name: `edge "${e.title}"`, props: e.example.props ?? {}, state: e.example.state }] : [])),
    // A matrix row is its cases (W0): a plain row's values, or the prop bundles a removed enum became.
    ...cases.matrix.flatMap((m) => m.cases.map((c) => ({ name: `${m.prop}=${c.name}`, props: c.props as Record<string, unknown> }))),
  ];
}

// A status that appears is announced (`announce()`), never a live region mounted with its text (AUTHORING.md, "Keyboard and focus"): a region that
// arrives already holding its text is not read by most screen readers, and iOS has no live regions at all. A live region is `aria-live` (other than "off")
// or `role="status" | "alert" | "log"`; on the phone React Native Web writes `accessibilityLiveRegion` as `aria-live` and the alert role as `role="alert"`,
// so both kits are read from their markup. Every drawing a component page shows is a first render (the rest, the examples, the edge cases, each matrix
// value), on the web, the desktop and the phone: none may hold a live region with text in it. Text that changes in place (a page count, an upload's
// percent, a rotating word) is said by `announce()` on the change, not by a region that holds it. `LIVE_EXCEPTIONS` names a region meant to be live from
// its first render, with its reason (none today). What fails is `liveTodo` in reports/generic.json (`"<id>/<platform>: <region>"`), which only shrinks.
const LIVE = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]';
const LIVE_EXCEPTIONS: Record<string, string> = {};
/** A description placed inside a header is drawn on the phone, under the title (it was once dropped: AlertDialog's words vanished). */
function checkHeaderDescription() {
  const N = NativeKit as unknown as Record<string, any>;
  const words = "Header description words";
  const cases: [string, ReactNode][] = [
    [
      "alert-dialog",
      createElement(N.AlertDialog, { open: true }, createElement(N.AlertDialogContent, null, createElement(N.AlertDialogHeader, null, createElement(N.AlertDialogTitle, null, "Title"), createElement(N.AlertDialogDescription, null, words)))),
    ],
    [
      "dialog",
      createElement(N.Dialog, { open: true }, createElement(N.DialogContent, null, createElement(N.DialogHeader, null, createElement(N.DialogTitle, null, "Title"), createElement(N.DialogDescription, null, words)))),
    ],
  ];
  for (const [id, node] of cases) {
    const html = renderToString(createElement(Stage, { platform: "mobile", os: "ios", scheme: "light", theme: antfabric, children: node }));
    if (!html.includes(words)) err(`header description: ${id}/mobile`, "a description inside a header is not drawn");
  }
}

function checkLiveRegions() {
  const at = "live regions";
  setReducedMotion(true);
  const todo = readGeneric().liveTodo ?? [];
  if (todo.some((k, i) => i > 0 && todo[i - 1]! >= k)) err(GENERIC_AT, "liveTodo is not sorted");
  const found = new Map<string, string>();
  const ids = new Set<string>();
  for (const doc of components) {
    for (const platform of PLATFORMS) {
      if (doc.platforms[platform].status === "not-applicable" || !kitComponent(doc.id, platform)) continue;
      ids.add(doc.id);
      const os: OS = platform === "mobile" ? "ios" : platform === "desktop" ? "mac" : "browser";
      const defaults = defaultsFor(usedIds(doc), platform);
      for (const c of propSets(doc, platform)) {
        if (c.os && c.os !== os) continue;
        const { html } = drawQuiet(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, state: c.state, children: createElement(Thing, { id: doc.id, platform, props: c.props }) })));
        if (!html || waitingFor(html)) continue;
        const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);
        for (const el of document.querySelectorAll(LIVE) as unknown as Element[]) {
          const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
          if (!text) continue;
          const live = ["role", "aria-live"].map((a) => (el.getAttribute(a) ? `${a}=${el.getAttribute(a)}` : "")).filter(Boolean).join(" ");
          const part = el.getAttribute("data-af-part") ?? el.getAttribute("data-testid")?.replace(/^.*\./, "") ?? el.tagName.toLowerCase();
          const key = `${doc.id}/${platform}: ${part} [${live}]`;
          if (LIVE_EXCEPTIONS[key] || found.has(key)) continue;
          found.set(key, `${c.name}: "${text.slice(0, 60)}"`);
        }
      }
    }
  }
  setReducedMotion(false);
  if (process.env.AF_TODO_WRITE) {
    writeFileSync(GENERIC_FILE, JSON.stringify({ ...readGeneric(), liveTodo: [...found.keys()].sort() }, null, 2) + "\n");
    return console.log(`wrote liveTodo (${found.size}) to ${GENERIC_AT}`);
  }
  for (const [key, where] of found) if (!todo.includes(key)) err(`${at} ${key}`, `a live region mounted with its text (${where}). Say it with \`announce()\` in an effect keyed on the change and draw the text plainly (AUTHORING.md), or list "${key}" in liveTodo in ${GENERIC_AT}`);
  for (const key of todo) if (ids.has(key.split("/")[0]!) && !found.has(key)) err(GENERIC_AT, `liveTodo lists "${key}", which no longer mounts a live region with its text: take it off`);
}

// `styles` reaches every part, and it wins over everything the kit computes for it (the precedence in AUTHORING.md: recipe, theme override, the kit's own inline
// styles, `styles[part]`, then `style` on the root). Each recipe-backed component that declares `styles` is drawn through each of its drawings (the rest, the examples,
// the edge cases, each matrix value), on web, desktop and the phone's two OSes, twice: as it is, and with `styles` giving every part
//   reach       a probe no kit, recipe or entrance writes (`mix-blend-mode`, and on the phone `text-decoration-color` for a `Text`), so it can only have come from
//               `styles`: every element of every part that appears must carry it (a part drawn once per row is judged row by row). The web finds a part by
//               `data-af-part="<part>"`, the phone by `testID="<id>.<part>"` (the prefix is the component's, so another component's parts are never read); a
//               part the drawing does not draw is not looked for. On the web a component drawn inside this one names its parts alike ("root", "icon"): only this
//               component's own elements are judged, the ones outside every nested root (`ownWebParts`).
//   precedence  every size, spacing, radius, colour, opacity and cursor the part had in the first drawing, set again to a value of the probe's: the part must come
//               out with the probe's value for each, so a kit's inline style written after the recipe's cannot beat `styles`.
// On the phone a part's view takes the view keys and its `Text` the text keys (the reader sends text keys to `text`, the rest to `view`), so each element is held to
// the one it can take. A component that fails is in `stylesProofTodo` in reports/generic.json with its parts (`<kit>:<part>`), and the list only shrinks.
const PROBE_VIEW = { mixBlendMode: "multiply" } as const;
const PROBE_TEXT = { textDecorationColor: "rgb(7, 77, 177)" } as const;
const LENGTH = /^(?:width|height|min-width|min-height|max-width|max-height|top|right|bottom|left|gap|row-gap|column-gap|font-size|letter-spacing|margin(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|padding(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|border-(?:top|right|bottom|left)-width|border-(?:top|bottom)-(?:left|right)-radius)$/;
const COLOUR = /^(?:color|background-color|border-(?:top|right|bottom|left)-color|outline-color)$/;
/** What a probe sets a declaration to, and what the renderer then writes. A number is `7.77px` on both kits; `background` (a shorthand) is probed as its `background-color`. */
function probeFor(prop: string, value: string, mobile: boolean): { key: string; value: string | number; want: RegExp } | null {
  const key = (p: string) => p.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  if (prop === "background") return { key: "backgroundColor", value: "rgb(7, 77, 177)", want: /^rgba?\(7,\s*77,\s*177/ };
  // React Native Web writes `gap` as both `row-gap` and `column-gap`, and orders a longhand and its shorthand by its own sheet, so the phone's gap is not probed.
  if (mobile && /gap$/.test(prop)) return null;
  if (LENGTH.test(prop)) return { key: key(prop), value: 7.77, want: /^7\.77px$/ };
  if (COLOUR.test(prop)) return { key: key(prop), value: "rgb(7, 77, 177)", want: /^rgba?\(7,\s*77,\s*177/ };
  // An opacity of exactly 0 or 1 is an entrance, a fade or a visibility the component owns, not an appearance: it is not probed.
  if (prop === "opacity") return value === "0" || value === "1" ? null : { key: "opacity", value: 0.77, want: /^0\.77$/ };
  if (prop === "cursor" && !mobile) return { key: "cursor", value: "help", want: /^help$/ };
  return null;
}
const tagsOf = (html: string, mark: string) => html.match(new RegExp(`<[a-zA-Z]+[^<>]*${mark}[^<>]*>`, "g")) ?? [];
/** Void elements: no closing tag, so they never hold a child. */
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
/** An element of a web drawing that names a part (`data-af-part`): its opening tag, the nearest part-bearing element above it (`up`, -1 for none) and the last part-bearing element inside it (`last`, itself if none). */
interface WebPart { tag: string; part: string; up: number; last: number }
/** Every element of a web drawing that names a part, in document order. */
function webParts(html: string): WebPart[] {
  const out: WebPart[] = [];
  const stack: { name: string; at: number; self: number }[] = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  const close = (to: number) => {
    for (let i = stack.length - 1; i >= to; i--) if (stack[i]!.self >= 0) out[stack[i]!.self]!.last = out.length - 1;
    stack.length = to;
  };
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const name = m[2]!.toLowerCase();
    if (m[1]) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i]!.name === name) { close(i); break; }
      continue;
    }
    const part = /\sdata-af-part="([^"]*)"/.exec(m[3]!)?.[1];
    const up = stack.length ? stack[stack.length - 1]!.at : -1;
    const self = part ? out.push({ tag: m[0], part, up, last: out.length }) - 1 : -1;
    if (VOID_TAGS.has(name) || m[3]!.endsWith("/")) continue;
    stack.push({ name, at: self >= 0 ? self : up, self });
    // A stylesheet's or a script's text is not markup.
    if (name === "style" || name === "script") {
      const end = html.indexOf(`</${name}`, re.lastIndex);
      if (end < 0) break;
      re.lastIndex = end;
    }
  }
  close(0);
  return out;
}
/**
 * Which of a web drawing's part elements are the component's own. A kit component draws every part of its own under its own `root`, so a component drawn inside
 * it (a Button, an Icon, a ListItem, the TitleBar and WebTopBar the catalogue's RailWindow draws around a NavRail) is a nested `root` with its parts below it,
 * named like this one's ("root", "icon"). `styles` is not passed to it, so it is not held to it. The component's own elements are the ones under no nested root and
 * the ones under a root that took the probe; when no root took it and several are drawn, the component's own is the one that failed and nothing tells which (`lost`).
 * A component with no `root` part (Menu's is its `panel`) is a nested root by its outermost part, when something below it is a part of that component this one does not
 * draw (a ContextMenu's Menu has `row`, `label`; its own `panel` has neither). `ownParts` are the recipe's parts, `others` the other recipes'.
 */
function ownWebParts(els: WebPart[], ownParts: readonly string[], others: Record<string, Recipe>, carries: (e: WebPart) => boolean): { own: boolean[]; lost: boolean } {
  // For each outermost part of a recipe without `root`: the parts of it that this component does not draw.
  const foreign = new Map<string, Set<string>>();
  for (const x of Object.values(others)) {
    const outer = x.parts[0];
    if (x.parts.includes("root") || !outer) continue;
    const set = foreign.get(outer) ?? foreign.set(outer, new Set()).get(outer)!;
    for (const q of x.parts) if (!ownParts.includes(q)) set.add(q);
  }
  const isRoot = (i: number) => {
    const e = els[i]!;
    if (e.part === "root") return true;
    const f = foreign.get(e.part);
    return !!f && els.slice(i + 1, e.last + 1).some((d) => f.has(d.part));
  };
  const scope = (i: number) => {
    for (let j = i; j >= 0; j = els[j]!.up) if (isRoot(j)) return j;
    return -1;
  };
  const scopes = els.map((_, i) => scope(i));
  const roots = els.flatMap((e, i) => (e.part === "root" ? [i] : []));
  const mine = new Set(roots.filter((i) => carries(els[i]!)));
  // A component's own root is its outermost part: a root with a part above it is a nested component's (QuestionPanel's collapsed bar
  // draws a Button, whose root is the only root on the page), so only an outermost root can stand in for an own root that lost.
  const outermost = roots.filter((i) => els[i]!.up === -1);
  if (ownParts.includes("root") && !mine.size && outermost.length === 1) mine.add(outermost[0]!);
  return { own: scopes.map((sc) => sc === -1 || mine.has(sc)), lost: ownParts.includes("root") && !mine.size && outermost.length > 1 };
}
const declsOf = (tag: string): Map<string, string> => new Map((/ style="([^"]*)"/.exec(tag)?.[1] ?? "").split(";").filter(Boolean).map((d) => [d.slice(0, d.indexOf(":")), d.slice(d.indexOf(":") + 1)]));

function checkStylesProbe() {
  const at = "styles probe";
  // Entrances drawn finished: an entrance's first frame (`opacity: 0`) is the kit's own, not something `styles` is held to.
  setReducedMotion(true);
  const todo = readGeneric().stylesProofTodo ?? {};
  const unconverted = new Set(readGeneric().stylesTodo ?? []);
  const failed = new Map<string, Map<string, Set<string>>>();
  const fail = (id: string, label: string, why: string) => {
    const byLabel = failed.get(id) ?? failed.set(id, new Map()).get(id)!;
    (byLabel.get(label) ?? byLabel.set(label, new Set()).get(label)!).add(why);
  };
  const ids = Object.keys(recipes as Record<string, Recipe>).sort().filter((x) => !isSpecced(x));
  const targets: { kit: "react" | "react-native"; platform: Platform; os: OS }[] = [
    { kit: "react", platform: "web", os: "browser" },
    { kit: "react", platform: "desktop", os: "mac" },
    { kit: "react-native", platform: "mobile", os: "ios" },
    { kit: "react-native", platform: "mobile", os: "android" },
  ];
  for (const id of ids) {
    const doc = registry[id];
    if (!doc || unconverted.has(id)) continue;
    const recipe = (recipes as Record<string, Recipe>)[id]!;
    const otherRecipes = Object.fromEntries(Object.entries(recipes as Record<string, Recipe>).filter(([other]) => other !== id));
    for (const { kit, platform, os } of targets) {
      if (doc.platforms[platform].status === "not-applicable" || !kitComponent(id, platform)) continue;
      const mobile = platform === "mobile";
      const defaults = defaultsFor(usedIds(doc), platform);
      const mark = (part: string) => (mobile ? `data-testid="${id}\\.${part}"` : `data-af-part="${part}"`);
      const render = (props: Record<string, unknown>, state?: InteractionState) => {
        const drawn = drawQuiet(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, state, children: createElement(Thing, { id, platform, props }) })));
        return drawn.html === null || waitingFor(drawn.html) ? null : canonical(drawn.html);
      };
      for (const c of propSets(doc, platform)) {
        if (c.os && c.os !== os) continue;
        const plain = render(c.props, c.state);
        if (plain === null) continue;
        // What the kit wrote on each part, as the probe's overrides.
        const styles: Record<string, Record<string, string | number>> = {};
        const expected = new Map<string, { part: string; prop: string; want: RegExp }[][]>();
        for (const part of recipe.parts) {
          const own: Record<string, string | number> = mobile ? { ...PROBE_VIEW, ...PROBE_TEXT } : { ...PROBE_VIEW };
          const perTag = (mobile ? tagsOf(plain, mark(part)) : webParts(plain).filter((e) => e.part === part).map((e) => e.tag)).map((tag) => {
            const wants: { part: string; prop: string; want: RegExp }[] = [];
            for (const [prop, was] of declsOf(tag)) {
              const p = probeFor(prop, was, mobile);
              if (!p) continue;
              own[p.key] = p.value;
              wants.push({ part, prop: p.key === "backgroundColor" ? "background-color" : prop, want: p.want });
            }
            return wants;
          });
          styles[part] = own;
          expected.set(part, perTag);
        }
        const styledHtml = render({ ...c.props, styles }, c.state);
        if (styledHtml === null) continue;
        // The web's own elements (ownWebParts): a component drawn inside this one has a root and parts named like this one's, and `styles` is not passed to it.
        const drawn = mobile ? [] : webParts(styledHtml);
        const carries = (e: { tag: string }) => /mix-blend-mode:multiply/.test(e.tag);
        const { own, lost } = mobile ? { own: [], lost: false } : ownWebParts(drawn, recipe.parts, otherRecipes, carries);
        const rootCount = drawn.filter((e) => e.part === "root").length;
        // A recipe with a `root` part draws it: a drawing whose outermost element is one of the component's parts and has no root (QuestionPanel's collapsed
        // bar: its only `root` is the Button's, inside the bar) has a part that `styles.root` and `style` cannot reach. The web judges the outermost
        // part-bearing elements; the phone has no nesting to read, so any part of the component with no `<id>.root` beside it. Nothing drawn (a component
        // that returns null) is not judged.
        if (recipe.parts.includes("root")) {
          const top = mobile ? [] : drawn.filter((e) => e.up === -1);
          const parts = mobile ? recipe.parts.filter((q) => tagsOf(styledHtml, mark(q)).length) : top.filter((e) => recipe.parts.includes(e.part)).map((e) => e.part);
          const ownRoot = mobile ? tagsOf(styledHtml, mark("root")).length > 0 : top.some((e) => e.part === "root");
          if (parts.length && !ownRoot) fail(id, `${kit}:root`, `no root of its own is drawn, only ${[...new Set(parts)].join(", ")} (${c.name})`);
        }
        for (const part of recipe.parts) {
          const label = `${kit}:${part}`;
          const all = mobile ? [] : drawn.flatMap((e, i) => (e.part === part ? [{ ...e, mine: own[i]! }] : []));
          const tags = mobile ? tagsOf(styledHtml, mark(part)) : all.map((e) => e.tag);
          if (mobile) {
            const view = (tag: string) => /mix-blend-mode:multiply/.test(tag);
            const text = (tag: string) => /text-decoration-color:rgba?\(7,\s*77,\s*177/.test(tag);
            const textual = (tag: string) => /class="[^"]*css-text-/.test(tag);
            const input = (tag: string) => /class="[^"]*css-textinput-/.test(tag);
            for (const tag of tags) if (textual(tag) ? !text(tag) : input(tag) ? !(text(tag) || view(tag)) : !view(tag)) fail(id, label, `${textual(tag) ? "a Text" : "a View"} did not carry the probe (${c.name})`);
          } else {
            if (part === "root" && lost) fail(id, label, `none of the ${rootCount} roots carried the probe (${c.name})`);
            else for (const e of all) if (e.mine && !carries(e)) fail(id, label, `${all.filter((q) => q.mine).length > 1 ? "an element of the part" : "the element"} did not carry the probe (${c.name})`);
          }
          // Precedence: the part's elements, paired with the first drawing's in order; only the ones that took the probe are this component's.
          const before = expected.get(part) ?? [];
          if (before.length !== tags.length) continue;
          tags.forEach((tag, i) => {
            if (!mobile && !(all[i]!.mine && carries(all[i]!))) return;
            const after = declsOf(tag);
            for (const w of before[i] ?? []) if (!w.want.test(after.get(w.prop) ?? "")) fail(id, label, `${w.prop} stayed ${after.get(w.prop) ?? "unset"}, not the probe's (${c.name})`);
          });
        }
      }
    }
  }
  setReducedMotion(false);
  // The ratchet: what fails today is listed with its parts, exactly.
  if (Object.keys(todo).some((id, i, all) => i > 0 && all[i - 1]! >= id)) err(GENERIC_AT, "stylesProofTodo is not sorted, one id each");
  for (const id of Object.keys(todo)) {
    if (!(recipes as Record<string, Recipe>)[id]) err(GENERIC_AT, `stylesProofTodo: "${id}" has no recipe`);
    else if (unconverted.has(id)) err(GENERIC_AT, `stylesProofTodo lists "${id}", which does not declare \`styles\` yet (stylesTodo): list it in one place only`);
  }
  for (const id of ids) {
    const byLabel = failed.get(id) ?? new Map<string, Set<string>>();
    const now = [...byLabel.keys()].sort();
    const listed = todo[id] ?? [];
    if (listed.some((p, i) => i > 0 && listed[i - 1]! >= p)) err(GENERIC_AT, `stylesProofTodo["${id}"] is not sorted`);
    const reasons = (labels: string[]) => labels.map((l) => `${l}: ${[...(byLabel.get(l) ?? [])].slice(0, 3).join("; ")}`).join(" | ");
    const fresh = now.filter((p) => !listed.includes(p));
    const gone = listed.filter((p) => !now.includes(p));
    if (fresh.length) err(`${at} ${id}`, `\`styles\` does not win on ${reasons(fresh)}. A part carries whatever \`styles[part]\` gives it, over the recipe and over the kit's own inline styles (partStyle, AUTHORING.md "Per-part styles"). Fix it${listed.length ? "" : `, or list "${id}" in stylesProofTodo in reports/generic.json`}`);
    if (gone.length) err(GENERIC_AT, `stylesProofTodo["${id}"] lists ${gone.join(", ")}, which now carry \`styles\`: take ${gone.length === listed.length ? `"${id}"` : "them"} off the list`);
    if (!fresh.length && !gone.length && now.length) warn(`${at} ${id}`, `(stylesProofTodo) \`styles\` does not win on ${reasons(now)}`);
  }
}

// The pass-through props reach the element they name, and the product's name beats the kit's (AUTHORING.md "Pass-through"). Every component is drawn through each of
// its drawings (the rest, the examples, the edge cases, each matrix value) on web, desktop and the phone's two OSes with `id="probe-id"` and `aria-label="Probe name"`
// (the phone: `nativeID` and `accessibilityLabel`, which React Native Web writes as `id` and `aria-label`). Both must land on one element, once:
//   the target   a component in PASS_THROUGH_TARGET: the element its selector finds (inside the root first, then the root itself);
//   the dialog   a drawing with a `role="dialog"` or `"alertdialog"`: the surface itself, so a sheet with no title is named by the caller;
//   the root     everything else: the component's outermost element (a `hidden` anchor beside it is not drawn).
// What fails today is `passThroughTodo` in reports/generic.json (`"<id>/<kit>: <what>"`), and the list only shrinks.
const PASS_THROUGH_TARGET: Record<string, { select?: string; kit?: "react" | "react-native"; why: string }> = Object.fromEntries([
  // Single-control composites: the wrapper draws the label, the helper and the error around one control, which a `<label htmlFor>`, a form's jump
  // to its first invalid field and an `aria-describedby` must reach (AUTHORING.md "Pass-through").
  ...(
    [
      ["text-area", "textarea"],
      ["search-field", 'input, [data-slot="search-field-launcher"]'],
      ["chip", 'button, [role="button"], [role="togglebutton"]'],
      ["checkbox", '[role="checkbox"]'],
      ["switch", '[role="switch"]'],
      ["radio-group", '[role="radiogroup"]'],
      ["segmented-control", '[role="tablist"]'],
    ] as const
  ).map(([id, select]) => [id, { select, why: "a single-control composite: the control, not its wrapper" }]),
  ["input-otp", { select: "input", why: "one hidden input holds the code: the control, not the row of cells drawn from it" }],
  ["menu", { select: '[role="menu"]', why: "the root lays the trigger out beside the panel; the menu is the panel" }],
  ...["bar-chart", "breakdown", "combo-chart", "donut-chart", "gauge-chart", "goal-rings", "kpi-card", "line-chart", "metric-tabs", "period-compare", "radar-chart", "stat-tile"].map((id) => [
    id,
    { why: "a ready-made chart (2.0): its root is the Card frame (the body inside it unless bare), so the product's props name the outermost element" },
  ]),
  ["nav-rail", { select: "nav", why: "the catalogue draws the rail in a window (RailWindow); the rail is its <nav>" }],
  ["alert", { select: '[data-testid="alert.root"]', kit: "react-native", why: "the phone's root is an entrance wrapper around the alert, which is its own root part" }],
  // No selector: the root, though a dialog is drawn inside it.
  ["popover", { why: "the root holds the trigger and the panel, which mounts only while open: the pass-through names the popover, not the panel" }],
  ["update-banner", { why: "the confirm it raises is a Dialog of its own: the pass-through names the banner" }],
  ["command", { why: "the root is the Command (field and list); a CommandDialog drawn inside it is named by its own aria-label, and the pass-through names the Command" }],
]);
/** Patterns whose root wraps their body (a ready-made chart's Card frame): a passed className must reach that outermost element. */
const ROOT_CLASS_PATTERNS = new Set(["bar-chart", "breakdown", "combo-chart", "donut-chart", "gauge-chart", "goal-rings", "kpi-card", "line-chart", "metric-tabs", "period-compare", "radar-chart", "stat-tile", "pagination"]);
/** `"<id>/<kit>: <what>"` the check would report, kept on purpose, with the reason. Unlike `passThroughTodo`, these are not meant to go. */
const PASS_THROUGH_EXCEPT: Record<string, string> = {
  "message/react-native: aria-label lands on a <div>, not the root":
    "the phone's row is not an accessibility stop (its words, reactions and thread are), so the product's label names the words, the stop that reads the message; `nativeID` and `ref` stay on the row",
};
function checkPassThrough() {
  const at = "pass-through";
  setReducedMotion(true);
  const todo = readGeneric().passThroughTodo ?? [];
  // `"<id>/<kit>: <what>"` → the drawings it failed in.
  const failed = new Map<string, Set<string>>();
  const targets: { kit: "react" | "react-native"; platform: Platform; os: OS }[] = [
    { kit: "react", platform: "web", os: "browser" },
    { kit: "react", platform: "desktop", os: "mac" },
    { kit: "react-native", platform: "mobile", os: "ios" },
    { kit: "react-native", platform: "mobile", os: "android" },
  ];
  const ID = "probe-id";
  const NAME = "Probe name";
  for (const doc of components) {
    const { id } = doc;
    for (const { kit, platform, os } of targets) {
      if (doc.platforms[platform].status === "not-applicable" || !kitComponent(id, platform)) continue;
      // A 2.0 compound component whose root draws no element (Select: Radix's `Select.Root`) has nothing to name: each part spreads its own
      // element's props, and the app names the part that is the control (`<SelectTrigger id aria-label>`), as the docs' scenes do.
      const rootPart = doc.parts?.root;
      if (kit === "react" && rootPart?.element === "Fragment" && (!rootPart.platforms || rootPart.platforms.includes(platform))) continue;
      const mobile = platform === "mobile";
      const probe = mobile ? { nativeID: ID, accessibilityLabel: NAME } : { id: ID, "aria-label": NAME };
      const defaults = defaultsFor(usedIds(doc), platform);
      for (const c of propSets(doc, platform)) {
        if (c.os && c.os !== os) continue;
        const drawn = drawQuiet(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, state: c.state, children: createElement(Thing, { id, platform, props: { ...c.props, ...probe } }) })));
        if (drawn.html === null || waitingFor(drawn.html)) continue;
        const { document } = parseHTML(`<!doctype html><html><body>${drawn.html}</body></html>`);
        // The stage: AntFabricRoot's element on the web, the View the phone's Stage wraps the component in.
        const stage = mobile ? document.body.firstElementChild : document.querySelector("[data-af-platform]");
        const root = [...(stage?.children ?? [])].find((e) => !/^(?:STYLE|SCRIPT)$/.test(e.tagName) && !e.hasAttribute("hidden"));
        if (!root) continue;
        const listed = PASS_THROUGH_TARGET[id]?.kit && PASS_THROUGH_TARGET[id]!.kit !== kit ? undefined : PASS_THROUGH_TARGET[id];
        const found = !listed ? null : !listed.select ? root : (root.querySelector(listed.select) ?? (root.matches(listed.select) ? root : null));
        const dialog = document.querySelector('[role="dialog"], [role="alertdialog"]');
        const [where, target] = found ? [found === root ? "root" : "target", found] : dialog ? ["dialog", dialog] : ["root", root];
        const fail = (why: string) => {
          const entry = `${id}/${kit}: ${why}`;
          (failed.get(entry) ?? failed.set(entry, new Set()).get(entry)!).add(`${platform}/${os} ${c.name}`);
        };
        if (listed?.select && !found) fail(`no ${listed.select} is drawn`);
        const withId = document.querySelectorAll(`[id="${ID}"]`);
        if (withId.length > 1) fail(`id is drawn ${withId.length} times`);
        if (target.getAttribute("id") !== ID) fail(withId.length ? `id lands on a <${withId[0]!.tagName.toLowerCase()}>, not the ${where}` : `id is dropped`);
        const named = target.getAttribute("aria-label");
        if (named !== NAME) {
          const elsewhere = document.querySelector(`[aria-label="${NAME}"]`);
          fail(elsewhere ? `aria-label lands on a <${elsewhere.tagName.toLowerCase()}>, not the ${where}` : named ? `the kit's aria-label wins on the ${where}` : `aria-label is dropped`);
        }
        // A pattern whose root is a frame around its body (a ready-made chart's Card) takes the product's className on that frame, where a grid span or a width acts.
        if (kit === "react" && ROOT_CLASS_PATTERNS.has(id)) {
          const classed = drawQuiet(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, state: c.state, children: createElement(Thing, { id, platform, props: { ...c.props, className: "af-probe-root" } }) })));
          const first = classed.html && parseHTML(`<!doctype html><html><body>${classed.html}</body></html>`).document.querySelector("[data-af-platform]");
          const outer = first ? [...first.children].find((e) => !/^(?:STYLE|SCRIPT)$/.test(e.tagName)) : null;
          if (outer && !outer.classList.contains("af-probe-root")) fail("className does not land on the root");
        }
      }
    }
  }
  setReducedMotion(false);
  for (const e of Object.keys(PASS_THROUGH_EXCEPT)) if (!failed.delete(e)) err(at, `PASS_THROUGH_EXCEPT lists "${e}", which no longer happens: take it off`);
  const now = [...failed.keys()].sort();
  if (todo.some((e, i) => i > 0 && todo[i - 1]! >= e)) err(GENERIC_AT, "passThroughTodo is not sorted");
  const seen = (e: string) => [...failed.get(e)!].slice(0, 3).join("; ");
  for (const e of now) if (!todo.includes(e)) err(at, `${e} (${seen(e)}). A passed \`id\` and \`aria-label\` name the control, the dialog or the root (AUTHORING.md "Pass-through"): fix it, or list "${e}" in passThroughTodo in reports/generic.json`);
  for (const e of todo) if (!now.includes(e)) err(GENERIC_AT, `passThroughTodo lists "${e}", which now passes: take it off`);
}

// The documented default of a prop is the kit's: a component drawn with every documented default, then again with one prop left out, draws the same markup. A
// difference means the docs say a default the component does not have (the catalogue's controls and flows are drawn from the docs), or the kit has a default the docs do
// not. `required` props and events are not compared (a required `label`'s documented default is the catalogue's sample). Mismatches are listed in `defaultsTodo`
// (`<id>.<prop>`), and the list only shrinks.
function checkDefaults() {
  const todo = readGeneric().defaultsTodo ?? [];
  if (todo.some((k, i) => i > 0 && todo[i - 1]! >= k)) err(GENERIC_AT, "defaultsTodo is not sorted, one `<id>.<prop>` each");
  const found = new Map<string, string>();
  for (const doc of components) {
    for (const [platform, os] of [["web", "browser"], ["mobile", "ios"]] as const) {
      if (doc.platforms[platform].status === "not-applicable" || !kitComponent(doc.id, platform)) continue;
      const applies = (d: { platforms?: Platform[] }) => !d.platforms || d.platforms.some((p) => (p === "mobile") === (platform === "mobile") && doc.platforms[p].status !== "not-applicable");
      const all = Object.fromEntries(Object.entries(ownProps(doc)).filter(([, d]) => d.type !== "event" && d.default !== undefined && !d.required && applies(d)).map(([k, d]) => [k, d.default]));
      if (!Object.keys(all).length) continue;
      const drawWith = (given: Record<string, unknown>) => {
        const drawn = drawQuiet(createElement(DefaultsProvider, { value: { [doc.id]: given } }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, children: createElement(Thing, { id: doc.id, platform }) })));
        return drawn.html === null || waitingFor(drawn.html) ? null : { html: canonical(drawn.html), ok: drawn.ok };
      };
      const base = drawWith(all);
      if (!base) continue;
      for (const k of Object.keys(all)) {
        const rest = { ...all };
        delete rest[k];
        const without = drawWith(rest);
        if (!without || found.has(`${doc.id}.${k}`)) continue;
        if (without.html !== base.html || without.ok !== base.ok) found.set(`${doc.id}.${k}`, `${doc.id}.${k}: with ${JSON.stringify(all[k])} (the docs' default) the ${platform === "mobile" ? "phone" : "web"} kit draws differently than with the prop left out${without.ok ? "" : " (it throws or warns without it)"}: the kit's default is not what the docs say`);
      }
    }
  }
  for (const [key, why] of found) {
    if (todo.includes(key)) warn(`defaults ${key}`, `(defaultsTodo) ${why}`);
    else err(`defaults ${key}`, `${why}. Fix the docs' \`default\` or the kit's, or list "${key}" in defaultsTodo in reports/generic.json`);
  }
  for (const key of todo) {
    const [id, prop] = key.split(".") as [string, string];
    if (!registry[id]?.props[prop]) err(GENERIC_AT, `defaultsTodo: "${key}" is not a prop of a component`);
    else if (!found.has(key)) err(GENERIC_AT, `defaultsTodo lists "${key}", whose documented default now equals the kit's: remove it`);
  }
}

const LEVEL_RANK: Record<ComponentDocs["level"], number> = { atom: 0, molecule: 1, organism: 2 };
// Heavy or third-party code is reachable only from the subpaths built for it, so an app that never imports one gets today's bundle.
const ONLY_UNDER: { pkg: RegExp; under: string | string[]; why: string }[] = [
  { pkg: /^recharts(?:\/|$)/, under: ["packages/react/src/data/", "packages/react/src/components/data/"], why: "charts reach the React kit only through its data subpath" },
  { pkg: /^(?:react-native-gifted-charts|gifted-charts-core)(?:\/|$)/, under: ["packages/react-native/src/data/", "packages/react-native/src/components/data/"], why: "charts reach the phone kit only through its data subpath" },
  { pkg: /^@tanstack\/table-core(?:\/|$)/, under: "packages/core/src/table/", why: "the table engine is core's table subpath" },
  // Named imports of the icons the kit draws, in one file, so a bundler keeps those and drops the rest of lucide (`checkIconRegistry`).
  { pkg: /^lucide-react(?:\/|$)/, under: "packages/react/src/lib/icons.ts", why: "the kit's icons are its registry's, imported one by one" },
  { pkg: /^lucide-react-native(?:\/|$)/, under: "packages/react-native/src/lib/icons.ts", why: "the kit's icons are its registry's, imported one by one" },
  { pkg: /^(?:radix-ui|@radix-ui\/)/, under: "packages/react/src/primitives/", why: "the web kit's primitives are the one seam over Radix" },
  { pkg: /^cmdk$/, under: "packages/react/src/primitives/", why: "the web kit's command palette is the one seam over cmdk" },
  { pkg: /^@rn-primitives\//, under: "packages/react-native/src/primitives/", why: "the phone's primitives are vendored there, never a dependency" },
  { pkg: /^cmdk$/, under: "packages/react/src/primitives/", why: "the web kit's command list is the one seam over cmdk" },
  { pkg: /^react-day-picker$/, under: "packages/react/src/primitives/", why: "the web kit's calendar grid is the one seam over react-day-picker" },
  { pkg: /^react-resizable-panels$/, under: "packages/react/src/primitives/", why: "the web kit's resizable panels are the one seam over react-resizable-panels" },
  { pkg: /^embla-carousel(-react)?$/, under: "packages/react/src/primitives/", why: "the web kit's carousel is the one seam over embla-carousel-react" },
  { pkg: /^input-otp$/, under: "packages/react/src/primitives/", why: "the web kit's one-time-code input is the one seam over input-otp" },
];

/** Every module a file names: `from "x"`, `import "x"`, `import("x")`, `require("x")`, with comments blanked first. */
const specifiersOf = (src: string) => [...stripComments(src).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g)].map((m) => ({ spec: m[1]!, line: src.slice(0, m.index).split("\n").length }));

const sourcesUnder = (dir: string): string[] =>
  !existsSync(dir) ? [] : readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? sourcesUnder(join(dir, f)) : /\.tsx?$/.test(f) ? [join(dir, f)] : []));

/** The source file a relative import names (`./x` → `x.ts`, `x.tsx` or `x/index.ts`), or null when there is none. */
function resolveSource(from: string, spec: string): string | null {
  const base = join(dirname(from), spec);
  for (const f of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]) if (existsSync(f) && statSync(f).isFile()) return f;
  return null;
}

/**
 * What a kit's `./shell` or `./chat` entry (`packages/<kit>/src/<sub>/index.ts`) reaches: the files it re-exports, a folder's every file when
 * it re-exports a category's `index.ts` (`../components/shell`), so the set grows as components move there and is empty while the entry is.
 */
function subpathFiles(root: string, kit: "react" | "react-native", sub: "shell" | "chat"): Set<string> {
  const entry = join(root, "packages", kit, "src", sub, "index.ts");
  const out = new Set<string>();
  if (!existsSync(entry)) return out;
  for (const { spec } of specifiersOf(readFileSync(entry, "utf8"))) {
    if (!spec.startsWith(".")) continue;
    const file = resolveSource(entry, spec);
    if (!file) continue;
    if (/\/index\.tsx?$/.test(file) && !/\/index\.tsx?$/.test(spec)) for (const f of sourcesUnder(dirname(file))) out.add(f);
    else out.add(file);
  }
  return out;
}

function checkImports() {
  const root = repoRoot();
  const relative = (file: string) => file.slice(root.length + 1);
  const SUBS = ["shell", "chat"] as const;
  const subpath = Object.fromEntries(SUBS.map((sub) => [sub, { react: subpathFiles(root, "react", sub), "react-native": subpathFiles(root, "react-native", sub) }])) as Record<(typeof SUBS)[number], Record<"react" | "react-native", Set<string>>>;
  const WHAT = { shell: "app frame", chat: "conversation idiom" } as const;
  for (const pkg of ["core", "react", "react-native", "docs"]) {
    for (const file of sourcesUnder(join(root, "packages", pkg, "src"))) {
      const at = relative(file);
      const inChart = at.startsWith("packages/core/src/chart/");
      const kit = /^packages\/(react|react-native)\/src\/templates\//.exec(at)?.[1];
      // The app frame (`./shell`) and the conversation idiom (`./chat`) are each reachable only through their own subpath: no file outside
      // it imports its entry or a file it re-exports, so the root (and `./data`, and the other subpath, and a template) can never pull it
      // in. A shell or chat component may import the root's components; the other way round fails.
      const ownKit = pkg === "react" || pkg === "react-native" ? pkg : null;
      for (const { spec, line } of specifiersOf(readFileSync(file, "utf8"))) {
        const where = `${at}:${line}`;
        // A template is a consumer: it may import ./shell and ./chat as an app does (the template rule below allows only public entries).
        if (ownKit && !kit) {
          for (const sub of SUBS) {
            if (at.startsWith(`packages/${ownKit}/src/${sub}/`) || subpath[sub][ownKit].has(file)) continue;
            if (new RegExp(`^@antfabric/ui-(?:react|react-native)/${sub}$`).test(spec)) err(where, `imports "${spec}": a kit file outside src/${sub}/ never imports the ${sub} entry`);
            const target = spec.startsWith(".") ? resolveSource(file, spec) : null;
            if (target && relative(target).startsWith(`packages/${ownKit}/src/${sub}/`)) err(where, `imports "${spec}": only packages/${ownKit}/src/${sub}/ and what it re-exports may import the ${sub} entry, so the root never reaches ./${sub}`);
            else if (target && subpath[sub][ownKit].has(target)) err(where, `imports "${spec}" (${relative(target)}), which ships from @antfabric/ui-${ownKit}/${sub} (the ${WHAT[sub]}): only the ${sub} entry and the files it re-exports import it, so the root never reaches ./${sub} (take its line out of this file)`);
          }
        }
        for (const rule of ONLY_UNDER) {
          const under = [rule.under].flat();
          if (rule.pkg.test(spec) && !under.some((u) => at.startsWith(u))) err(where, `imports "${spec}", allowed only under ${under.join(" and ")} (${rule.why})`);
        }
        if (spec.startsWith(".") && !at.startsWith("packages/react-native/src/")) {
          const target = resolveSource(file, spec);
          if (target && relative(target).startsWith("packages/react-native/src/primitives/")) err(where, `imports "${spec}": the vendored phone primitives are imported only by files under packages/react-native/src/`);
        }
        const bare = !spec.startsWith(".") && !spec.startsWith("/");
        if (inChart && bare && !/^(?:react|react-native|@antfabric\/ui-[a-z-]+)(?:\/|$)/.test(spec)) err(where, `imports "${spec}": core's chart/ engine imports nothing third-party`);
        if (!kit) continue;
        // A template draws with its kit's public entries (the root, `data`, `shell`, `chat`) and core's, never a component file, a recipe or lib/.
        if (bare) {
          const own = new RegExp(`^@antfabric/ui-(?:${kit}|core)(?:/[a-z.-]+)?$`);
          if (!/^(?:react|react-native)$/.test(spec) && !own.test(spec)) err(where, `imports "${spec}": a template imports only react${kit === "react-native" ? ", react-native" : ""}, @antfabric/ui-${kit} (its root, data, shell and chat) and @antfabric/ui-core`);
        } else {
          const target = relative(join(dirname(file), spec)).replace(/\.tsx?$/, "").replace(/\/index$/, "");
          const prefix = `packages/${kit}/src`;
          if (target !== prefix && target !== `${prefix}/data` && target !== `${prefix}/shell` && target !== `${prefix}/chat` && !target.startsWith(`${prefix}/templates`)) err(where, `imports "${spec}": a template imports only its kit's public entries (${prefix}/index, ${prefix}/data, ${prefix}/shell and ${prefix}/chat), never a component file, a recipe or lib/`);
        }
      }
    }
  }
}
const an = (level: string) => `${/^[aeiou]/.test(level) ? "an" : "a"} ${level}`;

/* ---------- icons ---------- */

/** Source written here for the icon-name reader: each way a name reaches an icon, and a string that is not one. */
const ICON_PROBE = `const MAP = { danger: "circle-alert", info: "info" };
const LIST = [["bold", "bold-icon", label], "rule"] as const;
function Row({ tone, glyph = "pin" }) {
  const meta = (named: string) => <Icon name={named} />;
  return (
    <div title="not-an-icon">
      {meta("pencil")}
      <Icon name={glyph} />
      <Icon name={tone === "danger" ? "triangle-alert" : MAP[tone]} />
      {LIST.map((t) => (t === "rule" ? null : <Fab icon={t[1]} label={t[0]} />))}
      <Button iconLeading={\`chevron-\${tone}\`} />
    </div>
  );
}`;
const ICON_PROBE_NAMES = ["circle-alert", "info", "bold-icon", "pin", "pencil", "triangle-alert", "dynamic:`chevron-${tone}`"];

/**
 * A kit ships only the lucide icons it draws (`src/lib/icons.ts`), so every name its source spells for an icon (`readIconNames`: `<Icon name>`,
 * an icon prop, a default, a ternary, a map, a list read in a `.map`, a local helper's argument) must be registered there, and everything
 * registered must be drawn. A name an app passes is the app's to register; a name built at run time cannot be held to the registry, so it fails.
 */
function checkIconRegistry() {
  const probe = readIconNames("probe.tsx", ICON_PROBE).map((u) => (u.dynamic ? `dynamic:${u.name}` : u.name));
  if (probe.length !== ICON_PROBE_NAMES.length || ICON_PROBE_NAMES.some((n) => !probe.includes(n))) err("scripts/icons-ast.ts", `readIconNames read [${probe.join(", ")}] from the probe, not [${ICON_PROBE_NAMES.join(", ")}]`);
  const root = repoRoot();
  for (const kit of ["react", "react-native"] as const) {
    const at = `packages/${kit}/src/lib/icons.ts`;
    const registry = readIconRegistry(readFileSync(join(root, at), "utf8"));
    const drawn = new Set<string>();
    for (const file of sourcesUnder(join(root, "packages", kit, "src"))) {
      const rel = file.slice(root.length + 1);
      if (rel === at) continue;
      for (const u of readIconNames(file, readFileSync(file, "utf8"))) {
        const where = `${rel}:${u.line}`;
        if (u.dynamic) err(where, `builds an icon name (${u.name}): spell each name out, so it can be held to the registry in ${at}`);
        else if (!registry.has(pascal(u.name))) err(where, `draws the icon "${u.name}", which ${at} does not register: import ${pascal(u.name)} there and add it to the registry, or an app gets an empty box`);
        else drawn.add(pascal(u.name));
      }
    }
    for (const n of registry) if (!drawn.has(n)) err(at, `registers ${n}, which no file of the kit draws: take it out (the registry holds the kit's own icons; an app registers the rest)`);
  }
}

/* ---------- strings ---------- */

/** The kit a strings file belongs to, as `OnlyOn` names it. */
const KIT_OF = { react: "web", "react-native": "mobile" } as const;

/**
 * What is wrong with one kit file's use of its component's strings, as messages: a call whose result is dropped or whose key cannot be told,
 * a key the dictionary does not have, variables that are not the template's placeholders (and `count` for a plural), a key no call reads in a kit that
 * draws the component (unless it is declared platform-only for the other kit), a platform-only key the wrong kit reads, and a `s` handed to a function.
 * Pure over what `readStrings` found, so it is tested on source written here.
 */
function stringsFindings(id: string, kit: "react" | "react-native", rel: string, found: FileStrings, dictionary: Record<string, Record<string, StringTemplate>>, onlyOn: PlatformOnly): string[] {
  const out: string[] = [];
  const problem = (text: string) => out.push(text);
  const group = dictionary[id] ?? {};
  const keys = Object.keys(group);
  const where = (line: number) => `${rel}:${line}`;
  const read = new Set<string>();
  const common = dictionary.common ?? {};
  const own = (key: string) => key in group;
  for (const l of [...new Map(found.loose.map((l) => [`${l.name}:${l.line}`, l])).values()]) problem(`${kit}: ${where(l.line)}: \`${l.name}\` is passed on instead of called (the check cannot see which keys that reads): call it where the text is drawn`);
  for (const r of found.reads) {
    if (r.binding.id !== id) continue;
    const call = `${r.binding.name}${r.parts ? ".parts" : ""}(${r.text})`;
    if (r.discarded) {
      problem(`${kit}: ${where(r.line)}: ${call} is called and its result thrown away: a call only to satisfy this check reads nothing. Declare the key in the category file's \`<category>Only\` for the kit that does read it`);
      continue;
    }
    if (r.keys === null) {
      problem(`${kit}: ${where(r.line)}: ${call}: cannot tell which key this reads: give it a literal key, or a \`const\` of literal keys`);
      continue;
    }
    const names = new Set(r.keys);
    for (const pattern of r.patterns) {
      const hit = [...keys, ...Object.keys(common)].filter((k) => pattern.test(k));
      if (!hit.length) problem(`${kit}: ${where(r.line)}: ${call} names no key of "${id}" or \`common\``);
      for (const k of hit) names.add(k);
    }
    // The variables must be the template's placeholders (and `count` for a plural).
    let wantedAny: Set<string> | undefined;
    for (const key of names) {
      const template = own(key) ? group[key] : common[key];
      if (template === undefined) {
        problem(`${kit}: ${where(r.line)}: ${call}: "${key}" is not a key of "${id}" or of \`common\``);
        continue;
      }
      if (own(key)) read.add(key);
      if (r.vars === null || r.patterns.length) continue;
      const { names: wanted } = placeholdersOf(template as string | Record<string, string>);
      const missing = [...wanted].filter((v) => !r.vars!.includes(v));
      if (missing.length) problem(`${kit}: ${where(r.line)}: ${call}: "${key}" is ${JSON.stringify(template)} and no \`${missing.join("`, `")}\` is passed`);
      wantedAny = new Set([...(wantedAny ?? []), ...wanted]);
    }
    if (r.vars !== null && wantedAny) {
      const unused = r.vars.filter((v) => !wantedAny!.has(v));
      if (unused.length) problem(`${kit}: ${where(r.line)}: ${call} passes \`${unused.join("`, `")}\`, which no placeholder of ${[...names].map((k) => `"${k}"`).join(" or ")} uses`);
    }
  }
  // Every key is read by every kit that draws the component, unless it is declared platform-only (then by that kit, and not by the other).
  for (const key of keys) {
    const only = onlyOn[id]?.[key]?.[0];
    if (only && only !== KIT_OF[kit]) {
      if (read.has(key)) problem(`${kit}: "${key}" is declared platform-only for "${only}" but the ${rel} reads it: take the declaration off, or the read out`);
    } else if (!read.has(key) && !found.loose.length) problem(`${kit}: defaultStrings["${id}"].${key} is never read in ${rel}: draw it with s("${key}"), or declare it platform-only for the kit that reads it${only ? "" : ", or take the key out"}`);
  }
  return out;
}


// Built-in text lives in packages/core/src/strings, keyed by docs id. A key nobody reads is dead text a product would translate for nothing; a component that reads
// strings without taking the `strings` prop cannot be overridden per instance; an id with no component is a typo.
function checkStrings() {
  // The formatter and the resolution order, on a table.
  const plural = { one: "{count} reply", other: "{count} replies" };
  const said = (what: string, got: unknown, want: unknown) => JSON.stringify(got) !== JSON.stringify(want) && err(`strings ${what}`, `expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  said("placeholders", formatString("{current}/{max}", { current: 3, max: 80 }), "3/80");
  said("a missing variable stays", formatString("Hi {name}"), "Hi {name}");
  said("escaped braces", formatString("{{a}} {b}", { b: 1 }), "{a} 1");
  said("plural one", formatString(plural, { count: 1 }), "1 reply");
  said("plural other", formatString(plural, { count: 2 }), "2 replies");
  said("plural without a count", formatString(plural), "{count} replies");
  said("plural in Polish", [1, 2, 5, 22].map((count) => formatString({ one: "1", few: "few", many: "many", other: "other" }, { count }, "pl")), ["1", "few", "many", "few"]);
  said("plural in a bad locale", formatString(plural, { count: 1 }, "not a locale"), "1 reply");
  said("an inherited key is not a variable", [formatString("{constructor}/{toString}/{__proto__}/{hasOwnProperty}"), formatParts("{constructor}", {}), formatString("{constructor}", { constructor: "own" } as never)], ["{constructor}/{toString}/{__proto__}/{hasOwnProperty}", ["{constructor}"], "own"]);
  said("plural with a numeric string count", [formatString(plural, { count: "1" }), formatString(plural, { count: "2" }), formatString(plural, { count: " 1 " }), formatString({ one: "{count} reply", few: "few {count}", other: "{count} replies" }, { count: "3" }, "pl"), formatString({ one: "a", few: "few", other: "other" }, { count: "2" }, "pl")], ["1 reply", "2 replies", " 1  reply", "few 3", "few"]);
  said("plural with a count that is no number", [formatString(plural, { count: "" }), formatString(plural, { count: "many" })], [" replies", "many replies"]);
  const zero = { zero: "No replies", one: "{count} reply", other: "{count} replies" };
  said("plural zero", [formatString(zero, { count: 0 }), formatString(zero, { count: "0" }), formatString(zero, { count: 1 }), formatString(zero, { count: 2 }), formatString(zero, { count: 0 }, "ar"), formatString(plural, { count: 0 })], ["No replies", "No replies", "1 reply", "2 replies", "No replies", "0 replies"]);
  said("plural zero in parts", formatParts(zero, { count: 0 }), ["No replies"]);
  said("parts", formatParts("{current}/{max}", { current: 3, max: 80 }), ["3", "/", "80"]);
  said("parts escaped", formatParts("a {{b}} {c} d", { c: "x" }), ["a {b} ", "x", " d"]);
  said("parts join to the string", formatParts("{n} of {m}", { n: 1, m: 2 }).join(""), formatString("{n} of {m}", { n: 1, m: 2 }));
  const over = mergeStrings({ "field": { required: "A", limitReached: "B" } }, { "field": { required: "C" } });
  said("nested providers merge key by key", over, { "field": { required: "C", limitReached: "B" } });
  said("instance over tree over default", [stringsFor("field", over, { required: "I" })("required"), stringsFor("field", over, undefined)("required"), stringsFor("field", over, undefined)("limitReached"), stringsFor("field", undefined, undefined)("limitReached")], ["I", "C", "B", "Character limit reached"]);
  said("content key ignores order", stringsKey({ b: 1, a: { d: 1, c: 2 } }), stringsKey({ a: { c: 2, d: 1 }, b: 1 }));
  const dictionary = defaultStrings as unknown as Record<string, Record<string, StringTemplate>>;
  for (const id of Object.keys(dictionary)) if (id !== "common" && !registry[id]) err(`strings ${id}`, "is in defaultStrings but no component has this docs id: strings are keyed by docs id");
  // The syntax-tree reader and its rules, on source written here: each case is a file, and the problems it must have, in order, by what they quote.
  {
    const dict = { x: { greet: "Hi {name}", one: "1 {n}", two: "2", hidden: "h", dropped: "d", tabA: "A", tabB: "B", count: { one: "{count} a", other: "{count} b" }, alpha: "a", beta: "b", unused: "u", only: "o" }, common: { close: "Close" } } as unknown as Record<string, Record<string, StringTemplate>>;
    const fixtures: { name: string; kit?: "react" | "react-native"; only?: PlatformOnly; src: string; wants: string[] }[] = [
      {
        name: "every kind of call",
        src: `function A({ strings }) {
          const str = useStrings("x", strings);
          const keyed = { a: "alpha", b: "beta" } as const;
          void str("hidden");
          str("dropped");
          for (let str = 0; str < 1; str++) str();
          return [str("greet", { name }), str.parts(cond ? "one" : "two", { n }), str(\`tab\${k}\`), str("count", { count: 1 }), str(keyed[k]), str("close"), str("unused")];
        }`,
        wants: ['str("hidden") is called and its result thrown away', 'str("dropped") is called and its result thrown away', 'defaultStrings["x"].only is never read'],
      },
      {
        name: "variables and unknown keys",
        src: `function A({ strings }) {
          const s = useStrings("x", strings);
          return [s("greet"), s("greet", { name, extra: 1 }), s("count", { n: 1 }), s("nope"), s("tab" + k), s("one", { ...vars }), s(\`zzz\${k}\`)];
        }`,
        wants: ['s("greet"): "greet" is "Hi {name}" and no `name` is passed', 'passes `extra`', '"count" is {"one":"{count} a","other":"{count} b"} and no `count` is passed', '"nope" is not a key', 'cannot tell which key this reads', 'names no key'],
      },
      {
        name: "a platform-only key is read by that kit and not the other",
        kit: "react",
        only: { x: { only: ["mobile"] } },
        src: `function A({ strings }) { const s = useStrings("x", strings); return [s("only"), s("greet", { name }), s("one", { n }), s("two"), s("tabA"), s("tabB"), s("count", { count }), s("alpha"), s("beta"), s("hidden"), s("dropped"), s("unused")]; }`,
        wants: ['"only" is declared platform-only for "mobile" but the x.tsx reads it'],
      },
      {
        name: "a platform-only key may be unread, and a clean file has no problem",
        kit: "react-native",
        only: { x: { hidden: ["web"], dropped: ["web"] } },
        src: `function A({ strings }) { const s = useStrings("x", strings); const k = cond ? "alpha" : "beta"; return [s("only"), s("greet", { name }), s("one", { n }), s("two"), s("tabA"), s("tabB"), s("count", { count }), s(k), s("unused"), s("close")]; }`,
        wants: [],
      },
      {
        name: "a binding passed on, and a second component in the file",
        src: `function A({ strings }) { const s = useStrings("x", strings); return fmt(s); }
          function B({ strings }) { const str = useStrings("x", strings); return str("greet", { name }); }`,
        wants: ['`s` is passed on instead of called'],
      },
    ];
    for (const f of fixtures) {
      const found = stringsFindings("x", f.kit ?? "react", "x.tsx", readStrings("x.tsx", f.src), dict, f.only ?? {});
      const missing = f.wants.filter((w) => !found.some((m) => m.includes(w)));
      const extra = f.wants.length === 0 ? found : [];
      if (missing.length) err(`strings reader "${f.name}"`, `expected a problem mentioning ${missing.map((m) => JSON.stringify(m)).join(", ")}; got ${JSON.stringify(found)}`);
      if (extra.length) err(`strings reader "${f.name}"`, `expected no problem, got ${JSON.stringify(extra)}`);
    }
  }
  // Platform-only keys: declared next to the keys, typed by `OnlyOn`, collected by strings/index.ts.
  for (const [id, keys] of Object.entries(platformOnly)) {
    if (!dictionary[id] || id === "common") err(`strings ${id}`, "a platform-only declaration names a component that has no strings");
    for (const [key, kits] of Object.entries(keys)) {
      if (!(key in (dictionary[id] ?? {}))) err(`strings ${id}.${key}`, "a platform-only declaration names a key the component does not have");
      if (kits.length !== 1 || !["web", "mobile"].includes(kits[0])) err(`strings ${id}.${key}`, `a platform-only key names exactly one kit ("web" or "mobile"), not ${JSON.stringify(kits)}`);
    }
  }
  // Per component: what each kit file does with its text. A component that breaks a rule below is in `stringsTodo` (reports/generic.json) with
  // the reasons printed; one that does not must not be.
  const todo = readGeneric().stringsTodo ?? [];
  if (todo.some((id, i) => i > 0 && todo[i - 1]! >= id)) err(GENERIC_AT, "stringsTodo is not sorted, one id each");
  const problems = new Map<string, string[]>();
  const problem = (id: string, text: string) => problems.set(id, [...(problems.get(id) ?? []), text]);
  for (const kit of ["react", "react-native"] as const) {
    for (const doc of components) {
      const file = sourceFile(kit, doc.id);
      if (!file) continue;
      const at = `strings ${doc.id} (${kit})`;
      const rel = file.slice(repoRoot().length + 1);
      const where = (line: number) => `${rel}:${line}`;
      const raw = readFileSync(file, "utf8");
      const found = readStrings(file, raw);
      const group = dictionary[doc.id] ?? {};
      const keys = Object.keys(group);
      for (const u of found.unreadable) err(at, `${where(u.line)}: \`${u.text}\` must be \`const s = useStrings("<id>", strings)\`: the check reads the keys from that form`);
      if (!found.bindings.length) {
        // A kit with no use for any word (every key is declared platform-only for the other kit: Card's long-press label on the web) need not bind them.
        const wanted = keys.filter((k) => { const only = platformOnly[doc.id]?.[k]?.[0]; return !only || only === KIT_OF[kit]; });
        if (wanted.length) err(at, `defaultStrings["${doc.id}"] has ${wanted.length} keys but the ${kit} file never calls \`const s = useStrings("${doc.id}", strings)\``);
        continue;
      }
      for (const b of found.bindings) {
        if (b.id !== doc.id) err(at, `${where(b.line)}: useStrings("${b.id}") in the file of "${doc.id}": a component reads only its own strings (the shared ones come through \`common\`)`);
        // A component whose only words are shared ones (`dismiss`, `close`, `cancel`: `common`) has an empty group and reads them through its own `s`.
        else if (!keys.length && !found.reads.some((r) => r.binding.id === b.id && !r.discarded)) err(at, `${where(b.line)}: useStrings("${b.id}") but defaultStrings["${b.id}"] is empty or missing and the file reads no word (add it to packages/core/src/strings/${doc.category}.ts)`);
        if (b.instance?.trim() !== "strings") err(at, `${where(b.line)}: useStrings("${b.id}", ${b.instance?.trim() ?? ""}) must pass the \`strings\` prop as its second argument`);
      }
      const members = propsOf(raw, pascal(doc.id));
      if (members && !members.includes("strings")) err(at, `reads useStrings but ${pascal(doc.id)}Props has no \`strings?: Partial<KitStrings["${doc.id}"]>\``);
      for (const text of stringsFindings(doc.id, kit, rel, found, dictionary, platformOnly)) problem(doc.id, text);
    }
  }
  const ids = new Set(components.map((d) => d.id));
  for (const id of todo) if (!ids.has(id)) err(GENERIC_AT, `stringsTodo: "${id}" is not a component`);
  for (const [id, list] of problems) {
    if (todo.includes(id)) for (const text of list) warn(`strings ${id}`, `(stringsTodo) ${text}`);
    else {
      for (const text of list) err(`strings ${id}`, text);
      err(`strings ${id}`, `breaks the rules above: fix them, or (for a sweep that has not reached it) list "${id}" in stringsTodo in reports/generic.json`);
    }
  }
  for (const id of todo) if (ids.has(id) && !problems.has(id)) err(GENERIC_AT, `stringsTodo lists "${id}", which now reads its strings as the rules say: remove it`);
}

/* ---------- renders ---------- */

const osVariants = (platform: Platform): { os: OS; osVersion?: number }[] =>
  PLATFORM_OS[platform].flatMap((os) => {
    const v = OS_VERSIONS[os];
    return v ? [{ os, osVersion: v.glass }, { os, osVersion: v.before }] : [{ os }];
  });

/** The phone classes with no rule already reported, by `<id> <platform> <class>`. */
const unruledSeen = new Set<string>();
/** Draws one tree on the server and returns its HTML, failing on any warning React or React Native Web prints. */
function draw(at: string, node: ReactNode): string | null {
  const logged: string[] = [];
  const keep = { error: console.error, warn: console.warn };
  console.error = (...a: unknown[]) => logged.push(a.map(String).join(" "));
  console.warn = (...a: unknown[]) => logged.push(a.map(String).join(" "));
  let html: string | null = null;
  let thrown: Error | null = null;
  takeUnruled();
  try {
    renders++;
    html = renderToString(node);
  } catch (e) {
    thrown = e as Error;
  } finally {
    console.error = keep.error;
    console.warn = keep.warn;
  }
  // Reported only now: while rendering, console.error is the capture.
  if (thrown) err(at, thrown.message.split("\n")[0]!);
  // An icon name neither lucide package can draw leaves an empty box; name it.
  for (const m of new Set((html ?? "").match(/data-af-missing-icon="[^"]+"|data-testid="missing-icon:[^"]+"/g) ?? [])) err(at, `no icon ${m.replace(/^.*?="(missing-icon:)?/, "").replace(/"$/, "")}`);
  for (const l of new Set(logged)) err(at, l.split("\n")[0]!.slice(0, 220));
  // A class the phone was given that its Uniwind stylesheet has no rule for draws nothing there (the web compiles whatever a render holds):
  // named once per component, platform and class (scripts/uniwind/runner.ts, `takeUnruled`; `UNRULED_OK` holds the classes meant to be absent).
  const where = at.split(" ").slice(0, 2).join(" ").replace(/\/(ios|android).*$/, "");
  for (const c of takeUnruled()) {
    if (unruledSeen.has(`${where} ${c}`)) continue;
    unruledSeen.add(`${where} ${c}`);
    err(at, `class "${c}" reaches the phone with no rule in its Uniwind stylesheet, so it draws nothing there (compile it: a docs class goes in through \`docsClasses()\`, scripts/uniwind/docs-classes.ts)`);
  }
  return html;
}

const MISSING = /([A-Z][A-Za-z0-9]*) is not in @antfabric\/ui-(react-native|react) yet/g;

function waitingFor(html: string): boolean {
  let any = false;
  for (const m of html.matchAll(MISSING)) {
    any = true;
    const key = `${m[1]} (${m[2]})`;
    waiting.set(key, (waiting.get(key) ?? 0) + 1);
  }
  return any;
}

/**
 * Draws every example, variant, state, edge case and flow frame of one component on one platform, on every OS, in `theme`, and records
 * them under `<id>/<platform>` (`antfabric`, the empty theme, whose keys are held by parity) or `<id>/<platform>#<theme>`. The second theme's
 * pass only draws and records: the docs, the press targets and the warnings about the docs were all said by the first.
 */
function checkRenders(doc: ComponentDocs, platform: Platform, theme: Theme = antfabric, suffix = "") {
  const defaults = defaultsFor(usedIds(doc), platform);
  const cases = casesFor(doc, platform);
  const first = suffix === "";
  const shot = (at: string, os: { os: OS; osVersion?: number }, body: ReactNode, state?: InteractionState, ownLook = true) => {
    const html = draw(`${doc.id} ${platform}/${os.os}${os.osVersion ? `@${os.osVersion}` : ""} ${at}${first ? "" : ` (${theme.name})`}`, createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...os, scheme: "light", theme, state, children: body })));
    record(`${doc.id}/${platform}${suffix}`, html, platform, "light", { os: os.os, theme }, ownLook);
    return html;
  };
  const thing = (props?: Record<string, unknown>) => createElement(Thing, { id: doc.id, platform, props });
  for (const os of osVariants(platform)) {
    shot("rest", os, thing());
    cases.examples.forEach((e) => (!e.os || e.os === os.os) && shot(`example "${e.name}"`, e.os ? { os: e.os, osVersion: os.osVersion } : os, thing(e.props), e.state));
    for (const m of cases.matrix) for (const c of m.cases) shot(`${m.prop}=${c.name}`, os, thing(c.props));
    for (const s of cases.states) shot(`state ${s}`, os, thing(), s);
    for (const e of cases.edge) if (e.example && (!e.example.platforms || e.example.platforms.includes(platform))) shot(`edge "${e.title}"`, os, thing(e.example.props), e.example.state);
    for (const flow of doc.flows ?? []) {
      if (!flow.platforms.includes(platform)) continue;
      const shown = flow.steps.map((s, i) => ({ s, i })).filter(({ s }) => !s.platforms || s.platforms.includes(platform));
      (flow.replay ?? []).forEach((fr, n) => {
        if (fr.platforms && !fr.platforms.includes(platform)) return;
        const at = `flow "${flow.id}" frame ${n}`;
        if (first && !shown.some(({ i }) => i === fr.step)) warn(`${doc.id} ${platform}`, `${at}: its step is not shown on this platform`);
        // A frame drawn as a scene composes other components: their parts are theirs, so it is left out of this one's `~look`.
        const html = shot(at, os, fr.scene ? createElement(SceneNode, { scene: fr.scene, platform }) : thing(fr.props), undefined, !fr.scene);
        if (!first || html === null || fr.press === undefined || waitingFor(html)) return;
        const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);
        if (!pressTarget(document.body, fr.press)) err(`${doc.id} ${platform}/${os.os} ${at}`, `press ${JSON.stringify(fr.press)} lands on nothing (try \`pnpm frames ${doc.id} ${platform} ${os.os}\`)`);
      });
    }
  }
}

/**
 * The bare pass, `<id>/<platform>#bare`: the rest render of a component as a product gets it before it has said anything. Every other render is
 * drawn with the docs' `sample ?? default` for every prop and `ANTFABRIC_STRINGS` at the root, so the kit's own defaults, the English strings and
 * the empty lists were never hashed. Here only the `required` props are given (their `sample`, which a product must pass), the root has no `strings`,
 * and the theme is `neutral`. Drawn on every OS, the entrance at its first frame, as a component's other renders are.
 */
function checkBare(doc: ComponentDocs, platform: Platform) {
  const C = kitComponent(doc.id, platform);
  if (!C) return;
  const required = Object.fromEntries(
    Object.entries(ownProps(doc)).flatMap(([k, d]) => (d.required && d.type !== "event" && shownValue(d) !== undefined && (!d.platforms || d.platforms.includes(platform)) ? [[k, shownValue(d)] as const] : [])),
  );
  // Today is pinned here too (the other passes get it from Stage), so a calendar's bare render does not move with the clock.
  const body = createElement(Core.TodayProvider, { today: STAGE_TODAY, children: createElement(C, resolveProps(required, platform)) });
  for (const os of osVariants(platform)) {
    if (platform === "mobile") applyUniwindOS(os.os === "android" ? "android" : "ios");
    const stage =
      platform === "mobile"
        ? createElement(NativeKit.ThemeProvider, { scheme: "light", os: os.os === "android" ? "android" : "ios", osVersion: os.osVersion, theme: themes.neutral, children: createElement(View, { style: { alignSelf: "stretch" }, children: body }) })
        : createElement(ReactKit.AntFabricRoot, { platform, os: os.os, osVersion: os.osVersion, scheme: "light", theme: themes.neutral, css: "theme", style: { display: "flex", flexDirection: "column" }, children: body });
    const html = draw(`${doc.id} ${platform}/${os.os}${os.osVersion ? `@${os.osVersion}` : ""} rest (bare)`, stage);
    record(`${doc.id}/${platform}#bare`, html, platform, "light", { os: os.os, theme: themes.neutral });
  }
}

/* ---------- recipes ---------- */

/** What a kit file may read with no recipe entry: the gaps that lay parts out (`space`) and how things move (`duration`, `ease`). Written here, not per recipe, so it stays small. */
const STRUCTURAL = new RegExp(`^(${Object.entries(tokenRegistry).filter(([, g]) => g.structural).map(([name]) => name).join("|")})\\.`);
const KIT_KEYS: Record<"react" | "react-native", Set<string>> = {
  react: new Set(["web", "desktop", "browser", "mac", "windows", "linux"]),
  "react-native": new Set(["mobile", "ios", "android"]),
};

// A recipe that names a token no platform has, a variant the docs do not offer, or a part no kit draws, or a kit that still reads a
// token the recipe does not grant (a style that crept back into the component), leaves the recipe describing a component that is not
// the one drawn. The anatomy table on the component's page is only true while this passes.
let recipeScan: ReturnType<typeof scan> | undefined;
function checkRecipes(id: string, recipe: Recipe) {
  const at = `recipe ${id}`;
  const doc = registry[id];
  if (!doc) return err(at, "no component with this id in the docs");
  const leaves = tokenLeaves();
  const parts = new Set(recipe.parts);
  if (parts.size !== recipe.parts.length) err(at, "a part is listed twice");
  for (const p of Object.keys(recipe.styles)) if (!parts.has(p)) err(at, `styles name "${p}", which is not in parts`);

  const onPart = (part: string): Platform[] => (recipe.styles as Record<string, { on?: Platform[] } | undefined>)[part]?.on ?? PLATFORMS;
  const granted: Record<"react" | "react-native", Set<string>> = { react: new Set(), "react-native": new Set() };
  const exists = (path: string, platform: Platform) => {
    const leaf = leaves.get(path);
    return !!leaf && (leaf.shared !== undefined || leaf.light !== undefined || leaf[platform] !== undefined);
  };
  for (const e of recipeEntries(recipe)) {
    const where = `${e.part}${e.prop ? ` ${e.prop}=${e.value}` : ""}${e.state ? ` ${e.state}` : ""}${e.platform ? ` on ${e.platform}` : ""} ${e.key}`;
    if (!(STYLE_KEYS as readonly string[]).includes(e.key)) err(at, `${where}: "${e.key}" is not in the style vocabulary`);
    const path = tokenOf(e.style);
    if (!path) {
      if (e.style !== "transparent" && e.style !== "none") err(at, `${where}: "${e.style}" is neither a $token, "transparent" nor "none"`);
      continue;
    }
    const platforms = e.platform ? [(PLATFORMS as string[]).includes(e.platform) ? (e.platform as Platform) : platformOf(e.platform as OS)] : onPart(e.part);
    for (const p of platforms) if (!exists(path, p)) err(at, `${where}: $${path} does not exist for ${p}`);
    for (const kit of ["react", "react-native"] as const) if (!e.platform || KIT_KEYS[kit].has(e.platform)) granted[kit].add(path);
  }
  for (const ref of recipe.reads ?? []) {
    if (!leaves.has(ref.slice(1))) err(at, `reads: ${ref} does not exist`);
    for (const kit of ["react", "react-native"] as const) granted[kit].add(ref.slice(1));
  }

  // Every variant prop and value is one the docs list.
  const variantProps = new Map<string, Set<string>>();
  const seeVariants = (variants: Record<string, Record<string, unknown>> | undefined) => {
    for (const [prop, values] of Object.entries(variants ?? {})) for (const v of Object.keys(values)) (variantProps.get(prop) ?? variantProps.set(prop, new Set()).get(prop)!).add(v);
  };
  for (const part of Object.values(recipe.styles) as { variants?: Record<string, Record<string, unknown>>; platforms?: Record<string, { variants?: Record<string, Record<string, unknown>> }> }[]) {
    seeVariants(part.variants);
    for (const l of Object.values(part.platforms ?? {})) seeVariants(l.variants);
  }
  // A compound component's variant is the documented prop of the part that takes it (SelectTrigger's `size`), as in the variants check.
  const variantDocs = doc.parts ? Object.assign({}, ...Object.values(doc.parts).map((p) => p.props)) : ownProps(doc);
  for (const [prop, values] of variantProps) {
    const d = variantDocs[prop];
    if (!d) err(at, `variant prop "${prop}" is not a documented prop`);
    else {
      const options = d.type === "boolean" ? ["true", "false"] : (d.options ?? []).map(String);
      if (!options.length) err(at, `variant prop "${prop}" has no documented options to compare with`);
      for (const v of values) if (!options.includes(v)) err(at, `variant "${prop}=${v}" is not one of the documented options (${options.join(", ")})`);
    }
  }

  // Every part is drawn: on the web by a `data-af-part`, on the phone by a `testID`, in at least one render of every platform that draws it.
  // A 2.0 component (`variantSpecs`) draws every platform from its spec (the phone through Uniwind), which the variants check holds.
  const specced = isSpecced(id);
  for (const platform of PLATFORMS) {
    if (doc.platforms[platform].status === "not-applicable" || !kitComponent(id, platform)) continue;
    if (specced) continue;
    const seen = partsSeen.get(`${id}/${platform}`);
    if (!seen) continue; // the component was not rendered in this run
    for (const part of recipe.parts) {
      if (!onPart(part).includes(platform)) continue;
      if (!seen.has(platform === "mobile" ? `${id}.${part}` : part)) err(at, `part "${part}" is in no ${platform} render (${platform === "mobile" ? `testID "${id}.${part}"` : `data-af-part="${part}"`}); draw it, or add an example that shows it`);
    }
  }

  // The kit files read nothing the recipe does not grant.
  recipeScan ??= scan(repoRoot());
  for (const kit of recipeScan.kits) {
    const name = kit.kit === "packages/react" ? "react" : "react-native";
    const file = kit.files.find((f) => f.id === id);
    if (!file) continue;
    for (const path of Object.keys(file.tokenPaths)) if (!granted[name].has(path) && !STRUCTURAL.test(path)) err(file.file, `reads t.${path}, which recipe ${id} does not grant to ${name} (add it to the recipe, or it is a style that belongs there)`);
    for (const d of Object.keys(file.dynamic)) if (!STRUCTURAL.test(d.replace(/^\./, "")) && !file.dynamicReach[d]?.every((p) => granted[name].has(p) || STRUCTURAL.test(p))) err(file.file, `reads t.${d} by a computed key: the recipe cannot say what it grants`);
  }
}

// A theme's recipe overrides (`pnpm check recipes`, and `themes`): `recipeFor` lays a theme's cells over a recipe and changes nothing
// else, in every context a kit can pass; the empty theme and a recipe with no override give the recipe itself; a merged recipe keeps
// its identity; a child's cell beats its parent's; the order an override is written in changes neither the id nor the result; and
// `defineTheme` throws on every kind of bad override, naming the theme, the recipe and where. The type-level half is
// `scripts/recipe-override.types.ts` (`pnpm typecheck`).
function checkRecipeOverrides() {
  const at = "recipe overrides";
  const button = recipes.button;
  const input: ThemeInput = {
    name: "Recipe fixture",
    extends: null,
    recipes: {
      button: {
        root: {
          base: { radius: "$radius.card", font: "none" }, // one cell replaced, one removed
          variants: { variant: { primary: { bg: "$color.background.brand.hover", states: { hover: { bg: "$color.background.brand.pressed" } } } } }, // a variant's cell and a state inside it
          platforms: { mobile: { base: { gap: "$space.sm" } } }, // a platform entry the recipe does not have
        },
      },
    },
  };
  const fixture = defineTheme(input);
  const merged = recipeFor(fixture, button);
  if (merged === button) err(at, "recipeFor(fixture, recipes.button) is the recipe itself");

  // What the fixture should move, as the merged style says it: part → key → value, for one context.
  const expected = (part: string, ctx: RecipeContext): Partial<Record<StyleKey, StyleValue>> => {
    if (part !== "root") return {};
    const out: Partial<Record<StyleKey, StyleValue>> = { radius: "$radius.card", font: "none" };
    if (ctx.variants?.variant === "primary") {
      const hover = ctx.state?.hover && ctx.platform !== "mobile";
      out.bg = ctx.state?.pressed ? "$color.background.brand.pressed" : hover ? "$color.background.brand.pressed" : "$color.background.brand.hover"; // the recipe's own pressed comes after hover
    }
    if (ctx.platform === "mobile") out.gap = "$space.sm";
    return out;
  };
  const states: StateKey[] = ["hover", "pressed", "focus", "disabled"];
  const variantValues = [undefined, "primary", "secondary", "ghost", "soft", "ink", "danger"];
  const sizes = [undefined, "sm", "md", "lg"];
  let contexts = 0;
  for (const platform of PLATFORMS)
    for (const os of PLATFORM_OS[platform])
      for (const variant of variantValues)
        for (const size of sizes)
          for (let mask = 0; mask < 1 << states.length; mask++) {
            const ctx: RecipeContext = { platform, os, variants: { variant, size }, state: Object.fromEntries(states.map((s, i) => [s, !!(mask & (1 << i))])) };
            contexts++;
            for (const part of button.parts) {
              const was = mergeLayers(recipeLayers(button.styles[part], ctx)) as Record<string, StyleValue>;
              const now = mergeLayers(recipeLayers(merged.styles[part], ctx)) as Record<string, StyleValue>;
              const want: Record<string, StyleValue> = { ...was, ...expected(part, ctx) };
              const wrong = Object.keys({ ...now, ...want }).filter((k) => now[k] !== want[k]);
              if (wrong.length) {
                err(at, `button ${part} on ${platform}/${os} ${JSON.stringify(ctx.variants)} ${states.filter((s) => ctx.state?.[s]).join("+") || "rest"}: ${wrong.map((k) => `${k} is ${now[k]}, expected ${want[k]}`).join("; ")}`);
                return;
              }
            }
          }
  if (contexts < 1000) err(at, `only ${contexts} contexts were compared`);

  // The recipe is untouched, parts the override does not name are the recipe's own objects, and `"none"` stays a cell for the readers to drop.
  if (button.styles.root.base.radius !== "$radius.pill" || button.styles.root.base.font !== "$font.family.sans") err(at, "recipeFor changed recipes.button itself");
  if (merged.styles.icon !== button.styles.icon || merged.styles.shortcut !== button.styles.shortcut) err(at, "a part the override does not name is not the recipe's own object");
  if (merged.parts !== button.parts) err(at, "the merged recipe's parts are not the recipe's");

  // Identity: the same object across calls and for the same theme built twice; the recipe itself where there is nothing to lay over.
  if (recipeFor(fixture, button) !== merged) err(at, "recipeFor(fixture, recipes.button) gave a new object on a second call");
  if (recipeFor(defineTheme(input), button) !== merged) err(at, "the same theme built twice gave another merged recipe (it is cached by theme id)");
  for (const [id, r] of Object.entries(recipes as Record<string, Recipe>)) {
    if (recipeFor(antfabric, r) !== r) err(at, `recipeFor(antfabric, recipes["${id}"]) is not the recipe itself`);
    if (recipeFor(undefined, r) !== r) err(at, `recipeFor(undefined, recipes["${id}"]) is not the recipe itself`);
    if (id !== "button" && recipeFor(fixture, r) !== r) err(at, `recipeFor(fixture, recipes["${id}"]) is not the recipe itself, and the fixture has no override for it`);
  }
  if (recipeFor(fixture, merged) !== merged) err(at, "recipeFor on a merged recipe merged it again");

  // A child's cell replaces its parent's; the parent's other cells stay; recipes are part of the id.
  const child = defineTheme({ name: "Recipe child", extends: fixture, recipes: { button: { root: { base: { radius: "$radius.control" } }, icon: { base: { fg: "$color.text.muted" } } } } });
  const kid = recipeFor(child, button);
  const kidRoot = kid.styles.root as { base?: Record<string, string>; variants?: Record<string, Record<string, Record<string, unknown>>> };
  if (kidRoot.base?.radius !== "$radius.control") err(at, `a child's radius is ${kidRoot.base?.radius}, not its own $radius.control`);
  if (kidRoot.base?.font !== "none" || kidRoot.variants?.variant?.primary?.bg !== "$color.background.brand.hover") err(at, "a child theme dropped its parent's recipe cells");
  if ((kid.styles.icon as { base?: Record<string, string> }).base?.fg !== "$color.text.muted") err(at, "a child's own part override is missing");
  if (child.id === fixture.id) err(at, "a child with its own recipe cells has its parent's id");

  // Written in another order: the same id and the same merged order (a state the recipe lacks is added in STATE_KEYS order).
  const a = defineTheme({ name: "Order", extends: null, recipes: { button: { icon: { states: { pressed: { fg: "$color.text.strong" }, hover: { fg: "$color.text.body" } } } } } });
  const b = defineTheme({ name: "Order", extends: null, recipes: { button: { icon: { states: { hover: { fg: "$color.text.body" }, pressed: { fg: "$color.text.strong" } } } } } });
  if (a.id !== b.id) err(at, "the same overrides written in another order have another id");
  const order = (t: Theme) => Object.keys((recipeFor(t, button).styles.icon as { states?: object }).states ?? {}).join(",");
  if (order(a) !== "hover,pressed" || order(b) !== "hover,pressed") err(at, `added states merge in the order written (${order(a)} / ${order(b)}), not hover,pressed`);
  if (recipeFor(a, button) !== recipeFor(b, button)) err(at, "two themes with one id gave two merged recipes");

  // Every kind of bad override throws, naming the theme, the recipe and where.
  const throws = (what: string, recipesInput: unknown, mention: string[]) => {
    try {
      defineTheme({ name: "Bad recipes", extends: null, recipes: recipesInput as never });
      err(at, `${what} was accepted`);
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      const missing = ["Bad recipes", ...mention].filter((x) => !m.includes(x));
      if (missing.length) err(at, `${what}: the error "${m}" does not name ${missing.join(", ")}`);
    }
  };
  throws("recipes that are not an object", ["button"], ["recipes"]);
  throws("an unknown recipe id", { buton: { root: {} } }, ["buton"]);
  throws("an unknown part", { button: { label: { base: { fg: "$color.text.body" } } } }, ["button.label"]);
  throws("an unknown layer", { button: { root: { on: ["web"] } } }, ["button.root.on"]);
  throws("a platforms entry inside a platform", { button: { root: { platforms: { mobile: { platforms: {} } } } } }, ["button.root.platforms.mobile.platforms"]);
  throws("an unknown variant prop", { button: { root: { variants: { tone: { brand: { bg: "$color.background.brand.default" } } } } } }, ["button.root.variants.tone"]);
  throws("an unknown variant value", { button: { root: { variants: { variant: { brand: { bg: "$color.background.brand.default" } } } } } }, ["button.root.variants.variant.brand"]);
  throws("a variant prop on a recipe with none", { dialog: { root: { variants: { size: { sm: {} } } } } }, ["dialog.root.variants.size"]);
  throws("an unknown state", { button: { root: { states: { hovered: { bg: "$color.background.brand.hover" } } } } }, ["button.root.states.hovered"]);
  throws("three states joined", { button: { root: { states: { "hover+pressed+focus": { bg: "$color.background.brand.hover" } } } } }, ["button.root.states.hover+pressed+focus"]);
  throws("an unknown state inside a variant", { button: { root: { variants: { variant: { primary: { states: { active: { bg: "$color.background.brand.hover" } } } } } } } }, ["button.root.variants.variant.primary.states.active"]);
  throws("an unknown platform key", { button: { root: { platforms: { tablet: { base: { gap: "$space.sm" } } } } } }, ["button.root.platforms.tablet"]);
  throws("an unknown style key", { button: { root: { base: { colour: "$color.text.body" } } } }, ["button.root.base.colour"]);
  throws("a literal value", { button: { root: { base: { bg: "#ffffff" } } } }, ["button.root.base.bg", "#ffffff"]);
  throws("a token the tokens do not have", { button: { root: { base: { radius: "$radius.nope" } } } }, ["button.root.base.radius", "$radius.nope"]);
  throws("a number", { button: { root: { platforms: { android: { base: { radius: 4 } } } } } }, ["button.root.platforms.android.base.radius"]);
  throws("a style that is not an object", { button: { root: { base: "$radius.card" } } }, ["button.root.base"]);
  // A parent built elsewhere (not by defineTheme here) is checked too, named as the parent.
  try {
    defineTheme({ name: "Child of a stranger", extends: { id: "stranger-00000000", name: "Stranger", sets: { shared: {}, schemes: {}, profiles: {}, os: {} }, recipes: { button: { label: {} } } as never } });
    err(at, "a parent's bad recipe override was accepted");
  } catch (e) {
    const m = e instanceof Error ? e.message : String(e);
    if (!m.includes("Stranger") || !m.includes("button.label")) err(at, `a parent's bad recipe override: the error "${m}" does not name the parent and where`);
  }
}

/* ---------- snapshot ---------- */

// Each key ("button/web", "screen/inbox") hashes the HTML of every render of that component on that platform, in drawing
// order, with each `var(--af-…)` replaced by the value the browser would give it there (every render here is the light scheme).
// The same renders are drawn in two themes: `antfabric` under the plain key and `neutral` under the same key with `#neutral` after it
// ("button/web#neutral", "screen/inbox#neutral", "button/web@mounted#neutral"). The variables resolve for the theme a render was drawn in
// and on its OS (`tokenValues(platform, scheme, os, theme)`; for `antfabric`, the empty theme, as they always did, without the OS, which
// is what keeps those keys exactly as parity has them). A theme's `data-af-theme-id` and its `<style>` sheet are left out of the hash: the
// values they declare are in it. `neutral` is a second pass, after every `antfabric` render, because React Native Web's one class
// sheet grows as it draws and its order feeds `canonical`: a neutral render between two antfabric ones could move the second's hash.
// Hashing the variable's name instead would miss a value that changed and flag a name that was only renamed.
// Tokens are the only `--af-` variables the kit sets; any other is left as it is and named at the end of the run.
// React's server `useId` counts from zero in every `renderToString`, and nothing drawn reads a clock or a random
// number, so the same code gives the same hash. The chart libraries are the exception: they number the ids they write (clip paths, gradients)
// from a counter that runs on across renders, so `foldIds` (./ids.ts) renames those, in order of appearance, before hashing.
const SNAPSHOT_FILE = fileURLToPath(new URL("../../../reports/renders.snapshot.json", import.meta.url));
type SnapshotEntry = { hash: string; renders: number };
const drawn = new Map<string, { hash: ReturnType<typeof createHash>; renders: number; failed: boolean }>();
/**
 * `<id>/<platform>@mounted`: the markup of each data component after it was mounted in a DOM and re-rendered through its states, examples
 * and edge cases, hashed by `rerender.tsx` with the same `normalise` as a server render. A chart library draws its geometry in effects,
 * so the server render of a chart is only its frame; these keys are the chart. `mountedRan` is false under `--no-rerender`, when nothing
 * says what they would be and the saved ones are left alone.
 */
let mounted: Record<string, SnapshotEntry> = {};
let mountedRan = false;
const isMounted = (key: string) => /@mounted(?:#[\w-]+)?$/.test(key);

/** Per "id/platform": the recipe parts its renders drew (`data-af-part="root"` on the web, `data-testid="button.root"` on the phone). */
const partsSeen = new Map<string, Set<string>>();
/** Per "id/platform": the `data-slot`s its renders drew (a class-styled, 2.0 component), for the variants check and the className probe. */
const slotsSeen = new Map<string, Set<string>>();
/** `<id>/<platform>~look` (look.ts): what this run's data-slot components look like, and the 1.2 looks `--capture-look` takes. */
const looks = new LookRecorder();
const captured = new LookRecorder();
/** The 1.2 baselines as they stand at the start of the run: which ids' looks count the 1.2 parts still drawn inside them (`withParts`). */
const lookFile = readLookFile();


// A refactor that was meant to change no pixels but changed one is invisible to the render check, which only looks for warnings.
function record(key: string, html: string | null, platform: Platform, scheme: "light" | "dark", drawnIn?: DrawnIn, ownLook = true) {
  const entry = drawn.get(key) ?? { hash: createHash("sha256"), renders: 0, failed: false };
  drawn.set(key, entry);
  if (html === null) entry.failed = true;
  else {
    const seen = partsSeen.get(key) ?? new Set<string>();
    partsSeen.set(key, seen);
    for (const m of html.matchAll(PART_MARKS)) seen.add(m[0].slice(1).replace(/^data-af-part="|^data-testid="|"$/g, ""));
    // Classes the kit's sheet knows are read back as declarations (css-cascade.ts); anything else, every 1.2 render, is left as it is.
    // `spell12`: a class written the way 1.2 wrote the same declaration inline hashes as 1.2 did, so a 1.2 parent drawing a 2.0 part keeps its hash.
    const cascaded = kitEngine.apply(html, { reducedMotion: reducedMotion(), theme: drawnIn?.theme, spell12: true });
    const hashed = normalise(cascaded, platform, scheme, drawnIn);
    if (process.env.AF_DUMP && key === process.env.AF_DUMP) appendFileSync(process.env.AF_DUMP_FILE!, `${hashed}\n`);
    entry.hash.update(`${hashed}\n\u0000\n`);
    // The `~look` key: a 2.0 component (docs v2, `kind`) that names its parts with `data-slot`, in the `antfabric` pass; or a 1.2 one being
    // captured. A 1.2 component that draws a 2.0 part inside (a Dialog's Button) is not a 2.0 one: its slots are the part's, not its own.
    if (ownLook && !key.includes("#") && !key.startsWith("screen/")) {
      const id = key.slice(0, key.indexOf("/"));
      // Its own slots: `<id>` or `<id>-…` (a Button drawn inside is the Button's, as a 1.2 component's own recipe parts are its own).
      // A slot of another component whose id starts with this one's (`message-actions` inside a Message) is that component's.
      const other = Object.keys(registry).filter((o) => o !== id && o.startsWith(`${id}-`));
      const ownSlot = (slot: string) => (slot === id || slot.startsWith(`${id}-`)) && !other.some((o) => slot === o || slot.startsWith(`${o}-`));
      const hasSlots = registry[id]?.kind !== undefined && [...html.matchAll(/ data-slot="([^"]+)"/g)].some((m) => ownSlot(m[1]!));
      if (hasSlots) {
        const slots = slotsSeen.get(key) ?? new Set<string>();
        slotsSeen.set(key, slots);
        for (const m of html.matchAll(/ data-slot="([^"]+)"/g)) if (ownSlot(m[1]!)) slots.add(m[1]!);
        const scope = lookScope(lookFile, id);
        looks.add(`${key}~look`, lookEntries(cascaded, "slot", id, platform, drawnIn, scope).filter(([part]) => scope || ownSlot(part)));
      } else if (captureLook && only.includes(id)) {
        // 1.2's marks: only the component's own recipe parts (a part of a component it draws inside, a dialog's `panel`, is that one's).
        // `AF_LOOK_ALSO=<id,…>` adds those components' parts: a 2.0 component that took over a 1.2 one's drawings (a Field draws what a FormField
        // and a TextField drew, TextField's own parts inside the FormField's examples included) is held to the look of all of them.
        const own = new Set([id, ...(process.env.AF_LOOK_ALSO?.split(",") ?? [])].flatMap((i) => (recipes as Record<string, Recipe>)[i]?.parts ?? []));
        captured.add(`${key}~look`, lookEntries(cascaded, "part", [id, ...(process.env.AF_LOOK_ALSO?.split(",") ?? [])].join("|"), platform, drawnIn).filter(([part]) => !own.size || own.has(part)));
      }
    }
  }
  entry.renders++;
}

// A hash object can be finished once, so the run's hashes are read through here.
let snapshotNow: Record<string, SnapshotEntry> | null = null;
function readNow() {
  if (!snapshotNow) {
    snapshotNow = {};
    for (const [key, e] of drawn) if (!e.failed) snapshotNow[key] = { hash: e.hash.digest("hex").slice(0, 16), renders: e.renders };
    Object.assign(snapshotNow, mounted);
  }
  return snapshotNow;
}
const readSaved = (): Record<string, SnapshotEntry> => (existsSync(SNAPSHOT_FILE) ? JSON.parse(readFileSync(SNAPSHOT_FILE, "utf8")) : {});

function checkSnapshot() {
  const now = readNow();
  const saved = readSaved();
  const at = "snapshot";
  const full = !only.length;

  if (updateSnapshot) {
    if (errors || rerenderFailed) return console.error(`  ✗ ${at}: not written while the run has errors${rerenderFailed ? " (the re-render pass failed too)" : ""}; fix them, then run --update-snapshot again`);
    // A full run that did not mount anything (--no-rerender) leaves the mounted keys as they were.
    const kept = full && !mountedRan ? Object.fromEntries(Object.entries(saved).filter(([k]) => isMounted(k))) : {};
    const next = { ...(full ? kept : saved), ...now };
    // A key the parity commit had moves only when its id is accepted in reports/parity.json.
    const base = parityBase();
    if (base) {
      const refused = Object.keys(base.was)
        .filter((k) => !parityAccepted(k) && (!next[k] || next[k]!.hash !== base.was[k]!.hash || next[k]!.renders !== base.was[k]!.renders))
        .sort();
      if (refused.length) {
        for (const k of refused) err(at, `${k} is held to ${paritySha()}: not rewritten${next[k] ? ` (${base.was[k]!.hash} → ${next[k]!.hash})` : " (nothing draws it)"}`);
        const ids = [...new Set(refused.map((k) => parityIdOf(k)))].sort();
        return console.error(`  If the change is meant, add ${ids.map((id) => `"${id}"`).join(", ")} with a one-line reason to "accepted" in reports/parity.json, then run --update-snapshot again.`);
      }
    }
    const keys = Object.keys(next).sort();
    writeFileSync(SNAPSHOT_FILE, `{\n${keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(next[k])}`).join(",\n")}\n}\n`);
    console.log(`snapshot: wrote ${keys.length} entries to reports/renders.snapshot.json`);
    return;
  }

  const changed = Object.keys(now).filter((k) => saved[k] && (saved[k]!.hash !== now[k]!.hash || saved[k]!.renders !== now[k]!.renders)).sort();
  for (const k of changed) {
    const was = saved[k]!;
    err(at, `${k} drew differently (${was.hash} → ${now[k]!.hash}${was.renders !== now[k]!.renders ? `, ${was.renders} → ${now[k]!.renders} renders` : ""})`);
  }
  const added = Object.keys(now).filter((k) => !saved[k]).sort();
  if (added.length) warn(at, `no snapshot yet for ${added.join(", ")}: run \`pnpm check${only.length ? ` ${only.join(" ")}` : ""} --update-snapshot\``);
  if (full) for (const k of Object.keys(saved).filter((k) => !drawn.has(k) && !(isMounted(k) && (!mountedRan || k in mounted))).sort()) err(at, `${k} is in the snapshot but nothing draws it any more: run \`pnpm check --update-snapshot\``);
  if (changed.length) console.error(`  If the change is meant, accept it with \`pnpm check${only.length ? ` ${only.join(" ")}` : ""} --update-snapshot\` and commit reports/renders.snapshot.json.`);
}

/* ---------- parity ---------- */

// reports/parity.json: the commit whose look must survive (every render that exists there keeps its hash), the theme that look is now, and the
// ids whose change was accepted on purpose, each with its reason.
const PARITY = JSON.parse(readFileSync(fileURLToPath(new URL("../../../reports/parity.json", import.meta.url)), "utf8")) as { commit: string; theme: string; accepted: Record<string, string> };
const paritySha = () => PARITY.commit.slice(0, 7);

/** The component or screen id a snapshot key belongs to (`button/web`, `button/web@mounted`, `button/web#neutral`, `button/web#bare`, `screen/desktop-channel`, `screen/desktop-channel#neutral`, `brand/web`). */
function parityIdOf(key: string) {
  return key.startsWith("screen/") ? key.slice(7).replace(/#[\w-]+$/, "") : key.slice(0, key.lastIndexOf("/"));
}
/** An entry of `accepted` is a component or screen id (every key of it may move) or one snapshot key (`bar-chart/mobile@mounted`: that key alone). */
const parityAccepted = (key: string) => key in PARITY.accepted || parityIdOf(key) in PARITY.accepted;
/** An entry `token:<path>` accepts that token leaf of `packages/core/tokens.json`, or every leaf under it when it names a group (`token:chart`). */
const TOKEN_ACCEPT = "token:";
const tokenAccepted = (path: string) => Object.keys(PARITY.accepted).some((k) => k.startsWith(TOKEN_ACCEPT) && (path === k.slice(TOKEN_ACCEPT.length) || path.startsWith(`${k.slice(TOKEN_ACCEPT.length)}.`)));

const git = (...args: string[]) => spawnSync("git", args, { cwd: repoRoot(), encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
const canon = (v: unknown): string => JSON.stringify(v, (_, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));

/** The snapshot file as the parity commit had it, or null (with a warning) when git or the commit is missing. */
function parityBase() {
  if (git("cat-file", "-e", `${PARITY.commit}^{commit}`).status !== 0) return warn("parity", `commit ${paritySha()} is not in this checkout (no git, or a shallow clone): the snapshot and token comparisons are skipped`), null;
  const then = git("show", `${PARITY.commit}:reports/renders.snapshot.json`);
  if (then.status !== 0) return warn("parity", `reports/renders.snapshot.json is not in ${paritySha()}: the snapshot comparison is skipped`), null;
  return { was: JSON.parse(then.stdout) as Record<string, SnapshotEntry> };
}

/** Every `{ $value }` leaf of a tokens.json, by dotted path, with its value and its modes as written (a reference stays `{a.b}`). */
type DtcgLeaf = { value: unknown; modes?: Record<string, unknown> };
function dtcgLeaves(node: object, out = new Map<string, DtcgLeaf>(), path = "") {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$") || !v || typeof v !== "object") continue;
    const p = path ? `${path}.${k}` : k;
    if ("$value" in v) out.set(p, { value: v.$value, modes: (v as { $extensions?: Record<string, { modes?: Record<string, unknown> }> }).$extensions?.[EXTENSION]?.modes });
    else dtcgLeaves(v, out, p);
  }
  return out;
}

const DTCG_REFERENCE = /^\{([A-Za-z0-9_.-]+)\}$/;
/**
 * A value with every `{a.b}` reference replaced by what it points at in the same document, followed to the end of the chain. `mode` picks the
 * target's value for that mode (android falls back to mobile, as the OS set extends that profile), so an alias of a token that differs by mode
 * resolves per mode. Parity holds what a token resolves to, not how it is written: a literal that becomes an alias of the same value has not changed.
 */
function dtcgResolve(leaves: Map<string, DtcgLeaf>, v: unknown, mode?: string, seen: string[] = []): unknown {
  if (Array.isArray(v)) return v.map((x) => dtcgResolve(leaves, x, mode, seen));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dtcgResolve(leaves, x, mode, seen)]));
  if (typeof v !== "string") return v;
  const to = DTCG_REFERENCE.exec(v)?.[1];
  const target = to === undefined || seen.includes(to) ? undefined : leaves.get(to);
  if (!target || to === undefined) return v;
  const key = mode !== undefined && target.modes ? (mode in target.modes ? mode : mode === "android" && "mobile" in target.modes ? "mobile" : undefined) : undefined;
  return dtcgResolve(leaves, key === undefined ? target.value : target.modes![key], mode, [...seen, to]);
}
/** A leaf as it resolves: its default value, and each mode's. */
function dtcgResolved(leaves: Map<string, DtcgLeaf>, leaf: DtcgLeaf) {
  return { value: dtcgResolve(leaves, leaf.value), modes: leaf.modes && Object.fromEntries(Object.entries(leaf.modes).map(([m, v]) => [m, dtcgResolve(leaves, v, m)])) };
}

function checkParity() {
  const at = "parity";
  const saved = readSaved();

  const base = parityBase();
  if (!base) return;

  // An accepted entry names a render the commit had (an id, or one of its keys), and says why. Prefer the key when only one moved.
  const ids = new Set(Object.keys(base.was).map(parityIdOf));
  for (const [id, why] of Object.entries(PARITY.accepted)) {
    // A look (`select/web~look`, `select~look`) is accepted by the key or id it is the look of.
    const of = id.endsWith("~look") ? id.slice(0, -"~look".length) : id;
    if (!id.startsWith(TOKEN_ACCEPT) && !ids.has(of) && !(of in base.was)) warn("reports/parity.json", `accepted: ${id} is neither an id nor a snapshot key the commit ${paritySha()} had`);
    if (!why.trim()) err("reports/parity.json", `accepted: ${id} has no reason`);
  }

  // The saved snapshot file against the commit's: every key the commit had keeps its hash and render count; keys added since are free.
  for (const k of Object.keys(base.was).sort()) {
    if (parityAccepted(k)) continue;
    const was = base.was[k]!;
    const is = saved[k];
    if (!is) err("reports/renders.snapshot.json", `${k}: ${paritySha()} had it and it is gone (accept ${parityIdOf(k)} in reports/parity.json if that is meant)`);
    else if (is.hash !== was.hash || is.renders !== was.renders) err("reports/renders.snapshot.json", `${k}: drew differently from ${paritySha()} (${was.hash} → ${is.hash}${is.renders !== was.renders ? `, ${was.renders} → ${is.renders} renders` : ""}); accept ${parityIdOf(k)} in reports/parity.json if that is meant`);
  }

  // Tokens: every leaf the commit had keeps its value and its modes; a leaf that is new is fine.
  const tokensFile = "packages/core/tokens.json";
  const oldTokens = git("show", `${PARITY.commit}:${tokensFile}`);
  if (oldTokens.status !== 0) return warn(at, `${tokensFile} is not in ${paritySha()}: the token check is skipped`);
  const before = dtcgLeaves(JSON.parse(oldTokens.stdout));
  const after = dtcgLeaves(JSON.parse(readFileSync(join(repoRoot(), tokensFile), "utf8")));
  for (const id of Object.keys(PARITY.accepted)) {
    if (!id.startsWith(TOKEN_ACCEPT)) continue;
    const want = id.slice(TOKEN_ACCEPT.length);
    if (![...before.keys()].some((p) => p === want || p.startsWith(`${want}.`))) warn("reports/parity.json", `accepted: ${id} names no token leaf or group the commit ${paritySha()} had`);
  }
  // Compared as resolved: both files' references are followed in their own document, so a literal turned into an alias of the same value, or an
  // alias retargeted at a token of the same value, is no change. The `primitives` group lists only the primitives some token points at, so one
  // that is no longer listed is not a token that went away; one still listed keeps its value.
  for (const [path, wasRaw] of before) {
    if (tokenAccepted(path)) continue;
    const isRaw = after.get(path);
    if (!isRaw) {
      if (!path.startsWith("primitives.")) err(tokensFile, `${path}: a token the parity commit ${paritySha()} had is gone`);
      continue;
    }
    const was = dtcgResolved(before, wasRaw);
    const is = dtcgResolved(after, isRaw);
    if (canon(is.value) !== canon(was.value)) err(tokensFile, `${path}: $value resolves differently since ${paritySha()} (${canon(was.value)} → ${canon(is.value)}); accept token:${path} in reports/parity.json if that is meant`);
    else if (canon(is.modes) !== canon(was.modes)) err(tokensFile, `${path}: $extensions modes resolve differently since ${paritySha()} (${canon(was.modes)} → ${canon(is.modes)})`);
  }
}

// Two copies of one helper drift apart, so a fix lands in one kit only; and a name a kit declares itself while core exports it too reads to a consumer as two different functions.
function checkHelpers() {
  const at = "helpers";
  const root = repoRoot();
  const libOf = (kit: string) => join(root, `packages/${kit}/src/lib`);
  const digests = (dir: string) => {
    const out = new Map<string, string>();
    for (const rel of readdirSync(dir, { recursive: true })) {
      const file = join(dir, String(rel));
      if (!statSync(file).isFile()) continue;
      out.set(createHash("sha256").update(readFileSync(file)).digest("hex"), String(rel));
    }
    return out;
  };
  const nativeLib = digests(libOf("react-native"));
  for (const [hash, rel] of digests(libOf("react"))) {
    const twin = nativeLib.get(hash);
    if (twin) err(`packages/react/src/lib/${rel}`, `byte-identical to packages/react-native/src/lib/${twin}: move it to packages/core`);
  }

  const shared = Core as Record<string, unknown>;
  for (const [kit, module] of [["react", ReactKit], ["react", ReactData], ["react", ReactShell], ["react", ReactChat], ["react-native", NativeKit], ["react-native", NativeData], ["react-native", NativeShell], ["react-native", NativeChat]] as const) {
    for (const [name, value] of Object.entries(module)) {
      const isComponent = typeof value === "function" || (typeof value === "object" && value !== null && "$$typeof" in value);
      if (!isComponent || !(name in shared) || shared[name] === value) continue;
      err(at, `@antfabric/ui-${kit} declares its own ${name}; core exports one under the same name (re-export it from core instead)`);
    }
  }

  // The text helpers both kits draw with: a plus key is a key (it used to throw off the Mac), `browser` is Ctrl until the visitor is known,
  // and an initial is a whole character as a person sees it (an emoji, a joined family), never half a surrogate pair.
  const shortcuts: [string, string, string][] = [
    ["Mod++", "windows", "Ctrl+Plus"],
    ["Mod++", "mac", "⌘+"],
    ["Ctrl+Shift++", "linux", "Ctrl+Shift+Plus"],
    ["Shift+Plus", "windows", "Shift+Plus"],
    ["Shift+Plus", "mac", "⇧+"],
    ["+", "browser", "Plus"],
    ["Mod+K", "browser", "Ctrl+K"],
    ["Mod+K", "mac", "⌘K"],
    ["Mod+K", "windows", "Ctrl+K"],
    ["Mod+Shift+K", "ios", "⌘⇧K"],
  ];
  for (const [keys, os, want] of shortcuts) {
    let got: string;
    try {
      got = Core.formatShortcut(keys, os);
    } catch (e) {
      got = `threw ${(e as Error).message}`;
    }
    if (got !== want) err(at, `formatShortcut(${JSON.stringify(keys)}, "${os}") is ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  }
  const names: [string, string][] = [
    ["Priya Raman", "PR"],
    ["🦊 Fox", "🦊F"],
    ["👨‍👩‍👧 Family", "👨‍👩‍👧F"],
    ["🇮🇳 India", "🇮🇳I"],
    ["王小明", "王"],
    ["山田 太郎", "山太"],
    ["  ", ""],
  ];
  for (const [name, want] of names) if (Core.initials(name) !== want) err(at, `initials(${JSON.stringify(name)}) is ${JSON.stringify(Core.initials(name))}, not ${JSON.stringify(want)}`);
}

// A provider nested to scope `strings` (or a theme) keeps what it is not given: the page's platform, OS, version and scheme, in both kits.
// The charts read their colours from it, so a chart under a nested provider on a dark page is drawn dark.
function checkNesting() {
  const at = "themes";
  const seen: ReactKit.PlatformInfo[] = [];
  const Probe = () => (seen.push(ReactKit.usePlatform()), null);
  const chart: ReturnType<typeof ReactData.useChartTokens>[] = [];
  const ChartProbe = () => (chart.push(ReactData.useChartTokens()), null);
  const inner = (children: ReactNode) => createElement(ReactKit.AntFabricProvider, { strings: { "field": { required: "Obligatoire" } }, children });
  renderToString(
    createElement(ReactKit.AntFabricRoot, { platform: "desktop", os: "windows", scheme: "dark", theme: antfabric, children: inner([createElement(Probe, { key: "p" }), createElement(ChartProbe, { key: "c" })]) }),
  );
  const got = seen[0];
  if (!got || got.platform !== "desktop" || got.os !== "windows" || got.scheme !== "dark" || got.theme !== antfabric)
    err(at, `an AntFabricProvider nested in a dark Windows desktop root reads ${got ? `${got.platform}/${got.os}/${got.scheme}/${got.theme.name}` : "nothing"}, not desktop/windows/dark/AntFabric`);
  const dark = resolveTokens("desktop", "dark", { web: true, os: "windows", theme: antfabric });
  const light = resolveTokens("desktop", "light", { web: true, os: "windows", theme: antfabric });
  if (chart[0] !== dark || dark.chart.grid === light.chart.grid) err(at, "a chart under an AntFabricProvider nested in a dark root resolves other tokens than the dark root's (its colours go light)");
  // A version and a platform carry over; a platform given that the parent does not have takes its own OS; the top is web, browser, light.
  seen.length = 0;
  renderToString(
    createElement(ReactKit.AntFabricProvider, {
      platform: "desktop",
      os: "mac",
      osVersion: 26,
      theme: antfabric,
      children: [createElement(ReactKit.AntFabricProvider, { key: "a", locale: "fr", children: createElement(Probe) }), createElement(ReactKit.AntFabricProvider, { key: "b", platform: "web", children: createElement(Probe) })],
    }),
  );
  renderToString(createElement(ReactKit.AntFabricProvider, { theme: antfabric, children: createElement(Probe) }));
  const [kept, web, top] = seen;
  if (kept?.osVersion !== 26 || !kept.glass) err(at, `a provider nested in macOS 26 has osVersion ${String(kept?.osVersion)} and glass ${String(kept?.glass)}`);
  if (web?.os !== "browser" || web.osVersion !== undefined) err(at, `a web provider nested in a Mac desktop one reads os ${String(web?.os)}, version ${String(web?.osVersion)}, not browser`);
  if (top?.platform !== "web" || top.os !== "browser" || top.scheme !== "light" || top.shortcutOs !== "browser") err(at, `a provider with nothing above reads ${JSON.stringify(top && { ...top, theme: top.theme.name })}, not web, browser, light`);
  // A root nested in a dark one writes the dark scheme and the parent's OS on its element.
  const nestedRoot = renderToString(createElement(ReactKit.AntFabricRoot, { platform: "desktop", os: "windows", scheme: "dark", theme: antfabric, children: createElement(ReactKit.AntFabricRoot, { css: false, children: "x" }) })).replace(/<style\b[\s\S]*?<\/style>/g, "");
  if ((nestedRoot.match(/data-af-theme="dark"/g) ?? []).length !== 2 || (nestedRoot.match(/data-af-os="windows"/g) ?? []).length !== 2) err(at, "an AntFabricRoot nested in a dark Windows root does not write data-af-theme=\"dark\" and data-af-os=\"windows\"");
  // The phone: a ThemeProvider nested to scope strings keeps the scheme, OS and version.
  const native: ReturnType<typeof NativeKit.useTheme>[] = [];
  const NativeProbe = () => (native.push(NativeKit.useTheme()), null);
  renderToString(
    createElement(NativeKit.ThemeProvider, {
      scheme: "dark",
      os: "android",
      theme: antfabric,
      children: createElement(NativeKit.ThemeProvider, { strings: { "field": { required: "Obligatoire" } }, children: createElement(NativeProbe) }),
    }),
  );
  const phone = native[0];
  if (!phone || phone.scheme !== "dark" || phone.os !== "android" || phone.t !== resolveTokens("mobile", "dark", { web: RN.OS === "web", os: "android", theme: antfabric }))
    err(at, `a ThemeProvider nested in a dark Android one reads ${phone ? `${phone.scheme}/${phone.os}` : "nothing"}, not dark/android with the dark tokens`);
}

// A tenant's colours over the defaults: only the brand family moves, nothing moves without a brand, and both kits draw it.
function checkBrand() {
  const at = "themes";
  // Current names only: a renamed token's old key is still on `t`, holding the same value, and is held by `pnpm check deprecated`.
  const flat = (v: unknown, path = ""): Record<string, unknown> =>
    typeof v === "object" && v !== null ? Object.assign({}, ...Object.entries(v).map(([k, x]) => flat(x, path ? `${path}.${k}` : k))) : Core.isDeprecatedPath(path) ? {} : { [path]: v };
  const moved = (a: object, b: object) => {
    const fa = flat(a);
    const fb = flat(b);
    return Object.keys({ ...fa, ...fb }).filter((k) => fa[k] !== fb[k]).sort();
  };
  // fg.onBrand is ink on AntFabric's coral (white fails 4.5:1 there), so it moves for the sample tenant's dark teal (white) and not for a light primary (ink).
  const family = [...BRAND_PATHS].sort();
  const same = (got: string[], want: string[], what: string) => {
    if (got.join() !== want.join()) err(at, `${what}: moved ${got.join(", ") || "nothing"}; expected ${want.join(", ") || "nothing"}`);
  };
  const { brand } = SAMPLE_TENANT;

  const combos = [
    ...(["light", "dark"] as const).flatMap((theme) => [
      { profile: "mobile" as const, theme, os: "ios" as const },
      { profile: "mobile" as const, theme, os: "android" as const },
      { profile: "web" as const, theme, os: undefined },
      { profile: "desktop" as const, theme, os: "mac" as const },
    ]),
  ];
  // A tenant's brand is a theme's: `defineTheme({ name, brand })`, read through `resolveTokens({ theme })` on the phone and `tokenValues` / `themeCss` on the web.
  const withBrand = (b: Partial<typeof brand>, name = "Brand check") => defineTheme({ name, extends: null, brand: b });
  for (const { profile, theme, os } of combos) {
    const where = `${profile}/${theme}${os ? `/${os}` : ""}`;
    const plain = resolveTokens(profile, theme, os ? { os } : {});
    const through = (b: Partial<typeof brand>) => resolveTokens(profile, theme, { os, theme: withBrand(b) });
    // Without a brand it is the plain profile, theme and OS: every theme leaf is the one tokens.ts holds, and an empty brand is no theme at all.
    const source = flat(tokens.themes[theme]);
    for (const [k, v] of Object.entries(flat(plain)))
      if (k in source && typeof v === "string" && typeof source[k] === "string" && v !== source[k]) err(at, `${where}: ${k} is ${v} without a brand; tokens.ts has ${String(source[k])}`);
    if (withBrand({}).id !== "" || through({}) !== plain) err(at, `${where}: an empty brand is not the plain tokens`);
    // With one, only the family moves: all of it for a primary and an accent, the accent's pair for an accent alone, the rest for a primary alone.
    const branded = through(brand);
    same(moved(plain, branded), family, `${where} primary and accent`);
    same(moved(plain, through({ accent: brand.accent })), ["color.background.accent.default", "color.background.accent.soft"], `${where} accent alone`);
    same(moved(plain, through({ primary: brand.primary })), family.filter((p) => !p.startsWith("color.background.accent.")), `${where} primary alone`);
    // Text on the brand fill: white while white reads (a dark tenant), ink on a light one.
    const onBrand = (primary: string) => (flat(through({ primary })) as Record<string, string>)["color.text.onBrand"];
    if (onBrand(brand.primary!) !== "#ffffff") err(at, `${where}: fg.onBrand on ${brand.primary} is ${onBrand(brand.primary!)}, not white`);
    if (onBrand("#f2c94c") !== "#0e1828") err(at, `${where}: fg.onBrand on a light yellow brand is ${onBrand("#f2c94c")}, not ink`);
    same(moved(plain, through({ primary: "#f2c94c" })), family.filter((p) => !p.startsWith("color.background.accent.") && p !== "color.text.onBrand"), `${where} light primary`);
    // A hand-picked tint wins over the derived one.
    const pick = { light: "#e6f4f1", dark: "#12302c" };
    const picked = flat(through({ primary: brand.primary, soft: pick })) as Record<string, string>;
    if (picked["color.background.brand.soft"] !== pick[theme] || picked["color.background.brand.tint"] !== pick[theme]) err(at, `${where}: a hand-picked soft tint did not replace the derived one`);
    // Memoised: the same inputs are the same object, whatever order the brand's keys are written in; a different input is a different one.
    if (resolveTokens(profile, theme, { os }) !== plain) err(at, `${where}: resolveTokens returned a new object for the same inputs`);
    if (through({ accent: brand.accent, primary: brand.primary }) !== branded) err(at, `${where}: a brand with its keys in another order is not the same object`);
    if (branded === plain || through({ primary: "#123456" }) === branded) err(at, `${where}: a different brand returned the same object`);
    if (!Object.isFrozen(plain) || !Object.isFrozen(branded)) err(at, `${where}: resolved tokens are shared, so they must be frozen`);
    // Fonts move the two families and, where the phone is drawn, its file names: nothing else, and a colour brand moves none of them.
    const fonts = (f: Partial<typeof brand>["fonts"]) => through({ fonts: f });
    // `chart.fontFamily` is an alias of font.family.sans (a chart's text and the labels around it share a face), so it follows the brand's sans.
    const fontPaths = [...BRAND_FONT_PATHS.filter((p) => profile === "mobile" || !p.startsWith("font.file")), "chart.fontFamily"].sort();
    same(moved(plain, fonts({ sans: "Inter", display: "Inter" })), [...fontPaths], `${where} fonts`);
    const faces = flat(fonts({ sans: "Inter", display: { family: "Fraunces", files: { semibold: "Fraunces-Medium" } } })) as Record<string, string>;
    if (faces["font.family.sans"] !== "Inter") err(at, `${where}: a branded font.sans is ${faces["font.family.sans"]}, not the family alone`);
    if (profile === "mobile" && (faces["font.file.sans.semibold"] !== "Inter-SemiBold" || faces["font.file.display.semibold"] !== "Fraunces-Medium" || faces["font.file.display.bold"] !== "Fraunces-Bold"))
      err(at, `${where}: the phone's files are ${faces["font.file.sans.semibold"]}, ${faces["font.file.display.semibold"]}, ${faces["font.file.display.bold"]}; expected <family>-<Weight> unless a file is named`);
  }
  const stack = (flat(resolveTokens("mobile", "light", { os: "ios", web: true, theme: withBrand({ fonts: { sans: "Inter" } }) })) as Record<string, string>)["font.family.sans"];
  if (stack !== `"Inter", ${tokens.shared.font.family.sans}`) err(at, `React Native Web's branded font.sans is ${stack}; expected "Inter" in front of the kit's stack`);
  if (resolveTokens("mobile", "light", { os: "ios" }) === resolveTokens("mobile", "light", { os: "android" })) err(at, "iOS and Android share one object");
  if (resolveTokens("mobile", "light", { os: "ios", web: true }) === resolveTokens("mobile", "light", { os: "ios" })) err(at, "web and native font stacks share one object");

  for (const bad of ["", "Inter; color: red", '"Inter"']) {
    try {
      withBrand({ fonts: { sans: bad } });
      err(at, `font family "${bad}" was accepted`);
    } catch {
      /* expected */
    }
  }
  for (const bad of ["teal", "#12345", "#gggggg", ""]) {
    try {
      withBrand({ primary: bad });
      err(at, `primary "${bad}" was accepted`);
    } catch {
      /* expected */
    }
  }

  // The web reads the same values as variables (`tokenValues`, which the sheet's cascade is checked against below): a brand's theme moves exactly
  // the variables `brandValues` has, to its values, and each is a real token variable.
  for (const scheme of ["light", "dark"] as const) {
    const values = brandValues(brand, scheme);
    const known = tokenValues("web", scheme);
    const vars = tokenValues("web", scheme, undefined, withBrand(brand));
    const changed = Object.keys(vars).filter((n) => vars[n] !== known[n]).sort();
    // …and the aliases of what it moves (an ink control's hover follows the brand fill).
    const follows = values["color.background.brand.default"] !== undefined ? ["color.background.inverseBrandHover", "color.background.inverseSuccess"] : [];
    same(changed, [...Object.keys(values), ...follows].map(cssVarName).sort(), `the web's variables under a brand theme (${scheme})`);
    for (const [path, v] of Object.entries(values)) {
      const name = cssVarName(path);
      if (!(name in known)) err(at, `brandValues sets ${path}, whose variable ${name} is not a token variable`);
      if (vars[name] !== v) err(at, `the web's ${name} under a brand theme (${scheme}) is ${vars[name]}, brandValues has ${v}`);
    }
  }
  if (brandValues(brand, "light")["color.background.brand.soft"] === brandValues(brand, "dark")["color.background.brand.soft"]) err(at, "the dark soft tint is the light one");
  if (themeCss(withBrand({})) !== "") err(at, "an empty brand has a sheet");
  const fontTheme = withBrand({ fonts: { sans: "Inter", display: "Inter" } });
  const fontVars = tokenValues("web", "light", undefined, fontTheme);
  same(Object.keys(fontVars).filter((n) => fontVars[n] !== tokenValues("web", "light")[n]).sort(), ["--af-chart-font-family", "--af-font-family-display", "--af-font-family-sans"], "the web's variables under a fonts-only brand theme");

  // Both kits draw the sample tenant's theme (`extends: antfabric`: the brand over AntFabric's own look) on every OS, in both schemes; the web root
  // carries `data-af-theme-id` and the theme's sheet holds the brand.
  const tenantTheme = defineTheme({ name: SAMPLE_TENANT.name, extends: antfabric, brand });
  const ids = BRAND_SAMPLE.map((s) => s.id);
  for (const platform of ["mobile", "web"] as const) {
    for (const scheme of ["light", "dark"] as const) {
      const defaults = defaultsFor(ids, platform);
      for (const os of osVariants(platform)) {
        const body = BRAND_SAMPLE.map((s) => createElement(Thing, { key: s.id, id: s.id, platform, props: s.props }));
        const html = draw(`brand ${platform}/${os.os}${os.osVersion ? `@${os.osVersion}` : ""} ${scheme}`, createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...os, scheme, theme: tenantTheme, children: body })));
        record(`brand/${platform}`, html, platform, scheme, { os: os.os, theme: tenantTheme });
        if (html === null) continue;
        if (waitingFor(html)) continue;
        if (platform === "web" && !html.includes(`data-af-theme-id="${tenantTheme.id}"`)) err(at, `web/${scheme}: the root does not carry data-af-theme-id="${tenantTheme.id}"`);
        if (platform === "web" && !html.includes(`--af-color-background-brand-default:${brand.primary}`)) err(at, `web/${scheme}: the drawn markup does not carry the theme's sheet with --af-color-background-brand-default`);
        // React Native Web writes a hex colour into a class as `rgba(15,118,110,1.00)`: `canonical` reads it back.
        const rgb = [1, 3, 5].map((i) => parseInt(brand.primary!.slice(i, i + 2), 16)).join(",");
        if (platform === "mobile" && !canonical(html).includes(`rgba(${rgb},`)) err(at, `mobile/${scheme}: nothing drawn uses the brand colour ${brand.primary}`);
      }
    }
  }
}

// Themes over the base: AntFabric is the empty theme, a theme's leaf lands where the precedence says on every profile, scheme and OS,
// through all three readers (the web's values, the web's sheet as a browser cascades it, the phone's resolved tokens).
function checkThemes() {
  const at = "themes";
  // Current names only: a renamed token's old key is still on `t`, holding the same value, and is held by `pnpm check deprecated`.
  const flat = (v: unknown, path = ""): Record<string, unknown> =>
    typeof v === "object" && v !== null ? Object.assign({}, ...Object.entries(v).map(([k, x]) => flat(x, path ? `${path}.${k}` : k))) : Core.isDeprecatedPath(path) ? {} : { [path]: v };
  const schemes: Scheme[] = ["light", "dark"];
  const contexts = PLATFORMS.flatMap((platform) => schemes.flatMap((scheme) => [undefined, ...PLATFORM_OS[platform]].map((os) => ({ platform, scheme, os }))));
  const where = (c: { platform: Platform; scheme: Scheme; os?: OS }) => `${c.platform}/${c.scheme}/${c.os ?? "-"}`;
  const diff = (got: Record<string, unknown>, want: Record<string, unknown>) =>
    Object.keys({ ...got, ...want })
      .filter((k) => got[k] !== want[k])
      .sort()
      .map((k) => `${k} is ${String(got[k])}, expected ${String(want[k])}`);
  const throws = (what: string, fn: () => unknown, mention: string[]) => {
    try {
      fn();
      err(at, `${what} was accepted`);
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      const missing = mention.filter((x) => !m.includes(x));
      if (missing.length) err(at, `${what}: the error "${m}" does not name ${missing.join(", ")}`);
    }
  };

  // The browser's answer for one element: every rule of the sheet whose selector matches its attributes, the most specific and
  // then the last winning each variable, `var(--af-p-…)` replaced by the primitive's value on the same element.
  // The renamed tokens' old variables are in the sheet too (each the new one's); `tokenValues` names current tokens, so they are left out here.
  const OLD_VARS = new Set(Object.entries(Core.renames as Record<string, string>).filter(([o, n]) => cssVarName(o) !== cssVarName(n)).map(([o]) => cssVarName(o)));
  const cascade = (css: string, attrs: Record<string, string>) => {
    const won = new Map<string, { spec: number; value: string }>();
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const spec = Math.max(
        -1,
        ...selectors!.split(",").map((sel) => {
          const parts = [...sel.trim().matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
          if (parts.map((m) => m[0]).join("") !== sel.trim()) throw new Error(`cascade: cannot read the selector ${sel}`);
          return parts.every(([, k, v]) => k! in attrs && (v === undefined || attrs[k!] === v)) ? parts.length : -1;
        }),
      );
      if (spec < 0) continue;
      for (const decl of body!.split(";")) {
        const i = decl.indexOf(":");
        const name = decl.slice(0, i);
        if (spec >= (won.get(name)?.spec ?? -1)) won.set(name, { spec, value: decl.slice(i + 1) });
      }
    }
    const out: Record<string, string> = {};
    // A reference is its primitive's variable and an alias its target's, both declared on the same element: followed to a value, as the browser does.
    const followed = (value: string, depth = 0): string => value.replace(/var\((--af-[\w-]+)\)/g, (all, p: string) => (won.has(p) && depth < 8 ? followed(won.get(p)!.value, depth + 1) : all));
    for (const [name, { value }] of won) if (!name.startsWith("--af-p-") && !OLD_VARS.has(name)) out[name] = followed(value);
    return out;
  };
  const attrsOf = (c: { platform: Platform; scheme?: Scheme; os?: OS }, id?: string): Record<string, string> => ({
    "data-af-platform": c.platform,
    ...(c.scheme ? { "data-af-theme": c.scheme } : {}),
    ...(c.os ? { "data-af-os": c.os } : {}),
    ...(id ? { "data-af-theme-id": id } : {}),
  });
  const base = tokensCss();

  // AntFabric is the empty theme: no id, no sheet, and resolving with it is resolving without one (the same frozen object).
  if (antfabric.id !== "") err(at, `the antfabric preset's id is "${antfabric.id}", not ""`);
  if (themeCss(antfabric) !== "") err(at, "themeCss(antfabric) is not empty");
  if (defineTheme({ name: "Anything", extends: null }).id !== "") err(at, "a theme with no overrides and no recipes has an id");
  // `extends` left out is `themes.neutral`; `extends: null` is the schema (`tokens.ts`); `themes.antfabric` is the schema's own look and stays the empty theme.
  {
    const left = defineTheme({ name: "Left out", brand: SAMPLE_TENANT.brand });
    const named = defineTheme({ name: "Left out", extends: themes.neutral, brand: SAMPLE_TENANT.brand });
    const schema = defineTheme({ name: "Left out", extends: null, brand: SAMPLE_TENANT.brand });
    const bare = defineTheme({ name: "Schema", extends: null });
    if (left.id !== named.id || left === named || left.id === schema.id) err(at, `a theme with no extends has id ${left.id}; extends neutral gives ${named.id} and extends null ${schema.id}`);
    if (defineTheme({ name: "Anything" }).id === "" || defineTheme({ name: "Anything" }).id !== defineTheme({ name: "Anything", extends: themes.neutral }).id) err(at, "a bare theme with no extends is not the same as one extending neutral (it carries neutral's sets and recipes, so it has an id)");
    if (defineTheme({ name: "Left out", extends: antfabric, brand: SAMPLE_TENANT.brand }).id !== schema.id) err(at, "a theme extending antfabric is not the one that starts from the schema (antfabric is the empty theme)");
    if (bare.id !== "" || themeCss(bare) !== "") err(at, "a theme that extends null and has nothing else has an id or a sheet");
    if (left.recipes.button === undefined) err(at, "a theme with no extends has none of neutral's recipes");
    if (schema.recipes.button !== undefined) err(at, "a theme that extends null has recipes it did not write");
    for (const c of contexts) {
      const o = { ...(c.os ? { os: c.os } : {}), web: true };
      if (resolveTokens(c.platform, c.scheme, { ...o, theme: left }) !== resolveTokens(c.platform, c.scheme, { ...o, theme: named })) err(at, `${where(c)}: resolveTokens with no extends is not the object it gives with extends: neutral`);
      const lines = diff(tokenValues(c.platform, c.scheme, c.os, left), tokenValues(c.platform, c.scheme, c.os, named));
      if (lines.length) err(at, `${where(c)}: tokenValues with no extends moved ${lines.slice(0, 3).join("; ")} from extends: neutral`);
      // `extends: null` with nothing else is the schema: the object resolveTokens gives with no theme, and its values.
      if (resolveTokens(c.platform, c.scheme, { ...o, theme: bare }) !== resolveTokens(c.platform, c.scheme, o)) err(at, `${where(c)}: extends: null is not what resolveTokens gives for the schema`);
      const moved = diff(tokenValues(c.platform, c.scheme, c.os, bare), tokenValues(c.platform, c.scheme, c.os));
      if (moved.length) err(at, `${where(c)}: tokenValues with extends: null moved ${moved.slice(0, 3).join("; ")} from the schema`);
    }
  }
  for (const c of contexts) {
    for (const web of [false, true]) {
      const opts = { ...(c.os ? { os: c.os } : {}), ...(web ? { web } : {}) };
      if (resolveTokens(c.platform, c.scheme, { ...opts, theme: antfabric }) !== resolveTokens(c.platform, c.scheme, opts)) err(at, `${where(c)}${web ? " web" : ""}: resolveTokens with antfabric is not the object it gives without a theme`);
    }
    const lines = diff(tokenValues(c.platform, c.scheme, c.os, antfabric), tokenValues(c.platform, c.scheme, c.os));
    if (lines.length) err(at, `${where(c)}: tokenValues with antfabric moved ${lines.slice(0, 3).join("; ")}`);
    // The cascade itself, against the base alone, so a mismatch below is the theme's and not the reader's.
    const plain = diff(cascade(base, attrsOf(c)), tokenValues(c.platform, c.scheme, c.os));
    if (plain.length) err(at, `${where(c)}: the base sheet cascades to ${plain.slice(0, 3).join("; ")}`);
  }

  // The shipped presets: each one's sheet, cascaded for every element the kit draws (and one with no data-af-theme, which is light),
  // is what `tokenValues` gives, and `resolveTokens` on the web path gives the same leaves, so a preset cannot drift between kits.
  for (const [presetName, preset] of Object.entries(themes))
    for (const c of contexts)
      for (const scheme of c.scheme === "light" ? [c.scheme, undefined] : [c.scheme]) {
        const want = tokenValues(c.platform, c.scheme, c.os, preset);
        const sheet = diff(cascade(`${base}\n${themeCss(preset)}`, attrsOf({ ...c, scheme }, preset.id)), want);
        if (sheet.length) err(at, `${where(c)}${scheme ? "" : " (no data-af-theme)"}: the base sheet and themeCss(${presetName}) cascade to ${sheet.slice(0, 4).join("; ")}`);
        if (!scheme) continue;
        const native = flat(resolveTokens(c.platform, c.scheme, { ...(c.os ? { os: c.os } : {}), web: true, theme: preset }));
        const drift = Object.entries(native).flatMap(([path, v]) => {
          const name = cssVarName(path);
          const css = want[name];
          return css === undefined || typeof v !== "string" || v === css ? [] : [`${name} is ${v} in resolveTokens, ${css} in the sheet`];
        });
        if (drift.length) err(at, `${where(c)}: resolveTokens(${presetName}) and tokenValues differ: ${drift.slice(0, 3).join("; ")}`);
      }

  // The fixture: one leaf per set, a brand and fonts, chosen so the precedence shows (the phone's own radius.card and Android's
  // switch must survive the theme's shared and mobile leaves), and a primitive the base sheet does not declare.
  const spare = Object.keys(primitiveMeta).find((p) => p.startsWith("raw.") && typeof primitiveAt(p) === "string" && !referencedPrimitives().includes(p));
  const fixtureInput: ThemeInput = {
    name: "Check fixture",
    extends: null,
    brand: { ...SAMPLE_TENANT.brand, fonts: { display: { family: "Fraunces", files: { semibold: "Fraunces-Medium", bold: "" } } } },
    fonts: { sans: "Inter", mono: "JetBrains Mono" },
    tokens: {
      shared: { radius: { card: 4, ...(spare ? { control: `{primitives.${spare}}` } : {}) } },
      schemes: { light: {
        color: {
          background: {
            page: "#fafafa",
          },
        },
      }, dark: {
        color: {
          text: {
            body: "#f4f4f5",
          },
        },
      } },
      profiles: { mobile: {
        size: {
          control: {
            md: 48,
          },
        },
        switch: {
          trackWidth: 40,
        },
      } },
      os: { android: {
        switch: {
          thumbSize: 22,
        },
      } },
    },
    recipes: { button: { root: { base: { radius: "$radius.pill" } } } },
  };
  const fixture = defineTheme(fixtureInput);
  const brand = fixtureInput.brand!;
  const files: Record<string, string> = {
    "font.file.sans.regular": "Inter-Regular",
    "font.file.sans.medium": "Inter-Medium",
    "font.file.sans.semibold": "Inter-SemiBold",
    "font.file.sans.bold": "Inter-Bold",
    "font.file.sans.extrabold": "Inter-ExtraBold",
    "font.file.display.regular": "Fraunces-Regular",
    "font.file.display.medium": "Fraunces-Medium",
    "font.file.display.semibold": "Fraunces-Medium",
    "font.file.display.bold": "",
    "font.file.display.extrabold": "Fraunces-ExtraBold",
  };
  /** What the fixture moves on one element, by dotted path, as a pixel count (`px`) or text. */
  const moves = (c: { platform: Platform; scheme: Scheme; os?: OS }, stack: boolean): Record<string, string | { px: number }> => {
    const out: Record<string, string | { px: number }> = {};
    for (const [path, v] of Object.entries(brandValues(brand, c.scheme))) if (!path.startsWith("font.")) out[path] = v!;
    if (c.platform !== "mobile") out["radius.card"] = { px: 4 }; // the phone's profile has its own radius.card, which beats a shared leaf
    if (spare) out["radius.control"] = { px: parseFloat(String(primitiveValue(spare))) };
    out[c.scheme === "light" ? "color.background.page" : "color.text.body"] = c.scheme === "light" ? "#fafafa" : "#f4f4f5";
    out["font.family.sans"] = stack ? `"Inter", ${tokens.shared.font.family.sans}` : "Inter";
    out["font.family.display"] = stack ? `"Fraunces", ${tokens.shared.font.family.display}` : "Fraunces";
    out["font.family.mono"] = stack ? `"JetBrains Mono", ${tokens.shared.font.family.mono}` : "JetBrains Mono";
    // Aliases follow their target: an ink control's hover is the brand, a medium action is a medium control, a chart's text is the sans.
    out["chart.fontFamily"] = out["font.family.sans"]!;
    if (out["color.background.brand.default"] !== undefined) out["color.background.inverseBrandHover"] = out["color.background.brand.default"]!;
    if (out["color.background.brand.default"] !== undefined) out["color.background.inverseSuccess"] = out["color.background.brand.default"]!;
    if (c.platform === "mobile") {
      Object.assign(out, files);
      out["size.control.md"] = { px: 48 };
      out["size.control.actionMd"] = { px: 48 };
      if (c.os !== "android") out["switch.trackWidth"] = { px: 40 }; // Android's own switch beats the theme's mobile leaf
      if (c.os === "android") out["switch.thumbSize"] = { px: 22 };
    }
    return out;
  };

  for (const c of contexts) {
    // The web's values.
    const values = { ...tokenValues(c.platform, c.scheme, c.os) };
    for (const [path, v] of Object.entries(moves(c, true))) values[cssVarName(path)] = typeof v === "string" ? v : `${v.px}px`;
    const lines = diff(tokenValues(c.platform, c.scheme, c.os, fixture), values);
    if (lines.length) err(at, `${where(c)}: tokenValues with the fixture: ${lines.slice(0, 4).join("; ")}`);
    // The web's sheet, cascaded for this element (and for one with no data-af-theme, which is light), is the web's values.
    for (const scheme of c.scheme === "light" ? [c.scheme, undefined] : [c.scheme]) {
      const sheet = diff(cascade(`${base}\n${themeCss(fixture)}`, attrsOf({ ...c, scheme }, fixture.id)), tokenValues(c.platform, c.scheme, c.os, fixture));
      if (sheet.length) err(at, `${where(c)}${scheme ? "" : " (no data-af-theme)"}: the base sheet and themeCss(fixture) cascade to ${sheet.slice(0, 4).join("; ")}`);
    }
    // The phone's tokens, natively and through React Native Web.
    for (const web of c.platform === "mobile" && c.os ? [false, true] : [true]) {
      const opts = { ...(c.os ? { os: c.os } : {}), ...(web ? { web } : {}) };
      const want = flat(resolveTokens(c.platform, c.scheme, opts));
      for (const [path, v] of Object.entries(moves(c, web))) want[path] = typeof v === "string" ? v : v.px;
      const got = resolveTokens(c.platform, c.scheme, { ...opts, theme: fixture });
      const wrong = diff(flat(got), want);
      if (wrong.length) err(at, `${where(c)}${web ? " web" : ""}: resolveTokens with the fixture: ${wrong.slice(0, 4).join("; ")}`);
      if (!Object.isFrozen(got)) err(at, `${where(c)}: resolved themed tokens are not frozen`);
      if (resolveTokens(c.platform, c.scheme, { ...opts, theme: defineTheme(fixtureInput) }) !== got) err(at, `${where(c)}: the same theme built twice did not give the same object (memoised by id)`);
    }
  }

  // The sheet: every selector scoped by the theme's id, never :root, and the leaves it should hold.
  const sheet = themeCss(fixture);
  const scope = `[data-af-theme-id="${fixture.id}"]`;
  for (const [, selectors] of sheet.matchAll(/([^{}]+)\{/g))
    for (const sel of selectors!.split(",")) if (!sel.trim().endsWith(scope) || sel.includes(":root")) err(at, `themeCss(fixture) has a selector not scoped by ${scope}: ${sel.trim()}`);
  for (const decl of ["--af-radius-card:4px", "--af-size-control-md:48px", "--af-switch-thumb-size:22px", `--af-color-background-brand-default:${brand.primary}`, "--af-font-file-display-bold:;", "--af-switch-track-width:36px"])
    if (!sheet.includes(decl)) err(at, `themeCss(fixture) does not hold ${decl}`);
  if (spare && !sheet.includes(`${primitiveVar(spare)}:${String(primitiveValue(spare))}`)) err(at, `themeCss(fixture) does not declare ${primitiveVar(spare)}, which its radius.control reads and the base sheet does not declare`);
  if (themeCss(defineTheme({ name: "Recipes only", extends: null, recipes: fixtureInput.recipes })) !== "") err(at, "a theme with recipes and no tokens has a sheet");

  // The web root: a theme writes `data-af-theme-id` on the root and its sheet next to the kit's, the empty one neither, and
  // a provider with no theme of its own inside a themed root draws in the root's.
  {
    const root = defineTheme({ name: "fixture-root", extends: null, tokens: { shared: {
      radius: {
        control: 6,
      },
    } } });
    // React hoists same-precedence styles into one `<style data-href="antfabric-ui <id>">`, their texts one after the other (the kit's first).
    const styles = (html: string) => [...html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/g)].map((m) => ({ attrs: m[1]!, text: m[2]! }));
    const seen: string[] = [];
    const Probe = () => {
      seen.push(ReactKit.usePlatform().theme.id);
      return null;
    };
    const themed = renderToString(createElement(ReactKit.AntFabricRoot, { theme: root, children: createElement(ReactKit.AntFabricProvider, { children: createElement(Probe) }) }));
    if (!themed.includes(`data-af-theme-id="${root.id}"`)) err(at, `AntFabricRoot with a theme does not write data-af-theme-id="${root.id}"`);
    if (!/<div data-af-platform="web"[^>]*data-af-theme-id=/.test(themed)) err(at, "AntFabricRoot with a theme does not write data-af-theme-id on its root element");
    const sheet = styles(themed);
    if (!sheet.some((x) => x.text.endsWith(themeCss(root)) && x.attrs.includes(`antfabric-ui-${root.id}`))) err(at, "AntFabricRoot with a theme does not render a <style> whose text is themeCss(theme)");
    if (!sheet.some((x) => x.text.startsWith(tokensCss()))) err(at, "AntFabricRoot with a theme does not put the kit's own sheet first");
    if (seen[0] !== root.id) err(at, "a provider inside a themed root did not take the root's theme from context");
    const bare = renderToString(createElement(ReactKit.AntFabricRoot, { theme: antfabric, children: "x" }));
    if (bare.includes("data-af-theme-id") || styles(bare).length !== 1 || styles(bare)[0]!.attrs.includes("antfabric-ui-")) err(at, "AntFabricRoot with antfabric writes a data-af-theme-id or a theme sheet");
    // With no theme the kit draws `neutral`: the same markup as passing it, and a provider with no root at all reads it from the context default.
    const plain = renderToString(createElement(ReactKit.AntFabricRoot, { children: "x" }));
    if (plain !== renderToString(createElement(ReactKit.AntFabricRoot, { theme: themes.neutral, children: "x" }))) err(at, "AntFabricRoot with no theme is not the same markup as with neutral");
    if (!plain.includes(`data-af-theme-id="${themes.neutral.id}"`)) err(at, "AntFabricRoot with no theme does not write neutral's data-af-theme-id");
    const loose = [] as string[];
    const Loose = () => (loose.push(ReactKit.usePlatform().theme.id), null);
    // A provider with no theme and no root above it draws `neutral` on a page whose sheet and attributes are not neutral's (a host that ships only
    // `tokensCss() + kitCss`), so in development it says so, once; with a theme given, under a root, or under a provider that was given one, it is quiet.
    // `css={false}` with no theme is the same host.
    const said: string[] = [];
    const warn = console.warn;
    console.warn = (...a: unknown[]) => void said.push(a.map(String).join(" "));
    try {
      renderToString(createElement(Loose));
      renderToString(createElement(ReactKit.AntFabricProvider, { children: createElement(Loose) }));
      renderToString(createElement(ReactKit.AntFabricProvider, { children: createElement(Loose) }));
      const [first, second] = [said.filter((m) => m.includes("AntFabricProvider has no theme")).length, said.length];
      renderToString(createElement(ReactKit.AntFabricProvider, { theme: root, children: createElement(ReactKit.AntFabricProvider, { children: createElement(Loose) }) }));
      renderToString(createElement(ReactKit.AntFabricRoot, { children: createElement(ReactKit.AntFabricProvider, { children: createElement(Loose) }) }));
      if (first !== 1) err(at, `an AntFabricProvider with no theme and no root warned ${first} times over two renders, not once`);
      if (said.length !== second) err(at, "an AntFabricProvider under a root, or under a provider given a theme, warned of having no theme");
      renderToString(createElement(ReactKit.AntFabricRoot, { theme: root, css: false, children: "x" }));
      if (said.length !== second) err(at, "AntFabricRoot css={false} with a theme warned");
      renderToString(createElement(ReactKit.AntFabricRoot, { css: false, children: "x" }));
      renderToString(createElement(ReactKit.AntFabricRoot, { css: false, children: "x" }));
      if (said.length !== second + 1 || !said[said.length - 1]!.includes("css={false}")) err(at, `AntFabricRoot css={false} with no theme did not warn exactly once (${said.length - second} warnings)`);
    } finally {
      console.warn = warn;
    }
    if (loose.slice(0, 3).some((id) => id !== themes.neutral.id) || loose.length < 3) err(at, `usePlatform().theme with no root, and under a provider with no theme, is ${loose.join(", ")}, not neutral's ${themes.neutral.id}`);
    // A theme is a theme object: "dark" is a scheme, and passed as a theme it would draw light AntFabric with a sheet named after `undefined`.
    for (const [what, make] of [
      ["AntFabricRoot", () => createElement(ReactKit.AntFabricRoot, { theme: "dark" as never, children: "x" })],
      ["AntFabricProvider", () => createElement(ReactKit.AntFabricProvider, { theme: "dark" as never, children: "x" })],
      ["ThemeProvider", () => createElement(NativeKit.ThemeProvider, { theme: "dark" as never, children: null })],
      ["rootAttrs", () => createElement(() => (ReactKit.rootAttrs({ theme: "dark" as never }), null))],
    ] as const) {
      let message = "";
      try {
        renderToString(make());
      } catch (e) {
        message = (e as Error).message;
      }
      if (!message.includes("theme takes a theme from defineTheme; light or dark is `scheme`")) err(at, `${what} with theme="dark" ${message ? `threw "${message}"` : "did not throw"}, not "theme takes a theme from defineTheme; light or dark is \`scheme\`"`);
    }
    // `rootAttrs` is the root's attributes, for a host without the root: each one is on the root element, and the empty theme has no theme id.
    const attrs = ReactKit.rootAttrs({ platform: "desktop", os: "mac", scheme: "dark", theme: root });
    const desktop = renderToString(createElement(ReactKit.AntFabricRoot, { platform: "desktop", os: "mac", scheme: "dark", theme: root, children: "x" }));
    for (const [k, v] of Object.entries(attrs)) if (!desktop.includes(`${k}="${v}"`)) err(at, `rootAttrs() has ${k}="${v}", which AntFabricRoot does not write`);
    if (Object.keys(attrs).length !== 4 || attrs["data-af-theme-id"] !== root.id) err(at, `rootAttrs() is ${JSON.stringify(attrs)}, not platform, scheme, os and the theme id`);
    if ("data-af-theme-id" in ReactKit.rootAttrs({ theme: antfabric }) || "data-af-os" in ReactKit.rootAttrs({ theme: antfabric })) err(at, "rootAttrs() for the empty theme and no os writes a data-af-theme-id or a data-af-os");
  }

  // Ids: the same input is the same id, written in any key order; a value changes it; a parent's sets carry over.
  const reorder = (v: unknown): unknown =>
    v && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, reorder(x)])) : v;
  if (!/^check-fixture-[0-9a-f]{8}$/.test(fixture.id)) err(at, `the fixture's id is "${fixture.id}", not check-fixture-<8 hex digits>`);
  if (defineTheme(reorder(fixtureInput) as ThemeInput).id !== fixture.id) err(at, "the fixture written in another key order has another id");
  if (defineTheme({ ...fixtureInput, tokens: { ...fixtureInput.tokens, shared: {
    radius: {
      card: 5,
    },
  } } }).id === fixture.id) err(at, "a changed value kept the fixture's id");
  if (defineTheme({ ...fixtureInput, recipes: { button: { root: { base: { radius: "$radius.card" } } } } }).id === fixture.id) err(at, "a changed recipe kept the fixture's id");
  // Pinned, so a change to the hash or the canonical form shows: an id must not move between runs, machines or releases.
  const pinned = defineTheme({ name: "Pinned", extends: null, tokens: { shared: {
    radius: {
      card: 4,
    },
  }, schemes: { dark: {
    color: {
      background: {
        page: "#101010",
      },
    },
  } } } }).id;
  if (pinned !== "pinned-036d6c24") err(at, `the pinned theme's id is ${pinned}, not pinned-036d6c24: the id of every theme a product has shipped would move`);
  const child = defineTheme({ name: "Child", extends: fixture, brand: { primary: "#f2c94c" }, tokens: { profiles: { mobile: {
    size: {
      control: {
        md: 50,
      },
    },
  } } } });
  const grandchild = defineTheme({ name: "Grandchild", extends: child, brand: { primary: "#0f766e" } });
  const kid = flat(resolveTokens("mobile", "light", { os: "ios", theme: child })) as Record<string, unknown>;
  if (kid["size.control.md"] !== 50 || kid["radius.control"] !== flat(resolveTokens("mobile", "light", { os: "ios", theme: fixture }))["radius.control"] || kid["font.family.sans"] !== "Inter")
    err(at, `a child theme did not keep its parent's leaves under its own: control.hMd ${String(kid["size.control.md"])}, font.sans ${String(kid["font.family.sans"])}`);
  if (kid["color.text.onBrand"] !== "#0e1828") err(at, `a light brand primary in a child theme gives fg.onBrand ${String(kid["color.text.onBrand"])}, not ink`);
  if ((flat(resolveTokens("mobile", "light", { os: "ios", theme: grandchild })) as Record<string, unknown>)["color.text.onBrand"] !== "#ffffff") err(at, "a dark brand primary over a parent's light one kept the parent's ink fg.onBrand");
  // A brand.default the theme writes as hsl() is read too, and one nothing can read takes white, never the schema's ink.
  for (const [fill, want] of [["hsl(243 47% 20%)", "#ffffff"], ["hsl(50 95% 60%)", "#0e1828"], ["hsl(0.5turn 80% 25%)", "#ffffff"], ["oklch(0.3 0.1 260)", "#ffffff"]] as const) {
    const got = defineTheme({ name: "Fill", extends: null, tokens: { schemes: { light: {
      color: {
        background: {
          brand: {
            default: fill,
          },
        },
      },
    } } } }).sets.schemes.light?.["color.text.onBrand"];
    if (got !== want) err(at, `brand.default ${fill} gives fg.onBrand ${String(got)}, not ${want}`);
  }
  if ((child.recipes as Record<string, unknown>).button === undefined) err(at, "a child theme dropped its parent's recipes");

  // Frozen all the way down, without freezing what the caller passed.
  const frozen = (v: unknown): boolean => typeof v !== "object" || v === null || (Object.isFrozen(v) && Object.values(v).every(frozen));
  if (!frozen(fixture)) err(at, "the fixture theme is not frozen all the way down");
  if (Object.isFrozen(fixtureInput.recipes) || Object.isFrozen(fixtureInput.tokens)) err(at, "defineTheme froze its input");

  // A path the schema does not have throws, naming the theme, the layer and the path.
  throws("a misspelt shared path", () => defineTheme({ name: "Typo", extends: null, tokens: { shared: {
    radius: {
      crad: 4,
    },
  } as never } }), ["Typo", "tokens.shared", "radius.crad"]);
  throws("a shared path in an OS set", () => defineTheme({ name: "Typo", extends: null, tokens: { os: { android: {
    font: {
      family: {
        sans: "Inter",
      },
    },
  } } as never } }), ["Typo", "tokens.os.android", "font.family.sans"]);
  throws("a group given a value", () => defineTheme({ name: "Typo", extends: null, tokens: { shared: {
    radius: 4,
  } as never } }), ["Typo", "tokens.shared", "radius"]);
  throws("a web path on the phone's font files", () => defineTheme({ name: "Typo", extends: null, tokens: { profiles: { web: {
    font: {
      file: {
        sans: {
          regular: "Inter",
        },
      },
    },
  } } as never } }), ["Typo", "tokens.profiles.web", "font.file.sans.regular"]);
  throws("a reference to no primitive", () => defineTheme({ name: "Typo", extends: null, tokens: { shared: {
    radius: {
      card: "{primitives.raw.nope}",
    },
  } } }), ["Typo", "tokens.shared", "radius.card"]);
  throws("a scheme that does not exist", () => defineTheme({ name: "Typo", extends: null, tokens: { schemes: { dim: {} } as never } }), ["Typo", "dim"]);
  throws("a value that breaks out of its declaration", () => defineTheme({ name: "Typo", extends: null, tokens: { shared: {
    radius: {
      card: "4px;}body{display:none",
    },
  } } }), ["Typo", "radius.card"]);
  throws("a bad brand colour", () => defineTheme({ name: "Typo", extends: null, brand: { primary: "teal" } }), ["Typo", "brand"]);
  throws("a bad mono family", () => defineTheme({ name: "Typo", extends: null, fonts: { mono: "Mono; color: red" } }), ["Typo", "fonts"]);
  // A hand-picked brand colour is a colour: hex, rgb() or hsl(), never a url or a word, naming the theme and the field.
  for (const field of ["soft", "softHover", "onSoft", "tint"] as const) {
    throws(`a brand ${field} that is a url`, () => defineTheme({ name: "Typo", extends: null, brand: { [field]: { light: "url(https://x)", dark: "#000" } } }), ["Typo", "brand", `brand.${field}.light`]);
    throws(`a brand ${field} that is a word`, () => defineTheme({ name: "Typo", extends: null, brand: { [field]: { light: "#000", dark: "teal" } } }), ["Typo", "brand", `brand.${field}.dark`]);
  }
  for (const ok of ["#fde8e8", "#fde8e880", "rgba(159,166,255,.14)", "rgb(0 0 0 / 0.1)", "hsl(210 40% 96%)", "hsla(210, 40%, 96%, .5)"])
    defineTheme({ name: "Fine", extends: null, brand: { soft: { light: ok, dark: ok }, softHover: { light: ok, dark: ok }, onSoft: { light: ok, dark: ok }, tint: { light: ok, dark: ok } } });
  // A length the phone reads as a number, given in a unit React Native has none for, throws when the phone's tokens are resolved (the web keeps it).
  for (const [what, value] of [
    ["a rem", "0.5rem"],
    ["an em", "1em"],
    ["a percentage", "10%"],
    ["a calc", "calc(4px + 2px)"],
  ] as const) {
    const remTheme = defineTheme({ name: "Rem", extends: null, tokens: { shared: {
      radius: {
        card: value,
      },
    }, profiles: { mobile: {
      radius: {
        card: value,
      },
    } } } });
    throws(`${what} on the phone`, () => resolveTokens("mobile", "light", { os: "ios", theme: remTheme }), ["Rem", "radius.card", value]);
    resolveTokens("web", "light", { theme: remTheme });
  }
  if ((flat(resolveTokens("mobile", "light", { os: "ios", theme: defineTheme({ name: "Round", extends: null, tokens: { profiles: { mobile: {
    radius: {
      card: "50%",
    },
  } } } }) })) as Record<string, unknown>)["radius.card"] !== 9999)
    err(at, "a theme's 50% radius on the phone is not the circle radius 9999");
  // A value that a stylesheet reads past its declaration: an escaped brace swallows every later block, a comment or an unclosed quote,
  // parenthesis or bracket does the same. Each throws naming the theme, the layer, the path and the character.
  for (const [what, value, ch] of [
    ["a trailing backslash", "red\\", "backslash"],
    ["a comment opener", "red /*", "/*"],
    ["a comment closer", "red */ blue", "*/"],
    ["a lone double quote", 'red "', '"'],
    ["a lone single quote", "red '", "'"],
    ["an unclosed parenthesis", "rgb(0 0 0", "("],
    ["an unclosed bracket", "a[b", "["],
    ["a stray closing parenthesis", "red)", ")"],
    ["a newline", "red\nblue", "U+000A"],
    ["a carriage return", "red\rblue", "U+000D"],
    ["a tab", "red\tblue", "U+0009"],
    ["a delete character", "red\u007f", "U+007F"],
    ["a url", "url(https://x.test/a.png)", "url("],
    ["an uppercase url with a space", "URL (https://x.test/a.png)", "url("],
    ["an image-set", "image-set(\"https://x.test/a.png\" 1x)", "image-set("],
    ["a -webkit-image-set", "-webkit-image-set(\"https://x.test/a.png\" 1x)", "-webkit-image-set("],
    ["an image", "image(\"https://x.test/a.png\")", "image("],
    ["a src", "src(\"https://x.test/a.png\")", "src("],
    ["an element", "element(#logo)", "element("],
    ["a cross-fade", "cross-fade(red, blue)", "cross-fade("],
    ["an at-sign", "@import", "@"],
    ["an important", "red !important", "!"],
  ] as const) {
    throws(`a value with ${what}`, () => defineTheme({ name: "Typo", extends: null, tokens: { schemes: { light: {
      color: {
        text: {
          body: value,
        },
      },
    } } } }), ["Typo", "tokens.schemes.light", "color.text.body", ch]);
    throws(`a sans family with ${what}`, () => defineTheme({ name: "Typo", extends: null, fonts: { sans: `Foo${value}` } }), ["Typo", "fonts", "Foo"]);
    throws(`a mono family with ${what}`, () => defineTheme({ name: "Typo", extends: null, fonts: { mono: `Foo${value}` } }), ["Typo", "fonts", "mono"]);
    throws(`a brand family with ${what}`, () => defineTheme({ name: "Typo", extends: null, brand: { fonts: { display: `Foo${value}` } } }), ["Typo", "brand"]);
  }
  // Values the kit's own tokens hold (a font stack with quotes, a function with a slash, a shadow with commas) still pass.
  for (const ok of ['"Inter", ui-sans-serif', "rgb(0 0 0 / 0.1)", "0 1px 2px rgb(0 0 0 / 0.1), 0 0 0 1px #fff", "calc(1px + (2px * 3))"])
    defineTheme({ name: "Fine", extends: null, tokens: { schemes: { light: {
      color: {
        text: {
          body: ok,
        },
      },
    } } } });
  // Only a theme `defineTheme` built reaches a sheet, a value map or the phone's tokens: a theme parsed from JSON or built by hand
  // (here, one whose value would close its block and open another) is refused with a message that sends it back through defineTheme.
  const forged = JSON.parse(JSON.stringify({ ...fixture, id: "evil-1", sets: { shared: {}, schemes: { light: {
    color: {
      text: {
        body: "red}body{display:none",
      },
    },
  } }, profiles: {}, os: {} } })) as Theme;
  for (const [what, call] of [
    ["themeCss", () => themeCss(forged)],
    ["tokenValues", () => tokenValues("web", "light", undefined, forged)],
    ["resolveTokens", () => resolveTokens("web", "light", { theme: forged })],
    ["themeCss of a copy of a built theme", () => themeCss({ ...fixture })],
    ["themeCss of an empty id by hand", () => themeCss({ id: "", name: "x", sets: { shared: {}, schemes: {}, profiles: {}, os: {} }, recipes: {} })],
  ] as const)
    throws(`${what} given a theme defineTheme did not build`, call, ["defineTheme"]);

  // The phone's provider takes a theme: what a component reads through `useTheme()` is the theme's tokens, the default is
  // `neutral` (the very object `resolveTokens` gives, with or without a provider), a nested provider takes its parent's theme, and a
  // theme built inline on every render keeps the one `t`.
  const web = RN.OS === "web";
  const probe = (theme: Theme | undefined, nested?: boolean) => {
    let seen: ReturnType<typeof NativeKit.useTheme> | undefined;
    const Probe = () => ((seen = NativeKit.useTheme()), null);
    const inner = createElement(NativeKit.ThemeProvider, { os: "ios", theme: nested ? undefined : theme, children: createElement(Probe) });
    renderToString(nested ? createElement(NativeKit.ThemeProvider, { os: "ios", theme, children: inner }) : inner);
    return seen!;
  };
  const phoneFixture = defineTheme({ name: "fixture-phone", extends: null, tokens: { profiles: { mobile: {
    size: {
      control: {
        md: 48,
      },
    },
  } } } });
  const themed = probe(phoneFixture);
  if (themed.t.size.control.md !== 48) err(at, `ThemeProvider with a theme: t.size.control.md is ${themed.t.size.control.md}, not 48`);
  if (themed.theme.id !== phoneFixture.id) err(at, `ThemeProvider with a theme: useTheme().theme.id is "${themed.theme.id}", not "${phoneFixture.id}"`);
  if (probe(phoneFixture, true).theme.id !== phoneFixture.id) err(at, "a nested ThemeProvider with no theme did not take its parent's");
  const plain = probe(undefined);
  const neutralT = resolveTokens("mobile", "light", { os: "ios", web, theme: themes.neutral });
  if (plain.theme.id !== themes.neutral.id || plain.t !== neutralT) err(at, "ThemeProvider with no theme is not neutral: t is not the object resolveTokens gives with it");
  if (probe(themes.neutral).t !== plain.t) err(at, "ThemeProvider with neutral did not give the same t as with no theme");
  const antfabricProbe = probe(antfabric);
  if (antfabricProbe.theme.id !== "" || antfabricProbe.t !== resolveTokens("mobile", "light", { os: "ios", web }) || antfabricProbe.t === plain.t) err(at, "ThemeProvider with antfabric is not the object resolveTokens gives without a theme, or is neutral's");
  let bare: ReturnType<typeof NativeKit.useTheme> | undefined;
  renderToString(createElement(() => ((bare = NativeKit.useTheme()), null)));
  // (By value: the memo holds 64 objects and has long dropped the one the context default was built from.)
  if (bare?.theme.id !== themes.neutral.id || diff(flat(bare.t), flat(resolveTokens("mobile", "light", { os: bare.os, web, theme: themes.neutral }))).length) err(at, "useTheme() with no provider at all is not neutral's");
  if (probe(defineTheme({ name: "fixture-phone", extends: null, tokens: { profiles: { mobile: {
    size: {
      control: {
        md: 48,
      },
    },
  } } } })).t !== themed.t) err(at, "a theme built twice gave the provider two different t");

  // `font()` reads its file names from the `t` it is given: `""` is the system font, so no family and the weight by number.
  const system = defineTheme({
    name: "fixture-system-font",
    extends: null,
    tokens: { profiles: { mobile: {
      font: {
        file: {
          sans: {
            regular: "",
            medium: "",
            semibold: "",
            bold: "",
            extrabold: "",
          },
          display: {
            regular: "",
            medium: "",
            semibold: "",
            bold: "",
            extrabold: "",
          },
        },
      },
    } } },
  });
  const systemT = probe(system).t;
  const asIos = (fn: () => void) => {
    const was = RN.OS;
    (RN as { OS: string }).OS = "ios";
    try {
      fn();
    } finally {
      (RN as { OS: string }).OS = was;
    }
  };
  asIos(() => {
    for (const [weight, n] of [["regular", 400], ["semibold", 600], ["bold", 700]] as const)
      for (const face of ["sans", "display"] as const) {
        const f = NativeKit.font(weight, face, systemT);
        if ("fontFamily" in f || f.fontWeight !== n) err(at, `font("${weight}", "${face}") with a system-font theme is ${JSON.stringify(f)}, not no family and fontWeight ${n}`);
      }
    const kit = NativeKit.font("semibold", "sans", antfabricProbe.t);
    if (kit.fontFamily !== "Geist-SemiBold" || "fontWeight" in kit) err(at, `font("semibold") with the antfabric theme is ${JSON.stringify(kit)}, not Geist-SemiBold`);
    const geist = NativeKit.font("semibold", "sans", plain.t);
    if (geist.fontFamily !== "Geist-SemiBold" || "fontWeight" in geist) err(at, `font("semibold") with no theme is ${JSON.stringify(geist)}, not Geist-SemiBold (neutral's)`);
  });
}

/* ---------- the 2.0 vocabulary ---------- */

/**
 * The 2.0 vocabulary (`packages/core/src/semantic.ts`) and what is generated from it (`pnpm check semantic`, and part of `tokens`):
 *   - theme.css, semantic.json and tw-merge-config.ts equal what `pnpm tokens:build` writes now;
 *   - every name maps to a current token (not a renamed one), and no two names are one variable;
 *   - semantic.json's references all name a token in tokens.json;
 *   - the base sheet, a preset's `themeCss` and the aliases, cascaded for every element the kit draws, give each name its 1.2 token's value
 *     (`tokenValues`), and a `neutral` root nested in an `antfabric` one gives `--primary` neutral's value (with a control: the same aliases
 *     declared only on the outer root carry antfabric's coral in, which is the bug this guards against);
 *   - `semanticVars` equals `resolveTokens` for every name on every profile × scheme × OS × theme (antfabric, neutral, a brand), and the
 *     web's values agree with the sheet's;
 *   - theme.css compiles with Tailwind: each name's utility exists and reads its variable, Tailwind's default palette and scales do not,
 *     and every variant matches its attribute (and the forced states their `data-af-force`);
 *   - `cn()` in both kits merges the vocabulary's classes, and `defineVariants` draws and refuses as `variants.ts` says.
 */
async function checkSemantic() {
  const at = "semantic";
  const root = repoRoot();
  const read = (p: string) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : "");
  const Dtcg = await import("@antfabric/ui-core/dtcg");
  for (const [path, text] of [
    ["packages/core/theme.css", Dtcg.themeCssText()],
    ["packages/core/native.css", Dtcg.nativeCssText()],
    ["packages/core/semantic.json", Dtcg.semanticJsonText()],
    ["packages/core/src/tw-merge-config.ts", Dtcg.twMergeConfigText()],
  ] as const)
    if (read(path) !== text) err(path, `${read(path) ? "is stale" : "is missing"}: run \`pnpm tokens:build\` and commit it`);

  const entries = Core.semanticEntries();
  const vars = new Set<string>();
  for (const e of entries) {
    if (!TOKENS.has(e.source)) err(at, `${e.cssVar} is ${e.source}, which is not a token`);
    if (Core.isDeprecatedPath(e.source)) err(at, `${e.cssVar} is ${e.source}, a renamed token: name ${Core.canonicalPath(e.source)}`);
    if (vars.has(e.cssVar)) err(at, `${e.cssVar} is declared twice`);
    vars.add(e.cssVar);
  }
  {
    const doc = JSON.parse(read("packages/core/tokens.json")) as Record<string, unknown>;
    const has = (path: string) => path.split(".").reduce<unknown>((n, k) => (n && typeof n === "object" ? (n as Record<string, unknown>)[k] : undefined), doc);
    const sem = JSON.parse(read("packages/core/semantic.json") || "{}") as Record<string, Record<string, { $value?: string }>>;
    for (const [group, leaves] of Object.entries(sem)) {
      if (group.startsWith("$")) continue;
      for (const [name, leaf] of Object.entries(leaves)) {
        const ref = typeof leaf.$value === "string" ? /^\{(.+)\}$/.exec(leaf.$value)?.[1] : undefined;
        const target = ref ? has(ref) : undefined;
        if (!target || typeof target !== "object" || !("$value" in target)) err("packages/core/semantic.json", `${group}.${name} points at ${leaf.$value}, which tokens.json does not declare`);
      }
    }
  }

  // The browser's answer down a chain of elements, outermost first: each element's own declarations (most specific, then last, wins),
  // a `var()` in one worked out with that element's values, everything else inherited from its parent.
  type Rule = { sels: { attrs: [string, string | undefined][]; spec: number }[]; decls: [string, string][] };
  const parse = (css: string): Rule[] =>
    [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
      sels: selectors!.split(",").map((sel) => {
        const parts = [...sel.trim().matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
        if (parts.map((m) => m[0]).join("") !== sel.trim()) throw new Error(`cascade: cannot read the selector ${sel}`);
        return { attrs: parts.map(([, k, v]) => [k!, v] as [string, string | undefined]), spec: parts.length };
      }),
      decls: body!.split(";").filter((d) => d.includes(":")).map((d) => [d.slice(0, d.indexOf(":")), d.slice(d.indexOf(":") + 1)] as [string, string]),
    }));
  const chain = (rules: Rule[], elements: Record<string, string>[]): Map<string, string> => {
    let parent = new Map<string, string>();
    for (const attrs of elements) {
      const won = new Map<string, { spec: number; value: string }>();
      for (const rule of rules) {
        const spec = Math.max(-1, ...rule.sels.map((s) => (s.attrs.every(([k, v]) => k in attrs && (v === undefined || attrs[k] === v)) ? s.spec : -1)));
        if (spec < 0) continue;
        for (const [name, value] of rule.decls) if (spec >= (won.get(name)?.spec ?? -1)) won.set(name, { spec, value });
      }
      const inherited = parent;
      const done = new Map<string, string>();
      const value = (name: string, depth: number): string | undefined => {
        if (done.has(name)) return done.get(name);
        const own = won.get(name);
        if (!own) return inherited.get(name);
        const v = depth > 12 ? own.value : own.value.replace(/var\((--[\w-]+)\)/g, (all, ref: string) => value(ref, depth + 1) ?? all);
        done.set(name, v);
        return v;
      };
      const out = new Map(inherited);
      for (const name of won.keys()) out.set(name, value(name, 0)!);
      parent = out;
    }
    return parent;
  };
  const schemes: Scheme[] = ["light", "dark"];
  const contexts = PLATFORMS.flatMap((platform) => schemes.flatMap((scheme) => [undefined, ...PLATFORM_OS[platform]].map((os) => ({ platform, scheme, os }))));
  const attrsOf = (c: { platform: Platform; scheme: Scheme; os?: OS }, id?: string): Record<string, string> => ({
    "data-af-platform": c.platform,
    "data-af-theme": c.scheme,
    ...(c.os ? { "data-af-os": c.os } : {}),
    ...(id ? { "data-af-theme-id": id } : {}),
  });
  const aliases = Core.semanticCss();
  const base = tokensCss();
  const brand = defineTheme({ name: "Semantic check brand", brand: { primary: "#0f766e" } });
  const probes: [string, Theme][] = [["antfabric", antfabric], ["neutral", themes.neutral], ["brand", brand]];
  for (const [name, theme] of probes) {
    const rules = parse(`${base}\n${themeCss(theme)}\n${aliases}`);
    for (const c of contexts) {
      const got = chain(rules, [attrsOf(c, theme.id)]);
      const want = tokenValues(c.platform, c.scheme, c.os, theme);
      const wrong = entries.filter((e) => got.get(e.cssVar) !== want[cssVarName(e.source)]).map((e) => `${e.cssVar} is ${got.get(e.cssVar)}, ${e.source} is ${want[cssVarName(e.source)]}`);
      if (wrong.length) err(at, `${name} ${c.platform}/${c.scheme}/${c.os ?? "-"}: the sheet cascades to ${wrong.slice(0, 3).join("; ")}`);
    }
  }
  {
    // A neutral root inside an antfabric one: the aliases are worked out again on the inner root.
    const rules = parse(`${base}\n${themeCss(themes.neutral)}\n${aliases}`);
    const outer = attrsOf({ platform: "web", scheme: "light" });
    const inner = attrsOf({ platform: "web", scheme: "light" }, themes.neutral.id);
    const want = tokenValues("web", "light", undefined, themes.neutral)[cssVarName("color.background.brand.default")];
    const coral = tokenValues("web", "light")[cssVarName("color.background.brand.default")];
    const got = chain(rules, [outer, inner]).get("--primary");
    if (want === coral) err(at, "the nested-theme test is void: neutral's primary is antfabric's");
    if (got !== want) err(at, `a neutral root nested in an antfabric one gives --primary ${got}, not neutral's ${want}`);
    // The control: the aliases declared on the outer root only (as `:root` would) carry the outer value in, and the test sees it.
    const rootOnly = parse(`${base}\n${themeCss(themes.neutral)}\n${aliases.replace(Core.SEMANTIC_SCOPE, "[data-af-outer]")}`);
    const leaked = chain(rootOnly, [{ ...outer, "data-af-outer": "" }, inner]).get("--primary");
    if (leaked !== coral) err(at, `the control did not leak: aliases on the outer root only give the nested root --primary ${leaked}, expected antfabric's ${coral}`);
  }

  // The phone's values, and the web's against the sheet.
  for (const [name, theme] of probes)
    for (const c of contexts) {
      const opts = { ...(c.os ? { os: c.os } : {}), theme };
      const sv = Core.semanticVars(c.platform, c.scheme, opts);
      const t = resolveTokens(c.platform, c.scheme, opts) as unknown as Record<string, unknown>;
      const css = tokenValues(c.platform, c.scheme, c.os, theme);
      const webVars = Core.semanticVars(c.platform, c.scheme, { ...opts, web: true });
      for (const e of entries) {
        const want = e.source.split(".").reduce<unknown>((n, k) => (n && typeof n === "object" ? (n as Record<string, unknown>)[k] : undefined), t);
        if (sv[e.cssVar] !== want) err(at, `${name} ${c.platform}/${c.scheme}/${c.os ?? "-"}: semanticVars gives ${e.cssVar} ${String(sv[e.cssVar])}, resolveTokens ${String(want)}`);
        const w = webVars[e.cssVar]!;
        const sheet = css[cssVarName(e.source)]!;
        if (typeof w === "number" ? w !== (sheet === "50%" ? 9999 : parseFloat(sheet)) : w !== sheet) err(at, `${name} ${c.platform}/${c.scheme}/${c.os ?? "-"}: semanticVars (web) gives ${e.cssVar} ${w}, the sheet ${sheet}`);
      }
    }

  // Tailwind: the vocabulary compiles, and nothing else does.
  const { compile } = await import("@tailwindcss/node");
  const entry = `@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities);\n${read("packages/core/theme.css")}`;
  const compiler = await compile(entry, { base: fileURLToPath(new URL("../", import.meta.url)), onDependency: () => {} });
  const want = new Map<string, string>();
  for (const e of entries) {
    const v = e.theme ? e.theme[1] : `var(${e.cssVar})`;
    want.set(e.utility, `${want.get(e.utility) ?? ""}|${v}`);
    if (e.kind === "width") want.set(`max-w-${e.name}`, `|var(${e.cssVar})`);
    if (e.kind === "color") (want.set(`text-${e.name}`, `|var(${e.cssVar})`), want.set(`border-${e.name}`, `|var(${e.cssVar})`));
    if (e.kind === "size") want.set(`size-${e.name}`, `|var(${e.cssVar})`);
  }
  const absent = ["bg-red-500", "text-zinc-900", "text-sm", "font-serif", "shadow-lg", "rounded-lg", "ease-in", "max-w-md", "sm:p-2", "blur-sm", "leading-tight", "animate-spin", "max-w-prose-x"];
  const variantProbe = Object.keys(Dtcg.VARIANTS).map((v) => `${v}:bg-primary`);
  const out = compiler.build([...want.keys(), ...absent, ...variantProbe]);
  // Every rule whose selector names the class, with its selector, joined: Tailwind 4.1 nested a variant's selectors inside the class's rule,
  // 4.3 writes them flat (`[data-af-platform="desktop"] .desktop\:bg-primary, .desktop\:bg-primary[…] {`) and splits `hover:` in two rules.
  const blockOf = (cls: string) => {
    const name = `.${cls.replace(/[:]/g, "\\:")}`;
    const blocks: string[] = [];
    for (let i = out.indexOf(name); i >= 0; i = out.indexOf(name, i + name.length)) {
      const next = out[i + name.length];
      if (next !== undefined && /[\w-]/.test(next)) continue;
      const open = out.indexOf("{", i);
      if (open < 0) break;
      const start = Math.max(out.lastIndexOf("}", i), out.lastIndexOf("{", i)) + 1;
      let depth = 0;
      for (let j = open; j < out.length; j++) {
        if (out[j] === "{") depth++;
        else if (out[j] === "}" && --depth === 0) {
          blocks.push(out.slice(start, j + 1).trim());
          i = j;
          break;
        }
      }
    }
    return blocks.length ? blocks.join("\n") : undefined;
  };
  for (const [cls, needs] of want) {
    const block = blockOf(cls);
    if (!block) err(at, `theme.css does not compile ${cls}`);
    else for (const v of needs.split("|").filter(Boolean)) if (!block.includes(v)) err(at, `${cls} compiles without ${v}: ${block.replace(/\s+/g, " ").slice(0, 140)}`);
    if (block && (out.split(`.${cls.replace(/[:]/g, "\\:")} {`).length - 1) > 1) err(at, `${cls} is also a utility Tailwind has of its own, which wins: rename it`);
  }
  for (const cls of absent) if (blockOf(cls)) err(at, `${cls} compiles: Tailwind's defaults are not all reset`);
  const attr: Record<string, string> = { web: 'data-af-platform="web"', desktop: 'data-af-platform="desktop"', mobile: 'data-af-platform="mobile"', dark: 'data-af-theme="dark"', hover: 'data-af-force~="hover"', active: 'data-af-force~="active"', "focus-visible": 'data-af-force~="focus-visible"', disabled: 'data-af-force~="disabled"', "focus-within": 'data-af-force~="focus-visible"' };
  for (const v of Object.keys(Dtcg.VARIANTS)) {
    const block = blockOf(`${v}:bg-primary`);
    const needs = attr[v] ?? `data-af-os="${v}"`;
    if (!block || !block.includes(needs)) err(at, `the ${v}: variant does not match ${needs}`);
    if (block && ["hover", "active", "focus-visible", "disabled", "focus-within"].includes(v) && !block.includes(`:${v}`)) err(at, `the ${v}: variant no longer matches the real :${v}`);
  }

  // cn() in both kits.
  const { cn: cnWeb } = await import("../../../packages/react/src/lib/utils");
  const { cn: cnPhone } = await import("../../../packages/react-native/src/lib/utils");
  const merges: [string[], string][] = [
    [["h-control-md", "h-control-lg"], "h-control-lg"],
    [["bg-primary", "bg-muted"], "bg-muted"],
    [["text-body", "text-caption"], "text-caption"],
    [["rounded-card", "rounded-control"], "rounded-control"],
    [["text-body", "text-primary"], "text-body text-primary"],
    [["text-primary", "text-muted-foreground"], "text-muted-foreground"],
    [["shadow-card", "shadow-menu"], "shadow-menu"],
    [["shadow-menu", "shadow-glass"], "shadow-glass"],
    [["font-control", "font-sans"], "font-control font-sans"],
    [["font-medium", "font-control"], "font-control"],
    [["w-sidebar", "w-pane-list"], "w-pane-list"],
    [["max-w-content-reading", "max-w-dialog-sm"], "max-w-dialog-sm"],
    [["tracking-caps", "tracking-tight"], "tracking-tight"],
    [["ease-standard", "ease-out"], "ease-out"],
    [["duration-fast", "duration-slow"], "duration-slow"],
    [["z-modal", "z-toast"], "z-toast"],
    [["opacity-disabled", "opacity-muted"], "opacity-muted"],
    [["hover:bg-primary", "hover:bg-primary-hover"], "hover:bg-primary-hover"],
    [["desktop:h-control-sm", "desktop:h-control-md", "h-control-lg"], "desktop:h-control-md h-control-lg"],
    [["size-icon-sm", "size-icon-lg"], "size-icon-lg"],
  ];
  for (const [kit, cn] of [["react", cnWeb], ["react-native", cnPhone]] as const)
    for (const [input, expected] of merges) {
      const got = cn(...input);
      if (got !== expected) err(`packages/${kit}/src/lib/utils.ts`, `cn(${input.map((x) => JSON.stringify(x)).join(", ")}) is "${got}", expected "${expected}"`);
    }

  // defineVariants.
  {
    const spec = {
      slots: { root: "inline-flex rounded-control", icon: "size-icon-md" },
      variants: {
        variant: { primary: { root: "bg-primary text-primary-foreground" }, ghost: { root: "bg-transparent" } },
        size: { sm: { root: "h-control-sm", icon: "size-icon-sm" }, md: { root: "h-control-md" } },
        loading: { true: { root: "pointer-events-none" }, false: {} },
      },
      compoundVariants: [{ when: { variant: "ghost", size: ["sm", "md"] }, class: { root: "px-2" } }],
      defaultVariants: { variant: "primary", size: "md" },
    } as const satisfies Core.VariantSpec;
    const button = Core.defineVariants(spec);
    const cases: [Parameters<typeof button>[0], { root: string; icon: string }][] = [
      [undefined, { root: "inline-flex rounded-control bg-primary text-primary-foreground h-control-md", icon: "size-icon-md" }],
      [{ size: "sm" }, { root: "inline-flex rounded-control bg-primary text-primary-foreground h-control-sm", icon: "size-icon-md size-icon-sm" }],
      [{ variant: "ghost", size: "sm", loading: true }, { root: "inline-flex rounded-control bg-transparent h-control-sm pointer-events-none px-2", icon: "size-icon-md size-icon-sm" }],
      [{ variant: "ghost", size: undefined }, { root: "inline-flex rounded-control bg-transparent h-control-md px-2", icon: "size-icon-md" }],
    ];
    for (const [props, expected] of cases) {
      const got = button(props);
      if (JSON.stringify(got) !== JSON.stringify(expected)) err("packages/core/src/variants.ts", `${JSON.stringify(props)} gives ${JSON.stringify(got)}, expected ${JSON.stringify(expected)}`);
    }
    const merged = Core.defineVariants(spec, { merge: cnWeb })({ size: "sm" });
    if (merged.icon !== "size-icon-sm") err("packages/core/src/variants.ts", `with merge, the sm icon is "${merged.icon}", not "size-icon-sm"`);
    if (button.spec !== spec) err("packages/core/src/variants.ts", "the result does not carry its spec");
    const refuses = (what: string, s: Core.VariantSpec, mention: string) => {
      try {
        Core.defineVariants(s);
        err("packages/core/src/variants.ts", `${what} was accepted`);
      } catch (e) {
        if (!String(e instanceof Error ? e.message : e).includes(mention)) err("packages/core/src/variants.ts", `${what}: the error does not name ${mention}`);
      }
    };
    refuses("a variant styling a slot that does not exist", { slots: { root: "" }, variants: { size: { sm: { label: "x" } } } }, "label");
    refuses("a default naming a value that does not exist", { slots: { root: "" }, variants: { size: { sm: {} } }, defaultVariants: { size: "lg" } }, "lg");
    refuses("a compound naming a variant that does not exist", { slots: { root: "" }, variants: { size: { sm: {} } }, compoundVariants: [{ when: { tone: "x" }, class: { root: "y" } }] }, "tone");
    refuses("a spec with no slot", { slots: {} }, "slot");
  }
}

/* ---------- run ---------- */

// The phone kit's Uniwind stylesheets, compiled once and handed to `Stage` before anything draws the phone (scripts/uniwind/runner.ts).
const uniwindMs = await prepareUniwind();
if (process.argv.includes("--timing")) console.log(`  uniwind: stylesheets compiled in ${uniwindMs.toFixed(0)} ms`);

if (!only.length || only.includes("tokens") || only.includes("semantic")) await checkSemantic();
if (!only.length || only.includes("tokens")) checkTokenMap();
if (!only.length || only.includes("tokens")) checkRegistry();
if (!only.length || only.includes("tokens") || only.includes("primitives")) checkPrimitives();
if (!only.length || only.includes("tokens")) checkAliases();
if (!only.length || only.includes("tokens")) checkTokensJson();
if (!only.length || only.includes("tokens") || only.includes("palette")) checkPalette();
if (!only.length || only.includes("tokens")) checkContrast();
if (!only.length || only.includes("chart")) checkChart();

// A token the Foundations page cannot place (no section, or two) fails the site build, which `check` does not run.
if (!only.length || only.includes("tokens")) {
  try {
    const rows = rowCount();
    const documented = [...TOKENS].filter((p) => tokenMeta(p).visibility === "public").length;
    if (rows !== documented) err("foundations", `the page draws ${rows} token rows; tokens.ts has ${documented} that are not internal`);
  } catch (e) {
    err("foundations", e instanceof Error ? e.message : String(e));
  }
}
if (!only.length || only.includes("agent")) checkAgent();
if (!only.length || only.includes("api")) checkApi();
if (!only.length || only.includes("tokens") || only.includes("names")) checkNames();
if (!only.length || only.includes("tokens") || only.includes("deprecated")) checkDeprecated();
if (!only.length || only.includes("architecture")) checkArchitecture();
if (!only.length || only.includes("literals")) await checkLiterals();
if (!only.length || only.includes("helpers")) checkHelpers();
// `brand` is the section's old name, kept so `pnpm check brand` still runs it.
if (!only.length || only.includes("themes") || only.includes("brand")) {
  checkBrand();
  checkThemes();
  checkNesting();
}
if (!only.length || only.includes("code")) {
  checkImports();
  checkIconRegistry();
}
if (!only.length || only.includes("code") || only.includes("conventions")) checkConventions();
if (!only.length || only.includes("code") || only.includes("generic")) {
  checkStyles();
  checkStylesProof();
  checkPartStyle();
  timed("styles probe", checkStylesProbe);
  timed("pass-through", checkPassThrough);
  timed("live regions", checkLiveRegions);
  checkHeaderDescription();
}
if (!only.length || only.includes("strings")) timed("strings", checkStrings);
if (!only.length || only.includes("defaults")) timed("defaults", checkDefaults);

const ported: Record<"react" | "react-native", number> = { react: 0, "react-native": 0 };
const recipeById = recipes as Record<string, Recipe>;
for (const doc of components) {
  if (only.length && !parityRun && !only.includes(doc.id) && !(only.includes("recipes") && recipeById[doc.id])) continue;
  checkDocs(doc);
  if (kitComponent(doc.id, "web")) ported.react++;
  if (kitComponent(doc.id, "mobile")) ported["react-native"]++;
  for (const platform of PLATFORMS) {
    if (doc.platforms[platform].status === "not-applicable") continue;
    if (!kitComponent(doc.id, platform)) continue;
    if (platform !== "desktop") checkCode(doc, platform);
    checkRenders(doc, platform);
  }
}
// Screens: each drawing in src/screens renders on every OS of its platform, without warnings.
// Components draw an entrance at its first frame (no reduced motion: what a browser with no preference paints first); screens draw it finished
// (reduced motion on). That split is how every key parity holds was taken, and each `#neutral` key is drawn as its own key is.
let drawnScreens = 0;
setReducedMotion(true);
for (const s of screens) {
  if (only.length && !parityRun && !only.includes(s.id) && !only.includes("screens")) continue;
  for (const k of ["id", "name", "description", "platform", "frame"] as const) if (!s[k]) err(`screen ${s.id}`, `missing "${k}"`);
  const file = new URL(`../src/screens/${s.id}.tsx`, import.meta.url);
  if (!existsSync(file)) continue;
  drawnScreens++;
  const Screen = ((await import(file.href)) as { default: () => ReactNode }).default;
  for (const os of osVariants(s.platform)) {
    const html = draw(`screen ${s.id} ${os.os}${os.osVersion ? `@${os.osVersion}` : ""}`, createElement(Stage, { platform: s.platform, ...os, scheme: "light", theme: antfabric, children: createElement(Screen) }));
    record(`screen/${s.id}`, html, s.platform, "light");
    if (html) waitingFor(html);
  }
}
for (const [id, recipe] of Object.entries(recipeById)) if (!only.length || only.includes(id) || only.includes("recipes")) checkRecipes(id, recipe);
// The pictures of native surfaces ship from each kit's `./shell` entry but live in the notifications category: they may read the shell's private `--af-os-*` variables.
const SHELL_PICTURES = new Set(["app-badge", "os-notification", "tray-menu"]);
// PermissionPrompt ships from the root, so it is no shell picture as a whole: only the three slots that draw Chromium's address bar (the blocked-tab hint) may read the browser's
// private `--af-os-browser-*`, an imitation of another product's chrome, not an AntFabric surface.
const SHELL_PICTURE_SLOTS: Record<string, { slots: string[]; vars: RegExp }> = {
  "permission-prompt": { slots: ["permission-prompt-hint", "permission-prompt-address-chip", "permission-prompt-tab-chip"], vars: /^--af-os-browser-(?:chrome|tab)$/ },
};
// The variants check, for every component whose spec core exports (`variantSpecs`, `{ [id]: defineVariants(…) }`, none yet: the fixtures prove
// it in `pnpm check classes`). checkRecipes above keeps running for the 1.2 components. TODO(P1 variants): read core's export by its final name.
{
  const specs = ((Core as Record<string, unknown>).variantSpecs ?? {}) as Record<string, VariantSpec>;
  for (const [id, spec] of Object.entries(specs)) {
    if (only.length && !only.includes(id) && !only.includes("recipes")) continue;
    const doc = registry[id];
    if (!doc) {
      err(`variants ${id}`, "no component with this id in the docs");
      continue;
    }
    // Every kit draws the spec's classes: web and desktop with Tailwind, the phone with Uniwind (its `data-slot` is React Native Web's `dataSet`).
    // A slot that only exists once something has loaded (Avatar's photo: Radix draws `Avatar.Image` after the image loads, never on the server)
    // cannot be in a server render: LAZY_SLOTS names it, with the reason (an Item's group and separator are drawn by the list frames of its flows, which a render leaves out of the component's own slots; a DataTable's row button and actions box need the app's `onRowPress` and `renderActions`, which the docs cannot pass, and its wrapped text needs a column with `wrap`, which would change the 1.2 cells' white-space). An OsNotification's `os-notification-actions-enter` (the fade an expanded banner's buttons arrive with) merges onto `os-notification-actions`. A TrayMenu's `tray-menu-room` (the stage while a submenu is open) and `tray-menu-submenu` (what an open submenu adds to its `tray-menu-menu`) merge onto those parts. An AppBadge's `app-badge-badge-dot` is the Windows badge with no count, which merges onto `app-badge-badge` (a slot has one `data-slot`). An InAppBanner's `in-app-banner-dismiss` is the kit's Button (it keeps `data-slot="button"`; the slot only positions it over the card's corner, and merges onto the Button). A Composer's `composer-field` and `composer-footer` are drawn only with `inline` and `footer`, which no 1.2 example passes (a new example would add renders to the held keys); its toolbar, tool and Send buttons are the kit's Button, which keeps its own `data-slot="button"` (the part is named in `classNames`, its classes merge onto the Button), since a Button's `[font-size:inherit]` and `disabled:opacity-disabled` are the Button's own and the className probe would meet them on a slot of the composer.
    // A Message's author and avatar buttons, forwarded line, links, streaming caret and rich body are drawn only for props the docs' examples do not set
    // (`onAuthorPress`, `authorCard`, `forwardedFrom`, `links`, `streaming`, `children`): a new example would move the held keys.
    const LAZY_SLOTS: Record<string, string[]> = { "os-notification": ["os-notification-actions-enter"], "tray-menu": ["tray-menu-room", "tray-menu-submenu"], "app-badge": ["app-badge-badge-dot", "app-badge-initial"], "in-app-banner": ["in-app-banner-dismiss"], composer: ["composer-field", "composer-footer", "composer-toolbar-button", "composer-action", "composer-send"], avatar: ["avatar-image"], item: ["item-group", "item-separator"], "data-table": ["data-table-link", "data-table-actions", "data-table-wrap"], message: ["message-author-press", "message-avatar-press", "message-forwarded", "message-forwarded-icon", "message-link", "message-caret", "message-content"] };
    const drawnSlots = new Set([...(["web", "desktop", "mobile"] as Platform[]).flatMap((p) => [...(slotsSeen.get(`${id}/${p}`) ?? [])]), ...(LAZY_SLOTS[id] ?? [])]);
    // A variant is the documented prop of the part that takes it: the root's, or another part's in a compound component (SelectTrigger's `size`). The root's wins a name
    // two parts share (an Alert's `variant` and its AlertAction's).
    const partProps = doc.parts ? Object.assign({}, ...Object.entries(doc.parts).sort(([a], [b]) => Number(a === "root") - Number(b === "root")).map(([, p]) => p.props)) : ownProps(doc);
    checkVariantSpec(id, spec, { props: partProps }, slotsSeen.size ? drawnSlots : undefined, kitEngine, err, { shell: doc.category === "shell" || SHELL_PICTURES.has(id) ? true : SHELL_PICTURE_SLOTS[id] });
  }
}
// The className probe, for every component a web or desktop render drew with `data-slot` (none yet: the fixtures prove it in `pnpm check classes`).
// The root's classes come in `className`, every other part's in `classNames`. The styles probe keeps running for the 1.2 components.
for (const [key, slots] of slotsSeen) {
  const [id, platform] = key.split("/") as [string, Platform];
  if (platform === "mobile") continue;
  const doc = registry[id];
  if (!doc) continue;
  const os = PLATFORM_OS[platform][0]!;
  // The root part's slot takes `className`. A primitive's other slots are its children's (an Icon, a Kbd: each takes its own className) or
  // drawn inside it from the spec (a separator's rule), so only the root is probed; a pattern's other parts take `classNames`.
  const rootSlot = doc.parts?.root?.slot ?? "root";
  const probed = doc.kind === "primitive" ? [...slots].filter((sl) => sl === rootSlot) : [...slots];
  classNameProbe(id, probed, (classNames) => {
    const { [rootSlot]: root, ...rest } = classNames;
    const props: Record<string, unknown> = { ...(root ? { className: root } : {}), ...(Object.keys(rest).length ? { classNames: rest } : {}) };
    return renderToString(createElement(DefaultsProvider, { value: defaultsFor(usedIds(doc), platform) }, createElement(Stage, { platform, os, scheme: "light", theme: antfabric, children: createElement(Thing, { id, platform, props }) })));
  }, kitEngine, err);
}
if (!only.length || only.includes("recipes") || only.includes("themes") || only.includes("button")) checkRecipeOverrides();
// The same renders again under `neutral`, after every `antfabric` one: the kits draw `neutral` when no theme is given, and a product that extends
// it must not meet a component that only ever drew in AntFabric's look. React Native Web's class sheet is global and its order feeds `canonical`,
// so these go after all the keys parity holds, never between them.
{
  const before = renders;
  const NEUTRAL = themes.neutral;
  const suffix = `#${NEUTRAL.name}`;
  setReducedMotion(false);
  for (const doc of components) {
    if (only.length && !parityRun && !only.includes(doc.id) && !(only.includes("recipes") && recipeById[doc.id])) continue;
    for (const platform of PLATFORMS) {
      if (doc.platforms[platform].status === "not-applicable") continue;
      if (!kitComponent(doc.id, platform)) continue;
      checkRenders(doc, platform, NEUTRAL, suffix);
    }
  }
  setReducedMotion(true);
  for (const s of screens) {
    if (only.length && !parityRun && !only.includes(s.id) && !only.includes("screens")) continue;
    const file = new URL(`../src/screens/${s.id}.tsx`, import.meta.url);
    if (!existsSync(file)) continue;
    const Screen = ((await import(file.href)) as { default: () => ReactNode }).default;
    for (const os of osVariants(s.platform)) {
      const html = draw(`screen ${s.id} ${os.os}${os.osVersion ? `@${os.osVersion}` : ""} (${NEUTRAL.name})`, createElement(Stage, { platform: s.platform, ...os, scheme: "light", theme: NEUTRAL, children: createElement(Screen) }));
      record(`screen/${s.id}${suffix}`, html, s.platform, "light", { os: os.os, theme: NEUTRAL });
    }
  }
  neutralRenders = renders - before;
  renders = before;
}
// And once more, bare (`checkBare`): the kit's defaults, the English strings and `neutral`, after every key above for the same reason.
{
  const before = renders;
  setReducedMotion(false);
  timed("bare pass", () => {
    for (const doc of components) {
      if (only.length && !parityRun && !only.includes(doc.id) && !(only.includes("recipes") && recipeById[doc.id])) continue;
      for (const platform of PLATFORMS) {
        if (doc.platforms[platform].status === "not-applicable") continue;
        if (!kitComponent(doc.id, platform)) continue;
        checkBare(doc, platform);
      }
    }
  });
  bareRenders = renders - before;
  renders = before;
}
// After every render a snapshot key holds, so its own drawings change neither a hash nor the count.
if (!only.length || only.includes("docs")) checkDocsMechanics();
if (!only.length || only.includes("docs")) checkDocsV2();
// The class pipeline's proofs on the fixtures (fixtures/proofs.tsx): each mechanism passes one case and fails another. After every render a
// snapshot key holds, like the docs mechanics: the phone fixture draws through React Native Web, whose one class sheet feeds `canonical`.
if (!only.length || only.includes("classes")) {
  const from = performance.now();
  try {
    const lines = await runClassProofs({ err, warn });
    if (!quiet) for (const l of lines) console.log(`  classes ${l}`);
  } catch (e) {
    err("classes", e instanceof Error ? (e.stack ?? e.message).split("\n").slice(0, 4).join("\n    ") : String(e));
  }
  if (process.argv.includes("--timing")) console.log(`  classes: ${((performance.now() - from) / 1000).toFixed(1)}s`);
}

// The second pass needs a DOM, which would change how React Native Web renders here: its own process. It runs before the snapshot is read
// because it hashes the mounted markup of the data components (`@mounted` keys) into a file; its own output is shown after the summary.
const skipRerender = process.argv.includes("--no-rerender");
const mountedFile = join(tmpdir(), `antfabric-mounted-${process.pid}.json`);
const second = skipRerender
  ? { status: 0, stdout: "", stderr: "" }
  : spawnSync(process.execPath, [...process.execArgv, fileURLToPath(new URL("./rerender.tsx", import.meta.url)), ...only], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, AF_MOUNTED_OUT: mountedFile } });
const rerenderFailed = !!second.status;
if (!skipRerender) {
  mountedRan = true;
  if (existsSync(mountedFile)) mounted = JSON.parse(readFileSync(mountedFile, "utf8"));
  rmSync(mountedFile, { force: true });
}
checkSnapshot();
if (!only.length || parityRun) checkParity();
// `~look` (look.ts): each data-slot component against its 1.2 look, unless reports/parity.json accepts it; then `--capture-look` writes the ids asked for.
// A look is accepted only by name (`button/web~look`, or `button~look` for every platform): an id accepted for its snapshot keys (a 1.2 fix that
// moved its hash) says nothing about a conversion, which must still draw what 1.2 drew.
const lookAccepted = (key: string) => key in PARITY.accepted || `${key.slice(0, key.indexOf("/"))}~look` in PARITY.accepted;
compareLooks(looks, readLookFile(), lookAccepted, err, (at, m) => warn(at, m));
// `AF_LOOK_DUMP=<file>`: this run's looks as JSON, to compare a split or renamed component part by part outside the check.
if (process.env.AF_LOOK_DUMP) writeFileSync(process.env.AF_LOOK_DUMP, JSON.stringify(Object.fromEntries(looks.keys().map((k) => [k, looks.get(k)])), null, 1));
if (captureLook) {
  const ids = only.filter((id) => registry[id]);
  for (const id of only) if (!registry[id]) err("--capture-look", `${id} is not a component id`);
  if (!ids.length) err("--capture-look", "name the components to capture: pnpm check --capture-look <id…>");
  else if (errors) err("--capture-look", "not written while the run has errors");
  else {
    const file = readLookFile();
    for (const key of captured.keys()) file.looks[key] = captured.get(key)!;
    for (const id of ids) if (!captured.keys().some((k) => k.startsWith(`${id}/`))) err("--capture-look", `${id} drew no part marks (data-af-part, testID "${id}.<part>") or already draws data-slot: nothing to capture`);
    writeLookFile(file);
    console.log(`look: captured ${captured.keys().join(", ")} into reports/look-1.2.json`);
  }
}
if (unknownVars.size && !quiet) console.log(`snapshot: left as they are, not tokens: ${[...unknownVars].sort().join(", ")}`);

const scope = only.length && !parityRun ? only.length : components.length;
console.log(`\n${scope} component${scope === 1 ? "" : "s"} · React ${ported.react} · React Native ${ported["react-native"]} · ${drawnScreens} of ${screens.length} screens · ${renders} renders (and ${neutralRenders} again under neutral, ${bareRenders} bare)`);
if (waiting.size) console.log(`waiting on: ${[...waiting.keys()].sort().join(", ")}`);
console.log(errors ? `✗ ${errors} error(s), ${warnings} warning(s)` : `✓ passed${warnings ? `, ${warnings} warning(s)` : ""}`);

process.stderr.write(second.stderr ?? "");
process.stdout.write(second.stdout ?? "");
process.exit(errors || second.status ? 1 : 0);
