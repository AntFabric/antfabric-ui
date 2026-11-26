/**
 * Uniwind (Tailwind v4 for React Native) in the check's Node runner, as `reports/spikes/uniwind.md` recommends: tsx stays, `hooks.mjs`
 * resolves Uniwind's native runtime onto React Native Web, the phone entry's CSS is compiled once per platform (ios, android) by Uniwind's own
 * Metro transformer with Metro stubbed out, and Uniwind is re-initialised with an OS's stylesheet before that OS is drawn (it folds `ios:` /
 * `android:` at that moment, as Metro does per platform bundle). The native runtime resolves `className` to plain React Native style objects,
 * React Native Web draws them, and `normalise()` hashes them as it hashes every phone render, after `roundFloats` (Uniwind computes em-based
 * values in float32: `0.4000000059604645px`).
 *
 * Uniwind is pinned at `UNIWIND_VERSION` (the catalogue's devDependency, the phone kit's peerDependency), and the internals this uses are not its
 * public API: the transformer's path, the shape of its output, `Uniwind.__reinit`, the `react-native` export condition on React Native Web.
 * `guard()` fails loudly, naming what moved, when any of them changes; re-verify this file before raising the pin.
 *
 * Uniwind writes into its working folder (the entry, `uniwind-types.d.ts`): `apps/catalogue/.uniwind/`, ignored by git.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { Platform } from "react-native";
import { resolveTokens } from "@antfabric/ui-core";

export const UNIWIND_VERSION = "1.14.0";
type OS = "ios" | "android";
type Scheme = "light" | "dark";

const require = createRequire(new URL("../../package.json", import.meta.url));
const catalogue = fileURLToPath(new URL("../../", import.meta.url));
const workDir = join(catalogue, ".uniwind");
/** The class-styled phone sources, relative to `workDir`: the folders `hooks.mjs` routes to Uniwind's wrappers. */
const ROUTED_SOURCES = ["../scripts/fixtures/phone"];

/** Every Uniwind internal this runner leans on, checked before it is used. Throws with what changed. */
export function guard(): { dir: string } {
  let dir: string;
  try {
    dir = dirname(require.resolve("uniwind/package.json"));
  } catch {
    throw new Error("uniwind is not installed in apps/catalogue (devDependency uniwind@" + UNIWIND_VERSION + ")");
  }
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { version: string; exports?: Record<string, Record<string, string>> };
  const moved: string[] = [];
  if (pkg.version !== UNIWIND_VERSION) moved.push(`version is ${pkg.version}, the runner was verified on ${UNIWIND_VERSION}`);
  if (!existsSync(join(dir, "dist/metro/transformer.cjs"))) moved.push("dist/metro/transformer.cjs is gone (the Metro transformer the CSS is compiled with)");
  if (pkg.exports?.["."]?.["react-native"] !== "./src/index.ts") moved.push(`the "react-native" export condition is ${pkg.exports?.["."]?.["react-native"]}, not ./src/index.ts`);
  if (!existsSync(join(dir, "src/core/native/store.ts"))) moved.push("src/core/native/store.ts is gone (UniwindStore)");
  if (!existsSync(join(dir, "src/components/native/Pressable.tsx"))) moved.push("src/components/native/*.tsx are gone (the className wrappers)");
  if (moved.length) throw new Error(`Uniwind's internals moved; re-verify apps/catalogue/scripts/uniwind/ before upgrading:\n  ${moved.join("\n  ")}`);
  return { dir };
}

/** The semantic variables the phone fixture's utilities read, from `resolveTokens("mobile", …)`: per scheme, plus sizes and an OS value. */
const COLOR_ROLES: Record<string, string> = {
  "--background": "color.background.page",
  "--primary": "color.background.brand.default",
  "--primary-active": "color.background.brand.pressed",
  "--primary-foreground": "color.text.onBrand",
  "--secondary": "color.background.card",
  "--secondary-active": "color.background.selected",
  "--secondary-foreground": "color.text.strong",
  "--border": "color.border.muted",
  "--destructive": "color.background.danger.default",
  "--destructive-active": "color.background.danger.hover",
  "--destructive-foreground": "color.text.onDanger",
};
const SIZE_ROLES: Record<string, string> = {
  "--control-xs": "size.control.xs",
  "--control-md": "size.control.md",
  "--control-xl": "size.control.xl",
  "--text-control-size": "button.labelFontSizeMd",
};
type T = ReturnType<typeof resolveTokens>;
const at = (t: T, p: string): string | number => p.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], t) as string | number;
const px = (v: string | number) => (typeof v === "number" ? `${v}px` : v);
const block = (t: T, roles: Record<string, string>) => Object.entries(roles).map(([name, path]) => `      ${name}: ${px(at(t, path))};`).join("\n");

/**
 * The phone fixtures' entry: Tailwind, Uniwind, `fixtures/phone/entry.css` (the `@theme inline` table) and the variables from the tokens, laid
 * out as Uniwind reads themes and platforms. The plan has `pnpm tokens:build` write the kit's; until then the runner writes this one per run.
 */
function phoneEntry(): string {
  const light = resolveTokens("mobile", "light", { os: "ios" });
  const dark = resolveTokens("mobile", "dark", { os: "ios" });
  const theme = `@layer theme {
  :root {
${block(light, SIZE_ROLES)}
    @variant light {
${block(light, COLOR_ROLES)}
    }
    @variant dark {
${block(dark, COLOR_ROLES)}
    }
    @variant ios {
      --control-radius: ${px(light.radius.pill)};
    }
    @variant android {
      --control-radius: 12px;
    }
  }
}`;
  const table = readFileSync(fileURLToPath(new URL("../fixtures/phone/entry.css", import.meta.url)), "utf8");
  // Uniwind compiles the utilities Tailwind finds in the sources (unlike the web engine, which takes its candidates from the markup), so the
  // class-styled phone files are named (`hooks.mjs` ROUTED). The entry is written in apps/catalogue/.uniwind/, hence the paths.
  const sources = ROUTED_SOURCES.map((s) => `@source "${s}";`).join("\n");
  return `@import "tailwindcss" source(none);\n@import "uniwind";\n${sources}\n${theme}\n${table}\n`;
}

/** The same entry for the cascade engine (`css-cascade.ts`), which `pnpm check literals` asks whether a phone file's class compiles. */
export function phoneEngineEntry(): { css: string; base: string; source: string } {
  return { css: phoneEntry(), base: catalogue, source: "apps/catalogue/scripts/fixtures/phone/entry.css (with Tailwind, Uniwind and the tokens)" };
}

type Reinit = (uniwind: unknown) => void;
const compiled = new Map<OS, Reinit>();
let compileMs = 0;

/** Compiles the phone entry for one platform with Uniwind's Metro transformer (once per platform per process). */
async function compileFor(os: OS): Promise<Reinit> {
  const done = compiled.get(os);
  if (done) return done;
  const { dir } = guard();
  const t0 = performance.now();
  mkdirSync(workDir, { recursive: true });
  const entryFile = join(workDir, "entry.css");
  writeFileSync(entryFile, phoneEntry());
  const { transform } = require(join(dir, "dist/metro/transformer.cjs")) as { transform?: (...a: unknown[]) => Promise<{ output: { data: { code: string } }[] }> };
  if (typeof transform !== "function") throw new Error("Uniwind's Metro transformer no longer exports transform(); re-verify apps/catalogue/scripts/uniwind/runner.ts");
  // Uniwind joins its paths onto process.cwd() (path.join, not resolve), so they are given relative to it.
  const config = { uniwind: { cssEntryFile: relative(process.cwd(), entryFile), dtsFile: relative(process.cwd(), join(workDir, "uniwind-types.d.ts")), isExpoProject: false, extraThemes: [] } };
  const out = await transform(config, process.cwd(), config.uniwind.cssEntryFile, Buffer.from(""), { platform: os, type: "module", dev: false, customTransformOptions: {} });
  const code = out.output[0]?.data.code ?? "";
  const head = "const { Uniwind } = require('uniwind');";
  if (!code.startsWith(head)) throw new Error(`Uniwind's transformer output changed (expected it to start with ${head}); re-verify apps/catalogue/scripts/uniwind/runner.ts. It starts: ${code.slice(0, 120)}`);
  const reinit = new Function("Uniwind", code.slice(head.length)) as Reinit;
  compiled.set(os, reinit);
  compileMs += performance.now() - t0;
  return reinit;
}

export interface UniwindRuntime {
  /** Re-initialises Uniwind with an OS's stylesheet (the OS is folded now); renders after it are that OS's. */
  useOS(os: OS): Promise<void>;
  /** Draws a node in a scheme (`ScopedTheme`), optionally with variables over it (`ScopedVariables`: a theme or a tenant's brand). */
  draw(node: ReactNode, scheme: Scheme, vars?: Record<string, string | number>): string;
  /** The store the className wrappers ask; for a state a server render cannot reach (`active:` while pressed). */
  store: { getStyles(cls: string, props: object, state: object, ctx: object): { styles: Record<string, unknown> } };
  compileMs(): number;
}

let runtime: Promise<UniwindRuntime> | null = null;
/** Uniwind's runtime for the check, loaded once (both platforms' stylesheets compiled the first time each OS is asked for). */
export function uniwindRuntime(): Promise<UniwindRuntime> {
  runtime ??= (async () => {
    guard();
    const g = globalThis as { __DEV__?: boolean };
    g.__DEV__ ??= false;
    const mod = (await import("uniwind")) as unknown as { Uniwind: { __reinit?: unknown }; ScopedTheme: unknown; ScopedVariables: unknown };
    const storeModule = (await import("uniwind/src/core/native/store" as string)) as { UniwindStore?: UniwindRuntime["store"] };
    const { Uniwind, ScopedTheme, ScopedVariables } = mod;
    if (typeof (Uniwind as { __reinit?: unknown }).__reinit !== "function") throw new Error("Uniwind.__reinit is gone; re-verify apps/catalogue/scripts/uniwind/runner.ts");
    if (!ScopedTheme || !ScopedVariables) throw new Error("uniwind no longer exports ScopedTheme / ScopedVariables");
    if (typeof storeModule.UniwindStore?.getStyles !== "function") throw new Error("UniwindStore.getStyles is gone; re-verify apps/catalogue/scripts/uniwind/runner.ts");
    return {
      async useOS(os) {
        const reinit = await compileFor(os);
        const was = Platform.OS;
        (Platform as { OS: string }).OS = os;
        try {
          reinit(Uniwind);
        } finally {
          (Platform as { OS: string }).OS = was;
        }
      },
      draw(node, scheme, vars) {
        const inner = vars ? createElement(ScopedVariables as never, { variables: vars } as never, node) : node;
        return renderToString(createElement(ScopedTheme as never, { theme: scheme } as never, inner));
      },
      store: storeModule.UniwindStore,
      compileMs: () => compileMs,
    };
  })();
  return runtime;
}

/** Uniwind's float32 noise (`0.4000000059604645px`) to three decimals, as `roundCoords` does for the mounted charts. Only Uniwind renders go through it. */
export const roundFloats = (html: string) => html.replace(/-?\d+\.\d{4,}/g, (n) => String(Number(Number(n).toFixed(3)) || 0));
