/**
 * The `<id>/<platform>~look` key: what a component looks like, held across a change of structure. A 2.0 component is drawn by Radix, which adds
 * wrappers, and by classes, which write declarations another way than 1.2's inline styles (`background-color` for `background`, `padding-inline`
 * for `padding-left`, a transition as its three longhands). The frozen snapshot keys would move on every one of those; this one does not.
 *
 * A look is the multiset, over every render of the component on the platform (the `antfabric` pass), of (part, declarations): each element that
 * names its part (`data-slot` in 2.0; in 1.2 `data-af-part` on the web and a `testID` of `<id>.<part>` on the phone) with its resolved
 * declarations, through `normalise()` and then the lenient rules below. Elements that name no part (a Radix wrapper, a label span) are not in it.
 *
 * The lenient rules (the five of `reports/spikes/cascade.md`, kept out of the frozen keys, which they would move):
 *   1. `background: <one colour>` is `background-color`;
 *   2. `text-decoration: none` is `text-decoration-line: none`;
 *   3. transparent `0 0 #0000` box-shadow layers drop (Tailwind's empty ring and shadow slots);
 *   4. logical sides are physical by the root's `dir` (`padding-inline-start` is `padding-left` in ltr);
 *   5. `transition` is its three longhands, each list repeated to the length of `transition-property`; and whitespace after a comma is
 *      collapsed in every value (`a, b` is `a,b`).
 *
 * `reports/look-1.2.json` holds the 1.2 looks (`pnpm check --capture-look <id>`, taken from the 1.2 render before the component is converted).
 * A component that draws `data-slot` must equal its baseline, unless reports/parity.json accepts its id (or the key) with a reason.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Platform } from "@antfabric/ui-core";
import { normalise, type DrawnIn } from "./snapshot-hash";

export const LOOK_FILE = new URL("../../../reports/look-1.2.json", import.meta.url);

/** One look: `{ part: { "<declarations>": count } }`, and how many renders it was taken over. */
export interface Look {
  renders: number;
  hash: string;
  parts: Record<string, Record<string, number>>;
}
export interface LookFile {
  /** Per component id, a 1.2 part's 2.0 slot name where they differ (`{ "root": "button" }`), applied to the baseline when comparing. */
  slotNames?: Record<string, Record<string, string>>;
  /**
   * A 2.0 id whose 1.2 component had another id (`{ "separator": "divider" }`): its looks are held to the old id's baselines. A list is a 2.0
   * component that took the drawings of several (`{ "field": ["form-field", "text-field"] }`): their baselines are added together.
   */
  renamedFrom?: Record<string, string | string[]>;
  /**
   * 2.0 ids whose looks are the whole of what 1.2 drew under the old part names, foreign marks included: a baseline names every part its
   * renders drew under one of the old recipe's part names (`root`, `label`, `error`), so a 1.2 component still drawn inside (a Checkbox's `root`)
   * is in it. For these ids a render's look is its own slots (the values of `slotNames`) and, through `slotNames`, the `data-af-part` marks of
   * the 1.2 components still drawn inside; a 2.0 component drawn inside (a Button) is its own `~look`'s and left out.
   */
  withParts?: string[];
  looks: Record<string, Look>;
}

const SLOT = "data-af-look-part";
const FOREIGN = "data-af-look-foreign";
/** The part marks, as one attribute normalise() keeps. `mode` "slot" reads `data-slot`; "part" reads 1.2's marks for component `id`. */
function markParts(html: string, mode: "slot" | "part", id: string, foreign = false): string {
  if (mode === "slot") {
    const marked = html.replace(/ data-slot="([^"]*)"/g, ` ${SLOT}="$1"`);
    return foreign ? marked.replace(/ data-af-part="([^"]*)"/g, ` ${FOREIGN}="$1"`) : marked;
  }
  const testid = new RegExp(` data-testid="(?:${id.split("|").map((i) => i.replace(/[-]/g, "\\-")).join("|")})\\.([A-Za-z0-9]+)"`, "g");
  return html.replace(/ data-af-part="([^"]*)"/g, ` ${SLOT}="$1"`).replace(testid, ` ${SLOT}="$1"`);
}

const PHYSICAL: Record<"ltr" | "rtl", Record<string, string>> = { ltr: { start: "left", end: "right" }, rtl: { start: "right", end: "left" } };
const CORNER: Record<"ltr" | "rtl", Record<string, string>> = {
  ltr: { "start-start": "top-left", "start-end": "top-right", "end-start": "bottom-left", "end-end": "bottom-right" },
  rtl: { "start-start": "top-right", "start-end": "top-left", "end-start": "bottom-right", "end-end": "bottom-left" },
};

/** The five rules over one element's canonical declarations (`k:v;k:v`, as canonical() writes them, HTML-escaped). */
export function lenient(style: string, dir: "ltr" | "rtl" = "ltr"): string {
  const decoded = style.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  const m = new Map<string, string>();
  // Logical sides last: canonical() has sorted the declarations, and a logical one is what a class writes after its shorthand (`m-0 ms-3xs`).
  const LOGICAL = /-(?:inline|block)-|^border-(?:start|end)-/;
  const decls = decoded.split(";").filter(Boolean);
  for (const d of [...decls.filter((x) => !LOGICAL.test(x.slice(0, x.indexOf(":")))), ...decls.filter((x) => LOGICAL.test(x.slice(0, x.indexOf(":"))))]) {
    const i = d.indexOf(":");
    let k = d.slice(0, i);
    const v = d.slice(i + 1).replace(/,\s+/g, ",").trim();
    // 4. logical → physical
    k = k
      .replace(/^(margin|padding|inset|scroll-margin|scroll-padding)-inline-(start|end)$/, (_, p: string, s: string) => (p === "inset" ? PHYSICAL[dir][s]! : `${p}-${PHYSICAL[dir][s]}`))
      .replace(/^(margin|padding|inset)-block-(start|end)$/, (_, p: string, s: string) => (p === "inset" ? (s === "start" ? "top" : "bottom") : `${p}-${s === "start" ? "top" : "bottom"}`))
      .replace(/^border-inline-(start|end)-(width|style|color)$/, (_, s: string, w: string) => `border-${PHYSICAL[dir][s]}-${w}`)
      .replace(/^border-block-(start|end)-(width|style|color)$/, (_, s: string, w: string) => `border-${s === "start" ? "top" : "bottom"}-${w}`)
      .replace(/^border-(start|end)-(start|end)-radius$/, (_, a: string, b: string) => `border-${CORNER[dir][`${a}-${b}`]}-radius`);
    // 6. opacity as a decimal (a class writes `35%` where 1.2 wrote `0.35`)
    const pct = k === "opacity" ? /^(\d+(?:\.\d+)?)%$/.exec(v) : null;
    m.set(k, pct ? String(Number(pct[1]) / 100) : v);
  }
  // 1. background as one colour
  const bg = m.get("background");
  if (bg !== undefined && !/url\(|gradient\(|\s/.test(bg.replace(/\([^)]*\)/g, "()"))) { m.delete("background"); m.set("background-color", bg === "none" ? "transparent" : bg); }
  // 2. text-decoration: none
  const deco = m.get("text-decoration");
  if (deco === "none") { m.delete("text-decoration"); m.set("text-decoration-line", deco); }
  // 2a. an underline alone is the shorthand 1.2 wrote (`underline` is `text-decoration-line` as a class); React Native Web writes the line prefixed too
  m.delete("-webkit-text-decoration-line");
  if (m.get("text-decoration-line") === "underline" && ![...m.keys()].some((k) => k !== "text-decoration-line" && k.startsWith("text-decoration"))) { m.delete("text-decoration-line"); m.set("text-decoration", "underline"); }
  // 2b. `select-none` also writes the prefixed property; 1.2's inline style wrote only the standard one
  if (m.has("user-select")) m.delete("-webkit-user-select");
  // 3. empty shadow layers
  const sh = m.get("box-shadow");
  if (sh) { const layers = sh.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !/^0(?:px)? 0(?:px)?(?: 0(?:px)?)*(?: 0(?:px)?)? (?:#0000|transparent|rgba\(0,0,0,0\))$/.test(x)); m.set("box-shadow", layers.length ? layers.join(",") : "none"); }
  // 6. opacity as a fraction (`opacity-50` is `50%`, 1.2 wrote `0.5`)
  const op = /^(\d+(?:\.\d+)?)%$/.exec(m.get("opacity") ?? "");
  if (op) m.set("opacity", String(Number(op[1]) / 100));
  // 5. transition as longhands
  const tr = m.get("transition");
  if (tr) {
    m.delete("transition");
    const items = tr.split(/,(?![^(]*\))/).map((x) => x.trim().split(/\s+(?![^(]*\))/));
    m.set("transition-property", items.map((w) => w[0]).join(","));
    m.set("transition-duration", items.map((w) => w.find((x) => /^[\d.]+m?s$/.test(x)) ?? "0s").join(","));
    m.set("transition-timing-function", items.map((w) => w.find((x) => /^(ease|linear|cubic-bezier|steps)/.test(x)) ?? "ease").join(","));
  }
  const props = (m.get("transition-property") ?? "").split(",").filter(Boolean);
  for (const k of ["transition-duration", "transition-timing-function", "transition-delay", "transition-behavior"]) {
    const v = m.get(k);
    if (v && props.length) { const l = v.split(/,(?![^(]*\))/).map((x) => x.trim()); m.set(k, props.map((_, i) => l[i % l.length]).join(",")); }
  }
  return [...m].map(([k, v]) => `${k}:${v}`).sort().join(";");
}

/** The part names a `withParts` id's baseline is renamed by, if the id is one: `slotNames[id]`. */
export function lookScope(file: LookFile, id: string): Record<string, string> | undefined {
  return file.withParts?.includes(id) ? (file.slotNames?.[id] ?? {}) : undefined;
}

/**
 * One render's (part, declarations) pairs. `html` is the markup as drawn (after the cascade, before `normalise`). With a `scope` (`lookScope`:
 * the id's `slotNames`), only the id's own slots count, and a 1.2 part mark of the old recipe's names (`data-af-part="root"`) counts as the slot
 * `slotNames` gives it, as the baseline's renamed one does.
 */
export function lookEntries(html: string, mode: "slot" | "part", id: string, platform: Platform, drawnIn?: DrawnIn, scope?: Record<string, string>): [string, string][] {
  const canon = normalise(markParts(html, mode, id, !!scope), platform, "light", drawnIn);
  const dir: "ltr" | "rtl" = / dir="rtl"/.test(html) ? "rtl" : "ltr";
  const own = scope ? new Set(Object.values(scope)) : undefined;
  const out: [string, string][] = [];
  for (const m of canon.matchAll(/<[a-zA-Z][\w-]*\s([^<>]*)>/g)) {
    let part = new RegExp(`(?:^|\\s)${SLOT}="([^"]*)"`).exec(m[1]!)?.[1];
    if (part && own && !own.has(part)) continue;
    if (!part && scope) {
      const old = new RegExp(`(?:^|\\s)${FOREIGN}="([^"]*)"`).exec(m[1]!)?.[1];
      if (old && old in scope) part = scope[old];
    }
    if (!part) continue;
    out.push([part, lenient(/ style="([^"]*)"/.exec(` ${m[1]!}`)?.[1] ?? "", dir)]);
  }
  return out;
}

/** Collects looks by key, render by render. */
export class LookRecorder {
  private looks = new Map<string, { renders: number; parts: Map<string, Map<string, number>> }>();
  add(key: string, entries: [string, string][]) {
    const l = this.looks.get(key) ?? { renders: 0, parts: new Map() };
    this.looks.set(key, l);
    l.renders++;
    for (const [part, decls] of entries) {
      const p = l.parts.get(part) ?? new Map<string, number>();
      l.parts.set(part, p);
      p.set(decls, (p.get(decls) ?? 0) + 1);
    }
  }
  keys() {
    return [...this.looks.keys()].sort();
  }
  get(key: string): Look | undefined {
    const l = this.looks.get(key);
    return l && finish(l.renders, Object.fromEntries([...l.parts].map(([p, m]) => [p, Object.fromEntries(m)])));
  }
}

/** A look with its parts sorted and its hash, the form stored and compared. */
export function finish(renders: number, parts: Record<string, Record<string, number>>): Look {
  const sorted = Object.fromEntries(Object.keys(parts).sort().map((p) => [p, Object.fromEntries(Object.entries(parts[p]!).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))]));
  return { renders, hash: createHash("sha256").update(JSON.stringify(sorted)).digest("hex").slice(0, 16), parts: sorted };
}

/** Several baselines as one: the parts of each added together (a 2.0 component that took the drawings of more than one 1.2 component). */
function sum(looks: Look[]): Look | undefined {
  if (looks.length < 2) return looks[0];
  const parts: Record<string, Record<string, number>> = {};
  for (const l of looks) for (const [p, m] of Object.entries(l.parts)) for (const [d, n] of Object.entries(m)) ((parts[p] ??= {})[d] = (parts[p]![d] ?? 0) + n);
  return finish(looks.reduce((n, l) => n + l.renders, 0), parts);
}

/** A baseline look with its 1.2 part names renamed to their 2.0 slots (`slotNames`), and renders left out: Radix may draw more or fewer wrappers, never fewer parts. */
export function renamed(look: Look, names: Record<string, string> | undefined): Look {
  if (!names) return look;
  const parts: Record<string, Record<string, number>> = {};
  for (const [p, m] of Object.entries(look.parts)) {
    const to = names[p] ?? p;
    const into = (parts[to] ??= {});
    for (const [d, n] of Object.entries(m)) into[d] = (into[d] ?? 0) + n;
  }
  return finish(look.renders, parts);
}

/** What differs between two looks, part by part, for the error: the declarations only one side has, and for the first few the nearest on the other side. */
export function lookDiff(was: Look, now: Look, max = 4): string[] {
  const out: string[] = [];
  if (was.renders !== now.renders) out.push(`${was.renders} → ${now.renders} renders`);
  for (const part of [...new Set([...Object.keys(was.parts), ...Object.keys(now.parts)])].sort()) {
    const a = was.parts[part] ?? {};
    const b = now.parts[part] ?? {};
    if (!was.parts[part]) { out.push(`part "${part}" is new (1.2 has no such part: name it in slotNames, or accept it)`); continue; }
    if (!now.parts[part]) { out.push(`part "${part}" is no longer drawn`); continue; }
    const gone = Object.keys(a).filter((d) => a[d] !== b[d]);
    const added = Object.keys(b).filter((d) => a[d] !== b[d]);
    let shown = 0;
    for (const d of gone) {
      if (shown++ >= max) break;
      const near = nearest(d, added);
      out.push(`${part}: ${changed(d, near)}${a[d] !== (b[d] ?? 0) ? ` (${a[d]}× in 1.2, ${b[d] ?? 0}× now)` : ""}`);
    }
    if (gone.length > max) out.push(`${part}: and ${gone.length - max} more`);
    if (!gone.length && added.length) out.push(`${part}: ${added.length} declaration set(s) are new`);
  }
  return out;
}
const declMap = (s: string) => new Map(s.split(";").filter(Boolean).map((d) => [d.slice(0, d.indexOf(":")), d.slice(d.indexOf(":") + 1)] as const));
function nearest(d: string, among: string[]): string | undefined {
  const a = declMap(d);
  let best: string | undefined;
  let score = -1;
  for (const c of among) {
    const b = declMap(c);
    const same = [...a].filter(([k, v]) => b.get(k) === v).length;
    if (same > score) { score = same; best = c; }
  }
  return best;
}
function changed(was: string, now: string | undefined): string {
  if (now === undefined) return `a set of 1.2 declarations is not drawn any more (${was.slice(0, 160)})`;
  const a = declMap(was);
  const b = declMap(now);
  const diffs = [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).map((k) => `${k}: ${a.get(k) ?? "(none)"} → ${b.get(k) ?? "(none)"}`);
  return diffs.join("; ") || "the same declarations, a different count";
}

export function readLookFile(): LookFile {
  return existsSync(LOOK_FILE) ? (JSON.parse(readFileSync(LOOK_FILE, "utf8")) as LookFile) : { looks: {} };
}
/** Writes the file with one look per key, keys sorted, so a capture diffs by key. */
export function writeLookFile(file: LookFile) {
  const keys = Object.keys(file.looks).sort();
  const body = keys.map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(file.looks[k])}`).join(",\n");
  writeFileSync(LOOK_FILE, `{\n  "slotNames": ${JSON.stringify(file.slotNames ?? {})},\n  "renamedFrom": ${JSON.stringify(file.renamedFrom ?? {})},\n  "withParts": ${JSON.stringify(file.withParts ?? [])},\n  "looks": {\n${body}\n  }\n}\n`);
}

/**
 * Each drawn look against its 1.2 baseline: equal (after the id's `slotNames`), or accepted (`accepted(key)`: reports/parity.json names the id
 * or the key, with a reason). A look with no baseline is a component 1.2 did not have, or one whose baseline was never captured: named, not failed.
 */
export function compareLooks(recorder: LookRecorder, file: LookFile, accepted: (key: string) => boolean, fail: (at: string, msg: string) => void, note: (at: string, msg: string) => void) {
  for (const key of recorder.keys()) {
    const now = recorder.get(key)!;
    const id = key.slice(0, key.indexOf("/"));
    const froms = [file.renamedFrom?.[id] ?? []].flat();
    const base = file.looks[key] ?? sum(froms.map((from) => file.looks[`${from}${key.slice(id.length)}`]).filter((l): l is Look => !!l));
    if (!base) {
      note("look", `${key}: no 1.2 baseline in reports/look-1.2.json (a component 1.2 had is captured before it is converted: pnpm check --capture-look ${id})`);
      continue;
    }
    const was = renamed(base, file.slotNames?.[id]);
    if (was.hash === now.hash || accepted(key)) continue;
    fail("reports/look-1.2.json", `${key} looks different from 1.2 (${was.hash} → ${now.hash}); accept ${id} in reports/parity.json with the fix it is, if that is meant:\n    ${lookDiff(was, now).join("\n    ")}`);
  }
}
