/**
 * `pnpm check`'s second pass: what a first render can't show. Each component is mounted once in a
 * DOM (happy-dom) and re-rendered through every state, variant, example and flow frame in turn, as
 * the playground and a flow's replay do. React's and React Native Web's warnings on update (a
 * shorthand style fighting its longhand, a controlled input flipping to uncontrolled, a key
 * collision) fail the check. The chart libraries only draw once mounted, so this is also where a data component is mounted twice
 * and must fold to one markup (the ids they number are renamed by `foldIds`, which the render snapshot uses too).
 */

import { appendFileSync } from "node:fs";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { cloneElement, useEffect, useState, type ReactElement, type ReactNode } from "react";

GlobalRegistrator.register({ url: "http://localhost/" });
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// Animation frames never come: an endless loop (a skeleton's sweep) would otherwise keep act busy
// forever, and this pass is about what an update changes, not how it moves.
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
// Radix (select, menus) reads pointer capture on pointerdown; happy-dom has none.
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.hasPointerCapture ??= () => false;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
// ...and the person asks for less movement. A chart that draws itself in, or a KPI whose digits ease to a new value, would otherwise be caught
// at its first frame, since none ever comes; with reduced motion on, both are what they are when finished, which is what the `@mounted` hashes
// below must hold. (The animated paths are not drawn here: nothing in a DOM without frames can say whether they look right.)
const reduce = (query: string) => ({ matches: /prefers-reduced-motion:\s*reduce/.test(query), media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false });
globalThis.matchMedia = reduce as unknown as typeof globalThis.matchMedia;

const { act, createElement } = await import("react");
const { createRoot } = await import("react-dom/client");
const { PLATFORMS, antfabric, defineTheme, themes } = await import("@antfabric/ui-core");
const { components } = await import("@antfabric/ui-docs");
const { toastScene } = await import("@antfabric/ui-docs/samples");
const { DefaultsProvider, SceneNode, Stage, Thing, kitComponent } = await import("../src/preview/kit");
const { casesFor, defaultsFor, usedIds } = await import("../src/lib/library");
const { foldIds, foldUseIds } = await import("./ids");
const { canonical, normalise, roundCoords } = await import("./snapshot-hash");
// The cascade engine over the kit's entry, as check.tsx has it: mounted markup with classes the sheet knows is read back as declarations, and
// the focus check reads a class-styled control's ring from it. Every 1.2 component takes its fast path.
const { engineFor, kitEntry, fixtureEntry, ALLOWED_CLASS } = await import("./css-cascade");
/**
 * Class declarations through happy-dom's style object, as a mounted 1.2 inline style went through it (React sets each property on the element's
 * `style`): what the DOM does not support is dropped and the rest is written its way, so a mounted class-styled part hashes like the 1.2 one.
 */
function throughDomStyle(decls: string[]): string[] {
  const el = document.createElement("div");
  for (const d of decls) {
    const i = d.indexOf(":");
    const k = d.slice(0, i).trim();
    const v = d.slice(i + 1).trim();
    // React's own way: a custom property through setProperty, any other by its camelCase name (which the DOM ignores when it has no such property).
    if (k.startsWith("--")) el.style.setProperty(k, v);
    else (el.style as unknown as Record<string, string>)[k.replace(/^-(webkit|moz|ms)-/, (_, p: string) => `${p[0]!.toUpperCase()}${p.slice(1)}-`).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  }
  return el.style.cssText.split(";").map((d) => d.trim()).filter(Boolean);
}
const kitEngine = await engineFor(kitEntry());
/**
 * A class-styled phone part (one that draws `data-slot`, and what is inside it) gets every colour from Uniwind as an inline style, which happy-dom
 * spells `rgba(254, 70, 50, 1.00)`. The 1.2 parts they replaced drew a view's look from StyleSheet classes, which reached the hash from React
 * Native Web's sheet as `rgba(254,70,50,1.00)`, and a text's type inline (spelt with spaces, as now). So a view's colours are written as 1.2
 * wrote them; a text's, and every 1.2 element (no `data-slot` on it or above it), are left as they are.
 */
function uniwindColours(html: string): string {
  if (!html.includes("data-slot=")) return html;
  const box = document.createElement("div");
  box.innerHTML = html;
  for (const el of box.querySelectorAll("[data-slot][style], [data-slot] [style]")) {
    if (/\bcss-text(?:HasAncestor)?-/.test(el.getAttribute("class") ?? "")) continue;
    // A container part (a Card's surface and its header, body, footer) holds what the product put there: a 1.2 view inside keeps its own spelling.
    const host = el.closest("[data-slot]");
    if (host && host !== el && /^card(?:-(?:content|header|footer|action))?$/.test(host.getAttribute("data-slot") ?? "")) continue;
    // So does a chart's: its root and the vocabulary's frame, body, state box, key and tooltip card hold what a chart library (gifted-charts) and the
    // shared 1.2 chart pieces draw; so do the small figures' frames (a Sparkline, SparkBars and ProgressRing hold gifted-charts' own views).
    if (host && host !== el && /^(?:sparkline|spark-bars|progress-ring|chart(?:-(?:body|state|legend-content|tooltip-content))?|[a-z]+-chart(?:-(?:header|actions|headline|meta|plot|list|center|ring))?)$/.test(host.getAttribute("data-slot") ?? "")) continue;
    const style = el.getAttribute("style")!;
    const compact = style.replace(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g, "rgba($1,$2,$3,$4)");
    if (compact !== style) el.setAttribute("style", compact);
  }
  return box.innerHTML;
}
// The phone kit's Uniwind stylesheets, handed to `Stage` before anything draws the phone (scripts/uniwind/runner.ts).
await (await import("./uniwind/runner")).prepareUniwind();
// What Tab reaches, as the kit's focus trap reads it: the modal check below holds the trap to its own rule.
const { focusables } = await import("../../../packages/react/src/lib/focus");
const { createHash } = await import("node:crypto");
const { writeFileSync } = await import("node:fs");

type OSPick = { os: import("@antfabric/ui-core").OS; osVersion?: number };
const OSES: Record<import("@antfabric/ui-core").Platform, OSPick[]> = {
  web: [{ os: "browser" }],
  desktop: [{ os: "mac", osVersion: 26 }, { os: "windows" }],
  mobile: [{ os: "ios", osVersion: 26 }, { os: "android" }],
};

const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
let errors = 0;

/*
 * Focus and keyboard, read from roles: on the web and the desktop, every control a keyboard reaches
 * draws something when focused; a group with a composite role (a menu, a menubar, a toolbar, tabs, a radio group, a listbox) moves with the
 * arrow keys; and a modal dialog takes focus when it opens and keeps Tab inside. What fails today is listed in reports/generic.json
 * (`focusTodo`, `keysTodo`: `"<id>/<platform>: <what>"`); a failure not listed is an error, and a listed one that passes must come off, so
 * the lists only shrink. `AF_TODO_WRITE=1` writes the current failures into the lists instead (once, when a check is added).
 */
const { readFileSync } = await import("node:fs");
const genericFile = new URL("../../../reports/generic.json", import.meta.url);
const generic = JSON.parse(readFileSync(genericFile, "utf8")) as Record<string, unknown> & { focusTodo?: string[]; keysTodo?: string[]; controlTodo?: string[] };
const todo = { focus: new Set(generic.focusTodo ?? []), keys: new Set(generic.keysTodo ?? []), control: new Set(generic.controlTodo ?? []) };
const found = { focus: new Set<string>(), keys: new Set<string>(), control: new Set<string>() };
/** The ids this run drew, so an entry for a component it did not draw is not called stale. */
const drawn = new Set<string>();
let steps = 0;
let charts = 0;

// The mounted markup of every data component, hashed like a server render (`normalise`: variables resolved, ids folded, declarations
// canonical) under `<id>/<platform>@mounted`. The chart libraries draw their geometry in effects, so the server render of a chart is its
// frame and this is the only place its lines, bars and rings are seen. `pnpm check` reads the file this writes (AF_MOUNTED_OUT) and
// compares it with reports/renders.snapshot.json like any other key.
const mountedHashes = new Map<string, { hash: ReturnType<typeof createHash>; renders: number }>();

const logged: string[] = [];
const keep = { error: console.error, warn: console.warn };
/** React's warnings are printf-style: put the arguments back in place of each %s. */
const format = (a: unknown[]) => {
  const [first, ...rest] = a.map(String);
  return (first ?? "").replace(/%s/g, () => rest.shift() ?? "") + (rest.length ? ` ${rest.join(" ")}` : "");
};
console.error = (...a: unknown[]) => logged.push(format(a));
console.warn = (...a: unknown[]) => logged.push(format(a));

const FOCUSABLE_CONTROLS = 'button:not(:disabled), a[href], input:not(:disabled):not([type="hidden"]), textarea:not(:disabled), select:not(:disabled), [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="radio"], [role="checkbox"], [role="switch"], [tabindex="0"]';
/** What a control draws its focus on: itself, or for a native field the field around it (a checkbox's box, a text field's frame). */
const ringHost = (el: HTMLElement): HTMLElement =>
  // A row of controls that draws its ring when any control inside has focus (`has-focus-visible:`, a Chip's two buttons) draws it on the row.
  el.parentElement?.closest<HTMLElement>('[class*="has-focus-visible:"]') ??
  // A native field draws on the frame around it, unless it is the frame itself (a bare Input styled with `focus-visible:` classes).
  (/^(?:INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/(?:^|\s)focus-visible:/.test(el.className) ? (el.parentElement?.closest<HTMLElement>("[data-af-part]") ?? el.parentElement ?? el) : el);
/**
 * What the focus check compares before and after `focus()`. A 1.2 control draws its ring through state (`useInteraction`), so its ring host's
 * markup changes. A class-styled one draws it with `focus-visible:` classes, which leave the markup as it was: its ring host's declarations are
 * read through the cascade engine instead, with the focused element marked (`data-af-focused` matches `:focus-visible`, and `:focus-within` up
 * the tree).
 */
const classStyled = (el: HTMLElement, engine = kitEngine) => [el, ...Array.from(el.querySelectorAll<HTMLElement>("[class]"))].some((n) => Array.from(n.classList).some((c) => !ALLOWED_CLASS.test(c) && engine.knows(c)));
function ringOf(el: HTMLElement, focused: boolean, engine = kitEngine): string {
  const host = ringHost(el);
  if (!classStyled(host, engine)) return host.outerHTML;
  // A 1.2 control inside a host that also holds a class-styled part (an Avatar in a notification) still draws its ring through state: its markup counts too.
  const plain = host.outerHTML;
  if (focused) el.setAttribute("data-af-focused", "");
  const html = host.outerHTML;
  el.removeAttribute("data-af-focused");
  const first = /^<[a-zA-Z][\w-]*\s[^<>]*>|^<[a-zA-Z][\w-]*>/.exec(engine.apply(html, { focusMark: true, reducedMotion: true }))?.[0] ?? "";
  return `${plain}\u0000${/ style="([^"]*)"/.exec(first)?.[1] ?? ""}`;
}
const controlKey = (el: HTMLElement) => [el.tagName, el.getAttribute("role") ?? "", el.getAttribute("aria-label") ?? "", (el.textContent ?? "").trim().slice(0, 40), el.getAttribute("data-af-part") ?? ""].join("|");
/** Each control a keyboard reaches, by a readable key (one entry per distinct key: a list of like rows is named once). */
function controlsOf(host: HTMLElement): Map<string, HTMLElement> {
  const out = new Map<string, HTMLElement>();
  for (const el of host.querySelectorAll<HTMLElement>(FOCUSABLE_CONTROLS)) {
    // Not reached by Tab: hidden, taken out of the order (a roving group's other items), or not focusable at all (a readout with a role).
    if (el.closest('[aria-hidden="true"], [hidden], [inert]') || el.getAttribute("tabindex") === "-1" || el.tabIndex < 0) continue;
    const k = controlKey(el);
    if (!out.has(k)) out.set(k, el);
  }
  return out;
}
/** A control's short name for a todo line: its label or text, else its tag and part. */
const nameOf = (key: string) => {
  const [tag, role, label, txt, part] = key.split("|");
  return `${role || tag!.toLowerCase()} "${label || txt || part || "?"}"`;
};

const COMPOSITES: { role: string; items: string; keys: string[] }[] = [
  { role: "menu", items: '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]', keys: ["ArrowDown"] },
  { role: "menubar", items: '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]', keys: ["ArrowRight"] },
  { role: "toolbar", items: "button:not(:disabled)", keys: ["ArrowRight", "ArrowDown"] },
  { role: "tablist", items: '[role="tab"]', keys: ["ArrowRight", "ArrowDown"] },
  { role: "radiogroup", items: '[role="radio"], input[type="radio"]', keys: ["ArrowDown", "ArrowRight"] },
  { role: "listbox", items: '[role="option"]', keys: ["ArrowDown"] },
];

/** Arrow keys in each composite group: focus (or `aria-activedescendant`) moves from the first item to another. Returns what did not move. */
async function arrowsIn(host: HTMLElement): Promise<string[]> {
  const stuck: string[] = [];
  // A modal takes focus when it opens and keeps Tab inside it: read first, before the groups below move focus around.
  for (const modal of host.querySelectorAll<HTMLElement>('[aria-modal="true"]')) {
    const role = modal.getAttribute("role") ?? "dialog";
    if (!modal.contains(document.activeElement)) stuck.push(`${role}: focus is not inside when it opens`);
    const all = focusables(modal);
    if (all.length >= 2) {
      const last = all[all.length - 1]!;
      await act(async () => last.focus());
      await act(async () => {
        last.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
      });
      if (document.activeElement === last) stuck.push(`${role}: Tab from the last control does not go back to the first`);
    }
  }
  for (const c of COMPOSITES) {
    for (const group of host.querySelectorAll<HTMLElement>(`[role="${c.role}"]`)) {
      if (group.closest('[aria-hidden="true"], [hidden]')) continue;
      const items = Array.from(group.querySelectorAll<HTMLElement>(c.items)).filter((el) => el.closest(`[role="${c.role}"]`) === group && !(c.role === "menubar" && el.closest(`[role="menu"]`)) && el.getAttribute("aria-disabled") !== "true" && !(el as HTMLButtonElement).disabled);
      if (items.length < 2) continue;
      const vertical = group.getAttribute("aria-orientation") === "vertical";
      const key = c.role === "toolbar" || c.role === "tablist" || c.role === "radiogroup" ? (vertical ? "ArrowDown" : c.keys[0]!) : c.keys[0]!;
      // A listbox driven from a field (a select's search, a palette's input) keeps focus there and moves `aria-activedescendant` or the highlight.
      const controller = c.role === "listbox" && group.id ? host.querySelector<HTMLElement>(`[aria-controls="${group.id}"], [aria-owns="${group.id}"]`) : null;
      const start = controller ?? items.find((el) => el.getAttribute("tabindex") === "0" || el.getAttribute("aria-checked") === "true" || el.getAttribute("aria-selected") === "true") ?? items[0]!;
      const markup = group.innerHTML;
      const active = () => [document.activeElement, group.getAttribute("aria-activedescendant") ?? document.activeElement?.getAttribute("aria-activedescendant") ?? ""];
      await act(async () => start.focus());
      const [before, beforeDesc] = active();
      await act(async () => {
        (document.activeElement ?? start).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
        // Radix Select moves focus to the next row in a timeout (so the row does not also take the key): wait one task for it.
        await new Promise((done) => setTimeout(done, 0));
      });
      const [after, afterDesc] = active();
      const moved = (after !== before && items.some((el) => el === after || el.contains(after as Node))) || beforeDesc !== afterDesc || (!!controller && group.innerHTML !== markup);
      if (!moved) stuck.push(`${c.role}${group.getAttribute("aria-label") ? ` "${group.getAttribute("aria-label")}"` : ""}: ${key} does not move`);
      await act(async () => (document.activeElement as HTMLElement | null)?.blur?.());
    }
  }
  // A slider's thumb: an arrow key moves its value (the other way at the end of the track).
  for (const thumb of host.querySelectorAll<HTMLElement>('[role="slider"]')) {
    if (thumb.closest('[aria-hidden="true"], [hidden]') || thumb.hasAttribute("data-disabled") || thumb.getAttribute("aria-disabled") === "true") continue;
    const was = thumb.getAttribute("aria-valuenow");
    const key = was === thumb.getAttribute("aria-valuemax") ? "ArrowLeft" : "ArrowRight";
    await act(async () => thumb.focus());
    await act(async () => {
      thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    });
    if (thumb.getAttribute("aria-valuenow") === was) stuck.push(`slider${thumb.getAttribute("aria-label") ? ` "${thumb.getAttribute("aria-label")}"` : ""}: ${key} does not move`);
    await act(async () => thumb.blur());
  }
  return stuck;
}

// `antfabric` first (the keys parity holds), then `neutral` (what the kits draw with no theme): a token that only one
// of them has can warn on update, and a chart's mounted markup is per theme.
for (const theme of [antfabric, themes.neutral]) {
const suffix = theme === antfabric ? "" : `#${theme.name}`;
const named = theme === antfabric ? "" : ` (${theme.name})`;
for (const doc of components) {
  if (only.length && !only.includes(doc.id)) continue;
  for (const platform of PLATFORMS) {
    if (doc.platforms[platform].status === "not-applicable" || !kitComponent(doc.id, platform)) continue;
    const defaults = defaultsFor(usedIds(doc), platform);
    const cases = casesFor(doc, platform);
    for (const os of OSES[platform]) {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const root = createRoot(host);
      const seen = new Set<string>();
      const step = async (at: string, body: ReturnType<typeof createElement>, state?: import("@antfabric/ui-core").InteractionState) => {
        logged.length = 0;
        steps++;
        try {
          await act(async () => root.render(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...os, scheme: "light", theme, state, children: body }))));
        } catch (e) {
          logged.push((e as Error).message);
        }
        for (const l of logged) {
          const line = l.split("\n")[0]!.slice(0, 220);
          if (seen.has(line)) continue;
          seen.add(line);
          errors++;
          keep.error(`  ✗ ${doc.id} ${platform}/${os.os}${named} → ${at}: ${line}`);
        }
        if (doc.category === "data") mount(platform, host.innerHTML);
      };
      const mount = (p: import("@antfabric/ui-core").Platform, html: string) => {
        const key = `${doc.id}/${p}@mounted${suffix}`;
        const entry = mountedHashes.get(key) ?? { hash: createHash("sha256"), renders: 0 };
        mountedHashes.set(key, entry);
        if (p === "mobile") html = uniwindColours(html);
        const hashedNow = normalise(roundCoords(foldUseIds(kitEngine.apply(html, { reducedMotion: true, theme, spell12: true, roundTrip: throughDomStyle }))), p, "light", { os: os.os, theme });
        if (process.env.AF_DUMP && key === process.env.AF_DUMP) appendFileSync(process.env.AF_DUMP_FILE!, `${hashedNow}\n`);
        entry.hash.update(`${hashedNow}\n\u0000\n`);
        entry.renders++;
      };
      const thing = (props?: Record<string, unknown>) => createElement(Thing, { id: doc.id, platform, props });
      await step("rest", thing());
      // A chart library draws only once mounted (its first server render is the empty frame), so this is where its ids are seen: the same
      // chart mounted a second time in this run, after the first, must fold to the same markup (`foldIds`: the counters are not in the hash; `foldUseIds`: nor are the ids React's `useId` gives a Radix part, as in the mounted hash).
      if (doc.category === "data") {
        const first = foldUseIds(foldIds(host.innerHTML));
        const again = document.createElement("div");
        document.body.appendChild(again);
        const second = createRoot(again);
        await act(async () => second.render(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...os, scheme: "light", theme, children: thing() }))));
        charts++;
        if (foldUseIds(foldIds(again.innerHTML)) !== first) {
          errors++;
          keep.error(`  ✗ ${doc.id} ${platform}/${os.os}${named} → mounted twice: the second mount's markup differs from the first's after folding generated ids`);
        }
        await act(async () => second.unmount());
        again.remove();
      }
      // Keyboard and focus, on the web and the desktop: arrows in the composite groups, a modal's focus, and a ring on every control.
      // In a root of their own, so the keys pressed (a tab chosen, a radio checked) do not carry into the steps and hashes below.
      if (platform !== "mobile") {
        drawn.add(doc.id);
        const where = `${doc.id}/${platform}`;
        const probeHost = document.createElement("div");
        document.body.appendChild(probeHost);
        const probe = createRoot(probeHost);
        const draw = (state?: import("@antfabric/ui-core").InteractionState, autoFocus?: boolean) => createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...os, scheme: "light", theme, state, autoFocus, children: thing() }));
        const quiet = logged.length;
        try {
          // Opened from the keyboard: a menu or a dialog that moves focus only for a keyboard user (or after any input) sees a key first.
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
          await act(async () => probe.render(draw()));
          for (const what of await arrowsIn(probeHost)) found.keys.add(`${where}: ${what}`);
          await act(async () => probe.unmount());
          // Each control focused for real (happy-dom matches `:focus-visible` after `focus()`, as a browser does after Tab): its ring host must change.
          // Drawn with `autoFocus={false}`: an overlay that took focus on mount would be read focused at rest (happy-dom does not hand React the
          // blur), and whether focus is drawn is this check's question, not where it starts (the modal check above holds that).
          const fresh = createRoot(probeHost);
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
          await act(async () => fresh.render(draw(undefined, false)));
          for (const [k, el] of controlsOf(probeHost)) {
            if (!el.isConnected) continue;
            // A control that took focus when it mounted (a menu's first row) is read at rest first.
            if (document.activeElement === el || el.contains(document.activeElement)) await act(async () => (document.activeElement as HTMLElement).blur());
            const before = ringOf(el, false);
            await act(async () => el.focus());
            // An element focus() cannot reach (a readout given a menu role with no tabIndex) is not a control the keyboard reaches.
            if (document.activeElement !== el) continue;
            const after = el.isConnected ? ringOf(el, true) : "";
            await act(async () => el.blur());
            if (before === after) found.focus.add(`${where}: ${nameOf(k)} draws nothing when focused`);
          }
          await act(async () => fresh.unmount());
        } catch (e) {
          logged.push(`focus probe: ${(e as Error).message}`);
        }
        probeHost.remove();
        // What the probe's own renders warned is the update pass's business below, not this check's.
        logged.length = quiet;
      }
      // Every control, hovered, pressed, released, left and focused for real, as a pointer and a keyboard would.
      const controls = Array.from(host.querySelectorAll<HTMLElement>("button, [role='button'], [data-af-press], input, textarea"));
      for (const el of controls) {
        logged.length = 0;
        steps++;
        const fire = (type: string) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, pointerId: 1, pointerType: "mouse" }));
        await act(async () => {
          fire("pointerover");
          fire("pointerenter");
        });
        await act(async () => fire("pointerdown"));
        await act(async () => fire("pointerup"));
        await act(async () => {
          fire("pointerout");
          fire("pointerleave");
        });
        await act(async () => el.focus());
        await act(async () => el.blur());
        for (const l of logged) {
          const line = l.split("\n")[0]!.slice(0, 220);
          if (seen.has(line)) continue;
          seen.add(line);
          errors++;
          keep.error(`  ✗ ${doc.id} ${platform}/${os.os}${named} → pointer on <${el.tagName.toLowerCase()} ${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30) ?? ""}>: ${line}`);
        }
      }
      for (const s of cases.states) await step(`state ${s}`, thing(), s);
      await step("rest again", thing());
      for (const m of cases.matrix) for (const c of m.cases) await step(`${m.prop}=${c.name}`, thing(c.props));
      for (const e of cases.examples) await step(`example "${e.name}"`, thing(e.props), e.state);
      // A chart's empty and one-point cases are where a mounted chart goes wrong; the server render of a chart is only its frame.
      if (doc.category === "data") for (const e of cases.edge) if (e.example && (!e.example.platforms || e.example.platforms.includes(platform))) await step(`edge "${e.title}"`, thing(e.example.props), e.example.state);
      for (const flow of doc.flows ?? []) {
        if (!flow.platforms.includes(platform)) continue;
        for (const [n, fr] of (flow.replay ?? []).entries()) {
          if (fr.platforms && !fr.platforms.includes(platform)) continue;
          await step(`flow "${flow.id}" frame ${n}`, fr.scene ? createElement(SceneNode, { scene: fr.scene, platform }) : thing(fr.props));
        }
      }
      await act(async () => root.unmount());
      host.remove();
    }
  }
}
}

/*
 * Handler only keeps its own state (reports/api/conventions.md, rule 1): for each prop the docs declare `changes: "<p>"`, the component is
 * mounted with `<p>` left out and only `on<P>Change`, and its controls are pressed one at a time (a text field typed into, a select changed),
 * each sequence from a fresh mount and breadth first (every control at rest, then every control after a press that drew something new, as a
 * trigger that opens a list), until a press fires the event. The same presses are then replayed on a mount with neither (which keeps its own
 * state: the reference), and the two must draw the same state: roles, names, aria-checked/selected/pressed/expanded/current, field values
 * and the markup. Why not compare with a mount given `<p>: next`: the presses before the one that fired (opening the list) would be missing
 * from it. A press that fires the event without moving the reference (choosing what is already chosen) does not count, and the search goes
 * on; a prop no press changes (an overlay the app opens, a stage the app sets) is skipped. One OS per platform, the desktop only for what the
 * web does not draw (one kit file), `antfabric` only. Failures are `controlTodo` in reports/generic.json, held as focusTodo is.
 */
const PRESSABLE = 'button:not(:disabled), [role="button"], [role="tab"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="switch"], [role="checkbox"], [role="radio"], [role="link"], a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [data-af-press], [tabindex="0"]';
const SIGNED = 'button, a, input, textarea, select, [role], [aria-checked], [aria-selected], [aria-pressed], [aria-expanded], [aria-current]';
const STATE_ATTRS = ["role", "aria-label", "aria-checked", "aria-selected", "aria-pressed", "aria-expanded", "aria-current"];
const pressablesOf = (host: HTMLElement) => Array.from(host.querySelectorAll<HTMLElement>(PRESSABLE)).filter((el) => el.getAttribute("aria-disabled") !== "true");
/**
 * What the person can see and a screen reader can read: each control's role, name, aria-checked/selected/pressed/expanded/current and field
 * value, then the whole markup with generated ids folded (the phone's kit says a switch is on by its look, which only the markup carries).
 */
function stateOf(host: HTMLElement): string {
  const rows = Array.from(host.querySelectorAll<HTMLElement>(SIGNED)).map((el) => {
    const field = el as HTMLInputElement;
    const value = /^(?:INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ? `=${field.value}${field.type === "checkbox" || field.type === "radio" ? (field.checked ? "+" : "-") : ""}` : "";
    return `${el.tagName}${STATE_ATTRS.map((a) => `|${el.getAttribute(a) ?? ""}`).join("")}${value}|${(el.textContent ?? "").trim().slice(0, 60)}`;
  });
  return `${rows.join("\n")}\n${foldIds(foldUseIds(host.innerHTML))}`;
}
/** A value a field does not hold yet, of a kind its type accepts. */
const typedFor = (el: HTMLInputElement | HTMLTextAreaElement) => {
  const kind = el instanceof HTMLInputElement ? el.type : "text";
  const pick = kind === "date" ? "2026-12-01" : kind === "time" ? "09:30" : kind === "number" || kind === "range" ? "3" : "Fabric";
  return el.value === pick ? `${pick}2` : pick;
};
/** Press, type into or change one control, as a person would (React's `onChange` reads the value through the native setter and `input`). */
async function activate(el: HTMLElement) {
  await act(async () => {
    if (el instanceof HTMLSelectElement) {
      const other = Array.from(el.options).find((o) => o.value !== el.value);
      if (!other) return;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(el, other.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if ((el instanceof HTMLInputElement && !/^(?:checkbox|radio|button|submit|reset|file)$/.test(el.type)) || el instanceof HTMLTextAreaElement) {
      const proto = el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, typedFor(el));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    } else el.click();
  });
}
// A link pressed in the probe must not navigate the document away.
document.addEventListener("click", (e) => {
  if ((e.target as Element | null)?.closest?.("a[href]")) e.preventDefault();
}, true);

let controlProbed = 0;
let controlMoved = 0;
let controlMounts = 0;
const PROBE_OS: Record<import("@antfabric/ui-core").Platform, OSPick> = { web: { os: "browser" }, desktop: { os: "mac", osVersion: 26 }, mobile: { os: "ios", osVersion: 26 } };
/** Presses before the one that is tried (a trigger that opens a list, then a row of it), and mounts per prop. */
const MAX_PREFIX = 2;
const MAX_MOUNTS = 60;
for (const doc of components) {
  if (only.length && !only.includes(doc.id)) continue;
  for (const platform of PLATFORMS) {
    if (doc.platforms[platform].status === "not-applicable" || !kitComponent(doc.id, platform)) continue;
    const applies = (d?: { platforms?: import("@antfabric/ui-core").Platform[] }) => !d?.platforms || d.platforms.includes(platform);
    const defaults = defaultsFor(usedIds(doc), platform);
    /**
     * Mounts the component on its own and presses `presses` in turn (each an index into its pressable controls, read again after every press).
     * Returns the state at rest and after each press, how many controls the last state has, and whether the last press called `calls`' spy.
     */
    const run = async (props: Record<string, unknown>, presses: number[], calls?: unknown[]) => {
      controlMounts++;
      const host = document.createElement("div");
      document.body.appendChild(host);
      const root = createRoot(host);
      const states: string[] = [];
      let lastFired = false;
      let count = 0;
      try {
        await act(async () => root.render(createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...PROBE_OS[platform], scheme: "light", theme: antfabric, children: createElement(Thing, { id: doc.id, platform, props }) }))));
        states.push(stateOf(host));
        for (const i of presses) {
          const el = pressablesOf(host)[i];
          if (!el) break;
          const before = calls?.length ?? 0;
          await activate(el);
          lastFired = (calls?.length ?? 0) > before;
          states.push(stateOf(host));
        }
        count = pressablesOf(host).length;
      } finally {
        await act(async () => root.unmount());
        host.remove();
      }
      return { states, count, lastFired, complete: states.length === presses.length + 1 };
    };
    for (const [event, d] of Object.entries(doc.props)) {
      const prop = d.changes;
      if (!prop || !applies(d) || !applies(doc.props[prop])) continue;
      // The desktop draws the web's kit file: probed there only for what the web does not draw.
      const onWeb = (x?: { platforms?: import("@antfabric/ui-core").Platform[] }) => !x?.platforms || x.platforms.includes("web");
      if (platform === "desktop" && doc.platforms.web.status !== "not-applicable" && kitComponent(doc.id, "web") && onWeb(d) && onWeb(doc.props[prop])) continue;
      drawn.add(doc.id);
      controlProbed++;
      const quiet = logged.length;
      const calls: unknown[] = [];
      const handled = { [prop]: undefined, [event]: (next: unknown) => void calls.push(next) };
      const reference = { [prop]: undefined };
      try {
        // Breadth first over press sequences, each from a fresh mount: every control at rest, then every control after each press that drew
        // something new (a trigger that opened a list), and so on. The first press that fires the event and moves the reference decides.
        const frontier: number[][] = [[]];
        const seen = new Set<string>();
        let mounts = 0;
        let done = false;
        for (let f = 0; f < frontier.length && !done && mounts < MAX_MOUNTS; f++) {
          const prefix = frontier[f]!;
          const base = await run(handled, prefix, calls);
          mounts++;
          if (!base.complete) continue;
          seen.add(base.states.at(-1)!);
          for (let i = 0; i < base.count && !done && mounts < MAX_MOUNTS; i++) {
            const presses = [...prefix, i];
            const n = presses.length;
            const h = await run(handled, presses, calls);
            mounts++;
            if (!h.complete) continue;
            if (h.lastFired) {
              const r = await run(reference, presses);
              mounts++;
              // Fired without moving the reference (it chose what was already chosen): keep looking.
              if (r.complete && r.states[n] !== r.states[n - 1]) {
                done = true;
                controlMoved++;
                if (h.states[n] !== r.states[n]) found.control.add(`${doc.id}/${platform}: ${prop} does not move with only ${event}`);
                continue;
              }
            }
            if (prefix.length < MAX_PREFIX && !seen.has(h.states[n]!)) {
              seen.add(h.states[n]!);
              frontier.push(presses);
            }
          }
        }
      } catch (e) {
        logged.push(`control probe: ${(e as Error).message}`);
      }
      logged.length = quiet;
    }
  }
}

/*
 * The app drives the state: a component never shows the result of a request before the app confirms it. Each case mounts a component with
 * its events as spies and walks a script of steps; every step is checked against a fresh mount of the props the app has passed by then.
 *   press      the control (its exact name or text, else the first whose name starts with or holds it, or an index into the pressables).
 *              `expect: "pending"`: something is busy (aria-busy, or a control went disabled) and, given `result`, the drawing is not the
 *              result's. `expect: "unchanged"`: the drawing is a fresh mount's of the same props (pure UI state aside, nothing moved).
 *              `calls`: that event fired.
 *   answer     the app passes these props: the drawing must be a fresh mount's of them (pending gone, nothing kept from before).
 *   settle     the spies' promises settle with the props unchanged (`promise: true` makes every spy return one): back to a fresh mount's.
 * One OS per platform, `antfabric` only. Failures are `pendingTodo` in reports/generic.json, held as focusTodo is.
 */
type PendingStep =
  | { press: string | number; expect?: "pending" | "unchanged"; result?: Record<string, unknown>; calls?: string }
  | { answer: Record<string, unknown> }
  | { settle: true };
interface PendingCase {
  id: string;
  platforms: import("@antfabric/ui-core").Platform[];
  props: Record<string, unknown>;
  events: string[];
  /** Every spy returns a promise, settled by a `settle` step: resolved, or refused with `"reject"`. */
  promise?: boolean | "reject";
  /** What every spy returns when it returns no promise (`false`: a handler that refuses). */
  returns?: unknown;
  /**
   * A composition of parts to draw in place of the component (`Thing`): a 2.0 component whose press handler sits on a part (AlertDialogAction's
   * `onClick`), which the docs' scenes cannot hold. Given the props the app passes and the spies (none for the reference mounts).
   */
  render?: (props: Record<string, unknown>, spies: Record<string, (...args: unknown[]) => unknown>) => ReturnType<typeof createElement>;
  steps: PendingStep[];
}

/** The AlertDialog the pending cases press: Delete task as its action (`onClick`), Cancel, and the root's `onOpenChange`. */
const AlertKit = await import("@antfabric/ui-react");
const confirmDelete = (props: Record<string, unknown>, spies: Record<string, (...args: unknown[]) => unknown>) =>
  createElement(AlertKit.AlertDialog, { ...props, onOpenChange: spies.onOpenChange },
    createElement(AlertKit.AlertDialogContent, null,
      createElement(AlertKit.AlertDialogHeader, null, createElement(AlertKit.AlertDialogTitle, null, "Delete this task?")),
      createElement(AlertKit.AlertDialogBody, null, createElement(AlertKit.AlertDialogDescription, null, "It goes with its subtasks and comments.")),
      createElement(AlertKit.AlertDialogFooter, null,
        createElement(AlertKit.AlertDialogCancel, null, "Cancel"),
        createElement(AlertKit.AlertDialogAction, { variant: "destructive", onClick: spies.onClick as (() => void | boolean | Promise<unknown>) | undefined }, "Delete task"))));
const NativeAlertKit = await import("@antfabric/ui-react-native");
const confirmDeleteNative = (props: Record<string, unknown>, spies: Record<string, (...args: unknown[]) => unknown>) =>
  createElement(NativeAlertKit.AlertDialog, { ...props, onOpenChange: spies.onOpenChange as ((open: boolean) => void) | undefined },
    createElement(NativeAlertKit.AlertDialogContent, null,
      createElement(NativeAlertKit.AlertDialogHeader, null, createElement(NativeAlertKit.AlertDialogTitle, null, "Delete this task?")),
      createElement(NativeAlertKit.AlertDialogBody, null, createElement(NativeAlertKit.AlertDialogDescription, null, "It goes with its subtasks and comments.")),
      createElement(NativeAlertKit.AlertDialogFooter, null,
        createElement(NativeAlertKit.AlertDialogCancel, null, "Cancel"),
        createElement(NativeAlertKit.AlertDialogAction, { variant: "destructive", onPress: spies.onPress as (() => void | boolean | Promise<unknown>) | undefined }, "Delete task"))));
const PENDING_CASES: PendingCase[] = [
  // alert-dialog: the action spins until its promise settles and Cancel stays live; a done request asks to close (the app's `open` decides), a
  // refused one or `false` leaves it ready to retry, never latched.
  { id: "alert-dialog", platforms: ["web"], props: { open: true }, events: ["onClick", "onOpenChange"], promise: true, render: confirmDelete, steps: [{ press: "Delete task", expect: "pending", calls: "onClick" }, { press: "Cancel", calls: "onOpenChange" }, { settle: true }] },
  { id: "alert-dialog", platforms: ["web"], props: { open: true }, events: ["onClick", "onOpenChange"], promise: "reject", render: confirmDelete, steps: [{ press: "Delete task", expect: "pending" }, { settle: true }, { press: "Delete task", expect: "pending" }, { settle: true }] },
  { id: "alert-dialog", platforms: ["web"], props: { open: true }, events: ["onClick", "onOpenChange"], returns: false, render: confirmDelete, steps: [{ press: "Delete task", expect: "unchanged", calls: "onClick" }] },
  // ...and the phone's sheet, whose action reports `onPress`.
  { id: "alert-dialog", platforms: ["mobile"], props: { open: true }, events: ["onPress", "onOpenChange"], promise: true, render: confirmDeleteNative, steps: [{ press: "Delete task", expect: "pending", calls: "onPress" }, { press: "Cancel", calls: "onOpenChange" }, { settle: true }] },
  { id: "alert-dialog", platforms: ["mobile"], props: { open: true }, events: ["onPress", "onOpenChange"], promise: "reject", render: confirmDeleteNative, steps: [{ press: "Delete task", expect: "pending" }, { settle: true }] },
  { id: "alert-dialog", platforms: ["mobile"], props: { open: true }, events: ["onPress", "onOpenChange"], returns: false, render: confirmDeleteNative, steps: [{ press: "Delete task", expect: "unchanged", calls: "onPress" }] },
  // session-state: never waiting, or unlocked, before the app says so.
  { id: "session-state", platforms: ["web", "mobile"], props: { state: "expired" }, events: ["onSignIn"], steps: [{ press: 0, expect: "pending", result: { state: "waiting" } }, { answer: { state: "waiting" } }] },
  { id: "session-state", platforms: ["web", "mobile"], props: { state: "expired" }, events: ["onSignIn"], promise: true, steps: [{ press: 0, expect: "pending", result: { state: "waiting" } }, { settle: true }] },
  { id: "session-state", platforms: ["mobile"], props: { state: "locked" }, events: ["onUnlock"], promise: true, steps: [{ press: 0, expect: "pending", result: { state: "locked", unlocked: true } }, { settle: true }] },
  // update-banner: Retry and Check again spin; the stage is the updater's.
  { id: "update-banner", platforms: ["desktop"], props: { stage: "failed" }, events: ["onStageChange", "onApply"], steps: [{ press: 0, expect: "pending", result: { stage: "downloading" } }, { answer: { stage: "downloading" } }] },
  { id: "update-banner", platforms: ["desktop"], props: { stage: "failed" }, events: ["onApply"], promise: true, steps: [{ press: 0, expect: "pending", result: { stage: "downloading" } }, { settle: true }] },
  { id: "update-banner", platforms: ["mobile"], props: { stage: "latest" }, events: ["onCheck"], promise: true, steps: [{ press: 0, expect: "pending", result: { stage: "checking" } }, { settle: true }] },
  // permission-prompt: on only when the OS says so.
  { id: "permission-prompt", platforms: ["web", "mobile"], props: { permission: "default" }, events: ["onAllow"], steps: [{ press: 0, expect: "pending", result: { permission: "granted" } }, { answer: { permission: "denied" } }] },
  { id: "permission-prompt", platforms: ["web", "mobile"], props: { permission: "default" }, events: ["onAllow"], promise: true, steps: [{ press: 0, expect: "pending", result: { permission: "granted" } }, { settle: true }] },
  // notification-item: approved only when the server says so.
  { id: "notification-item", platforms: ["web", "mobile"], props: { approval: "pending" }, events: ["onApprove", "onDecline"], steps: [{ press: "Approve", expect: "pending", result: { approval: "approved" } }, { answer: { approval: "approved" } }] },
  { id: "notification-item", platforms: ["web", "mobile"], props: { approval: "pending" }, events: ["onApprove", "onDecline"], promise: true, steps: [{ press: "Decline", expect: "pending", result: { approval: "declined" } }, { settle: true }] },
  // message and attachment-card: a retry that fails again keeps Retry and Delete. A card draws Retry only with a handler, so its reference mount is
  // one too (`onRetry: true`, drawn as a handler that does nothing; the probe's own spy replaces it).
  { id: "message", platforms: ["web", "mobile"], props: { status: "failed" }, events: ["onStatusChange", "onRetry"], steps: [{ press: "Retry", expect: "pending", result: { status: "sending" } }, { answer: { status: "sending" } }] },
  { id: "message", platforms: ["web", "mobile"], props: { status: "failed" }, events: ["onRetry"], promise: true, steps: [{ press: "Retry", expect: "pending", result: { status: "sending" } }, { settle: true }] },
  { id: "attachment-card", platforms: ["web", "mobile"], props: { status: "failed", onRetry: true }, events: ["onRetry"], promise: true, steps: [{ press: "Retry", expect: "pending", result: { status: "uploading" } }, { settle: true }] },
  // attachment-card's voice note: Play reports itself, so the app can start the audio.
  { id: "attachment-card", platforms: ["web", "mobile"], props: { kind: "voice" }, events: ["onPlayingChange"], steps: [{ press: 0, calls: "onPlayingChange" }] },
  // reaction-pill, controlled: busy until the app answers; a rejected reaction stays as it was.
  { id: "reaction-pill", platforms: ["web", "mobile"], props: { mine: false, count: 2 }, events: ["onMineChange"], steps: [{ press: 0, expect: "pending", result: { mine: true, count: 3 } }, { answer: { mine: true, count: 3 } }] },
  { id: "reaction-pill", platforms: ["web", "mobile"], props: { mine: false, count: 2 }, events: ["onMineChange"], promise: true, steps: [{ press: 0, expect: "pending", result: { mine: true, count: 3 } }, { settle: true }] },
  // switch, controlled: busy until the app answers with `checked`, and a rejected save leaves it where it was.
  { id: "switch", platforms: ["web", "mobile"], props: { checked: false }, events: ["onCheckedChange"], steps: [{ press: 0, expect: "pending", result: { checked: true } }, { answer: { checked: true } }] },
  { id: "switch", platforms: ["web", "mobile"], props: { checked: false }, events: ["onCheckedChange"], promise: true, steps: [{ press: 0, expect: "pending", result: { checked: true } }, { settle: true }] },
  // ...and in a message, whose pills are the server's reactions: a rejected reaction stays as it was.
  { id: "message", platforms: ["web", "mobile"], props: {}, events: ["onReact"], promise: true, steps: [{ press: "🎉", expect: "pending" }, { settle: true }] },
  // in-app-banner: one dismissal puts away one notification, not the next.
  { id: "in-app-banner", platforms: ["web"], props: {}, events: ["onDismiss"], steps: [{ press: "Dismiss", calls: "onDismiss" }, { answer: { title: "Marcus Chen", body: "Can you look at the release notes before 3?" } }] },
  { id: "in-app-banner", platforms: ["mobile"], props: {}, events: ["onDismiss"], steps: [{ press: 1, calls: "onDismiss" }, { answer: { title: "Marcus Chen", body: "Can you look at the release notes before 3?" } }] },
  // sidebar: a row never keeps its own current; the section's `selected` decides, back to the items' own when it is "".
  { id: "sidebar-section", platforms: ["web", "mobile"], props: { selected: "" }, events: ["onSelectedChange"], steps: [{ press: "*1", calls: "onSelectedChange" }, { answer: { selected: "*1" } }, { press: "*2", calls: "onSelectedChange" }, { answer: { selected: "*2" } }, { answer: { selected: "" } }] },
  { id: "sidebar-item", platforms: ["web"], props: { active: false }, events: ["onClick"], steps: [{ press: 0, expect: "unchanged", calls: "onClick" }] },
  { id: "sidebar-item", platforms: ["mobile"], props: { active: false }, events: ["onPress"], steps: [{ press: 0, expect: "unchanged", calls: "onPress" }] },
  // question-panel: Sending… comes back to Submit when the send settles with nothing changed.
  { id: "question-panel", platforms: ["web", "mobile"], props: { value: "deny", loading: false }, events: ["onSubmit"], steps: [{ press: "Submit", expect: "pending" }, { answer: { loading: true } }, { answer: { loading: false } }] },
  { id: "question-panel", platforms: ["web", "mobile"], props: { value: "deny", loading: false }, events: ["onSubmit"], promise: true, steps: [{ press: "Submit", expect: "pending" }, { settle: true }] },
  // thread-summary (M24): opening is not following.
  { id: "thread-summary", platforms: ["web"], props: { following: false }, events: ["onClick"], steps: [{ press: 0, expect: "unchanged", calls: "onClick" }] },
  { id: "thread-summary", platforms: ["mobile"], props: { following: false }, events: ["onPress"], steps: [{ press: 0, expect: "unchanged", calls: "onPress" }] },
  // toast (M27): the action reports the dismissal too, so the app unmounts it.
  { id: "toast", platforms: ["web"], props: { children: toastScene({ message: "Moved to Done", actionLabel: "Undo" }) }, events: ["onDismiss"], steps: [{ press: "Undo", calls: "onDismiss" }] },
  { id: "toast", platforms: ["mobile"], props: { children: toastScene({ message: "Moved to Done", actionLabel: "Undo" }) }, events: ["onDismiss"], steps: [{ press: "Undo", calls: "onDismiss" }] },
];
{
  const generic2 = generic as { pendingTodo?: string[] };
  const pendingTodo = new Set(generic2.pendingTodo ?? []);
  const pendingFound = new Set<string>();
  let pendingSteps = 0;
  const nameOfEl = (el: HTMLElement) => el.getAttribute("aria-label") ?? (el.textContent ?? "").trim();
  const find = (host: HTMLElement, target: string | number) => {
    const all = pressablesOf(host);
    if (typeof target === "number") return all[target];
    return (
      all.find((el) => nameOfEl(el) === target || (el.textContent ?? "").trim() === target) ??
      all.find((el) => nameOfEl(el).startsWith(target)) ??
      all.find((el) => nameOfEl(el).includes(target))
    );
  };
  const busyIn = (host: HTMLElement) => !!host.querySelector('[aria-busy="true"]');
  /** What is drawn once focus has left: where focus went (a moved focus, a row's actions shown while focus is inside) is not the app's. */
  const drawnNow = async (host: HTMLElement) => {
    await act(async () => (document.activeElement as HTMLElement | null)?.blur?.());
    return canonical(stateOf(host));
  };
  /** With AF_PENDING_DEBUG, the first lines where two drawings part. */
  const differ = (a: string, b: string) => {
    if (a === b) return false;
    if (process.env.AF_PENDING_DEBUG) {
      const x = a.split("\n"), y = b.split("\n");
      const i = x.findIndex((l, n) => l !== y[n]);
      const l = x[i] ?? "", m = y[i] ?? "";
      let j = 0;
      while (j < l.length && l[j] === m[j]) j++;
      keep.error(`    drawn:     …${l.slice(Math.max(0, j - 150), j + 250)}\n    reference: …${m.slice(Math.max(0, j - 150), j + 250)}`);
    }
    return true;
  };
  for (const c of PENDING_CASES) {
    if (only.length && !only.includes(c.id)) continue;
    const doc = components.find((d) => d.id === c.id);
    if (!doc) {
      errors++;
      keep.error(`  ✗ pending probe: no component "${c.id}"`);
      continue;
    }
    for (const platform of c.platforms) {
      if (!kitComponent(c.id, platform)) continue;
      drawn.add(c.id);
      const defaults = defaultsFor(usedIds(doc), platform);
      const at = `${c.id}/${platform}`;
      const quiet = logged.length;
      const draw = (props: Record<string, unknown>, spied: Record<string, (...args: unknown[]) => unknown> = {}) =>
        createElement(DefaultsProvider, { value: defaults }, createElement(Stage, { platform, ...PROBE_OS[platform], scheme: "light", theme: antfabric, children: c.render ? c.render(props, spied) : createElement(Thing, { id: c.id, platform, props: { ...props, ...spied } }) }));
      /**
       * The reference a step is held to: a mount given the same props in turn (`history`), with nothing pressed. Updated the same way as
       * the probed mount, so what happy-dom does on an update (it keeps a `background: var(…)` that is set to `none`) is in both.
       */
      const fresh = async (...history: Record<string, unknown>[]) => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        const root = createRoot(host);
        try {
          for (const props of history) await act(async () => root.render(draw(props)));
          return await drawnNow(host);
        } finally {
          await act(async () => root.unmount());
          host.remove();
        }
      };
      // A sidebar section's rows: `*1` is the first item, its key in an answer and its name in a press.
      const item = (v: unknown) => (typeof v === "string" && /^\*\d+$/.test(v) ? (((doc.props.items ?? doc.parts?.root?.props.items)?.sample ?? (doc.props.items ?? doc.parts?.root?.props.items)?.default) as { key: string; name: string }[] | undefined)?.[Number(v.slice(1)) - 1] : undefined);
      const resolve = (props: Record<string, unknown>) => Object.fromEntries(Object.entries(props).map(([k, v]) => [k, item(v)?.key ?? v]));
      const calls: Record<string, number> = {};
      const settles: (() => void)[] = [];
      const spies = Object.fromEntries(
        c.events.map((e) => [
          e,
          () => {
            calls[e] = (calls[e] ?? 0) + 1;
            return c.promise ? new Promise<void>((done, refuse) => settles.push(c.promise === "reject" ? () => refuse(new Error("refused")) : done)) : c.returns;
          },
        ]),
      );
      let props = { ...c.props };
      const history = [props];
      const host = document.createElement("div");
      document.body.appendChild(host);
      const root = createRoot(host);
      const fail = (what: string) => pendingFound.add(`${at}: ${what}`);
      try {
        await act(async () => root.render(draw(props, spies)));
        for (const step of c.steps) {
          pendingSteps++;
          if ("press" in step) {
            const el = find(host, item(step.press)?.name ?? step.press);
            if (!el) {
              fail(`no control "${step.press}" to press (${pressablesOf(host).map(nameOfEl).join(" | ").slice(0, 200)})`);
              break;
            }
            const locked = () => host.querySelectorAll('[disabled], [aria-disabled="true"]').length;
            const before = locked();
            const fired = { ...calls };
            await activate(el);
            const now = await drawnNow(host);
            if (step.calls && (calls[step.calls] ?? 0) === (fired[step.calls] ?? 0)) fail(`pressing "${step.press}" does not call ${step.calls}`);
            if (step.expect === "pending" && !busyIn(host) && locked() <= before) fail(`pressing "${step.press}" shows no pending state (aria-busy or a disabled control)`);
            if (step.expect === "pending" && step.result && !differ(now, await fresh(resolve({ ...props, ...step.result })))) fail(`pressing "${step.press}" shows the result before the app answers`);
            if (step.expect === "unchanged" && differ(now, await fresh(...history))) fail(`pressing "${step.press}" changes what the app passed`);
          } else if ("answer" in step) {
            props = { ...props, ...resolve(step.answer) };
            history.push(props);
            await act(async () => root.render(draw(props, spies)));
            if (differ(await drawnNow(host), await fresh(...history))) fail(`after the answer ${JSON.stringify(step.answer)} it does not draw what the app passed`);
          } else {
            await act(async () => {
              for (const done of settles.splice(0)) done();
              for (let i = 0; i < 4; i++) await Promise.resolve();
            });
            if (differ(await drawnNow(host), await fresh(...history))) fail("after its request settled with the props unchanged it does not return to them");
          }
        }
      } catch (e) {
        fail(`threw: ${(e as Error).message}`);
      } finally {
        await act(async () => root.unmount());
        host.remove();
      }
      logged.length = quiet;
    }
  }
  if (process.env.AF_TODO_WRITE) {
    generic2.pendingTodo = [...pendingFound].sort();
  } else {
    for (const f of pendingFound) if (!pendingTodo.has(f)) {
      errors++;
      keep.error(`  ✗ ${f} (not in pendingTodo in reports/generic.json)`);
    }
    for (const t of pendingTodo) if (drawn.has(t.split("/")[0]!) && !pendingFound.has(t)) {
      errors++;
      keep.error(`  ✗ ${t}: passes now; take it off pendingTodo in reports/generic.json`);
    }
  }
  console.log(`the app drives the state: ${PENDING_CASES.length} scripts, ${pendingSteps} steps, ${pendingFound.size} failing`);
}

/*
 * Phone overlays opened by `open` alone (device bug, 2.0 P3 phone check): each phone overlay is mounted under `ThemeProvider portalHost`
 * with `open` and no press, so nothing was long-pressed or measured, and its content must be in the host. The vendored primitives used to
 * wait for a pressed or measured position, and a menu the app opened from its own button drew nothing.
 */
{
  const N = await import("@antfabric/ui-react-native");
  const h = createElement;
  const cases: [string, ReactElement][] = [
    ["context-menu", h(N.ContextMenu, { open: true }, h(N.ContextMenuTrigger, null, h(N.Text ?? "span", null, "Hold")), h(N.ContextMenuContent, { title: "Actions" }, h(N.ContextMenuItem, null, "Reply")))],
    ["popover", h(N.Popover, { open: true }, h(N.PopoverTrigger, null, h(N.Text ?? "span", null, "Open")), h(N.PopoverContent, null, h(N.Text ?? "span", null, "Details")))],
    ["dropdown-menu", h(N.DropdownMenu, { open: true }, h(N.DropdownMenuTrigger, null, h(N.Text ?? "span", null, "Open")), h(N.DropdownMenuContent, null, h(N.DropdownMenuItem, null, "Rename")))],
    ["select", h(N.Select, { open: true }, h(N.SelectTrigger, null, h(N.SelectValue, { placeholder: "Pick" })), h(N.SelectContent, { title: "Pick one" }, h(N.SelectItem, { value: "a" }, "Alpha")))],
  ];
  const words: Record<string, string> = { "context-menu": "Reply", popover: "Details", "dropdown-menu": "Rename", select: "Alpha" };
  let missing = 0;
  for (const [id, tree] of cases) {
    if (only.length && !only.includes(id)) continue;
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const quiet = logged.length;
    try {
      await act(async () => root.render(h(N.ThemeProvider, { scheme: "light", os: "ios", portalHost: true, children: tree } as never)));
      if (!(host.textContent ?? "").includes(words[id]!)) {
        missing++;
        errors++;
        keep.error(`  ✗ ${id}/mobile: opened by \`open\` alone under a portalHost, its content is not drawn`);
      }
    } catch (e) {
      missing++;
      errors++;
      keep.error(`  ✗ ${id}/mobile: opened by \`open\` alone threw: ${(e as Error).message}`);
    } finally {
      await act(async () => root.unmount());
      host.remove();
      logged.length = quiet;
    }
  }
  console.log(`phone overlays opened by open alone: ${cases.length} mounted, ${missing} not drawn`);
}

/*
 * Focus hand-off (AUTHORING.md, "Keyboard and focus"): a control pressed from the keyboard that unmounts, disables or goes inert, or whose part
 * goes away with it, hands focus on: to what replaces it, the row or list it was in, the trigger, or the nearest control that stays. Each case
 * draws the component on a page between two buttons (Before, After), focuses Before (an overlay's opener), mounts the component, focuses the
 * control by its name and presses it as a keyboard does (Enter on a button is its click; `key` presses that key on it instead), then passes
 * the app's answer if there is one. Focus must not have fallen to the page: onto the body, or onto an element that is gone, disabled, inert
 * or hidden from assistive tech. Failures are `focusTodo` lines, held as the focus ring's are.
 */
interface HandoffCase {
  id: string;
  platform: "web" | "desktop";
  props: Record<string, unknown>;
  /** Events given as spies, so a control whose prop is controlled waits for `answer`. */
  events?: string[];
  press: string | number;
  key?: string;
  answer?: Record<string, unknown>;
}
const HANDOFF_CASES: HandoffCase[] = [
  // Submit spins as Button's `loading`: blocked, still focusable.
  { id: "question-panel", platform: "web", props: { value: "deny", loading: false }, events: ["onSubmit"], press: "Submit" },
  // A dismissed toast or banner goes inert, then the app unmounts it: focus moves to the nearest control that stays.
  { id: "toast", platform: "web", props: { dismissible: true }, press: "Dismiss" },
  { id: "toast", platform: "web", props: { dismissible: true, children: toastScene({ message: "Moved to Done", actionLabel: "Undo" }) }, press: "Undo" },
  { id: "alert", platform: "web", props: { dismissible: true }, press: "Dismiss" },
  { id: "in-app-banner", platform: "web", props: {}, press: "Dismiss" },
  // A sole reaction taken back: the pill goes, focus goes to the next control.
  { id: "reaction-pill", platform: "web", props: { mine: true, count: 1 }, events: ["onMineChange"], press: 0, answer: { mine: false, count: 0 } },
  // Resume goes when notifications resume: the pill (or the menu's first row) keeps focus; the picker's Pause goes with the picker.
  { id: "notification-schedule", platform: "web", props: { surface: "pill", paused: true, until: "9:00" }, press: "Resume" },
  { id: "notification-schedule", platform: "web", props: { surface: "menu", paused: true, until: "9:00" }, press: "Resume" },
  { id: "notification-schedule", platform: "web", props: { surface: "menu", paused: false, custom: true }, press: "Pause" },
  // Reply becomes the field.
  { id: "os-notification", platform: "desktop", props: { expanded: true, reply: "none" }, press: "Reply" },
  // The words become the field (focus moves into it, the words selected).
  { id: "inline-edit", platform: "web", props: {}, events: ["onEditingChange"], press: 0 },
  // The find bar's ✕ closes it: focus goes back to what opened it, else the nearest control that stays.
  { id: "find-bar", platform: "web", props: {}, press: "Close find" },
  // Install becomes the progress card (expanded) or a busy rail icon (folded).
  { id: "update-banner", platform: "desktop", props: { stage: "available" }, events: ["onStageChange", "onApply"], press: 0, answer: { stage: "downloading" } },
  { id: "update-banner", platform: "desktop", props: { stage: "available", expanded: false }, events: ["onStageChange", "onApply"], press: 0, answer: { stage: "downloading" } },
  // Esc from inside a hover card closes it and gives focus back to its trigger: probed on the real parts below (a scene draws the trigger
  // asChild over a wrapper that takes no ref).
  // The sheet's ✕ slides it away: focus goes back to its opener.
  { id: "drawer", platform: "web", props: {}, press: "Close" },
  { id: "sheet", platform: "web", props: {}, press: "Close" },
  // A dialog closed from inside (its ✕, an alert dialog's Cancel) gives focus back to the control that had it when it opened.
  { id: "dialog", platform: "web", props: {}, press: "Close" },
  { id: "alert-dialog", platform: "web", props: {}, press: "Cancel" },
];
{
  let handoffSteps = 0;
  const nameOfEl = (el: HTMLElement) => el.getAttribute("aria-label") ?? (el.textContent ?? "").trim();
  const fell = () => {
    const at = document.activeElement as HTMLElement | null;
    return !at || at === document.body || !at.isConnected || (at as HTMLButtonElement).disabled === true || !!at.closest('[inert], [hidden], [aria-hidden="true"]');
  };
  for (const c of HANDOFF_CASES) {
    if (only.length && !only.includes(c.id)) continue;
    const doc = components.find((d) => d.id === c.id);
    if (!doc || !kitComponent(c.id, c.platform)) {
      errors++;
      keep.error(`  ✗ hand-off probe: no component "${c.id}" on ${c.platform}`);
      continue;
    }
    drawn.add(c.id);
    handoffSteps++;
    const at = `${c.id}/${c.platform}`;
    const quiet = logged.length;
    const spies = Object.fromEntries((c.events ?? []).map((e) => [e, () => undefined]));
    const defaults = defaultsFor(usedIds(doc), c.platform);
    const page = (props: Record<string, unknown> | null) =>
      createElement(DefaultsProvider, { value: defaults }, createElement(Stage, {
        platform: c.platform,
        ...PROBE_OS[c.platform],
        scheme: "light",
        theme: antfabric,
        children: [
          createElement("button", { key: "before", type: "button", "data-probe": "before" }, "Before"),
          props && createElement(Thing, { key: "thing", id: c.id, platform: c.platform, props: { ...props, ...spies } }),
          createElement("button", { key: "after", type: "button", "data-probe": "after" }, "After"),
        ],
      }));
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(page(null)));
      await act(async () => host.querySelector<HTMLElement>('[data-probe="before"]')?.focus());
      await act(async () => root.render(page(c.props)));
      const all = pressablesOf(host).filter((el) => !el.hasAttribute("data-probe"));
      const el =
        typeof c.press === "number"
          ? all[c.press]
          : (all.find((e) => nameOfEl(e) === c.press) ?? all.find((e) => nameOfEl(e).startsWith(c.press as string)) ?? all.find((e) => nameOfEl(e).includes(c.press as string)));
      if (!el) found.focus.add(`${at}: no control "${c.press}" to press (${all.map(nameOfEl).join(" | ").slice(0, 160)})`);
      else {
        const named = typeof c.press === "number" ? nameOfEl(el) : c.press;
        await act(async () => el.focus());
        if (document.activeElement !== el) found.focus.add(`${at}: "${named}" does not take focus`);
        else {
          await act(async () => {
            if (c.key) el.dispatchEvent(new KeyboardEvent("keydown", { key: c.key, bubbles: true, cancelable: true }));
            else el.click();
          });
          if (c.answer) await act(async () => root.render(page({ ...c.props, ...c.answer })));
          if (fell()) found.focus.add(`${at}: focus falls to the page after ${c.key ? `${c.key} on` : "pressing"} "${named}"${c.answer ? ` and the answer ${JSON.stringify(c.answer)}` : ""}`);
          else if (process.env.AF_HANDOFF_DEBUG) {
            const to = document.activeElement as HTMLElement;
            keep.error(`    ${at} "${named}" → ${to.tagName.toLowerCase()} ${to.getAttribute("data-af-part") ?? to.getAttribute("data-probe") ?? ""} "${nameOfEl(to).slice(0, 50)}"`);
          }
        }
      }
    } catch (e) {
      found.focus.add(`${at}: the hand-off probe threw: ${(e as Error).message.split("\n")[0]}`);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
    logged.length = quiet;
  }
  console.log(`focus hand-off: ${handoffSteps} presses probed`);
}

// The phone's InputOTP: its hidden field is alpha 0, which iOS never hit-tests, so a tap on the drawn cells must focus it through the row's own
// press (a Simulator bug that React Native Web, which hit-tests the field, never showed).
{
  const Native = await import("@antfabric/ui-react-native");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  logged.length = 0;
  steps++;
  const cell = (i: number) => createElement(Native.InputOTPSlot, { key: i, index: i });
  await act(async () =>
    root.render(createElement(Stage, { platform: "mobile", ...PROBE_OS.mobile, scheme: "light", theme: antfabric, children: createElement(Native.InputOTP, { maxLength: 3 }, createElement(Native.InputOTPGroup, null, cell(0), cell(1), cell(2))) })),
  );
  const field = host.querySelector<HTMLElement>("input");
  const slot = host.querySelector<HTMLElement>('[data-slot="input-otp-slot"]');
  if (!field || !slot) found.focus.add("input-otp/mobile: no field or cell drawn for the tap probe");
  else {
    await act(async () => slot.click());
    if (document.activeElement !== field) found.focus.add("input-otp/mobile: pressing a cell does not focus the hidden field");
  }
  await act(async () => root.unmount());
  host.remove();
  logged.length = 0;
}

// A theme built inline on every render has the same id each time: the provider keys its context by the id, so what is inside does not re-render.
{
  const ReactKit = await import("@antfabric/ui-react");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  let drawnTimes = 0;
  const Probe = () => (drawnTimes++, null);
  const child = createElement(Probe); // one element: only a changed context re-renders it
  const inline = () => defineTheme({ name: "Inline", brand: { primary: "#4f46e5" } });
  for (let i = 0; i < 3; i++) await act(async () => root.render(createElement(ReactKit.AntFabricProvider, { theme: inline(), children: child })));
  if (drawnTimes !== 1) {
    errors++;
    keep.error(`  ✗ AntFabricProvider with an inline defineTheme(...) re-rendered its tree ${drawnTimes - 1} time(s) over three renders: its context is not keyed by the theme's id`);
  }
  await act(async () => root.unmount());
  host.remove();
}

// A toast that leaves the region keeps the ones after it mounted: the second toast's node (and so its timer and its focus) survives the
// first one going. Keyed by place, every toast after the one that left was a new node.
if (!only.length || only.includes("toaster")) {
  const ReactKit = await import("@antfabric/ui-react");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  const toast = (key: string, message: string) => createElement(ReactKit.Toast, { key, duration: 6000, children: createElement(ReactKit.ToastTitle, null, message) });
  const region = (children: ReturnType<typeof createElement>[]) => createElement(Stage, { platform: "web", os: "browser", scheme: "light", theme: antfabric, children: createElement(ReactKit.Toaster, { children }) });
  const quiet = logged.length;
  await act(async () => root.render(region([toast("role", "Role saved."), toast("invite", "Grace Hopper was invited.")])));
  const second = Array.from(host.querySelectorAll('[data-slot="toast-title"]')).find((el) => el.textContent === "Grace Hopper was invited.");
  await act(async () => root.render(region([toast("invite", "Grace Hopper was invited.")])));
  const after = Array.from(host.querySelectorAll('[data-slot="toast-title"]')).find((el) => el.textContent === "Grace Hopper was invited.");
  if (!second || second !== after) {
    errors++;
    keep.error("  ✗ toaster/web: removing the first toast remounted the second (its timer restarts and it is announced again)");
  }
  await act(async () => root.unmount());
  host.remove();
  logged.length = quiet;
}

/*
 * The web root once mounted, and what a consumer's own tests run it in. Each failure is an error:
 *   - a theme's sheet is in <head> once while any root draws it, and gone when the last one unmounts (a live colour picker made one per colour);
 *   - a chart under an AntFabricProvider nested (to scope strings) in a dark root is drawn as under the root itself, not light;
 *   - with no `matchMedia` (jsdom: Jest, Vitest) a control that reads the pointer mounts;
 *   - hover ends when a control is disabled, so it is not hovered when enabled again;
 *   - focus a pointer gave (no `:focus-visible`) draws the ring once a key is pressed, not on a shortcut with a modifier, not after blur.
 */
{
  const ReactKit = await import("@antfabric/ui-react");
  const ReactData = await import("@antfabric/ui-react/data");
  const { useInteraction } = await import("../../../packages/react/src/lib/interaction");
  const fail = (m: string) => {
    errors++;
    keep.error(`  ✗ ${m}`);
  };
  const mount = async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    return {
      host,
      render: (el: ReturnType<typeof createElement>) => act(async () => root.render(el)),
      done: async () => {
        await act(async () => root.unmount());
        host.remove();
      },
    };
  };
  logged.length = 0;

  const [a, b] = [defineTheme({ name: "Sheet A", brand: { primary: "#0f766e" } }), defineTheme({ name: "Sheet B", brand: { primary: "#b45309" } })];
  const sheets = (id: string) => [...document.head.querySelectorAll("style[data-href]")].filter((s) => (s.getAttribute("data-href") ?? "").split(" ").includes(`antfabric-ui-${id}`)).length;
  const roots: Awaited<ReturnType<typeof mount>>[] = [];
  for (const theme of [a, a, b]) {
    const m = await mount();
    await m.render(createElement(ReactKit.AntFabricRoot, { theme, css: "theme", children: "x" }));
    roots.push(m);
  }
  const counts = () => `${sheets(a.id)}/${sheets(b.id)}`;
  if (counts() !== "1/1") fail(`two roots in theme A and one in B leave ${counts()} sheets (A/B) in <head>, not 1/1`);
  await roots[0]!.done();
  if (counts() !== "1/1") fail(`one of two roots in theme A unmounted leaves ${counts()} sheets (A/B), not 1/1`);
  await roots[1]!.done();
  if (counts() !== "0/1") fail(`the last root in theme A unmounted leaves ${counts()} sheets (A/B), not 0/1`);
  await roots[2]!.done();
  if (counts() !== "0/0") fail(`every root unmounted leaves ${counts()} sheets (A/B), not 0/0`);

  const sparkline = (scheme: "light" | "dark", nested: boolean) => {
    const chart = createElement(ReactData.Sparkline, { data: [{ v: 1 }, { v: 3 }, { v: 2 }], y: "v", label: "Trend" });
    return createElement(ReactKit.AntFabricRoot, { scheme, theme: antfabric, children: nested ? createElement(ReactKit.AntFabricProvider, { strings: { "field": { required: "Obligatoire" } }, children: chart }) : chart });
  };
  const drawn: string[] = [];
  for (const [scheme, nested] of [["dark", true], ["dark", false], ["light", false]] as const) {
    const m = await mount();
    await m.render(sparkline(scheme, nested));
    drawn.push(foldIds(m.host.querySelector("svg")?.outerHTML ?? ""));
    await m.done();
  }
  if (!drawn[0] || drawn[1] === drawn[2]) fail("the nested-provider probe draws no chart, or one that is the same in light and dark (it proves nothing)");
  else if (drawn[0] !== drawn[1]) fail("a Sparkline under an AntFabricProvider nested in a dark AntFabricRoot is not drawn as under the root itself");

  const media = globalThis.matchMedia;
  delete (globalThis as { matchMedia?: unknown }).matchMedia;
  try {
    const m = await mount();
    await m.render(createElement(Stage, { platform: "web", os: "browser", scheme: "light", theme: antfabric, children: createElement(ReactKit.Button, { size: "icon", "aria-label": "Close", children: createElement(ReactKit.Icon, { name: "x" }) }) }));
    if (!m.host.querySelector("button")) fail("a Button drew no button where there is no matchMedia");
    await m.done();
  } catch (e) {
    fail(`a Button throws where there is no matchMedia (jsdom): ${(e as Error).message}`);
  } finally {
    globalThis.matchMedia = media;
  }

  const Probe = ({ disabled }: { disabled?: boolean }) => {
    const i = useInteraction({ disabled });
    return createElement("button", { ...i.handlers, "data-hovered": String(i.hovered), "data-focused": String(i.focused) });
  };
  {
    const m = await mount();
    await m.render(createElement(Probe));
    const el = m.host.querySelector("button")!;
    await act(async () => void el.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerId: 1, pointerType: "mouse" })));
    await act(async () => void el.dispatchEvent(new PointerEvent("pointerenter", { bubbles: false, pointerId: 1, pointerType: "mouse" })));
    const hoveredFirst = el.getAttribute("data-hovered");
    await m.render(createElement(Probe, { disabled: true }));
    await m.render(createElement(Probe, { disabled: false }));
    if (hoveredFirst !== "true") fail("the hover probe could not hover its button (it proves nothing)");
    else if (el.getAttribute("data-hovered") !== "false") fail("useInteraction is still hovered after disabled, then enabled again, with no pointer over it");

    // A pointer's focus: this one element answers `:focus-visible` with no, as a browser does after a click.
    const matches = el.matches.bind(el);
    el.matches = (s: string) => (s === ":focus-visible" ? false : matches(s));
    const key = (init: KeyboardEventInit) => act(async () => void el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, ...init })));
    await act(async () => el.focus());
    const afterClick = el.getAttribute("data-focused");
    await key({ metaKey: true });
    const afterShortcut = el.getAttribute("data-focused");
    await key({});
    const afterKey = el.getAttribute("data-focused");
    await act(async () => el.blur());
    await key({});
    const afterBlur = el.getAttribute("data-focused");
    if (`${afterClick} ${afterShortcut} ${afterKey} ${afterBlur}` !== "false false true false")
      fail(`useInteraction focused after a click, ⌘ a key, a key, blur and a key is ${afterClick} ${afterShortcut} ${afterKey} ${afterBlur}, not false false true false`);
    await m.done();
  }

  // Overlays portal out of the root (an app's default), into the host the root keeps in <body>: an element carrying the root's attributes,
  // so a menu or dialog finds the token variables (all scoped to [data-af-platform]) and the theme's. Without it they drew with no radius,
  // shadow, type size or layer. A closed overlay leaves nothing in <body> but the host; a `container` the app passes still wins; the host
  // goes when the root does.
  {
    const theme = defineTheme({ name: "Portal host", brand: { primary: "#0f766e" } });
    const h = createElement;
    const overlays: [string, ReturnType<typeof createElement>][] = [
      ["dropdown-menu", h(ReactKit.DropdownMenu, { open: true, children: [h(ReactKit.DropdownMenuTrigger, { key: "t", children: "Actions" }), h(ReactKit.DropdownMenuContent, { key: "c", children: h(ReactKit.DropdownMenuItem, { children: "Rename" }) })] })],
      ["popover", h(ReactKit.Popover, { open: true, children: [h(ReactKit.PopoverTrigger, { key: "t", children: "Details" }), h(ReactKit.PopoverContent, { key: "c", children: "Owned by #platform-eng" })] })],
      ["tooltip", h(ReactKit.Tooltip, { open: true, children: [h(ReactKit.TooltipTrigger, { key: "t", children: "Mute" }), h(ReactKit.TooltipContent, { key: "c", children: "Mute notifications" })] })],
      ["select", h(ReactKit.Select, { open: true, defaultValue: "priya", children: [h(ReactKit.SelectTrigger, { key: "t", "aria-label": "Owner", children: h(ReactKit.SelectValue) }), h(ReactKit.SelectContent, { key: "c", children: h(ReactKit.SelectItem, { value: "priya", children: "Priya Raman" }) })] })],
      [
        "dialog",
        h(ReactKit.Dialog, {
          open: true,
          children: h(ReactKit.DialogContent, {
            children: [
              h(ReactKit.DialogHeader, { key: "h", children: [h(ReactKit.DialogTitle, { key: "t", children: "Invite someone" }), h(ReactKit.DialogDescription, { key: "d", children: "They join #platform-eng." })] }),
              h(ReactKit.Popover, { key: "p", open: true, children: [h(ReactKit.PopoverTrigger, { key: "t", children: "Role" }), h(ReactKit.PopoverContent, { key: "c", children: "Member" })] }),
            ],
          }),
        }),
      ],
    ];
    const hosts = () => [...document.body.querySelectorAll(":scope > [data-af-portal-host]")];
    const before = document.body.children.length;
    for (const [id, overlay] of overlays) {
      const m = await mount();
      await m.render(h(ReactKit.AntFabricRoot, { platform: "desktop", os: "mac", scheme: "dark", theme, css: "theme", children: overlay }));
      const contents = [...document.querySelectorAll(`[data-slot="${id}-content"], [data-slot="popover-content"]`)];
      if (!contents.length) fail(`portal host: an open ${id} drew no content (the probe proves nothing)`);
      for (const c of contents) {
        const slot = c.getAttribute("data-slot");
        const at = c.closest("[data-af-platform]");
        if (m.host.contains(c)) fail(`portal host: an open ${id}'s ${slot} is drawn inside the root, not portalled`);
        else if (!at) fail(`portal host: an open ${id}'s ${slot} has no [data-af-platform] ancestor, so no token reaches it`);
        else {
          const got = ["data-af-platform", "data-af-theme", "data-af-os", "data-af-theme-id"].map((a) => at.getAttribute(a)).join(" ");
          const want = `desktop dark mac ${theme.id}`;
          if (got !== want) fail(`portal host: an open ${id}'s ${slot} sits under platform/scheme/os/theme "${got}", not the root's "${want}"`);
          if (at.hasAttribute("data-af-portal")) fail(`portal host: the host carries data-af-portal (that is the inline mode's mark)`);
          if (at.parentElement !== document.body) fail(`portal host: an open ${id}'s host is not a child of <body>`);
          if (!(at as HTMLElement).style.fontFamily) fail(`portal host: the host does not carry the root's font`);
        }
      }
      if (hosts().length !== 1) fail(`portal host: one root with an open ${id} keeps ${hosts().length} hosts in <body>, not 1`);
      await m.done();
    }
    if (hosts().length !== 0) fail(`portal host: ${hosts().length} hosts stay in <body> after every root unmounted`);
    if (document.body.children.length !== before) fail(`portal host: <body> holds ${document.body.children.length - before} more elements after every root unmounted`);

    // A closed Select keeps its content in a fragment: <body> gains the root's element and its host, nothing else, and the host is empty.
    {
      const m = await mount();
      const closed = h(ReactKit.Select, { defaultValue: "priya", children: [h(ReactKit.SelectTrigger, { key: "t", "aria-label": "Owner", children: h(ReactKit.SelectValue) }), h(ReactKit.SelectContent, { key: "c", children: h(ReactKit.SelectItem, { value: "priya", children: "Priya Raman" }) })] });
      await m.render(h(ReactKit.AntFabricRoot, { theme, children: closed }));
      const added = document.body.children.length - before;
      if (added !== 2) fail(`portal host: a root holding a closed Select adds ${added} elements to <body>, not 2 (its own and the host)`);
      if (hosts()[0]?.childElementCount) fail(`portal host: a closed Select leaves ${hosts()[0]!.childElementCount} elements in the host`);
      await m.done();
    }
  }
  for (const l of logged) fail(`web root probes warned: ${l.split("\n")[0]!.slice(0, 200)}`);
  logged.length = 0;
}

/*
 * Keys across layers, on the web (the desktop draws the same kit file), in the setups a single component never shows: an Escape meant for a
 * Select inside a modal Dialog closes the Select and leaves the Dialog; Tab and Shift+Tab stay inside a modal whose controls are a roving
 * group (a Sheet holding only a RadioGroup, the CommandPalette from its field); an Enter that commits an IME composition submits nothing.
 * Tab is pressed as a browser presses it: the keydown first, and when nothing prevented it, focus moves to the next element in the
 * browser's own order (`tabOrder`, kept apart from the kit's `focusables` so a wrong rule there shows). Failures are `keysTodo` lines.
 */
{
  const Kit = await import("@antfabric/ui-react");
  const want = (id: string) => !only.length || only.includes(id);
  /** What a browser's Tab reaches: an enabled control or `tabindex`, at 0 or more, not hidden, not inert. */
  const tabOrder = () =>
    Array.from(document.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]")).filter(
      (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && !(el instanceof HTMLInputElement && el.type === "hidden") && !el.closest("[hidden], [inert]"),
    );
  const press = async (key: string, init: KeyboardEventInit = {}) => {
    const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    await act(async () => void (document.activeElement ?? document.body).dispatchEvent(ev));
    return ev;
  };
  const pressTab = async (shift: boolean) => {
    const at = document.activeElement as HTMLElement | null;
    if ((await press("Tab", { shiftKey: shift })).defaultPrevented) return;
    const order = tabOrder();
    const from = at && at !== document.body ? at : null;
    const next = shift
      ? [...order].reverse().find((el) => !from || el !== from && from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)
      : order.find((el) => !from || from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    await act(async () => (next ? next.focus() : from?.blur()));
  };
  /** Tab, then Shift+Tab, from `start` round the modal and past: focus never leaves it. */
  const trapLeaks = async (modal: HTMLElement, start: HTMLElement) => {
    const out: string[] = [];
    for (const shift of [false, true]) {
      await act(async () => start.focus());
      const turns = tabOrder().filter((el) => modal.contains(el)).length + 2;
      for (let i = 0; i < turns; i++) {
        await pressTab(shift);
        if (!modal.contains(document.activeElement)) {
          out.push(`${shift ? "Shift+Tab" : "Tab"} from ${start.getAttribute("role") ?? start.tagName.toLowerCase()} leaves the modal`);
          break;
        }
      }
    }
    return out;
  };
  const mountWeb = async (children: ReturnType<typeof createElement>, id?: string) => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const doc = id ? components.find((d) => d.id === id) : undefined;
    const stage = createElement(Stage, { platform: "web", os: "browser", scheme: "light", theme: antfabric, children });
    await act(async () => root.render(doc ? createElement(DefaultsProvider, { value: defaultsFor(usedIds(doc), "web") }, stage) : stage));
    return {
      host,
      done: async () => {
        await act(async () => root.unmount());
        host.remove();
      },
    };
  };
  const quiet = logged.length;
  try {
    if (want("select")) {
      drawn.add("select");
      const cancels: unknown[] = [];
      const items = [
        { key: "platform", label: "Platform" },
        { key: "mobile", label: "Mobile" },
      ];
      const select = createElement(Kit.Select, {
        value: "platform",
        children: [
          createElement(Kit.SelectTrigger, { key: "trigger", "aria-label": "Project", children: createElement(Kit.SelectValue, null, "Platform") }),
          createElement(Kit.SelectContent, { key: "content", children: items.map((i) => createElement(Kit.SelectItem, { key: i.key, value: i.key }, i.label)) }),
        ],
      });
      const m = await mountWeb(
        createElement(Kit.Dialog, { open: true, onOpenChange: (open: boolean) => void (open || cancels.push(1)) },
          createElement(Kit.DialogContent, null, createElement(Kit.DialogHeader, null, createElement(Kit.DialogTitle, null, "Move AF-1182")), createElement(Kit.DialogBody, null, select))),
      );
      const trigger = m.host.querySelector<HTMLElement>('[role="combobox"]');
      if (!trigger) found.keys.add("select/web: no Select drawn in the modal Dialog probe");
      else {
        await act(async () => trigger.click());
        await act(async () => trigger.focus());
        await press("Escape");
        if (trigger.getAttribute("aria-expanded") !== "false") found.keys.add("select/web: Escape on an open Select in a modal Dialog does not close the Select");
        if (cancels.length) found.keys.add("select/web: Escape on an open Select in a modal Dialog cancels the Dialog");
        // The same key again, the Select closed: now the Dialog's.
        else if ((await press("Escape"), cancels.length !== 1)) found.keys.add("select/web: Escape on a closed Select in a modal Dialog does not cancel the Dialog");
      }
      await m.done();
      // On its own: ArrowDown opens the list, a letter moves to the row it starts (type-ahead), Escape closes it with focus back on the trigger.
      const tick = () => new Promise((done) => setTimeout(done, 0));
      const alone = await mountWeb(createElement(Kit.Select, { defaultValue: "platform", children: (select.props as { children: ReactNode }).children }));
      const own = alone.host.querySelector<HTMLElement>('[role="combobox"]');
      if (own) {
        await act(async () => own.focus());
        await act(async () => {
          own.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
          await tick();
        });
        if (own.getAttribute("aria-expanded") !== "true") found.keys.add("select/web: ArrowDown on the trigger does not open the list");
        await act(async () => {
          (document.activeElement ?? own).dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true, cancelable: true }));
          await tick();
        });
        if (document.activeElement?.textContent !== "Mobile") found.keys.add("select/web: typing a letter in the open list does not move to the row it starts");
        await act(async () => {
          (document.activeElement ?? own).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
          await tick();
        });
        // The list's focus scope hands focus back to the trigger in a timeout once it has unmounted.
        await act(async () => tick());
        if (own.getAttribute("aria-expanded") !== "false") found.keys.add("select/web: Escape does not close the list");
        else if (document.activeElement !== own) found.keys.add("select/web: Escape leaves focus off the trigger");
      }
      await alone.done();
    }
    if (want("sidebar") || want("sidebar-section")) {
      drawn.add("sidebar");
      // A section of rows: ArrowUp, ArrowDown, Home and End move focus between its buttons (every one stays a tab stop), Shift+F10 on a row asks for its
      // menu, and the group's label folds it with the arrow toward the start (and opens it with the one toward the end).
      const Shell = await import("@antfabric/ui-react/shell");
      const asked: string[] = [];
      const view = await mountWeb(
        createElement(Shell.SidebarSection as unknown as (props: Record<string, unknown>) => ReactNode, {
          label: "Channels",
          items: ["platform-eng", "design-crit", "release-train"].map((name) => ({ key: name, name })),
          onItemMenu: (key: string) => void asked.push(key),
        }),
      );
      const rows = () => Array.from(view.host.querySelectorAll<HTMLElement>('[data-slot="sidebar-menu-button"]'));
      const label = view.host.querySelector<HTMLElement>('[data-slot="sidebar-group-label"]');
      if (rows().length !== 3 || !label) found.keys.add("sidebar/web: a section did not draw its rows and its label");
      else {
        await act(async () => rows()[0]!.focus());
        await press("ArrowDown");
        if (document.activeElement !== rows()[1]) found.keys.add("sidebar/web: ArrowDown does not move focus to the next row");
        await press("End");
        if (document.activeElement !== rows()[2]) found.keys.add("sidebar/web: End does not move focus to the last row");
        await press("ArrowUp");
        if (document.activeElement !== rows()[1]) found.keys.add("sidebar/web: ArrowUp does not move focus to the previous row");
        await press("Home");
        if (document.activeElement !== rows()[0]) found.keys.add("sidebar/web: Home does not move focus to the first row");
        if (rows().some((row) => row.tabIndex < 0)) found.keys.add("sidebar/web: a row left the tab order");
        await press("F10", { shiftKey: true });
        if (asked.join() !== "platform-eng") found.keys.add("sidebar/web: Shift+F10 on a row does not ask for its menu");
        await act(async () => label.focus());
        await press("ArrowLeft");
        if (label.getAttribute("aria-expanded") !== "false") found.keys.add("sidebar/web: ArrowLeft on a group's label does not collapse it");
        await press("ArrowRight");
        if (label.getAttribute("aria-expanded") !== "true") found.keys.add("sidebar/web: ArrowRight on a group's label does not expand it");
        await act(async () => label.click());
        if (label.getAttribute("aria-expanded") !== "false" || rows().length !== 0) found.keys.add("sidebar/web: pressing a group's label does not fold its rows away");
      }
      await view.done();
    }
    if (want("item")) {
      drawn.add("item");
      // A row with controls of its own: the link is on the title, stretched over the row, and the action beside it is its own control.
      const presses = { row: 0, action: 0 };
      const nested = await mountWeb(
        createElement(Kit.Item, {
          interactive: true,
          children: [
            createElement(Kit.ItemContent, { key: "content", children: createElement(Kit.ItemTitle, { asChild: true, children: createElement("a", { href: "#design-crit", onClick: (e: Event) => (e.preventDefault(), void presses.row++) }, "design-crit") }) }),
            createElement(Kit.ItemActions, { key: "actions", children: createElement(Kit.Button, { variant: "ghost", onClick: () => void presses.action++, children: "Mute" }) }),
          ],
        }),
      );
      const stretched = nested.host.querySelector<HTMLElement>("a[href]");
      const mute = nested.host.querySelector<HTMLElement>("button");
      if (!stretched || !mute) found.keys.add("item/web: a row with a title link and an action did not draw both controls");
      else {
        if (stretched.closest("button") || mute.closest("a")) found.keys.add("item/web: a control of the row is nested inside the other (a button inside a link is invalid)");
        if (stretched.getAttribute("data-slot") !== "item-title") found.keys.add("item/web: ItemTitle asChild does not draw the item-title slot on the link");
        await act(async () => mute.click());
        if (presses.action !== 1 || presses.row !== 0) found.keys.add(`item/web: pressing an action in ItemActions ${presses.row ? "also presses the row" : "does not press the action"}`);
        await act(async () => stretched.click());
        if (presses.row !== 1 || presses.action !== 1) found.keys.add("item/web: pressing the title link does not press the row only");
        // Both are in the Tab order, the link first; the focus lands on each.
        await act(async () => stretched.focus());
        if (document.activeElement !== stretched) found.keys.add("item/web: the title link of a row cannot take focus");
        await act(async () => mute.focus());
        if (document.activeElement !== mute) found.keys.add("item/web: an action in ItemActions cannot take focus");
        if (stretched.compareDocumentPosition(mute) & Node.DOCUMENT_POSITION_PRECEDING) found.keys.add("item/web: the row's link comes after its action in the Tab order");
      }
      await nested.done();
      // A row that is one link: the link is the row, reached by Tab.
      const whole = await mountWeb(createElement(Kit.Item, { asChild: true, children: createElement("a", { href: "#release-train" }, createElement(Kit.ItemContent, null, createElement(Kit.ItemTitle, null, "release-train"))) }));
      const link = whole.host.querySelector<HTMLElement>("a[href]");
      if (!link || link.getAttribute("data-slot") !== "item") found.keys.add("item/web: Item asChild does not draw the row on its link");
      else {
        await act(async () => link.focus());
        if (document.activeElement !== link) found.keys.add("item/web: a whole-row link cannot take focus");
      }
      await whole.done();
      // A selection row: a press on the row toggles its Checkbox (the way a horizontal Field's row presses its control), and a press on another
      // control of the row, or on the box itself, does not also toggle it. The Checkbox stays the control with the role.
      const checks: boolean[] = [];
      const rowOf = (extra: Record<string, unknown>, inner: ReturnType<typeof createElement>) =>
        createElement(Kit.Item, { interactive: true, ...extra },
          createElement(Kit.ItemMedia, { key: "media" }, createElement(Kit.Checkbox, { "aria-label": "Amara Okafor", onCheckedChange: (on: boolean) => void checks.push(on) })),
          inner);
      const words = createElement(Kit.ItemContent, { key: "words" }, createElement(Kit.ItemTitle, null, "Amara Okafor"));
      for (const [name, row] of [
        ["a button row", () => createElement(Kit.Item, { asChild: true }, createElement("button", { type: "button" }, createElement(Kit.ItemMedia, null, createElement(Kit.Checkbox, { "aria-label": "Amara Okafor", onCheckedChange: (on: boolean) => void checks.push(on) })), words))],
        ["a label row", () => createElement(Kit.Item, { asChild: true }, createElement("label", null, createElement(Kit.ItemMedia, null, createElement(Kit.Checkbox, { "aria-label": "Amara Okafor", onCheckedChange: (on: boolean) => void checks.push(on) })), words))],
        ["a row with a stretched title", () => rowOf({}, createElement(Kit.ItemContent, { key: "words" }, createElement(Kit.ItemTitle, { asChild: true }, createElement("button", { type: "button" }, "Amara Okafor"))))],
      ] as const) {
        checks.length = 0;
        const picked = await mountWeb(row());
        const box = picked.host.querySelector<HTMLElement>('[role="checkbox"]');
        const target = picked.host.querySelector<HTMLElement>('[data-slot="item-title"]');
        if (!box || !target) found.keys.add(`item/web: ${name} did not draw a Checkbox and its words`);
        else {
          await act(async () => target.click());
          if (checks.length !== 1 || checks[0] !== true || box.getAttribute("aria-checked") !== "true") found.keys.add(`item/web: pressing the words of ${name} does not toggle its Checkbox once (${checks.join(",") || "no event"})`);
          await act(async () => box.click());
          if (checks.length !== 2 || checks[1] !== false || box.getAttribute("aria-checked") !== "false") found.keys.add(`item/web: pressing the Checkbox in ${name} does not toggle it once (${checks.join(",") || "no event"})`);
        }
        await picked.done();
      }
      // A selection row that also has an action: the action presses itself, not the box.
      checks.length = 0;
      const withAction = await mountWeb(
        createElement(Kit.Item, { interactive: true },
          createElement(Kit.ItemMedia, null, createElement(Kit.Checkbox, { "aria-label": "Amara Okafor", onCheckedChange: (on: boolean) => void checks.push(on) })),
          createElement(Kit.ItemContent, null, createElement(Kit.ItemTitle, { asChild: true }, createElement("button", { type: "button" }, "Amara Okafor"))),
          createElement(Kit.ItemActions, null, createElement(Kit.Button, { variant: "ghost", children: "Mute" }))),
      );
      const rowMute = Array.from(withAction.host.querySelectorAll<HTMLElement>("button")).find((el) => el.textContent === "Mute");
      if (rowMute) {
        await act(async () => rowMute.click());
        if (checks.length) found.keys.add("item/web: pressing an action in ItemActions also toggles the row's Checkbox");
      }
      await withAction.done();
      // The phone: the row's one Pressable toggles the Checkbox; a long press on it, and the screen reader's action for it, call onLongPress.
      const Native = await import("@antfabric/ui-react-native");
      const RN = await import("react-native");
      const mountPhone = async (children: ReturnType<typeof createElement>) => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        const root = createRoot(host);
        await act(async () => root.render(createElement(Stage, { platform: "mobile", os: "ios", osVersion: 26, scheme: "light", theme: antfabric, children })));
        return { host, done: async () => { await act(async () => root.unmount()); host.remove(); } };
      };
      const phoneBox = (extra: Record<string, unknown> = {}) => createElement(Native.Checkbox as (props: Record<string, unknown>) => ReactNode, { accessibilityLabel: "Amara Okafor", onCheckedChange: (on: boolean) => void checks.push(on), ...extra });
      for (const [name, row] of [
        ["a Pressable row", () => createElement(Native.Item, { asChild: true }, createElement(RN.Pressable, null, createElement(Native.ItemMedia, null, phoneBox()), createElement(Native.ItemContent, null, createElement(Native.ItemTitle, null, "Amara Okafor"))))],
        ["a row with a title Pressable", () => createElement(Native.Item, { interactive: true }, createElement(Native.ItemMedia, null, phoneBox()), createElement(Native.ItemContent, null, createElement(Native.ItemTitle, { asChild: true }, createElement(RN.Pressable, null, "Amara Okafor"))))],
      ] as const) {
        checks.length = 0;
        const picked = await mountPhone(row());
        const box = picked.host.querySelector<HTMLElement>('[role="checkbox"]');
        const target = picked.host.querySelector<HTMLElement>('[data-slot="item"], [data-slot="item-title"]');
        if (!box || !target) found.keys.add(`item/mobile: ${name} did not draw a Checkbox and its row`);
        else {
          const pressed = (name === "a Pressable row" ? target : picked.host.querySelector<HTMLElement>('[data-slot="item-title"]')) ?? target;
          await act(async () => pressed.click());
          if (checks.length !== 1 || checks[0] !== true) found.keys.add(`item/mobile: pressing the words of ${name} does not toggle its Checkbox once (${checks.join(",") || "no event"})`);
        }
        await picked.done();
      }
      checks.length = 0;
      const phoneAction = await mountPhone(
        createElement(Native.Item, { interactive: true },
          createElement(Native.ItemMedia, null, phoneBox()),
          createElement(Native.ItemContent, null, createElement(Native.ItemTitle, { asChild: true }, createElement(RN.Pressable, null, "Amara Okafor"))),
          createElement(Native.ItemActions, null, createElement(Native.Button, { variant: "ghost", children: "Mute" }))),
      );
      const phoneMute = Array.from(phoneAction.host.querySelectorAll<HTMLElement>('[role="button"], button')).find((el) => (el.textContent ?? "").includes("Mute"));
      if (phoneMute) {
        await act(async () => phoneMute.click());
        if (checks.length) found.keys.add("item/mobile: pressing an action in ItemActions also toggles the row's Checkbox");
      } else found.keys.add("item/mobile: the row's action did not draw a pressable Mute");
      await phoneAction.done();
      // The long press: the props the row's Pressable receives (a probe in its place records them).
      let seen: Record<string, unknown> = {};
      const Probe = (props: Record<string, unknown>) => ((seen = props), null);
      let longs = 0;
      const lone = await mountPhone(createElement(Native.Item, { asChild: true, onLongPress: () => void longs++ }, createElement(Probe as never)));
      const actions = seen.accessibilityActions as { name: string; label: string }[] | undefined;
      if (typeof seen.onLongPress !== "function") found.keys.add("item/mobile: an Item with onLongPress gives its Pressable no onLongPress");
      else (seen.onLongPress as () => void)(), longs !== 1 && found.keys.add("item/mobile: the row's onLongPress does not call the app's");
      if (!actions || actions[0]?.name !== "longpress" || !actions[0]?.label) found.keys.add("item/mobile: an Item with onLongPress gives its Pressable no named longpress accessibility action");
      else {
        (seen.onAccessibilityAction as (e: unknown) => void)({ nativeEvent: { actionName: "longpress" } });
        if (longs !== 2) found.keys.add("item/mobile: the longpress accessibility action does not call onLongPress");
      }
      await lone.done();
      seen = {};
      const titled = await mountPhone(createElement(Native.Item, { interactive: true }, createElement(Native.ItemContent, null, createElement(Native.ItemTitle, { asChild: true, onLongPress: () => void longs++ }, createElement(Probe as never)))));
      if (typeof seen.onLongPress !== "function" || (seen.accessibilityActions as { name: string }[] | undefined)?.[0]?.name !== "longpress") found.keys.add("item/mobile: ItemTitle asChild with onLongPress gives its Pressable no long press and accessibility action");
      await titled.done();
    }
    if (want("combobox")) {
      drawn.add("combobox");
      // On its own: a press opens the panel with focus in the search box, typing narrows the rows, the arrow keys move the highlight while focus stays
      // in the box, Enter chooses (the event, the panel closed, focus back on the trigger) and Escape closes without a change.
      const tick = () => new Promise((done) => setTimeout(done, 0));
      const chosen: string[] = [];
      const people = [
        { key: "priya", label: "Priya Raman" },
        { key: "tomas", label: "Tomás Herrera" },
        { key: "aiyana", label: "Aiyana Whitehorse" },
      ];
      const combo = (extra: Record<string, unknown> = {}) =>
        createElement(Kit.Combobox as (props: Record<string, unknown>) => ReactNode, { onValueChange: (value: string) => void chosen.push(value), ...extra }, [
          createElement(Kit.ComboboxTrigger, { key: "trigger", "aria-label": "Assignee" }, createElement(Kit.ComboboxValue, { placeholder: "Assign to…" })),
          createElement(Kit.ComboboxContent, { key: "content", label: "Assignee" },
            createElement(Kit.ComboboxInput, { placeholder: "Search people" }),
            createElement(Kit.ComboboxList, null,
              createElement(Kit.ComboboxEmpty),
              ...people.map((p) => createElement(Kit.ComboboxItem, { key: p.key, value: p.key }, p.label)))),
        ]);
      const type = async (field: HTMLInputElement, text: string) => {
        await act(async () => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, text);
          field.dispatchEvent(new Event("input", { bubbles: true }));
          await tick();
        });
      };
      const alone = await mountWeb(combo());
      const trigger = alone.host.querySelector<HTMLElement>('button[role="combobox"]');
      if (!trigger) found.keys.add("combobox/web: no trigger drawn");
      else {
        await act(async () => trigger.focus());
        await act(async () => {
          trigger.click();
          await tick();
        });
        const field = () => document.querySelector<HTMLInputElement>('[data-slot="combobox-input"]');
        if (trigger.getAttribute("aria-expanded") !== "true" || !field()) found.keys.add("combobox/web: a press on the trigger does not open the panel");
        else {
          if (document.activeElement !== field()) found.keys.add("combobox/web: opening the panel does not focus the search box");
          const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
          if (rows().length !== 3) found.keys.add("combobox/web: the panel does not list every row before anything is typed");
          const before = field()!.getAttribute("aria-activedescendant");
          await press("ArrowDown");
          await act(async () => tick());
          if (field()!.getAttribute("aria-activedescendant") === before || document.activeElement !== field()) found.keys.add("combobox/web: ArrowDown does not move the highlight while focus stays in the search box");
          // cmdk matches loosely and ranks the best first: the row that holds the text comes first and the rest may follow.
          await type(field()!, "aiy");
          if (rows().length < 1 || rows()[0]!.textContent !== "Aiyana Whitehorse" || rows().length === 3) found.keys.add("combobox/web: typing in the search box does not narrow the rows to the ones that match");
          await press("Enter");
          await act(async () => tick());
          await act(async () => tick());
          if (chosen.length !== 1) found.keys.add("combobox/web: Enter does not choose the highlighted row");
          else if (trigger.getAttribute("aria-expanded") !== "false") found.keys.add("combobox/web: choosing a row does not close the panel");
          else if (document.activeElement !== trigger) found.keys.add("combobox/web: choosing a row leaves focus off the trigger");
          // Reopened, Escape closes with no choice and focus on the trigger.
          await act(async () => {
            trigger.click();
            await tick();
          });
          await press("Escape");
          await act(async () => tick());
          await act(async () => tick());
          if (trigger.getAttribute("aria-expanded") !== "false") found.keys.add("combobox/web: Escape does not close the panel");
          else if (document.activeElement !== trigger) found.keys.add("combobox/web: Escape leaves focus off the trigger");
          else if (chosen.length !== 1) found.keys.add("combobox/web: Escape chose a row");
        }
      }
      await alone.done();
      // With `multiple`, a choice toggles a row and the panel stays open.
      const picked: string[][] = [];
      const many = await mountWeb(combo({ multiple: true, onValueChange: (value: string[]) => void picked.push(value) }));
      const open = many.host.querySelector<HTMLElement>('button[role="combobox"]');
      if (open) {
        await act(async () => {
          open.click();
          await tick();
        });
        const row = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))[0];
        await act(async () => {
          row?.click();
          await tick();
        });
        if (picked.length !== 1 || picked[0]!.join() !== "priya") found.keys.add("combobox/web: a press on a row of a multiple list does not add it to the value");
        else if (open.getAttribute("aria-expanded") !== "true") found.keys.add("combobox/web: a multiple list closes after a choice");
      }
      await many.done();
    }
    if (want("calendar")) {
      drawn.add("calendar");
      // react-day-picker's keyboard model on the grid: one day is in the tab order (the picked one), the arrow keys move it by a day and a week, Home and
      // End go to the week's ends, Page Down to the next month, and Enter picks the focused day (the event, with its ISO date).
      const tick = () => new Promise((done) => setTimeout(done, 0));
      const picked: string[] = [];
      const alone = await mountWeb(createElement(Kit.Calendar as (props: Record<string, unknown>) => ReactNode, { selected: "2026-11-18", onSelectedChange: (day: string) => void picked.push(day) }));
      const days = () => Array.from(alone.host.querySelectorAll<HTMLElement>('[data-slot="calendar-day-button"]'));
      const stops = days().filter((d) => d.tabIndex === 0);
      if (stops.length !== 1 || !stops[0]!.closest("td")?.getAttribute("data-selected")) found.keys.add("calendar/web: the picked day is not the one tab stop of the grid");
      else {
        const at = () => (document.activeElement as HTMLElement | null)?.closest("td")?.getAttribute("data-day");
        await act(async () => stops[0]!.focus());
        await press("ArrowRight");
        await act(async () => tick());
        if (at() !== "2026-11-19") found.keys.add("calendar/web: ArrowRight does not move focus to the next day");
        await press("ArrowDown");
        await act(async () => tick());
        if (at() !== "2026-11-26") found.keys.add("calendar/web: ArrowDown does not move focus a week on");
        await press("ArrowLeft");
        await act(async () => tick());
        if (at() !== "2026-11-25") found.keys.add("calendar/web: ArrowLeft does not move focus to the previous day");
        await press("Home");
        await act(async () => tick());
        if (at() !== "2026-11-22") found.keys.add("calendar/web: Home does not move focus to the start of the week");
        await press("End");
        await act(async () => tick());
        if (at() !== "2026-11-28") found.keys.add("calendar/web: End does not move focus to the end of the week");
        await press("PageDown");
        await act(async () => tick());
        await act(async () => tick());
        if (at() !== "2026-12-28") found.keys.add("calendar/web: PageDown does not move focus to the same day of the next month");
        else if (!alone.host.textContent?.includes("December 2026")) found.keys.add("calendar/web: PageDown moves focus to the next month but does not show it");
        // Enter on a button is a click in a browser; happy-dom does not synthesise it, so the focused day is clicked as Enter would.
        await act(async () => {
          (document.activeElement as HTMLElement).click();
          await tick();
        });
        if (picked.length !== 1 || picked[0] !== "2026-12-28") found.keys.add("calendar/web: picking the focused day does not report its ISO date");
      }
      await alone.done();
    }
    if (want("date-picker")) {
      drawn.add("date-picker");
      // The picker's focus in and out: a press on the trigger opens the panel with focus on the calendar's day, a pick closes it with focus on the
      // trigger, Escape closes with no pick and focus on the trigger, and a preset picks its day.
      const tick = () => new Promise((done) => setTimeout(done, 0));
      const picked: string[] = [];
      const presets = [{ key: "tomorrow", label: "Tomorrow", value: "2026-11-28" }];
      const picker = (extra: Record<string, unknown> = {}) =>
        createElement(Kit.DatePicker as (props: Record<string, unknown>) => ReactNode, { onValueChange: (value: string) => void picked.push(value), value: "2026-12-04", ...extra }, [
          createElement(Kit.DatePickerTrigger, { key: "trigger", "aria-label": "Due date" }),
          createElement(Kit.DatePickerContent, { key: "content", label: "Due date" }, createElement(Kit.DatePickerPresets, { presets })),
        ]);
      const alone = await mountWeb(picker());
      const trigger = alone.host.querySelector<HTMLElement>('[data-slot="date-picker-trigger"]');
      if (!trigger) found.keys.add("date-picker/web: no trigger drawn");
      else {
        await act(async () => trigger.focus());
        await act(async () => {
          trigger.click();
          await tick();
        });
        const grid = () => document.querySelector<HTMLElement>('[data-slot="calendar-grid"]');
        if (trigger.getAttribute("aria-expanded") !== "true" || !grid()) found.keys.add("date-picker/web: a press on the trigger does not open the calendar");
        else {
          const at = () => (document.activeElement as HTMLElement | null)?.closest("td")?.getAttribute("data-day");
          if (at() !== "2026-12-04") found.keys.add("date-picker/web: opening the panel does not focus the picked day");
          await press("ArrowRight");
          await act(async () => tick());
          await act(async () => {
            (document.activeElement as HTMLElement).click();
            await tick();
          });
          await act(async () => tick());
          if (picked.length !== 1 || picked[0] !== "2026-12-05") found.keys.add("date-picker/web: picking a day does not report its ISO date");
          else if (trigger.getAttribute("aria-expanded") !== "false") found.keys.add("date-picker/web: picking a day does not close the panel");
          else if (document.activeElement !== trigger) found.keys.add("date-picker/web: picking a day leaves focus off the trigger");
          await act(async () => {
            trigger.click();
            await tick();
          });
          await press("Escape");
          await act(async () => tick());
          await act(async () => tick());
          if (trigger.getAttribute("aria-expanded") !== "false") found.keys.add("date-picker/web: Escape does not close the panel");
          else if (document.activeElement !== trigger) found.keys.add("date-picker/web: Escape leaves focus off the trigger");
          else if (picked.length !== 1) found.keys.add("date-picker/web: Escape picked a day");
          await act(async () => {
            trigger.click();
            await tick();
          });
          const preset = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="date-picker-presets"] button'))[0];
          await act(async () => {
            preset?.click();
            await tick();
          });
          await act(async () => tick());
          if (picked[picked.length - 1] !== "2026-11-28") found.keys.add("date-picker/web: a preset does not pick its day");
          else if (document.activeElement !== trigger) found.keys.add("date-picker/web: a preset leaves focus off the trigger");
        }
      }
      await alone.done();
    }
    if (want("sheet")) {
      drawn.add("sheet");
      const options = [
        { key: "all", label: "All new messages" },
        { key: "mentions", label: "Mentions and replies" },
        { key: "none", label: "Nothing" },
      ];
      const group = createElement(Kit.RadioGroup, { "aria-label": "Notify me about", defaultValue: "mentions", children: options.map((o) => createElement(Kit.Field, { key: o.key, orientation: "horizontal", children: [createElement(Kit.RadioGroupItem, { key: "i", value: o.key }), createElement(Kit.FieldContent, { key: "c", children: createElement(Kit.FieldLabel, null, o.label) })] })) });
      const m = await mountWeb(createElement(Kit.Sheet, { open: true }, createElement(Kit.SheetContent, { showCloseButton: false, "aria-label": "Notify me about" }, createElement(Kit.SheetHeader, null, createElement(Kit.SheetTitle, null, "Notify me about")), createElement(Kit.SheetBody, null, group))));
      const modal = m.host.querySelector<HTMLElement>('[aria-modal="true"]');
      const radio = m.host.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
      if (!modal || !radio) found.keys.add("sheet/web: no modal RadioGroup drawn in the trap probe");
      else for (const leak of await trapLeaks(modal, radio)) found.keys.add(`sheet/web: holding only a RadioGroup, ${leak}`);
      await m.done();
    }
    // A CommandDialog is a modal: focus goes to the field, Tab stays inside. The first result is highlighted, the arrows move the highlight while focus
    // stays in the field, Enter chooses it (and the app closes the palette: focus returns to the opener), Esc clears the field and then closes.
    if (want("emoji-picker")) {
      drawn.add("emoji-picker");
      // The picker's keys: the search field takes focus and narrows the list, ArrowDown moves from it into the grid (one tab stop, a roving one),
      // the arrow keys, Home and End (Ctrl for the grid's ends) move over the sections as rows of eight, and a pick reports the glyph in the skin tone.
      const E = createElement;
      const tick = () => new Promise((done) => setTimeout(done, 0));
      const picked: string[] = [];
      const alone = await mountWeb(
        E(Kit.EmojiPicker as (props: Record<string, unknown>) => ReactNode, { onEmojiSelect: (emoji: string) => void picked.push(emoji), recent: ["🎉"], skinTone: "dark" }, [
          E(Kit.EmojiPickerSearch, { key: "search" }),
          E(Kit.EmojiPickerCategories, { key: "categories" }),
          E(Kit.EmojiPickerList, { key: "list" }),
          E(Kit.EmojiPickerEmpty, { key: "empty" }),
        ]),
      );
      const field = alone.host.querySelector<HTMLInputElement>('[data-slot="emoji-picker-search-input"]');
      const cells = () => Array.from(alone.host.querySelectorAll<HTMLElement>('[data-slot="emoji-picker-emoji"]'));
      const type = async (text: string) => {
        await act(async () => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, text);
          field!.dispatchEvent(new Event("input", { bubbles: true }));
          await tick();
        });
      };
      const at = () => (document.activeElement as HTMLElement | null)?.dataset.index;
      if (!field) found.keys.add("emoji-picker/web: no search field drawn");
      else {
        const total = cells().length;
        await act(async () => field.focus());
        if (document.activeElement !== field) found.keys.add("emoji-picker/web: the search field does not take focus");
        const stops = cells().filter((c) => c.tabIndex === 0);
        if (stops.length !== 1 || stops[0]!.dataset.index !== "0") found.keys.add("emoji-picker/web: the grid is not one tab stop on its first emoji");
        if (cells().some((c) => !c.getAttribute("aria-label"))) found.keys.add("emoji-picker/web: an emoji has no accessible name");
        // Typing narrows the list to the names that hold it.
        await type("heart");
        const names = cells().map((c) => c.getAttribute("aria-label") ?? "");
        if (!names.length || names.length >= total || names.some((n) => !n.includes("heart"))) found.keys.add(`emoji-picker/web: searching "heart" lists ${names.length} of ${total} emoji (${names.slice(0, 3).join(", ")}…), not the ones named for it`);
        if (document.activeElement !== field) found.keys.add("emoji-picker/web: typing takes focus off the search field");
        await type("qqqq");
        if (cells().length || !alone.host.querySelector('[data-slot="emoji-picker-empty"]')) found.keys.add("emoji-picker/web: a search that matches nothing does not draw the empty line");
        await type("");
        if (cells().length !== total) found.keys.add("emoji-picker/web: clearing the search does not bring the whole list back");
        // ArrowDown leaves the field for the grid; then the grid's own keys. Sections: Frequently used (1), then the built-in two.
        await press("ArrowDown");
        if (at() !== "0") found.keys.add(`emoji-picker/web: ArrowDown in the search field does not move to the first emoji (${at()})`);
        const key = async (name: string, init: KeyboardEventInit = {}) => {
          await press(name, init);
          await act(async () => tick());
        };
        await key("ArrowDown");
        if (at() !== "1") found.keys.add(`emoji-picker/web: ArrowDown from a one-emoji section does not enter the next one (${at()})`);
        await key("ArrowDown");
        if (at() !== "9") found.keys.add(`emoji-picker/web: ArrowDown does not move a row of eight (${at()})`);
        await key("ArrowRight");
        if (at() !== "10") found.keys.add(`emoji-picker/web: ArrowRight does not move to the next emoji (${at()})`);
        await key("ArrowLeft");
        if (at() !== "9") found.keys.add(`emoji-picker/web: ArrowLeft does not move to the previous emoji (${at()})`);
        await key("ArrowRight");
        await key("Home");
        if (at() !== "9") found.keys.add(`emoji-picker/web: Home does not move to the start of the row (${at()})`);
        await key("End");
        if (at() !== "16") found.keys.add(`emoji-picker/web: End does not move to the end of the row (${at()})`);
        await key("End", { ctrlKey: true });
        if (at() !== String(total - 1)) found.keys.add(`emoji-picker/web: Ctrl+End does not move to the last emoji (${at()})`);
        await key("Home", { ctrlKey: true });
        if (at() !== "0") found.keys.add(`emoji-picker/web: Ctrl+Home does not move to the first emoji (${at()})`);
        if (cells().filter((c) => c.tabIndex === 0).length !== 1 || cells().find((c) => c.tabIndex === 0)?.dataset.index !== "0") found.keys.add("emoji-picker/web: the tab stop does not follow the focus");
        // A pick reports the glyph, in the skin tone where the emoji takes one. An emoji that comes in tones says so in its name and is marked.
        const thumbs = cells().find((c) => c.getAttribute("aria-label") === "thumbs up, has skin tones");
        if (!thumbs) found.keys.add("emoji-picker/web: thumbs up is not named \"thumbs up, has skin tones\"");
        else if (!thumbs.querySelector('[data-slot="emoji-picker-tone-mark"][aria-hidden="true"]')) found.keys.add("emoji-picker/web: thumbs up carries no hidden tone mark");
        await act(async () => thumbs?.click());
        if (picked[picked.length - 1] !== "👍\u{1F3FF}") found.keys.add(`emoji-picker/web: a pick reports ${picked[picked.length - 1] ?? "nothing"}, not the thumbs up in the picker's skin tone`);
        const grin = cells().find((c) => c.getAttribute("aria-label") === "grinning face");
        if (grin?.querySelector('[data-slot="emoji-picker-tone-mark"]')) found.keys.add("emoji-picker/web: grinning face, which takes no tone, carries a tone mark");
        await act(async () => grin?.click());
        if (picked[picked.length - 1] !== "😀") found.keys.add(`emoji-picker/web: a pick of an emoji that takes no tone reports ${picked[picked.length - 1] ?? "nothing"}`);
        // An emoji's tones: Shift+F10 on a marked emoji opens them, focus on the current tone; the arrows move; Escape closes, focus back on the emoji.
        const strip = () => document.querySelector<HTMLElement>('[data-slot="emoji-picker-tones"]');
        const label = () => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName ?? "nothing";
        const settle = async () => act(async () => void (await tick(), await tick()));
        if (grin) {
          await act(async () => grin.focus());
          await press("F10", { shiftKey: true });
          await settle();
          if (strip()) found.keys.add("emoji-picker/web: Shift+F10 on an emoji that takes no tone opens tones");
        }
        if (thumbs) {
          await act(async () => thumbs.focus());
          const ev = await press("F10", { shiftKey: true });
          await settle();
          const menu = strip();
          if (!menu || !ev.defaultPrevented) found.keys.add("emoji-picker/web: Shift+F10 on a marked emoji does not open its tones");
          else {
            if (menu.getAttribute("role") !== "menu" || menu.getAttribute("aria-label") !== "Skin tones for thumbs up") found.keys.add(`emoji-picker/web: an emoji's tones are not a menu named for it (${menu.getAttribute("role")}, ${menu.getAttribute("aria-label")})`);
            const options = Array.from(menu.querySelectorAll<HTMLElement>('[data-slot="emoji-picker-tones-option"]'));
            const checked = options.filter((o) => o.getAttribute("role") === "menuitemradio" && o.getAttribute("aria-checked") === "true");
            if (options.length !== 6 || checked.length !== 1 || checked[0]!.getAttribute("aria-label") !== "Dark skin tone") found.keys.add(`emoji-picker/web: an emoji's tones are not six radio items with the picker's tone checked (${options.length}, ${checked.map((o) => o.getAttribute("aria-label")).join(", ")})`);
            if (document.activeElement !== checked[0]) found.keys.add(`emoji-picker/web: opening an emoji's tones does not move focus to the current tone (${label()})`);
            if (options[1]?.textContent !== "👍\u{1F3FB}") found.keys.add(`emoji-picker/web: an emoji's tones do not draw it in each tone (${options.map((o) => o.textContent).join(" ")})`);
            await press("ArrowLeft");
            if (label() !== "Medium-dark skin tone") found.keys.add(`emoji-picker/web: ArrowLeft in an emoji's tones does not move to the previous tone (${label()})`);
            await press("Escape");
            await settle();
            if (strip()) found.keys.add("emoji-picker/web: Escape does not close an emoji's tones");
            if (document.activeElement !== thumbs) found.keys.add(`emoji-picker/web: closing an emoji's tones does not give focus back to the emoji (${label()})`);
          }
          // A right-click opens them too (the browser's menu kept away); picking a tone reports the emoji in it and makes it the picker's.
          const right = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
          await act(async () => void thumbs.dispatchEvent(right));
          await settle();
          const medium = strip()?.querySelector<HTMLElement>('[aria-label="Medium skin tone"]');
          if (!medium || !right.defaultPrevented) found.keys.add("emoji-picker/web: a right-click on a marked emoji does not open its tones");
          else {
            const before = picked.length;
            await act(async () => medium.click());
            await settle();
            if (picked.length !== before + 1 || picked[picked.length - 1] !== "👍\u{1F3FD}") found.keys.add(`emoji-picker/web: picking medium in an emoji's tones reports ${picked.slice(before).join(", ") || "nothing"}, not the thumbs up in medium`);
            if (strip()) found.keys.add("emoji-picker/web: picking a tone does not close an emoji's tones");
            if (!thumbs.textContent?.startsWith("👍\u{1F3FD}")) found.keys.add(`emoji-picker/web: picking a tone does not redraw the grid in it (${thumbs.textContent})`);
            await act(async () => thumbs.click());
            if (picked[picked.length - 1] !== "👍\u{1F3FD}") found.keys.add(`emoji-picker/web: after a tone is picked, a click reports ${picked[picked.length - 1] ?? "nothing"}, not the emoji in it`);
          }
          // A long press opens them, and the click its release makes does not also pick the emoji.
          const before = picked.length;
          await act(async () => void thumbs.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "touch" })));
          await act(async () => new Promise((done) => setTimeout(done, 520)));
          if (!strip()) found.keys.add("emoji-picker/web: a long press on a marked emoji does not open its tones");
          await act(async () => void thumbs.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, button: 0, pointerType: "touch" })));
          await act(async () => thumbs.click());
          if (picked.length !== before) found.keys.add(`emoji-picker/web: the release of a long press also picks the emoji (${picked.slice(before).join(", ")})`);
          await act(async () => (document.activeElement as HTMLElement | null)?.focus());
          await press("Escape");
          await settle();
          if (strip()) found.keys.add("emoji-picker/web: Escape does not close tones a long press opened");
          await act(async () => thumbs.click());
          if (picked.length !== before + 1) found.keys.add("emoji-picker/web: after a long press, the next click does not pick the emoji");
        }
      }
      await alone.done();
    }
    if (want("command")) {
      drawn.add("command");
      const E = createElement;
      const chosen: string[] = [];
      const opens: boolean[] = [];
      const Host = () => {
        const [open, setOpen] = useState(false);
        return E(
          "div",
          null,
          E("button", { type: "button", "data-probe": "opener", onClick: () => setOpen(true) }, "Open palette"),
          E(
            Kit.CommandDialog,
            { open, onOpenChange: (next: boolean) => (opens.push(next), setOpen(next)), shouldFilter: false },
            E(Kit.CommandInput, { placeholder: "Search" }),
            E(
              Kit.CommandList,
              null,
              E(Kit.CommandGroup, { heading: "Channels" }, E(Kit.CommandItem, { value: "a", onSelect: (v: string) => (chosen.push(v), setOpen(false)) }, "release-train"), E(Kit.CommandItem, { value: "b", onSelect: (v: string) => chosen.push(v) }, "platform-eng")),
            ),
          ),
        );
      };
      const m = await mountWeb(E(Host));
      const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 30))));
      await act(async () => m.host.querySelector<HTMLElement>('[data-probe="opener"]')?.focus());
      await act(async () => m.host.querySelector<HTMLElement>('[data-probe="opener"]')?.click());
      await settle();
      const modal = document.querySelector<HTMLElement>('[aria-modal="true"]');
      const field = modal?.querySelector<HTMLInputElement>("input");
      const items = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
      const on = () => items().findIndex((el) => el.getAttribute("data-selected") === "true");
      if (!modal || !field || items().length !== 2) found.keys.add("command/web: no palette drawn in the keys probe");
      else {
        if (on() !== 0) found.keys.add(`command/web: the first result is not highlighted (${on()})`);
        for (const leak of await trapLeaks(modal, field)) found.keys.add(`command/web: ${leak}`);
        await act(async () => field.focus());
        await press("ArrowDown");
        if (on() !== 1) found.keys.add("command/web: ↓ does not move the highlight to the second result");
        if (document.activeElement !== field) found.keys.add("command/web: the arrows take focus off the field");
        await press("ArrowUp");
        if (on() !== 0) found.keys.add("command/web: ↑ does not move the highlight back");
        if (!/ESC/.test(modal.textContent ?? "")) found.keys.add("command/web: the field's key cap does not read ESC");
        await act(async () => {
          const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
          set.call(field, "rel");
          field.dispatchEvent(new Event("input", { bubbles: true }));
        });
        await press("Escape");
        await settle();
        if (field.value !== "" || opens.length) found.keys.add("command/web: Esc with text does not clear the field first");
        await press("Enter");
        await settle();
        if (chosen.join() !== "a") found.keys.add(`command/web: Enter chose ${chosen.join() || "nothing"}, not the highlighted row`);
        const opener = m.host.querySelector<HTMLElement>('[data-probe="opener"]');
        if (document.querySelector('[data-slot="command-dialog-content"]')) found.keys.add("command/web: the palette stays after the app closed it");
        else if (document.activeElement !== opener) found.keys.add(`command/web: closing the palette leaves focus on ${document.activeElement?.tagName.toLowerCase() ?? "nothing"}, not the opener`);
      }
      await m.done();
    }
    // A single ToggleGroup is a radiogroup: the arrow keys choose the segment they land on (selection follows focus), and skip a disabled one. A
    // multiple group only moves focus. 1.2's SegmentedControl chose on arrows; Radix's roving focus alone does not.
    if (want("toggle-group")) {
      drawn.add("toggle-group");
      const E = createElement;
      const single: string[] = [];
      const multiple: string[][] = [];
      const items = (names: string[]) => names.map((n) => E(Kit.ToggleGroupItem, { key: n, value: n, disabled: n === "c" }, n));
      const m = await mountWeb(
        E(
          "div",
          null,
          E(Kit.ToggleGroup, { type: "single", "aria-label": "Single", defaultValue: "a", onValueChange: ((v: string) => void single.push(v)) as never }, ...items(["a", "b", "c", "d"])),
          E(Kit.ToggleGroup, { type: "multiple", "aria-label": "Multiple", defaultValue: ["a"], onValueChange: ((v: string[]) => void multiple.push(v)) as never }, ...items(["a", "b", "d"])),
        ),
      );
      const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 80))));
      const group = (name: string) => m.host.querySelector<HTMLElement>(`[aria-label="${name}"]`);
      const segment = (name: string, text: string) => Array.from(group(name)?.querySelectorAll<HTMLElement>('[data-slot="toggle-group-item"]') ?? []).find((el) => el.textContent === text);
      const first = segment("Single", "a");
      if (!first) found.keys.add("toggle-group/web: no group drawn in the keys probe");
      else {
        await act(async () => first.focus());
        await press("ArrowRight");
        await settle();
        if (single.join() !== "b" || segment("Single", "b")?.getAttribute("data-state") !== "on") found.keys.add(`toggle-group/web: → in a single group chose ${single.join() || "nothing"}, not the next segment`);
        await press("ArrowRight");
        await settle();
        if (single.join() !== "b,d") found.keys.add(`toggle-group/web: → did not skip the disabled segment and choose the next (${single.join()})`);
        await press("Home");
        await settle();
        if (single.join() !== "b,d,a") found.keys.add(`toggle-group/web: Home did not choose the first segment (${single.join()})`);
        const other = segment("Multiple", "a");
        if (other) {
          await act(async () => other.focus());
          await press("ArrowRight");
          await settle();
          if (multiple.length) found.keys.add("toggle-group/web: an arrow key changed a multiple group's value");
        }
      }
      await m.done();
    }
    // Enter while an IME composes commits the candidate; plain Enter after it submits (the probe's control).
    const composing: [string, (spy: unknown[]) => ReturnType<typeof createElement>][] = [
      ["search-field", (spy) => createElement(Kit.SearchField, { placeholder: "Search messages", value: "デプロイ", onSubmit: () => spy.push(1) })],
      ["question-panel", (spy) => createElement(Kit.QuestionPanel, { title: "What should the release be called?", field: true, typed: "春のリリース", onSubmit: (a: string) => void spy.push(a) })],
    ];
    for (const [id, draw] of composing) {
      if (!want(id)) continue;
      drawn.add(id);
      const spy: unknown[] = [];
      const m = await mountWeb(draw(spy));
      const field = m.host.querySelector<HTMLElement>("input, textarea");
      if (!field) found.keys.add(`${id}/web: no field drawn in the IME probe`);
      else {
        await act(async () => field.focus());
        await press("Enter", { isComposing: true });
        if (spy.length) found.keys.add(`${id}/web: Enter during IME composition submits`);
        else if ((await press("Enter"), !spy.length)) found.keys.add(`${id}/web: Enter does not submit (the IME probe proves nothing)`);
      }
      await m.done();
    }
    // A DropdownMenu opens from its trigger's keys, the arrows and type-ahead move between rows (a disabled one is skipped), a link row takes Space as
    // every other row does, a sub-menu opens with → and closes with ←, Esc closes and gives focus back to the trigger, and a toggle reports its value.
    if (want("dropdown-menu")) {
      drawn.add("dropdown-menu");
      const E = createElement;
      const chosen: string[] = [];
      const opens: boolean[] = [];
      const toggles: boolean[] = [];
      const tree = E(
        Kit.DropdownMenu,
        { onOpenChange: (open: boolean) => void opens.push(open) },
        E(Kit.DropdownMenuTrigger, { asChild: true }, E("button", { type: "button" }, "More actions")),
        E(
          Kit.DropdownMenuContent,
          { "aria-label": "Message actions" },
          E(Kit.DropdownMenuItem, { onSelect: () => void chosen.push("Edit") }, "Edit message"),
          E(Kit.DropdownMenuItem, { disabled: true }, "Forward"),
          E(Kit.DropdownMenuItem, { onSelect: () => void chosen.push("Copy") }, "Copy link"),
          E(Kit.DropdownMenuItem, { asChild: true, onSelect: () => void chosen.push("Link") }, E("a", { href: "/channels/platform-eng" }, "Open in a new window")),
          E(Kit.DropdownMenuCheckboxItem, { checked: false, onCheckedChange: (on: boolean) => void toggles.push(on) }, "Show previews"),
          E(
            Kit.DropdownMenuSub,
            null,
            E(Kit.DropdownMenuSubTrigger, null, "Move to project"),
            E(Kit.DropdownMenuSubContent, null, E(Kit.DropdownMenuItem, null, "Atlas onboarding")),
          ),
        ),
      );
      const m = await mountWeb(tree);
      const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 30))));
      const trigger = m.host.querySelector<HTMLElement>("button");
      const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]'));
      const label = (el: Element | null) => el?.textContent ?? "nothing";
      if (!trigger) found.keys.add("dropdown-menu/web: no trigger drawn in the keys probe");
      else {
        await act(async () => trigger.focus());
        await press("ArrowDown");
        await settle();
        if (!document.querySelector('[data-slot="dropdown-menu-content"]')) found.keys.add("dropdown-menu/web: ↓ on the trigger does not open the menu");
        else {
          if (trigger.getAttribute("aria-expanded") !== "true") found.keys.add("dropdown-menu/web: the open trigger is not aria-expanded");
          if (rows().length < 5) found.keys.add(`dropdown-menu/web: ${rows().length} rows drawn in the keys probe, not 5`);
          if (!document.activeElement || label(document.activeElement) !== "Edit message") found.keys.add(`dropdown-menu/web: opening from the keyboard focuses ${label(document.activeElement)}, not the first row`);
          // Space on a link row, before anything is typed (a letter typed ahead keeps Space for the search a second): it clicks the link, as Enter does.
          const anchor = rows().map((r) => (r.tagName === "A" ? r : r.querySelector("a"))).find(Boolean) as HTMLElement | undefined;
          if (!anchor) found.keys.add("dropdown-menu/web: no link row drawn in the Space probe");
          else {
            let clicks = 0;
            anchor.addEventListener("click", (e) => {
              e.preventDefault();
              clicks++;
            });
            await act(async () => anchor.focus());
            await press(" ");
            await settle();
            if (clicks !== 1) found.keys.add(`dropdown-menu/web: Space on a link row clicks it ${clicks} times, not once`);
          }
          // Radix moves focus a tick after the key (a timer), so each key is let settle.
          const go = async (key: string) => {
            await press(key);
            await settle();
          };
          await act(async () => rows()[0]!.focus());
          await go("ArrowDown");
          if (label(document.activeElement) !== "Copy link") found.keys.add(`dropdown-menu/web: ↓ from the first row reaches ${label(document.activeElement)}, not Copy link (the disabled row is skipped)`);
          await go("ArrowUp");
          await go("ArrowUp");
          if (label(document.activeElement) !== "Move to project") found.keys.add(`dropdown-menu/web: ↑ from the first row reaches ${label(document.activeElement)}, not the last row`);
          await go("Home");
          await go("c");
          if (label(document.activeElement) !== "Copy link") found.keys.add(`dropdown-menu/web: typing c reaches ${label(document.activeElement)}, not Copy link`);
        }
      }
      await m.done();
      // → opens a sub-menu and ← closes it; Esc closes the menu and focus goes back to the trigger; a toggle reports the value it moves to.
      const t = await mountWeb(tree);
      const trigger2 = t.host.querySelector<HTMLElement>("button");
      if (trigger2) {
        await act(async () => trigger2.focus());
        await press("Enter");
        await settle();
        const sub = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find((r) => r.textContent === "Move to project");
        if (!sub) found.keys.add("dropdown-menu/web: no sub-menu row drawn in the submenu probe");
        else {
          await act(async () => sub.focus());
          await press("ArrowRight");
          await settle();
          if (!document.querySelector('[data-slot="dropdown-menu-sub-content"]')) found.keys.add("dropdown-menu/web: → on a sub-menu row does not open it");
          else {
            await press("ArrowLeft");
            await settle();
            if (document.querySelector('[data-slot="dropdown-menu-sub-content"]')) found.keys.add("dropdown-menu/web: ← inside a sub-menu does not close it");
            if (document.activeElement !== sub) found.keys.add(`dropdown-menu/web: ← leaves focus on ${label(document.activeElement)}, not the sub-menu's row`);
          }
        }
        const check = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'))[0];
        if (!check) found.keys.add("dropdown-menu/web: no toggle row drawn in the toggle probe");
        else {
          await act(async () => check.focus());
          await press("Enter");
          await settle();
          if (toggles.join() !== "true") found.keys.add(`dropdown-menu/web: choosing a toggle called onCheckedChange(${toggles.join() || "nothing"}), not (true)`);
        }
        await act(async () => trigger2.click());
        await settle();
        if (!document.querySelector('[data-slot="dropdown-menu-content"]')) {
          await act(async () => trigger2.focus());
          await press("Enter");
          await settle();
        }
        await press("Escape");
        await settle();
        if (document.querySelector('[data-slot="dropdown-menu-content"]')) found.keys.add("dropdown-menu/web: Esc does not close the menu");
        if (document.activeElement !== trigger2) found.keys.add(`dropdown-menu/web: Esc leaves focus on ${label(document.activeElement)}, not the trigger`);
        if (opens[0] !== true || opens.at(-1) !== false) found.keys.add(`dropdown-menu/web: onOpenChange was called with ${opens.join() || "nothing"}, not true first and false last`);
      }
      await t.done();
    }
    // A ContextMenu opens at a right-click, the arrows move between the quick reactions and the rows (a disabled row is skipped, as Radix does), ← →
    // move across the reactions, Esc closes and gives focus back, and the + reports itself with a real onSelect.
    if (want("context-menu")) {
      drawn.add("context-menu");
      const E = createElement;
      const chosen: string[] = [];
      const opens: boolean[] = [];
      const menu = (props: Record<string, unknown>) =>
        E(
          Kit.ContextMenu,
          { onOpenChange: (open: boolean) => void opens.push(open), ...props },
          E(Kit.ContextMenuTrigger, { asChild: true }, E("button", { type: "button" }, "Message")),
          E(
            Kit.ContextMenuContent,
            { "aria-label": "Message actions" },
            E(
              Kit.ContextMenuReactions,
              null,
              E(Kit.ContextMenuReaction, { emoji: "👍", picked: true, onSelect: () => void chosen.push("👍") }),
              E(Kit.ContextMenuReaction, { emoji: "🎉", onSelect: () => void chosen.push("🎉") }),
              E(Kit.ContextMenuReactionMore, { onSelect: () => void chosen.push("more") }),
            ),
            E(Kit.ContextMenuSeparator),
            E(Kit.ContextMenuItem, { onSelect: () => void chosen.push("Reply") }, "Reply in thread"),
            E(Kit.ContextMenuItem, { disabled: true }, "Edit message"),
            E(Kit.ContextMenuItem, { onSelect: () => void chosen.push("Copy") }, "Copy text"),
          ),
        );
      const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 30))));
      const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]'));
      const label = (el: Element | null) => el?.getAttribute("aria-label") ?? el?.textContent ?? "nothing";
      for (const mode of ["pointer", "held open"]) {
        chosen.length = 0;
        opens.length = 0;
        const m = await mountWeb(menu(mode === "held open" ? { defaultOpen: true } : {}));
        const trigger = m.host.querySelector<HTMLElement>("button, [data-slot='context-menu-trigger']");
        const at = `context-menu/web (${mode})`;
        if (mode === "pointer" && trigger) {
          await act(async () => void trigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20, button: 2 })));
          await settle();
        }
        const all = rows();
        if (all.length !== 6) found.keys.add(`${at}: ${all.length} items drawn, not 6 (the reactions, the + and three rows)`);
        else {
          const [one, two, more, reply, , copy] = all;
          if (!document.querySelector('[role="group"][aria-label="Quick reactions"]')) found.keys.add(`${at}: no group of quick reactions`);
          if (one!.getAttribute("aria-checked") !== "true" || two!.getAttribute("aria-checked") !== "false") found.keys.add(`${at}: the reactions do not say which is the person's own`);
          await act(async () => one!.focus());
          await press("ArrowRight");
          if (document.activeElement !== two) found.keys.add(`${at}: → does not move across the quick reactions (on ${label(document.activeElement)})`);
          await press("ArrowLeft");
          if (document.activeElement !== one) found.keys.add(`${at}: ← does not move back across the quick reactions`);
          await act(async () => reply!.focus());
          await press("ArrowUp");
          await settle();
          if (document.activeElement !== more) found.keys.add(`${at}: ↑ from the first row does not reach the quick reactions (on ${label(document.activeElement)})`);
          await act(async () => reply!.focus());
          await press("ArrowDown");
          await settle();
          if (document.activeElement !== copy) found.keys.add(`${at}: ↓ does not skip the disabled row (on ${label(document.activeElement)})`);
          await act(async () => more!.click());
          await settle();
          if (chosen.join() !== "more") found.keys.add(`${at}: + does not call onSelect (${chosen.join() || "nothing"})`);
          if (opens.at(-1) !== false && mode === "pointer") found.keys.add(`${at}: choosing the + does not close the menu`);
        }
        await m.done();
      }
    }
    // A Menubar: ← → move across the triggers, ↓ opens a menu and focuses its first row, → in a menu opens the next one, Esc closes and gives focus back.
    if (want("menubar")) {
      drawn.add("menubar");
      const E = createElement;
      const values: string[] = [];
      const m = await mountWeb(
        E(
          Kit.Menubar,
          { "aria-label": "Application", onValueChange: (v: string) => void values.push(v) },
          E(Kit.MenubarMenu, { value: "file" }, E(Kit.MenubarTrigger, null, "File"), E(Kit.MenubarContent, null, E(Kit.MenubarItem, null, "New channel"), E(Kit.MenubarItem, null, "Quit"))),
          E(Kit.MenubarMenu, { value: "edit" }, E(Kit.MenubarTrigger, null, "Edit"), E(Kit.MenubarContent, null, E(Kit.MenubarItem, null, "Undo"), E(Kit.MenubarItem, null, "Redo"))),
        ),
      );
      const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 30))));
      const triggers = Array.from(m.host.querySelectorAll<HTMLElement>('[role="menuitem"][aria-haspopup="menu"]'));
      const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[data-slot="menubar-item"]'));
      if (triggers.length !== 2 || !m.host.querySelector('[role="menubar"]')) found.keys.add("menubar/web: no bar of two triggers drawn in the keys probe");
      else {
        await act(async () => triggers[0]!.focus());
        await press("ArrowRight");
        await settle();
        if (document.activeElement !== triggers[1]) found.keys.add("menubar/web: → does not move to the next trigger");
        await press("ArrowLeft");
        await settle();
        if (document.activeElement !== triggers[0]) found.keys.add("menubar/web: ← does not move back to the first trigger");
        await press("ArrowDown");
        await settle();
        if (!document.querySelector('[data-slot="menubar-content"]')) found.keys.add("menubar/web: ↓ on a trigger does not open its menu");
        else {
          if (triggers[0]!.getAttribute("aria-expanded") !== "true") found.keys.add("menubar/web: the open trigger is not aria-expanded");
          if (document.activeElement !== rows()[0]) found.keys.add(`menubar/web: opening focuses ${document.activeElement?.textContent ?? "nothing"}, not the first row`);
          await press("ArrowRight");
          await settle();
          if (values.at(-1) !== "edit") found.keys.add(`menubar/web: → in a menu does not open the next one (${values.join() || "nothing"})`);
          await press("Escape");
          await settle();
          if (document.querySelector('[data-slot="menubar-content"]')) found.keys.add("menubar/web: Esc does not close the menu");
          if (!document.activeElement || !triggers.includes(document.activeElement as HTMLElement)) found.keys.add("menubar/web: Esc leaves focus off the triggers");
        }
      }
      await m.done();
    }
    // A Resizable's handle: a separator in the tab order that the arrow keys move (← → between side-by-side panels, ↑ ↓ between stacked ones),
    // Home and End take to the ends, and every move is reported by onLayout and by aria-valuenow.
    if (want("resizable")) {
      drawn.add("resizable");
      const E = createElement;
      // The library reads its group element from a ref at render time, so a browser draws it a second time (the layout settling) before its handles
      // are wired; happy-dom's first draw is the only one, so the group is drawn twice here.
      const Twice = ({ children }: { children: ReactNode }) => {
        const [tick, again] = useState(0);
        useEffect(() => again(1), []);
        return cloneElement(children as ReactElement<Record<string, unknown>>, { "data-tick": tick });
      };
      // The library measures the group's box (0 in happy-dom): 600 by 300.
      const measuredBox = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function (this: Element) {
        const r = this.hasAttribute("data-panel-group") ? { x: 0, y: 0, left: 0, top: 0, width: 600, height: 300, right: 600, bottom: 300, toJSON: () => ({}) } : measuredBox.call(this);
        return r as DOMRect;
      };
      for (const direction of ["horizontal", "vertical"] as const) {
        const at = `resizable/web (${direction})`;
        const layouts: number[][] = [];
        const m = await mountWeb(
          E(
            Twice,
            null,
          E(
            Kit.ResizablePanelGroup,
            { direction, id: `probe-${direction}`, onLayout: (sizes: number[]) => void layouts.push(sizes) },
            E(Kit.ResizablePanel, { id: `list-${direction}`, order: 1, defaultSize: 40, minSize: 20, maxSize: 80 }, "List"),
            E(Kit.ResizableHandle, { id: `handle-${direction}`, withHandle: true, "aria-label": "Resize the list" }),
            E(Kit.ResizablePanel, { id: `reading-${direction}`, order: 2, defaultSize: 60, minSize: 20 }, "Reading pane"),
          ),
          ),
        );
        const handle = m.host.querySelector<HTMLElement>('[data-slot="resizable-handle"]');
        const value = () => Number(handle?.getAttribute("aria-valuenow"));
        if (!handle || handle.getAttribute("role") !== "separator") found.keys.add(`${at}: no separator drawn for the handle`);
        else if (handle.tabIndex < 0) found.keys.add(`${at}: the handle is not in the tab order`);
        else {
          const [more, less] = direction === "horizontal" ? ["ArrowRight", "ArrowLeft"] : ["ArrowDown", "ArrowUp"];
          await act(async () => handle.focus());
          const first = value();
          await press(more!);
          if (!(value() > first)) found.keys.add(`${at}: ${more} does not move the line towards the end (${first} to ${value()})`);
          const moved = value();
          await press(less!);
          if (!(value() < moved)) found.keys.add(`${at}: ${less} does not move the line back (${moved} to ${value()})`);
          await press("End");
          if (value() !== 80) found.keys.add(`${at}: End does not take the line to the most the panel allows (${value()}, not 80)`);
          await press("Home");
          if (value() !== 20) found.keys.add(`${at}: Home does not take the line to the least the panel allows (${value()}, not 20)`);
          if (!layouts.length) found.keys.add(`${at}: the keys moved the line without onLayout being called`);
          if (handle.getAttribute("aria-label") !== "Resize the list") found.keys.add(`${at}: the handle does not keep the product's aria-label`);
        }
        await m.done();
      }
      Element.prototype.getBoundingClientRect = measuredBox;
    }
    // A Carousel: ← → (↑ ↓ vertically) while focus is inside move the slide, each move is said through the announcer, the buttons stop at the
    // ends, and a field inside a slide keeps its arrows. Embla measures, so the happy-dom boxes it reads are given sizes here.
    if (want("carousel")) {
      drawn.add("carousel");
      const E = createElement;
      // Embla reads `offsetLeft` / `offsetTop` / `offsetWidth` / `offsetHeight`, which are 0 in happy-dom: three slides of 300 by 100 in a viewport of the same.
      const names = ["offsetLeft", "offsetTop", "offsetWidth", "offsetHeight"] as const;
      const originals = names.map((n) => Object.getOwnPropertyDescriptor(HTMLElement.prototype, n));
      const box = (el: HTMLElement) => {
        const slot = el.getAttribute("data-slot");
        const vertical = !!el.closest('[data-orientation="vertical"]');
        if (slot === "carousel-viewport") return { offsetLeft: 0, offsetTop: 0, offsetWidth: 300, offsetHeight: 100 };
        // The track is as big as the viewport (a flex row that overflows it), which is what embla takes for the view's size.
        if (slot === "carousel-content") return { offsetLeft: 0, offsetTop: 0, offsetWidth: 300, offsetHeight: 100 };
        if (slot === "carousel-item") {
          const i = Array.from(el.parentElement!.children).indexOf(el);
          return vertical ? { offsetLeft: 0, offsetTop: i * 100, offsetWidth: 300, offsetHeight: 100 } : { offsetLeft: i * 300, offsetTop: 0, offsetWidth: 300, offsetHeight: 100 };
        }
        return { offsetLeft: 0, offsetTop: 0, offsetWidth: 0, offsetHeight: 0 };
      };
      for (const n of names) Object.defineProperty(HTMLElement.prototype, n, { configurable: true, get(this: HTMLElement) { return box(this)[n]; } });
      // It also reads the last slide's `margin-end` as a number; a browser says "0px" where happy-dom says nothing.
      const computed = window.getComputedStyle;
      window.getComputedStyle = ((el: Element, pseudo?: string | null) => {
        const cs = computed.call(window, el, pseudo);
        return new Proxy(cs, {
          get: (target, key) => (key === "getPropertyValue" ? (name: string) => target.getPropertyValue(name) || (/^margin-/.test(name) ? "0px" : "") : typeof Reflect.get(target, key) === "function" ? (Reflect.get(target, key) as () => unknown).bind(target) : Reflect.get(target, key)),
        });
      }) as typeof window.getComputedStyle;
      try {
        for (const orientation of ["horizontal", "vertical"] as const) {
          const at = `carousel/web (${orientation})`;
          const changed: number[] = [];
          const m = await mountWeb(
            E(
              "div",
              { "data-orientation": orientation },
              E(
                Kit.Carousel,
                { orientation, "aria-label": "Attachments", onSlideChange: (i: number) => void changed.push(i) },
                E(Kit.CarouselContent, null, E(Kit.CarouselItem, null, E("input", { "aria-label": "Caption" })), E(Kit.CarouselItem, null, "Two"), E(Kit.CarouselItem, null, "Three")),
                E(Kit.CarouselPrevious, null),
                E(Kit.CarouselNext, null),
              ),
            ),
          );
          const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 60))));
          await settle();
          const prev = m.host.querySelector<HTMLButtonElement>('[data-slot="carousel-previous"]');
          const next = m.host.querySelector<HTMLButtonElement>('[data-slot="carousel-next"]');
          const said = () => document.querySelector('[data-af-announcer="polite"]')?.textContent ?? "";
          const root = m.host.querySelector('[data-slot="carousel"]');
          if (!prev || !next || root?.getAttribute("role") !== "region" || root.getAttribute("aria-roledescription") !== "carousel") found.keys.add(`${at}: no region with a Previous and a Next button`);
          else if (m.host.querySelectorAll('[role="group"][aria-roledescription="slide"]').length !== 3) found.keys.add(`${at}: the slides are not three groups named slide`);
          else {
            const [forward, back] = orientation === "horizontal" ? ["ArrowRight", "ArrowLeft"] : ["ArrowDown", "ArrowUp"];
            if (!prev.disabled) found.keys.add(`${at}: Previous is not disabled on the first slide`);
            if (next.disabled) found.keys.add(`${at}: Next is disabled on the first of three slides`);
            else {
              await act(async () => next.focus());
              await press(forward!);
              await settle();
              if (changed.at(-1) !== 1) found.keys.add(`${at}: ${forward} does not go to the second slide (onSlideChange: ${changed.join() || "never"})`);
              if (!/Slide 2 of 3/.test(said())) found.keys.add(`${at}: the second slide is not announced (said: "${said()}")`);
              if (prev.disabled) found.keys.add(`${at}: Previous is still disabled on the second slide`);
              await press(back!);
              await settle();
              if (changed.at(-1) !== 0) found.keys.add(`${at}: ${back} does not go back to the first slide (onSlideChange: ${changed.join()})`);
              // A field in a slide keeps its arrows.
              const field = m.host.querySelector<HTMLInputElement>("input");
              const before = changed.length;
              await act(async () => field!.focus());
              const ev = await press(forward!);
              await settle();
              if (ev.defaultPrevented || changed.length !== before) found.keys.add(`${at}: ${forward} in a field inside a slide moves the carousel`);
            }
            for (const l of m.host.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]')) found.keys.add(`${at}: the carousel draws a live region of its own (${l.tagName})`);
          }
          await m.done();
        }
      } finally {
        window.getComputedStyle = computed;
        names.forEach((n, i) => (originals[i] ? Object.defineProperty(HTMLElement.prototype, n, originals[i]!) : delete (HTMLElement.prototype as unknown as Record<string, unknown>)[n]));
      }
    }
    // A click inside a layer opened from the panel (an inner modal Dialog) is not a press on the popover's trigger.
    if (want("popover")) {
      drawn.add("popover");
      const changes: unknown[] = [];
      const inner = createElement(Kit.Dialog, { open: true },
        createElement(Kit.DialogContent, null, createElement(Kit.DialogHeader, null, createElement(Kit.DialogTitle, null, "Save this filter"), createElement(Kit.DialogDescription, null, "Name it to find it again."))));
      const m = await mountWeb(
        createElement(Kit.Popover, { open: true, onOpenChange: (open: boolean) => void changes.push(open) },
          createElement(Kit.PopoverTrigger, { asChild: true }, createElement("button", { type: "button" }, "Filters")),
          createElement(Kit.PopoverContent, { "aria-label": "Filters" }, inner)),
      );
      const dialog = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]')).find((el) => el.getAttribute("aria-modal") === "true");
      if (!dialog) found.keys.add("popover/web: no inner modal Dialog drawn in the nested-layer probe");
      else {
        await act(async () => dialog.click());
        if (changes.length) found.keys.add(`popover/web: a click inside a Dialog opened from the panel calls onOpenChange(${String(changes[0])})`);
      }
      await m.done();
      // The trigger opens the panel, Esc closes it and focus goes back to the trigger; a panel hung from an anchor (no trigger) opens with `open`.
      const reports: boolean[] = [];
      const t = await mountWeb(
        createElement(Kit.Popover, { onOpenChange: (open: boolean) => void reports.push(open) },
          createElement(Kit.PopoverTrigger, { asChild: true }, createElement("button", { type: "button" }, "Filters")),
          createElement(Kit.PopoverContent, { "aria-label": "Filters" }, createElement("button", { type: "button" }, "Apply"))),
      );
      const trigger = Array.from(t.host.querySelectorAll<HTMLElement>("button")).find((b) => b.textContent === "Filters");
      if (!trigger) found.keys.add("popover/web: no trigger drawn in the Esc probe");
      else {
        await act(async () => trigger.click());
        if (!document.querySelector('[data-slot="popover-content"]')) found.keys.add("popover/web: a press on the trigger does not open the panel");
        else {
          if (trigger.getAttribute("aria-expanded") !== "true") found.keys.add("popover/web: the open trigger is not aria-expanded");
          await press("Escape");
          await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
          if (document.querySelector('[data-slot="popover-content"]')) found.keys.add("popover/web: Esc does not close the panel");
          if (document.activeElement !== trigger) found.keys.add("popover/web: Esc leaves focus off the trigger");
          if (reports.join() !== "true,false") found.keys.add(`popover/web: onOpenChange was called with ${reports.join() || "nothing"}, not true then false`);
        }
      }
      await t.done();
      const a = await mountWeb(
        createElement(Kit.Popover, { open: true },
          createElement(Kit.PopoverAnchor, null, createElement("span", null, "Actions")),
          createElement(Kit.PopoverContent, null, createElement("span", null, "React with"))),
      );
      if (!document.querySelector('[data-slot="popover-anchor"]') || !document.querySelector('[data-slot="popover-content"]')) found.keys.add("popover/web: a panel with an anchor and no trigger does not draw when open");
      await a.done();
    }
    // A tooltip opens on keyboard focus and closes on Esc without moving focus.
    if (want("tooltip")) {
      drawn.add("tooltip");
      const m = await mountWeb(
        createElement(Kit.Tooltip, null,
          createElement(Kit.TooltipTrigger, { asChild: true }, createElement("button", { type: "button" }, "Mute")),
          createElement(Kit.TooltipContent, null, "Mute notifications")),
      );
      const trigger = m.host.querySelector<HTMLElement>("button");
      if (!trigger) found.keys.add("tooltip/web: no trigger drawn in the focus probe");
      else {
        await act(async () => trigger.focus());
        const bubble = () => document.querySelector('[data-slot="tooltip-content"]');
        if (!bubble()) found.keys.add("tooltip/web: keyboard focus does not open the bubble");
        else {
          if (!trigger.getAttribute("aria-describedby")) found.keys.add("tooltip/web: the open trigger is not aria-describedby the bubble");
          await press("Escape");
          if (bubble()) found.keys.add("tooltip/web: Esc does not close the bubble");
          if (document.activeElement !== trigger) found.keys.add("tooltip/web: Esc moves focus off the trigger");
        }
        await act(async () => trigger.blur());
      }
      await m.done();
    }
    // A hover card opens on keyboard focus, and Esc closes it; with focus inside the card, focus goes back to the trigger.
    if (want("hover-card")) {
      drawn.add("hover-card");
      const m = await mountWeb(
        createElement(Kit.HoverCard, null,
          createElement(Kit.HoverCardTrigger, { asChild: true }, createElement("a", { href: "#kenji" }, "Kenji Watanabe")),
          createElement(Kit.HoverCardContent, { "aria-label": "Kenji Watanabe" }, createElement("button", { type: "button" }, "Message"))),
      );
      const trigger = m.host.querySelector<HTMLElement>("a");
      if (!trigger) found.keys.add("hover-card/web: no trigger drawn in the focus probe");
      else {
        await act(async () => trigger.focus());
        const card = () => document.querySelector<HTMLElement>('[data-slot="hover-card-content"]');
        if (!card()) found.keys.add("hover-card/web: keyboard focus does not open the card");
        else {
          const message = card()!.querySelector<HTMLElement>("button");
          await act(async () => message?.focus());
          await press("Escape");
          if (card()) found.keys.add("hover-card/web: Esc does not close the card");
          await act(async () => void 0);
          if (document.activeElement !== trigger) found.keys.add("hover-card/web: Esc from inside the card does not give focus back to the trigger");
        }
      }
      await m.done();
    }
    // A press on the scrim closes only with the primary button, down and up on the scrim (L15); Esc closes; neither while the dialog must be
    // answered. Both dialogs: each draws its own scrim around its panel.
    const scrimProbe = async (id: "dialog" | "alert-dialog", draw: (props: { dismissible: boolean; onOpenChange: (open: boolean) => void }) => ReturnType<typeof createElement>) => {
      drawn.add(id);
      for (const dismissible of [true, false]) {
        const closes: boolean[] = [];
        const m = await mountWeb(draw({ dismissible, onOpenChange: (open) => void (open || closes.push(open)) }));
        const panel = Array.from(document.querySelectorAll<HTMLElement>('[aria-modal="true"]')).at(-1);
        const scrim = panel?.closest<HTMLElement>(`[data-slot="${id}-overlay"]`);
        if (!panel || !scrim) found.keys.add(`${id}/web: no scrim drawn in the scrim-press probe`);
        else {
          const fire = async (el: HTMLElement, type: string, button: number) => act(async () => void el.dispatchEvent(new PointerEvent(type, { bubbles: true, button, pointerId: 1, pointerType: "mouse" })));
          await fire(scrim, "pointerdown", 2);
          await fire(scrim, "pointerup", 2);
          if (closes.length) found.keys.add(`${id}/web: a right-click on the scrim closes`);
          await fire(scrim, "pointerdown", 0);
          await fire(panel, "pointerup", 0);
          if (closes.length) found.keys.add(`${id}/web: a press from the scrim that ends in the panel closes`);
          await fire(scrim, "pointerdown", 0);
          await fire(scrim, "pointerup", 0);
          if (dismissible && closes.length !== 1) found.keys.add(`${id}/web: a primary press on the scrim does not close`);
          if (!dismissible && closes.length) found.keys.add(`${id}/web: a press on the scrim closes one that must be answered`);
          const before = closes.length;
          if (!panel.contains(document.activeElement)) await act(async () => panel.focus());
          await press("Escape");
          if (dismissible && closes.length !== before + 1) found.keys.add(`${id}/web: Escape does not close`);
          if (!dismissible && closes.length !== before) found.keys.add(`${id}/web: Escape closes one that must be answered`);
        }
        await m.done();
      }
    };
    if (want("dialog"))
      await scrimProbe("dialog", ({ dismissible, onOpenChange }) =>
        createElement(Kit.Dialog, { open: true, onOpenChange },
          createElement(Kit.DialogContent, { dismissible }, createElement(Kit.DialogHeader, null, createElement(Kit.DialogTitle, null, "Move AF-1182"), createElement(Kit.DialogDescription, null, "Pick a project.")))),
      );
    if (want("alert-dialog"))
      await scrimProbe("alert-dialog", ({ dismissible, onOpenChange }) =>
        createElement(Kit.AlertDialog, { open: true, onOpenChange },
          createElement(Kit.AlertDialogContent, { dismissible },
            createElement(Kit.AlertDialogHeader, null, createElement(Kit.AlertDialogTitle, null, "Delete this task?")),
            createElement(Kit.AlertDialogFooter, null, createElement(Kit.AlertDialogCancel, null, "Cancel"), createElement(Kit.AlertDialogAction, { variant: "destructive" }, "Delete task")))),
      );
    // A value no tab has chooses none, and Tab still reaches the strip (Radix's roving group is one tab stop).
    if (want("tabs")) {
      drawn.add("tabs");
      const m = await mountWeb(
        createElement(Kit.Tabs, { value: "thread" },
          createElement(Kit.TabsList, { "aria-label": "Shelf" },
            createElement(Kit.TabsTrigger, { value: "messages", disabled: true }, "Messages"),
            createElement(Kit.TabsTrigger, { value: "pinned" }, "Pinned"))),
      );
      const tabs = Array.from(m.host.querySelectorAll<HTMLElement>('[role="tab"]'));
      if (tabs.some((el) => el.getAttribute("aria-selected") === "true")) found.keys.add("tabs/web: a value no tab has selects a tab");
      const list = m.host.querySelector<HTMLElement>('[role="tablist"]')!;
      const stops = [list, ...tabs].filter((el) => el.tabIndex === 0);
      if (stops.length !== 1) found.keys.add("tabs/web: with none chosen, the strip is not one tab stop");
      await m.done();
    }
    // A navigation menu: ArrowRight moves along the row, ArrowDown on an open trigger moves into its panel, and Esc closes the panel.
    if (want("navigation-menu")) {
      drawn.add("navigation-menu");
      const changes: string[] = [];
      const m = await mountWeb(
        createElement(Kit.NavigationMenu, { value: "chat", viewport: false, onValueChange: (v: string) => void changes.push(v) },
          createElement(Kit.NavigationMenuList, null,
            createElement(Kit.NavigationMenuItem, { value: "chat" },
              createElement(Kit.NavigationMenuTrigger, null, "Chat"),
              createElement(Kit.NavigationMenuContent, null, createElement(Kit.NavigationMenuLink, { href: "#channels" }, "Channels"))),
            createElement(Kit.NavigationMenuItem, { value: "projects" },
              createElement(Kit.NavigationMenuTrigger, null, "Projects"),
              createElement(Kit.NavigationMenuContent, null, createElement(Kit.NavigationMenuLink, { href: "#board" }, "Board"))),
            createElement(Kit.NavigationMenuItem, null, createElement(Kit.NavigationMenuLink, { href: "#inbox" }, "Inbox")))),
      );
      const triggers = Array.from(m.host.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"]'));
      if (triggers.length !== 2) found.keys.add("navigation-menu/web: the triggers are not drawn in the keys probe");
      else {
        // Radix moves focus along the row in a timeout (so the key does not also act on the next entry): wait one task after each key.
        const settle = () => act(async () => void (await new Promise((done) => setTimeout(done, 0))));
        await act(async () => triggers[0]!.focus());
        await press("ArrowRight");
        await settle();
        if (document.activeElement !== triggers[1]) found.keys.add("navigation-menu/web: ArrowRight does not move to the next entry");
        await press("ArrowLeft");
        await settle();
        if (document.activeElement !== triggers[0]) found.keys.add("navigation-menu/web: ArrowLeft does not move to the previous entry");
        if (triggers[0]!.getAttribute("aria-expanded") !== "true") found.keys.add("navigation-menu/web: the open trigger is not aria-expanded");
        await press("ArrowDown");
        await settle();
        const inPanel = document.activeElement?.closest('[data-slot="navigation-menu-content"]');
        if (!inPanel) found.keys.add("navigation-menu/web: ArrowDown on an open trigger does not move into its panel");
        await press("Escape");
        if (changes[changes.length - 1] !== "") found.keys.add("navigation-menu/web: Esc does not close the open panel");
      }
      await m.done();
    }
  } catch (e) {
    errors++;
    keep.error(`  ✗ layered keys probe: ${(e as Error).message}`);
  }
  logged.length = quiet;
}

/*
 * The focus check's class path, proved on the fixture (`pnpm rerender classes`, and every full run): the 2.0-style fixture Button draws its ring
 * with `focus-visible:shadow-focus`, which changes no markup, so the 1.2 comparison of `outerHTML` would call it ringless; read through the
 * engine it is not. The same Button with no focus style must be called ringless.
 */
let focusProof = "";
if (!only.length || only.includes("classes")) {
  const quiet = logged.length;
  try {
    const { ClassButton } = await import("./fixtures/button");
    const fixtureEngine = await engineFor(fixtureEntry());
    const ringed = async (focusRing: boolean) => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const root = createRoot(host);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
      await act(async () => root.render(createElement(Stage, { platform: "web", os: "browser", scheme: "light", theme: antfabric, autoFocus: false, children: createElement(ClassButton, { label: "Save draft", iconLeading: "plus", focusRing }) })));
      const el = host.querySelector<HTMLElement>("button")!;
      const classPath = classStyled(el, fixtureEngine);
      const before = ringOf(el, false, fixtureEngine);
      await act(async () => el.focus());
      const focused = document.activeElement === el;
      const after = ringOf(el, true, fixtureEngine);
      await act(async () => el.blur());
      // What the 1.2 path would have compared: the markup, which a focus-visible class does not change.
      const markupMoved = (() => {
        const a = el.outerHTML;
        el.focus();
        const b = el.outerHTML;
        el.blur();
        return a !== b;
      })();
      await act(async () => root.unmount());
      host.remove();
      return { classPath, focused, drawn: before !== after, markupMoved };
    };
    const ring = await ringed(true);
    const none = await ringed(false);
    const fail = (m: string) => {
      errors++;
      keep.error(`  ✗ classes focus: ${m}`);
    };
    if (!ring.classPath || !ring.focused) fail(`the fixture is not read as class-styled (${ring.classPath}) or focus() did not reach it (${ring.focused})`);
    else if (!ring.drawn) fail("the passing case failed: focus-visible:shadow-focus read as drawing nothing when focused");
    if (none.drawn) fail("the failing case passed: a Button with no focus style read as drawing a ring");
    if (ring.markupMoved) fail("the fixture's markup changed on focus, so the proof does not show the class path is needed");
    focusProof = `classes focus: a focus-visible class is read as a ring through the engine (the markup alone does not move); a Button with none is caught`;
  } catch (e) {
    errors++;
    keep.error(`  ✗ classes focus: ${(e as Error).stack?.split("\n").slice(0, 3).join(" | ")}`);
  }
  logged.length = quiet;
}

console.error = keep.error;
console.warn = keep.warn;

// The focus and keyboard lists: a failure not listed is new; a listed one that passes (for a component this run drew) must come off.
if (process.env.AF_TODO_WRITE) {
  writeFileSync(genericFile, JSON.stringify({ ...generic, focusTodo: [...found.focus].sort(), keysTodo: [...found.keys].sort(), controlTodo: [...found.control].sort() }, null, 2) + "\n");
  console.log(`wrote focusTodo (${found.focus.size}), keysTodo (${found.keys.size}) and controlTodo (${found.control.size}) to reports/generic.json`);
} else {
  for (const [list, what] of [["focus", "focusTodo"], ["keys", "keysTodo"], ["control", "controlTodo"]] as const) {
    for (const f of found[list]) if (!todo[list].has(f)) {
      errors++;
      keep.error(`  ✗ ${f} (not in ${what} in reports/generic.json)`);
    }
    for (const t of todo[list]) if (drawn.has(t.split("/")[0]!) && !found[list].has(t)) {
      errors++;
      keep.error(`  ✗ ${t}: passes now; take it off ${what} in reports/generic.json`);
    }
  }
}
if (process.env.AF_MOUNTED_OUT) {
  const out: Record<string, { hash: string; renders: number }> = {};
  for (const [key, e] of mountedHashes) out[key] = { hash: e.hash.digest("hex").slice(0, 16), renders: e.renders };
  writeFileSync(process.env.AF_MOUNTED_OUT, JSON.stringify(out));
}
console.log(`re-rendered through ${steps} updates${charts ? `; ${charts} charts mounted twice, one markup each` : ""}`);
if (controlProbed) console.log(`handler only: ${controlProbed} changeable props probed (${controlMounts} mounts), ${controlMoved} moved by a press, ${found.control.size} held at their default`);
if (focusProof) console.log(focusProof);
console.log(errors ? `✗ ${errors} warning(s) on update` : "✓ no warnings on update");
await GlobalRegistrator.unregister();
process.exit(errors ? 1 : 0);
