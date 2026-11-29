/**
 * The 2.0 components' classes as CSS, for the catalogue's pages: what an app gets from `@import "tailwindcss"` and `@antfabric/ui-core/theme.css`
 * with the kit as a `@source`. Built once, at build time (and on the dev server's first page), with `@tailwindcss/node`: the candidates are every
 * word of every string in the variant specs and the web kit (Tailwind's own scanner does the same; a word that is no utility compiles to nothing).
 * No preflight: the kit's classes carry their own resets (a `<button>`'s first line in its spec), so they draw over the browser's own styles, as the hashes do. Unlayered, so the utilities beat the site's own element
 * resets (`button { color: inherit }` in site.css), as an app's preflight in `@layer base` would let them.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { compile } from "@tailwindcss/node";

/** The repository, found from where the build runs (this module is bundled into Astro's prerender chunk, so its own URL says nothing). */
function repoRoot(): string {
  for (let dir = process.cwd(); dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
  throw new Error("kit-classes: no pnpm-workspace.yaml above " + process.cwd());
}
const repo = repoRoot();

function files(dir: string, ext: RegExp): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p, ext));
    else if (ext.test(name)) out.push(p);
  }
  return out;
}

const candidates = new Set<string>();
for (const f of [...files(join(repo, "packages/core/src/variants"), /\.ts$/), ...files(join(repo, "packages/react/src"), /\.tsx?$/)])
  for (const m of readFileSync(f, "utf8").matchAll(/"([^"\n]*)"|`([^`]*)`/g)) for (const w of (m[1] ?? m[2] ?? "").split(/\s+/)) if (w) candidates.add(w);

const theme = readFileSync(join(repo, "packages/core/theme.css"), "utf8");
const compiler = await compile(`@import "tailwindcss/utilities.css";\n${theme}`, {
  base: join(repo, "apps/catalogue"),
  onDependency: () => {},
});

/** The variables, the variants and every utility the 2.0 components use. */
export const kitClassCss = compiler.build([...candidates]);
