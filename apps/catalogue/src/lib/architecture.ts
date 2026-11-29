/**
 * What the Architecture page works out at build, apart from the scan: each package's manifest, the token file's structure and provenance, how the two kits compare, and the
 * `file:line` every hand-written statement on the page points at.
 *
 * Two kinds of content live here, and the page says which is which:
 *   - computed from the repository (counts, manifests, checklists, token values);
 *   - written by hand (the notes, the steps, the Button differences), each tied to a real line
 *     through a pattern (`at`), so a moved line follows and a vanished one fails the build.
 *
 * Server-side only (`node:fs`).
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { cssVarName, resolveTokens, semanticEntries, semanticVars, tokenMeta, tokenSource, tokens, variantSpecs } from "@antfabric/ui-core";
import { categories, components, type ComponentDocs } from "@antfabric/ui-docs";
import { FINDINGS, type CountKey, type Finding } from "./findings";
import { repoRoot, stripComments, type FileScan, type Scan } from "./scan";

// --- File:line from a pattern ----------------------------------------------------------------

/** A line in a file, found by what it says rather than by number. Without `at`, the file itself. */
export interface Spot {
  file: string;
  at?: RegExp;
}

/** `path:line` for a spot. Throws when the file or the line is gone, so the build says so. */
export function refOf(root: string, spot: Spot): string {
  const abs = join(root, spot.file);
  if (!existsSync(abs)) throw new Error(`${spot.file} does not exist`);
  if (!spot.at) return spot.file;
  const i = readFileSync(abs, "utf8")
    .split("\n")
    .findIndex((l) => spot.at!.test(l));
  if (i < 0) throw new Error(`${spot.file}: no line matches ${spot.at}`);
  return `${spot.file}:${i + 1}`;
}

// --- Tokens ----------------------------------------------------------------------------------

type Tree = { readonly [k: string]: string | number | Tree };

function leaves(tree: Tree, prefix = "", out = new Map<string, string | number>()) {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "object") leaves(v, path, out);
    else out.set(path, v);
  }
  return out;
}

const SETS = tokenSource as unknown as { shared: Tree; themes: Record<string, Tree>; profiles: Record<string, Tree> };
/** The same sets with each reference replaced by its value, for a sentence that says what a token is rather than what it points at. */
const RESOLVED = tokens as unknown as { profiles: Record<string, Tree> };

export interface ModeRow {
  set: "shared" | "themes" | "profiles";
  mode: string;
  leaves: number;
  /** Top-level groups, with how many leaves each holds. */
  groups: { name: string; count: number }[];
}

export interface TokenStructure {
  rows: ModeRow[];
  /** Leaf values that are a reference to a primitive of the product's Tier 1 (`{primitives.color.neutral.900}`). */
  references: number;
  themes: string[];
  profiles: string[];
}

function modeRow(set: ModeRow["set"], mode: string, tree: Tree): ModeRow {
  const all = leaves(tree);
  const groups = new Map<string, number>();
  for (const path of all.keys()) {
    const g = path.split(".")[0]!;
    groups.set(g, (groups.get(g) ?? 0) + 1);
  }
  return { set, mode, leaves: all.size, groups: [...groups].map(([name, count]) => ({ name, count })) };
}

/** The shape of `tokens.ts`: its three sets, the modes in each, and the groups inside a mode. */
export function tokenStructure(): TokenStructure {
  const rows = [
    modeRow("shared", "shared", SETS.shared),
    ...Object.entries(SETS.themes).map(([k, t]) => modeRow("themes", k, t)),
    ...Object.entries(SETS.profiles).map(([k, t]) => modeRow("profiles", k, t)),
  ];
  const everything = [SETS.shared, ...Object.values(SETS.themes), ...Object.values(SETS.profiles)];
  const references = everything.reduce((n, tree) => n + [...leaves(tree).values()].filter((v) => typeof v === "string" && /^\{[^}]+\}$/.test(v)).length, 0);
  return { rows, references, themes: Object.keys(SETS.themes), profiles: Object.keys(SETS.profiles) };
}

/** A token's value on every profile: "12px on every profile", or "web 12 · desktop 12 · mobile 13". */
export function acrossProfiles(path: string): string {
  const per = Object.entries(RESOLVED.profiles).map(([name, tree]) => [name, leaves(tree).get(path)] as const);
  const unit = (v: string | number | undefined) => (v === undefined ? "none" : typeof v === "number" ? `${v}` : v.replace(/px$/, ""));
  const first = unit(per[0]?.[1]);
  return per.every(([, v]) => unit(v) === first) ? `${first} on every profile` : per.map(([n, v]) => `${n} ${unit(v)}`).join(" · ");
}

export interface Provenance {
  total: number;
  /** Mapped to a product token name (`--fg-body`). */
  product: number;
  /** Mapped to the phone's own tokens (`mobile:space.md`). */
  mobile: number;
  proposal: number;
  unmapped: number;
}

/** Where each token came from (`packages/core/tokens.map.json`). */
export function provenance(root: string): Provenance {
  const map = JSON.parse(readFileSync(join(root, "packages/core/tokens.map.json"), "utf8")) as Record<string, { source?: string }>;
  const out: Provenance = { total: 0, product: 0, mobile: 0, proposal: 0, unmapped: 0 };
  for (const [path, e] of Object.entries(map)) {
    if (path.startsWith("$")) continue;
    out.total++;
    const s = e.source ?? "";
    if (s.startsWith("--")) out.product++;
    else if (s.startsWith("mobile:")) out.mobile++;
    else if (s === "proposal") out.proposal++;
    else out.unmapped++;
  }
  return out;
}

/** The 2.0 vocabulary `theme.css` is generated from (`packages/core/src/semantic.ts`): how many names, and where they come from. */
export interface Vocabulary {
  /** Every name a class can write (a type role's line height is its size's name). */
  names: number;
  /** Names that alias a token of the component tier (`track-off` is `switch.trackOffColor`). */
  componentAliases: number;
  /** Specs in core, one per component (`variantSpecs`). */
  specs: number;
  /** Slots across all specs: each is a `data-slot` a component draws. */
  slots: number;
}

export function vocabulary(): Vocabulary {
  const entries = semanticEntries().filter((e) => e.kind !== "lineHeight");
  const specs = Object.values(variantSpecs) as { slots: Record<string, string> }[];
  return {
    names: entries.length,
    componentAliases: entries.filter((e) => tokenMeta(e.source).tier === "component").length,
    specs: specs.length,
    slots: specs.reduce((n, spec) => n + Object.keys(spec.slots).length, 0),
  };
}

// --- Packages --------------------------------------------------------------------------------

interface PackageSpec {
  dir: string;
  /** Written by hand. */
  note: string;
  key: (Spot & { what: string })[];
}

const PACKAGE_SPECS: PackageSpec[] = [
  {
    dir: "packages/core",
    note: "Holds what both kits must agree on: the tokens, the vocabulary that names them as classes, and one spec of classes per component. It imports nothing from the kits.",
    key: [
      { file: "packages/core/src/tokens.ts", at: /^export const tokenSource/, what: "The token object, with its references: shared, themes (light, dark) and profiles (web, desktop, mobile)." },
      { file: "packages/core/src/semantic.ts", at: /^export const semantic = /, what: "The vocabulary: each class name (bg-primary, h-control-md, rounded-card) and the token it is an alias of. theme.css, semantic.json and tailwind-merge's config are generated from it." },
      { file: "packages/core/theme.css", at: /^@theme inline \{/, what: "Registers the vocabulary as Tailwind's theme, empties Tailwind's default scales, and declares the desktop:, mobile:, mac: … variants." },
      { file: "packages/core/src/variants/index.ts", at: /^export const variantSpecs/, what: "One spec per component: which classes each slot draws, by variant. Both kits read it." },
      { file: "packages/core/src/variants.ts", at: /^export function defineVariants/, what: "defineVariants(spec, { merge }) turns a spec into a class string per slot." },
      { file: "packages/core/src/theme.ts", at: /^export function defineTheme/, what: "defineTheme({ name, extends, brand, fonts, tokens }): an override set over the tokens, checked when it is built." },
      { file: "packages/core/src/native.ts", at: /^export function resolveTokens/, what: "resolveTokens() makes plain values for React Native; tokensCss() in css.ts writes the web's variables." },
      { file: "packages/core/src/state.ts", at: /^export function useControllable/, what: "useControllable(): a prop a press changes. Both kits import it from here." },
      { file: "packages/core/tokens.map.json", what: "Where each token was copied from, and why a token is unmapped." },
    ],
  },
  {
    dir: "packages/docs",
    note: "Props are documented here once and both kits are held to them by pnpm check. Its only workspace dependency is core, for types.",
    key: [
      { file: "packages/docs/src/types.ts", at: /^export interface ComponentDocs/, what: "The shape of a component's docs: kind, parts (slot, element, primitive), props, platforms, examples, flows." },
      { file: "packages/docs/src/components/index.ts", what: "An explicit list of every docs file, so plain Node scripts can load them." },
      { file: "packages/docs/src/screens.ts", what: "Metadata for the screens the catalogue draws." },
      { file: "packages/docs/src/platforms/features.ts", what: "The feature matrix behind the Web vs desktop vs mobile page." },
    ],
  },
  {
    dir: "packages/react",
    note: "One file per component serves the browser and the Tauri window, and is built on Radix through src/primitives/. A part is a real element that takes className; hover, press and focus are variants in its spec. What differs by OS is a class variant (mac:, windows:) or usePlatform().",
    key: [
      { file: "packages/react/src/primitives/index.ts", what: "The Radix parts the kit uses, re-exported one file each. A component imports them from here, never from radix-ui." },
      { file: "packages/react/src/lib/utils.ts", at: /^export function cn/, what: "cn(): clsx, then tailwind-merge extended with the vocabulary, so a caller's className replaces the kit's class." },
      { file: "packages/react/src/lib/part-classes.tsx", at: /^export const PartClasses/, what: "PartClasses: the classes a parent hands to the Icon, Kbd or Badge it holds as children." },
      { file: "packages/react/src/platform.tsx", at: /^export function AntFabricRoot/, what: "AntFabricRoot sets the platform and theme attributes and injects the stylesheet; usePlatform() reads them." },
      { file: "packages/react/src/lib/icon.tsx", at: /^export function Icon/, what: "Icon (lucide by name, sized by its slot's classes) and Spinner." },
      { file: "packages/react/src/lib/interaction.ts", at: /^export function useInteraction/, what: "Hover, press and focus as state, still read by the components that have not moved to classes for those states." },
    ],
  },
  {
    dir: "packages/react-native",
    note: "The same spec through Uniwind, on rn-primitives vendored in src/primitives/. nativeClasses() drops the classes a View already is. The components not yet on specs still build a StyleSheet from the resolved tokens, so they read numbers and hex values. React Native selects fonts by file, which is why the font files are tokens (font.file.*).",
    key: [
      { file: "packages/react-native/src/theme.tsx", at: /^export function ThemeProvider/, what: "ThemeProvider resolves the theme for the scheme and OS, and gives its subtree Uniwind's values (ScopedVariables); useTheme() and createStyles() hang off it." },
      { file: "packages/react-native/src/lib/utils.ts", at: /^export function nativeClasses/, what: "nativeClasses(): cn() for the phone, with the DOM-only classes a spec writes left out." },
      { file: "packages/react-native/src/primitives/slot.tsx", what: "The vendored rn-primitives: Slot, Dialog, Select, Switch and the rest, with their licence and NOTICE." },
      { file: "packages/react-native/src/lib/part-classes.tsx", at: /^export function slotProps/, what: "slotProps(): the data-slot a part draws on React Native Web; PartClasses is the web's, for the phone." },
      { file: "packages/react-native/src/lib/press.ts", at: /^export function usePress/, what: "Pressed and focused as state, for the ink a child follows and the catalogue's forced states. There is no hover on a phone." },
      { file: "packages/react-native/src/lib/type.ts", at: /^export function font/, what: "font(weight, face): maps a weight to a font file, for the components still on StyleSheet." },
      { file: "packages/react-native/src/lib/glass.tsx", at: /^export function GlassSurface/, what: "GlassSurface: Liquid Glass when the app has expo-glass-effect, a fallback otherwise." },
    ],
  },
  {
    dir: "apps/catalogue",
    note: "The only reader of the kits today. It points react-native at react-native-web and stubs expo-glass-effect, so the phone kit draws in a browser, and compiles the phone's classes with Uniwind's own transformer.",
    key: [
      { file: "apps/catalogue/src/lib/scan.ts", at: /^export function scan/, what: "The scan behind pnpm report and this page." },
      { file: "apps/catalogue/src/preview/kit.tsx", at: /^export function Stage/, what: "Stage: each kit's providers around a preview." },
      { file: "apps/catalogue/src/pages/search.json.ts", what: "The search index, built from the docs and each page's headings." },
      { file: "apps/catalogue/scripts/check.tsx", what: "pnpm check: the test suite." },
      { file: "apps/catalogue/astro.config.mjs", what: "The aliases that let the phone kit run on the web." },
    ],
  },
];

export interface PackageInfo {
  dir: string;
  name: string;
  version: string;
  description: string;
  dependsOn: { name: string; workspace: boolean; peer: boolean }[];
  consumedBy: string[];
  /** `.ts`, `.tsx`, `.astro` files under `src/`. */
  sourceFiles: number;
  keyFiles: { ref: string; what: string }[];
  note: string;
}

function countSource(dir: string): number {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    const p = join(dir, e.name);
    return n + (e.isDirectory() ? countSource(p) : /\.(tsx?|astro)$/.test(e.name) ? 1 : 0);
  }, 0);
}

/** Each package's manifest, who depends on it, and its hand-written note and key files. */
export function packages(root: string): PackageInfo[] {
  const manifests = PACKAGE_SPECS.map((spec) => ({ spec, json: JSON.parse(readFileSync(join(root, spec.dir, "package.json"), "utf8")) as { name: string; version: string; description?: string; dependencies?: Record<string, string>; peerDependencies?: Record<string, string> } }));
  const names = new Set(manifests.map((m) => m.json.name));
  return manifests.map(({ spec, json }) => ({
    dir: spec.dir,
    name: json.name,
    version: json.version,
    description: json.description ?? "",
    dependsOn: [
      ...Object.keys(json.dependencies ?? {}).map((name) => ({ name, workspace: names.has(name), peer: false })),
      ...Object.keys(json.peerDependencies ?? {}).map((name) => ({ name, workspace: false, peer: true })),
    ],
    consumedBy: manifests.filter((m) => m.json.dependencies?.[json.name]).map((m) => m.json.name),
    sourceFiles: countSource(join(root, spec.dir, "src")),
    keyFiles: spec.key.map((k) => ({ ref: refOf(root, k), what: k.what })),
    note: spec.note,
  }));
}

// --- From tokens.ts to an element ------------------------------------------------------------

interface StepSpec {
  title: string;
  text: string;
  at?: Spot;
}
export interface Step {
  title: string;
  text: string;
  ref?: string;
}

const BUTTON_MD = /md: \{ button: `\$\{WORDS\} h-action-md/;

const REACT_STEPS: StepSpec[] = [
  { title: "tokens", text: "One object: shared, themes, profiles, its references to the product's primitives replaced by their values.", at: { file: "packages/core/src/tokens.ts", at: /^export const tokens/ } },
  { title: "tokensCss()", text: "Writes each leaf as a custom property, --af-size-control-md, in blocks scoped by attribute: [data-af-platform], [data-af-platform=\"desktop\"], [data-af-theme=\"dark\"].", at: { file: "packages/core/src/css.ts", at: /^export function tokensCss/ } },
  { title: "theme.css and semanticCss()", text: "Each class name is an alias of one of those variables (--control-md: var(--af-size-control-md)), declared on the same scopes, and theme.css registers it as Tailwind's theme, so h-control-md exists and Tailwind's own scales do not.", at: { file: "packages/core/src/semantic.ts", at: /^export function semanticCss/ } },
  { title: "A component's spec", text: "Button's spec names its height as a class (h-action-md) on a slot, and the hover and pressed fills as variants (hover:bg-primary-hover). No value is written: the decision is which role.", at: { file: "packages/core/src/variants/actions/button.ts", at: BUTTON_MD } },
  { title: "defineVariants() and cn()", text: "The kit turns the spec into a class string per slot, merged by tailwind-merge so the caller's className replaces the kit's class for the same property.", at: { file: "packages/core/src/variants.ts", at: /^export function defineVariants/ } },
  { title: "Your Tailwind build", text: "The app's own build compiles the classes the kit uses (it imports theme.css and points @source at the kit) and writes each as a rule over a variable. The value is decided later, in the browser.", at: { file: "packages/core/theme.css", at: /^@theme inline \{/ } },
  { title: "AntFabricRoot", text: "Sets data-af-platform, data-af-theme and data-af-os on a wrapper and injects the stylesheet once. Whichever attributes are nearest decide the value, and changing them re-themes without a re-render.", at: { file: "packages/react/src/platform.tsx", at: /"data-af-platform": platform/ } },
];

const NATIVE_STEPS: StepSpec[] = [
  { title: "tokens", text: "The same object.", at: { file: "packages/core/src/tokens.ts", at: /^export const tokens/ } },
  { title: "resolveTokens(profile, scheme, { os, theme })", text: "Merges shared, the scheme, the profile and the OS (later wins, the theme's over the base's at each), then turns \"44px\" into 44.", at: { file: "packages/core/src/native.ts", at: /^export function resolveTokens/ } },
  { title: "semanticVars()", text: "The class names as plain values from the same resolve: --control-md is 44, --primary is a hex string. A theme, a brand and an OS apply to it as they do to the tokens.", at: { file: "packages/core/src/semantic.ts", at: /^export function semanticVars/ } },
  { title: "ThemeProvider", text: "Memoises the resolved object per theme, OS and scheme for useTheme(), and gives its subtree Uniwind's values (ScopedVariables) and the scheme (ScopedTheme). It draws no element.", at: { file: "packages/react-native/src/theme.tsx", at: /<ScopedVariables variables=/ } },
  { title: "A component's spec", text: "The same spec line, read with defineVariants(spec, { merge: nativeClasses }): the classes a View already is are left out, and the mobile: variants are on.", at: { file: "packages/core/src/variants/actions/button.ts", at: BUTTON_MD } },
  { title: "Uniwind", text: "Metro compiles the same classes against native.css and the provider's values, per platform, and className becomes a style object with a number in it. A shadow is the exception: the kit passes the token's as a style.", at: { file: "packages/core/native.css" } },
  { title: "createStyles((t) => …)", text: "A component not yet on a spec builds a StyleSheet from the resolved tokens once per token object and caches it.", at: { file: "packages/react-native/src/theme.tsx", at: /^export function createStyles/ } },
];

export interface TokenPath {
  react: Step[];
  native: Step[];
  /** What `size.control.md` is at each stop, computed by calling the real functions. */
  example: { path: string; className: string; alias: string; variable: string; css: Record<string, string>; native: string; nativeVar: string };
}

/** The two routes a token takes to an element, with the real functions called for one example. */
export function tokenPath(root: string): TokenPath {
  const steps = (specs: StepSpec[]) => specs.map((s): Step => ({ title: s.title, text: s.text, ref: s.at ? refOf(root, s.at) : undefined }));
  const native = resolveTokens("mobile", "light") as unknown as Tree;
  const vars = semanticVars("mobile", "light");
  const get = (tree: Tree, path: string) => leaves(tree).get(path);
  const path = "size.control.md";
  const entry = semanticEntries().find((e) => e.source === path);
  if (!entry) throw new Error(`architecture: no class names ${path}`);
  return {
    react: steps(REACT_STEPS),
    native: steps(NATIVE_STEPS),
    example: {
      path,
      className: entry.utility,
      alias: entry.cssVar,
      variable: cssVarName(path),
      css: Object.fromEntries(Object.entries(RESOLVED.profiles).map(([name, tree]) => [name, String(leaves(tree).get(path))])),
      native: String(get(native, path)),
      nativeVar: String(vars[entry.cssVar]),
    },
  };
}

// --- Components: the helpers, and who uses them ------------------------------------------------

interface HelperSpec {
  what: string;
  react: { name: string; use: RegExp; def?: Spot; /** Counted over the specs in core, not the kit's component files. */ spec?: boolean } | null;
  native: { name: string; use: RegExp; def?: Spot; spec?: boolean } | null;
}

const PRIMITIVE_IMPORT = /from "(?:\.\.\/)+primitives\//;

const HELPERS: HelperSpec[] = [
  {
    what: "The component's classes, from its spec",
    react: { name: "defineVariants(spec, { merge: cn })", use: /\bdefineVariants\(/, def: { file: "packages/core/src/variants.ts", at: /^export function defineVariants/ } },
    native: { name: "defineVariants(spec, { merge: nativeClasses })", use: /\bdefineVariants\(/, def: { file: "packages/core/src/variants.ts", at: /^export function defineVariants/ } },
  },
  {
    what: "A caller's className over the kit's",
    react: { name: "cn()", use: /\bcn\(/, def: { file: "packages/react/src/lib/utils.ts", at: /^export function cn/ } },
    native: { name: "nativeClasses()", use: /\bnativeClasses\(/, def: { file: "packages/react-native/src/lib/utils.ts", at: /^export function nativeClasses/ } },
  },
  {
    what: "Behaviour, focus and keys from a primitive",
    react: { name: "primitives/ (Radix)", use: PRIMITIVE_IMPORT, def: { file: "packages/react/src/primitives/index.ts" } },
    native: { name: "primitives/ (rn-primitives, vendored)", use: PRIMITIVE_IMPORT, def: { file: "packages/react-native/src/primitives/slot.tsx" } },
  },
  {
    what: "Classes handed to a child (an icon, a kbd, a badge)",
    react: { name: "PartClasses", use: /\bPartClasses\b/, def: { file: "packages/react/src/lib/part-classes.tsx", at: /^export const PartClasses/ } },
    native: { name: "PartClasses, slotProps()", use: /\bPartClasses\b|\bslotProps\(/, def: { file: "packages/react-native/src/lib/part-classes.tsx", at: /^export const PartClasses/ } },
  },
  {
    what: "Entrance motion",
    react: { name: "animate-af-<name> classes, in the spec", use: /animate-af-/, spec: true },
    native: { name: "Enter, useEnter()", use: /<Enter\b|\buseEnter\(/, def: { file: "packages/react-native/src/lib/motion.tsx", at: /^export function Enter/ } },
  },
  {
    what: "Where it is running: platform, OS, glass",
    react: { name: "usePlatform()", use: /\busePlatform\(/, def: { file: "packages/react/src/platform.tsx", at: /^export function usePlatform/ } },
    native: { name: "useTheme()", use: /\buseTheme\(/, def: { file: "packages/react-native/src/theme.tsx", at: /^export function useTheme/ } },
  },
  {
    what: "A prop a press changes",
    react: { name: "useControllable()", use: /\buseControllable\(/, def: { file: "packages/core/src/state.ts", at: /^export function useControllable/ } },
    native: { name: "useControllable()", use: /\buseControllable\(/, def: { file: "packages/core/src/state.ts", at: /^export function useControllable/ } },
  },
  {
    what: "Icons",
    react: { name: "Icon, Spinner", use: /<Icon\b|<Spinner\b/, def: { file: "packages/react/src/lib/icon.tsx", at: /^export function Icon/ } },
    native: { name: "Icon, Spinner", use: /<Icon\b|<Spinner\b/, def: { file: "packages/react-native/src/lib/icon.tsx", at: /^export function Icon/ } },
  },
  {
    what: "Press and focus as state, for what a class cannot see",
    react: { name: "useInteraction()", use: /\buseInteraction\(/, def: { file: "packages/react/src/lib/interaction.ts", at: /^export function useInteraction/ } },
    native: { name: "usePress()", use: /\busePress\(/, def: { file: "packages/react-native/src/lib/press.ts", at: /^export function usePress/ } },
  },
  {
    what: "A token read as a value in code: a number a class cannot say",
    react: { name: "t.…", use: /(?<![\w.$])t\.\w+/, def: { file: "packages/react/src/tokens.ts", at: /^export const t = / } },
    native: { name: "t.… from useTheme()", use: /(?<![\w.$])t\.\w+/, def: { file: "packages/react-native/src/theme.tsx", at: /^export function useTheme/ } },
  },
  {
    what: "Styles built in code (1.2's way, in the components not yet on a spec)",
    react: { name: "css() and the base styles", use: /\bcss\(|\.\.\.box\b|\.\.\.row\b|\bpressable\b/, def: { file: "packages/react/src/lib/style.ts", at: /^export function css/ } },
    native: { name: "createStyles()", use: /\bcreateStyles\(/, def: { file: "packages/react-native/src/theme.tsx", at: /^export function createStyles/ } },
  },
  {
    what: "Font by weight",
    react: null,
    native: { name: "font()", use: /\bfont\(/, def: { file: "packages/react-native/src/lib/type.ts", at: /^export function font/ } },
  },
];

export interface HelperRow {
  what: string;
  react: { name: string; ref: string; files: number; unit: "files" | "specs" } | null;
  native: { name: string; ref: string; files: number; unit: "files" | "specs" } | null;
}

/** The helpers a component is built from in each kit, and in how many component files (or specs) each is used. */
export function helpers(root: string, scan: Scan): { rows: HelperRow[]; files: { react: number; native: number } } {
  const sources = scan.kits.map((k) => k.files.map((f) => stripComments(readFileSync(join(root, f.file), "utf8"))));
  const [react = [], native = []] = sources;
  const specs = specSources(root);
  const count = (srcs: string[], re: RegExp) => srcs.filter((s) => re.test(s)).length;
  const side = (h: NonNullable<HelperSpec["react"]>, srcs: string[]) => ({ name: h.name, ref: h.def ? refOf(root, h.def) : "", files: count(h.spec ? specs : srcs, h.use), unit: h.spec ? ("specs" as const) : ("files" as const) });
  return {
    rows: HELPERS.map((h) => ({ what: h.what, react: h.react ? side(h.react, react) : null, native: h.native ? side(h.native, native) : null })),
    files: { react: react.length, native: native.length },
  };
}

/** Every spec file in core, as text. */
function specSources(root: string): string[] {
  const out: string[] = [];
  const walkDir = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walkDir(p);
      else if (/\.ts$/.test(e.name) && e.name !== "index.ts") out.push(stripComments(readFileSync(p, "utf8")));
    }
  };
  walkDir(join(root, "packages/core/src/variants"));
  return out;
}

export interface ComponentFiles {
  id: string;
  react: string;
  native: string;
  docs: string;
  reactIndex: string;
  nativeIndex: string;
}

/** The files one component is made of, each checked to exist. */
export function componentFiles(root: string, scan: Scan, id: string): ComponentFiles {
  const file = (kit: number) => scan.kits[kit]?.files.find((f) => f.id === id);
  const r = file(0);
  const n = file(1);
  const doc = components.find((c) => c.id === id);
  if (!r || !n || !doc) throw new Error(`${id} is not in both kits and the docs`);
  const dir = (f: FileScan) => f.file.replace(/\/[^/]+$/, "");
  return {
    id,
    react: refOf(root, { file: r.file }),
    native: refOf(root, { file: n.file }),
    docs: refOf(root, { file: `packages/docs/src/components/${doc.category}/${doc.id}.ts` }),
    reactIndex: refOf(root, { file: `${dir(r)}/index.ts`, at: new RegExp(`from "\\./${id}"`) }),
    nativeIndex: refOf(root, { file: `${dir(n)}/index.ts`, at: new RegExp(`from "\\./${id}"`) }),
  };
}

// --- Kit comparison --------------------------------------------------------------------------

export interface KitCell {
  /** The kit has the component's file. */
  present: boolean;
  /** The docs say the component does not exist on this kit's platforms. */
  na: boolean;
  /** The file draws its classes from a spec (`defineVariants(`). */
  spec: boolean;
  /** The file imports a primitive: Radix on the web, the vendored rn-primitives on the phone. */
  primitive: boolean;
  /** Token reads as values (`t.…`): a number a class cannot say (a shadow, a chart's geometry, a font file), and 1.2's way in a component not yet on a spec. */
  refs: number;
  branches: number;
}

export interface MatrixRow {
  id: string;
  name: string;
  category: string;
  /** The docs' `kind`: a primitive is one part with behaviour of its own, a pattern composes primitives. */
  kind: ComponentDocs["kind"];
  react: KitCell;
  native: KitCell;
}

export interface KitMatrix {
  rows: MatrixRow[];
  /** Component files in a kit that no docs file describes. */
  undocumented: { react: string[]; native: string[] };
  summary: { documented: number; both: number; onlyReact: number; onlyNative: number; neither: number; spec: { react: number; native: number }; legacy: { react: number; native: number } };
}

const cell = (root: string, f: FileScan | undefined, na: boolean): KitCell => {
  const src = f ? stripComments(readFileSync(join(root, f.file), "utf8")) : "";
  return { present: !!f, na, spec: /\bdefineVariants\(/.test(src), primitive: PRIMITIVE_IMPORT.test(src), refs: f?.tokenRefs ?? 0, branches: f?.platformBranches.length ?? 0 };
};

/** Every documented component against both kits, with what the files read. */
export function kitMatrix(root: string, scan: Scan): KitMatrix {
  const [react, native] = scan.kits;
  const byId = (files: FileScan[] | undefined) => new Map((files ?? []).map((f) => [f.id, f]));
  const reactFiles = byId(react?.files);
  const nativeFiles = byId(native?.files);
  const categoryName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const rows = components.map((doc): MatrixRow => {
    const isNa = (...ps: ("web" | "desktop" | "mobile")[]) => ps.every((p) => doc.platforms[p].status === "not-applicable");
    return {
      id: doc.id,
      name: doc.name,
      category: categoryName[doc.category] ?? doc.category,
      kind: doc.kind,
      react: cell(root, reactFiles.get(doc.id), isNa("web", "desktop")),
      native: cell(root, nativeFiles.get(doc.id), isNa("mobile")),
    };
  });
  const ids = new Set(components.map((c) => c.id));
  return {
    rows,
    undocumented: { react: [...reactFiles.keys()].filter((id) => !ids.has(id)), native: [...nativeFiles.keys()].filter((id) => !ids.has(id)) },
    summary: {
      documented: rows.length,
      both: rows.filter((r) => r.react.present && r.native.present).length,
      onlyReact: rows.filter((r) => r.react.present && !r.native.present).length,
      onlyNative: rows.filter((r) => !r.react.present && r.native.present).length,
      neither: rows.filter((r) => !r.react.present && !r.native.present).length,
      spec: { react: rows.filter((r) => r.react.spec).length, native: rows.filter((r) => r.native.spec).length },
      legacy: { react: rows.filter((r) => r.react.present && r.react.refs > 0).length, native: rows.filter((r) => r.native.present && r.native.refs > 0).length },
    },
  };
}

/** One kit's file for a component, as facts a reader can compare: what it imports to be styled and to behave, and what it still reads as values. */
export interface SideFacts {
  file: string;
  lines: number;
  /** The spec it reads (`buttonSpec`) and the function that merges the classes. */
  spec: string;
  merge: string;
  /** The primitives it imports (`slot`, `dialog`). */
  primitives: string[];
  /** Class strings the file itself writes, beyond the spec's. */
  classStrings: number;
  /** `usePress()` / `useInteraction()` in the file. */
  stateHook: string | null;
  /** Token reads as values (`t.…`). */
  refs: number;
  branches: number;
}

export interface SpecCompare {
  id: string;
  /** The spec both kits read: each slot with the classes it always has, and each variant with its values. */
  slots: { slot: string; classes: string }[];
  variants: { name: string; values: string[] }[];
  react: SideFacts | null;
  native: SideFacts | null;
}

const sideFacts = (root: string, f: FileScan | undefined): SideFacts | null => {
  if (!f) return null;
  const raw = readFileSync(join(root, f.file), "utf8");
  const src = stripComments(raw);
  return {
    file: f.file,
    lines: raw.split("\n").length,
    spec: /defineVariants\((\w+)/.exec(src)?.[1] ?? "none",
    merge: /merge:\s*(\w+)/.exec(src)?.[1] ?? "none",
    primitives: [...src.matchAll(/from "(?:\.\.\/)+primitives\/([\w-]+)"/g)].map((m) => m[1]!),
    classStrings: f.classes.length,
    stateHook: /\buse(Press|Interaction)\(/.exec(src)?.[0].replace("(", "()") ?? null,
    refs: f.tokenRefs,
    branches: f.platformBranches.length,
  };
};

/** One component's two files side by side, and the one spec both read. */
export function compareSpec(root: string, scan: Scan, id: string): SpecCompare {
  const [react, native] = scan.kits;
  const spec = (variantSpecs as Record<string, { slots: Record<string, string>; variants?: Record<string, Record<string, unknown>> }>)[id];
  if (!spec) throw new Error(`architecture: ${id} has no spec in variantSpecs`);
  return {
    id,
    slots: Object.entries(spec.slots).map(([slot, classes]) => ({ slot, classes })),
    variants: Object.entries(spec.variants ?? {}).map(([name, values]) => ({ name, values: Object.keys(values) })),
    react: sideFacts(root, react?.files.find((f) => f.id === id)),
    native: sideFacts(root, native?.files.find((f) => f.id === id)),
  };
}

interface DifferenceSpec {
  what: string;
  react: { at: Spot; says: () => string };
  native: { at: Spot; says: () => string };
}

const BUTTON_REACT = "packages/react/src/components/actions/button.tsx";
const BUTTON_NATIVE = "packages/react-native/src/components/actions/button.tsx";
/** What the two kits share: the Button's styling decisions, one spec (classes) both read: the web with Tailwind, the phone with Uniwind. */
const BUTTON_SPEC = "packages/core/src/variants/actions/button.ts";

/** Written by hand, each end tied to its line; the values in the sentences are read from the tokens. */
const BUTTON_DIFFERENCES: DifferenceSpec[] = [
  {
    what: "Ink, pressed",
    react: { at: { file: BUTTON_SPEC, at: /Ink turns to the brand on hover and one step deeper/ }, says: () => "Pressed fill is active:bg-primary-active (color.background.brand.pressed), one step deeper than the coral it turned on hover." },
    native: { at: { file: BUTTON_SPEC, at: /ink: \{ button: / }, says: () => "The same spec line, through Uniwind: active:bg-primary-active, with the label and icon ink following the press (data-af-force)." },
  },
  {
    what: "Label size",
    react: { at: { file: BUTTON_SPEC, at: /md: \{ button: `\$\{WORDS\} h-action-md/ }, says: () => `sm and md are text-size-caption (font.size.caption: ${acrossProfiles("font.size.caption")}), lg text-size-body-sm (font.size.bodySm: ${acrossProfiles("font.size.bodySm")}).` },
    native: { at: { file: BUTTON_SPEC, at: /md: \{ button: `\$\{WORDS\} h-action-md/ }, says: () => `The same spec line: mobile:text-size-body at every size, the phone's body size (font.size.body: ${acrossProfiles("font.size.body")}).` },
  },
  {
    what: "Icon size",
    react: { at: { file: BUTTON_SPEC, at: /sm: \{ button: `\$\{WORDS\} h-action-sm/ }, says: () => `sm is size-icon-sm (size.icon.sm: ${acrossProfiles("size.icon.sm")}), md and lg size-icon-md (size.icon.md: ${acrossProfiles("size.icon.md")}).` },
    native: { at: { file: BUTTON_NATIVE, at: /icon: \{ slot: "button-icon", className: iconClass/ }, says: () => `mobile:size-icon-default at every size, read by each <Icon> child from the slot's classes (size.icon.default: ${acrossProfiles("size.icon.default")}).` },
  },
  {
    what: "Hover",
    react: { at: { file: BUTTON_SPEC, at: /primary: \{ button: ".*hover:bg-primary-hover/ }, says: () => "Every variant has a hover look." },
    native: { at: { file: BUTTON_NATIVE, at: /A phone has no hover/ }, says: () => "None, by design." },
  },
  {
    what: "Press feedback",
    react: { at: { file: BUTTON_SPEC, at: /active:bg-primary-active"/ }, says: () => "Changes the background only." },
    native: { at: { file: BUTTON_SPEC, at: /mobile:active:scale-97/ }, says: () => "Changes the background and scales the button to 97% (mobile:active:scale-97)." },
  },
  {
    what: "Shortcut hint",
    react: { at: { file: BUTTON_REACT, at: /kbd: \{ slot: "button-shortcut"/ }, says: () => "A <Kbd> child, drawn as the button's quiet hint through formatShortcut()." },
    native: { at: { file: BUTTON_NATIVE, at: /^export interface ButtonProps/ }, says: () => "None: the phone has no keyboard hint." },
  },
];

export interface Difference {
  what: string;
  react: { ref: string; says: string };
  native: { ref: string; says: string };
}

export function buttonDifferences(root: string): Difference[] {
  return BUTTON_DIFFERENCES.map((d) => ({
    what: d.what,
    react: { ref: refOf(root, d.react.at), says: d.react.says() },
    native: { ref: refOf(root, d.native.at), says: d.native.says() },
  }));
}

// --- Findings --------------------------------------------------------------------------------

/** How many component files of a kit match a pattern (read from the files: the scan does not hold their text). */
function filesMatching(scan: Scan, kitIndex: number, re: RegExp, includeSupport = false): number {
  const root = repoRoot();
  const kit = scan.kits[kitIndex];
  if (!kit) return Number.NaN;
  return [...kit.files, ...(includeSupport ? kit.support : [])].filter((f) => re.test(stripComments(readFileSync(join(root, f.file), "utf8")))).length;
}

/** The scan's current value for a number a finding quotes. */
export function countOf(scan: Scan, key: CountKey): number {
  const t = scan.tokens;
  const kit = (name: string) => scan.kits.find((k) => k.kit === `packages/${name}`);
  switch (key) {
    case "tokens.total":
      return t.total;
    case "tokens.withoutDescription":
      return t.withoutDescription.length;
    case "tokens.unread":
      return t.unread.length;
    case "tokens.sameLightDark":
      return t.sameLightDark.length;
    case "tokens.sameInDarkByDesign":
      return t.sameInDarkByDesign.length;
    case "semantic.names":
      return vocabulary().names;
    case "semantic.componentAliases":
      return vocabulary().componentAliases;
    case "specs":
      return vocabulary().specs;
    case "react.specFiles":
      return filesMatching(scan, 0, /\bdefineVariants\(/);
    case "react-native.specFiles":
      return filesMatching(scan, 1, /\bdefineVariants\(/);
    case "react.useInteraction":
      return filesMatching(scan, 0, /\buseInteraction\(/, true) - 1; // the hook's own file defines it
    default: {
      const [name, what] = key.split(".") as ["react" | "react-native", "files" | "colours" | "dimensions"];
      return kit(name)?.totals[what] ?? Number.NaN;
    }
  }
}

/** A finding's references as `path` or `path:line`, each found by pattern so a moved line follows and a deleted one fails the build. */
export function findingRefs(root: string, f: Finding): string[] {
  return f.refs.map((r) => (typeof r === "string" ? r : refOf(root, r)));
}

/** Every `file:line` the page cites from its own data (not the findings, which have their own check). */
export function citedRefs(root: string, scan: Scan): string[] {
  const refs = [
    ...packages(root).flatMap((p) => p.keyFiles.map((k) => k.ref)),
    ...[...REACT_STEPS, ...NATIVE_STEPS].flatMap((s) => (s.at ? [refOf(root, s.at)] : [])),
    ...HELPERS.flatMap((h) => [h.react?.def, h.native?.def].flatMap((d) => (d ? [refOf(root, d)] : []))),
    ...buttonDifferences(root).flatMap((d) => [d.react.ref, d.native.ref]),
    refOf(root, README_NOTE),
    ...Object.values(componentFiles(root, scan, EXAMPLE_COMPONENT)),
    ...FINDINGS.flatMap((f) => findingRefs(root, f)),
  ];
  return [...new Set(refs)];
}

/** The component the page uses as its worked example. */
export const EXAMPLE_COMPONENT = "button";

/** Where the repository says whether an app consumes the kits: the README, as a file (its wording is not this page's to pin). */
export const README_NOTE: Spot = { file: "README.md" };

/** Every reference in `FINDINGS` that does not name a real file or line, as messages. */
export function brokenFindingRefs(root: string): string[] {
  const out: string[] = [];
  for (const f of FINDINGS) {
    let refs: string[];
    try {
      refs = findingRefs(root, f);
    } catch (e) {
      out.push(`${f.id}: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    for (const ref of refs) {
      const m = /^(.+?)(?::(\d+))?$/.exec(ref);
      const file = m?.[1] ?? ref;
      const abs = join(root, file);
      if (!existsSync(abs)) {
        out.push(`${f.id}: ${file} does not exist`);
        continue;
      }
      if (m?.[2]) {
        const lines = readFileSync(abs, "utf8").split("\n").length;
        if (Number(m[2]) > lines || Number(m[2]) < 1) out.push(`${f.id}: ${ref} is past the end of the file (${lines} lines)`);
      }
    }
  }
  return out;
}

// --- The ecosystem drawing -------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export interface EcosystemFacts {
  tokenLeaves: number;
  themes: number;
  profiles: number;
  /** The names a class can write, and the specs that use them. */
  names: number;
  specs: number;
  react: { components: number; onSpecs: number };
  native: { components: number; onSpecs: number };
  docs: number;
  screens: number;
}

/** The ecosystem map as SVG: the five packages, the two kits and the catalogue, and what lives in other repositories. Colours are CSS classes the page styles from the site's variables. */
export function ecosystemSvg(f: EcosystemFacts): string {
  type N = { x: number; y: number; w: number; h: number; cls: string; href?: string; t: string; s: string; m: string };
  const nodes: Record<string, N> = {
    desktopApp: { x: 12, y: 16, w: 250, h: 70, cls: "ext", t: "AntFabric desktop app", s: "Tauri · other repository", m: "its own component layer" },
    productTokens: { x: 287, y: 16, w: 250, h: 70, cls: "ext", t: "@antfabric/design-tokens", s: "the product's token layer", m: "generated/tokens.json" },
    webApp: { x: 562, y: 16, w: 250, h: 70, cls: "ext", t: "AI Console / web app", s: "no app exists yet", m: "web profile is our own, confirmed" },
    mobileApp: { x: 837, y: 16, w: 250, h: 70, cls: "ext", t: "AntFabric mobile app", s: "Expo · other repository", m: "theme/tokens.ts" },
    core: { x: 330, y: 170, w: 440, h: 86, cls: "core", href: "#tokens", t: "@antfabric/ui-core", s: "tokens.ts · theme.css · variants/ · theme.ts", m: `${f.tokenLeaves} token leaves · ${f.names} class names · ${f.specs} specs` },
    react: { x: 20, y: 340, w: 390, h: 86, cls: "react", href: "#packages", t: "@antfabric/ui-react", s: "web + desktop · Radix + Tailwind classes", m: `${f.react.components} components · ${f.react.onSpecs} on a spec` },
    docs: { x: 440, y: 340, w: 220, h: 86, cls: "docs", href: "#packages", t: "@antfabric/ui-docs", s: "props · platforms · flows", m: `${f.docs} documented` },
    native: { x: 690, y: 340, w: 390, h: 86, cls: "native", href: "#packages", t: "@antfabric/ui-react-native", s: "mobile · Uniwind classes on rn-primitives", m: `${f.native.components} components · ${f.native.onSpecs} on a spec` },
    catalogue: { x: 250, y: 500, w: 600, h: 76, cls: "cat", href: "#components", t: "apps/catalogue (Astro)", s: "draws both kits live · react-native becomes react-native-web", m: `${f.screens} screens · scripts: check, frames, rerender, report` },
  };
  // [from, to, label, dashed, anchor on from's bottom edge, anchor on to's top edge]
  const edges: [string, string, string, boolean, number, number][] = [
    ["desktopApp", "core", "values copied by hand", true, 0.5, 0.1],
    ["productTokens", "core", "mirrored by hand", true, 0.5, 0.35],
    ["webApp", "core", "no source: our own values", true, 0.5, 0.65],
    ["mobileApp", "core", "values copied by hand", true, 0.5, 0.9],
    ["desktopApp", "react", "no import yet", true, 0.2, 0.2],
    ["mobileApp", "native", "no import yet", true, 0.8, 0.8],
    ["core", "react", "tokensCss() → <style> · theme.css · specs", false, 0.15, 0.6],
    ["core", "docs", "types + MOTION", false, 0.5, 0.5],
    ["core", "native", "resolveTokens() · semanticVars() · specs", false, 0.85, 0.4],
    ["react", "catalogue", "islands", false, 0.5, 0.2],
    ["docs", "catalogue", "docs, scenes, screens", false, 0.5, 0.5],
    ["native", "catalogue", "via react-native-web", false, 0.5, 0.8],
  ];
  const edge = ([a, b, label, dashed, fa, fb]: (typeof edges)[number]) => {
    const A = nodes[a]!;
    const B = nodes[b]!;
    const x1 = A.x + A.w * fa;
    const y1 = A.y + A.h;
    const x2 = B.x + B.w * fb;
    const y2 = B.y;
    const my = (y1 + y2) / 2;
    const lx = (x1 + x2) / 2;
    const ly = my + 4;
    return `<g class="eco-edge${dashed ? " dashed" : ""}"><path d="M${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}" marker-end="url(#eco-arrow)"/><text class="bg" x="${lx}" y="${ly}" text-anchor="middle">${esc(label)}</text><text x="${lx}" y="${ly}" text-anchor="middle">${esc(label)}</text></g>`;
  };
  const node = (n: N) => {
    const body = `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10"/><text class="t" x="${n.x + 14}" y="${n.y + 24}">${esc(n.t)}</text><text class="s" x="${n.x + 14}" y="${n.y + 42}">${esc(n.s)}</text><text class="m" x="${n.x + 14}" y="${n.y + 60}">${esc(n.m)}</text>`;
    return n.href ? `<a class="eco-node ${n.cls} link" href="${n.href}">${body}</a>` : `<g class="eco-node ${n.cls}">${body}</g>`;
  };
  return `<svg class="eco" viewBox="0 0 1100 596" role="img" aria-label="How the packages, kits, catalogue and product apps connect"><defs><marker id="eco-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="eco-arrowhead"/></marker></defs>${edges.map(edge).join("")}${Object.values(nodes).map(node).join("")}</svg>`;
}
