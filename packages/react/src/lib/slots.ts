import { cn } from "./utils";

/** A slot's key without its component id, in camelCase: `attachment-card-file-open` is `fileOpen`, the root (`attachment-card`) is `root`. */
type Strip<K extends string, P extends string> = K extends P ? "root" : K extends `${P}-${infer R}` ? R : never;
type Camel<S extends string> = S extends `${infer A}-${infer B}` ? `${A}${Capitalize<Camel<B>>}` : S;

/** The classes of every slot of a spec, by the slot's camelCase name. */
export type SlotMap<S extends Record<string, string>, P extends string> = { [K in keyof S & string as Camel<Strip<K, P>>]: string };

const camel = (s: string) => s.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/**
 * What a component with many parts reads: each slot's classes from its spec, merged with the product's `classNames` for that slot (tailwind-merge,
 * the product's last), under the slot's camelCase name without the component id. `className={slots.fileOpen}` then holds no string literal, so
 * the class scanner reads the spec's classes where they are written. The root's entry is the spec's own (the product's `className` is merged
 * over it by the component).
 */
export function mergeSlots<S extends Record<string, string>, P extends string>(classes: S, extra: Partial<Record<string, string>> | undefined, id: P): SlotMap<S, P> {
  const out: Record<string, string> = {};
  for (const key of Object.keys(classes)) out[key === id ? "root" : camel(key.slice(id.length + 1))] = cn(classes[key], key === id ? undefined : extra?.[key]);
  return out as SlotMap<S, P>;
}
