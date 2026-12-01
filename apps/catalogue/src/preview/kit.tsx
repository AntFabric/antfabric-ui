/**
 * Draws a component from either kit: `@antfabric/ui-react` for web and desktop, and
 * `@antfabric/ui-react-native` (through React Native Web) for mobile. Also draws the docs' scenes —
 * an example's slot content, a flow frame's composition — with the same kit.
 */

import { Component, createContext, createElement, useContext, type CSSProperties, type ReactNode } from "react";
import { Pressable, Text, TextInput, View, type TextStyle, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import * as R from "@antfabric/ui-react";
import * as N from "@antfabric/ui-react-native";
import * as RD from "@antfabric/ui-react/data";
import * as ND from "@antfabric/ui-react-native/data";
import * as RS from "@antfabric/ui-react/shell";
import * as NS from "@antfabric/ui-react-native/shell";
import * as RC from "@antfabric/ui-react/chat";
import * as NC from "@antfabric/ui-react-native/chat";
import { TodayProvider, cssVarName, pascal, useControllable, type InteractionState, type NativeTokens, type OS, type Platform, type Scheme, type Theme } from "@antfabric/ui-core";
import { applyUniwindOS } from "./uniwind";
import { registry, type Scene, type SceneStyle } from "@antfabric/ui-docs";
import { ANTFABRIC_STRINGS, TITLE_BAR_SAMPLE, WEB_TOP_BAR_SAMPLE } from "@antfabric/ui-docs/samples";
// Every lucide icon, for the samples' names: a kit registers only its own.
import "./icons";

type AnyComponent = (props: Record<string, unknown>) => ReactNode;

/** The kit's component for an id on a platform, or null while it is not written yet. The data components come from the kit's `/data` subpath, the app frame from its `/shell` subpath and the conversation components from its `/chat` subpath, not its root. */
export function kitComponent(id: string, platform: Platform): AnyComponent | null {
  const kit = (platform === "mobile" ? N : R) as unknown as Record<string, unknown>;
  const data = (platform === "mobile" ? ND : RD) as unknown as Record<string, unknown>;
  const shell = (platform === "mobile" ? NS : RS) as unknown as Record<string, unknown>;
  const chat = (platform === "mobile" ? NC : RC) as unknown as Record<string, unknown>;
  const c = kit[pascal(id)] ?? data[pascal(id)] ?? shell[pascal(id)] ?? chat[pascal(id)];
  return typeof c === "function" || (typeof c === "object" && c !== null) ? (c as AnyComponent) : null;
}

/**
 * The kit's export for a scene's `use: "<id>.<part>"` (docs schema v2): the PascalCase of the id and the part, `dialog.content` ->
 * `DialogContent`, and the bare id of a component that has parts is its root part, `dialog` -> `Dialog`. Looked up where `kitComponent`
 * looks. Null for a plain v1 `use` (a component without parts, no dot), or while the kit does not export it yet.
 */
export function kitPart(use: string, platform: Platform): AnyComponent | null {
  const [id = "", part] = use.split(".");
  if (part === undefined && !registry[id]?.parts) return null;
  return kitComponent(part && part !== "root" ? `${id}-${part}` : id, platform);
}

/**
 * Whether a scene's `use` names a part (`dialog.content`), to be drawn composed with its children. The bare id of a component that has parts
 * (`button`) is its root, drawn like any component (in its box, with its documented defaults) with the scene's children as its own.
 */
const isPartUse = (use = ""): boolean => use.includes(".");
/** The scene's children as a component's `children` prop (a v2 root drawn by its bare id), or nothing. */
const composed = (use: string | undefined, kids: ReactNode[] | undefined): Record<string, unknown> => (kids?.length && registry[use ?? ""]?.parts ? { children: kids.length === 1 ? kids[0] : kids } : {});

export interface StageProps {
  platform: Platform;
  os: OS;
  osVersion?: number;
  /** Light or dark. */
  scheme: Scheme;
  /** The theme both kits draw in. Left out, the kit's default. */
  theme?: Theme;
  state?: InteractionState;
  /**
   * Whether an overlay drawn here moves focus into itself when it mounts (default true: the checks hold the kits to it). The catalogue's
   * pages draw many open overlays side by side as pictures, so its islands pass false and the page keeps its own focus.
   */
  autoFocus?: boolean;
  children: ReactNode;
}

/** The day every stage draws as today: the docs' dates (a due date, a meeting, a snooze) are around it. */
export const STAGE_TODAY = "2026-11-27";

/**
 * The providers a kit's components need: where they are, the theme, AntFabric's copy, and a forced state for snapshots. `strings` is
 * `ANTFABRIC_STRINGS` on both roots, whatever the theme: the catalogue is AntFabric's showcase, and sets its copy once at the root the way
 * a product does. Everything drawn inside (a component, a screen, `RailWindow`) reads it.
 */
export function Stage({ platform, os, osVersion, scheme, theme, state, autoFocus, children: drawn }: StageProps) {
  // The day drawn as today is pinned, so a calendar's picture (and its hash) does not move with the clock; a product's tree has no such provider.
  const children = <TodayProvider today={STAGE_TODAY}>{drawn}</TodayProvider>;
  if (platform === "mobile") {
    const phoneOs = os === "android" ? "android" : "ios";
    // Uniwind's stylesheet for this OS (its `ios:` / `android:` are folded per stylesheet, as Metro builds one bundle per platform). The kit's
    // ThemeProvider gives the class-styled parts their values (`ScopedVariables`) for this scheme, OS and theme.
    applyUniwindOS(phoneOs);
    return (
      <N.ThemeProvider scheme={scheme} os={phoneOs} osVersion={osVersion} theme={theme} strings={ANTFABRIC_STRINGS}>
        <N.ForceState state={state}>
          <View style={{ alignSelf: "stretch" }}>{children}</View>
        </N.ForceState>
      </N.ThemeProvider>
    );
  }
  // A forced state reaches the first control below `ForceState`, whichever kind: a 1.2 inline-styled one reads it as state, a class-styled one
  // writes `data-af-force` on itself (the kit's `hover:` / `active:` / `focus-visible:` / `disabled:` variants match it), so a dialog forced to
  // hover does not light every button inside it. Overlays are drawn in place (`portal={false}`, `data-af-portal="inline"`), on the server and in
  // the catalogue. `normalise()` and the cascade leave both attributes out of the hash, so a 1.2 render hashes as it did.
  return (
    <R.AntFabricRoot platform={platform} os={os} osVersion={osVersion} scheme={scheme} theme={theme} strings={ANTFABRIC_STRINGS} autoFocus={autoFocus} css="theme" portal={false} style={{ display: "flex", flexDirection: "column" }}>
      <R.ForceState state={state}>{children}</R.ForceState>
    </R.AntFabricRoot>
  );
}

/**
 * A forced state by the name the kit's variants match (`packages/core/theme.css`: `[data-af-force~="hover" | "active" | "focus-visible" | "disabled"]`).
 * A forced disabled draws a class-styled control's `disabled:` look without its `disabled` attribute, as 1.2's `ForceState` drew it.
 */
export const FORCED: Record<InteractionState, "hover" | "active" | "focus-visible" | "disabled"> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

const isScene = (v: unknown): v is Scene => typeof v === "object" && v !== null && "el" in v && typeof (v as Scene).el === "string";
const hasSceneField = (v: unknown): boolean => typeof v === "object" && v !== null && !Array.isArray(v) && !isScene(v) && Object.values(v).some(isScene);

/**
 * One item of a list that mixes text and scenes (a Button's `children: [icon, "Send", kbd]`): text stays text, an icon is the kit's `<Icon>`,
 * and a component is drawn bare (no box of its own), composed inline as an app writes `<Kbd keys="Mod+Enter" />` among the words.
 */
function inlineItem(v: unknown, i: number, platform: Platform): ReactNode {
  if (!isScene(v)) return v as ReactNode;
  // The kit's own Icon element (not a scene wrapper), so a component that treats a leading `<Icon>` specially (a loading Button) sees one.
  // Its `props.className` too on the web (a Select row's icon in its status colour, `text-info`).
  if (v.el === "icon") return platform === "mobile" ? <N.Icon key={i} name={v.icon ?? ""} /> : <R.Icon key={i} name={v.icon ?? ""} className={v.props?.className as string | undefined} />;
  if (v.el === "component" && v.use && !isPartUse(v.use)) return <Thing key={i} id={v.use} platform={platform} props={v.props} />;
  // A part among the words is the kit's own element (a row's description, its shortcut), so the row can tell it from its words.
  if (v.el === "component" && isPartUse(v.use) && !v.style && !v.enter) return partElement(v, platform, i);
  return <SceneNode key={i} scene={v} platform={platform} />;
}

/**
 * The parts a component tells apart by type (a Toast lays its action and its × beside the words and its title over its description, so it
 * must see `ToastAction` and `ToastTitle` as such, not a scene wrapper): their scenes are the kit's own elements, as an app writes them.
 */
const TELL_PARTS_APART = /^toast\./;

/** Props as the docs write them, with any scene (slot content) drawn by the kit. */
export function resolveProps(props: Record<string, unknown>, platform: Platform): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (isScene(v)) out[k] = <SceneNode scene={v} platform={platform} />;
    // One child stays one element (a Slot takes a single child); a part a component tells apart by type is drawn as the kit's own element.
    else if (Array.isArray(v) && v.length === 1 && k === "children" && isScene(v[0])) out[k] = TELL_PARTS_APART.test(v[0].use ?? "") && !v[0].style && !v[0].enter ? partElement(v[0], platform, 0) : <SceneNode scene={v[0]} platform={platform} />;
    else if (Array.isArray(v) && v.length && v.every(isScene)) out[k] = v.map((s, i) => (TELL_PARTS_APART.test(s.use ?? "") && !s.style && !s.enter ? partElement(s, platform, i) : <SceneNode key={i} scene={s} platform={platform} />));
    // Text and scenes together: content composed inline (a Button's children).
    else if (Array.isArray(v) && v.some(isScene) && v.some((x) => typeof x === "string" || typeof x === "number")) out[k] = v.map((x, i) => inlineItem(x, i, platform));
    // A list of items whose fields hold a scene (a RadioGroup option's `preview`): each such field is drawn, the rest of the item kept as it is.
    else if (Array.isArray(v) && v.some(hasSceneField)) out[k] = v.map((item) => (hasSceneField(item) ? resolveProps(item as Record<string, unknown>, platform) : item));
    else out[k] = v;
  }
  return out;
}

/** The documented defaults of every component an island draws, keyed by id (computed by the page). */
const Defaults = createContext<Record<string, Record<string, unknown>>>({});
export const DefaultsProvider = Defaults.Provider;

/**
 * The nav rail has no collapse button of its own: its `expanded` is the sidebar button's in the title bar (desktop) or the web top
 * bar (web). So the catalogue draws it in a window under that bar, and the bar's button opens and closes it. The rail's own props
 * (the playground's control, a flow frame) still set where it starts.
 */
function RailWindow({ platform, rail }: { platform: Platform; rail: Record<string, unknown> }) {
  const [open, setOpen] = useControllable(Boolean(rail.expanded));
  const bar = { sidebarExpanded: open, onSidebarExpandedChange: (next: boolean) => setOpen(next) };
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 640,
        maxWidth: "100%",
        overflow: "hidden",
        borderRadius: R.t.radius.card,
        border: `1px solid ${R.t.color.border.subtle}`,
        background: R.t.color.background.page,
      }}
    >
      {platform === "web" ? <RS.WebTopBar compact {...WEB_TOP_BAR_SAMPLE} {...bar} /> : <RS.TitleBar {...TITLE_BAR_SAMPLE} {...bar} />}
      {/* The rail fills the height it is given (an app's window); the catalogue's window is 680 tall. */}
      <div style={{ display: "flex", flexDirection: "row", flex: 1, minHeight: 680 }}>
        <RS.NavRail {...rail} expanded={open} />
        <div style={{ flex: 1, minWidth: 0 }} />
      </div>
    </div>
  );
}

/** Components the catalogue draws inside the part of the app that drives them, on web and desktop. */
const HOSTS: Record<string, (p: { platform: Platform; rail: Record<string, unknown> }) => ReactNode> = { "nav-rail": RailWindow };

/**
 * Components that fill what they are given (a phone's screen) are drawn in a phone-sized frame, laid on their root as `styles.root`: 375 wide,
 * with room above the sheet (a tall sheet stops under the screen's header row, y 119 on an 852pt iPhone).
 */
const PHONE_FRAME = { alignSelf: "flex-start", flexGrow: 0, width: 375, maxWidth: "100%" } as const;
const FRAMES: Record<string, (props: Record<string, unknown>, platform: Platform) => Record<string, unknown> | null> = {
};

/** One component with its documented defaults under the given props, or a note while the kit does not have it yet. */
export function Thing({ id, platform, props = {} }: { id: string; platform: Platform; props?: Record<string, unknown> }) {
  const defaults = useContext(Defaults)[id];
  const C = kitComponent(id, platform);
  if (!C) return <Missing id={id} platform={platform} />;
  const resolved = resolveProps(partProps(id, { ...defaults, ...props }, platform), platform);
  // The docs pass data, never a handler. An example that needs the app to handle an event (a look that appears only with `onJump`) names it as
  // `true`, and is drawn as an app that handles it and does nothing.
  const events = (registry[id]?.parts as Record<string, { props?: Record<string, { type?: string }> }> | undefined)?.root?.props;
  for (const [name, value] of Object.entries(resolved)) if (value === true && events?.[name]?.type === "event") resolved[name] = () => {};
  const frame = FRAMES[id]?.(resolved, platform);
  // Under the root's own `styles`, so a product's (the styles probe's) still wins.
  if (frame) resolved.styles = { ...(resolved.styles as object | undefined), root: { ...frame, ...(resolved.styles as { root?: object } | undefined)?.root } };
  // Inside an AppShell the shell drives the rail's width, so it is drawn as an app draws it, not in the catalogue's window.
  const inShell = RS.useAppShell() !== null;
  const Host = platform === "mobile" || inShell ? undefined : HOSTS[id];
  return (
    <Boundary id={id} platform={platform}>
      {Host ? <Host platform={platform} rail={resolved} /> : <C {...resolved} />}
    </Boundary>
  );
}

/** A component that throws shows its error in place, instead of blanking the whole island. */
class Boundary extends Component<{ id: string; platform: Platform; children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    const msg = `${pascal(this.props.id)}: ${this.state.error.message}`;
    return this.props.platform === "mobile" ? <Text style={{ color: "#be123c", fontSize: 12 }}>{msg}</Text> : <div className="af-missing">{msg}</div>;
  }
}

function Missing({ id, platform }: { id: string; platform: Platform }) {
  const label = `${pascal(id)} is not in ${platform === "mobile" ? "@antfabric/ui-react-native" : "@antfabric/ui-react"} yet`;
  if (platform === "mobile")
    return (
      <View style={{ borderWidth: 1, borderStyle: "dashed", borderColor: "#be123c", padding: 6 }}>
        <Text style={{ color: "#be123c", fontSize: 12, fontFamily: "ui-monospace, monospace" }}>{label}</Text>
      </View>
    );
  return <div className="af-missing">{label}</div>;
}

/* ---------- scenes ---------- */

/**
 * A part of a compound component, drawn as the element tree an app writes: the kit's part with its props, its part children built the same
 * way (so a part sees its children as the parts they are: a phone sheet reads its title's words, a body tells its description from its
 * fields), a component inside drawn bare (`BareThing`), anything else as a scene. Built at once, not through a component per scene, and
 * drawn in one boundary. With no child scenes the part keeps a `children` its props give (a title's words); one child scene is passed alone,
 * so a part drawn `asChild` (a DialogClose on a Button) has the one element Radix's Slot clones.
 */
function PartScene({ scene: s, platform }: { scene: Scene; platform: Platform }) {
  const id = (s.use ?? "").replace(".", "-");
  return <Boundary id={id} platform={platform}>{partElement(s, platform)}</Boundary>;
}

/** A part's props for this platform: the ones the docs declare for another platform only (`accessibilityLabel` is the phone's) are left out, as an app writes one kit's props. */
function partProps(use: string, props: Record<string, unknown>, platform: Platform): Record<string, unknown> {
  const [id = "", part = "root"] = use.split(".");
  const declared = (registry[id]?.parts as Record<string, { props?: Record<string, { platforms?: Platform[] }> }> | undefined)?.[part]?.props;
  if (!declared) return props;
  return Object.fromEntries(Object.entries(props).filter(([name]) => !declared[name]?.platforms || declared[name]!.platforms!.includes(platform)));
}

/** A scene's children on this platform: a child that names its `platforms` is drawn only on them. */
const onPlatform = (list: Scene[] | undefined, platform: Platform): Scene[] | undefined => list?.filter((c) => !c.platforms || c.platforms.includes(platform));

function partElement(s: Scene, platform: Platform, key?: number): ReactNode {
  if (s.platforms && !s.platforms.includes(platform)) return null;
  const C = kitPart(s.use ?? "", platform);
  if (!C) return <Missing key={key} id={(s.use ?? "").replace(".", "-")} platform={platform} />;
  const kids = onPlatform(s.children, platform)?.map((c, i) =>
    c.el === "component" && isPartUse(c.use) && !c.style && !c.enter
      ? partElement(c, platform, i)
      : bareInPart(c)
        ? <BareThing key={i} id={c.use!} platform={platform} props={c.props} />
        : platform === "mobile"
          ? <NativeScene key={i} scene={c} />
          : <DomScene key={i} scene={c} platform={platform} />,
  );
  const only = kids && kids.length === 1 ? kids[0] : kids;
  return createElement(C as unknown as (props: Record<string, unknown>) => ReactNode, { key, ...resolveProps(partProps(s.use ?? "", s.props ?? {}, platform), platform), ...(only === undefined ? {} : { children: only }) });
}

/**
 * A component composed inside a part (a Button in a DialogFooter, a TextField in a DialogBody), drawn as an app writes it: the kit's element
 * itself with its documented defaults, no box around it, so the part lays it out and a Slot over it (`asChild`) reaches it. A scene with a
 * style or an entrance keeps its box.
 */
function BareThing({ id, platform, props = {} }: { id: string; platform: Platform; props?: Record<string, unknown> }) {
  const defaults = useContext(Defaults)[id];
  const C = kitComponent(id, platform);
  if (!C) return <Missing id={id} platform={platform} />;
  return <C {...resolveProps(partProps(id, { ...defaults, ...props }, platform), platform)} />;
}
const bareInPart = (c: Scene) => c.el === "component" && !!c.use && !isPartUse(c.use) && !c.style && !c.enter;

export function SceneNode({ scene, platform, ...slot }: { scene: Scene; platform: Platform } & Record<string, unknown>) {
  return platform === "mobile" ? <NativeScene scene={scene} {...slot} /> : <DomScene scene={scene} platform={platform} {...slot} />;
}

const tokenVar = (v: string) => v.replace(/\$([a-z][a-z0-9]*(?:\.[a-z0-9][a-z0-9-]*)*)/gi, (_, path: string) => `var(${cssVarName(path)})`);

const UNITLESS = new Set(["opacity", "zIndex", "flex", "grow", "shrink", "flexGrow", "flexShrink", "fontWeight", "aspectRatio", "order"]);

/** The docs' scene style vocabulary as CSS, the way the React kit lays out (flex columns that may shrink). */
export function domStyle(style: SceneStyle = {}): CSSProperties {
  const out: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(style)) {
    if (typeof raw === "object") continue;
    const v = typeof raw === "number" ? (UNITLESS.has(key) || (key === "lineHeight" && raw <= 4) ? raw : `${raw}px`) : tokenVar(raw);
    switch (key) {
      case "bg":
        out.background = v;
        break;
      case "paddingX":
        out.paddingLeft = out.paddingRight = v;
        break;
      case "paddingY":
        out.paddingTop = out.paddingBottom = v;
        break;
      case "marginX":
        out.marginLeft = out.marginRight = v;
        break;
      case "marginY":
        out.marginTop = out.marginBottom = v;
        break;
      case "radius":
        out.borderRadius = v;
        break;
      case "direction":
        out.flexDirection = v;
        break;
      case "align":
        out.alignItems = v;
        break;
      case "justify":
        out.justifyContent = v;
        break;
      case "wrap":
        out.flexWrap = raw === "true" || raw === "wrap" ? "wrap" : "nowrap";
        break;
      case "grow":
        out.flexGrow = v;
        break;
      case "shrink":
        out.flexShrink = v;
        break;
      case "size":
        out.width = out.height = v;
        out.flexShrink = 0;
        break;
      case "font":
        out.fontFamily = v;
        break;
      case "shadow":
        out.boxShadow = v;
        break;
      case "truncate":
        Object.assign(out, Number(raw) <= 1 ? { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 } : { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: Number(raw), overflow: "hidden" });
        break;
      default:
        out[key] = v;
    }
  }
  return out as CSSProperties;
}

const box: CSSProperties = { display: "flex", flexDirection: "column", boxSizing: "border-box", minWidth: 0, position: "relative" };

function DomScene({ scene: s, platform, ...slot }: { scene: Scene; platform: Platform } & Record<string, unknown>): ReactNode {
  if (s.platforms && !s.platforms.includes(platform)) return null;
  const style = { ...domStyle(s.style), ...R.enter(s.enter) };
  const inPart = isPartUse(s.use);
  const kids = onPlatform(s.children, platform)?.map((c, i) => (inPart && bareInPart(c) ? <BareThing key={i} id={c.use!} platform={platform} props={c.props} /> : <DomScene key={i} scene={c} platform={platform} />));
  switch (s.el) {
    case "component":
      if (isPartUse(s.use)) return <PartScene scene={s} platform={platform} />;
      return (
        <div data-af={s.use} style={{ ...box, ...style }}>
          <Thing id={s.use ?? ""} platform={platform} props={{ ...s.props, ...composed(s.use, kids) }} />
        </div>
      );
    case "text":
      return <span style={{ display: "block", margin: 0, minWidth: 0, ...style }}>{s.text}</span>;
    case "icon":
      return <R.Icon name={s.icon ?? ""} className={s.props?.className as string | undefined} style={style} />;
    case "input":
      return <input data-af-input placeholder={String(s.attrs?.placeholder ?? "")} aria-label={String(s.attrs?.label ?? "")} style={{ border: 0, background: "transparent", font: "inherit", color: "inherit", outline: "none", ...style }} />;
    case "textarea":
      return <textarea data-af-input placeholder={String(s.attrs?.placeholder ?? "")} rows={2} style={{ border: 0, background: "transparent", font: "inherit", color: "inherit", outline: "none", resize: "none", ...style }} />;
    default: {
      // A view that is a control (`attrs.as`): the one `<button>` or `<label>` a row is drawn on with `asChild` (an Item's whole-row press). It takes no box of its own: the part that draws on it brings the classes.
      const as = s.attrs?.as;
      if (as === "button" || as === "label") {
        const { as: _as, label, ...attrs } = s.attrs ?? {};
        return createElement(as, { ...(as === "button" ? { type: "button", "data-af-press": "" } : {}), ...(label ? { "aria-label": String(label) } : {}), ...attrs, ...slot, style: { ...domStyle(s.style), ...(slot.style as object | undefined) } }, kids);
      }
      return (
        <div aria-label={s.attrs?.label ? String(s.attrs.label) : undefined} style={{ ...box, ...style }}>
          {kids}
        </div>
      );
    }
  }
}

/** The phone's pressable in a scene (`attrs.as` button or label): Uniwind's, so the classes a part gives it apply. */
const ScenePressable = withUniwind(Pressable);
/** React Native's role for a control scene's `attrs.role`. */
const SCENE_ROLE = { menuitem: "menuitem", option: "button" } as const;

/** A token path (`color.background.brand.default`) looked up in the resolved tokens. */
function lookup(t: NativeTokens, path: string): string | number | undefined {
  let at: unknown = t;
  for (const k of path.split(".")) at = (at as Record<string, unknown> | undefined)?.[k];
  return typeof at === "string" || typeof at === "number" ? at : undefined;
}

function nativeValue(t: NativeTokens, raw: string | number): string | number {
  if (typeof raw === "number") return raw;
  const whole = /^\$([a-z0-9.-]+)$/i.exec(raw);
  if (whole) return lookup(t, whole[1]!) ?? raw;
  const px = /^(-?[\d.]+)px$/.exec(raw);
  if (px) return Number(px[1]);
  return raw.replace(/\$([a-z][a-z0-9]*(?:\.[a-z0-9][a-z0-9-]*)*)/gi, (_, p: string) => String(lookup(t, p) ?? ""));
}

/** The same vocabulary as React Native style, with tokens resolved. */
export function nativeStyle(t: NativeTokens, style: SceneStyle = {}): ViewStyle & TextStyle {
  const out: Record<string, unknown> = {};
  const border = (side: string, raw: string) => {
    const m = /^(\d+(?:\.\d+)?)px\s+(solid|dashed|dotted)\s+(.+)$/.exec(String(nativeValue(t, raw)));
    if (!m) return;
    out[`border${side}Width`] = Number(m[1]);
    out[`border${side}Color`] = m[3];
    if (m[2] !== "solid") out.borderStyle = m[2];
  };
  for (const [key, raw] of Object.entries(style)) {
    // `mobile: { … }` is the phone's own over the rest (a field's 8pt gap where the web's is 6px); the web skips it.
    if (key === "mobile" && typeof raw === "object") {
      Object.assign(out, nativeStyle(t, raw));
      continue;
    }
    if (typeof raw === "object") continue;
    const v = nativeValue(t, raw);
    switch (key) {
      case "bg":
        out.backgroundColor = v;
        break;
      case "paddingX":
        out.paddingHorizontal = v;
        break;
      case "paddingY":
        out.paddingVertical = v;
        break;
      case "marginX":
        out.marginHorizontal = v;
        break;
      case "marginY":
        out.marginVertical = v;
        break;
      case "radius":
        out.borderRadius = v;
        break;
      case "direction":
        out.flexDirection = v;
        break;
      case "align":
        out.alignItems = v;
        break;
      case "justify":
        out.justifyContent = v;
        break;
      case "wrap":
        out.flexWrap = raw === "true" || raw === "wrap" ? "wrap" : "nowrap";
        break;
      case "grow":
        out.flexGrow = v;
        break;
      case "shrink":
        out.flexShrink = v;
        break;
      case "size":
        out.width = out.height = v;
        out.flexShrink = 0;
        break;
      case "font":
        out.fontFamily = v;
        break;
      case "shadow":
        out.boxShadow = v;
        break;
      case "inset":
        out.top = out.left = out.right = out.bottom = v;
        break;
      case "border":
        border("", String(raw));
        break;
      case "borderTop":
      case "borderBottom":
      case "borderLeft":
      case "borderRight":
        border(key.slice(6), String(raw));
        break;
      case "fontWeight":
        out.fontWeight = String(v);
        break;
      case "lineHeight":
        if (typeof v === "number" && v <= 4) {
          const size = nativeValue(t, String(style.fontSize ?? ""));
          if (typeof size === "number") out.lineHeight = Math.round(v * size);
        } else out.lineHeight = v;
        break;
      case "letterSpacing":
        if (typeof v === "number") out.letterSpacing = v;
        break;
      case "truncate":
      case "transition":
      case "cursor":
      case "transform":
        break;
      default:
        out[key] = v;
    }
  }
  return out as ViewStyle & TextStyle;
}

/** A className that sizes or places a scene against its parent. */
const PARENT_RELATIVE = /(^|\s)(absolute|size-full|w-full|h-full)(\s|$)/;

function NativeScene({ scene: s, ...slot }: { scene: Scene } & Record<string, unknown>): ReactNode {
  const { t } = N.useTheme();
  if (s.platforms && !s.platforms.includes("mobile")) return null;
  const style = nativeStyle(t, s.style);
  // Inside a part, a component is drawn bare (as an app writes it), as on the web (`DomScene`).
  const kids = onPlatform(s.children, "mobile")?.map((c, i) => (isPartUse(s.use) && bareInPart(c) ? <BareThing key={i} id={c.use!} platform="mobile" props={c.props} /> : <NativeScene key={i} scene={c} />));
  const wrap = (node: ReactNode) => (s.enter ? <N.Enter motion={s.enter}>{node}</N.Enter> : node);
  switch (s.el) {
    case "component":
      if (isPartUse(s.use)) return wrap(<PartScene scene={s} platform="mobile" />);
      // A scene placed by its own class against its parent (`absolute`, `size-full`: an Avatar filling an icon button, its Badge on the corner)
      // is drawn without the wrapper below: a native percentage or offset would resolve against that content-sized View, not the parent.
      if (!s.style && !s.enter && PARENT_RELATIVE.test(String(s.props?.className ?? "")))
        return <Thing id={s.use ?? ""} platform="mobile" props={{ ...s.props, ...composed(s.use, kids) }} />;
      return wrap(
        // dataSet is React Native Web's: it lands as data-af on the element, which a flow's press finds.
        <View {...({ dataSet: { af: s.use } } as object)} style={style}>
          <Thing id={s.use ?? ""} platform="mobile" props={{ ...s.props, ...composed(s.use, kids) }} />
        </View>,
      );
    case "text":
      return (
        <Text numberOfLines={s.style?.truncate ? Number(s.style.truncate) : undefined} style={[{ color: t.color.text.body, fontSize: t.font.size.body }, N.font("regular"), style]}>
          {s.text}
        </Text>
      );
    case "icon":
      return <N.Icon name={s.icon ?? ""} color={typeof style.color === "string" ? style.color : undefined} size={typeof style.width === "number" ? style.width : undefined} />;
    case "input":
    case "textarea":
      return <TextInput placeholder={String(s.attrs?.placeholder ?? "")} placeholderTextColor={t.color.text.placeholder} multiline={s.el === "textarea"} style={[{ color: t.color.text.body, fontSize: t.font.size.body }, style]} />;
    default: {
      const as = s.attrs?.as;
      if (as === "button" || as === "label") {
        const role = SCENE_ROLE[s.attrs?.role as keyof typeof SCENE_ROLE];
        return wrap(
          <ScenePressable
            accessibilityRole={as === "button" ? (role ?? "button") : undefined}
            accessibilityLabel={s.attrs?.label ? String(s.attrs.label) : undefined}
            accessibilityState={{ disabled: !!s.attrs?.["aria-disabled"], selected: s.attrs?.["aria-selected"] === true ? true : undefined }}
            onPress={() => {}}
            {...slot}
            style={style}
          >
            {kids}
          </ScenePressable>,
        );
      }
      return wrap(
        <View accessibilityLabel={s.attrs?.label ? String(s.attrs.label) : undefined} style={style}>
          {kids}
        </View>,
      );
    }
  }
}

