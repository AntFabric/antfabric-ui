import type { VariantSpec } from "../../variants";

/**
 * Layout batch 2: type, scrolling and the pane. None draws anything interactive of its own (a ScrollArea that scrolls takes focus, with the
 * kit's ring), and every size is a role or a class through `className`, as in `layout.ts`.
 *
 * - `text`: words in one of the type roles (`text-body`: size and line height), a text ink, a weight and an alignment. `truncate` and `lines`
 *   are the web's `truncate` / `line-clamp-N`; the phone says them with `numberOfLines`, so it leaves those classes out. `caps` is the caps
 *   role (`uppercase tracking-caps`), as a section label or a Mac key cap spaces its letters.
 * - `scroll-area`: a clipped box with a viewport that scrolls and the bars that show it. A bar is drawn by Radix on the web; the phone's
 *   ScrollView draws its own, so it uses the root and the viewport only. `scrollbar="native"` (web) draws no Radix bars: the viewport scrolls
 *   itself and the platform's bars show.
 * - `pane-header`: the strip every pane starts with. A row that wraps: the leading mark, the heading (title over description), the actions,
 *   and `below` (tabs or filters) on a row of its own, under a hairline.
 * - `pane`: a full-height row of the main column (header, body, footer) and an optional aside.
 * - `side-column`: a fixed-width column with a hairline on its inner edge.
 */
export const textSpec = {
  slots: { text: "block box-border m-0 min-w-0 font-sans" },
  variants: {
    variant: {
      micro: { text: "text-micro" },
      caption: { text: "text-caption" },
      "body-sm": { text: "text-body-sm" },
      body: { text: "text-body" },
      title: { text: "text-title" },
      lead: { text: "text-lead" },
      h3: { text: "text-h3" },
      h2: { text: "text-h2" },
      h1: { text: "text-h1" },
      display: { text: "text-display" },
    },
    tone: {
      default: { text: "text-foreground" },
      strong: { text: "text-foreground-strong" },
      subtle: { text: "text-foreground-subtle" },
      faint: { text: "text-foreground-faint" },
      muted: { text: "text-muted-foreground" },
      brand: { text: "text-primary-text" },
      danger: { text: "text-destructive-text" },
      success: { text: "text-success" },
      warning: { text: "text-warning" },
      info: { text: "text-info" },
      link: { text: "text-link" },
    },
    weight: {
      normal: { text: "font-normal" },
      medium: { text: "font-medium" },
      semibold: { text: "font-semibold" },
      bold: { text: "font-bold" },
    },
    align: {
      start: { text: "text-start" },
      center: { text: "text-center" },
      end: { text: "text-end" },
    },
    lines: {
      "1": { text: "line-clamp-1" },
      "2": { text: "line-clamp-2" },
      "3": { text: "line-clamp-3" },
      "4": { text: "line-clamp-4" },
      "5": { text: "line-clamp-5" },
      "6": { text: "line-clamp-6" },
    },
    truncate: {
      true: { text: "truncate" },
      false: {},
    },
    mono: {
      true: { text: "font-mono" },
      false: {},
    },
    caps: {
      true: { text: "uppercase tracking-caps" },
      false: {},
    },
  },
  defaultVariants: { variant: "body", tone: "default", weight: "normal", align: "start" },
} as const satisfies VariantSpec;

export const scrollAreaSpec = {
  slots: {
    "scroll-area": "flex flex-col box-border min-w-0 min-h-0 relative overflow-hidden",
    "scroll-area-viewport": "size-full mobile:h-auto min-h-0 rounded-[inherit] focus-visible:outline-none focus-visible:inset-ring focus-visible:inset-ring-ring",
  },
  variants: {
    // Radix wraps the viewport's content in `display: table; min-width: 100%` (an inline style, hence `!`), which grows to the widest row
    // instead of the viewport's width, so a row's `truncate` never fires. Scrolling along y only lays that wrapper out as a block at the
    // viewport's width; x and both leave it a table, which is what lets content grow wider than the viewport.
    axis: {
      y: {},
      x: {},
      both: {},
    },
    // `native` is the platform's own bars: the viewport is a plain element that scrolls itself (no Radix wrapper, no hidden bars), along the axis.
    scrollbar: {
      drawn: {},
      native: {},
    },
  },
  compoundVariants: [
    { when: { axis: "y", scrollbar: "drawn" }, class: { "scroll-area-viewport": "[&>div]:block!" } },
    { when: { axis: "y", scrollbar: "native" }, class: { "scroll-area-viewport": "overflow-x-hidden overflow-y-auto" } },
    { when: { axis: "x", scrollbar: "native" }, class: { "scroll-area-viewport": "overflow-x-auto overflow-y-hidden" } },
    { when: { axis: "both", scrollbar: "native" }, class: { "scroll-area-viewport": "overflow-auto" } },
  ],
  // The phone passes `axis` only, and its viewport reads the same drawn rule as before.
  defaultVariants: { scrollbar: "drawn" },
} as const satisfies VariantSpec;

/**
 * The web's bars, which Radix draws only once it has measured the viewport (never in a server render, so they are not slots of the spec the
 * variants check reads): the bar by its orientation, and the thumb.
 */
export const scrollAreaBars = {
  scrollbar:
    "flex touch-none select-none p-0.5 transition-colors data-[state=hidden]:invisible data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col",
  thumb: "relative flex-1 rounded-pill bg-border-strong",
} as const;

export const paneHeaderSpec = {
  slots: {
    "pane-header": "flex flex-row flex-wrap items-center box-border min-w-0 gap-x-3 gap-y-2 px-gutter-pane py-3 border-b border-border",
    "pane-header-leading": "flex flex-row items-center shrink-0 gap-2",
    "pane-header-heading": "flex flex-col flex-1 min-w-0",
    "pane-header-title": "block m-0 min-w-0 truncate font-sans text-title font-semibold text-foreground-strong",
    "pane-header-description": "block m-0 min-w-0 truncate font-sans text-caption text-muted-foreground",
    "pane-header-actions": "flex flex-row items-center shrink-0 gap-2",
    "pane-header-below": "flex flex-row items-center min-w-0 basis-full gap-2",
  },
} as const satisfies VariantSpec;

export const paneSpec = {
  slots: {
    pane: "flex flex-row box-border min-w-0 min-h-0 h-full mobile:h-auto bg-background",
    "pane-main": "flex flex-col flex-1 box-border min-w-0 min-h-0",
    "pane-body": "flex-1 min-h-0",
    "pane-footer": "flex flex-col box-border min-w-0 px-gutter-pane py-3 border-t border-border",
    "pane-aside": "flex flex-col shrink-0 box-border min-w-0 min-h-0 w-pane-aside mobile:max-w-1/2 border-s border-border",
  },
} as const satisfies VariantSpec;

export const sideColumnSpec = {
  slots: { "side-column": "flex flex-col shrink-0 box-border min-w-0 min-h-0" },
  variants: {
    width: {
      sidebar: { "side-column": "w-sidebar" },
      rail: { "side-column": "w-rail" },
      "pane-list": { "side-column": "w-pane-list" },
      "pane-aside": { "side-column": "w-pane-aside" },
    },
    tone: {
      background: { "side-column": "bg-background" },
      card: { "side-column": "bg-card" },
      muted: { "side-column": "bg-muted" },
      sidebar: { "side-column": "bg-sidebar" },
      raised: { "side-column": "bg-raised" },
      chrome: { "side-column": "bg-chrome" },
      recessed: { "side-column": "bg-recessed" },
    },
    side: {
      start: { "side-column": "border-e border-border" },
      end: { "side-column": "border-s border-border" },
    },
  },
  defaultVariants: { width: "sidebar", tone: "sidebar", side: "start" },
} as const satisfies VariantSpec;
