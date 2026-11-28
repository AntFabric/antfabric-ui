import type { VariantSpec } from "../../variants";

/**
 * The small figures of a KPI: MetricValue, Delta, Sparkline, SparkBars, Meter and ProgressRing (P4). Each is a leaf the cards, tiles and tables
 * embed, so each draws one `data-slot` per part and reads only the vocabulary and the scale.
 *
 * - `metric-value`: a number as a headline, the digits strong and tight (`tracking-tight`, normal at `sm`) in the face's lead, h2, h1 or display
 *   size (one step down on the phone, where a 38px figure does not fit). The figures are proportional: tabular ones are for numbers that
 *   stack in a column. `metric-value-unit`: a symbol or unit around the digits, a share of their size with a little air either side
 *   (`text-size-affix`, `mx-affix`: ratios, which no scale class spells), fainter and a step lighter.
 * - `delta`: an arrow and the change, one colour for the pair (`deltaTone`: which colour is the sign against `inverse`, not a prop). `badge`
 *   sits them on the soft fill of that hue. `delta-icon` is the arrow (the icon's step of the scale), `delta-value` the number, tabular.
 * - `sparkline`, `spark-bars`: the line and the bars are drawn by the chart library; the slot is their frame, `inline-block` (the line's `flush`
 *   is `block`, edge to edge). A Sparkline's width and height are steps of the 4px scale ("30" is `w-30`, 120), as every chart's height is. The
 *   phone clips the frame.
 * - `meter`: a value against a capacity, a column of the head (label and value) over the track (`compact` is a row, track then value, and
 *   the root's narrowest, `min-w-40`, is left to the head). `meter-track` is the groove (its colour is the chart's track colour, which has no
 *   utility: the kit sets it from the resolved token), `meter-fill` the bar: as wide as the track and slid out of it (the web writes the
 *   translation, the phone its width), in the kind's colour until a threshold turns it (`meterTone`). `meter-icon` is the state mark.
 * - `progress-ring`: a value against its goal as a ring the chart library draws, a step of the scale (`size`: "14" is 56; 48 on the phone when
 *   none is given), with its text in the middle (`progress-ring-center`, in the chart's face, which the kit sets from the token).
 */
export const metricValueSpec = {
  slots: {
    "metric-value": "inline-flex items-baseline whitespace-nowrap leading-figure proportional-nums font-sans font-semibold text-foreground-strong tracking-tight",
    "metric-value-unit": "text-size-affix mx-affix text-foreground-subtle font-medium tracking-normal",
  },
  variants: {
    size: {
      sm: { "metric-value": "text-size-lead tracking-normal" },
      md: { "metric-value": "text-size-h2 mobile:text-size-h3" },
      lg: { "metric-value": "text-size-h1 mobile:text-size-h2" },
      xl: { "metric-value": "text-size-display mobile:text-size-h1" },
    },
  },
  defaultVariants: { size: "md" },
} as const satisfies VariantSpec;

export const deltaSpec = {
  slots: {
    delta: "flex flex-row items-center box-border min-w-0 relative self-start shrink-0 gap-0.5",
    "delta-icon": "block shrink-0",
    "delta-value": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums leading-none font-sans font-semibold",
  },
  variants: {
    size: {
      sm: { "delta-icon": "size-icon-sm", "delta-value": "text-size-micro" },
      md: { "delta-icon": "size-icon-md", "delta-value": "text-size-caption" },
      lg: { "delta-icon": "size-icon-default", "delta-value": "text-size-body" },
    },
    variant: {
      text: {},
      badge: { delta: "rounded-pill pl-1.5 pr-1.5 pt-1 pb-1" },
    },
  },
  defaultVariants: { size: "md", variant: "text" },
} as const satisfies VariantSpec;

/**
 * Delta's ink and fill by tone: good, bad or neither. The tone is the sign against `inverse` (up is good unless `inverse`), two inputs a variant
 * cannot join, so the kit picks it and reads this sheet beside the spec. The arrow and the number are one ink (the data palette's own, on the
 * soft fill of the same hue in a badge); no change is the muted ink on the muted fill.
 */
export const deltaTone = {
  slots: { delta: "", "delta-icon": "", "delta-value": "" },
  variants: {
    tone: {
      positive: { "delta-icon": "text-data-positive-soft-foreground", "delta-value": "text-data-positive-soft-foreground" },
      negative: { "delta-icon": "text-data-negative-soft-foreground", "delta-value": "text-data-negative-soft-foreground" },
      neutral: { "delta-icon": "text-muted-foreground", "delta-value": "text-muted-foreground" },
    },
    badge: { true: {}, false: {} },
  },
  compoundVariants: [
    { when: { tone: "positive", badge: true }, class: { delta: "bg-data-positive-soft" } },
    { when: { tone: "negative", badge: true }, class: { delta: "bg-data-negative-soft" } },
    { when: { tone: "neutral", badge: true }, class: { delta: "bg-muted" } },
  ],
  defaultVariants: { badge: false },
} as const satisfies VariantSpec;

/** A Sparkline's width or height, a step of the 4px scale (MISSING_COMPONENTS, sizes as token lengths): "30" is `w-30`, 120px (points on the phone). */
export const SPARK_STEPS = { "6": 6, "6.5": 6.5, "8": 8, "8.5": 8.5, "9": 9, "9.5": 9.5, "10": 10, "12": 12, "14": 14, "16": 16, "20": 20, "21": 21, "23": 23, "24": 24, "30": 30, "32": 32, "40": 40, "48": 48, "56": 56, "60": 60, "70": 70, "80": 80 } as const;
export type SparkStep = keyof typeof SPARK_STEPS;
/** A Sparkline's width: a step, or `full` (the box it sits in: a trend bled to a card's edges, which the Sparkline measures for its drawing). */
export type SparkWidth = SparkStep | "full";

export const sparklineSpec = {
  slots: { sparkline: "inline-block shrink-0 mobile:overflow-hidden" },
  variants: {
    width: {
      "6": { "sparkline": "w-6" },
      "6.5": { "sparkline": "w-6.5" },
      "8": { "sparkline": "w-8" },
      "8.5": { "sparkline": "w-8.5" },
      "9": { "sparkline": "w-9" },
      "9.5": { "sparkline": "w-9.5" },
      "10": { "sparkline": "w-10" },
      "12": { "sparkline": "w-12" },
      "14": { "sparkline": "w-14" },
      "16": { "sparkline": "w-16" },
      "20": { "sparkline": "w-20" },
      "21": { "sparkline": "w-21" },
      "23": { "sparkline": "w-23" },
      "24": { "sparkline": "w-24" },
      "30": { "sparkline": "w-30" },
      "32": { "sparkline": "w-32" },
      "40": { "sparkline": "w-40" },
      "48": { "sparkline": "w-48" },
      "56": { "sparkline": "w-56" },
      "60": { "sparkline": "w-60" },
      "70": { "sparkline": "w-70" },
      "80": { "sparkline": "w-80" },
      full: { "sparkline": "w-full" },
    },
    height: {
      "6": { "sparkline": "h-6" },
      "6.5": { "sparkline": "h-6.5" },
      "8": { "sparkline": "h-8" },
      "8.5": { "sparkline": "h-8.5" },
      "9": { "sparkline": "h-9" },
      "9.5": { "sparkline": "h-9.5" },
      "10": { "sparkline": "h-10" },
      "12": { "sparkline": "h-12" },
      "14": { "sparkline": "h-14" },
      "16": { "sparkline": "h-16" },
      "20": { "sparkline": "h-20" },
      "21": { "sparkline": "h-21" },
      "23": { "sparkline": "h-23" },
      "24": { "sparkline": "h-24" },
      "30": { "sparkline": "h-30" },
      "32": { "sparkline": "h-32" },
      "40": { "sparkline": "h-40" },
      "48": { "sparkline": "h-48" },
      "56": { "sparkline": "h-56" },
      "60": { "sparkline": "h-60" },
      "70": { "sparkline": "h-70" },
      "80": { "sparkline": "h-80" },
    },
    flush: { true: { sparkline: "block" }, false: {} },
  },
  defaultVariants: { width: "30", height: "8", flush: false },
} as const satisfies VariantSpec;

export const sparkBarsSpec = {
  slots: { "spark-bars": "inline-block shrink-0 mobile:overflow-hidden" },
  variants: {
    width: {
      "6": { "spark-bars": "w-6" },
      "6.5": { "spark-bars": "w-6.5" },
      "8": { "spark-bars": "w-8" },
      "8.5": { "spark-bars": "w-8.5" },
      "9": { "spark-bars": "w-9" },
      "9.5": { "spark-bars": "w-9.5" },
      "10": { "spark-bars": "w-10" },
      "12": { "spark-bars": "w-12" },
      "14": { "spark-bars": "w-14" },
      "16": { "spark-bars": "w-16" },
      "20": { "spark-bars": "w-20" },
      "21": { "spark-bars": "w-21" },
      "23": { "spark-bars": "w-23" },
      "24": { "spark-bars": "w-24" },
      "30": { "spark-bars": "w-30" },
      "32": { "spark-bars": "w-32" },
      "40": { "spark-bars": "w-40" },
      "48": { "spark-bars": "w-48" },
      "56": { "spark-bars": "w-56" },
      "60": { "spark-bars": "w-60" },
      "70": { "spark-bars": "w-70" },
      "80": { "spark-bars": "w-80" },
      full: { "spark-bars": "w-full" },
    },
    height: {
      "6": { "spark-bars": "h-6" },
      "6.5": { "spark-bars": "h-6.5" },
      "8": { "spark-bars": "h-8" },
      "8.5": { "spark-bars": "h-8.5" },
      "9": { "spark-bars": "h-9" },
      "9.5": { "spark-bars": "h-9.5" },
      "10": { "spark-bars": "h-10" },
      "12": { "spark-bars": "h-12" },
      "14": { "spark-bars": "h-14" },
      "16": { "spark-bars": "h-16" },
      "20": { "spark-bars": "h-20" },
      "21": { "spark-bars": "h-21" },
      "23": { "spark-bars": "h-23" },
      "24": { "spark-bars": "h-24" },
      "30": { "spark-bars": "h-30" },
      "32": { "spark-bars": "h-32" },
      "40": { "spark-bars": "h-40" },
      "48": { "spark-bars": "h-48" },
      "56": { "spark-bars": "h-56" },
      "60": { "spark-bars": "h-60" },
      "70": { "spark-bars": "h-70" },
      "80": { "spark-bars": "h-80" },
    },
  },
  defaultVariants: { width: "24", height: "9" },
} as const satisfies VariantSpec;

export const meterSpec = {
  slots: {
    meter: "flex flex-col box-border min-w-0 relative self-stretch gap-1.5 font-sans",
    "meter-head": "flex flex-row items-center box-border min-w-0 relative justify-between gap-2",
    "meter-label": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption text-muted-foreground",
    "meter-value": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums text-size-caption font-semibold text-foreground mobile:font-sans",
    "meter-track": "flex flex-col box-border min-w-0 relative overflow-hidden rounded-pill h-1.5",
    "meter-fill": "absolute top-0 bottom-0 left-0 w-full rounded-pill transition-fill-out",
    "meter-icon": "block shrink-0 mr-1 size-icon-md",
  },
  variants: {
    kind: {
      usage: { "meter-fill": "bg-chart-1" },
      score: { "meter-fill": "bg-data-positive" },
    },
    compact: {
      true: { meter: "flex-row items-center", "meter-track": "shrink-0 w-16" },
      false: { meter: "min-w-40" },
    },
  },
  defaultVariants: { kind: "usage", compact: false },
} as const satisfies VariantSpec;

/** Meter's state by tone: the fill and the mark turn to the caution or loss colour past a threshold, which depends on the value against `thresholds`, not on a prop. */
export const meterTone = {
  slots: { "meter-fill": "", "meter-value": "", "meter-icon": "" },
  variants: {
    tone: {
      ok: { "meter-icon": "text-foreground" },
      warning: { "meter-fill": "bg-data-warning", "meter-icon": "text-data-warning" },
      danger: { "meter-fill": "bg-data-negative", "meter-icon": "text-data-negative" },
    },
    // The state mark beside the value (`showState`): the value and its icon in a row.
    marked: { true: { "meter-value": "inline-flex items-center" }, false: {} },
  },
  defaultVariants: { tone: "ok", marked: false },
} as const satisfies VariantSpec;

/** Meter on the phone: the value and its state mark in a row (the web's value is the row itself, `inline-flex`). */
export const meterPhone = {
  slots: { "meter-readout": "flex-row items-center" },
} as const satisfies VariantSpec;

/** ProgressRing's size, a step of the 4px scale: "14" is 56 (48 on the phone when it is left out). */
export const RING_STEPS = { "8": 8, "10": 10, "12": 12, "14": 14, "16": 16, "18": 18, "20": 20, "24": 24, "30": 30 } as const;
export type RingStep = keyof typeof RING_STEPS;

export const progressRingSpec = {
  slots: {
    "progress-ring": "inline-block relative shrink-0 size-14 mobile:size-12",
    "progress-ring-center": "absolute inset-0 grid place-items-center pointer-events-none box-border m-0 min-w-0 wrap-anywhere tabular-nums text-size-caption text-foreground-strong",
  },
  variants: {
    size: {
      "8": { "progress-ring": "size-8 mobile:size-8" },
      "10": { "progress-ring": "size-10 mobile:size-10" },
      "12": { "progress-ring": "size-12 mobile:size-12" },
      "14": { "progress-ring": "size-14 mobile:size-14" },
      "16": { "progress-ring": "size-16 mobile:size-16" },
      "18": { "progress-ring": "size-18 mobile:size-18" },
      "20": { "progress-ring": "size-20 mobile:size-20" },
      "24": { "progress-ring": "size-24 mobile:size-24" },
      "30": { "progress-ring": "size-30 mobile:size-30" },
    },
  },
} as const satisfies VariantSpec;

/** ProgressRing on the phone: the middle text's box is a centred view (the web's is a grid), the ring's own is the spec's. */
export const progressRingPhone = {
  slots: { "progress-ring-center": "absolute inset-0 items-center justify-center" },
} as const satisfies VariantSpec;

/**
 * KpiCard (P4): the headline KPI of a dashboard, a Card composition. `kpi-card` is the Card frame (`pad="none"`, so the trend runs to its edges; clipped
 * to its corners), `kpi-card-body` the inset (one step in on the phone), with its parts as 1.2 drew them: the label and a Delta badge on `-top`, the
 * number's box (`-figure`, which the web measures so a figure too long for the card is written short), the foot (`-foot`: the sentence about
 * the change, `-moved`, with its trending arrow `-moved-icon`, and a `-note`), and the trend bled into the foot of the card (`-trend`, a flush
 * Sparkline as wide as the card). With a trend the body pulls back 6px over it (`kpiCardTrend`), so the foot sits a step closer to the line.
 */
export const kpiCardSpec = {
  slots: {
    "kpi-card": "overflow-hidden gap-0",
    "kpi-card-body": "flex flex-col box-border min-w-0 relative p-4 gap-2.5 font-sans text-foreground mobile:p-3",
    "kpi-card-top": "flex flex-row items-center box-border min-w-0 relative justify-between gap-2",
    "kpi-card-label": "block box-border m-0 min-w-0 wrap-anywhere flex-1 text-size-body-sm font-medium text-muted-foreground",
    "kpi-card-figure": "flex flex-col box-border min-w-0 relative",
    "kpi-card-foot": "flex flex-col box-border min-w-0 relative gap-0.5",
    "kpi-card-moved": "flex flex-row items-center box-border min-w-0 relative gap-1.5 text-size-caption font-semibold text-foreground",
    "kpi-card-moved-icon": "block shrink-0 size-icon-md text-foreground",
    "kpi-card-note": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption text-foreground-faint",
    "kpi-card-trend": "flex flex-col box-border min-w-0 relative h-14 leading-0",
  },
} as const satisfies VariantSpec;

/** KpiCard with a trend: the body pulls back 6px over it, so the foot sits a step closer to the line. A sheet the kit reads beside the spec: the state is the rows, not a prop. */
export const kpiCardTrend = {
  slots: { "kpi-card-body": "" },
  variants: { trend: { true: { "kpi-card-body": "-mb-1.5" }, false: {} } },
  defaultVariants: { trend: false },
} as const satisfies VariantSpec;

/**
 * KpiCard on the phone (1.2's views and texts): no wrapper round the number, the trend stretched to the card, and, with a trend, 6pt under the
 * body instead of pulling it back. A sheet the kit reads for its own parts; the type is on each `Text`.
 */
export const kpiCardPhone = {
  slots: {
    "kpi-card": "min-w-0 gap-0",
    "kpi-card-body": "p-3 gap-2.5",
    "kpi-card-top": "flex-row items-center justify-between gap-2",
    "kpi-card-label": "flex-1 text-size-body-sm font-medium text-muted-foreground",
    "kpi-card-foot": "gap-0.5",
    "kpi-card-moved": "flex-row items-center gap-1.5 text-size-caption font-semibold text-foreground",
    "kpi-card-moved-icon": "size-icon-md text-foreground",
    "kpi-card-note": "text-size-caption text-foreground-faint",
    "kpi-card-trend": "self-stretch h-14",
  },
  variants: { trend: { true: { "kpi-card-body": "pb-1.5" }, false: {} } },
  defaultVariants: { trend: false },
} as const satisfies VariantSpec;

/**
 * StatTile (P4): the compact KPI for a grid, a Card composition. `stat-tile` is the Card frame (`pad="none"`, clipped), `stat-tile-body` the inset,
 * `-top` the row of the icon chip (`-chip`, the data accent's soft fill, with its `-icon`), the label (one line, cut) and an `-aside`; `-row` the
 * value's row: `-main` (the figure, and its `-foot` of a Delta and the `-period`) beside the visual at the end (a Sparkline or SparkBars; `-visual`
 * holds it on the phone, which stretches it under the figure), or, with `progress`, a ProgressRing at the start in place of a trend.
 */
export const statTileSpec = {
  slots: {
    "stat-tile": "overflow-hidden",
    "stat-tile-body": "flex flex-col box-border min-w-0 relative p-4 gap-2.5 font-sans text-foreground mobile:p-3",
    "stat-tile-top": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "stat-tile-chip": "flex flex-row items-center justify-center box-border min-w-0 relative shrink-0 size-7 rounded-control bg-data-accent-soft text-data-accent-soft-foreground",
    "stat-tile-icon": "block shrink-0 size-icon-default text-data-accent-soft-foreground",
    "stat-tile-label": "block box-border m-0 min-w-0 wrap-anywhere flex-1 truncate text-size-caption font-medium text-muted-foreground",
    "stat-tile-aside": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums text-size-caption text-foreground-faint",
    "stat-tile-row": "flex flex-row box-border min-w-0 relative gap-2.5",
    "stat-tile-main": "flex flex-col box-border min-w-0 relative gap-1.5",
    "stat-tile-foot": "flex flex-row items-center box-border min-w-0 relative flex-wrap gap-1.5",
    "stat-tile-period": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption text-foreground-faint",
    "stat-tile-visual": "flex flex-col box-border min-w-0 relative",
  },
} as const satisfies VariantSpec;

/** StatTile's value row: a visual at the end sits at the foot of the figure, a ring at the start is centred beside it. A sheet the kit reads beside the spec: the state is `progress` being given, not a boolean prop. */
export const statTileRow = {
  slots: { "stat-tile-row": "" },
  variants: {
    progress: {
      true: { "stat-tile-row": "items-center justify-start gap-3.5" },
      false: { "stat-tile-row": "items-end justify-between" },
    },
  },
  defaultVariants: { progress: false },
} as const satisfies VariantSpec;

/** StatTile on the phone: the value's row is a column with the visual stretched under the figure (a ring stays beside it), the label is cut by `numberOfLines`. */
export const statTilePhone = {
  slots: {
    "stat-tile": "min-w-0",
    "stat-tile-body": "p-3 gap-2.5",
    "stat-tile-top": "flex-row items-center gap-2",
    "stat-tile-chip": "items-center justify-center shrink-0 size-7 rounded-control bg-data-accent-soft",
    "stat-tile-icon": "size-icon-default text-data-accent-soft-foreground",
    "stat-tile-label": "flex-1 text-size-caption font-medium text-muted-foreground",
    "stat-tile-aside": "text-size-caption text-foreground-faint",
    "stat-tile-row": "gap-2.5",
    "stat-tile-main": "mobile:min-w-0 gap-1.5",
    "stat-tile-foot": "flex-row items-center flex-wrap gap-1.5",
    "stat-tile-period": "text-size-caption text-foreground-faint",
    "stat-tile-visual": "self-stretch",
  },
  variants: {
    progress: {
      true: { "stat-tile-row": "flex-row items-center gap-3.5" },
      false: { "stat-tile-row": "items-stretch" },
    },
  },
  defaultVariants: { progress: false },
} as const satisfies VariantSpec;
