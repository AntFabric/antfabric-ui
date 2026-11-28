/**
 * The phone kit through Uniwind on the catalogue's phone tab (Astro's Vite), with the check's resolution (`hooks.mjs`) and stylesheets
 * (`compile.mjs`): Uniwind's *native* runtime on React Native Web, not its web build, so the phone draws the plain styles a device gets and
 * `ios:` / `android:` apply (`reports/spikes/uniwind.md`, point 2). Not Uniwind's own `uniwind/vite` plugin: that one serves the web flavour.
 *
 * - `uniwind` and its files resolve to its source, preferring `.native` files (`uniwindResolve`); it is kept out of the optimiser.
 * - The phone kit's `react-native` imports are rewritten to Uniwind's className wrappers (`react-native-uniwind.mjs`) in `transform`: Vite's
 *   pre-alias step sends a bare `react-native` to the pre-bundled react-native-web before any `resolveId` sees it, and excluding it from the
 *   optimiser serves react-native-web unbundled, whose CommonJS dependencies then fail in the browser. Everyone else keeps react-native-web.
 * - The kit's two stylesheets are `virtual:uniwind-native/ios` and `/android`, compiled here, and handed to `src/preview/uniwind.ts` (the
 *   registration is appended to it), which `Stage` asks for the visitor's OS. They name the classes the docs build at run time
 *   (`docs-classes.ts`, loaded with tsx's `tsImport`: it reads the docs' TypeScript), as the check's runner does.
 */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { uniwindResolve } from "./hooks.mjs";
import { tsImport } from "tsx/esm/api";
import { kitEntry, nativeModule } from "./compile.mjs";

const VIRTUAL = "virtual:uniwind-native/";
const KIT_SRC = realpathSync(fileURLToPath(new URL("../../../../packages/react-native/src/", import.meta.url)));
const SHIM = fileURLToPath(new URL("./react-native-uniwind.mjs", import.meta.url));
const REGISTRY = realpathSync(fileURLToPath(new URL("../../src/preview/uniwind.ts", import.meta.url)));

export function uniwindNative() {
  return {
    name: "antfabric-uniwind-native",
    enforce: "pre",
    config: () => ({ optimizeDeps: { exclude: ["uniwind"] } }),
    resolveId(source, importer) {
      if (source.startsWith(VIRTUAL)) return "\0" + source;
      if (!importer || importer.startsWith("\0") || source === "react-native") return null;
      return uniwindResolve(source, importer.split("?")[0]);
    },
    transform(code, id) {
      const file = id.split("?")[0];
      if (file === REGISTRY)
        return { code: `${code}\nimport __ios from "${VIRTUAL}ios";\nimport __android from "${VIRTUAL}android";\nimport { Uniwind as __Uniwind } from "uniwind";\nsetUniwindSheets(__Uniwind, { ios: __ios, android: __android });\n`, map: null };
      if (!file.startsWith(KIT_SRC) || !/\.[jt]sx?$/.test(file)) return null;
      return { code: code.replace(/from\s+["']react-native["']/g, `from ${JSON.stringify(SHIM)}`), map: null };
    },
    async load(id) {
      if (!id.startsWith("\0" + VIRTUAL)) return null;
      const { docsClasses } = await tsImport("./docs-classes.ts", import.meta.url);
      return nativeModule("kit", kitEntry(docsClasses()), id.slice(VIRTUAL.length + 1));
    },
  };
}
