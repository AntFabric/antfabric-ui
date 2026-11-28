/**
 * The classes the docs pass to the phone: every `className` (and every class in a `classNames` map) anywhere in `@antfabric/ui-docs`, read from
 * the evaluated data, not its source. Uniwind compiles only the classes Tailwind's scanner finds in the entry's sources, and a scene that builds
 * one (`w-${w.width / 4}`, DropdownMenu's width) is invisible to a scanner; the web compiles whatever a render holds, so on the phone the scene
 * drew without the class (P4 data review C). `kitEntry()` names these with `@source inline(…)`, beside `packages/docs/src` and the screens as
 * sources for the literal ones. A class reached any other way still fails the check's phone class probe (`draw()` in check.tsx).
 */
import * as docsModule from "@antfabric/ui-docs";

/** The class words one value adds: a `className` string, or the strings of a `classNames` map (a prop's declaration, `{ type, … }`, is not one). */
function words(key: string, value: unknown, out: Set<string>): void {
  if (key === "className" && typeof value === "string") for (const w of value.split(/\s+/)) if (w) out.add(w);
  if (key === "classNames" && value && typeof value === "object" && !("type" in value))
    for (const v of Object.values(value)) if (typeof v === "string") for (const w of v.split(/\s+/)) if (w) out.add(w);
}

/** Every class word under `root`, walked once (shared and cyclic objects included). */
export function classesIn(root: unknown): string[] {
  const out = new Set<string>();
  const seen = new WeakSet<object>();
  const walk = (value: unknown): void => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    for (const [k, v] of Object.entries(value)) {
      words(k, v, out);
      walk(v);
    }
  };
  walk(root);
  return [...out].sort();
}

let cached: string[] | undefined;
/** The docs' classes (components, screens, samples): computed once per process, so the compile they feed stays one per OS. */
export function docsClasses(): string[] {
  return (cached ??= classesIn({ ...docsModule }));
}
