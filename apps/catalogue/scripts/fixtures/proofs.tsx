/**
 * `pnpm check classes`: each mechanism of the class pipeline, proved on the fixtures with one case it must pass and one it must fail. No real
 * component draws classes yet (P1), so without these a broken engine, normaliser or check would pass silently.
 *
 *   cascade   the exact-flavour fixture Button, cascaded and normalised, hashes as the 1.2 Button does in every variant, size and state on the web
 *             and the desktop; drawn with the wrong fill, it does not
 *   forced    a state forced through `data-af-force` hashes as 1.2's `ForceState` does; the same Button not forced does not
 *   look      the 2.0-style fixture's `~look` equals the 1.2 Button's (data-slot against data-af-part, through the lenient rules); with Tailwind's
 *             own transition utilities it does not, and the mismatch is named; accepted, it passes
 *   scanner   the fixtures' sources break no class rule; a source written to break each one is caught, rule by rule, and its arbitrary px counted
 *   variants  the fixture's `defineVariants` spec matches the Button's docs options and draws every slot; a spec with an undocumented value, a
 *             missing option, an undrawn slot and an arbitrary class fails on each
 *   className each part given a conflicting className carries it (tailwind-merge drops the kit's class); the same Button joining classes without
 *             merging fails
 *   real entry  the fixture in the real vocabulary (`real-button.tsx`) over packages/core/theme.css: `bg-primary`, `h-control-md` and the
 *             forced hover, active and focus-visible resolve to the 1.2 tokens on the web and the desktop, every class compiles, its spec passes
 *             the variants check and its `cn()` (the generated tailwind-merge config) the className probe; forced by 1.2's names, nothing moves
 *   uniwind   the phone fixture, drawn through Uniwind's native runtime on React Native Web on iOS and Android, light and dark, resolves to the
 *             token values (fills, heights, OS radius, OS weight, dark tracking rounded, disabled and loading opacity, `active:` while pressed), and
 *             hashes the same twice; drawn with the wrong fill, it does not resolve to the tokens
 *   phone classes  a class only a docs scene builds (DropdownMenu's `w-${width / 4}`, which no scanner sees) is in `docsClasses()`, has a rule
 *             in the kit's phone stylesheet and draws its width, and the probe finds nothing unruled (the variants the phone never matches and
 *             the other OS's left out); a class nothing compiled is named by the probe
 * The focus check's proof is in `rerender.tsx` (it needs a DOM that focuses).
 */
import { readFileSync } from "node:fs";
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { antfabric, resolveTokens, tokenValues, type InteractionState, type OS, type Platform } from "@antfabric/ui-core";
import { FORCED, Stage } from "../../src/preview/kit";
import { normalise } from "../snapshot-hash";
import { engineFor, fixtureEntry, kitEntry, type Engine } from "../css-cascade";
import { LookRecorder, compareLooks, lookEntries, type LookFile } from "../look";
import { classStrings, classLiteral } from "../../src/lib/scan";
import { checkVariantSpec, classNameProbe, classRuleErrors } from "../class-checks";
import { View } from "react-native";
import { withUniwind } from "uniwind";
import { registry } from "@antfabric/ui-docs";
import { phoneEngineEntry, roundFloats, takeUnruled, uniwindRuntime } from "../uniwind/runner";
import { classesIn, docsClasses } from "../uniwind/docs-classes";
import { ClassButton, ExactButton, buttonVariants } from "./button";
import { BUTTON_12_DOCS, Button12 as Button } from "./button-1.2";
import { PhoneButton } from "./phone/button";
import { RealButton, realButtonVariants } from "./real-button";
import type { AnySpec } from "../class-checks";

type Report = { err: (at: string, msg: string) => void; warn: (at: string, msg: string) => void };
type State = InteractionState | undefined;
const VARIANTS = ["primary", "secondary", "ghost", "soft", "ink", "destructive"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const STATES: State[] = [undefined, "hover", "pressed", "focus", "disabled"];
const WHERE: { platform: Platform; os: OS }[] = [{ platform: "web", os: "browser" }, { platform: "desktop", os: "mac" }];

/** A check's findings, collected instead of reported, so a proof can say whether it passed or failed. */
function collect(run: (fail: (at: string, msg: string) => void) => void): string[] {
  const out: string[] = [];
  run((at, msg) => out.push(`${at}: ${msg}`));
  return out;
}

export async function runClassProofs({ err, warn }: Report): Promise<string[]> {
  const lines: string[] = [];
  const engine = await engineFor(fixtureEntry());
  const at = (proof: string) => `classes ${proof}`;
  const expectPass = (proof: string, findings: string[]) => findings.length && err(at(proof), `the passing case failed:\n    ${findings.slice(0, 6).join("\n    ")}`);
  const expectFail = (proof: string, findings: string[], why: string) => !findings.length && err(at(proof), `the failing case passed (${why}): the check cannot catch what it is for`);

  // A kit control writes the forced state on itself (`useForcedState`); the fixtures do not ask, so the forced state is written on the root, by
  // the variants' names (`FORCED`), which the variants also match above the control. Disabled included: a control draws 1.2's forced disabled
  // look without its attribute.
  const draw = (platform: Platform, os: OS, state: State, child: ReactElement, force = true) => {
    const html = renderToString(createElement(Stage, { platform, os, scheme: "light", theme: antfabric, state, children: child }));
    return state && force ? html.replace(/^<div\b/, `<div data-af-force="${FORCED[state]}"`) : html;
  };
  const hash = (platform: Platform, os: OS, html: string) => normalise(engine.apply(html), platform, "light", { os, theme: antfabric });

  // cascade + forced
  let cascadeSame = 0;
  let cascadeAll = 0;
  let brokenDiffer = 0;
  let unforcedSame = 0;
  let forcedCases = 0;
  for (const { platform, os } of WHERE)
    for (const variant of VARIANTS)
      for (const size of SIZES)
        for (const state of STATES) {
          const props = { label: "Save draft", variant, size, iconLeading: "plus", shortcut: "Mod+S" } as const;
          const real = normalise(draw(platform, os, state, createElement(Button, props)), platform, "light", { os, theme: antfabric });
          const exact = hash(platform, os, draw(platform, os, state, createElement(ExactButton, props)));
          cascadeAll++;
          if (exact === real) cascadeSame++;
          if (variant === "primary" && hash(platform, os, draw(platform, os, state, createElement(ExactButton, { ...props, broken: true }))) !== real) brokenDiffer++;
          if (state && state !== "disabled") {
            forcedCases++;
            if (hash(platform, os, draw(platform, os, state, createElement(ExactButton, props), false)) === real) unforcedSame++;
          }
        }
  expectPass("cascade", cascadeSame === cascadeAll ? [] : [`${cascadeAll - cascadeSame} of ${cascadeAll} renders hash differently from the 1.2 Button`]);
  // Hovered and pressed, the broken fill is covered by the state's own: only the renders that show the fill can tell, and they must.
  expectFail("cascade", brokenDiffer > 0 ? ["the broken fill hashes differently"] : [], "every broken render hashed as 1.2's");
  expectFail("forced", unforcedSame === 0 ? ["an unforced state hashes differently"] : [], `${unforcedSame} of ${forcedCases} unforced renders passed for the forced state`);
  lines.push(`cascade: ${cascadeSame}/${cascadeAll} renders hash as the 1.2 Button's; a wrong fill and ${forcedCases} unforced states do not`);

  // look
  const looks = new LookRecorder();
  const drawnSlots = new Set<string>();
  for (const { platform, os } of WHERE)
    for (const variant of VARIANTS)
      for (const size of SIZES)
        for (const state of STATES) {
          const props = { label: "Save draft", variant, size, iconLeading: "plus", shortcut: "Mod+S" } as const;
          const drawnIn = { os, theme: antfabric };
          looks.add(`fixture-button/${platform}~look#1.2`, lookEntries(draw(platform, os, state, createElement(Button, props)), "part", "button", platform, drawnIn));
          const now = engine.apply(draw(platform, os, state, createElement(ClassButton, props)));
          for (const m of now.matchAll(/ data-slot="([^"]+)"/g)) drawnSlots.add(m[1]!);
          looks.add(`fixture-button/${platform}~look`, lookEntries(now, "slot", "button", platform, drawnIn));
          looks.add(`fixture-button/${platform}~look#tailwind-easing`, lookEntries(engine.apply(draw(platform, os, state, createElement(ClassButton, { ...props, easing: "tailwind" }))), "slot", "button", platform, drawnIn));
        }
  const baseline: LookFile = { looks: Object.fromEntries(WHERE.map(({ platform }) => [`fixture-button/${platform}~look`, looks.get(`fixture-button/${platform}~look#1.2`)!])) };
  const only = (suffix: string) => {
    const r = new LookRecorder();
    for (const { platform } of WHERE) {
      const l = looks.get(`fixture-button/${platform}~look${suffix}`)!;
      // Re-add as one render per count, under the plain key the baseline holds.
      for (const [part, sets] of Object.entries(l.parts)) for (const [decls, n] of Object.entries(sets)) for (let i = 0; i < n; i++) r.add(`fixture-button/${platform}~look`, [[part, decls]]);
    }
    return r;
  };
  const noNote = () => {};
  expectPass("look", collect((fail) => compareLooks(only(""), baseline, () => false, fail, noNote)));
  const easing = collect((fail) => compareLooks(only("#tailwind-easing"), baseline, () => false, fail, noNote));
  expectFail("look", easing, "Tailwind's transition easing passed for 1.2's");
  if (easing.length && !easing.join("\n").includes("transition-timing-function")) err(at("look"), `the mismatch does not name what moved:\n    ${easing[0]}`);
  expectPass("look (accepted)", collect((fail) => compareLooks(only("#tailwind-easing"), baseline, (k) => k.startsWith("fixture-button/"), fail, noNote)));
  lines.push(`look: the 2.0-style fixture's ~look equals the 1.2 Button's on ${WHERE.length} platforms; Tailwind's easing is caught (${easing.length} key(s))`);

  // scanner
  const phoneEngine = await engineFor(phoneEngineEntry());
  const webSource = readFileSync(new URL("./button.tsx", import.meta.url), "utf8");
  const phoneSource = readFileSync(new URL("./phone/button.tsx", import.meta.url), "utf8");
  const webClasses = classStrings(webSource);
  const phoneClasses = classStrings(phoneSource);
  if (webClasses.length < 50 || phoneClasses.length < 15) err(at("scanner"), `classStrings found ${webClasses.length} classes in fixtures/button.tsx and ${phoneClasses.length} in fixtures/phone/button.tsx: it misses class strings`);
  expectPass("scanner", [...classRuleErrors(webClasses, engine, { phone: false }), ...classRuleErrors(phoneClasses, phoneEngine, { phone: true })]);
  const bad = `
    const v = defineVariants({ slots: { root: "bg-brand/50 [color:color-mix(in_srgb,var(--x),transparent)] bg-red-500 text-white" } });
    export const A = () => <div className={cn("@container", ok && "@sm:flex", "group-active:bg-primary", "bg-nope", "text-strong/50", "h-[13px]")} />;`;
  const badClasses = classStrings(bad);
  const badWeb = classRuleErrors(badClasses, engine, { phone: false }).join("\n");
  const badPhone = classRuleErrors(badClasses, phoneEngine, { phone: true }).join("\n");
  const want: [string, string][] = [
    ["opacity-modifier", badWeb],
    ["colour-function", badWeb],
    ["default-palette", badWeb],
    ["container-query", badWeb],
    ['"bg-nope" does not compile', badWeb],
    ['"text-strong/50" compiles to color-mix()', badWeb],
    ["pro-variant", badPhone],
  ];
  for (const [rule, found] of want) expectFail("scanner", found.includes(rule) ? [rule] : [], `${rule} was not reported`);
  if (badWeb.includes("pro-variant")) err(at("scanner"), "group-active: is reported on the web, where it works");
  const literals = badClasses.map((c) => classLiteral(c.value)).filter(Boolean);
  if (!literals.some((l) => l!.kind === "dimensions" && l!.value === "h-[13px]")) err(at("scanner"), "h-[13px] is not counted as a dimension literal");
  lines.push(`scanner: ${webClasses.length + phoneClasses.length} fixture classes clean; ${want.length} rules caught on a source that breaks them`);

  // variants
  const doc = BUTTON_12_DOCS;
  expectPass("variants", collect((fail) => checkVariantSpec("fixture-button", buttonVariants.spec as AnySpec, doc, drawnSlots, engine, fail)));
  const broken: AnySpec = {
    ...buttonVariants.spec,
    slots: { ...buttonVariants.spec.slots, label: "block" },
    variants: { ...buttonVariants.spec.variants, variant: { ...buttonVariants.spec.variants!.variant, brand: { root: "bg-brand" }, destructive: undefined as never }, size: { ...buttonVariants.spec.variants!.size, md: { root: "h-[13px]" } } },
  };
  delete (broken.variants!.variant as Record<string, unknown>).destructive;
  const variantFails = collect((fail) => checkVariantSpec("fixture-button", broken, doc, drawnSlots, engine, fail)).join("\n");
  for (const what of ['"variant=brand" is not one of the documented options', '"variant=destructive" has no variant', 'slot "label" is in no render', '"h-[13px]" is an arbitrary value']) expectFail("variants", variantFails.includes(what) ? [what] : [], `${what} was not reported`);
  lines.push(`variants: the fixture spec matches the Button's docs and draws ${drawnSlots.size} slots; 4 kinds of drift caught`);

  // className
  const raw = (merge: "cn" | "join") => (classNames: Record<string, string>) => draw("web", "browser", undefined, createElement(ClassButton, { label: "Save draft", iconLeading: "plus", shortcut: "Mod+S", classNames, merge }));
  const slots = Object.keys(buttonVariants.spec.slots);
  expectPass("className", collect((fail) => classNameProbe("fixture-button", slots, raw("cn"), engine, fail)));
  const unmerged = collect((fail) => classNameProbe("fixture-button", slots, raw("join"), engine, fail));
  expectFail("className", unmerged, "classes joined without tailwind-merge passed");
  lines.push(`className: every slot carries the product's class over the kit's; unmerged classes caught (${unmerged.length})`);

  // the real entry: packages/core/theme.css, as the kit's components will use it
  const real = await engineFor(kitEntry());
  if (real === engine) err(at("real entry"), "the kit's entry is the fixture entry: kitEntry() should read packages/core/theme.css");
  const realFindings: string[] = [];
  let wrongNameCaught = 0;
  for (const { platform, os } of WHERE) {
    const v = tokenValues(platform, "light");
    const decl = (html: string, prop: string) => new RegExp(`(?:^|;)${prop}:([^;"]*)`).exec(/<button [^>]*style="([^"]*)"/.exec(normalise(real.apply(html), platform, "light", { os, theme: antfabric }))?.[1] ?? "")?.[1];
    const want: [State, string, string][] = [
      [undefined, "background-color", v["--af-color-background-brand-default"]!],
      ["hover", "background-color", v["--af-color-background-brand-hover"]!],
      ["pressed", "background-color", v["--af-color-background-brand-pressed"]!],
      [undefined, "height", v["--af-size-control-md"]!],
    ];
    for (const [state, prop, value] of want) {
      const got = decl(draw(platform, os, state, createElement(RealButton, { label: "Save draft", iconLeading: "plus" })), prop);
      if (got !== value) realFindings.push(`${platform} ${state ?? "rest"}: ${prop} is ${got}, not the 1.2 token's ${value} (through --primary / --control-md)`);
    }
    const focused = decl(draw(platform, os, "focus", createElement(RealButton, { label: "Save draft" })), "box-shadow") ?? "";
    if (!focused.includes(v["--af-elevation-shadow-focus"]!.split(",")[0]!.trim())) realFindings.push(`${platform} focus: box-shadow ${focused} lacks the focus ring`);
    // The 1.2 state names (`pressed`, `focus`) are not the variants' (`active`, `focus-visible`): forced by them, nothing changes.
    const byOldName = renderToString(createElement(Stage, { platform, os, scheme: "light", theme: antfabric, children: createElement(RealButton, { label: "Save draft" }) })).replace(/ data-af-force="[^"]*"/, "").replace(/^<div\b/, '<div data-af-force="pressed"');
    if (decl(byOldName, "background-color") !== v["--af-color-background-brand-pressed"]) wrongNameCaught++;
  }
  expectPass("real entry", [...realFindings, ...classRuleErrors(classStrings(readFileSync(new URL("./real-button.tsx", import.meta.url), "utf8")), real, { phone: false })]);
  expectFail("real entry", wrongNameCaught === WHERE.length ? ["the 1.2 state name forces nothing"] : [], "data-af-force=\"pressed\" forced the active variant");
  const realDocs = BUTTON_12_DOCS;
  const realSlots = new Set<string>();
  for (const m of real.apply(draw("web", "browser", undefined, createElement(RealButton, { label: "Save draft", iconLeading: "plus" }))).matchAll(/ data-slot="([^"]+)"/g)) realSlots.add(m[1]!);
  expectPass("real entry variants", collect((fail) => checkVariantSpec("real-button", realButtonVariants.spec as AnySpec, realDocs, realSlots, real, fail)));
  expectPass("real entry className", collect((fail) => classNameProbe("real-button", ["root", "icon"], (classNames) => draw("web", "browser", undefined, createElement(RealButton, { label: "Save draft", iconLeading: "plus", classNames })), real, fail)));
  lines.push(`real entry: packages/core/theme.css resolves bg-primary, h-control-md and the forced hover, active and focus-visible to the 1.2 tokens on ${WHERE.length} platforms; its spec passes the variants check and its cn() the className probe`);

  // uniwind
  const u = await uniwindRuntime();
  const rgba = (hex: string) => {
    const n = Number.parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},1.00)`;
  };
  const declsOf = (html: string, nth: number) => {
    const tags = [...normalise(roundFloats(html), "mobile", "light").matchAll(/<\w+ [^>]*style="([^"]*)"/g)];
    return Object.fromEntries((tags[nth]?.[1] ?? "").split(";").filter(Boolean).map((d) => [d.slice(0, d.indexOf(":")), d.slice(d.indexOf(":") + 1)]));
  };
  const cases = [
    { label: "Send invite" },
    { label: "Cancel", variant: "secondary" as const },
    { label: "Delete channel", variant: "danger" as const, size: "lg" as const },
    { label: "Reply", size: "sm" as const },
    { label: "Send invite", disabled: true },
    { label: "Send invite", loading: true },
  ];
  const resolveAll = async (broken: boolean) => {
    const findings: string[] = [];
    const hashes: string[] = [];
    for (const os of ["ios", "android"] as const) {
      await u.useOS(os, "fixture");
      for (const scheme of ["light", "dark"] as const) {
        const t = resolveTokens("mobile", scheme, { os });
        for (const c of cases) {
          const html = u.draw(createElement(PhoneButton, { ...c, broken }), scheme);
          hashes.push(normalise(roundFloats(html), "mobile", scheme));
          const root = declsOf(html, 0);
          const label = declsOf(html, 1);
          const where = `${os}/${scheme}/${c.label}${c.variant ? `/${c.variant}` : ""}`;
          const v = c.variant ?? "primary";
          const bg = rgba({ primary: t.color.background.brand.default, secondary: t.color.background.card, danger: t.color.background.danger.default }[v]);
          if (root["background-color"] !== bg) findings.push(`${where}: background ${root["background-color"]} ≠ ${bg}`);
          const h = { sm: t.size.control.xs, md: t.size.control.md, lg: t.size.control.xl }[c.size ?? "md"];
          if (root.height !== `${h}px`) findings.push(`${where}: height ${root.height} ≠ ${h}px`);
          if (root["border-top-left-radius"] !== (os === "ios" ? `${t.radius.pill}px` : "12px")) findings.push(`${where}: radius ${root["border-top-left-radius"]} (ios: and android: variables)`);
          const fg = rgba({ primary: t.color.text.onBrand, secondary: t.color.text.strong, danger: t.color.text.onDanger }[v]);
          if (label.color !== fg) findings.push(`${where}: label colour ${label.color} ≠ ${fg}`);
          if (label["font-weight"] !== (os === "android" ? "500" : "600")) findings.push(`${where}: label weight ${label["font-weight"]} (android:font-medium)`);
          if ((scheme === "dark") !== (label["letter-spacing"] === "0.4px")) findings.push(`${where}: dark:tracking-wide is ${label["letter-spacing"]} (0.4px, rounded from float32, in dark only)`);
          if (c.disabled && root.opacity !== "0.45") findings.push(`${where}: disabled opacity ${root.opacity}`);
          if (c.loading && root.opacity !== "0.8") findings.push(`${where}: data-[state=loading] opacity ${root.opacity}`);
        }
      }
    }
    return { findings, hashes };
  };
  const first = await resolveAll(false);
  const again = await resolveAll(false);
  expectPass("uniwind", first.findings);
  if (first.hashes.join() !== again.hashes.join()) err(at("uniwind"), "the same phone renders hashed differently on a second pass (a re-init per OS must give the same stylesheet)");
  // active: the Pressable asks the store with isPressed, which a server render cannot reach.
  await u.useOS("ios", "fixture");
  for (const scheme of ["light", "dark"] as const) {
    const pressed = u.store.getStyles("bg-primary active:bg-primary-active", {}, { isPressed: true }, { scopedTheme: scheme, rtl: null, variables: null }).styles;
    const want = resolveTokens("mobile", scheme, { os: "ios" }).color.background.brand.pressed;
    if (pressed.backgroundColor !== want) err(at("uniwind"), `active: in ${scheme} is ${String(pressed.backgroundColor)}, not ${want}`);
  }
  const wrong = await resolveAll(true);
  expectFail("uniwind", wrong.findings, "the wrong fill resolved to the brand token");

  // phone classes: the docs' run-time classes reach the kit's stylesheet, and the probe names a class that reaches the phone with no rule.
  await u.useOS("ios");
  const Box = withUniwind(View);
  const built = classesIn(registry["dropdown-menu"]?.examples?.find((e) => e.name === "Message actions"));
  const findings: string[] = [];
  if (!built.includes("w-42")) findings.push(`the "Message actions" example builds no w-42 (it has ${built.join(" ") || "no class"})`);
  if (!docsClasses().includes("w-42")) findings.push("docsClasses() misses w-42, which the DropdownMenu scene builds");
  takeUnruled();
  const ruled = u.draw(createElement(Box, { className: "w-42 mobile:font-sans hover:bg-accent android:w-9" }), "light");
  findings.push(...takeUnruled().map((c) => `${c} has no rule`));
  if (!/width:\s*168px/.test(ruled)) findings.push(`w-42 does not draw 168px wide: ${ruled.slice(0, 160)}`);
  expectPass("phone classes", findings);
  u.draw(createElement(Box, { className: "w-42 pt-97" }), "light");
  const caught = takeUnruled();
  expectFail("phone classes", caught.join() === "pt-97" ? caught : [], `a class nothing compiled was not named alone (${caught.join(" ") || "nothing"})`);
  lines.push(`phone classes: the docs' run-time class w-42 is compiled into the phone stylesheet (${docsClasses().length} docs classes inline) and draws 168px; an uncompiled class is named`);

  lines.push(`uniwind: ${first.hashes.length} phone renders (iOS and Android, light and dark) resolve to the tokens and hash the same twice; a wrong fill is caught (stylesheets compiled in ${u.compileMs().toFixed(0)} ms)`);
  return lines;
}

export type { Engine };
