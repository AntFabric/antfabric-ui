import type { VariantSpec } from "../../variants";
import { cardSpec } from "../display/card";

/**
 * Chart: the vocabulary every chart is drawn in (shadcn's chart API), and the ready-made charts built from it.
 *
 * - `chart` (ChartContainer): the figure. It measures its width (and, once it has laid out, its height), names the figure, says what the
 *   series are (`config`: a label, an icon and a colour per key, written as `--color-<key>` on the web and handed to the library as plain colours
 *   on both kits) and stands in for the plot while it loads, when there are no rows and when the data failed.
 * - `chart-body`: the drawing box under it, as tall as `height` (a step of the 4px scale, as Grid's gap is: "60" is `h-60`, 240). A chart that grows
 *   with its content (a ring over its list) has `height` as its least.
 * - `chart-state`: the box that holds the empty and the error state, the plot's height, centred.
 * - `chart-tooltip-content`: ChartTooltipContent's card, its measure (at least 150, at most 240), inset, corners, hairline and menu shadow; its fill and
 *   edge colour are the chart's tooltip colours, which have no utility (the kit sets them from the resolved tokens).
 * - `chart-legend-content`: ChartLegendContent's row of series keys (toggles while it is given the chart's series). The keys themselves and the tooltip's
 *   card (ChartTooltipContent) are drawn in the chart colours, which have no utility: they read the resolved chart tokens, as the libraries do.
 *
 * Fixed geometry from the 1.2 frame and legend: the box's `flex-col` column, the legend's wrap with a 2px row gap and a 6px column gap.
 */
export const chartSpec = {
  slots: {
    chart: "flex flex-col box-border min-w-0 relative mobile:self-stretch mobile:min-w-0",
    "chart-body": "flex flex-col box-border min-w-0 relative",
    "chart-state": "flex items-center justify-center",
    "chart-legend-content": "flex flex-row box-border min-w-0 relative items-center flex-wrap gap-x-1.5 gap-y-0.5",
    "chart-tooltip-content":
      "flex flex-col box-border relative min-w-37.5 max-w-60 gap-0.5 pt-2 pb-2 ps-2.5 pe-2.5 rounded-control border border-solid shadow-menu font-sans text-size-caption pointer-events-none",
  },
  variants: {
    height: {
      "40": { "chart-state": "h-40" },
      "45": { "chart-state": "h-45" },
      "50": { "chart-state": "h-50" },
      "55": { "chart-state": "h-55" },
      "60": { "chart-state": "h-60" },
      "65": { "chart-state": "h-65" },
      "70": { "chart-state": "h-70" },
      "75": { "chart-state": "h-75" },
      "80": { "chart-state": "h-80" },
    },
    grow: { true: {}, false: {} },
  },
  // The body is as tall as `height`; one that grows with its content (a ring over its key) has it as its least.
  compoundVariants: [
    { when: { height: "40", grow: false }, class: { "chart-body": "h-40" } },
    { when: { height: "40", grow: true }, class: { "chart-body": "min-h-40" } },
    { when: { height: "45", grow: false }, class: { "chart-body": "h-45" } },
    { when: { height: "45", grow: true }, class: { "chart-body": "min-h-45" } },
    { when: { height: "50", grow: false }, class: { "chart-body": "h-50" } },
    { when: { height: "50", grow: true }, class: { "chart-body": "min-h-50" } },
    { when: { height: "55", grow: false }, class: { "chart-body": "h-55" } },
    { when: { height: "55", grow: true }, class: { "chart-body": "min-h-55" } },
    { when: { height: "60", grow: false }, class: { "chart-body": "h-60" } },
    { when: { height: "60", grow: true }, class: { "chart-body": "min-h-60" } },
    { when: { height: "65", grow: false }, class: { "chart-body": "h-65" } },
    { when: { height: "65", grow: true }, class: { "chart-body": "min-h-65" } },
    { when: { height: "70", grow: false }, class: { "chart-body": "h-70" } },
    { when: { height: "70", grow: true }, class: { "chart-body": "min-h-70" } },
    { when: { height: "75", grow: false }, class: { "chart-body": "h-75" } },
    { when: { height: "75", grow: true }, class: { "chart-body": "min-h-75" } },
    { when: { height: "80", grow: false }, class: { "chart-body": "h-80" } },
    { when: { height: "80", grow: true }, class: { "chart-body": "min-h-80" } },
  ],
  defaultVariants: { grow: false },
} as const satisfies VariantSpec;

/** A plot's height, a step of the 4px scale (MISSING_COMPONENTS: sizes as token lengths, not px): "60" is `h-60`, 240. */
export const CHART_HEIGHT_STEPS = { "40": 40, "45": 45, "50": 50, "55": 55, "60": 60, "65": 65, "70": 70, "75": 75, "80": 80 } as const;
export type ChartHeight = keyof typeof CHART_HEIGHT_STEPS;
/** The scale's step, in px (Tailwind's `--spacing` in `theme.css`): a library takes the length a class draws as a number. */
export const SCALE_STEP = 4;

/** The slots of a ready-made chart's chrome, named for the chart (`bar-chart`, `bar-chart-header`, …). */
type Chrome<Id extends string> = { readonly [K in Id | `${Id}-${"body" | "header" | "titles" | "title" | "description" | "actions" | "headline" | "meta" | "period"}`]: string };

/**
 * The chrome a ready-made chart draws, part for part what 1.2's shared chart card drew (`chart-card.ts` in the recipes), named for the chart:
 *
 * - `<id>`: the chart's root, the Card frame (`Card pad="none" shadow="card"`, clipped to its corners), which takes the product's `className`
 *   and native props; a `bare` chart has no frame and its root is the body.
 * - `<id>-body`: the inset (one step in on the phone), a 10px gap, the sans face in the body ink.
 * - `<id>-header`: a row that wraps: the title and the line under it (`-titles`), and at its far end the legend and "View as table" (`-actions`).
 * - `<id>-title`: CardTitle's look (the card's title, by reference to its spec) with the normal tracking 1.2's title named, so an app's heading rules
 *   do not reach it. `<id>-description`: the muted caption under it.
 * - `<id>-headline`: the value on a line of its own, and under it (`-meta`) its Delta and what the change is against (`-period`, the faint caption).
 */
export function chartChrome<Id extends string>(id: Id): Chrome<Id> {
  return {
    [id]: "overflow-hidden",
    [`${id}-body`]: "flex flex-col box-border min-w-0 relative p-4 gap-2.5 font-sans text-foreground mobile:p-3",
    [`${id}-header`]: "flex flex-row box-border min-w-0 relative items-start justify-between flex-wrap gap-2.5",
    [`${id}-titles`]: "flex flex-col box-border min-w-0 relative flex-auto",
    [`${id}-title`]: `${cardSpec.slots["card-title"]} tracking-normal`,
    [`${id}-description`]: "block box-border m-0 min-w-0 wrap-anywhere text-caption font-regular text-muted-foreground",
    [`${id}-actions`]: "flex flex-row box-border min-w-0 relative items-center ml-auto gap-2.5",
    [`${id}-headline`]: "flex flex-col box-border min-w-0 relative items-start gap-1.5",
    [`${id}-meta`]: "flex flex-row box-border min-w-0 relative items-center flex-wrap gap-2",
    [`${id}-period`]: "block box-border m-0 min-w-0 wrap-anywhere text-caption font-regular text-foreground-faint",
  } as Chrome<Id>;
}

/** `bare` (MISSING_COMPONENTS, charts in a message): no Card frame and no inset, and a smaller title. */
function bareChrome<Id extends string>(id: Id) {
  return { true: { [`${id}-body`]: "p-0 mobile:p-0", [`${id}-title`]: "text-body-sm" }, false: {} } as { readonly true: { readonly [K in `${Id}-body` | `${Id}-title`]: string }; readonly false: {} };
}

/**
 * The plot a cartesian chart draws its library in: the arrow keys' stop on the web (recharts' accessibility layer focuses its surface inside it), so
 * it rounds its corners and draws the data accent's edge while the keyboard is in it.
 */
const PLOT = "flex flex-col box-border min-w-0 relative rounded-row focus-within:outline-2 focus-within:outline-solid focus-within:outline-data-accent focus-within:outline-offset-2";

/** BarChart: the chrome and the plot. A horizontal single series on the phone is a ranked list of rows (`barChartSheet`). */
export const barChartSpec = {
  slots: { ...chartChrome("bar-chart"), "bar-chart-plot": PLOT },
  variants: { bare: bareChrome("bar-chart") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/** LineChart: the chrome and the plot. */
export const lineChartSpec = {
  slots: { ...chartChrome("line-chart"), "line-chart-plot": PLOT },
  variants: { bare: bareChrome("line-chart") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/** ComboChart (bars, a dashed line over them, a target): the chrome and the plot. */
export const comboChartSpec = {
  slots: { ...chartChrome("combo-chart"), "combo-chart-plot": PLOT },
  variants: { bare: bareChrome("combo-chart") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/** RadarChart (one polygon per series on shared axes): the chrome and the plot. */
export const radarChartSpec = {
  slots: { ...chartChrome("radar-chart"), "radar-chart-plot": PLOT },
  variants: { bare: bareChrome("radar-chart") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/**
 * The phone's chrome: what 1.2's chart card drew in views and texts (no wrap on the header, the type on each `Text`). A sheet in the spec's shape,
 * read through `defineVariants`; a part's slot is the web's.
 */
export function chartChromeSheet<Id extends string>(id: Id) {
  return {
    slots: {
      [id]: "",
      [`${id}-body`]: "p-3 gap-2.5",
      [`${id}-header`]: "flex-row items-start justify-between gap-2.5",
      [`${id}-titles`]: "flex-1 min-w-0",
      [`${id}-title`]: "font-sans text-title font-semibold text-foreground-strong",
      [`${id}-description`]: "font-sans text-caption font-regular text-muted-foreground",
      [`${id}-headline`]: "items-start gap-1.5",
      [`${id}-period`]: "font-sans text-caption font-regular text-foreground-faint",
    } as { readonly [K in Id | `${Id}-${"body" | "header" | "titles" | "title" | "description" | "headline" | "period"}`]: string },
    variants: { bare: { true: { [`${id}-body`]: "p-0", [`${id}-title`]: "text-body-sm" } as { readonly [K in `${Id}-body` | `${Id}-title`]: string }, false: {} } },
    defaultVariants: { bare: false },
  } as const;
}

/**
 * BarChart on the phone: the chrome (`chartChromeSheet`) and its ranked list (a horizontal single series: rotated bars set their labels sideways on a 390pt screen), 1.2's `rank*` parts:
 * a 12pt gap between rows and 4pt over the first, a row of the label and the value over a pill track 10pt tall (`chart.barHeight`) in the chart track's
 * grey (`chart.trackColor`, which has no utility: the kit sets it from the resolved token), the fill a pill in the series' colour (its width and colour
 * the value's).
 */
const barChrome = chartChromeSheet("bar-chart");
export const barChartPhone = {
  ...barChrome,
  slots: {
    ...barChrome.slots,
    "bar-chart-rank": "gap-3 pt-1",
    "bar-chart-rank-row": "gap-1.5",
    "bar-chart-rank-head": "flex-row justify-between gap-3",
    "bar-chart-rank-label": "shrink font-sans text-size-body-sm font-normal text-foreground",
    "bar-chart-rank-track": "h-2.5 rounded-pill overflow-hidden",
  },
} as const;

/** LineChart on the phone: the chrome. */
export const lineChartPhone = chartChromeSheet("line-chart");

/** ComboChart on the phone: the chrome. */
export const comboChartPhone = chartChromeSheet("combo-chart");

/** RadarChart on the phone: the chrome, and the plot a polygon is centred in (its size is the plot's, as styles). */
const radarChrome = chartChromeSheet("radar-chart");
export const radarChartPhone = { ...radarChrome, slots: { ...radarChrome.slots, "radar-chart-plot": "items-center justify-center rounded-row" } } as const;

/** A `<button>`'s reset, as 1.2's `pressable` wrote it: the type inherited, no edge, no margin, the pointer. */
const PRESS =
  "box-border min-w-0 appearance-none border-0 border-solid border-transparent m-0 text-[length:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit no-underline cursor-pointer";

/**
 * DonutChart: the chrome, the plot (the ring over its key), the ring a step of the scale (`size`: "50" is 200, `chart.donutSize`), the hole's total
 * and its label, and the key's list: as many columns of at least 150 as fit (`grid-cols-chart-keys`, `chart.partMinWidth`), past a hairline.
 */
export const donutChartSpec = {
  slots: {
    ...chartChrome("donut-chart"),
    "donut-chart-plot": "flex flex-col box-border min-w-0 relative items-stretch gap-4 rounded-row",
    "donut-chart-ring": "flex flex-col box-border min-w-0 relative shrink-0 self-center",
    "donut-chart-center": "flex flex-col box-border min-w-0 absolute inset-0 items-center justify-center pointer-events-none text-center",
    "donut-chart-center-label":
      "block box-border m-0 min-w-0 wrap-anywhere max-w-7/10 overflow-hidden text-ellipsis whitespace-nowrap font-sans text-caption text-muted-foreground",
    "donut-chart-list": "grid grid-cols-chart-keys gap-1 [list-style:none] m-0 p-0 pt-3 border-t border-t-border",
  },
  variants: {
    bare: bareChrome("donut-chart"),
    size: {
      "40": { "donut-chart-ring": "size-40" },
      "50": { "donut-chart-ring": "size-50" },
      "60": { "donut-chart-ring": "size-60" },
    },
  },
  defaultVariants: { bare: false, size: "50" },
} as const satisfies VariantSpec;

/**
 * DonutChart's key on the web, an entry per segment (1.2's `item` and its parts): a row button in two columns (`grid-cols-chart-key`: the swatch,
 * then the name over the value and the share), washed while its segment is the one the ring shows (`active`), and beside it the swatch's own 24px
 * toggle (`inset-chart-key-toggle`), centred on the swatch. A segment that is off (`on` false) is all faint, its name struck through and its swatch
 * dimmed. A sheet the kit reads beside the spec: its variants are a segment's state, not props.
 */
export const donutChartKeys = {
  slots: {
    "donut-chart-entry": "block m-0 p-0 relative",
    "donut-chart-item": `grid flex-col relative ${PRESS} grid-cols-chart-key items-center self-stretch text-left font-sans gap-x-2 gap-y-1 ps-2 pe-2 pt-1.5 pb-1.5 rounded-row focus-visible:shadow-focus`,
    "donut-chart-swatch": "size-2.5 rounded-circle",
    "donut-chart-label": "block box-border m-0 min-w-0 wrap-anywhere overflow-hidden text-ellipsis whitespace-nowrap text-caption",
    "donut-chart-figures": "flex flex-row box-border min-w-0 relative items-baseline col-2 gap-2",
    "donut-chart-value": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums text-title font-semibold",
    "donut-chart-share": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums text-caption",
    "donut-chart-toggle": `flex flex-col absolute ${PRESS} p-0 bg-transparent [font-family:inherit] [text-align:inherit] inset-chart-key-toggle size-target-min rounded-circle [box-shadow:none] focus-visible:shadow-focus`,
  },
  variants: {
    on: {
      true: { "donut-chart-label": "text-muted-foreground no-underline", "donut-chart-value": "text-foreground-strong", "donut-chart-share": "text-muted-foreground" },
      false: { "donut-chart-label": "text-foreground-faint line-through", "donut-chart-value": "text-foreground-faint", "donut-chart-share": "text-foreground-faint" },
    },
    active: {
      true: { "donut-chart-item": "bg-accent" },
      false: { "donut-chart-item": "[background:none] hover:bg-accent focus-visible:bg-accent" },
    },
  },
} as const satisfies VariantSpec;

/**
 * DonutChart on the phone (1.2's views and texts): the chrome, the plot, the list past its hairline, a row of a key (at least the 44pt target, washed
 * while its segment is the picked one), the hole's label and the row's name, value and share (each `Text` with its own type). The ring is an entrance
 * (`Enter`), the swatch is drawn in its segment's colour and the toggle is placed over it, all as styles.
 */
const donutChrome = chartChromeSheet("donut-chart");
export const donutChartPhone = {
  ...donutChrome,
  slots: {
    ...donutChrome.slots,
    "donut-chart-plot": "items-stretch gap-4",
    "donut-chart-list": "self-stretch gap-1 pt-3 border-t border-t-border",
    "donut-chart-item": "flex-row items-center self-stretch min-h-target-min gap-2 px-2 py-1.5 rounded-row",
    "donut-chart-center": "absolute inset-0 items-center justify-center",
  },
} as const;

/**
 * Breakdown: a whole split into parts, with no chart library. The chrome, the plot (no focus edge: the parts are its own stops), the bar of the parts
 * (`chart.splitHeight`, 12, with `chart.splitGap`, 2, between them), a part's segment (its width, colour and rounded outer ends are the data's, as styles),
 * and the list under it in columns of at least 150 (`grid-cols-chart-keys`, `chart.partMinWidth`).
 */
export const breakdownSpec = {
  slots: {
    ...chartChrome("breakdown"),
    "breakdown-plot": "flex flex-col box-border min-w-0 relative rounded-row",
    "breakdown-bar": "flex flex-row box-border min-w-0 relative items-stretch h-3 gap-0.5 mt-1 mb-3.5",
    "breakdown-segment": "min-w-1",
    "breakdown-list": "grid grid-cols-chart-keys gap-1 [list-style:none] m-0 p-0",
  },
  variants: { bare: bareChrome("breakdown") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/**
 * Breakdown's list on the web, a row per part (1.2's `part` and its parts): a button in two columns (the swatch, then the name over the value and the
 * share), washed while it is hovered, pressed, or its part is the one the bar lights (`active`). A sheet the kit reads beside the spec.
 */
export const breakdownParts = {
  slots: {
    "breakdown-entry": "block m-0 p-0",
    "breakdown-part": `grid flex-col relative ${PRESS} grid-cols-chart-key items-center self-stretch -mx-2 text-left font-sans gap-x-2 gap-y-1 ps-2 pe-2 pt-1.5 pb-1.5 rounded-row focus-visible:shadow-focus`,
    "breakdown-swatch": "size-2.5 rounded-circle",
    "breakdown-label": "block box-border m-0 min-w-0 wrap-anywhere overflow-hidden text-ellipsis whitespace-nowrap text-caption text-muted-foreground",
    "breakdown-figures": "flex flex-row box-border min-w-0 relative items-baseline col-2 gap-2",
    "breakdown-value": "tabular-nums text-title font-semibold text-foreground-strong",
    "breakdown-share": "tabular-nums text-caption text-muted-foreground",
  },
  variants: {
    active: {
      true: { "breakdown-part": "bg-accent" },
      false: { "breakdown-part": "[background:none] hover:bg-accent active:bg-accent focus-visible:bg-accent" },
    },
  },
} as const satisfies VariantSpec;

/** Breakdown on the phone (1.2's views and texts): the chrome, the plot, the bar, a segment, the list and a row of it (at least the 44pt target, washed while pressed or picked). */
const breakdownChrome = chartChromeSheet("breakdown");
export const breakdownPhone = {
  ...breakdownChrome,
  slots: {
    ...breakdownChrome.slots,
    "breakdown-plot": "",
    "breakdown-bar": "flex-row items-stretch h-3 gap-0.5 mt-1 mb-3.5",
    "breakdown-segment": "min-w-1",
    "breakdown-list": "self-stretch gap-1",
    "breakdown-part": "flex-row items-center min-h-target-min gap-1 px-2 py-1.5 rounded-row",
  },
} as const;
