/**
 * Token names renamed in 1.1 and 1.2, and what still reads the list in 2.0, where the old names stopped working.
 *
 * `packages/core/renames.json` is the one list: old path → new path. `pnpm tokens:build` writes `deprecated.gen.ts` from it (the map as a
 * literal). Until 2.0 each old name kept working (a `--af-old-name` variable, an old key on `t`, an alias leaf in `tokens.json`); 2.0 is the
 * major version that ends that, so none of them is shipped. The list stays for three private jobs, none of them public API:
 *
 *   the codemod        `af-tokens-codemod` (`packages/core/codemod/rename-tokens.mjs`) reads `renames.json` and rewrites a 1.x app's names
 *   defineTheme        an old path in a theme's `tokens` throws, naming the path it became (`renamedTo`), instead of failing as an unknown path
 *   theme ids          a theme's id is a hash of what it sets, taken over the names tokens had when ids were first made (`legacyNames`),
 *                      so a rename moves no theme's id
 *
 * Nothing in this repository reads an old name, and no old name is in the sheet, on `t` or in `tokens.json` (`pnpm check deprecated`).
 */

import { DEPRECATED_SINCE, renames } from "./deprecated.gen";

export { DEPRECATED_SINCE, renames };

const map: Readonly<Record<string, string>> = renames;
/** The path an old (1.x) token name was renamed to, or `undefined` for a name that was never renamed. */
export const renamedTo = (path: string): string | undefined => (Object.prototype.hasOwnProperty.call(map, path) ? map[path] : undefined);

const back: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(map).map(([old, now]) => [now, old]));
/**
 * A value with every renamed path written as it was before the rename: object keys, and strings that are a path or a `$path`. A theme's
 * id is a hash of what the theme sets, and a product's stored themes and scoped sheets carry that id, so the hash is taken over the names
 * the tokens had when ids were first made. Renaming a token then moves no theme's id.
 */
export function legacyNames<T>(value: T): T {
  const name = (s: string) => (s.startsWith("$") ? (back[s.slice(1)] !== undefined ? `$${back[s.slice(1)]}` : s) : (back[s] ?? s));
  if (typeof value === "string") return name(value) as T;
  if (Array.isArray(value)) return value.map(legacyNames) as T;
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([k, v]) => [name(k), legacyNames(v)])) as T;
  return value;
}
