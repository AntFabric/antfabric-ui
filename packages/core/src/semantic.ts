/**
 * The 2.0 public token vocabulary: the standard (shadcn) names, plus AntFabric's extensions in the same grammar, each mapped to the 1.2 token it is.
 * This table is the only place the mapping lives. Everything else is generated from it by `pnpm tokens:build`:
 *
 *   packages/core/theme.css          the variables (`--primary: var(--af-color-background-brand-default)`) and the Tailwind v4 `@theme inline`
 *   packages/core/semantic.json      the vocabulary as W3C Design Tokens, each leaf a reference to its 1.2 token in tokens.json
 *   packages/core/src/tw-merge-config.ts   tailwind-merge's extension, so `cn("h-control-md", "h-control-lg")` keeps the last
 *
 * and `semanticVars()` gives the phone the same names as plain values, through `resolveTokens`.
 *
 * A 2.0 name is an alias of its 1.2 variable, never a value of its own, so the values are identical by construction: a theme, a scheme, a
 * profile, an OS or a brand moves the 1.2 variable and the 2.0 name follows. The 1.2 components keep reading `--af-*` / `t` until each is
 * converted. The names are not yet in the root's sheet (`kitCss`), so nothing a 1.2 component draws changes.
 *
 * Kinds, and what each becomes (`semanticEntries()` spells it out per name):
 *
 *   color       --primary                      @theme --color-primary: var(--primary)                bg-primary, text-primary, border-primary
 *   size        --control-md                   @theme --spacing-control-md: var(--control-md)        h-control-md, size-icon-sm, p-gutter-pane
 *   space       --space-sm                     @theme --spacing-sm: var(--space-sm)                  gap-sm, px-md, p-2xs (any spacing utility)
 *   width       --width-sidebar                @theme --container-sidebar: var(--width-sidebar)      w-sidebar, max-w-content-prose, min-w-pane-list
 *   text        --text-body (+ --line-height)  @theme --text-body: var(--af-font-size-body)          text-body
 *   font        --font-sans                    @theme --font-sans                                    font-sans
 *   fontWeight  --font-weight-control          @theme --font-weight-control                          font-control
 *   tracking    --tracking-caps                @theme --tracking-caps                                tracking-caps
 *   leading     --leading-relaxed              @theme --leading-relaxed                              leading-relaxed
 *   radius      --radius-card                  @theme --radius-card                                  rounded-card
 *   shadow      --shadow-menu                  @theme --shadow-menu                                  shadow-menu
 *   ease        --ease-standard                @theme --ease-standard                                ease-standard
 *   blur        --blur-glass                   @theme --blur-glass                                   backdrop-blur-glass
 *   duration    --duration-fast                @utility duration-fast                                duration-fast
 *   zIndex      --z-modal                      @utility z-modal                                      z-modal
 *   opacity     --opacity-disabled             @utility opacity-disabled                             opacity-disabled
 *
 * A colour, a size and a width have a variable of their own and register it (`var(--primary)`). Where the variable's name is Tailwind's own
 * theme key (`--radius-card`, `--text-body`), registering `var(--radius-card)` would point the key at itself, so the key registers the 1.2
 * variable directly; the page's `--radius-card` is still declared beside the others, so `var(--radius-card)` works in an app's own CSS.
 */

import type { TokenPath } from "./descriptions";
import { resolveTokens } from "./native";
import type { Theme } from "./theme";
import type { Tokens } from "./tokens";
import type { OS } from "./types";
import { cssVarName } from "./vars";

export type SemanticKind = "color" | "size" | "space" | "width" | "text" | "font" | "fontWeight" | "tracking" | "leading" | "radius" | "shadow" | "ease" | "blur" | "duration" | "zIndex" | "opacity";

/** A type role: its size, and the line height that goes with it where 1.2 has one. */
export type TextRole = { readonly size: TokenPath; readonly lineHeight?: TokenPath };

export type SemanticTable = { readonly [K in SemanticKind]: K extends "text" ? Readonly<Record<string, TextRole>> : Readonly<Record<string, TokenPath>> };

export const semantic = {
  color: {
    // Surfaces and their text
    background: "color.background.page",
    foreground: "color.text.body",
    "foreground-strong": "color.text.strong",
    "foreground-subtle": "color.text.subtle",
    "foreground-faint": "color.text.faint",
    placeholder: "color.text.placeholder",
    link: "color.text.link",
    card: "color.background.card",
    "card-foreground": "color.text.body",
    popover: "color.background.card",
    "popover-foreground": "color.text.body",
    raised: "color.background.raised",
    chrome: "color.background.chrome",
    recessed: "color.background.recessed",
    app: "color.background.app",
    // The brand
    primary: "color.background.brand.default",
    "primary-foreground": "color.text.onBrand",
    "primary-hover": "color.background.brand.hover",
    "primary-active": "color.background.brand.pressed",
    "primary-soft": "color.background.brand.soft",
    "primary-soft-hover": "color.background.brand.softHover",
    "primary-soft-foreground": "color.text.onBrandSoft",
    "primary-tint": "color.background.brand.tint",
    "primary-text": "color.text.brand",
    "primary-border": "color.border.brand",
    unread: "color.background.unread",
    // AntFabric's secondary is a card-coloured control with strong text (Button's secondary variant)
    secondary: "color.background.card",
    "secondary-foreground": "color.text.strong",
    muted: "color.background.muted",
    "muted-foreground": "color.text.muted",
    // The standard `accent` is the hover wash; the pressed wash is its active state
    accent: "color.background.hover",
    "accent-foreground": "color.text.body",
    "accent-active": "color.background.selected",
    // AntFabric's lavender, 1.2's "accent"
    highlight: "color.background.accent.default",
    "highlight-soft": "color.background.accent.soft",
    // Status. A status has no fill of its own in 1.2: the role is its ink, and its foreground the soft tint 1.2 pairs with it.
    destructive: "color.background.danger.default",
    "destructive-foreground": "color.text.onDanger",
    "destructive-hover": "color.background.danger.hover",
    "destructive-soft": "color.background.danger.soft",
    "destructive-text": "color.text.danger",
    "destructive-text-hover": "color.text.dangerHover",
    success: "color.text.success",
    "success-foreground": "color.background.success.soft",
    "success-soft": "color.background.success.soft",
    warning: "color.text.warning",
    "warning-foreground": "color.background.warning.soft",
    "warning-soft": "color.background.warning.soft",
    "warning-border": "color.border.warning",
    info: "color.text.info",
    "info-foreground": "color.background.info.soft",
    "info-soft": "color.background.info.soft",
    // Edges
    border: "color.border.subtle",
    "border-muted": "color.border.muted",
    "border-emphasis": "color.border.default",
    "border-strong": "color.border.strong",
    "border-selected": "color.border.selected",
    // A field's edge at rest, which the themes set apart (color.border.subtle in AntFabric's look, color.border.default in neutral)
    input: "color.border.input",
    // A typed entry inside a panel, which the themes set apart (color.border.muted in AntFabric's look, color.border.default in neutral)
    "border-entry": "color.border.entry",
    ring: "color.border.focus",
    // Layers
    overlay: "color.background.overlay",
    scrim: "color.background.scrim.default",
    "scrim-soft": "color.background.scrim.light",
    "scrim-strong": "color.background.scrim.strong",
    inverse: "color.background.inverse",
    "inverse-foreground": "color.text.onInverse",
    "inverse-hover": "color.background.inverseHover",
    "inverse-soft": "color.background.inverseWash",
    "inverse-border": "color.border.inverse",
    // An ink control's fill under the pointer: the brand in AntFabric's look, the brand's hover in neutral (whose brand is the ink)
    "inverse-primary-hover": "color.background.inverseBrandHover",
    // A success mark on the ink (a toast's disc): the brand in AntFabric's look, the success ink in neutral (whose brand is the ink)
    "inverse-success": "color.background.inverseSuccess",
    track: "color.background.track",
    // A switch's track while it is off, and its thumb
    "track-off": "switch.trackOffColor",
    "track-thumb": "switch.thumbColor",
    skeleton: "color.background.skeleton.fill",
    "skeleton-sheen": "color.background.skeleton.sheen",
    // Liquid Glass
    glass: "color.background.glass.default",
    "glass-clear": "color.background.glass.clear",
    "glass-tinted": "color.background.glass.tinted",
    "glass-solid": "color.background.glass.solid",
    "glass-border": "color.border.glass",
    // The sidebar set, as the standard names it
    sidebar: "color.background.sidebar",
    "sidebar-foreground": "color.text.body",
    "sidebar-primary": "color.background.brand.default",
    "sidebar-primary-foreground": "color.text.onBrand",
    "sidebar-accent": "color.background.hover",
    "sidebar-accent-foreground": "color.text.body",
    "sidebar-border": "color.border.subtle",
    "sidebar-ring": "color.border.focus",
    // Charts and data
    "chart-1": "chart.series1Color",
    "chart-2": "chart.series2Color",
    "chart-3": "chart.series3Color",
    "chart-4": "chart.series4Color",
    "chart-5": "chart.series5Color",
    "chart-6": "chart.series6Color",
    "chart-7": "chart.series7Color",
    "chart-8": "chart.series8Color",
    "data-accent": "color.background.data.accent",
    "data-accent-soft": "color.background.data.accentSoft",
    "data-accent-soft-foreground": "color.text.data.onAccentSoft",
    "data-positive": "color.background.data.positive",
    "data-positive-soft": "color.background.data.positiveSoft",
    "data-positive-soft-foreground": "color.text.data.onPositive",
    "data-negative": "color.background.data.negative",
    "data-negative-soft": "color.background.data.negativeSoft",
    "data-negative-soft-foreground": "color.text.data.onNegative",
    "data-warning": "color.background.data.warning",
    "data-warning-soft": "color.background.data.warningSoft",
    "data-warning-soft-foreground": "color.text.data.onWarning",
    // Tags
    "tag-neutral": "color.background.tag.neutral",
    "tag-neutral-foreground": "color.text.tag.neutral",
    "tag-brand": "color.background.tag.brand",
    "tag-brand-foreground": "color.text.tag.brand",
    "tag-success": "color.background.tag.success",
    "tag-success-foreground": "color.text.tag.success",
    "tag-warning": "color.background.tag.warning",
    "tag-warning-foreground": "color.text.tag.warning",
    "tag-danger": "color.background.tag.danger",
    "tag-danger-foreground": "color.text.tag.danger",
    "tag-info": "color.background.tag.info",
    "tag-info-foreground": "color.text.tag.info",
    // People
    "presence-active": "color.background.presence.active",
    "presence-away": "color.background.presence.away",
    "presence-offline": "color.background.presence.offline",
    "presence-dnd": "color.background.presence.dnd",
    "identity-ink": "color.background.identity.ink",
    "identity-indigo": "color.background.identity.indigo",
    "identity-green": "color.background.identity.green",
    "identity-ochre": "color.background.identity.ochre",
    "identity-red": "color.background.identity.red",
    "identity-agent": "color.background.identity.agent",
    // The ink on any identity colour (an avatar's initials): white in the shipped themes (color.text.onDanger), which is what each identity colour is
    // tested against; a theme with light identity fills sets a dark ink
    "identity-foreground": "color.text.onIdentity",
    // Find: the wash behind every match (the warning's pale wash in the shipped themes) and the current match's stronger fill (the warning tag's)
    find: "color.background.find.default",
    "find-selected": "color.background.find.selected",
  },
  size: {
    "control-xxs": "size.control.xxs",
    "control-xs": "size.control.xs",
    "control-sm": "size.control.sm",
    "control-md": "size.control.md",
    "control-lg": "size.control.lg",
    "control-xl": "size.control.xl",
    "control-input": "size.control.input",
    "control-icon": "size.control.icon",
    "control-icon-sm": "size.control.iconSm",
    // An action's height per size name, which the themes set apart (AntFabric's sm is control-xs and lg control-xl; neutral's control-sm and control-input)
    "action-sm": "size.control.actionSm",
    "action-md": "size.control.actionMd",
    "action-lg": "size.control.actionLg",
    // A segment of a toggle group (1.2's segmented control tab), and a medium toggle: 32 on web and desktop, 36 on the phone in AntFabric's look; neutral's are 26, 24 and 34
    segment: "segmentedControl.height",
    // A field's small furniture: the side padding of its tag, and the pull-outs that let a prefix and a trailing control sit on the field's inner edge
    "field-tag": "textField.tagPaddingX",
    "field-prefix": "textField.prefixOffsetX",
    "field-trailing": "textField.trailingOffsetX",
    // A field's medium height, which the themes set apart (AntFabric's is control-lg, neutral's control-md)
    "field-md": "size.control.fieldMd",
    // An inline text action's height (Try now), which the themes set apart (22 in AntFabric's look, the 24 touch target in neutral on the web and desktop)
    "action-inline": "size.control.actionInline",
    "icon-sm": "size.icon.sm",
    "icon-md": "size.icon.md",
    "icon-default": "size.icon.default",
    "icon-lg": "size.icon.lg",
    "avatar-xs": "size.avatar.xs",
    "avatar-sm": "size.avatar.sm",
    "avatar-md": "size.avatar.md",
    "avatar-lg": "size.avatar.lg",
    "avatar-xl": "size.avatar.xl",
    "row-default": "size.row.default",
    "row-lg": "size.row.lg",
    "target-min": "size.target.min",
    "dot-sm": "size.dot.sm",
    "dot-default": "size.dot.default",
    // A checkbox, a radio and a switch in a horizontal Field: the gap to the words and the row's padding, which all three share
    // (the box, ring, dot, track and thumb are each the spec's own scale classes)
    "choice-gap": "choice.gap",
    "choice-padding": "choice.paddingY",
    "gutter-pane": "space.gutter.pane",
    "gutter-page": "space.gutter.page",
    "top-bar": "size.layout.topBar",
    breadcrumbs: "size.layout.breadcrumbs",
    "tab-bar": "size.layout.tabBar",
    "status-bar": "size.layout.statusBar",
    "home-indicator": "size.layout.homeIndicator",
  },
  // The named space scale (`space.3xs` … `space.5xl`, 2–56px, with the in-between steps `sm-md`, `md-lg` and `lg-xl`, 10, 14 and 18px): every spacing utility takes it (`gap-sm`, `px-md`, `p-2xs`, `m-lg`, `inset-xs`).
  // Tailwind v4 reads `--spacing-*` before `--container-*` for `w-`, `max-w-` and `basis-`, so under the kit `max-w-sm` is 8px, not a
  // container size: a layout width is a `width` name (`max-w-content-reading`) or `max-w-(--container-…)`. The kit's own specs keep the
  // 4px scale (`gap-2`); the names are for products, and follow a theme that sets `space.*`.
  space: {
    "3xs": "space.3xs",
    "2xs": "space.2xs",
    xs: "space.xs",
    sm: "space.sm",
    "sm-md": "space.smMd",
    md: "space.md",
    "md-lg": "space.mdLg",
    lg: "space.lg",
    "lg-xl": "space.lgXl",
    xl: "space.xl",
    "2xl": "space.2xl",
    "3xl": "space.3xl",
    "4xl": "space.4xl",
    "5xl": "space.5xl",
  },
  width: {
    sidebar: "size.layout.sidebar",
    rail: "size.layout.rail",
    "pane-list": "size.layout.paneList",
    "pane-aside": "size.layout.paneAside",
    "content-reading": "size.layout.contentReading",
    // `prose` alone would be `max-w-prose`, which Tailwind keeps as its own static 65ch utility whatever the theme says
    "content-prose": "size.layout.prose",
    "dialog-sm": "dialog.width",
    "dialog-md": "dialog.widthForm",
    "dialog-auth": "size.layout.dialogAuth",
    // A side sheet's panel (480); any other width is the product's own class
    sheet: "sheet.width",
    // A tooltip bubble's widest, and a hover card's width
    "tooltip-max": "tooltip.maxWidth",
    "hover-card": "hoverCard.width",
    "search-min": "size.layout.topBarSearchMin",
    "search-max": "size.layout.topBarSearchMax",
  },
  text: {
    micro: { size: "font.size.micro" },
    caption: { size: "font.size.caption", lineHeight: "font.lineHeight.caption" },
    "body-sm": { size: "font.size.bodySm", lineHeight: "font.lineHeight.bodySm" },
    body: { size: "font.size.body", lineHeight: "font.lineHeight.body" },
    title: { size: "font.size.title", lineHeight: "font.lineHeight.title" },
    lead: { size: "font.size.lead", lineHeight: "font.lineHeight.lead" },
    h3: { size: "font.size.h3", lineHeight: "font.lineHeight.h3" },
    h2: { size: "font.size.h2", lineHeight: "font.lineHeight.h2" },
    h1: { size: "font.size.h1", lineHeight: "font.lineHeight.h1" },
    display: { size: "font.size.display", lineHeight: "font.lineHeight.display" },
    "large-title": { size: "font.size.largeTitle" },
  },
  font: {
    sans: "font.family.sans",
    heading: "font.family.display",
    mono: "font.family.mono",
    accent: "font.family.accent",
  },
  fontWeight: {
    normal: "font.weight.normal",
    regular: "font.weight.regular",
    medium: "font.weight.medium",
    semibold: "font.weight.semibold",
    bold: "font.weight.bold",
    black: "font.weight.black",
    // A control's label: Button's weight in 1.2
    control: "font.weight.semibold",
    // An action's label, which the themes set apart (semibold in AntFabric's look, medium in neutral)
    action: "font.weight.action",
  },
  tracking: {
    tight: "font.letterSpacing.tight",
    normal: "font.letterSpacing.normal",
    caps: "font.letterSpacing.caps",
    // A short label set small (a button's shortcut, a file type, the New marker): 0.02em, which 1.2 wrote inline
    wide: "font.letterSpacing.wide",
  },
  leading: {
    // A paragraph that explains (a dialog's description): 1.55 of its size, which 1.2's Dialog wrote inline
    // A short label that may wrap (a tooltip's bubble): 1.35, which 1.2's Tooltip wrote inline
    snug: "font.lineHeight.snug",
    relaxed: "font.lineHeight.relaxed",
  },
  radius: {
    tag: "radius.tag",
    row: "radius.row",
    // A small surface holding controls or a file, 10: MessageActions' bar and AttachmentCard's chip (two readers; no theme sets it apart)
    tile: "radius.tile",
    control: "radius.control",
    input: "radius.input",
    card: "radius.card",
    rail: "radius.rail",
    panel: "radius.panel",
    sheet: "radius.sheet",
    tray: "radius.tray",
    pill: "radius.pill",
    circle: "radius.circle",
    // An action's corners, which the themes set apart (a pill in AntFabric's look, radius-control in neutral)
    action: "radius.action",
    // A floating notice's corners, which the themes set apart (a pill in AntFabric's look, the card's in neutral)
    banner: "radius.banner",
    // A segment of a toggle group, and a toggle: the corner nested inside the track's action corner (a pill in AntFabric's look, 4 in neutral)
    segment: "radius.segment",
    // A checkbox's corner, which the phone sets one point larger
    checkbox: "checkbox.radius",
  },
  shadow: {
    hairline: "elevation.shadow.hairline",
    card: "elevation.shadow.card",
    raise: "elevation.shadow.raise",
    float: "elevation.shadow.float",
    pill: "elevation.shadow.pill",
    menu: "elevation.shadow.menu",
    modal: "elevation.shadow.modal",
    tooltip: "elevation.shadow.tooltip",
    focus: "elevation.shadow.focus",
    glass: "elevation.shadow.glass",
    "glass-contrast": "elevation.shadow.glassContrast",
    // A switch's thumb
    "switch-thumb": "switch.thumbShadow",
  },
  ease: {
    standard: "motion.easing.standard",
    out: "motion.easing.out",
    nudge: "motion.easing.nudge",
  },
  blur: {
    glass: "effect.glass.blur",
    // Behind a modal's scrim (Dialog, AlertDialog): 3px, which 1.2's Dialog wrote inline
    scrim: "effect.scrim.blur",
  },
  duration: {
    fast: "motion.duration.fast",
    base: "motion.duration.base",
    quick: "motion.duration.quick",
    slow: "motion.duration.slow",
  },
  zIndex: {
    sticky: "zIndex.sticky",
    rail: "zIndex.rail",
    menu: "zIndex.menu",
    popover: "zIndex.popover",
    modal: "zIndex.modal",
    toast: "zIndex.toast",
    tooltip: "zIndex.tooltip",
  },
  opacity: {
    disabled: "opacity.disabled",
    muted: "opacity.muted",
    secondary: "opacity.secondary",
    // A hint in its control's ink (a button's shortcut): opacity-secondary in AntFabric's look, 1 in neutral (X-06)
    hint: "opacity.hint",
    // A row still being sent (a message awaiting its server id): opacity-muted in AntFabric's look, 1 in neutral (X-06)
    pending: "opacity.pending",
  },
} as const satisfies SemanticTable;

/** One CSS variable of the vocabulary. A type role is two: its size (`text`) and its line height (`lineHeight`). */
export interface SemanticEntry {
  kind: SemanticKind | "lineHeight";
  /** The 2.0 name, as the table spells it (`primary`, `control-md`, `body`). */
  name: string;
  /** The 1.2 token it is. */
  source: TokenPath;
  /** Its variable: `--primary`, `--control-md`, `--text-body--line-height`. */
  cssVar: string;
  /** The utility an author writes for it (the first of its family: `bg-primary`, `h-control-md`). */
  utility: string;
  /** What `@theme inline` registers, `[key, value]`; absent for the kinds a `@utility` draws. */
  theme?: [string, string];
}

const afVar = cssVarName;
let entries: readonly SemanticEntry[] | undefined;

/** Every variable of the vocabulary, in the table's order. */
export function semanticEntries(): readonly SemanticEntry[] {
  if (entries) return entries;
  const out: SemanticEntry[] = [];
  const own = (kind: SemanticKind, name: string, source: TokenPath, cssVar: string, utility: string, themeKey?: string) =>
    out.push({ kind, name, source, cssVar, utility, ...(themeKey ? { theme: [themeKey, themeKey === cssVar ? `var(${afVar(source)})` : `var(${cssVar})`] as [string, string] } : {}) });
  for (const [name, source] of Object.entries(semantic.color)) own("color", name, source, `--${name}`, `bg-${name}`, `--color-${name}`);
  for (const [name, source] of Object.entries(semantic.size)) own("size", name, source, `--${name}`, `h-${name}`, `--spacing-${name}`);
  for (const [name, source] of Object.entries(semantic.space)) own("space", name, source, `--space-${name}`, `p-${name}`, `--spacing-${name}`);
  for (const [name, source] of Object.entries(semantic.width)) own("width", name, source, `--width-${name}`, `w-${name}`, `--container-${name}`);
  for (const [name, role] of Object.entries(semantic.text) as [string, TextRole][]) {
    own("text", name, role.size, `--text-${name}`, `text-${name}`, `--text-${name}`);
    if (role.lineHeight) out.push({ kind: "lineHeight", name, source: role.lineHeight, cssVar: `--text-${name}--line-height`, utility: `text-${name}`, theme: [`--text-${name}--line-height`, `var(${afVar(role.lineHeight)})`] });
  }
  for (const [name, source] of Object.entries(semantic.font)) own("font", name, source, `--font-${name}`, `font-${name}`, `--font-${name}`);
  for (const [name, source] of Object.entries(semantic.fontWeight)) own("fontWeight", name, source, `--font-weight-${name}`, `font-${name}`, `--font-weight-${name}`);
  for (const [name, source] of Object.entries(semantic.tracking)) own("tracking", name, source, `--tracking-${name}`, `tracking-${name}`, `--tracking-${name}`);
  for (const [name, source] of Object.entries(semantic.leading)) own("leading", name, source, `--leading-${name}`, `leading-${name}`, `--leading-${name}`);
  for (const [name, source] of Object.entries(semantic.radius)) own("radius", name, source, `--radius-${name}`, `rounded-${name}`, `--radius-${name}`);
  for (const [name, source] of Object.entries(semantic.shadow)) own("shadow", name, source, `--shadow-${name}`, `shadow-${name}`, `--shadow-${name}`);
  for (const [name, source] of Object.entries(semantic.ease)) own("ease", name, source, `--ease-${name}`, `ease-${name}`, `--ease-${name}`);
  for (const [name, source] of Object.entries(semantic.blur)) own("blur", name, source, `--blur-${name}`, `backdrop-blur-${name}`, `--blur-${name}`);
  for (const [name, source] of Object.entries(semantic.duration)) own("duration", name, source, `--duration-${name}`, `duration-${name}`);
  for (const [name, source] of Object.entries(semantic.zIndex)) own("zIndex", name, source, `--z-${name}`, `z-${name}`);
  for (const [name, source] of Object.entries(semantic.opacity)) own("opacity", name, source, `--opacity-${name}`, `opacity-${name}`);
  entries = Object.freeze(out);
  return entries;
}

/** The CSS property each `@utility` kind sets. */
export const UTILITY_PROPERTY = { duration: "transition-duration", zIndex: "z-index", opacity: "opacity" } as const;

/**
 * The elements a 1.2 variable can change on: every selector `tokensCss()` and `themeCss()` declare one under. A custom property that
 * references another is worked out where it is declared and then inherited, so each alias is declared on all of them: under a nested
 * root (a `neutral` inside `antfabric`) it is worked out again from that root's own values. Declared only on `:root`, it would carry
 * the outer theme's value into the nested one.
 */
export const SEMANTIC_SCOPE = "[data-af-platform],[data-af-theme],[data-af-os],[data-af-theme-id]";

/** The vocabulary's variables, each an alias of its 1.2 variable, in one block on every scope `SEMANTIC_SCOPE` names. */
export function semanticCss(): string {
  return `${SEMANTIC_SCOPE}{${semanticEntries()
    .map((e) => `${e.cssVar}:var(${afVar(e.source)})`)
    .join(";")}}`;
}

/** A value at a dotted path of a resolved tree, or `undefined`. */
const at = (tree: unknown, path: string): unknown => path.split(".").reduce<unknown>((node, k) => (typeof node === "object" && node !== null ? (node as Record<string, unknown>)[k] : undefined), tree);

/**
 * The vocabulary as plain values for one profile and scheme, by variable: `{ "--primary": "#fe4632", "--control-md": 44, … }`, read from
 * `resolveTokens` (so a theme, a brand and an OS set apply exactly as they do to `t`). For the phone's Uniwind: `ScopedVariables` or
 * `Uniwind.updateCSSVariables`. Sizes are numbers (points), as `resolveTokens` gives them; `web: true` keeps CSS font stacks.
 *
 * Also the 1.2 variables `@theme inline` registers directly (`--af-font-size-body`, `--af-radius-card`, `--af-font-weight-action`: the kinds
 * whose 2.0 name is Tailwind's own theme key, see above), since Uniwind resolves `text-body` and `rounded-card` through them.
 */
export function semanticVars(profile: keyof Tokens["profiles"], scheme: keyof Tokens["themes"], opts: { os?: OS; theme?: Theme; web?: boolean } = {}): Record<string, string | number> {
  const t = resolveTokens(profile, scheme, opts);
  const out: Record<string, string | number> = {};
  for (const e of semanticEntries()) {
    const v = at(t, e.source);
    if (typeof v !== "string" && typeof v !== "number") throw new Error(`semanticVars: ${e.cssVar} is ${e.source}, which ${profile}/${scheme} has no value for`);
    out[e.cssVar] = v;
    if (e.theme?.[1] === `var(${afVar(e.source)})`) out[afVar(e.source)] = v;
  }
  return out;
}
