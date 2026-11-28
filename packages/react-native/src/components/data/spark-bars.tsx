import { View, type ViewStyle } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { defineVariants, SCALE_STEP, SPARK_STEPS, sparkBarsSpec, useLocale, useStrings, type KitStrings, type SparkStep } from "@antfabric/ui-core";
import { EARLIER_BARS, barLayout, fmt, valueDomain, withAlpha, type FormatSpec, type FormatWords, type Row } from "@antfabric/ui-core/chart";
import { slotProps } from "../../lib/part-classes";
import { type RootProps, partId, rootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { createStyles } from "../../theme";
import { giftedAnimated, useChartTokens, useReducedMotion } from "../../data/theme";

export type SparkBarsTone = "default" | "positive" | "negative";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const sparkBars = defineVariants(sparkBarsSpec, { merge: nativeClasses });

export interface SparkBarsProps extends RootProps {
  /** Rows, one per period, in order. */
  data: Row[];
  /** The field of each row that is the value. A value that is not a number is left out. */
  y: string;
  /** The width, a step of the 4px scale: "24" is `w-24`, 96 points. The bars share it, so more periods are thinner bars. */
  width?: SparkStep;
  /** The height, a step of the 4px scale: "9" is `h-9`, 36 points. */
  height?: SparkStep;
  /** Draws in once when it mounts, unless the person reduces motion. Off by default: a page holds many, and a list of them would all move at once. */
  animate?: boolean;
  /** The hue: the first series colour, or the data palette's gain or loss. */
  tone?: SparkBarsTone;
  /** A format name, its options or a function, as core's `fmt` takes: how the default label prints the latest value. Not drawn. */
  format?: FormatSpec;
  /** What a screen reader hears. Default: how many periods there are and the latest value, in `format`. */
  label?: string;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default. */
  strings?: Partial<KitStrings["spark-bars"]>;
  style?: ViewStyle;
}

/** What no class says: all-negative bars are drawn up from zero and turned over, so they hang from the top. */
const useStyles = createStyles(() => ({
  under: { transform: [{ scaleY: -1 }] },
}));

/** The label's default number: two decimals at most, grouped, in the viewer's locale. */
const DEFAULT_FORMAT: FormatSpec = { type: "decimal", digits: 2 };

/** The drawing, in a frame of `width` by `height` points (the library takes numbers); the frame's own size is its classes or its style. */
type Drawn = Omit<SparkBarsProps, "width" | "height"> & { width: number; height: number };

function Drawing({ data, y, width, height, animate = false, tone = "default", format = DEFAULT_FORMAT, label, strings, testID, className, style, ...rest }: Drawn) {
  const s = useStyles();
  const t = useChartTokens();
  const str = useStrings("spark-bars", strings);
  // The words a format writes (points, a duration, the dash) are the kit's, so the default label is said in the product's language.
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const reduced = useReducedMotion();
  const values = data.map((row) => row[y]).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const frame = { testID: partId(testID, "spark-bars", "root"), ...slotProps("spark-bars"), className };
  if (!values.length) return <View {...frame} {...rootProps(rest)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={style} />;
  const color = tone === "positive" ? t.color.background.data.positive : tone === "negative" ? t.color.background.data.negative : t.chart.series1Color;
  const [lo, hi] = valueDomain(values.map((v) => ({ v })), ["v"]);
  const last = values.length - 1;
  const layout = barLayout(width, values.length, t.chart.barGap);
  const { gap } = layout;
  const barWidth = Math.min(layout.barWidth, t.kpi.sparkBarMaxWidth);
  const said = label || str("summary", { count: values.length, latest: fmt(format, values[last], formatWords, locale) });
  // gifted-charts measures bars up from zero to `maxValue`, and what is under zero in sections of its own below the axis. So the domain is laid out as
  // the web's is: all at or above zero, as it is; all at or below, the same bars drawn by their size and turned over, so they hang from the top; both,
  // zero where it falls, with one section above it and one below, each as tall as its share of the range.
  const under = hi <= 0 && lo < 0;
  const both = lo < 0 && hi > 0;
  const range = hi - lo;
  const scale = under
    ? { maxValue: -lo, height }
    : both
      ? { maxValue: hi, stepValue: hi, height: (height * hi) / range, noOfSectionsBelowXAxis: 1, mostNegativeValue: lo, negativeStepValue: -lo, negativeStepHeight: (height * -lo) / range }
      : { maxValue: hi === lo ? lo + 1 : hi, height };
  return (
    <View {...frame} accessible accessibilityRole="image" accessibilityLabel={said} {...rootProps(rest)} style={[style, under && s.under]}>
      <BarChart
        data={values.map((value, i) => ({ value: under ? -value : value, frontColor: i === last ? color : withAlpha(color, EARLIER_BARS) }))}
        width={width}
        {...scale}
        barWidth={barWidth}
        spacing={gap}
        initialSpacing={0}
        endSpacing={0}
        maxValue={hi === lo ? lo + 1 : hi}
        noOfSections={1}
        hideAxesAndRules
        hideYAxisText
        yAxisLabelWidth={0}
        xAxisLabelsHeight={0}
        labelsExtraHeight={0}
        xAxisThickness={0}
        yAxisThickness={0}
        barBorderTopLeftRadius={t.kpi.sparkBarRadius}
        barBorderTopRightRadius={t.kpi.sparkBarRadius}
        disableScroll
        disablePress
        isAnimated={giftedAnimated(animate, reduced)}
      />
    </View>
  );
}

/**
 * A few bars with no axes, small enough to sit beside a number. The phone's SparkBars is the web's, from the same spec through Uniwind, drawn by
 * gifted-charts. One image with a label; an empty one is hidden from screen readers.
 */
export function SparkBars({ width = "24", height = "9", className, ...props }: SparkBarsProps) {
  const classes = sparkBars({ width, height });
  return <Drawing {...props} width={SPARK_STEPS[width] * SCALE_STEP} height={SPARK_STEPS[height] * SCALE_STEP} className={nativeClasses(classes["spark-bars"], className)} />;
}

/**
 * SparkBars the size of a measured box (not in the `./data` entry): what a tile that sizes its bars from its own tokens hands over, in points. A
 * product sizes SparkBars with `width` and `height`, steps of the scale.
 */
export function SparkBarsAt({ width, height, className, style, ...props }: Omit<SparkBarsProps, "width" | "height"> & { width: number; height: number }) {
  return <Drawing {...props} width={width} height={height} className={nativeClasses(sparkBarsSpec.slots["spark-bars"], className)} style={{ width, height, ...style }} />;
}
