/**
 * Resolution for Uniwind's *native* runtime under React Native Web, in Node (`native.mjs`, registered after the catalogue's hooks so it runs
 * first). It does by hand what Uniwind's Metro resolver and Metro's platform extensions do on a phone (`reports/spikes/uniwind.md`):
 *
 * - `uniwind`, `uniwind/components`, `uniwind/components/X` → the package's `react-native` condition (its TypeScript source);
 * - inside Uniwind's source, a relative import prefers `X.native.tsx` / `X.native.ts` (Metro's platform extension);
 * - `react-native` imported by Uniwind itself → react-native-web (the catalogue's alias, the next hook);
 * - `react-native` imported by the phone kit or the phone fixture (`ROUTED`) → Uniwind's component wrappers (`react-native-uniwind.mjs`), so
 *   `<Pressable className>` works. The whole kit, as on a phone, where Uniwind's Metro resolver routes every `react-native` import outside
 *   react-native itself (a wrapper given no `className` draws what React Native's own does, so a 1.2 component renders as before);
 * - `metro-transform-worker` (needed by Uniwind's Metro transformer, which `runner.ts` calls to compile the CSS) → a stub that hands the
 *   generated module back as it is.
 *
 * The catalogue's own files and everything else resolve as before.
 */
import { existsSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(new URL("../../package.json", import.meta.url));
let uniwindDir = null;
try {
  uniwindDir = realpathSync(dirname(require.resolve("uniwind/package.json")));
} catch {
  uniwindDir = null;
}
export const UNIWIND = uniwindDir;
const SRC = UNIWIND && join(UNIWIND, "src");
const SHIM = fileURLToPath(new URL("./react-native-uniwind.mjs", import.meta.url));
const STUB = pathToFileURL(fileURLToPath(new URL("./metro-worker-stub.cjs", import.meta.url))).href;
/** Folders whose `react-native` is Uniwind's wrappers: the class-styled phone files. */
export const ROUTED = [realpathSync(fileURLToPath(new URL("../fixtures/phone/", import.meta.url))), realpathSync(fileURLToPath(new URL("../../../../packages/react-native/src/", import.meta.url)))];
const EXTS = [".native.tsx", ".native.ts", ".tsx", ".ts", ".js"];

const file = (base) => {
  for (const ext of EXTS) if (existsSync(base + ext)) return base + ext;
  for (const ext of EXTS) if (existsSync(join(base, "index" + ext))) return join(base, "index" + ext);
  return null;
};

/** The file a specifier resolves to, or null to leave it to the next resolver. `parent` is a file path. */
export function uniwindResolve(specifier, parent) {
  if (!UNIWIND) return null;
  const real = parent && existsSync(parent) ? realpathSync(parent) : parent ?? "";
  const inUniwind = real.startsWith(UNIWIND);
  if (specifier === "uniwind") return join(SRC, "index.ts");
  if (specifier === "uniwind/components") return join(SRC, "components/index.ts");
  if (specifier.startsWith("uniwind/components/")) return file(join(SRC, "components/native", specifier.slice("uniwind/components/".length)));
  if (specifier.startsWith("uniwind/src/")) return file(join(UNIWIND, specifier.slice("uniwind/".length)));
  if (specifier === "react-native" && !inUniwind && ROUTED.some((dir) => real.startsWith(dir))) return SHIM;
  if (inUniwind && real.startsWith(SRC) && specifier.startsWith(".")) return file(resolvePath(dirname(real), specifier));
  return null;
}

export function resolve(specifier, context, next) {
  if (specifier === "metro-transform-worker") return { url: STUB, shortCircuit: true };
  const parent = context.parentURL?.startsWith("file:") ? fileURLToPath(context.parentURL) : undefined;
  const to = uniwindResolve(specifier, parent);
  // Handed on (not short-circuited) so tsx's own resolver still marks the file for its TypeScript loader.
  if (to) return next(pathToFileURL(to).href, context);
  return next(specifier, context);
}
