/**
 * `pnpm describe`: what the library says about a component or a token group, in one command, so an
 * agent (or a person) does not open six files to learn one component. Read-only.
 *
 *   pnpm describe                  every component, by category
 *   pnpm describe <id>             one component: props, parts, spec, a11y, examples, states, edge cases, matrix, source, flows, files
 *   pnpm describe tokens           the token groups with counts
 *   pnpm describe tokens <group>   one group: each path, variable, value per mode, description, reference, and a key nothing reads marked
 *   pnpm describe tokens --deprecated   the keys nothing reads (deprecated in 2.11.0) with what to write instead, then the 1.x renames
 *   --json                         the same data as JSON, on any of the above
 *
 * It reads the sources the catalogue reads (`@antfabric/ui-docs` for components, `variantSpecs` and the token
 * tree and `descriptions` from `@antfabric/ui-core`) and holds no data of its own.
 */

import { existsSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { cssVarName, isReference, tokenMeta, tokenSource, tokens, variantSpecs, type VariantSpec } from "@antfabric/ui-core";
import { renamedTo, renames } from "../../../packages/core/src/deprecated";
import { KEYS_DEPRECATED_IN, deprecatedKeyNote, deprecatedKeys, isDeprecatedKey } from "../../../packages/core/src/deprecated-keys";
import { descriptions, type TokenNote } from "@antfabric/ui-core/descriptions";
import { naming } from "@antfabric/ui-core/naming";
import { categories, components, registry } from "@antfabric/ui-docs";
import type { ComponentDocs, PropDoc } from "@antfabric/ui-docs";
import { sourceFile } from "./sources";
import { tokenLeaves } from "./token-leaves";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const rel = (p: string) => relative(root, p);
const argv = process.argv.slice(2);
const json = argv.includes("--json");
const args = argv.filter((a) => !a.startsWith("--"));
const flags = new Set(argv.filter((a) => a.startsWith("--")));

const out = (data: unknown, text: () => string) => console.log(json ? JSON.stringify(data, null, 2) : text());
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

/** Words wrapped to a width, each following line indented. */
function wrap(words: string[], indent: string, width = 110): string {
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (line && indent.length + line.length + 1 + w.length > width) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines.map((l) => indent + l).join("\n");
}
const prose = (s: string, indent: string) => wrap(s.split(/\s+/), indent);

/* ---------- components ---------- */

const show = (v: unknown): string => (typeof v === "string" ? JSON.stringify(v) : JSON.stringify(v) ?? "undefined");

function files(doc: ComponentDocs) {
  const docs = `${root}packages/docs/src/components/${doc.category}/${doc.id}.ts`;
  const spec = `${root}packages/core/src/variants/${doc.category}/${doc.id}.ts`;
  const react = sourceFile("react", doc.id);
  const native = sourceFile("react-native", doc.id);
  const path = (p: string | null) => (p && existsSync(p) ? rel(p) : null);
  return { docs: path(docs), spec: path(spec), react: path(react), "react-native": path(native) };
}

function componentData(doc: ComponentDocs) {
  const spec = (variantSpecs as Record<string, VariantSpec | undefined>)[doc.id];
  // A 2.0 component's parts are its spec's slots, each drawn as `data-slot`.
  const parts = spec ? Object.keys(spec.slots) : [];
  return {
    id: doc.id,
    name: doc.name,
    category: doc.category,
    status: doc.status,
    platforms: Object.fromEntries(Object.entries(doc.platforms).map(([p, d]) => [p, { status: d.status, ...(d.alternative ? { alternative: d.alternative } : {}) }])),
    description: doc.description,
    // Docs schema v2 (`kind`, `compoundParts`) only when the component has them, so a v1 component prints what it always did.
    ...(doc.kind ? { kind: doc.kind } : {}),
    props: Object.entries(doc.props).map(([name, p]) => ({ name, ...p })),
    ...(doc.parts ? { compoundParts: Object.entries(doc.parts).map(([name, p]) => ({ name, ...p, props: Object.entries(p.props).map(([k, d]) => ({ name: k, ...d })) })) } : {}),
    parts,
    spec: spec ? { variants: Object.entries(spec.variants ?? {}).map(([prop, values]) => ({ prop, values: Object.keys(values as object), default: (spec.defaultVariants as Record<string, unknown> | undefined)?.[prop] ?? null })) } : null,
    a11y: doc.a11y ?? null,
    examples: doc.examples.map((e) => e.name),
    states: doc.states ?? [],
    edgeCases: (doc.edgeCases ?? []).map((e) => ({ title: e.title, platforms: e.platforms, handling: e.handling })),
    matrix: doc.matrix ?? null,
    flows: (doc.flows ?? []).map((f) => ({ id: f.id, title: f.title, platforms: f.platforms })),
    related: doc.related ?? [],
    files: files(doc),
  };
}

type ComponentData = ReturnType<typeof componentData>;

function propLine(p: PropDoc & { name: string }): string {
  const head = `${p.name}${p.required ? "*" : ""}`;
  const bits: string[] = [p.type];
  if (p.options) bits.push(p.options.join("|"));
  if (p.type === "event") bits.push(`(${p.args ?? ""})`);
  else if (p.default !== undefined) bits.push(`default ${show(p.default)}`);
  // The catalogue draws `sample` (AntFabric's showcase) where the kit's own default is generic.
  if (p.type !== "event" && p.sample !== undefined) bits.push(`sample ${show(p.sample)}`);
  if (p.changes) bits.push(`changes ${p.changes}`);
  if (p.platforms) bits.push(`[${p.platforms.join(", ")} only]`);
  return `${head}  ${bits.join("  ")}`;
}

function componentText(d: ComponentData): string {
  const L: string[] = [];
  L.push(`${d.name}  (${d.id})`);
  // Two statuses: the component's (stable | beta | draft) and each platform's (ready | partial | planned | not-applicable).
  L.push(`${d.category} · status ${d.status}`);
  L.push(`platforms: ${Object.entries(d.platforms).map(([p, s]) => `${p} ${s.status}${"alternative" in s ? ` (use ${s.alternative})` : ""}`).join(" · ")}`);
  L.push("", prose(d.description, ""));

  L.push("", "PROPS  (* required)");
  for (const p of d.props) {
    L.push(`  ${propLine(p)}`);
    if (p.description) L.push(prose(p.description, "      "));
  }

  if (d.compoundParts) {
    L.push("", `COMPOUND PARTS${d.kind ? `  (${d.kind})` : ""}  (name · slot · element · primitive; * required)`);
    for (const p of d.compoundParts) {
      L.push(`  ${p.name}${p.required ? "*" : ""}  data-slot=${p.slot}  <${p.element}>${p.primitive ? `  ${p.primitive}` : ""}${p.platforms ? `  [${p.platforms.join(", ")} only]` : ""}`);
      L.push(prose(p.description, "      "));
      for (const q of p.props) {
        L.push(`    ${propLine(q)}`);
        if (q.description) L.push(prose(q.description, "        "));
      }
    }
  }

  L.push("", "PARTS  (data-slot)");
  L.push(d.parts.length ? `  ${d.parts.join(", ")}` : "  none: no spec");

  L.push("", "SPEC  (variant prop · values · default; the classes are in files.spec)");
  if (!d.spec) L.push("  none");
  else if (!d.spec.variants.length) L.push("  no variants");
  else for (const v of d.spec.variants) L.push(`  ${v.prop}  ${v.values.join("|")}${v.default !== null ? `  default ${show(v.default)}` : ""}`);

  L.push("", "A11Y");
  if (!d.a11y) L.push("  none");
  else {
    if (d.a11y.role) L.push(`  role ${d.a11y.role}${d.a11y.label ? `, label ${show(d.a11y.label)}` : ""}`);
    for (const n of d.a11y.notes ?? []) L.push(prose(`- ${n}`, "  "));
  }

  L.push("", `EXAMPLES  ${d.examples.length ? d.examples.join(", ") : "none"}`);
  L.push(`STATES    ${d.states.length ? d.states.join(", ") : "none"}`);
  if (d.matrix) L.push(`MATRIX    ${d.matrix.map((m) => (m.cases ? `${m.prop} (${m.cases.map((c) => c.name).join(", ")})` : m.values ? `${m.prop} (${m.values.join(", ")})` : m.prop)).join("; ")}`);
  else L.push("MATRIX    none");
  L.push("", "EDGE CASES  (titles; the handling is in --json and the docs file)");
  if (!d.edgeCases.length) L.push("  none");
  for (const e of d.edgeCases) L.push(`  ${e.title}  [${e.platforms.join(", ")}]`);
  L.push("", "FLOWS");
  if (!d.flows.length) L.push("  none");
  for (const f of d.flows) L.push(`  ${f.id}  ${f.title}  [${f.platforms.join(", ")}]`);
  L.push("", `RELATED   ${d.related.length ? d.related.join(", ") : "none"}`);

  L.push("", "FILES");
  for (const [k, v] of Object.entries(d.files)) L.push(`  ${k.padEnd(14)}${v ?? "none"}`);
  return L.join("\n");
}

function listData() {
  return categories
    .map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      components: components
        .filter((x) => x.category === c.id)
        .map((x) => ({ id: x.id, name: x.name, status: x.status, platforms: Object.fromEntries(Object.entries(x.platforms).map(([p, d]) => [p, d.status])) })),
    }))
    .filter((c) => c.components.length);
}

function listText(): string {
  const L: string[] = [];
  const data = listData();
  const width = Math.max(...data.flatMap((c) => c.components.map((x) => x.id.length)));
  for (const c of data) {
    L.push(`${c.name}  (${c.components.length})  ${c.description}`);
    for (const x of c.components) {
      const p = Object.entries(x.platforms).map(([k, s]) => `${k[0]}:${s}`).join(" ");
      L.push(`  ${x.id.padEnd(width)}  ${x.status.padEnd(6)}  ${p}`);
    }
    L.push("");
  }
  L.push(`${components.length} components. pnpm describe <id> for one; pnpm describe tokens for the tokens. (w web, d desktop, m mobile)`);
  L.push("The first column is the component's status (stable, beta, draft); the platform columns are ready, partial, planned or not-applicable.");
  return L.join("\n");
}

/* ---------- tokens ---------- */

/** The contexts a leaf can have a value in, in the order they are read: shared, theme, profile, OS. */
const CONTEXTS = ["shared", "light", "dark", "web", "desktop", "mobile", "android"] as const;
type Context = (typeof CONTEXTS)[number];

type Written = Partial<Record<Context, string | number>>;

function flat(tree: object, prefix = "", into = new Map<string, string | number>()) {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object") flat(v, path, into);
    else into.set(path, v as string | number);
  }
  return into;
}

/** Every leaf with its value in each context, as written (a reference stays one) and resolved. */
function leaves(): { path: string; written: Written; resolved: Written }[] {
  const written = tokenLeaves(false);
  const resolved = tokenLeaves(true);
  const os = { written: flat(tokenSource.os.android), resolved: flat(tokens.os.android) };
  const paths = new Set([...written.keys(), ...os.written.keys()]);
  return [...paths].sort().map((path) => ({
    path,
    written: { ...written.get(path), ...(os.written.has(path) ? { android: os.written.get(path)! } : {}) },
    resolved: { ...resolved.get(path), ...(os.resolved.has(path) ? { android: os.resolved.get(path)! } : {}) },
  }));
}

const groupOf = (path: string) => path.split(".")[0]!;

function tokenData(l: { path: string; written: Written; resolved: Written }) {
  const note = (descriptions as Record<string, string | TokenNote>)[l.path];
  const n: TokenNote | null = note === undefined ? null : typeof note === "string" ? { text: note } : note;
  const references = Object.fromEntries(Object.entries(l.written).filter(([, v]) => typeof v === "string" && isReference(v)));
  return {
    path: l.path,
    cssVar: cssVarName(l.path),
    values: l.resolved,
    ...(Object.keys(references).length ? { references } : {}),
    description: n?.text ?? null,
    ...(n?.mobile ? { mobile: n.mobile } : {}),
    ...(n?.web ? { web: n.web } : {}),
    ...(n?.sameInDark ? { sameInDark: true } : {}),
    ...(isDeprecatedKey(l.path) ? { deprecated: deprecatedKeyNote(l.path) } : {}),
  };
}
/** A key nothing reads, as a line under its row. */
const deprecatedLine = (note: string | undefined) => (note ? [prose(`deprecated in ${KEYS_DEPRECATED_IN}: ${note}`, "  ")] : []);

/** `light/dark #fff`: contexts with one value share a segment, in the order read. */
function segments(values: Partial<Record<string, string | number>>): string {
  const groups = new Map<string, string[]>();
  for (const c of CONTEXTS) if (values[c] !== undefined) groups.set(String(values[c]), [...(groups.get(String(values[c])) ?? []), c]);
  return [...groups].map(([v, cs]) => `${cs.join("/")} ${v}`).join("  ·  ");
}

function tokenGroupText(group: string, rows: ReturnType<typeof tokenData>[]): string {
  const L = [`${group}  (${rows.length} tokens)`];
  for (const r of rows) {
    L.push("", `${r.path}  ${r.cssVar}`);
    L.push(`  ${segments(r.values)}`);
    if (r.references) L.push(`  from ${segments(r.references as Record<string, string>)}`);
    if (r.description) L.push(prose(r.description, "  "));
    if (r.mobile) L.push(prose(`mobile: ${r.mobile}`, "  "));
    if (r.web) L.push(prose(`web: ${r.web}`, "  "));
    if (r.sameInDark) L.push("  same in light and dark, on purpose");
    L.push(...deprecatedLine(r.deprecated));
  }
  return L.join("\n");
}

/** `--internal` lists the internal tokens too: without it a listing is the documented set. */
const shown = (path: string) => flags.has("--internal") || tokenMeta(path).visibility === "public";

function tokenGroups() {
  const counts = new Map<string, number>();
  for (const l of leaves()) if (shown(l.path)) counts.set(groupOf(l.path), (counts.get(groupOf(l.path)) ?? 0) + 1);
  return [...counts].map(([group, count]) => ({ group, count }));
}

/* ---------- the command ---------- */

/** `--find "chip height"`: the tokens whose path or description holds every word, the path's matches first. An old name finds its new one. */
function findTokens(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const split = (path: string) => path.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/\./g, " ").toLowerCase();
  const old = Object.entries(renames as Record<string, string>);
  return leaves()
    .map((l) => {
      const was = old.filter(([, now]) => now === l.path).map(([o]) => o);
      const name = `${split(l.path)} ${l.path.toLowerCase()} ${was.map((o) => `${split(o)} ${o.toLowerCase()}`).join(" ")}`;
      const text = String((descriptions as Record<string, string | TokenNote>)[l.path] === undefined ? "" : (tokenData(l).description ?? "")).toLowerCase();
      const inName = words.filter((w) => name.includes(w)).length;
      return { l, was, score: words.every((w) => name.includes(w) || text.includes(w)) ? inName * 10 + 1 : 0 };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score || a.l.path.localeCompare(b.l.path))
    .slice(0, 25)
    .map(({ l, was }) => ({ ...tokenData(l), ...explain(l.path), ...(was.length ? { was } : {}) }));
}

/** What a name says: its tier, who owns it, and its words. */
function explain(path: string) {
  const meta = tokenMeta(path);
  const segments = path.split(".");
  const parts =
    meta.tier === "semantic"
      ? { category: segments[0]!, ...(segments.length > 2 ? { property: segments[1]!, role: segments.slice(2).join(".") } : { role: segments.slice(1).join(".") }) }
      : (() => {
          const key = segments.slice(1).join(".");
          const m = new RegExp(`^(.*?)(${Object.keys(naming.componentProperties).sort((a, b) => b.length - a.length).join("|")})(.*)$`).exec(key[0]!.toUpperCase() + key.slice(1));
          const lower = (x: string) => (x ? x[0]!.toLowerCase() + x.slice(1) : x);
          return { component: segments[0]!, ...(m ? { ...(m[1] ? { part: lower(m[1]) } : {}), property: lower(m[2]!), ...(m[3] ? { variant: lower(m[3]) } : {}) } : { key }) };
        })();
  return { tier: meta.tier, type: meta.type, ...(meta.owners.length ? { components: [...meta.owners] } : {}), ...(meta.visibility === "internal" ? { visibility: "internal" } : {}), name: parts };
}

if (args[0] === "tokens" && flags.has("--grammar")) {
  out(naming, () =>
    [
      "How tokens are named (packages/core/src/naming.ts, /naming.json; held by `pnpm check names`)",
      "",
      "  semantic    category.property.role          color.text.muted · size.control.md · font.lineHeight.body",
      "  component   componentId.partPropertyVariant  chip.removeSize · select.panelMaxHeight · chart.gridColor",
      "",
      "Categories and their properties:",
      ...Object.entries(naming.categories).map(([c, v]) => `  ${c.padEnd(10)} ${v.properties ? Object.keys(v.properties).join(" | ") : "(no property level)"}   ${v.is}`),
      "",
      `A component key ends in: ${Object.keys(naming.componentProperties).join(", ")}`,
      `Then a size (${naming.sizes.slice(0, 6).join(", ")}) or a state (${Object.keys(naming.states).join(", ")}).`,
      "A mode (light, dark; web, desktop, mobile, android) is never in a name.",
      "",
      "Other words for the same thing:",
      ...Object.entries(naming.glossary).map(([w, m]) => `  ${w.padEnd(18)} ${m}`),
    ].join("\n"),
  );
} else if (args[0] === "tokens" && flags.has("--deprecated")) {
  // The keys nothing reads (deprecated in 2.11.0, still themeable until 3.0), then the 1.x names (removed in 2.0).
  const unread = Object.entries(deprecatedKeys).flatMap(([group, keys]) => keys.map((k) => `${group}.${k}`)).map((path) => ({ path, ...(tokenMeta(path).visibility === "internal" ? { visibility: "internal" } : {}), note: deprecatedKeyNote(path) }));
  const list = Object.entries(renames as Record<string, string>).map(([was, now]) => ({ was, now }));
  out({ unread, renamed: list }, () =>
    [
      `Keys no component reads since 2.0, deprecated in ${KEYS_DEPRECATED_IN} (still written and themeable; a theme that sets one changes nothing):`,
      "",
      ...unread.flatMap((r) => [`${r.path}${r.visibility ? "  (internal)" : ""}`, prose(r.note, "  ")]),
      "",
      `${unread.length} keys. Never set one in a theme: MIGRATION-2.0.md, "Theme keys nothing reads".`,
      "",
      "Renamed in 1.x, removed in 2.0:",
      "",
      ...list.map((r) => `${r.was.padEnd(Math.max(...list.map((x) => x.was.length)) + 2)}→ ${r.now}`),
      "",
      `${list.length} renamed tokens. \`npx af-tokens-codemod <dir>\` rewrites them.`,
    ].join("\n"),
  );
} else if (args[0] === "tokens" && flags.has("--find")) {
  const query = args.slice(1).join(" ");
  if (!query) fail('Say what to look for: pnpm describe tokens --find "chip height"');
  const found = findTokens(query);
  out(found, () => (found.length ? found.map((r) => `${r.path}  ${r.cssVar}${r.visibility ? "  (internal)" : ""}\n  ${segments(r.values)}${r.was ? `\n  was ${r.was.join(", ")}` : ""}${r.description ? `\n${prose(r.description, "  ")}` : ""}${deprecatedLine(r.deprecated).map((x) => `\n${x}`).join("")}`).join("\n\n") : `No token matches "${query}". Try pnpm describe tokens --grammar for the words names use.`));
} else if (args[0] === "tokens" && flags.has("--explain")) {
  const given = args[1];
  if (!given) fail("Name a token: pnpm describe tokens --explain chip.removeSize");
  const path = renamedTo(given!) ?? given!;
  const leaf = leaves().find((l) => l.path === path);
  if (!leaf) fail(`No token "${given}". pnpm describe tokens --find "<words>" searches by word.`);
  const data = { ...tokenData(leaf!), ...explain(path), ...(path !== given ? { renamedFrom: given } : {}) };
  out(data, () =>
    [
      `${data.path}  ${data.cssVar}`,
      ...(data.renamedFrom ? [`  ${data.renamedFrom} is its old name (renamed in 1.x, removed in 2.0; \`npx af-tokens-codemod <dir>\` rewrites it)`] : []),
      `  ${data.tier} token, a ${data.type}${data.components ? `, owned by ${data.components.join(", ")}` : ""}${data.visibility ? ", internal (not in the documented set)" : ""}`,
      `  ${Object.entries(data.name).map(([k, v]) => `${k}: ${v}`).join(" · ")}`,
      `  ${segments(data.values)}`,
      ...(data.references ? [`  from ${segments(data.references as Record<string, string>)}`] : []),
      ...(data.description ? [prose(data.description, "  ")] : []),
      ...deprecatedLine(data.deprecated),
    ].join("\n"),
  );
} else if (args[0] === "tokens") {
  const group = args[1];
  const groups = tokenGroups();
  if (!group) {
    out(groups, () => [...groups.map((g) => `${g.group.padEnd(Math.max(...groups.map((x) => x.group.length)) + 2)}${g.count}`), "", `${groups.reduce((n, g) => n + g.count, 0)} tokens${flags.has("--internal") ? "" : `, and ${leaves().filter((l) => !shown(l.path)).length} internal ones not listed (--internal)`}. pnpm describe tokens <group> for one; --find "<words>" searches.`].join("\n"));
  } else {
    // A group, or any prefix of a path: `color`, `color.text`, `size.control`.
    const inGroup = leaves().filter((l) => groupOf(l.path) === group || l.path.startsWith(`${group}.`));
    const hidden = inGroup.filter((l) => !shown(l.path)).length;
    // A group that is internal as a whole is shown when it is asked for by name.
    const rows = (hidden === inGroup.length ? inGroup : inGroup.filter((l) => shown(l.path))).map(tokenData);
    if (!rows.length) fail(`No token group "${group}". Groups: ${groups.map((g) => g.group).join(", ")}`);
    out({ group, tokens: rows }, () => `${tokenGroupText(group, rows)}${hidden && hidden < inGroup.length ? `\n\n${hidden} internal token(s) of ${group} are not shown: add --internal.` : ""}`);
  }
} else if (!args[0]) {
  out(listData(), listText);
} else {
  const doc = registry[args[0]];
  if (!doc) {
    const near = components.filter((c) => c.id.includes(args[0]!) || args[0]!.includes(c.id)).map((c) => c.id);
    fail(`No component "${args[0]}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""} pnpm describe lists them all.`);
  } else {
    const data = componentData(doc);
    out(data, () => componentText(data));
  }
}
