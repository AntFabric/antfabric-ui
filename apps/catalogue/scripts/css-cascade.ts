/**
 * The CSS cascade behind `pnpm check`'s hashes of Tailwind-styled components (P0 spike `reports/spikes/cascade.md`, made the check's own in
 * P1). A component styled with classes is hashed by the declarations its classes resolve to, the same way `snapshot-hash.ts` reads React
 * Native Web's atomic classes back (`classRules`): the hash stays "resolved declarations, not how they were written".
 *
 * What it does:
 * - compiles the kit's Tailwind v4 entry once per run (`kitEntry()`: packages/core/theme.css, `@tailwindcss/node` `compile()`), and `build(candidates)` again only
 *   when a render uses a class it has not seen. React Native Web's (`r-*`, `css-*`) and lucide's (`lucide`, `lucide-*`) classes are never
 *   candidates (`ALLOWED_CLASS`);
 * - the fast path: markup with no class the sheet knows (every 1.2 render: only React Native Web's and lucide's) comes back as it went in, with
 *   only the instrumentation marks (`data-af-force`, `data-af-focused`) dropped, and no DOM is parsed. That is what keeps every 1.2 hash as it was;
 * - parses the output (CSS nesting included, `&` substituted), flattens `@layer` (leaving out `@layer base`, which would match every element),
 *   keeps `@media` / `@supports` as conditions evaluated per render (hover:hover and supports are true, reduced motion is the render's),
 *   reads `@property` for the `--tw-*` initial values, and leaves out `@layer properties` (the `@property` polyfill for old browsers);
 * - indexes rules by class: a single-class selector (`.bg-x`, `.bg-x::before`) is a map lookup, only complex selectors (a forced state's
 *   `[data-af-force~=hover] .hover\:bg-x`) go through `el.matches()` on a linkedom tree. A dynamic pseudo-class never matches (nothing is
 *   hovered in a server render: states are forced through `data-af-force`), except focus under `focusMark`, where the element the focus check
 *   marked `data-af-focused` matches `:focus`, `:focus-visible` and, with its ancestors, `:focus-within`;
 * - per element, sorts the matching rules by layer, specificity and order, resolves every custom property that is not a token (`--tw-*`,
 *   theme values; a token is what `isToken` says, `--af-*` today) through the element's own declarations, inheritance and `@property`
 *   initial values, drops the custom properties themselves, and writes the declarations into the element's `style` ahead of its inline ones,
 *   removing every class the sheet knows. `normalise()` then does what it always did: token variables, `calc()`, longhands;
 * - a theme's sheet (`themeCss(theme)`) takes part as a second sheet, parsed once per theme id; its token declarations are `normalise()`'s
 *   (resolved per theme), so only its other rules (a theme's rule on a `[data-slot]`) are kept.
 */
import { readFileSync } from "node:fs";
import { compile } from "@tailwindcss/node";
import { parseHTML } from "linkedom";
import { kitCss, themeCss, type Theme } from "@antfabric/ui-core";

type Spec = [number, number, number];
interface Selector { text: string; spec: Spec; pseudo: string | null; simple: string | null; key: string }
interface Rule { selectors: Selector[]; decls: [string, string, boolean][]; layer: number; order: number; conditions: string[] }
interface Prop { inherits: boolean; initial?: string }

export interface CascadeContext {
  /** `prefers-reduced-motion: reduce` holds for this render. */
  reducedMotion?: boolean;
  /** For width queries (the check has no viewport: a desktop-sized one is taken). */
  viewportWidth?: number;
  /** `prefers-color-scheme`; the kit's scheme is an attribute, so this only matters to a stray `dark:` on the media default. */
  scheme?: "light" | "dark";
  /** The theme the render was drawn in: its sheet takes part (cached by id). */
  theme?: Theme;
  /** The focus check: an element marked `data-af-focused` matches `:focus`, `:focus-visible` and (with its ancestors) `:focus-within`. */
  focusMark?: boolean;
  /**
   * Write each element's class declarations in the spelling 1.2's inline styles use where the two draw the same pixels (`spell12`), so a 1.2
   * tree redrawn with classes hashes as it did. The frozen snapshot keys ask for it; the `~look` key, the probes and the focus check do not need it.
   */
  spell12?: boolean;
  /**
   * Markup read back from a mounted DOM (`pnpm rerender`, happy-dom): a 1.2 inline style there went through the DOM's style object, which
   * keeps only what it supports and writes it its own way; the class declarations go through the same object (`(decls) => decls` read back
   * from an element's `style`), so the two compare like with like.
   */
  roundTrip?: (decls: string[]) => string[];
}

export interface CascadeStats {
  /** Renders that went through the cascade, and those that took the fast path (no class the sheet knows). */
  applied: number;
  fastPath: number;
  elements: number;
  complexMatches: number;
  cacheHits: number;
  builds: number;
  unsupported: Set<string>;
  /** ms spent parsing the markup with linkedom and in `matches()` */
  domMs: number;
  /** ms spent in `apply`, both paths */
  ms: number;
}

/** Classes that are not Tailwind's and are never compiled: React Native Web's atomic classes and lucide's icon classes. */
export const ALLOWED_CLASS = /^(?:r-[\w-]+|css-[\w-]+|lucide(?:-[\w-]+)?)$/;

/** The marks the check writes for the engine and nothing draws: a forced state, the focused element. */
const MARKS = / data-af-force="[^"]*"| data-af-focused(?:="[^"]*")?/g;
export const stripMarks = (html: string) => (html.includes("data-af-f") ? html.replace(MARKS, "") : html);

const DYNAMIC = /(?<!\\):(?:hover|active|focus|focus-visible|focus-within|visited|target|checked-dynamic)\b(?![-\w])/;

/** `\:` and `\31 ` in a selector back to the class name's characters. */
function unescapeIdent(s: string): string {
  return s.replace(/\\(?:([0-9a-fA-F]{1,6})\s?|([\s\S]))/g, (_, hex: string | undefined, ch: string | undefined) => (hex ? String.fromCodePoint(Number.parseInt(hex, 16)) : ch!));
}

/** Splits on `sep` outside parentheses, brackets and quotes. */
function splitTop(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === "\\") { cur += ch + (s[i + 1] ?? ""); i++; continue; }
    if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === sep && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

/** Specificity of one complex selector: ids, classes/attributes/pseudo-classes, types/pseudo-elements; `:where()` counts 0, `:is()` / `:not()` / `:has()` their most specific argument. */
function specificity(sel: string): Spec {
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i]!;
    if (ch === "\\") { i++; continue; }
    if (ch === "#") { a++; i = skipIdent(sel, i + 1) - 1; }
    else if (ch === ".") { b++; i = skipIdent(sel, i + 1) - 1; }
    else if (ch === "[") { b++; i = closing(sel, i, "[", "]"); }
    else if (ch === ":") {
      const pe = sel[i + 1] === ":";
      const start = i + (pe ? 2 : 1);
      const end = skipIdent(sel, start);
      const name = sel.slice(start, end).toLowerCase();
      if (sel[end] === "(") {
        const close = closing(sel, end, "(", ")");
        const inner = sel.slice(end + 1, close);
        if (name === "where") { /* 0 */ }
        else if (name === "is" || name === "not" || name === "has" || name === "matches") {
          const best = splitTop(inner, ",").map(specificity).sort(cmpSpec).pop() ?? [0, 0, 0];
          a += best[0]; b += best[1]; c += best[2];
        } else if (pe) c++;
        else b++;
        i = close;
      } else {
        if (pe || ["before", "after", "first-line", "first-letter"].includes(name)) c++;
        else b++;
        i = end - 1;
      }
    } else if (/[a-zA-Z*]/.test(ch) && (i === 0 || /[\s>+~(,]/.test(sel[i - 1]!))) {
      const end = skipIdent(sel, i);
      if (ch !== "*") c++;
      i = Math.max(i, end - 1);
    }
  }
  return [a, b, c];
}
function skipIdent(s: string, i: number): number {
  while (i < s.length && (/[\w-]/.test(s[i]!) || s[i] === "\\" || s.charCodeAt(i) > 127)) i += s[i] === "\\" ? 2 : 1;
  return i;
}
function closing(s: string, i: number, open: string, close: string): number {
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "\\") { j++; continue; }
    if (s[j] === open) d++;
    else if (s[j] === close && --d === 0) return j;
  }
  return s.length - 1;
}
const cmpSpec = (x: Spec, y: Spec) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];

/** The selector as an index entry: `.bg-x` (and `.bg-x::before`) are simple, keyed by class; anything else is keyed by its subject's last class, or `*`. */
function describe(text: string): Selector {
  const pe = /::?(before|after|placeholder|marker|selection|backdrop|file-selector-button)$/.exec(text);
  const base = pe ? text.slice(0, pe.index) : text;
  const simpleMatch = /^\.((?:\\.|[\w-]|[^\x00-\x7f])+)$/.exec(base);
  const subject = splitTop(base.replace(/\s*([>+~])\s*/g, " $1 "), " ").pop() ?? base;
  const classes = [...subject.matchAll(/\.((?:\\.|[\w-]|[^\x00-\x7f])+)/g)].map((m) => unescapeIdent(m[1]!));
  return { text: base, spec: specificity(text), pseudo: pe ? pe[1]! : null, simple: simpleMatch ? unescapeIdent(simpleMatch[1]!) : null, key: classes.pop() ?? "*" };
}

/* ---------- the parser: blocks, nesting, at-rules ---------- */

interface Node { prelude: string; children: (Node | [string, string, boolean])[] }

function parseBlock(css: string, at: { i: number }): (Node | [string, string, boolean])[] {
  const items: (Node | [string, string, boolean])[] = [];
  while (at.i < css.length) {
    // skip whitespace and comments
    for (;;) {
      while (at.i < css.length && /\s/.test(css[at.i]!)) at.i++;
      if (css.startsWith("/*", at.i)) { const e = css.indexOf("*/", at.i + 2); at.i = e < 0 ? css.length : e + 2; continue; }
      break;
    }
    if (at.i >= css.length) break;
    if (css[at.i] === "}") { at.i++; break; }
    let depth = 0;
    let quote = "";
    let j = at.i;
    for (; j < css.length; j++) {
      const ch = css[j]!;
      if (ch === "\\") { j++; continue; }
      if (quote) { if (ch === quote) quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      else if (depth === 0 && (ch === "{" || ch === ";" || ch === "}")) break;
    }
    const prelude = css.slice(at.i, j).trim();
    const end = css[j];
    if (end === "{") {
      at.i = j + 1;
      items.push({ prelude, children: parseBlock(css, at) });
    } else {
      at.i = end === ";" ? j + 1 : j;
      if (!prelude) continue;
      if (prelude.startsWith("@")) items.push({ prelude, children: [] as never[] });
      else {
        const k = prelude.indexOf(":");
        if (k > 0) {
          let value = prelude.slice(k + 1).trim();
          const important = /!important$/i.test(value);
          if (important) value = value.replace(/\s*!important$/i, "");
          items.push([prelude.slice(0, k).trim(), value, important]);
        }
      }
    }
  }
  return items;
}

export interface Sheet {
  rules: Rule[];
  bySimple: Map<string, Rule[]>;
  byKey: Map<string, { rule: Rule; selector: Selector }[]>;
  props: Map<string, Prop>;
  /** Global custom properties (`:root` in `@layer theme`), for a non-inline `@theme`. */
  rootVars: Map<string, string>;
  known: Set<string>;
  /** Every rule a selector of names the class in, for the scanner (what a class compiles to). */
  byClass: Map<string, Rule[]>;
}

/**
 * `dropBase`: leave out `@layer base` (Tailwind's preflight and an entry's base rules). They match every element, so they would move every
 * hash; the check treats them as the user agent's styles, which the 1.2 hashes never held either (`cascade.md`, risk 4).
 */
export function parseSheet(css: string, opts: { dropBase?: boolean } = {}): Sheet {
  const rules: Rule[] = [];
  const layerOrder: string[] = [];
  const props = new Map<string, Prop>();
  const rootVars = new Map<string, string>();
  const layerRank = (name: string | null) => {
    if (name === null) return Number.POSITIVE_INFINITY;
    if (!layerOrder.includes(name)) layerOrder.push(name);
    return layerOrder.indexOf(name);
  };
  let order = 0;
  const walk = (items: (Node | [string, string, boolean])[], selectors: string[] | null, layer: string | null, conditions: string[]) => {
    const decls = items.filter((x): x is [string, string, boolean] => Array.isArray(x));
    if (decls.length && selectors) {
      if (selectors.every((x) => x === ":root" || x === ":host")) for (const [k, v] of decls) if (k.startsWith("--")) rootVars.set(k, v);
      rules.push({ selectors: selectors.map(describe), decls, layer: layerRank(layer), order: order++, conditions });
    }
    for (const node of items) {
      if (Array.isArray(node)) continue;
      const p = node.prelude;
      if (p.startsWith("@layer")) {
        const names = p.slice(6).trim();
        if (!node.children.length && names.includes(",")) { for (const n of splitTop(names, ",")) layerRank(layer ? `${layer}.${n}` : n); continue; }
        const name = layer ? `${layer}.${names}` : names;
        if (!node.children.length) { layerRank(name); continue; }
        if (name === "properties") continue; // the @property polyfill: the same initial values, for browsers without @property
        if (opts.dropBase && (name === "base" || name.startsWith("base."))) continue;
        layerRank(name);
        walk(node.children, selectors, name, conditions);
      } else if (p.startsWith("@media")) walk(node.children, selectors, layer, [...conditions, `media ${p.slice(6).trim()}`]);
      else if (p.startsWith("@supports")) walk(node.children, selectors, layer, [...conditions, `supports ${p.slice(9).trim()}`]);
      else if (p.startsWith("@property")) {
        const d = new Map(node.children.filter((x): x is [string, string, boolean] => Array.isArray(x)).map(([k, v]) => [k, v] as const));
        props.set(p.slice(9).trim(), { inherits: d.get("inherits") !== "false", initial: d.get("initial-value") });
      } else if (p.startsWith("@")) continue; // @keyframes, @font-face, @charset: not an element's declarations
      else {
        const own = splitTop(p, ",");
        const next = !selectors ? own : selectors.flatMap((parent) => own.map((child) => (child.includes("&") ? child.replace(/&/g, parent) : `${parent} ${child}`)));
        walk(node.children, next, layer, conditions);
      }
    }
  };
  walk(parseBlock(css, { i: 0 }), null, null, []);
  const bySimple = new Map<string, Rule[]>();
  const byKey = new Map<string, { rule: Rule; selector: Selector }[]>();
  const known = new Set<string>();
  const byClass = new Map<string, Rule[]>();
  for (const rule of rules) {
    for (const s of rule.selectors) {
      if (s.simple && !s.pseudo) { const l = bySimple.get(s.simple) ?? []; if (!l.includes(rule)) l.push(rule); bySimple.set(s.simple, l); }
      else { const l = byKey.get(s.key) ?? []; l.push({ rule, selector: s }); byKey.set(s.key, l); }
      for (const m of s.text.matchAll(/\.((?:\\.|[\w-]|[^\x00-\x7f])+)/g)) { const c = unescapeIdent(m[1]!); known.add(c); const l = byClass.get(c) ?? []; if (!l.includes(rule)) l.push(rule); byClass.set(c, l); }
    }
  }
  return { rules, bySimple, byKey, props, rootVars, known, byClass };
}

/* ---------- conditions ---------- */

function holds(cond: string, ctx: CascadeContext): boolean {
  if (cond.startsWith("supports ")) return true;
  let q = cond.slice(6).trim();
  let negate = false;
  if (/^not\s/.test(q)) { negate = true; q = q.replace(/^not\s+(?:all\s+and\s+)?/, ""); }
  const one = (f: string): boolean => {
    f = f.trim().replace(/^\(|\)$/g, "").trim();
    if (f === "all" || f === "screen") return true;
    if (f === "print") return false;
    const m = /^([\w-]+)\s*:\s*(.+)$/.exec(f);
    if (m) {
      const [, k, v] = m;
      if (k === "hover") return v === "hover";
      if (k === "pointer" || k === "any-pointer") return v === "fine";
      if (k === "prefers-reduced-motion") return v === "reduce" ? !!ctx.reducedMotion : !ctx.reducedMotion;
      if (k === "prefers-color-scheme") return v === (ctx.scheme ?? "light");
      if (k === "min-width") return (ctx.viewportWidth ?? 1280) >= Number.parseFloat(v!) * (v!.endsWith("rem") ? 16 : 1);
      if (k === "max-width") return (ctx.viewportWidth ?? 1280) <= Number.parseFloat(v!) * (v!.endsWith("rem") ? 16 : 1);
      if (k === "forced-colors") return v === "none";
      return false;
    }
    const r = /^width\s*(>=|<=|>|<)\s*([\d.]+)(rem|px)$/.exec(f);
    if (r) {
      const w = ctx.viewportWidth ?? 1280;
      const n = Number.parseFloat(r[2]!) * (r[3] === "rem" ? 16 : 1);
      return r[1] === ">=" ? w >= n : r[1] === "<=" ? w <= n : r[1] === ">" ? w > n : w < n;
    }
    return false;
  };
  const ok = q.split(/\s+and\s+/).every(one);
  return negate ? !ok : ok;
}

/* ---------- variables that are not tokens ---------- */

const INVALID = "\u0000invalid";
function resolveCustom(value: string, get: (name: string) => string | undefined, isToken: (name: string) => boolean, depth = 0): string {
  if (depth > 16 || !value.includes("var(")) return value;
  let out = "";
  let at = 0;
  for (let i = value.indexOf("var(", at); i !== -1; i = value.indexOf("var(", at)) {
    const close = closing(value, i + 3, "(", ")");
    const inner = value.slice(i + 4, close);
    const parts = splitTop(inner, ",");
    const name = parts[0]!;
    const comma = inner.indexOf(",");
    const fallback = comma < 0 ? undefined : inner.slice(comma + 1).trim();
    out += value.slice(at, i);
    if (isToken(name)) out += fallback === undefined ? `var(${name})` : `var(${name}, ${resolveCustom(fallback, get, isToken, depth + 1)})`;
    else {
      const v = get(name);
      if (v !== undefined && v !== "initial") out += resolveCustom(v, get, isToken, depth + 1);
      else if (fallback !== undefined) out += resolveCustom(fallback, get, isToken, depth + 1);
      else out += INVALID;
    }
    at = close + 1;
  }
  return out + value.slice(at);
}


/* ---------- 1.2's spelling ---------- */

const ZERO_LAYER = /^0(?:px)? 0(?:px)?(?: 0(?:px)?)*(?: 0(?:px)?)? (?:#0000|transparent|rgba\(0,\s*0,\s*0,\s*0\))$/;
const SIDE: Record<"ltr" | "rtl", { start: string; end: string }> = { ltr: { start: "left", end: "right" }, rtl: { start: "right", end: "left" } };

/**
 * One element's class declarations (`k:v`, cascaded, in order) as 1.2's inline styles spell the same drawing. Each rule draws exactly what it
 * replaces; only the text changes, so a class-drawn element and the 1.2 inline one it replaces hash alike under `normalise()` (which reads the
 * shorthands it knows, but not these). They are the `~look` key's lenient rules (`look.ts`) run the other way, on class declarations only, so
 * no 1.2 render (which has none) moves:
 *
 *   - `background-color: <c>` with no other background declaration is `background: <c>` (the shorthand's other longhands at their initial values);
 *   - `text-decoration-line: none` with no other text-decoration declaration is `text-decoration: none`;
 *   - a `box-shadow`'s transparent `0 0 #0000` layers (Tailwind's empty ring and shadow slots) draw nothing and are left out, and a shadow of
 *     only those is no declaration;
 *   - one logical side is the physical one for the render's `dir` (`margin-inline-start: 2px` is `margin-left` in ltr): 1.2 mirrors a single side
 *     at render (`rtl()`), so it writes physical ones. The logical pairs stay as they are: 1.2's recipes write `paddingX` as `padding-inline`,
 *     which is what `px-*` writes too.
 */
export function spell12(decls: string[], dir: "ltr" | "rtl" = "ltr"): string[] {
  const keys = decls.map((d) => d.slice(0, d.indexOf(":")).trim());
  const out: string[] = [];
  const side = SIDE[dir];
  for (const d of decls) {
    const i = d.indexOf(":");
    const k = d.slice(0, i).trim();
    const v = d.slice(i + 1).trim();
    let m: RegExpExecArray | null;
    if (k === "background-color" && !keys.some((o) => o !== k && (o === "background" || o.startsWith("background-")))) out.push(`background:${v}`);
    // A decoration alone (`no-underline`, `line-through`) is the shorthand 1.2 wrote inline: the colour and the style stay their initial values either way.
    else if (k === "text-decoration-line" && (v === "none" || v === "line-through" || v === "underline") && !keys.some((o) => o !== k && o.startsWith("text-decoration"))) out.push(`text-decoration:${v}`);
    // `select-none` writes the prefixed property beside the standard one; 1.2's inline style wrote only the standard.
    else if (k === "-webkit-user-select" && keys.includes("user-select")) continue;
    else if (k === "box-shadow") {
      const layers = splitTop(v, ",").filter((l) => !ZERO_LAYER.test(l.trim()));
      if (layers.length) out.push(`box-shadow:${layers.join(", ")}`);
    } else if ((m = /^(padding|margin|scroll-padding|scroll-margin)-inline-(start|end)$/.exec(k))) out.push(`${m[1]}-${side[m[2] as "start" | "end"]}:${v}`);
    else if ((m = /^(padding|margin|scroll-padding|scroll-margin)-block-(start|end)$/.exec(k))) out.push(`${m[1]}-${m[2] === "start" ? "top" : "bottom"}:${v}`);
    else if ((m = /^inset-inline-(start|end)$/.exec(k))) out.push(`${side[m[1] as "start" | "end"]}:${v}`);
    else if ((m = /^border-inline-(start|end)-(width|style|color)$/.exec(k))) out.push(`border-${side[m[1] as "start" | "end"]}-${m[2]}:${v}`);
    else if ((m = /^border-(start|end)-(start|end)-radius$/.exec(k))) out.push(`border-${m[1] === "start" ? "top" : "bottom"}-${m[2] === "start" ? side.start : side.end}-radius:${v}`);
    // An opacity as a fraction (`opacity-50` is `50%`; 1.2 wrote `0.5`).
    else if (k === "opacity" && (m = /^(\d+(?:\.\d+)?)%$/.exec(v))) out.push(`opacity:${Number(m[1]) / 100}`);
    // A fraction of the container (`max-w-9/20` is `calc(9 / 20 * 100%)`) is the percentage 1.2 wrote (`45%`).
    else if ((m = /^calc\((\d+(?:\.\d+)?) \/ (\d+(?:\.\d+)?) \* 100%\)$/.exec(v))) out.push(`${k}:${Math.round((Number(m[1]) / Number(m[2])) * 1e6) / 1e4}%`);
    else out.push(d);
  }
  return out;
}

/* ---------- the engine ---------- */

/** `:focus`, `:focus-visible` and `:focus-within` read as the focus check's mark (`focusMark`). */
const focusSelector = (sel: string) =>
  sel
    .replace(/(?<!\\):focus-within\b(?![-\w])/g, ":is([data-af-focused], :has([data-af-focused]))")
    .replace(/(?<!\\):focus(?:-visible)?\b(?![-\w])/g, "[data-af-focused]");
const FOCUS = /(?<!\\):focus(?:-visible|-within)?\b(?![-\w])/;
const decodeClass = (c: string) => c.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

export interface Engine {
  /** The markup with each element's classes read back as declarations in its `style`, and the marks (`data-af-force`, `data-af-focused`) dropped. */
  apply(html: string, ctx?: CascadeContext): string;
  /** Whether a class compiles to a rule (builds it when it is new). The allowed classes (`ALLOWED_CLASS`) are not Tailwind's: false. */
  knows(cls: string): boolean;
  /** Every declaration the rules naming this class hold, values as written (`color-mix(…)` included), for the scanner's rules. */
  declsFor(cls: string): [string, string][];
  stats: CascadeStats;
  /** Milliseconds: the first compile, and every build since. */
  timing: { compile: number; builds: number[] };
  /** Where the entry came from (`kitEntry().source`). */
  source: string;
}

export interface EngineOptions {
  /** A custom property `normalise()` resolves from the token table (left as `var()` here); every other one is the cascade's. */
  isToken?: (name: string) => boolean;
  source?: string;
}

const isAfToken = (name: string) => name.startsWith("--af-");

export async function createEngine(entryCss: string, base: string, options: EngineOptions = {}): Promise<Engine> {
  const isToken = options.isToken ?? isAfToken;
  const t0 = performance.now();
  const compiler = await compile(entryCss, { base, onDependency: () => {} });
  const timing = { compile: performance.now() - t0, builds: [] as number[] };
  const seen = new Set<string>();
  let sheet = parseSheet(compiler.build([]), { dropBase: true });
  const stats: CascadeStats = { applied: 0, fastPath: 0, elements: 0, complexMatches: 0, cacheHits: 0, builds: 0, unsupported: new Set(), domMs: 0, ms: 0 };
  const simpleCache = new Map<string, Rule[]>();
  let lastCss = "";

  const ensure = (classes: Iterable<string>) => {
    const fresh: string[] = [];
    for (const c of classes) if (!seen.has(c) && !ALLOWED_CLASS.test(c)) { seen.add(c); fresh.push(c); }
    if (!fresh.length) return;
    const b0 = performance.now();
    const css = compiler.build(fresh);
    // A build that compiled none of the new candidates (a 1.2 render's own class names) gives the same sheet: no re-parse.
    if (css !== lastCss) {
      lastCss = css;
      sheet = parseSheet(css, { dropBase: true });
      simpleCache.clear();
    }
    timing.builds.push(performance.now() - b0);
    stats.builds++;
  };

  // The kit sheet's own rules for the inline portal mode (`kitCss`: `[data-af-portal=inline] [data-radix-popper-content-wrapper]` neutralises
  // Radix's `position: fixed` wrapper with `!important`), so an overlay drawn in place hashes as the browser draws it. Only those rules: the rest
  // of `kitCss` (`[data-af-press]:focus`, the forced-colours and reduced-motion blocks) was never in a 1.2 hash and stays out.
  const portal = parseSheet(kitCss.split("\n").filter((l) => l.startsWith("[data-af-portal=inline]")).join("\n"));
  if (!portal.rules.length) throw new Error("css-cascade: kitCss has no [data-af-portal=inline] rule any more; the engine reads it for the inline overlays");
  const portalByKey = new Map<string, { rule: Rule; selector: Selector }[]>();
  for (const rule of portal.rules) {
    const later = { ...rule, order: rule.order + 2e6 };
    for (const sel of rule.selectors) { const l = portalByKey.get(sel.key) ?? []; l.push({ rule: later, selector: sel }); portalByKey.set(sel.key, l); }
  }
  /** The element the portal rule is about, so a render with Radix popper content (and no class) still goes through the cascade. */
  const PORTAL_HOOK = "data-radix-popper-content-wrapper";

  // A theme's own sheet, once per id: the rules that are not only token declarations (those are normalise()'s, per theme).
  const themeSheets = new Map<string, Sheet | null>();
  const themeSheet = (theme: Theme | undefined): Sheet | null => {
    if (!theme?.id) return null;
    if (!themeSheets.has(theme.id)) {
      const parsed = parseSheet(themeCss(theme));
      const rules = parsed.rules.filter((r) => r.decls.some(([k]) => !isToken(k)));
      if (!rules.length) themeSheets.set(theme.id, null);
      else {
        const byKey = new Map<string, { rule: Rule; selector: Selector }[]>();
        for (const rule of rules) {
          const later = { ...rule, order: rule.order + 1e6 };
          for (const s of rule.selectors) { const l = byKey.get(s.key) ?? []; l.push({ rule: later, selector: s }); byKey.set(s.key, l); }
        }
        themeSheets.set(theme.id, { ...parsed, rules, bySimple: new Map(), byKey });
      }
    }
    return themeSheets.get(theme.id)!;
  };

  const classesIn = (html: string) => {
    const all = new Set<string>();
    for (const m of html.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1]!.split(/\s+/)) if (c) all.add(decodeClass(c));
    return all;
  };

  const apply = (html: string, ctx: CascadeContext = {}): string => {
    const a0 = performance.now();
    const allClasses = classesIn(html);
    ensure(allClasses);
    const extra = themeSheet(ctx.theme);
    // The fast path: nothing here is the sheet's (every 1.2 render), and no theme rule could match an element without a class.
    const portalled = html.includes(PORTAL_HOOK);
    if (![...allClasses].some((c) => sheet.known.has(c)) && !(extra && html.includes("data-slot")) && !portalled) {
      stats.fastPath++;
      stats.ms += performance.now() - a0;
      return stripMarks(html);
    }
    stats.applied++;
    const condCache = new Map<string, boolean>();
    const live = (r: Rule) => r.conditions.every((c) => { let v = condCache.get(c); if (v === undefined) condCache.set(c, (v = holds(c, ctx))); return v; });
    const keyed = (k: string) => [...(sheet.byKey.get(k) ?? []), ...(extra?.byKey.get(k) ?? []), ...(portalled ? (portalByKey.get(k) ?? []) : [])];

    // linkedom only when a complex selector could apply: the forced states, `group-*`, `peer-*`, `*:`, a theme's slot rule.
    const needsDom = [...allClasses].some((c) => sheet.byKey.has(c)) || sheet.byKey.has("*") || !!extra || portalled;
    const dir: "ltr" | "rtl" = / dir="rtl"/.test(html) ? "rtl" : "ltr";
    const d0 = performance.now();
    const elements: Element[] = needsDom ? [...parseHTML(`<!doctype html><html><body>${html}</body></html>`).document.body.querySelectorAll("*")] : [];
    stats.domMs += performance.now() - d0;

    const stack: { tag: string; vars: Map<string, string> }[] = [];
    let index = -1;
    const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

    const out = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>|<script\b[^>]*>[\s\S]*?<\/script>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s[^<>]*)?)>/g, (whole, closeTag: string | undefined, tag: string | undefined, attrs: string | undefined) => {
      if (whole.startsWith("<style") || whole.startsWith("<script")) { index++; return whole; }
      if (closeTag) { while (stack.length && stack.pop()!.tag !== closeTag.toLowerCase()); return whole; }
      index++;
      stats.elements++;
      const parentVars = stack.length ? stack[stack.length - 1]!.vars : sheet.rootVars;
      const selfClosing = /\/\s*$/.test(attrs ?? "") || VOID.has(tag!.toLowerCase());
      const classAttr = /\sclass="([^"]*)"/.exec(attrs ?? "");
      const classes = classAttr ? classAttr[1]!.split(/\s+/).filter(Boolean) : [];
      const decoded = classes.map(decodeClass);

      // Simple rules: by class, cached per class string.
      const cacheKey = decoded.join(" ");
      let simple = simpleCache.get(cacheKey);
      if (simple) stats.cacheHits++;
      else {
        simple = [...new Set(decoded.flatMap((c) => sheet.bySimple.get(c) ?? []))];
        simpleCache.set(cacheKey, simple);
      }
      const matched: { rule: Rule; spec: Spec; pseudo: string | null }[] = [];
      for (const rule of simple) if (live(rule)) {
        const best = rule.selectors.filter((s) => s.simple && !s.pseudo && decoded.includes(s.simple)).map((s) => s.spec).sort(cmpSpec).pop()!;
        matched.push({ rule, spec: best, pseudo: null });
      }
      // Complex rules: candidates by the subject's class (or `*`), then `matches()`.
      const candidates = [...decoded.flatMap(keyed), ...keyed("*")];
      if (candidates.length) {
        const el = elements[index];
        const best = new Map<Rule, { spec: Spec; pseudo: string | null }>();
        for (const { rule, selector } of candidates) {
          if (!live(rule)) continue;
          let ok = false;
          let text = selector.text;
          if (ctx.focusMark && FOCUS.test(text)) text = focusSelector(text);
          if (selector.simple && selector.pseudo) ok = decoded.includes(selector.simple);
          else if (DYNAMIC.test(text)) ok = false; // nothing is hovered, pressed or focused in a server render: states are forced
          else if (el) {
            const m0 = performance.now();
            try { ok = el.matches(text); stats.complexMatches++; } catch { stats.unsupported.add(text); }
            stats.domMs += performance.now() - m0;
          }
          if (!ok) continue;
          const prev = best.get(rule);
          if (!prev || cmpSpec(selector.spec, prev.spec) > 0) best.set(rule, { spec: selector.spec, pseudo: selector.pseudo });
        }
        for (const [rule, v] of best) matched.push({ rule, ...v });
      }
      matched.sort((x, y) => x.rule.layer - y.rule.layer || cmpSpec(x.spec, y.spec) || x.rule.order - y.rule.order);

      // Normal declarations in cascade order, then the `!important` ones in reverse layer order. The element's own `!important` ones are kept
      // apart: an inline style beats a class's normal declaration but not its `!important` one (the inline portal's rule over Radix's wrapper).
      const byPseudo = new Map<string | null, [string, string][]>();
      const importantOwn: [string, string][] = [];
      for (const important of [false, true]) {
        const list = important ? [...matched].sort((x, y) => y.rule.layer - x.rule.layer || cmpSpec(x.spec, y.spec) || x.rule.order - y.rule.order) : matched;
        for (const m of list) for (const [k, v, imp] of m.rule.decls) if (imp === important) {
          if (important && m.pseudo === null && !k.startsWith("--")) {
            importantOwn.push([k, v]);
            continue;
          }
          const l = byPseudo.get(m.pseudo) ?? [];
          l.push([k, v]);
          byPseudo.set(m.pseudo, l);
        }
      }
      // Inline custom properties take part too (the plan allows inline style only for dynamic CSS variables).
      const styleAttr = /\sstyle="([^"]*)"/.exec(attrs ?? "");
      const inlineDecls = (styleAttr?.[1] ?? "").split(";").map((d) => d.trim()).filter(Boolean);

      const own = new Map<string, string>();
      for (const [k, v] of byPseudo.get(null) ?? []) if (k.startsWith("--")) own.set(k, v);
      for (const d of inlineDecls) { const k = d.slice(0, d.indexOf(":")).trim(); if (k.startsWith("--")) own.set(k, d.slice(d.indexOf(":") + 1).trim()); }
      const get = (name: string): string | undefined => {
        if (own.has(name)) { const v = own.get(name)!; return v === "inherit" ? parentVars.get(name) : v; }
        const reg = sheet.props.get(name);
        if (reg && !reg.inherits) return reg.initial;
        return parentVars.get(name) ?? reg?.initial ?? sheet.rootVars.get(name);
      };
      // What children inherit: inheriting customs, resolved here.
      const vars = new Map<string, string>([...parentVars].filter(([k]) => sheet.props.get(k)?.inherits !== false));
      for (const k of own.keys()) if (sheet.props.get(k)?.inherits !== false) { const v = get(k); if (v !== undefined) vars.set(k, resolveCustom(v, get, isToken)); }

      const render = (list: [string, string][]) =>
        list.filter(([k]) => !k.startsWith("--")).map(([k, v]) => {
          const r = resolveCustom(v, get, isToken);
          return `${k}:${r.includes(INVALID) ? "unset" : r}`;
        });
      const spelt = (list: string[]) => {
        const out = ctx.spell12 ? spell12(list, dir) : list;
        return ctx.roundTrip && out.length ? ctx.roundTrip(out) : out;
      };
      const cascaded = spelt(render(byPseudo.get(null) ?? []));
      // Later wins: the classes' normal declarations, the inline ones, the classes' `!important` ones, then an inline `!important`.
      const inlineAll = inlineDecls.filter((d) => !d.trim().startsWith("--")).map((d) => resolveCustom(d, get, isToken));
      const isImportant = (d: string) => /!\s*important\s*$/i.test(d);
      const inlineDrawn = [...inlineAll.filter((d) => !isImportant(d)), ...spelt(render(importantOwn)), ...inlineAll.filter(isImportant)];

      let newAttrs = attrs ?? "";
      const keepClasses = classes.filter((_, i) => !sheet.known.has(decoded[i]!));
      if (classAttr) newAttrs = keepClasses.length ? newAttrs.replace(classAttr[0], ` class="${keepClasses.join(" ")}"`) : newAttrs.replace(classAttr[0], "");
      newAttrs = stripMarks(newAttrs);
      const style = [...cascaded, ...inlineDrawn].join(";");
      if (styleAttr) newAttrs = newAttrs.replace(/\sstyle="[^"]*"/, style ? ` style="${style}"` : "");
      else if (style) newAttrs = newAttrs.replace(/(\s*\/?\s*)$/, ` style="${style}"$1`);
      // Pseudo-elements are drawn too: each as one extra attribute, so `::before` content is in the hash.
      for (const [pe, list] of byPseudo) if (pe) newAttrs = newAttrs.replace(/(\s*\/?\s*)$/, ` data-af-pseudo-${pe}="${render(list).join(";")}"$1`);
      if (!selfClosing) stack.push({ tag: tag!.toLowerCase(), vars });
      return `<${tag}${newAttrs}>`;
    });
    stats.ms += performance.now() - a0;
    return out;
  };

  const knows = (cls: string) => {
    if (ALLOWED_CLASS.test(cls)) return false;
    ensure([cls]);
    return sheet.known.has(cls);
  };
  const declsFor = (cls: string): [string, string][] => (knows(cls) ? (sheet.byClass.get(cls) ?? []).flatMap((r) => r.decls.map(([k, v]) => [k, v] as [string, string])) : []);

  return { apply, knows, declsFor, stats, timing, source: options.source ?? "entry" };
}

/* ---------- the kit's entry ---------- */

const here = (p: string) => new URL(p, import.meta.url);
type Entry = { css: string; base: string; source: string };

/** The fixtures' own entry (the P0 spike's, utilities over the 1.2 `--af-*` variables), whatever the kit's is: the fixtures' classes are written against it. */
export function fixtureEntry(): Entry {
  return { css: readFileSync(here("./fixtures/entry.css"), "utf8"), base: here("../").pathname, source: "apps/catalogue/scripts/fixtures/entry.css" };
}

/**
 * The kit's Tailwind entry: `@antfabric/ui-core/theme.css` (the 2.0 names as aliases of the 1.2 variables, `@theme inline`, the platform, OS
 * and scheme variants and the forced-state variants) over Tailwind's utilities, as an app writes `@import "tailwindcss"` before it but without
 * the preflight (the hashes never held a browser reset). Imports resolve from the catalogue, which has tailwindcss.
 */
export function kitEntry(): Entry {
  const theme = readFileSync(here("../../../packages/core/theme.css"), "utf8");
  return { css: `@layer theme, base, components, utilities;\n@import "tailwindcss/utilities.css" layer(utilities);\n${theme}`, base: here("../").pathname, source: "packages/core/theme.css" };
}

const engines = new Map<string, Promise<Engine>>();
/** One engine per entry per process: the kit's (`kitEntry`) and the fixtures' are the same one while the kit has no entry of its own. */
export function engineFor(entry: Entry): Promise<Engine> {
  const key = `${entry.base}\0${entry.css}`;
  if (!engines.has(key)) engines.set(key, createEngine(entry.css, entry.base, { source: entry.source }));
  return engines.get(key)!;
}
