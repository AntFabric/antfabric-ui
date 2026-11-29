/**
 * `defineVariants`: one component's look as class strings per slot, read by the web kit (Tailwind) and the phone kit (Uniwind). It replaces
 * 1.2's recipes at 2.0. The spec is plain data, so a check can read it without running it:
 *
 *   export const buttonSpec = {
 *     slots: { root: "inline-flex items-center rounded-control font-control", icon: "size-icon-md" },
 *     variants: {
 *       variant: { primary: { root: "bg-primary text-primary-foreground hover:bg-primary-hover" }, ghost: { root: "bg-transparent" } },
 *       size: { sm: { root: "h-control-sm px-3", icon: "size-icon-sm" }, md: { root: "h-control-md px-4" } },
 *       loading: { true: { root: "pointer-events-none" } },
 *     },
 *     compoundVariants: [{ when: { variant: "ghost", size: ["sm", "md"] }, class: { root: "px-2" } }],
 *     defaultVariants: { variant: "primary", size: "md" },
 *   } as const satisfies VariantSpec;
 *
 *   const button = defineVariants(buttonSpec, { merge: cn });
 *   button({ size: "sm" })   // { root: "…", icon: "…" }
 *
 * For each slot the classes are, in order: the slot's base, each variant's (in the spec's order of `variants`), then each compound variant
 * that matches (in its order). A variant whose values are `true` / `false` is a boolean prop. A prop left out (or `undefined`) takes its
 * `defaultVariants` value; a variant with neither draws nothing of its own. `merge` (each kit's `cn`) resolves conflicts between them, so a
 * size's `h-control-sm` beats the base's `h-control-md` whatever order Tailwind emits them in; without it the classes are joined.
 *
 * No dependency: this is the shape tailwind-variants' slots take, written out so both kits and the checks share it.
 */

export type SlotClasses = { readonly [slot: string]: string };
export type VariantDefs<S extends SlotClasses = SlotClasses> = { readonly [variant: string]: { readonly [value: string]: { readonly [P in keyof S]?: string } } };

/** A variant's value as a prop: `true` / `false` keys are a boolean. */
type ValueOf<K> = string extends K ? string | boolean : K extends "true" | "false" ? boolean : K;
type ValueFor<V, K extends keyof V> = ValueOf<keyof V[K] & string>;

export type VariantSelection<V> = { readonly [K in keyof V]?: ValueFor<V, K> | undefined };

export interface CompoundVariant<S extends SlotClasses, V> {
  /** The variants this applies under; a list matches any of its values. */
  readonly when: { readonly [K in keyof V]?: ValueFor<V, K> | readonly ValueFor<V, K>[] };
  readonly class: { readonly [P in keyof S]?: string };
}

export interface VariantSpec<S extends SlotClasses = SlotClasses, V extends VariantDefs<S> = VariantDefs<S>> {
  readonly slots: S;
  readonly variants?: V;
  readonly compoundVariants?: readonly CompoundVariant<S, V>[];
  readonly defaultVariants?: VariantSelection<V>;
}

/** What `defineVariants` returns: the classes per slot for a set of variant props, and the spec it was made from. */
export interface Variants<S extends SlotClasses, V extends VariantDefs<S>> {
  (props?: VariantSelection<V>): { [P in keyof S]: string };
  readonly spec: VariantSpec<S, V>;
}

/** The variant props a `defineVariants` result takes: `type ButtonVariants = VariantProps<typeof button>`. */
export type VariantProps<F> = F extends Variants<SlotClasses, infer V> ? VariantSelection<V> : never;

const key = (v: unknown) => (typeof v === "boolean" ? String(v) : (v as string | undefined));
const join = (parts: (string | undefined)[]) => parts.filter((p): p is string => !!p && !!p.trim()).join(" ").replace(/\s+/g, " ").trim();

/** Throws on a spec that names a slot, a variant or a value it does not have. */
function validate(spec: VariantSpec<SlotClasses, VariantDefs>) {
  const slots = new Set(Object.keys(spec.slots));
  if (!slots.size) throw new Error("defineVariants: a spec has at least one slot");
  const variants = spec.variants ?? {};
  for (const [name, values] of Object.entries(variants))
    for (const [value, classes] of Object.entries(values))
      for (const slot of Object.keys(classes)) if (!slots.has(slot)) throw new Error(`defineVariants: ${name}=${value} styles "${slot}", which is not a slot (${[...slots].join(", ")})`);
  const known = (name: string, value: unknown, where: string) => {
    const values = variants[name];
    if (!values) throw new Error(`defineVariants: ${where} names the variant "${name}", which the spec does not have`);
    if (!(key(value)! in values)) throw new Error(`defineVariants: ${where} gives ${name} the value "${String(value)}", which is not one of ${Object.keys(values).join(", ")}`);
  };
  for (const [name, value] of Object.entries(spec.defaultVariants ?? {})) if (value !== undefined) known(name, value, "defaultVariants");
  (spec.compoundVariants ?? []).forEach((c, i) => {
    for (const [name, value] of Object.entries(c.when)) for (const v of Array.isArray(value) ? value : [value]) known(name, v, `compoundVariants[${i}]`);
    for (const slot of Object.keys(c.class)) if (!slots.has(slot)) throw new Error(`defineVariants: compoundVariants[${i}] styles "${slot}", which is not a slot`);
  });
}

export function defineVariants<const S extends SlotClasses, const V extends VariantDefs<S> = {}>(spec: VariantSpec<S, V>, options: { merge?: (classes: string) => string } = {}): Variants<S, V> {
  validate(spec as VariantSpec<SlotClasses, VariantDefs>);
  const variants = (spec.variants ?? {}) as VariantDefs;
  const defaults = (spec.defaultVariants ?? {}) as Record<string, unknown>;
  const merge = options.merge ?? ((c: string) => c);
  const fn = (props: VariantSelection<V> = {}) => {
    const chosen: Record<string, string | undefined> = {};
    for (const name of Object.keys(variants)) chosen[name] = key((props as Record<string, unknown>)[name] ?? defaults[name]);
    const matches = (when: Record<string, unknown>) =>
      Object.entries(when).every(([name, value]) => (Array.isArray(value) ? value.map(key) : [key(value)]).includes(chosen[name]));
    const compounds = (spec.compoundVariants ?? []).filter((c) => matches(c.when as Record<string, unknown>));
    const out = {} as Record<string, string>;
    for (const [slot, base] of Object.entries(spec.slots)) {
      const parts: (string | undefined)[] = [base];
      for (const [name, values] of Object.entries(variants)) {
        const v = chosen[name];
        if (v !== undefined) parts.push(values[v]?.[slot]);
      }
      for (const c of compounds) parts.push((c.class as Record<string, string | undefined>)[slot]);
      out[slot] = merge(join(parts));
    }
    return out as { [P in keyof S]: string };
  };
  return Object.assign(fn, { spec });
}
