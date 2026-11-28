import type { ComponentProps, CSSProperties } from "react";
import { Bar, BarChart, Cell, YAxis } from "recharts";
import { defineVariants, SCALE_STEP, SPARK_STEPS, sparkBarsSpec, useLocale, useStrings, type KitStrings, type SparkStep } from "@antfabric/ui-core";
import { EARLIER_BARS, barLayout, fmt, valueDomain, type FormatSpec, type FormatWords, type Row } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { rechartsMotion, useChartTokens, useReducedMotion } from "../../data/theme";

export type SparkBarsTone = "default" | "positive" | "negative";

const sparkBars = defineVariants(sparkBarsSpec, { merge: cn });

export interface SparkBarsProps extends Omit<ComponentProps<"span">, "children"> {
  /** Rows, one per period, in order. */
  data: Row[];
  /** The field of each row that is the value. A value that is not a number is left out. */
  y: string;
  /** The width, a step of the 4px scale: "24" is `w-24`, 96px (points on the phone). The bars share it, so more periods are thinner bars. */
  width?: SparkStep;
  /** The height, a step of the 4px scale: "9" is `h-9`, 36px (points on the phone). */
  height?: SparkStep;
  /** Draws in once when it mounts. Off by default: a page holds many, and a table of them would all move at once. */
  animate?: boolean;
  /** The hue: the first series colour, or the data palette's gain or loss. */
  tone?: SparkBarsTone;
  /** A format name, its options or a function, as core's `fmt` takes: how the default label prints the latest value. Not drawn. */
  format?: FormatSpec;
  /** What a screen reader hears. Default: how many periods there are and the latest value, in `format`. */
  label?: string;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default. */
  strings?: Partial<KitStrings["spark-bars"]>;
}

/** The label's default number: two decimals at most, grouped, in the viewer's locale. */
const DEFAULT_FORMAT: FormatSpec = { type: "decimal", digits: 2 };

/** The drawing, in a frame of `width` by `height` pixels (the library takes numbers); the frame's own size is its classes or its style. */
type Drawn = Omit<SparkBarsProps, "width" | "height"> & { width: number; height: number };

function Drawing({ data, y, width, height, animate = false, tone = "default", format = DEFAULT_FORMAT, label, strings, ...props }: Drawn) {
  const t = useChartTokens();
  const s = useStrings("spark-bars", strings);
  // The words a format writes (points, a duration, the dash) are the kit's, so the default label is said in the product's language.
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const reduced = useReducedMotion();
  const values = data.map((row) => row[y]).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (!values.length) return <span data-slot="spark-bars" {...props} aria-hidden />;
  const color = tone === "positive" ? t.color.background.data.positive : tone === "negative" ? t.color.background.data.negative : t.chart.series1Color;
  const rows = values.map((v, i) => ({ i, v }));
  const [lo, hi] = valueDomain(rows, ["v"]);
  const last = rows.length - 1;
  const { gap } = barLayout(width, rows.length, t.chart.barGap);
  const said = label || s("summary", { count: values.length, latest: fmt(format, values[last], formatWords, locale) });
  return (
    <span data-slot="spark-bars" role="img" aria-label={said} {...props}>
      <BarChart accessibilityLayer={false} width={width} height={height} data={rows} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barCategoryGap={gap / 2} style={{ display: "block" }}>
        <YAxis hide domain={[lo, hi === lo ? lo + 1 : hi]} />
        <Bar dataKey="v" maxBarSize={t.kpi.sparkBarMaxWidth} radius={[t.kpi.sparkBarRadius, t.kpi.sparkBarRadius, 0, 0]} tooltipType="none" {...rechartsMotion(animate, reduced)}>
          {rows.map((row) => (
            <Cell key={row.i} fill={color} fillOpacity={row.i === last ? 1 : EARLIER_BARS} />
          ))}
        </Bar>
      </BarChart>
    </span>
  );
}

/**
 * A few bars with no axes, small enough to sit beside a number. The latest period is in full colour and the ones before it are quieter. One image with
 * a label (how many periods and the latest value by default); an empty one is hidden from screen readers.
 *
 *   <SparkBars data={hours} y="runs" />
 */
export function SparkBars({ width = "24", height = "9", className, ...props }: SparkBarsProps) {
  const classes = sparkBars({ width, height });
  return <Drawing {...props} width={SPARK_STEPS[width] * SCALE_STEP} height={SPARK_STEPS[height] * SCALE_STEP} className={cn(classes["spark-bars"], className)} />;
}

/**
 * SparkBars the size of a measured box (not in the `./data` entry): what a tile that sizes its bars from its own tokens hands over, in pixels. A
 * product sizes SparkBars with `width` and `height`, steps of the scale.
 */
export function SparkBarsAt({ width, height, className, style, ...props }: Omit<SparkBarsProps, "width" | "height"> & { width: number; height: number }) {
  const size: CSSProperties = { width, height, ...style };
  return <Drawing {...props} width={width} height={height} className={cn(sparkBarsSpec.slots["spark-bars"], className)} style={size} />;
}
