import { Fragment } from "react";
import { StyleSheet, Text, type TextStyle } from "react-native";
import { useResolveClassNames } from "uniwind";
import { defineVariants, metricValueSpec, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, useTween, valueParts, type FormatSpec, type FormatWords } from "@antfabric/ui-core/chart";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { cn, nativeClasses, nativeText, splitType } from "../../lib/utils";
import { useTheme } from "../../theme";
import { useChartTokens, useReducedMotion } from "../../data/theme";

export type MetricValueSize = "sm" | "md" | "lg" | "xl";

/** The web's spec, as the phone applies it (`nativeClasses`: what a text already is left out). */
const metricValue = defineVariants(metricValueSpec, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type MetricValueSlot = keyof typeof metricValueSpec.slots;

export interface MetricValueProps extends RootProps<Text> {
  /** The number. When it changes the digits ease to the new one (not when the person reduces motion). */
  value: number;
  /** A format name, its options, or a function: what core's `fmt` takes. Its symbol and unit are drawn smaller and fainter than the digits. */
  format?: FormatSpec;
  /** The kit's type scale: sm is the lead size, md is h3, lg is h2, xl is h1 (one step below the web's, where a 38px figure does not fit). */
  size?: MetricValueSize;
  /** Classes per part (`metric-value-unit`), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MetricValueSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: the words a format writes (the dash for no value, the unit of points, minutes and seconds). */
  strings?: Partial<KitStrings["metric-value"]>;
  style?: TextStyle;
}

const DEFAULT_FORMAT: FormatSpec = { type: "currency" };

/* A symbol or unit is this much of the digits' size, and the line is this much of it: ratios of a size the classes decide, written in points (a `Text` has no em). */
const UNIT_SCALE = 0.62;
const LINE = 1.1;

/**
 * A number as a headline: the digits large and strong, the symbol and unit around them smaller and fainter. The phone's MetricValue is the web's, from the
 * same spec through Uniwind; the digits' size is the class's, and the line, the tracking and the unit's size are written from it in points.
 */
export function MetricValue({ value, format = DEFAULT_FORMAT, size = "md", strings, classNames, className, style, testID, ...rest }: MetricValueProps) {
  const str = useStrings("metric-value", strings);
  const locale = useLocale();
  const { t } = useTheme();
  const id = (part: string) => partId(testID, "metric-value", part);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const base = metricValue({ size });
  const root = splitType(cn(base["metric-value"], classNames?.["metric-value"], className)).text;
  const unit = splitType(cn(base["metric-value-unit"], classNames?.["metric-value-unit"])).text;
  const tk = useChartTokens();
  const shown = useTween(value, { easing: tk.motion.easing.out, off: useReducedMotion() });
  const digits = (StyleSheet.flatten(useResolveClassNames(root)) as TextStyle).fontSize ?? 0;
  const tracking = size === "sm" ? 0 : parseFloat(t.font.letterSpacing.tight) * digits;
  // A Text inherits nothing, but a Text inside a Text inherits its parent: the unit takes the digits' baseline and overrides what differs.
  return (
    <Text
      testID={id("root")}
      {...slotProps("metric-value")}
      accessible
      accessibilityRole="text"
      accessibilityLabel={fmt(format, value, formatWords, locale)}
      {...rootProps(rest)}
      className={nativeText(root)}
      style={[{ lineHeight: Math.round(digits * LINE), letterSpacing: tracking, fontVariant: ["proportional-nums"] }, style]}
    >
      {valueParts(format, shown, formatWords, locale).map((p, i) =>
        p.digits ? (
          <Fragment key={i}>{p.s}</Fragment>
        ) : (
          <Text key={i} testID={id("unit")} {...slotProps("metric-value-unit")} className={nativeText(unit)} style={{ fontSize: digits * UNIT_SCALE }}>
            {p.s}
          </Text>
        ),
      )}
    </Text>
  );
}
