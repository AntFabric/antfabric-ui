/**
 * The checks of a class-styled (2.0) component that need the cascade engine, shared by `check.tsx` (real components, when they draw
 * `data-slot`) and the fixtures' proofs (`fixtures/proofs.tsx`):
 *
 * - `classRuleErrors`: every class compiles (React Native Web's `r-*` and lucide's are allowed), and none compiles to `color-mix()` or a
 *   relative colour over a variable (an opacity modifier, `text-*` included, which the text alone cannot tell from a line height);
 * - `checkVariantSpec`, the successor of the recipes check for a `defineVariants` spec: its variant names and values equal the docs' options,
 *   every slot it declares is drawn (`data-slot`), and its classes read only semantic utilities and the scale (no arbitrary value but a
 *   CSS-wide keyword; a shell picture may also read its private `--af-os-*`), each compiling;
 * - `classNameProbe`, the successor of the styles probe: each part drawn with a `className` that conflicts with every size, spacing, radius,
 *   colour and opacity the kit gives it must carry the product's value, and no class of the kit's that declares the same property may be left
 *   beside it (that is tailwind-merge's job; without it the winner is whichever utility Tailwind sorted later).
 */
import { ALLOWED_CLASS, type Engine } from "./css-cascade";
import { classFindings, utilityOf, type Literal } from "../src/lib/scan";
/**
 * A `defineVariants` spec (core's `packages/core/src/variants.ts` shape) as the checks read it: plain data, any slots and values (a boolean
 * variant's values are "true" / "false"; a compound's `when` is not read).
 */
export interface AnySpec {
  readonly slots: { readonly [slot: string]: string };
  readonly variants?: { readonly [name: string]: { readonly [value: string]: { readonly [slot: string]: string | undefined } } };
  readonly compoundVariants?: readonly { readonly class: { readonly [slot: string]: string | undefined } }[];
  readonly defaultVariants?: { readonly [name: string]: unknown };
}
type VariantSpec = AnySpec;

export type Fail = (at: string, message: string) => void;

/** Every class string a spec (core's `defineVariants` shape) holds, with where it is, for the messages. */
export function specClasses(spec: VariantSpec): { at: string; classes: string[] }[] {
  const out: { at: string; classes: string[] }[] = [];
  const add = (at: string, s: string | undefined) => s && out.push({ at, classes: s.split(/\s+/).filter(Boolean) });
  for (const [slot, s] of Object.entries(spec.slots)) add(`slots.${slot}`, s);
  for (const [name, values] of Object.entries(spec.variants ?? {})) for (const [value, slots] of Object.entries(values)) for (const [slot, s] of Object.entries(slots)) add(`variants.${name}.${value}.${slot}`, s);
  (spec.compoundVariants ?? []).forEach((c, i) => Object.entries(c.class).forEach(([slot, s]) => add(`compoundVariants[${i}].${slot}`, s as string | undefined)));
  return out;
}

/** Compile-time rules over a file's classes (`FileScan.classes`), with the text-only rules of `classFindings`. */
export function classRuleErrors(classes: Literal[], engine: Engine, opts: { phone: boolean }): string[] {
  const out: string[] = [];
  for (const f of classFindings(classes, opts)) out.push(`line ${f.line}: "${f.value}" breaks ${f.rule}`);
  const seen = new Set<string>();
  for (const c of classes) {
    if (seen.has(c.value) || ALLOWED_CLASS.test(c.value)) continue;
    seen.add(c.value);
    if (!engine.knows(c.value)) {
      out.push(`line ${c.line}: "${c.value}" does not compile (a typo, the default palette, or a utility the kit's entry does not define)`);
      continue;
    }
    if (engine.declsFor(c.value).some(([, v]) => /color-mix\(|\bfrom\s+var\(/.test(v))) out.push(`line ${c.line}: "${c.value}" compiles to color-mix() or a relative colour over a variable (an opacity modifier): use a token`);
  }
  return out;
}

const KEYWORD = /^(?:[\w-]+:)?(?:inherit|initial|unset|revert|revert-layer|none|auto|transparent|currentColor|currentcolor)$/;

/** A docs entry's props as the variants check reads them. */
export interface VariantDocs {
  props: Record<string, { type: string; options?: readonly (string | number)[] }>;
}

/**
 * A percentage height (`h-full`, `size-full`, `min-h-full`) on the phone: Yoga takes it of the parent even when the parent's height is auto, so
 * inside a page ScrollView the box grows to the viewport or more (the web resolves a percentage of an auto height as auto). A slot that has one
 * must give the phone its own height (`mobile:h-auto`, `mobile:h-40`, ...), or be listed here with why its parent is bounded: `<id>/<where>`.
 */
const PERCENT_HEIGHT = /^(?:size-full|h-full|min-h-full)$/;
const PERCENT_HEIGHT_BOUNDED: Record<string, string> = {
  "resizable/slots.resizable-panel-group": "web and desktop only; the group fills a parent the app sizes",
  "avatar/slots.avatar-image": "fills the avatar, whose size is fixed",
  "progress/slots.progress-indicator": "fills the track, whose height is fixed",
  "attachment-card/slots.attachment-card-fill": "fills the upload bar, whose height is fixed",
  "combobox/slots.combobox-input": "fills the field, whose height is the control size",
  "slider/slots.slider-range": "fills the track, whose height is fixed",
  "sheet/variants.side.right.sheet-content": "the overlay is a full-screen modal, so its height is the screen's",
  "sheet/variants.side.left.sheet-content": "the overlay is a full-screen modal, so its height is the screen's",
};

export function checkVariantSpec(id: string, spec: VariantSpec, doc: VariantDocs, drawnSlots: Set<string> | undefined, engine: Engine, fail: Fail, opts: { shell?: boolean | { slots: string[]; vars: RegExp } } = {}) {
  const at = `variants ${id}`;
  // Variant names and values equal the docs' options, both ways.
  for (const [name, values] of Object.entries(spec.variants ?? {})) {
    const d = doc.props[name];
    if (!d) {
      fail(at, `variant "${name}" is not a documented prop`);
      continue;
    }
    const options = d.type === "boolean" ? ["true", "false"] : (d.options ?? []).map(String);
    if (!options.length) fail(at, `variant "${name}" has no documented options to compare with`);
    const own = Object.keys(values);
    for (const v of own) if (!options.includes(v)) fail(at, `variant "${name}=${v}" is not one of the documented options (${options.join(", ")})`);
    for (const o of options) if (!own.includes(o)) fail(at, `the documented option "${name}=${o}" has no variant`);
  }
  for (const [name, v] of Object.entries(spec.defaultVariants ?? {})) if (v !== undefined && !spec.variants?.[name]?.[String(v)]) fail(at, `defaultVariants.${name} is "${String(v)}", which is not one of its variants`);
  // Every declared slot is drawn.
  if (drawnSlots) for (const slot of Object.keys(spec.slots)) if (!drawnSlots.has(slot)) fail(at, `slot "${slot}" is in no render (data-slot="${slot}"): draw it, or add an example that shows it`);
  // Only semantic utilities and the scale, each compiling.
  for (const { at: where, classes } of specClasses(spec)) {
    const percent = classes.filter((c) => { const u = utilityOf(c); return PERCENT_HEIGHT.test(u.utility) && u.variants.every((v) => v === "mobile"); });
    const phoneHeight = classes.some((c) => { const u = utilityOf(c); return u.variants.includes("mobile") && /^(?:h-|size-)/.test(u.utility) && !PERCENT_HEIGHT.test(u.utility); });
    if (percent.length && !phoneHeight && !PERCENT_HEIGHT_BOUNDED[`${id}/${where}`]) fail(at, `${where}: "${percent.join(" ")}" is a percentage height on the phone (it grows past a ScrollView's viewport): add a mobile: height (mobile:h-auto), or list it in PERCENT_HEIGHT_BOUNDED with why its parent is bounded`);
    for (const cls of classes) {
      const { utility } = utilityOf(cls);
      const arbitrary = /\[([^\]]*)\]|\(([^)]*)\)/.exec(utility);
      if (arbitrary) {
        const inner = arbitrary[1] ?? arbitrary[2] ?? "";
        // A shell picture reads any `--af-os-*`; a component that draws one picture of another product's UI (PermissionPrompt's blocked-tab address bar) is
        // named by the slots that draw it and the variables it may read.
        const osPicture = opts.shell === true ? /^(?:[\w-]+:)?--af-os-/.test(inner) : !!opts.shell && opts.shell.slots.some((sl) => where === `slots.${sl}`) && opts.shell.vars.test(inner.replace(/^(?:[\w-]+:)?/, ""));
        if (!KEYWORD.test(inner) && !osPicture) fail(at, `${where}: "${cls}" is an arbitrary value; read a semantic utility or the scale (a value with no utility is a token in the kit's entry)`);
      }
      if (!engine.knows(cls)) fail(at, `${where}: "${cls}" does not compile`);
    }
  }
}

/** One probe per property a kit's class may set: the class a product would pass, and the declaration it must leave. */
const PROBES: { props: RegExp; cls: string; want: [string, string] }[] = [
  { props: /^background(?:-color)?$/, cls: "bg-[#010203]", want: ["background-color", "#010203"] },
  { props: /^color$/, cls: "text-[#040506]", want: ["color", "#040506"] },
  { props: /^height$/, cls: "h-[123px]", want: ["height", "123px"] },
  { props: /^width$/, cls: "w-[124px]", want: ["width", "124px"] },
  { props: /^padding-inline$|^padding-(?:left|right)$/, cls: "px-[11px]", want: ["padding-inline", "11px"] },
  { props: /^padding-block$|^padding-(?:top|bottom)$/, cls: "py-[3px]", want: ["padding-block", "3px"] },
  { props: /radius$/, cls: "rounded-[7px]", want: ["border-radius", "7px"] },
  { props: /^opacity$/, cls: "opacity-[0.37]", want: ["opacity", "0.37"] },
  { props: /^(?:gap|column-gap|row-gap)$/, cls: "gap-[9px]", want: ["gap", "9px"] },
  { props: /^font-size$/, cls: "text-[13px]", want: ["font-size", "13px"] },
  { props: /^margin-inline-start$|^margin-left$/, cls: "ms-[5px]", want: ["margin-inline-start", "5px"] },
];

/** The first element naming `slot`, from markup the engine has applied: its classes left, and its declarations (later wins). */
function slotElement(html: string, slot: string): { classes: string[]; decls: Map<string, string> } | null {
  const m = new RegExp(`<[a-zA-Z][\\w-]*\\s[^<>]*data-slot="${slot}"[^<>]*>`).exec(html);
  if (!m) return null;
  const tag = m[0];
  const classes = (/\sclass="([^"]*)"/.exec(tag)?.[1] ?? "").split(/\s+/).filter(Boolean);
  const decls = new Map<string, string>();
  for (const d of (/\sstyle="([^"]*)"/.exec(tag)?.[1] ?? "").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").split(";")) {
    const i = d.indexOf(":");
    if (i > 0) decls.set(d.slice(0, i).trim(), d.slice(i + 1).trim());
  }
  return { classes, decls };
}

/**
 * `drawRaw(classNames)` draws the component with these per-slot classes and returns the markup before the engine; the probe applies the engine
 * itself (twice: once to read what the kit sets, once to read the classes the merge left).
 */
export function classNameProbe(id: string, slots: string[], drawRaw: (classNames: Record<string, string>) => string, engine: Engine, fail: Fail) {
  const at = `className probe ${id}`;
  const rest = engine.apply(drawRaw({}));
  const given: Record<string, string> = {};
  const probesBySlot = new Map<string, typeof PROBES>();
  for (const slot of slots) {
    const el = slotElement(rest, slot);
    if (!el) continue;
    const probes = PROBES.filter((p) => [...el.decls.keys()].some((k) => p.props.test(k)));
    if (!probes.length) continue;
    probesBySlot.set(slot, probes);
    given[slot] = probes.map((p) => p.cls).join(" ");
  }
  if (!probesBySlot.size) return;
  const raw = drawRaw(given);
  const applied = engine.apply(raw);
  for (const [slot, probes] of probesBySlot) {
    const el = slotElement(applied, slot);
    const rawEl = slotElement(raw, slot);
    if (!el || !rawEl) {
      fail(at, `slot "${slot}" is not drawn when it is given a className`);
      continue;
    }
    for (const p of probes) {
      const [k, v] = p.want;
      if (el.decls.get(k) !== v) fail(at, `slot "${slot}": className "${p.cls}" does not win (${k} is ${el.decls.get(k) ?? "unset"})`);
      // The merge: no other class on the part (with no variant) declares what the probe declares.
      const theirs = engine.declsFor(p.cls).map(([prop]) => prop);
      // A rival declares nothing the probe does not (`bg-brand` beside `bg-[#010203]`); `size-*` beside `h-[…]` is kept by tailwind-merge on purpose.
      const own = (c: string) => [...new Set(engine.declsFor(c).map(([prop]) => prop).filter((prop) => !prop.startsWith("--")))];
      const rival = rawEl.classes.find((c) => c !== p.cls && !ALLOWED_CLASS.test(c) && utilityOf(c).variants.length === 0 && own(c).length > 0 && own(c).every((prop) => theirs.includes(prop)));
      if (rival) fail(at, `slot "${slot}": "${rival}" is left beside the product's "${p.cls}" (no tailwind-merge: which wins is Tailwind's sort order)`);
    }
  }
}
