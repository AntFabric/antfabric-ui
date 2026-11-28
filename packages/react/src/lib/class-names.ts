import { cn } from "./utils";

/**
 * A pattern's classes per part with the product's `classNames` merged over each (tailwind-merge: the product's class wins a conflict with the part's own).
 * `classes` is what `defineVariants(spec)(variants)` gave, keyed by slot; `classNames` is keyed by the same slots.
 */
export function withClassNames<T extends Record<string, string>>(classes: T, classNames: Partial<Record<keyof T & string, string>> | undefined): T {
  if (!classNames) return classes;
  const out: Record<string, string> = { ...classes };
  for (const slot of Object.keys(classNames)) if (classNames[slot as keyof T & string]) out[slot] = cn(classes[slot], classNames[slot as keyof T & string]);
  return out as T;
}
