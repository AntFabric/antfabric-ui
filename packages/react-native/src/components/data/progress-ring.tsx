import { Text, View, type ViewStyle } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { defineVariants, progressRingPhone, progressRingSpec, RING_STEPS, SCALE_STEP, useLocale, useStrings, type KitStrings, type RingStep } from "@antfabric/ui-core";
import { fmt, type FormatWords } from "@antfabric/ui-core/chart";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, nativeText, splitType } from "../../lib/utils";
import { chartFont, giftedAnimated, useChartTokens, useReducedMotion } from "../../data/theme";

export type ProgressRingTone = "default" | "positive" | "negative" | "warning";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view or a text already is left out); the middle's box is the phone's own. */
const progressRing = defineVariants(progressRingSpec, { merge: nativeClasses });
const phone = defineVariants(progressRingPhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type ProgressRingSlot = keyof typeof progressRingSpec.slots;

export interface ProgressRingProps extends RootProps {
  /** What is done, in the same unit as `max`. */
  value: number;
  /** The goal: 1 when the value is already a share. */
  max?: number;
  /** The ring's size, a step of the 4px scale: "14" is `size-14`, 56 points. Left out, the kit's: 56 on the web and desktop, 48 on the phone. */
  size?: RingStep;
  /** The stroke's width, points. 0 is 12% of the size, at least 5. */
  thickness?: number;
  /** The hue: the first series colour, or the data palette's gain, loss or caution. */
  tone?: ProgressRingTone;
  /** The text in the middle. Empty is the share, `58%`. */
  center?: string;
  /** Draws in once when it mounts, unless the person reduces motion. Off by default. */
  animate?: boolean;
  /** The ring's name, for a screen reader. Default: the text in the middle if there is one, then the share of the goal. The share is the ring's spoken value either way. */
  label?: string;
  /** Classes per part (`progress-ring-center`), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ProgressRingSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default, and the dash in the middle for a value that is not a number. */
  strings?: Partial<KitStrings["progress-ring"]>;
  style?: ViewStyle;
}

/* The stroke is this share of the ring's size, with a floor of `kpi.ringMinWidth`. gifted-charts' slices have no round ends. */
const STROKE = 0.12;
/* A slice of nothing would not draw; this is nothing a person could see. */
const SLIVER = 0.0001;

/**
 * A value against its goal as a ring, with a label in the middle. The phone's ProgressRing is the web's, from the same spec through Uniwind, drawn by
 * gifted-charts: a progressbar with a value and the share as its text; the middle text is the chart's face and is hidden from the screen reader.
 */
export function ProgressRing({ value, max = 1, size, thickness = 0, tone = "default", center = "", animate = false, label, strings, classNames, className, style, testID, ...rest }: ProgressRingProps) {
  const t = useChartTokens();
  const str = useStrings("progress-ring", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const reduced = useReducedMotion();
  // The ring's box is its classes (`size-14`, `mobile:size-12` when none is given: the kit's tokens); the library is handed the same length as a number.
  const diameter = size ? RING_STEPS[size] * SCALE_STEP : t.kpi.ringSize;
  const classes = progressRing({ size });
  const known = Number.isFinite(value) && Number.isFinite(max) && max > 0;
  const share = known ? Math.min(1, Math.max(0, value / max)) : 0;
  const color = tone === "positive" ? t.color.background.data.positive : tone === "negative" ? t.color.background.data.negative : tone === "warning" ? t.color.background.data.warning : t.chart.series1Color;
  const stroke = thickness || Math.max(t.kpi.ringMinWidth, Math.round(diameter * STROKE));
  const outer = diameter / 2;
  const percent = known ? fmt({ type: "percent", digits: 0 }, share, formatWords, locale) : str("unavailable");
  const centre = nativeText(splitType(classes["progress-ring-center"]).text);
  const box = phone()["progress-ring-center"];
  const spoken = known ? (center ? str("ofGoalCenter", { center, percent: fmt("percent", share, formatWords, locale) }) : str("ofGoal", { percent: fmt("percent", share, formatWords, locale) })) : str("progressUnavailable");
  return (
    <View
      testID={partId(testID, "progress-ring", "root")}
      {...slotProps("progress-ring")}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label || spoken}
      accessibilityValue={known ? { min: 0, max, now: Math.min(max, Math.max(0, value)), text: spoken } : { text: spoken }}
      {...rootProps(rest)}
      className={nativeClasses(cn(classes["progress-ring"], classNames?.["progress-ring"]), className)}
      style={style}
    >
      {/* gifted-charts' pie starts at 12 o'clock and runs clockwise: the value's slice first, the rest in the track's colour. */}
      <PieChart
        donut
        radius={outer}
        innerRadius={outer - stroke}
        innerCircleColor={t.color.background.card}
        strokeWidth={0}
        data={[{ value: Math.max(share, SLIVER), color: share > 0 ? color : t.chart.trackColor }, { value: Math.max(1 - share, SLIVER), color: t.chart.trackColor }]}
        isAnimated={giftedAnimated(animate, reduced)}
      />
      <View testID={partId(testID, "progress-ring", "center")} {...slotProps("progress-ring-center")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" className={nativeClasses(box, classNames?.["progress-ring-center"])}>
        <Text maxFontSizeMultiplier={fontScale.chrome} className={centre} style={[chartFont(t, "semibold"), { fontVariant: ["tabular-nums"] }]}>
          {center || percent}
        </Text>
      </View>
    </View>
  );
}
