import { useEffect, useId, useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { LinearGradient, Stop } from "react-native-svg";
import { LineChart } from "react-native-gifted-charts";
import { defineVariants, SCALE_STEP, SPARK_STEPS, sparklineSpec, useLocale, useStrings, type KitStrings, type SparkStep, type SparkWidth } from "@antfabric/ui-core";
import { FLAT_FILL, fmt, valueDomain, type FormatSpec, type FormatWords, type Row } from "@antfabric/ui-core/chart";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { type RootProps, partId, rootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { useWidth } from "../../data/frame";
import { giftedAnimated, useChartTokens, useReducedMotion } from "../../data/theme";

export type SparklineTone = "default" | "positive" | "negative";
export type SparklineWidth = SparkWidth;
export type SparklineHeight = SparkStep;

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const sparkline = defineVariants(sparklineSpec, { merge: nativeClasses });

export interface SparklineProps extends RootProps {
  /** Rows, one per point, in order. */
  data: Row[];
  /** The field of each row that is the value. A value that is not a number is left out. */
  y: string;
  /** The width, a step of the 4px scale: "30" is `w-30`, 120 points. `full` is the box it sits in, measured: a trend bled to a card's edges. */
  width?: SparkWidth;
  /** The height, a step of the 4px scale: "8" is `h-8`, 32 points. */
  height?: SparkStep;
  /** A flat fill under the line: the line's colour at one opacity, never a gradient. */
  area?: boolean;
  /** A dot on the last point, ringed in the card's colour. */
  marker?: boolean;
  /** Edge to edge, the fill running to the bottom: a trend bled into the foot of a card. */
  flush?: boolean;
  /** Draws in once when it mounts, unless the person reduces motion. Off by default: a page holds many, and a list of them would all move at once. */
  animate?: boolean;
  /** The hue: the first series colour, or the data palette's gain or loss. */
  tone?: SparklineTone;
  /** A format name, its options or a function, as core's `fmt` takes: how the default label prints the first and last value. Not drawn. */
  format?: FormatSpec;
  /** What a screen reader hears. Default: where the trend starts and ends, in `format`. */
  label?: string;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default. */
  strings?: Partial<KitStrings["sparkline"]>;
  style?: ViewStyle;
}

/* The air a line gets above and below its extremes, as a share of its range: a line never runs along the frame; a flush one gets more under it for the fill. */
const AIR = 0.12;
const AIR_UNDER_FLUSH = 0.35;
/** How long the line takes to draw in: gifted-charts' own default, which 1.2's Sparkline relied on (it passed no duration; `CHART_DRAW`, 600, is the other charts'). The dot on the end waits this long. */
const DRAW_MS = 800;
/** The label's default number: two decimals at most, grouped, in the viewer's locale. */
const DEFAULT_FORMAT: FormatSpec = { type: "decimal", digits: 2 };

/** The drawing, in a frame of `width` by `height` points (the library takes numbers); the frame's own size is its classes or its style. */
type Drawn = Omit<SparklineProps, "width" | "height"> & { width: number; height: number };

function Drawing({ data, y, width, height, area = false, marker = false, flush = false, animate = false, tone = "default", format = DEFAULT_FORMAT, label, strings, testID, className, style, onLayout, ...rest }: Drawn & { onLayout?: (e: LayoutChangeEvent) => void }) {
  const t = useChartTokens();
  const str = useStrings("sparkline", strings);
  // The words a format writes (points, a duration, the dash) are the kit's, so the default label is said in the product's language.
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const reduced = useReducedMotion();
  // An animated line draws in over `DRAW_MS`; the dot on its end waits for the line to arrive, then fades in (it is drawn here, outside the library's animation).
  const animated = giftedAnimated(animate, reduced);
  const [arrived, setArrived] = useState(!animated);
  useEffect(() => {
    if (!animated) return setArrived(true);
    setArrived(false);
    const timer = setTimeout(() => setArrived(true), DRAW_MS);
    return () => clearTimeout(timer);
  }, [animated]);
  // gifted-charts names its area gradient `Gradient-line-0` in every chart, and an SVG id is the page's: two sparklines of different tones would share the first one's fill. This one's is its own.
  const gradient = `af-chart-${useId().replace(/\W/g, "")}`;
  const values = data.map((row) => row[y]).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const frame = { testID: partId(testID, "sparkline", "root"), ...slotProps("sparkline"), className, style, onLayout };
  if (!values.length) return <View {...frame} {...rootProps(rest)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
  const color = tone === "positive" ? t.color.background.data.positive : tone === "negative" ? t.color.background.data.negative : t.chart.series1Color;
  const [lo, hi] = valueDomain(values.map((v) => ({ v })), ["v"], { zero: false });
  const span = hi - lo || 1;
  const floor = lo - span * (flush ? AIR_UNDER_FLUSH : AIR);
  const edge = flush ? 0 : t.chart.pointRadius;
  // The points are spaced so both ends sit `edge` in from the frame (`adjustToWidth` put the last one on its edge).
  const step = values.length > 1 ? (width - edge * 2) / (values.length - 1) : 0;
  const said = label || str("trend", { from: fmt(format, values[0], formatWords, locale), to: fmt(format, values[values.length - 1], formatWords, locale) });
  // One point has no line to draw: it is a dot.
  const last = values.length - 1;
  const dots = marker || values.length === 1;
  const points = values.map((value) => ({ value, hideDataPoint: true }));
  // The last point's dot is drawn here, not by gifted-charts: its svg ends at the last point and clips the dot in half on a device (React Native Web does not clip it).
  const dot = t.chart.pointRadius - 1;
  // A flush line runs to the frame's edge and its dot stays on the line's end; otherwise the dot is held inside the frame.
  const lastX = flush ? edge + last * step : Math.min(edge + last * step, width - dot);
  const lastY = height * (1 - (values[last]! - floor) / (hi + span * AIR - floor));
  const mark: ViewStyle = { position: "absolute", left: lastX - dot, top: lastY - dot, width: dot * 2, height: dot * 2, borderRadius: dot, backgroundColor: color };
  return (
    <View {...frame} accessible accessibilityRole="image" accessibilityLabel={said} {...rootProps(rest)}>
      <LineChart
        data={points}
        width={width}
        height={height}
        spacing={step}
        initialSpacing={edge}
        endSpacing={edge}
        hideAxesAndRules
        hideYAxisText
        yAxisLabelWidth={0}
        xAxisLabelsHeight={0}
        labelsExtraHeight={0}
        disableScroll
        curved
        thickness={t.chart.sparkWidth}
        color={color}
        hideDataPoints
        areaChart={area}
        startFillColor={color}
        endFillColor={color}
        startOpacity={FLAT_FILL}
        endOpacity={FLAT_FILL}
        areaGradientId={gradient}
        areaGradientComponent={() => (
          <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={FLAT_FILL} />
            <Stop offset="1" stopColor={color} stopOpacity={FLAT_FILL} />
          </LinearGradient>
        )}
        yAxisOffset={floor}
        maxValue={hi + span * AIR - floor}
        noOfSections={1}
        isAnimated={animated}
        animationDuration={DRAW_MS}
      />
      {dots && !animated ? <View pointerEvents="none" style={mark} /> : null}
      {dots && animated && arrived ? <Enter motion="fade" pointerEvents="none" style={mark} /> : null}
    </View>
  );
}

/** A Sparkline as wide as the box it sits in: it measures its own width for the library, which takes numbers, and the frame is `w-full`. */
function Fitted(props: Omit<Drawn, "width">) {
  const [width, onLayout] = useWidth();
  return <Drawing {...props} width={width} onLayout={onLayout} />;
}

/**
 * A trend with no axes: a line, an optional flat fill and a dot on the last point, small enough to sit beside a number. The phone's Sparkline is the
 * web's, from the same spec through Uniwind, drawn by gifted-charts. One image with a label; an empty one is hidden from screen readers.
 */
export function Sparkline({ width = "30", height = "8", flush = false, className, ...props }: SparklineProps) {
  const classes = sparkline({ width, height, flush });
  const merged = nativeClasses(classes.sparkline, className);
  if (width === "full") return <Fitted {...props} flush={flush} height={SPARK_STEPS[height] * SCALE_STEP} className={merged} />;
  return <Drawing {...props} flush={flush} width={SPARK_STEPS[width] * SCALE_STEP} height={SPARK_STEPS[height] * SCALE_STEP} className={merged} />;
}
