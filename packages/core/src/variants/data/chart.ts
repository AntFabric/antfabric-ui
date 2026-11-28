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

/** The slots of a ready-made chart's chrome, named for the chart (`bar-chart`, `bar-chart-header`, …); `Headline` false is a chart with no headline (no `-headline`, `-meta`, `-period`). */
type Chrome<Id extends string, Headline extends boolean = true> = { readonly [K in Id | `${Id}-${"body" | "header" | "titles" | "title" | "description" | "actions"}` | (Headline extends true ? `${Id}-${"headline" | "meta" | "period"}` : never)]: string };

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
export function chartChrome<Id extends string>(id: Id): Chrome<Id>;
export function chartChrome<Id extends string>(id: Id, options: { headline: false }): Chrome<Id, false>;
export function chartChrome<Id extends string>(id: Id, options: { headline?: boolean } = {}): Chrome<Id, boolean> {
  const all = {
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
  if (options.headline === false) for (const part of ["headline", "meta", "period"]) delete (all as Record<string, string>)[`${id}-${part}`];
  return all;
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
type ChromeSheetSlots<Id extends string, Headline extends boolean> = { readonly [K in Id | `${Id}-${"body" | "header" | "titles" | "title" | "description"}` | (Headline extends true ? `${Id}-${"headline" | "period"}` : never)]: string };
type ChromeSheet<Id extends string, Headline extends boolean> = {
  readonly slots: ChromeSheetSlots<Id, Headline>;
  readonly variants: { readonly bare: { readonly true: { readonly [K in `${Id}-body` | `${Id}-title`]: string }; readonly false: {} } };
  readonly defaultVariants: { readonly bare: false };
};
export function chartChromeSheet<Id extends string>(id: Id): ChromeSheet<Id, true>;
export function chartChromeSheet<Id extends string>(id: Id, options: { headline: false }): ChromeSheet<Id, false>;
export function chartChromeSheet<Id extends string>(id: Id, options: { headline?: boolean } = {}): ChromeSheet<Id, boolean> {
  const sheet = {
    slots: {
      [id]: "",
      [`${id}-body`]: "p-3 gap-2.5",
      [`${id}-header`]: "flex-row items-start justify-between gap-2.5",
      [`${id}-titles`]: "flex-1 min-w-0",
      [`${id}-title`]: "font-sans text-title font-semibold text-foreground-strong",
      [`${id}-description`]: "font-sans text-caption font-regular text-muted-foreground",
      [`${id}-headline`]: "items-start gap-1.5",
      [`${id}-period`]: "font-sans text-caption font-regular text-foreground-faint",
    },
    variants: { bare: { true: { [`${id}-body`]: "p-0", [`${id}-title`]: "text-body-sm" }, false: {} } },
    defaultVariants: { bare: false },
  } as unknown as ChromeSheet<Id, true>;
  if (options.headline === false) for (const part of ["headline", "period"]) delete (sheet.slots as Record<string, string>)[`${id}-${part}`];
  return sheet;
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

/**
 * GaugeChart: a value against a target on a half ring (the Card chrome, the plot, and 1.2's parts): the plot the ring and its foot are centred in, the ring (a
 * step of the scale wide, `size`: "70" is `w-70`, 280, with `chart.gaugeWidth`; its height is half of that and 8px for the tick's overhang above and below),
 * the middle over the ring's hole (the value, the state mark and what it is of: bottom up, 4px short of the ring's base) and the foot under it (0, the
 * target and the most, as wide as the ring). The ring's colours are the chart's, which have no utility: the kit reads the resolved tokens.
 */
export const gaugeChartSpec = {
  slots: {
    ...chartChrome("gauge-chart"),
    "gauge-chart-plot": `${PLOT} items-center justify-center flex-1`,
    "gauge-chart-ring": "flex flex-col box-border min-w-0 relative",
    "gauge-chart-center": "flex flex-col box-border min-w-0 absolute left-0 right-0 top-0 bottom-1 items-center justify-end pb-0.5 pointer-events-none text-center",
    "gauge-chart-value": "flex flex-row items-center box-border min-w-0 relative gap-1",
    "gauge-chart-center-label": "block box-border m-0 min-w-0 wrap-anywhere max-w-7/10 overflow-hidden text-ellipsis whitespace-nowrap font-sans text-caption text-muted-foreground",
    "gauge-chart-foot": "flex flex-row box-border min-w-0 relative items-center justify-between mt-1.5 font-sans tabular-nums text-caption text-foreground-faint",
  },
  variants: {
    bare: bareChrome("gauge-chart"),
    size: {
      "40": { "gauge-chart-ring": "w-40 h-22", "gauge-chart-foot": "w-40" },
      "45": { "gauge-chart-ring": "w-45 h-24.5", "gauge-chart-foot": "w-45" },
      "50": { "gauge-chart-ring": "w-50 h-27", "gauge-chart-foot": "w-50" },
      "55": { "gauge-chart-ring": "w-55 h-29.5", "gauge-chart-foot": "w-55" },
      "60": { "gauge-chart-ring": "w-60 h-32", "gauge-chart-foot": "w-60" },
      "65": { "gauge-chart-ring": "w-65 h-34.5", "gauge-chart-foot": "w-65" },
      "70": { "gauge-chart-ring": "w-70 h-37", "gauge-chart-foot": "w-70" },
      "75": { "gauge-chart-ring": "w-75 h-39.5", "gauge-chart-foot": "w-75" },
      "80": { "gauge-chart-ring": "w-80 h-42", "gauge-chart-foot": "w-80" },
    },
  },
  defaultVariants: { bare: false, size: "70" },
} as const satisfies VariantSpec;

/** A gauge's width, a step of the 4px scale: "70" is 280 (the web and desktop's `chart.gaugeWidth`), "55" is 220 (the phone's). */
export const GAUGE_STEPS = { "40": 40, "45": 45, "50": 50, "55": 55, "60": 60, "65": 65, "70": 70, "75": 75, "80": 80 } as const;
export type GaugeStep = keyof typeof GAUGE_STEPS;

/**
 * GaugeChart on the phone: the chrome, the plot, the middle (its height is the ring's, as a style: the ring's size is the product's) and its label, and the
 * foot's row with the type its three texts take. The ring and its foot are sized as styles from the step.
 */
const gaugeChrome = chartChromeSheet("gauge-chart");
export const gaugeChartPhone = {
  ...gaugeChrome,
  slots: {
    ...gaugeChrome.slots,
    "gauge-chart-plot": "items-center justify-center flex-1",
    "gauge-chart-center": "absolute left-0 right-0 top-0 items-center justify-end pb-0.5",
    "gauge-chart-value": "flex-row items-center gap-1",
    "gauge-chart-center-label": "max-w-7/10 font-sans text-caption font-normal text-muted-foreground",
    "gauge-chart-foot": "flex-row justify-between mt-1.5 font-sans text-caption font-normal text-foreground-faint",
  },
} as const;

/**
 * GoalRings: up to three goals as nested rings with the overall share in the middle, each goal listed beside them (under them when the card is too narrow for
 * both: `goalRingsLayout`). The ring is a step of the scale square (`size`: "47" is `size-47`, 188, with `chart.ringSize`; 200 on the phone), the middle
 * over its hole, and the list: a row per goal (`-goal`, a button that lights its ring) of its swatch and name (`-head`, `-swatch`, `-label`) over what is done of
 * the target and what is left (`-figures`, `-of`, `-done`, `-left`). The swatch's colour and a dimmed row's opacity are the data's, as styles.
 */
export const goalRingsSpec = {
  slots: {
    ...chartChrome("goal-rings", { headline: false }),
    "goal-rings-plot": PLOT,
    "goal-rings-rings": "flex box-border min-w-0 relative gap-6",
    "goal-rings-ring": "flex flex-col box-border min-w-0 relative shrink-0",
    "goal-rings-center": "flex flex-col box-border min-w-0 absolute inset-0 items-center justify-center pointer-events-none text-center",
    "goal-rings-center-label": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-caption text-muted-foreground",
    "goal-rings-list": "flex flex-col box-border min-w-0 relative [list-style:none] m-0 p-0 flex-1 self-stretch justify-center gap-3",
    "goal-rings-entry": "block m-0 p-0",
    "goal-rings-goal": `flex flex-col relative ${PRESS} p-0 [background:none] self-stretch text-left font-sans gap-1 rounded-row focus-visible:shadow-focus transition-dim`,
    "goal-rings-head": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "goal-rings-swatch": "shrink-0 size-2.5 rounded-circle",
    "goal-rings-label": "block box-border m-0 min-w-0 wrap-anywhere flex-1 text-body-sm text-muted-foreground",
    "goal-rings-figures": "flex flex-row box-border min-w-0 relative flex-wrap items-baseline gap-x-2 ps-4.5",
    "goal-rings-of": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums text-size-caption leading-5 text-muted-foreground",
    "goal-rings-done": "font-semibold text-title text-foreground-strong",
    "goal-rings-left": "block box-border m-0 min-w-0 wrap-anywhere text-caption text-foreground-faint",
  },
  variants: {
    bare: bareChrome("goal-rings"),
    size: {
      "40": { "goal-rings-ring": "size-40" },
      "44": { "goal-rings-ring": "size-44" },
      "47": { "goal-rings-ring": "size-47" },
      "50": { "goal-rings-ring": "size-50" },
      "55": { "goal-rings-ring": "size-55" },
      "60": { "goal-rings-ring": "size-60" },
    },
  },
  defaultVariants: { bare: false, size: "47" },
} as const satisfies VariantSpec;

/** A goal ring's size, a step of the 4px scale: "47" is 188 (the web and desktop's `chart.ringSize`), "50" is 200 (the phone's). */
export const RING_SIZE_STEPS = { "40": 40, "44": 44, "47": 47, "50": 50, "55": 55, "60": 60 } as const;
export type GoalRingsStep = keyof typeof RING_SIZE_STEPS;

/**
 * GoalRings' state, which a prop does not name: the rings beside the list, or the list under them when the card is too narrow for both (the measured width), and a
 * goal's row stepped back while another is lit (`dim`: the kit's ratio, 38%, which no role names). A sheet the kit reads beside the spec.
 */
export const goalRingsState = {
  slots: { "goal-rings-rings": "", "goal-rings-ring": "", "goal-rings-goal": "" },
  variants: {
    stacked: {
      true: { "goal-rings-rings": "flex-col items-stretch", "goal-rings-ring": "self-center" },
      false: { "goal-rings-rings": "flex-row items-center", "goal-rings-ring": "self-auto" },
    },
    dim: {
      true: { "goal-rings-goal": "opacity-38" },
      false: { "goal-rings-goal": "opacity-100" },
    },
  },
  defaultVariants: { stacked: false, dim: false },
} as const satisfies VariantSpec;

/**
 * GoalRings on the phone (1.2's views and texts): the chrome, the rings stacked over the list, the ring centred (its size is a style), the middle, the list
 * and a goal's parts: each `Text` takes the type of its slot (the sizes and line heights are the phone's), and the row's figures wrap.
 */
const ringsChrome = chartChromeSheet("goal-rings", { headline: false });
export const goalRingsPhone = {
  ...ringsChrome,
  slots: {
    ...ringsChrome.slots,
    "goal-rings-rings": "items-stretch gap-4",
    "goal-rings-center": "absolute inset-0 items-center justify-center",
    "goal-rings-center-label": "max-w-full font-sans text-caption font-normal text-muted-foreground",
    "goal-rings-list": "self-stretch gap-3",
    "goal-rings-goal": "gap-1 rounded-row",
    "goal-rings-head": "flex-row items-center gap-2",
    "goal-rings-swatch": "size-2.5 rounded-circle",
    "goal-rings-label": "flex-1 font-sans text-body-sm font-normal text-muted-foreground",
    "goal-rings-figures": "flex-row flex-wrap items-baseline gap-x-2 ps-4.5",
    "goal-rings-of": "font-sans text-size-caption font-normal leading-5.5 text-muted-foreground",
    "goal-rings-done": "font-sans font-semibold text-title text-foreground-strong",
    "goal-rings-left": "font-sans text-caption font-normal text-foreground-faint",
  },
  variants: { ...ringsChrome.variants, dim: { true: { "goal-rings-goal": "opacity-38" }, false: { "goal-rings-goal": "opacity-100" } } },
  defaultVariants: { bare: false, dim: false },
} as const;

/**
 * PeriodCompare: this period against the last, a column of totals beside a line chart (above it, in a row, on the phone). The chrome has no headline: the
 * totals are the key. `-compare` is the row of the two, `-side` the totals (a hairline between them and the plot), a `-figure` for each (its `-caption` with the
 * line's `-key`, the MetricValue, for this period a `-foot` of a Delta and what it is `-period` against, and a `-note`), and the chart (`-chart`, at least
 * `chart.listMinWidth` wide, filling what the totals leave) with its `-plot`. The key's colour and dash are the series', as styles.
 */
export const periodCompareSpec = {
  slots: {
    ...chartChrome("period-compare", { headline: false }),
    "period-compare-compare": "flex flex-row box-border min-w-0 relative items-stretch flex-wrap gap-5",
    "period-compare-side": "flex flex-col box-border min-w-0 relative shrink-0 justify-center w-45 gap-4.5 pr-5 border-r border-r-border",
    "period-compare-figure": "flex flex-col box-border min-w-0 relative m-0 flex-1 gap-1",
    "period-compare-caption": "flex flex-row items-center box-border min-w-0 relative gap-1.5 font-sans text-caption text-muted-foreground",
    "period-compare-key": "shrink-0 h-0 w-3.5 border-t-2",
    "period-compare-foot": "flex flex-row items-center box-border min-w-0 relative flex-wrap gap-2",
    "period-compare-period": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-caption font-regular text-foreground-faint",
    "period-compare-note": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-caption text-foreground-faint",
    "period-compare-chart": "grow shrink basis-50",
    "period-compare-plot": PLOT,
  },
  variants: { bare: bareChrome("period-compare") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/** PeriodCompare on the phone: the chrome, the totals in a row over the chart with a hairline under them, and each part's type on its `Text`. */
const compareChrome = chartChromeSheet("period-compare", { headline: false });
export const periodComparePhone = {
  ...compareChrome,
  slots: {
    ...compareChrome.slots,
    "period-compare-compare": "gap-3",
    "period-compare-side": "flex-row items-start gap-3 pb-3 border-b border-b-border",
    "period-compare-figure": "flex-1 mobile:min-w-0 gap-1",
    "period-compare-caption": "flex-row items-center gap-1.5 font-sans text-caption font-normal text-muted-foreground",
    "period-compare-key": "shrink-0 h-0 w-3.5 border-t-2",
    "period-compare-foot": "flex-row items-center flex-wrap gap-2",
    "period-compare-period": "font-sans text-caption font-normal text-foreground-faint",
    "period-compare-note": "font-sans text-caption font-normal text-foreground-faint",
  },
} as const;

/**
 * MetricTabs: a strip of tabs, one per metric, under the card's header, and the chosen metric drawn as bars. The chrome has no headline. `-list` is the strip
 * (it bleeds to the card's edges, 16px, and scrolls sideways with no scrollbar), `-trigger` a tab (a column of its `-label`, with the metric's `-swatch`, over its total;
 * washed under the pointer and pressed, recessed while chosen, ringed in the data accent under the keyboard), `-rule` the bar along its foot in the metric's colour
 * while it is the chosen one, and `-plot` the plot. A tab's colours are the series', as styles.
 */
export const metricTabsSpec = {
  slots: {
    ...chartChrome("metric-tabs", { headline: false }),
    "metric-tabs-tabs": "contents",
    "metric-tabs-panel": "flex flex-col box-border min-w-0 relative focus-visible:outline-none focus-visible:shadow-focus",
    "metric-tabs-list": "flex flex-row box-border min-w-0 relative items-stretch self-stretch -mx-4 overflow-x-auto overflow-y-hidden scrollbar-none border-t border-b border-t-border border-b-border",
    "metric-tabs-trigger": `flex flex-col relative ${PRESS} items-start justify-center text-start font-sans grow shrink basis-0 px-4 py-3 min-w-35 gap-1 border-s border-s-border hover:bg-accent active:bg-accent focus-visible:inset-ring focus-visible:inset-ring-data-accent`,
    "metric-tabs-swatch": "shrink-0 size-2 rounded-circle",
    "metric-tabs-label": "flex flex-row items-center box-border min-w-0 relative gap-1.5 text-caption text-muted-foreground",
    "metric-tabs-rule": "absolute left-0 right-0 -bottom-px h-0.5 pointer-events-none transition-dim",
    "metric-tabs-plot": PLOT,
  },
  variants: { bare: bareChrome("metric-tabs") },
  defaultVariants: { bare: false },
} as const satisfies VariantSpec;

/** MetricTabs' tab state, which a prop does not name: the first tab has no rule to its left (the card's edge is there), and the rule shows under the chosen one. A sheet the kit reads beside the spec. */
export const metricTabsState = {
  slots: { "metric-tabs-trigger": "", "metric-tabs-rule": "" },
  variants: {
    first: { true: { "metric-tabs-trigger": "border-s-0" }, false: {} },
    on: { true: { "metric-tabs-trigger": "bg-recessed hover:bg-recessed active:bg-recessed", "metric-tabs-rule": "opacity-100" }, false: { "metric-tabs-trigger": "[background:none]", "metric-tabs-rule": "opacity-clear" } },
  },
  defaultVariants: { first: false, on: false },
} as const satisfies VariantSpec;

/**
 * MetricTabs on the phone: the chrome, the strip bleeding to the card's edges (12pt) and a tab (a pressable column: more than three scroll sideways, each at
 * least as wide as the web's, `scrolled`), its swatch, label and the rule along its foot. The chosen tab is recessed.
 */
const tabsChrome = chartChromeSheet("metric-tabs", { headline: false });
export const metricTabsPhone = {
  ...tabsChrome,
  slots: {
    ...tabsChrome.slots,
    "metric-tabs-tabs": "gap-2.5",
    "metric-tabs-list": "flex-row self-stretch -mx-3 border-t border-b border-t-border border-b-border",
    "metric-tabs-trigger": "flex-1 mobile:min-w-0 items-start justify-center px-3 py-2.5 gap-1 border-s border-s-border active:bg-accent",
    "metric-tabs-swatch": "size-2 rounded-circle",
    "metric-tabs-label": "flex-row items-center gap-1.5 font-sans text-caption font-normal text-muted-foreground",
    "metric-tabs-rule": "absolute left-0 right-0 -bottom-px h-0.5",
  },
  variants: {
    ...tabsChrome.variants,
    first: { true: { "metric-tabs-trigger": "border-s-0" }, false: {} },
    on: { true: { "metric-tabs-trigger": "bg-recessed active:bg-recessed", "metric-tabs-rule": "opacity-100" }, false: { "metric-tabs-rule": "opacity-clear" } },
    scrolled: { true: { "metric-tabs-trigger": "flex-none grow-0 shrink-0 basis-auto min-w-35" }, false: {} },
  },
  defaultVariants: { bare: false, first: false, on: false, scrolled: false },
} as const;
