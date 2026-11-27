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
  },
  variants: {
    height: {
      "40": { "chart-body": "h-40", "chart-state": "h-40" },
      "45": { "chart-body": "h-45", "chart-state": "h-45" },
      "50": { "chart-body": "h-50", "chart-state": "h-50" },
      "55": { "chart-body": "h-55", "chart-state": "h-55" },
      "60": { "chart-body": "h-60", "chart-state": "h-60" },
      "65": { "chart-body": "h-65", "chart-state": "h-65" },
      "70": { "chart-body": "h-70", "chart-state": "h-70" },
      "80": { "chart-body": "h-80", "chart-state": "h-80" },
    },
  },
} as const satisfies VariantSpec;

/** A plot's height, a step of the 4px scale (MISSING_COMPONENTS: sizes as token lengths, not px): "60" is `h-60`, 240. */
export const CHART_HEIGHT_STEPS = { "40": 40, "45": 45, "50": 50, "55": 55, "60": 60, "65": 65, "70": 70, "80": 80 } as const;
export type ChartHeight = keyof typeof CHART_HEIGHT_STEPS;
/** The scale's step, in px (Tailwind's `--spacing` in `theme.css`): a library takes the length a class draws as a number. */
export const SCALE_STEP = 4;

/** The slots of a ready-made chart's chrome, named for the chart (`bar-chart`, `bar-chart-header`, …). */
type Chrome<Id extends string> = { readonly [K in Id | `${Id}-${"header" | "titles" | "title" | "description" | "actions" | "headline" | "meta" | "period"}`]: string };

/**
 * The chrome a ready-made chart draws, part for part what 1.2's shared chart card drew (`chart-card.ts` in the recipes), named for the chart:
 *
 * - `<id>`: the chart's root, inside the Card frame (`Card pad="none" shadow="card"`) unless the chart is `bare`: the inset (one step in on the
 *   phone), a 10px gap, the sans face in the body ink.
 * - `<id>-header`: a row that wraps: the title and the line under it (`-titles`), and at its far end the legend and "View as table" (`-actions`).
 * - `<id>-title`: CardTitle's look (the card's title, by reference to its spec) with the normal tracking 1.2's title named, so an app's heading rules
 *   do not reach it. `<id>-description`: the muted caption under it.
 * - `<id>-headline`: the value on a line of its own, and under it (`-meta`) its Delta and what the change is against (`-period`, the faint caption).
 */
export function chartChrome<Id extends string>(id: Id): Chrome<Id> {
  return {
    [id]: "flex flex-col box-border min-w-0 relative p-4 gap-2.5 font-sans text-foreground mobile:p-3",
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
  return { true: { [id]: "p-0 mobile:p-0", [`${id}-title`]: "text-body-sm" }, false: {} } as { readonly true: { readonly [K in Id | `${Id}-title`]: string }; readonly false: {} };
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

/**
 * The phone's chrome: what 1.2's chart card drew in views and texts (no wrap on the header, the type on each `Text`). A sheet in the spec's shape,
 * read through `defineVariants`; a part's slot is the web's.
 */
export function chartChromeSheet<Id extends string>(id: Id) {
  return {
    slots: {
      [id]: "p-3 gap-2.5",
      [`${id}-header`]: "flex-row items-start justify-between gap-2.5",
      [`${id}-titles`]: "flex-1 min-w-0",
      [`${id}-title`]: "font-sans text-title font-semibold text-foreground-strong",
      [`${id}-description`]: "font-sans text-caption font-regular text-muted-foreground",
      [`${id}-headline`]: "items-start gap-1.5",
      [`${id}-period`]: "font-sans text-caption font-regular text-foreground-faint",
    } as { readonly [K in Id | `${Id}-${"header" | "titles" | "title" | "description" | "headline" | "period"}`]: string },
    variants: { bare: { true: { [id]: "p-0", [`${id}-title`]: "text-body-sm" } as { readonly [K in Id | `${Id}-title`]: string }, false: {} } },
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
