/**
 * The phone kit's Uniwind stylesheet, compiled the way Uniwind's Metro transformer compiles it for a phone bundle, without Metro: the
 * transformer itself (`uniwind/dist/metro/transformer.cjs`) with `metro-transform-worker` swapped for a stub, once per platform (Uniwind folds
 * `ios:` / `android:` at compile time, as Metro does per platform bundle). Plain JavaScript, so both the check's runner (`runner.ts`, under tsx)
 * and the catalogue's Vite plugin (`vite-plugin.mjs`, in Astro's Node) import it.
 *
 * The kit's entry is what an app's is (AUTHORING.md section 11, the phone): Tailwind, Uniwind, `@antfabric/ui-core/theme.css` and `native.css`, with
 * the specs and the phone kit's source as the files Tailwind finds classes in. It carries no values: the variables come from the kit's
 * `ThemeProvider` (`ScopedVariables`).
 *
 * Uniwind is pinned at `UNIWIND_VERSION` (the catalogue's devDependency, the phone kit's peer and devDependency), and what this uses is not its
 * public API: the transformer's path and output, `Uniwind.__reinit`, the `react-native` export condition on React Native Web. `guard()` fails
 * loudly, naming what moved; re-verify `apps/catalogue/scripts/uniwind/` before raising the pin. Uniwind writes into its working folder (the
 * entry, `uniwind-types.d.ts`): `apps/catalogue/.uniwind/`, ignored by git.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const UNIWIND_VERSION = "1.14.0";

const require = createRequire(new URL("../../package.json", import.meta.url));
export const catalogue = fileURLToPath(new URL("../../", import.meta.url));
export const workDir = join(catalogue, ".uniwind");
const STUB = pathToFileURL(fileURLToPath(new URL("./metro-worker-stub.cjs", import.meta.url))).href;

// The transformer requires metro-transform-worker; outside the check's own hooks (`hooks.mjs` does the same) it is the stub here too.
registerHooks({ resolve: (specifier, context, next) => (specifier === "metro-transform-worker" ? { url: STUB, shortCircuit: true } : next(specifier, context)) });

/** Every Uniwind internal this leans on, checked before it is used. Throws with what changed. */
export function guard() {
  let dir;
  try {
    dir = dirname(require.resolve("uniwind/package.json"));
  } catch {
    throw new Error(`uniwind is not installed in apps/catalogue (devDependency uniwind@${UNIWIND_VERSION})`);
  }
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const moved = [];
  if (pkg.version !== UNIWIND_VERSION) moved.push(`version is ${pkg.version}, the runner was verified on ${UNIWIND_VERSION}`);
  if (!existsSync(join(dir, "dist/metro/transformer.cjs"))) moved.push("dist/metro/transformer.cjs is gone (the Metro transformer the CSS is compiled with)");
  if (pkg.exports?.["."]?.["react-native"] !== "./src/index.ts") moved.push(`the "react-native" export condition is ${pkg.exports?.["."]?.["react-native"]}, not ./src/index.ts`);
  if (!existsSync(join(dir, "src/core/native/store.ts"))) moved.push("src/core/native/store.ts is gone (UniwindStore)");
  if (!existsSync(join(dir, "src/components/native/Pressable.tsx"))) moved.push("src/components/native/*.tsx are gone (the className wrappers)");
  if (moved.length) throw new Error(`Uniwind's internals moved; re-verify apps/catalogue/scripts/uniwind/ before upgrading:\n  ${moved.join("\n  ")}`);
  return { dir };
}

/** The repository's files an entry in `workDir` names, relative to it. */
const fromWork = (path) => relative(workDir, fileURLToPath(new URL(`../../../../${path}`, import.meta.url)));

/** A class `@source inline()` can carry as it is: no quote, backslash or brace (a brace is Tailwind's expansion). */
const INLINE_SAFE = /^[^\s"'\\{}]+$/;

/**
 * The phone kit's entry: what an app's Uniwind entry holds, with the specs and the kit's source as the class sources. The catalogue also
 * draws the docs' scenes and its screens with the kit, so those are sources too, and `inline` names the classes the docs build at run time
 * (`docsClasses()` in `docs-classes.ts`), which no scanner sees: an app's entry has its own source in their place.
 */
export function kitEntry(inline = []) {
  const named = inline.filter((c) => INLINE_SAFE.test(c));
  return [
    `@import "tailwindcss" source(none);`,
    `@import "uniwind";`,
    `@import "${fromWork("packages/core/theme.css")}";`,
    `@import "${fromWork("packages/core/native.css")}";`,
    `@source "${fromWork("packages/core/src/variants")}";`,
    `@source "${fromWork("packages/react-native/src")}";`,
    `@source "${fromWork("packages/docs/src")}";`,
    `@source "${fromWork("apps/catalogue/src/screens")}";`,
    ...(named.length ? [`@source inline("${named.join(" ")}");`] : []),
    "",
  ].join("\n");
}

const HEAD = "const { Uniwind } = require('uniwind');";

/**
 * Compiles an entry (CSS text, written to `workDir/<name>.css`) for one platform with Uniwind's Metro transformer. Returns the body of the
 * module Uniwind's transformer writes: code that re-initialises Uniwind (the `Uniwind` in scope) with the platform's stylesheet.
 */
export async function compileNative(name, css, platform) {
  const { dir } = guard();
  mkdirSync(workDir, { recursive: true });
  const entryFile = join(workDir, `${name}.css`);
  writeFileSync(entryFile, css);
  const { transform } = require(join(dir, "dist/metro/transformer.cjs"));
  if (typeof transform !== "function") throw new Error("Uniwind's Metro transformer no longer exports transform(); re-verify apps/catalogue/scripts/uniwind/compile.mjs");
  // Uniwind joins its paths onto process.cwd() (path.join, not resolve), so they are given relative to it.
  const config = { uniwind: { cssEntryFile: relative(process.cwd(), entryFile), dtsFile: relative(process.cwd(), join(workDir, `${name}-types.d.ts`)), isExpoProject: false, extraThemes: [] } };
  const out = await transform(config, process.cwd(), config.uniwind.cssEntryFile, Buffer.from(""), { platform, type: "module", dev: false, customTransformOptions: {} });
  const code = out.output[0]?.data.code ?? "";
  if (!code.startsWith(HEAD)) throw new Error(`Uniwind's transformer output changed (expected it to start with ${HEAD}); re-verify apps/catalogue/scripts/uniwind/compile.mjs. It starts: ${code.slice(0, 120)}`);
  return code.slice(HEAD.length);
}

/** The same stylesheet as an ES module, `export default (Uniwind) => …`: what the catalogue serves as `virtual:uniwind-native/<platform>`. */
export async function nativeModule(name, css, platform) {
  return `// Compiled by apps/catalogue/scripts/uniwind/compile.mjs (Uniwind ${UNIWIND_VERSION}, ${platform}).\nexport default (Uniwind) => {${await compileNative(name, css, platform)}};\n`;
}
