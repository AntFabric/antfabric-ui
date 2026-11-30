import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useResolveClassNames } from "uniwind";
import { defineVariants, meterPhone, meterSpec, meterTone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { meterIcon, meterReading, meterTone as toneOf, type FormatSpec, type MeterKind, type MeterThresholds, type FormatWords } from "@antfabric/ui-core/chart";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, nativeText, splitType } from "../../lib/utils";
import { useChartTokens } from "../../data/theme";

export type { MeterKind, MeterThresholds };

/** The web's spec, as the phone applies it (`nativeClasses`: what a view or a text already is left out). */
const meter = defineVariants(meterSpec, { merge: nativeClasses });
const tones = defineVariants(meterTone, { merge: nativeClasses });
const phone = defineVariants(meterPhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type MeterSlot = keyof typeof meterSpec.slots;

export interface MeterProps extends RootProps {
  /** What there is, in the same unit as `max`. */
  value: number;
  /** The capacity or target the value is measured against: 1 when the value is already a share. */
  max?: number;
  /** What is measured, and the meter's accessible name. */
  label: string;
  /** `usage` (seats, storage, quota) is fine while low and worse as it fills; `score` (a goal, a health rating) is fine while high. */
  kind?: MeterKind;
  /** `percent` (the default) prints the share, `42%`. Any other format prints `value of max` in it, `9.4 of 10 GB`. */
  format?: FormatSpec;
  /** The shares of `max` where the fill turns to the caution colour and then the loss colour. Default usage 0.75 and 0.9, score 0.6 and 0.4. */
  thresholds?: MeterThresholds;
  /** Just a short track with the value beside it, for a row of a table or a list that already names what it is. The label stays the track's accessible name. */
  compact?: boolean;
  /** An icon beside the value in the caution and critical states, so the state is not the fill's colour alone. On by default. The spoken value always says it. */
  showState?: boolean;
  /** Classes per part (`meter-track`, `meter-fill`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MeterSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: the dash for a value that is not a number, and `value of max`. */
  strings?: Partial<KitStrings["meter"]>;
  style?: ViewStyle;
}

/**
 * One value against a capacity or a target, as a bar that changes colour at its thresholds. The phone's Meter is the web's, from the same spec through
 * Uniwind (there is no meter role on a phone: a progressbar with a value). The fill's width is the share, its colour the kind's until a threshold.
 */
export function Meter({ value, max = 1, label, kind = "usage", format = "percent", thresholds, compact = false, showState = true, strings, classNames, className, style, testID, ...rest }: MeterProps) {
  const t = useChartTokens();
  const str = useStrings("meter", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const known = Number.isFinite(value) && Number.isFinite(max) && max > 0;
  const share = known ? value / max : 0;
  // No value has no state: an empty score is not critical, in the fill, the icon or the words.
  const tone = known ? toneOf(kind, share, thresholds) : "ok";
  const reading = meterReading(value, max, formatWords, format, locale);
  const shown = reading.kind === "unavailable" ? str("unavailable") : reading.kind === "of" ? str("valueOfMax", { value: reading.value, max: reading.max }) : reading.value;
  const said = tone === "warning" ? str("stateWarning", { value: shown }) : tone === "danger" ? str("stateDanger", { value: shown }) : shown;
  const icon = meterIcon(tone);
  // The state mark's row is the phone's own view (the web's value is the row), so the value's classes leave `marked` out.
  const base = meter({ kind, compact });
  const state = tones({ tone });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, state[slot as keyof typeof state], classNames?.[slot as MeterSlot])])) as typeof base;
  const readoutClass = phone()["meter-readout"];
  const rootClass = splitType(c.meter).view;
  const valueClass = nativeText(c["meter-value"]);
  const labelClass = nativeText(c["meter-label"]);
  const mark = StyleSheet.flatten(useResolveClassNames(c["meter-icon"])) as ViewStyle;
  const readout = (
    <Text testID={partId(testID, "meter", "value")} {...slotProps("meter-value")} maxFontSizeMultiplier={fontScale.chrome} className={valueClass}>
      {shown}
    </Text>
  );
  const valueText =
    showState && icon ? (
      <View className={readoutClass}>
        <PartClasses.Provider value={{ icon: { slot: "meter-icon", className: c["meter-icon"], colorClassName: c["meter-icon"], style: { marginRight: mark.marginRight } as ViewStyle } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
        {readout}
      </View>
    ) : (
      readout
    );
  return (
    <View
      testID={partId(testID, "meter", "root")}
      {...slotProps("meter")}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={known ? { min: 0, max, now: Math.min(max, Math.max(0, value)), text: said } : { text: shown }}
      {...rootProps(rest)}
      className={nativeClasses(rootClass, className)}
      style={style}
    >
      {!compact ? (
        <View testID={partId(testID, "meter", "head")} {...slotProps("meter-head")} className={c["meter-head"]}>
          <Text testID={partId(testID, "meter", "label")} {...slotProps("meter-label")} maxFontSizeMultiplier={fontScale.chrome} className={labelClass}>
            {label}
          </Text>
          {valueText}
        </View>
      ) : null}
      {/* The track's colour is the chart's, which has no utility. */}
      <View testID={partId(testID, "meter", "track")} {...slotProps("meter-track")} className={c["meter-track"]} style={{ backgroundColor: t.chart.trackColor }}>
        {/* The web slides the fill out of the track by a transform; a phone sets its width, from the share (a style made as it draws, as 1.2's was). */}
        <View testID={partId(testID, "meter", "fill")} {...slotProps("meter-fill")} className={c["meter-fill"]} style={StyleSheet.create({ fill: { width: `${Math.min(1, Math.max(0, share)) * 100}%` } }).fill} />
      </View>
      {compact ? valueText : null}
    </View>
  );
}
