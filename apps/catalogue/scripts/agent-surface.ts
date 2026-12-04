/**
 * The agent surface: the two files an agent reads before it touches the library.
 *
 *   componentsJson()  `packages/docs/components.json`, served at `/components.json`: every component's props, parts,
 *                     accessibility, examples and files, from the docs
 *   llmsTxt()         `llms.txt` at the repository root, served at `/llms.txt`: what the library is, where the data is,
 *                     the authoring rules, the component to copy
 *
 * `pnpm tokens:build` writes both; `pnpm check agent` fails when either differs from what these return, or when
 * `components.json` cites a path that is not there. Nothing here is typed by hand but the rule text.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pascal, tokenMeta, variantSpecs } from "@antfabric/ui-core";
import { categories, components, levels, screens, type ComponentDocs, type EdgeCase, type Example, type PropDoc } from "@antfabric/ui-docs";
import { repoRoot } from "../src/lib/scan";
import { tokenPaths } from "./token-leaves";
import { KEYS_DEPRECATED_IN, KEYS_REMOVED_IN, isDeprecatedKey } from "../../../packages/core/src/deprecated-keys";

/** How many tokens carry `$deprecated` in `tokens.json`: the keys nothing reads (`deprecated-keys.ts`). */
const deprecatedCount = () => tokenPaths().filter(isDeprecatedKey).length;

const PLATFORMS = ["web", "desktop", "mobile"] as const;

/** The paths `components.json` cites, relative to the repository root. `null` where a kit has no such file. */
export function componentPaths(c: Pick<ComponentDocs, "id" | "category">) {
  const root = repoRoot();
  const at = (p: string) => (existsSync(join(root, p)) ? p : null);
  return {
    react: at(`packages/react/src/components/${c.category}/${c.id}.tsx`),
    reactNative: at(`packages/react-native/src/components/${c.category}/${c.id}.tsx`),
    docs: at(`packages/docs/src/components/${c.category}/${c.id}.ts`),
    spec: at(`packages/core/src/variants/${c.category}/${c.id}.ts`),
  };
}

/** A scene is the catalogue's drawing of a slot (`{ el: "view", … }`): useful to the playground, noise to an agent. */
const isScene = (v: unknown): boolean => (Array.isArray(v) ? v.some(isScene) : typeof v === "object" && v !== null && typeof (v as { el?: unknown }).el === "string");

/** An object without its undefined keys, in the order they were written. */
const defined = <T extends object>(o: T): Partial<T> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

function prop(p: PropDoc) {
  // `default` is the kit's own; `sample` is the value the catalogue shows (AntFabric's showcase), left out when it is a drawing.
  return defined({ type: p.type, description: p.description, default: p.default, sample: isScene(p.sample) ? undefined : p.sample, options: p.options, required: p.required || undefined, platforms: p.platforms, args: p.args, changes: p.changes });
}

/** Docs schema v2: a compound component's parts with their own props. Not in a v1 component's entry at all. */
function compoundParts(parts: NonNullable<ComponentDocs["parts"]>) {
  return Object.fromEntries(
    Object.entries(parts).map(([name, p]) => [name, defined({ slot: p.slot, element: p.element, primitive: p.primitive, description: p.description, required: p.required || undefined, internal: p.internal, platforms: p.platforms, props: Object.fromEntries(Object.entries(p.props).map(([k, d]) => [k, prop(d)])) })]),
  );
}

/** A list longer than this in an example (the full emoji set) is written as its length: the data is the entry it came from, not the example's. */
const LONG_LIST = 100;

function example(e: Example) {
  const props: Record<string, unknown> = {};
  const slots: string[] = [];
  for (const [k, v] of Object.entries(e.props ?? {})) {
    if (isScene(v)) slots.push(k);
    else props[k] = Array.isArray(v) && v.length > LONG_LIST ? `[${v.length} items]` : v;
  }
  return defined({ name: e.name, description: e.description, props, slots: slots.length ? slots : undefined, platforms: e.platforms, os: e.os, state: e.state });
}

const edgeCase = (e: EdgeCase) => ({ title: e.title, platforms: e.platforms, handling: e.handling });

function component(c: ComponentDocs) {
  return {
    id: c.id,
    name: c.name,
    category: c.category,
    level: c.level,
    status: c.status,
    support: Object.fromEntries(PLATFORMS.map((p) => [p, c.platforms[p].status])),
    description: c.description,
    files: componentPaths(c),
    exports: { component: pascal(c.id), props: `${pascal(c.id)}Props` },
    kind: c.kind,
    props: Object.fromEntries(Object.entries(c.props).map(([k, p]) => [k, prop(p)])),
    // The compound parts (slot, element, primitive, props), where the docs declare them.
    parts: c.parts ? compoundParts(c.parts) : [],
    a11y: c.a11y ?? null,
    states: c.states,
    examples: c.examples.map(example),
    edgeCases: c.edgeCases?.map(edgeCase),
    platforms: Object.fromEntries(PLATFORMS.map((p) => [p, defined(c.platforms[p])])),
    related: c.related,
    flows: c.flows?.map((f) => ({ id: f.id, title: f.title, platforms: f.platforms })),
  };
}

export const COMPONENTS_DESCRIPTION =
  "Every AntFabric UI component as data, for an agent that has to use one or build one. Written by `pnpm tokens:build` " +
  "(apps/catalogue/scripts/agent-surface.ts) from the docs in packages/docs/src/components/<category>/<id>.ts; `pnpm check agent` " +
  "fails when it is stale. Served at /components.json. " +
  "Per component: `props` (as the docs declare them, the contract both kits implement: `type`, `default` (the kit's own), `sample` " +
  "(the catalogue's example value, AntFabric's showcase, where it has one), `options`, `required`, " +
  "`platforms` when not all, and for an event its `args` and the prop it `changes`), `parts` (a compound component's parts: " +
  "slot, element, primitive and props), `a11y`, `examples` (prop objects; `slots` names a prop that held a " +
  "drawing, left out), `platforms` (what each kit builds on, import line, notes, keyboard, gestures), `related`, and `files`: the " +
  "paths in the repository (`null` where that kit has no file because the component is not on that platform). Tokens are in " +
  "packages/core/tokens.json; a component's look is its spec (`files.spec`, `defineVariants` in packages/core/src/variants/). " +
  "Props, parts and specs are in AUTHORING.md.";

/**
 * JSON with one line per small thing: an object or array that fits in 110 columns is written on one line, anything bigger is
 * opened. The same tree always prints the same, and a change to one prop or one token touches one line.
 */
function pretty(value: unknown, indent = ""): string {
  const flat = JSON.stringify(value);
  if (flat === undefined) return "null";
  if (value === null || typeof value !== "object") return flat;
  const entries = Array.isArray(value) ? value.map((v) => [null, v] as const) : Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v] as const);
  if (!entries.length) return Array.isArray(value) ? "[]" : "{}";
  const one = (e: readonly [string | null, unknown]) => (e[0] === null ? "" : `${JSON.stringify(e[0])}: `) + pretty(e[1], "");
  const [open, close] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  const inline = `${open}${Array.isArray(value) ? "" : " "}${entries.map(one).join(", ")}${Array.isArray(value) ? "" : " "}${close}`;
  if (indent.length + inline.length <= 110 && !inline.includes("\n")) return inline;
  const inner = indent + "  ";
  return `${open}\n${entries.map((e) => `${inner}${e[0] === null ? "" : `${JSON.stringify(e[0])}: `}${pretty(e[1], inner)}`).join(",\n")}\n${indent}${close}`;
}

/** `packages/docs/components.json`. */
export function componentsJson(): string {
  const sorted = [...components].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const doc = {
    $description: COMPONENTS_DESCRIPTION,
    categories: categories.map((c) => ({ id: c.id, name: c.name, description: c.description })),
    levels: levels.map((l) => ({ id: l.id, name: l.name, description: l.description })),
    components: Object.fromEntries(sorted.map((c) => [c.id, component(c)])),
  };
  return pretty(doc) + "\n";
}

/** Every repository path `components.json` cites. */
export function citedPaths(json = componentsJson()): { id: string; path: string }[] {
  const doc = JSON.parse(json) as { components: Record<string, { files: Record<string, string | null> }> };
  return Object.entries(doc.components).flatMap(([id, c]) => Object.values(c.files).flatMap((p) => (p ? [{ id, path: p }] : [])));
}

/* ---------- llms.txt ---------- */

const RULES = [
  "Two files, one API. Every component is `packages/react/src/components/<category>/<id>.tsx` (web and desktop, on Radix) and `packages/react-native/src/components/<category>/<id>.tsx` (phone, on the rn-primitives vendored in `packages/react-native/src/primitives/`). Both take the props the docs declare for their platforms and draw the same parts with the same names (`Dialog`, `DialogContent`, `DialogTitle`), as shadcn's are. Export each from its category's `index.ts`, or from the kit's `src/data/`, `src/shell/` or `src/chat/` entry when it ships from `./data`, `./shell` or `./chat`.",
  "The docs file is the contract: `packages/docs/src/components/<category>/<id>.ts` (schema v2: `kind` `primitive` or `pattern`, `parts` with each part's `slot`, `element`, `primitive` and props, platforms, a11y, examples, edge cases, flows), listed in `packages/docs/src/components/index.ts`. Write it first. Its `level` is `atom` (one control or mark), `molecule` (a few atoms doing one job) or `organism` (a whole region of a screen); a component may import only components at its own level or below, and `pnpm check` holds that. Sample data is AntFabric's own (`#platform-eng`, real names, the AI agent \"Fabric\"), never lorem ipsum.",
  "Styles are a spec, one per component: `defineVariants` class strings per slot in `packages/core/src/variants/<category>/<id>.ts`, listed in `variantSpecs` (`packages/core/src/variants/index.ts`) and read by both kits: Tailwind v4 on the web, Uniwind 1.14 on the phone. Variant names and values are the documented props. There are no recipes, no `styles` prop and no inline styles over tokens.",
  "Classes are the kit's vocabulary only: semantic utilities (`bg-primary`, `text-muted-foreground`, `h-control-md`, `rounded-card`, from `packages/core/src/semantic.ts` through `theme.css`) and the 4px scale. No arbitrary value, no opacity modifier, no `color-mix()`, no default palette, no `sm:` breakpoint; platform and OS are variants (`desktop:`, `mobile:`, `mac:`, `ios:`, `dark:`), states are `hover:`, `active:`, `focus-visible:`, `disabled:`. A colour or size literal in a kit file fails `pnpm check literals`. Where two themes must differ, add a semantic role read by two or more components, never a component token (`AUTHORING.md` section 7).",
  "Mark every part: each slot draws `data-slot=\"<slot>\"` (the root's is the id, every other `<id>-<part>`), on the web and the phone (`slotProps(slot)`). Every part takes `className`, merged over its own with `cn()` (tailwind-merge with the kit's vocabulary), so the product's class wins; a pattern also takes `classNames` keyed by slot. On the web a part extends its element's or primitive's props and spreads them; `asChild` draws the look on the one child.",
  "Events are the platform's: on the web a press is `onClick(event)`, on the phone `onPress()`. Never pass a handler straight through (`onClick={onPress}`): wrap it. A prop a press changes (`checked`, `open`, `value`) goes through `useControllable(value, onEvent)`, the event is named `on<Prop>Change` and the docs declare it with `changes: \"<prop>\"`. There is no `onChange` (but an Input's DOM event).",
  "React Native kit: the spec through `defineVariants(spec, { merge: nativeClasses })`; every `Text` takes its slot's type (`splitType` splits a part into `view` and `text`), every `Icon` gets a colour; a part learns its control's state through `data-af-force`; fonts are files (`font-sans font-semibold` draws `Geist-SemiBold`); `usePress()`, no hover; never `{str && <X />}` with a string or number.",
  "Words the component draws come from `useStrings(\"<id>\", strings)` (`packages/core/src/strings/<category>.ts`); text is `children`. Import sibling components from their files (`../actions/button`), never from the kit's index. Icons are lucide names in kebab case, registered in the kit's `src/lib/icons.ts`. Shortcuts are written `Mod+Enter` and drawn with `formatShortcut(keys, os)` or a `<Kbd keys>`.",
  "Accessibility: every icon-only control has a label; the docs' `a11y` says the role and the label. A status is said with `announce()`, never a live region.",
  "Run `pnpm check <id>` until it passes: it type-checks both kits, checks the docs, the spec, the classes and the props parity, renders every example, variant, state and edge case on every OS in both themes, and re-renders through every state. `pnpm check` runs everything. `pnpm frames <id>` shows where flow presses land.",
  "Status: a component's own `status` in the docs is `\"stable\"`, `\"beta\"` or `\"draft\"` (a new one is `draft`); each platform's `platforms.<p>.status` is `\"ready\"`, `\"partial\"`, `\"planned\"` or `\"not-applicable\"` (with an `alternative`).",
  "Decisions that are the owner's (a value that differs between the kits, a new token or role) go in a GitHub issue, stating what the components do now and naming the component. Do not publish by hand: a merge to `main` publishes (`RELEASING.md`).",
];

/** The text of `llms.txt`: constants for the rules, counts and ids from the data. */
export function llmsTxt(): string {
  const sorted = [...components].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const groups = new Map<string, number>();
  for (const p of tokenPaths()) groups.set(p.split(".")[0]!, (groups.get(p.split(".")[0]!) ?? 0) + 1);
  const withSpec = sorted.filter((c) => c.id in variantSpecs).length;
  const on = (p: (typeof PLATFORMS)[number]) => sorted.filter((c) => c.platforms[p].status !== "not-applicable").length;
  const button = components.find((c) => c.id === "button");
  if (!button) throw new Error("llms.txt: the canonical component, button, is not in the docs");
  const f = componentPaths(button);

  const lines: string[] = [];
  const add = (...l: string[]) => lines.push(...l);

  add(
    "# AntFabric UI",
    "",
    `> One component library for AntFabric's web (TanStack Start), desktop (Tauri) and mobile (Expo) apps, written as real components. Two kits take the same props: \`@antfabric/ui-react\` draws web and desktop, \`@antfabric/ui-react-native\` draws the phone. ${sorted.length} components in ${categories.length} categories (${on("web")} on web, ${on("desktop")} on desktop, ${on("mobile")} on mobile), ${withSpec} variant specs, ${tokenPaths().length} design tokens, ${screens.length} sample screens.`,
    "",
    "Paths are relative to the repository root. A path that starts with `/` is on the catalogue site, a static Astro site (`apps/catalogue`) that draws every component live on each platform.",
    "",
    "## Packages",
    "",
    "- `@antfabric/ui-react`: web and desktop. Peers: `react` and `react-dom` 19.1+, `lucide-react`. Built on Radix. Your Tailwind v4 stylesheet compiles its classes: `@import \"tailwindcss\"; @import \"@antfabric/ui-core/theme.css\";` and an `@source` line for each package's `dist`. Wrap the app in `AntFabricRoot` (`platform`, `os`, `osVersion`, `scheme`, `theme`). With no `theme` it draws `themes.neutral`; AntFabric's own look is `themes.antfabric`.",
    "- `@antfabric/ui-react-native`: the phone. Peers: `react` 19.1+, `react-native` 0.81+, `react-native-svg`, `lucide-react-native`, `uniwind` exactly 1.14.0 with `tailwindcss` v4 (its peer), optionally `expo-glass-effect`. Built on vendored rn-primitives and drawn through Uniwind: Uniwind's Metro plugin over a `global.css` that imports `tailwindcss`, `uniwind`, `@antfabric/ui-core/theme.css` and `native.css`. Wrap the app in `ThemeProvider` (`scheme`, `theme`, `portalHost` for full-screen overlays).",
    "- `@antfabric/ui-core`: tokens, the components' variant specs (`defineVariants`), the Tailwind vocabulary (`theme.css`, `native.css`, `semantic.json`), themes (`defineTheme({ name, extends, brand, fonts, tokens })`, `themes`), the strings, the token stylesheet, the Geist font files. Both kits depend on it, on the same version.",
    "- Restyling: a theme for what every component shares (its brand, fonts and the semantic roles such as `radius.action`); `className` on a part, or `classNames` keyed by `data-slot` on a pattern, for one place. The product's class wins (tailwind-merge).",
    "- Each kit has three more entries, not part of its root, so an app that never imports one carries none of it: `./data` (KPIs, charts, panels and tables; brings recharts or gifted-charts), `./shell` (the app frame and the pictures of native surfaces: title bars, menus, rails, sidebar, tab bar, OS notification, tray menu, app badge) and `./chat` (the conversation idiom: Message, Composer, ReactionPill, ThreadSummary, TypingIndicator, MessageDivider and, on the web, MessageActions; the agent components stay in the root). Import from `@antfabric/ui-react/data`, `@antfabric/ui-react/shell` or `@antfabric/ui-react/chat`, and the same three names under `@antfabric/ui-react-native`; each component's `platforms.<p>.import` in `/components.json` is its exact line.",
    "- Install, the Tailwind and Uniwind setup, fonts, themes and strings: `/install.md` (`CONSUMING.md` in the repository; `/install` on the catalogue is the same guide for a person). How a component is written: `AUTHORING.md`.",
    "- Moving an app from 1.2 to 2.0: `MIGRATION-2.0.md` (https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION-2.0.md), every break by area. From 0.1 to 1.2: `MIGRATION.md` (https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION.md).",
    "",
    "## The data",
    "",
    `- \`/tokens.json\` (\`packages/core/tokens.json\`): the ${tokenPaths().length} design tokens in the W3C Design Tokens format (${tokenPaths().filter((p) => tokenMeta(p).visibility === "internal").length} of them \`visibility: internal\` under \`$extensions\`: one component's private geometry and the pictures of OS chrome, which resolve and are not for new work). Each has \`$type\`, \`$value\` (light theme, desktop profile), \`$description\` (when to use it), and every mode under \`$extensions["com.antfabric"].modes\` (\`{ light, dark }\` or \`{ web, desktop, mobile }\`). A token's path is its name (\`color.text.muted\`, \`t.color.text.muted\` in a kit) and its CSS variable is \`--af-color-text-muted\`. ${groups.size} groups: the semantic foundations (\`color\`, \`size\`, \`space\`, \`radius\`, \`border\`, \`font\`, \`elevation\`, \`motion\`, \`zIndex\`, \`opacity\`, \`effect\`) and the component groups 1.2 left (\`button\`, \`chart\`, \`dialog\`...), which components read through the Tailwind roles and new work does not add to. ${deprecatedCount()} of them carry \`$deprecated\`: no component reads one since 2.0 (deprecated in ${KEYS_DEPRECATED_IN}, removed in ${KEYS_REMOVED_IN}), so a theme that sets one changes nothing; never set one in a theme, and write what its \`$deprecated\` says instead (\`pnpm describe tokens --deprecated\`). Each Tailwind role (\`bg-primary\`, \`h-control-md\`) is an alias of one token: \`packages/core/semantic.json\` (\`@antfabric/ui-core/semantic.json\`) lists them.`,
    "- `/naming.json` (`packages/core/naming.json`): how tokens are named, as data: the grammar, each category's properties, the words a component token's key ends in, the glossary, and every group with its tier and the components that own it. " +
      "A semantic token is `category.property.role` (`color.text.muted`, `size.control.md`, `font.lineHeight.body`); a component token is `componentId.key`, one camelCase key that ends in what the value is (`chip.removeSize`, `select.panelMaxHeight`, `chart.gridColor`). " +
      "A mode (light, dark; web, desktop, mobile) is never in a name. A token renamed in 1.1 or 1.2 is under its new path only (the old names were removed in 2.0; `npx af-tokens-codemod <dir>` rewrites them, from `@antfabric/ui-core/renames.json`). `pnpm check names` holds the grammar.",
    `- \`/components.json\` (\`packages/docs/components.json\`): all ${sorted.length} components. Per component: \`props\` (type, default, the catalogue's sample value where there is one, options, required, platforms, event args and the prop an event changes), \`parts\`, \`a11y\`, \`examples\`, \`platforms\` notes, \`related\`, and \`files\`: the paths of both kits, the docs and the spec.`,
    "- `pnpm tokens:build` generates the committed files: `packages/core/tokens.json`, `theme.css`, `native.css`, `semantic.json`, `naming.json`, `packages/core/src/tw-merge-config.ts`, `GLOSSARY.md`, `packages/docs/components.json` and this `llms.txt`. `pnpm check` fails when one is stale. Never edit them by hand; run it after any change to the docs or a token.",
    "- `pnpm describe` lists components by category; `pnpm describe <id>` prints one component's props, parts, a11y, examples, states, edge cases, matrix, source, flows, related and its four file paths; `pnpm describe tokens` lists the token groups; `pnpm describe tokens <group>` prints each token's path, CSS variable, value per mode, reference and description. Add `--json` to any of them. Run it instead of reading six files.",
    "",
    "## Writing a component",
    "",
    ...RULES.map((r, i) => `${i + 1}. ${r}`),
    "",
    "## Copy these",
    "",
    "Button is the canonical component. Read these four, change what differs:",
    "",
    `- docs: \`${f.docs}\``,
    `- spec: \`${f.spec}\``,
    `- react kit: \`${f.react}\``,
    `- react-native kit: \`${f.reactNative}\``,
    "",
    "## Adding a component",
    "",
    "In this order; `AUTHORING.md` has the full checklist (section 10).",
    "",
    "1. Copy Button's kit files to `packages/<kit>/src/components/<category>/<id>.tsx` and rename it.",
    "2. Write its spec in `packages/core/src/variants/<category>/<id>.ts`, list it in `variantSpecs` (`packages/core/src/variants/index.ts`) and export it from `packages/core/src/index.ts`.",
    "3. Write `packages/docs/src/components/<category>/<id>.ts` and add its line to `packages/docs/src/components/index.ts`.",
    "4. Export the component and its props type from each kit's category `index.ts` (or from its `./data`, `./shell` or `./chat` entry).",
    "5. `pnpm tokens:build`: regenerates `tokens.json`, the Tailwind vocabulary, `components.json` and `llms.txt`.",
    "6. `pnpm check <id>` until it passes.",
    "7. `pnpm check --update-snapshot`: accepts the new component's render-snapshot keys (`reports/renders.snapshot.json`). Read the diff: only new keys for `<id>`; never use it to hide a change to another component.",
    "8. The full `pnpm check`, green.",
    "",
    "## Components",
    "",
    "Ids by category. `/components/<id>` is the component's page on the site.",
    "",
    ...categories.flatMap((cat) => {
      const ids = sorted.filter((c) => c.category === cat.id).map((c) => c.id);
      return ids.length ? [`- ${cat.name} (${cat.description.replace(/\.$/, "")}): ${ids.join(", ")}`] : [];
    }),
    "",
    "Ids by level, smallest first: the order the site's sidebar lists them in. A component imports only components at its own level or below.",
    "",
    ...levels.map((l) => `- ${l.name} (${l.description.replace(/\.$/, "")}): ${sorted.filter((c) => c.level === l.id).map((c) => c.id).join(", ")}`),
    "",
  );
  return lines.join("\n");
}
