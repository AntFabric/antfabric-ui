/**
 * Uniwind (Tailwind v4 for React Native) in the check's Node runner, as `reports/spikes/uniwind.md` recommends: tsx stays, `hooks.mjs`
 * resolves Uniwind's native runtime onto React Native Web and routes the phone kit's `react-native` to Uniwind's className wrappers (as
 * Uniwind's Metro resolver does in an app), and each stylesheet is compiled once per platform (ios, android) by Uniwind's own Metro
 * transformer (`compile.mjs`). Uniwind is re-initialised with an OS's stylesheet before that OS is drawn (it folds `ios:` / `android:` at that
 * moment, as Metro does per platform bundle): `Stage` asks for it (`src/preview/uniwind.ts`) once `prepareUniwind()` has handed it the kit's
 * two stylesheets. The native runtime resolves `className` to plain React Native style objects, React Native Web draws them, and
 * `normalise()` hashes them as it hashes every phone render.
 *
 * Two stylesheets: the kit's (`kitEntry()`: what an app's Uniwind entry holds, the values coming from the kit's `ThemeProvider`) and the P0
 * fixture's (`fixtures/phone/`, its own theme table with the values in the stylesheet), which the proofs draw. `guard()` (compile.mjs) fails
 * loudly when a Uniwind internal used here moves.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { resolveTokens } from "@antfabric/ui-core";
import { activeUniwindSheet, applyUniwindSheet, setUniwindSheets, type UniwindSheet } from "../../src/preview/uniwind";
import { catalogue, compileNative, guard, kitEntry, UNIWIND_VERSION, workDir } from "./compile.mjs";
import { docsClasses } from "./docs-classes";

export { UNIWIND_VERSION, guard };
type OS = "ios" | "android";
type Scheme = "light" | "dark";

/** The class-styled fixture's folder, relative to `workDir`: Tailwind finds its classes there. */
const FIXTURE_SOURCES = ["../scripts/fixtures/phone"];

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
 * The phone fixture's entry: Tailwind, Uniwind, `fixtures/phone/entry.css` (the `@theme inline` table) and the variables from the tokens, laid
 * out as Uniwind reads themes and platforms.
 */
function fixtureEntry(): string {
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
  // class-styled fixture is named. The entry is written in apps/catalogue/.uniwind/, hence the paths.
  const sources = FIXTURE_SOURCES.map((s) => `@source "${s}";`).join("\n");
  return `@import "tailwindcss" source(none);\n@import "uniwind";\n${sources}\n${theme}\n${table}\n`;
}

/** The fixture's entry for the cascade engine (`css-cascade.ts`), which the proofs ask whether a fixture class compiles. */
export function phoneEngineEntry(): { css: string; base: string; source: string } {
  return { css: fixtureEntry(), base: catalogue, source: "apps/catalogue/scripts/fixtures/phone/entry.css (with Tailwind, Uniwind and the tokens)" };
}

/** The kit's entry for the cascade engine, which `pnpm check literals` asks whether a phone kit file's class compiles (its paths are `workDir`'s). */
export function kitPhoneEngineEntry(): { css: string; base: string; source: string } {
  return { css: kitEntry(), base: workDir, source: "the phone kit's Uniwind entry (core's theme.css and native.css)" };
}

type Sheet = "kit" | "fixture";
const compiled = new Map<string, UniwindSheet>();
let compileMs = 0;

/** Compiles one stylesheet for one platform (once per process). */
async function compileFor(sheet: Sheet, os: OS): Promise<UniwindSheet> {
  const key = `${sheet}/${os}`;
  const done = compiled.get(key);
  if (done) return done;
  const t0 = performance.now();
  const body = await compileNative(sheet, sheet === "kit" ? kitEntry(docsClasses()) : fixtureEntry(), os);
  const reinit = new Function("Uniwind", body) as UniwindSheet;
  compiled.set(key, reinit);
  compileMs += performance.now() - t0;
  return reinit;
}

export interface UniwindRuntime {
  /** Re-initialises Uniwind with an OS's stylesheet, the kit's or the fixture's (the OS is folded now); renders after it are that OS's. */
  useOS(os: OS, sheet?: Sheet): Promise<void>;
  /** Draws a node in a scheme (`ScopedTheme`), optionally with variables over it (`ScopedVariables`: a theme or a tenant's brand). */
  draw(node: ReactNode, scheme: Scheme, vars?: Record<string, string | number>): string;
  /** The store the className wrappers ask; for a state a server render cannot reach (`active:` while pressed). */
  store: { getStyles(cls: string, props: object, state: object, ctx: object): { styles: Record<string, unknown> } };
  compileMs(): number;
}

/**
 * The phone's class probe. Every class word a className wrapper (or `withUniwind`) asks Uniwind's store for is noted, with the stylesheet it was
 * asked against; `takeUnruled()` hands back the ones that stylesheet has no rule for and forgets them all. The web compiles the classes a render
 * holds; Uniwind compiles only what its sources name, so a class reaching the phone by any other road (a scene that builds it, a product's
 * className) silently draws nothing there. The check fails on each (`draw()` in check.tsx), but for `UNRULED_OK`.
 */
type Store = { getStyles: (...a: never[]) => unknown; stylesheet?: Record<string, unknown> };
const asked = new Map<string, { sheet: Store["stylesheet"]; os: "ios" | "android" }>();
let listening: Store | null = null;
function listenForClasses(store: unknown) {
  const s = store as Store;
  if (listening === s) return;
  if (typeof s.getStyles !== "function") throw new Error("UniwindStore.getStyles is gone; re-verify apps/catalogue/scripts/uniwind/runner.ts");
  const getStyles = s.getStyles.bind(s) as (className: string | undefined, ...rest: unknown[]) => unknown;
  (s as { getStyles: unknown }).getStyles = (className: string | undefined, ...rest: unknown[]) => {
    // `stylesheet` is the store's own (private in its types): what `resolveStyles` looks each word up in.
    if (className) for (const w of className.split(/\s+/)) if (w && !asked.has(w)) asked.set(w, { sheet: s.stylesheet, os: activeUniwindSheet()?.endsWith("android") ? "android" : "ios" });
    return getStyles(className, ...rest);
  };
  listening = s;
}

/**
 * Classes the phone may ask for and find no rule, each with why. Matched against the class's variants (`ios:`, `hover:`) or the whole class.
 * `native.css` declares the web-only variants as `@media print`, which Uniwind leaves out of a phone stylesheet, and folds `ios:` / `android:`
 * per platform, so the other OS's are absent by design.
 */
export const UNRULED_OK: { test: (cls: string, os: "ios" | "android") => boolean; why: string }[] = [
  { test: (c, os) => new RegExp(`(?:^|:)${os === "ios" ? "android" : "ios"}:`).test(c), why: "the other OS's variant: Uniwind folds `ios:` / `android:` into each OS's stylesheet" },
  { test: (c) => /(?:^|:)(?:web|desktop|mac|windows|linux):/.test(c), why: "a variant `native.css` makes never match on the phone (`@media print`)" },
  {
    test: (c) => /(?:^|:)(?:hover|enabled|read-only|aria-[^:]+|in-[^:]+|not-[^:]+|has-[^:]+|group-[^:]+|peer-[^:]+):/.test(c),
    why: "a state the phone never matches (AUTHORING-2.0.md §11: hover, ARIA, group, peer, in-, not-, read-only): a shared spec's web class, which Uniwind leaves out",
  },
  { test: (c) => /^(?:group|peer)(?:\/[\w-]+)?$/.test(c), why: "a marker for the web's group-* / peer-* variants, with no style of its own" },
  { test: (c) => c === "[background:none]", why: "a web button's reset of the browser's background; a React Native view has none to reset (Uniwind writes no rule for the shorthand)" },
  { test: (c) => /^(?:min-|max-)?[wh]-fit$/.test(c), why: "fit-content, which Yoga has no value for (Uniwind 1.14 writes no rule): a phone view hugs its content unless its parent stretches it" },
];

/** The class words asked for since the last call that the stylesheet they were asked against has no rule for (minus `UNRULED_OK`). */
export function takeUnruled(): string[] {
  const out: string[] = [];
  for (const [w, { sheet, os }] of asked) if (sheet && !(w in sheet) && !UNRULED_OK.some((e) => e.test(w, os))) out.push(w);
  asked.clear();
  return out.sort();
}

let runtime: Promise<UniwindRuntime> | null = null;
/** Uniwind's runtime for the check, loaded once: the kit's two stylesheets compiled and handed to `Stage`, the fixture's when first asked for. */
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
    listenForClasses(storeModule.UniwindStore);
    setUniwindSheets(Uniwind, { ios: await compileFor("kit", "ios"), android: await compileFor("kit", "android") });
    return {
      async useOS(os, sheet = "kit") {
        applyUniwindSheet(`${sheet}/${os}`, Uniwind, await compileFor(sheet, os), os);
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

/** Compiles the kit's stylesheets and hands them to `Stage`: awaited once before the first phone render. Returns the compile time so far. */
export async function prepareUniwind(): Promise<number> {
  return (await uniwindRuntime()).compileMs();
}

/** Uniwind's float32 noise (`0.4000000059604645px`) to three decimals, as `roundCoords` does for the mounted charts. Only Uniwind renders go through it. */
export const roundFloats = (html: string) => html.replace(/-?\d+\.\d{4,}/g, (n) => String(Number(Number(n).toFixed(3)) || 0));
