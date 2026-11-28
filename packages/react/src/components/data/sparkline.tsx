import type { ComponentProps, CSSProperties } from "react";
import { Area, AreaChart, YAxis } from "recharts";
import { defineVariants, SCALE_STEP, SPARK_STEPS, sparklineSpec, useLocale, useStrings, type KitStrings, type SparkStep } from "@antfabric/ui-core";
import { FLAT_FILL, fmt, valueDomain, type FormatSpec, type FormatWords, type Row } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { rechartsMotion, useChartTokens, useReducedMotion } from "../../data/theme";

export type SparklineTone = "default" | "positive" | "negative";
export type SparklineWidth = SparkStep;
export type SparklineHeight = SparkStep;

const sparkline = defineVariants(sparklineSpec, { merge: cn });

export interface SparklineProps extends Omit<ComponentProps<"span">, "children"> {
  /** Rows, one per point, in order. */
  data: Row[];
  /** The field of each row that is the value. A value that is not a number is left out. */
  y: string;
  /** The width, a step of the 4px scale: "30" is `w-30`, 120px (points on the phone). */
  width?: SparkStep;
  /** The height, a step of the 4px scale: "8" is `h-8`, 32px (points on the phone). */
  height?: SparkStep;
  /** A flat fill under the line: the line's colour at one opacity, never a gradient. */
  area?: boolean;
  /** A dot on the last point, ringed in the card's colour. */
  marker?: boolean;
  /** Edge to edge, the fill running to the bottom: a trend bled into the foot of a card. */
  flush?: boolean;
  /** Draws in once when it mounts. Off by default: a page holds many, and a table of them would all move at once. */
  animate?: boolean;
  /** The hue: the first series colour, or the data palette's gain or loss. */
  tone?: SparklineTone;
  /** A format name, its options or a function, as core's `fmt` takes: how the default label prints the first and last value. Not drawn. */
  format?: FormatSpec;
  /** What a screen reader hears. Default: where the trend starts and ends, in `format`. */
  label?: string;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default. */
  strings?: Partial<KitStrings["sparkline"]>;
}

/* The air a line gets above and below its extremes, as a share of its range: a line never runs along the frame; a flush one gets more under it for the fill. */
const AIR = 0.12;
const AIR_UNDER_FLUSH = 0.35;
/** The label's default number: two decimals at most, grouped, in the viewer's locale: `0.58` and `1,234,567`, not the raw `0.5833333`. */
const DEFAULT_FORMAT: FormatSpec = { type: "decimal", digits: 2 };

/** The drawing, in a frame of `width` by `height` pixels (the library takes numbers); the frame's own size is its classes or its style. */
type Drawn = Omit<SparklineProps, "width" | "height"> & { width: number; height: number };

function Drawing({ data, y, width, height, area = false, marker = false, flush = false, animate = false, tone = "default", format = DEFAULT_FORMAT, label, strings, ...props }: Drawn) {
  const t = useChartTokens();
  const s = useStrings("sparkline", strings);
  // The words a format writes (points, a duration, the dash) are the kit's, so the default label is said in the product's language.
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const reduced = useReducedMotion();
  const values = data.map((row) => row[y]).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (!values.length) return <span data-slot="sparkline" {...props} aria-hidden />;
  const color = tone === "positive" ? t.color.background.data.positive : tone === "negative" ? t.color.background.data.negative : t.chart.series1Color;
  const rows = values.map((v, i) => ({ i, v }));
  const [lo, hi] = valueDomain(rows, ["v"], { zero: false });
  const span = hi - lo || 1;
  const floor = lo - span * (flush ? AIR_UNDER_FLUSH : AIR);
  const edge = flush ? 0 : t.chart.pointRadius;
  const said = label || s("trend", { from: fmt(format, values[0], formatWords, locale), to: fmt(format, values[values.length - 1], formatWords, locale) });
  // One point has no line to draw: it is a dot.
  const dot = marker || rows.length === 1 ? (p: { index?: number; cx?: number; cy?: number }) => (p.index === rows.length - 1 ? <circle key="last" cx={p.cx} cy={p.cy} r={t.chart.pointRadius - 1} fill={color} stroke={t.color.background.card} strokeWidth={t.border.width.thick} /> : <g key={p.index} />) : false;
  return (
    <span data-slot="sparkline" role="img" aria-label={said} {...props}>
      <AreaChart accessibilityLayer={false} width={width} height={height} data={rows} margin={{ top: t.chart.pointRadius, right: edge, bottom: flush ? 0 : t.chart.pointRadius, left: edge }} style={{ display: "block" }}>
        <YAxis hide domain={[floor, hi + span * AIR]} />
        <Area dataKey="v" type="monotone" stroke={color} strokeWidth={t.chart.sparkWidth} fill={area ? color : "none"} fillOpacity={FLAT_FILL} dot={dot} activeDot={false} tooltipType="none" {...rechartsMotion(animate, reduced)} />
      </AreaChart>
    </span>
  );
}

/**
 * A trend with no axes: a line, an optional flat fill and a dot on the last point, small enough to sit beside a number. It says which way something
 * is heading, not what each point was. One image with a label (the first and last value by default); an empty one is hidden from screen readers.
 *
 *   <Sparkline data={weeks} y="mrr" width="30" height="8" area marker />
 */
export function Sparkline({ width = "30", height = "8", flush = false, className, ...props }: SparklineProps) {
  const classes = sparkline({ width, height, flush });
  return <Drawing {...props} flush={flush} width={SPARK_STEPS[width] * SCALE_STEP} height={SPARK_STEPS[height] * SCALE_STEP} className={cn(classes.sparkline, className)} />;
}

/**
 * A Sparkline the size of a measured box (not in the `./data` entry): what a card that bleeds a trend to its edges (its width is the card's) or a table
 * that sizes it from its own tokens hands over, in pixels. A product sizes a Sparkline with `width` and `height`, steps of the scale.
 */
export function SparklineAt({ width, height, flush = false, className, style, ...props }: Omit<SparklineProps, "width" | "height"> & { width: number; height: number }) {
  const size: CSSProperties = { width, height, ...style };
  return <Drawing {...props} flush={flush} width={width} height={height} className={cn(sparklineSpec.slots.sparkline, flush && "block", className)} style={size} />;
}
