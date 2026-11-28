import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { defineVariants, deltaSpec, deltaTone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, withoutSign, type FormatSpec, type FormatWords } from "@antfabric/ui-core/chart";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { cn, nativeClasses, nativeText } from "../../lib/utils";

export type DeltaSize = "sm" | "md" | "lg";
export type DeltaVariant = "text" | "badge";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view or a text already is left out). */
const delta = defineVariants(deltaSpec, { merge: nativeClasses });
const tones = defineVariants(deltaTone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type DeltaSlot = keyof typeof deltaSpec.slots;

export interface DeltaProps extends RootProps {
  /** The change, as the number the format prints: `0.044` is `+4.4%` under the default percent format. Zero, or a value that is not a number, has no direction. */
  value: number;
  /** Down is good (open tickets, response time): the colours swap, the arrow does not. */
  inverse?: boolean;
  /** A format name, its options, or a function: what core's `fmt` takes. The default prints a signed percent. */
  format?: FormatSpec;
  size?: DeltaSize;
  /** `text` is the arrow and the number in the data ink; `badge` sits them on the soft fill of the same hue. */
  variant?: DeltaVariant;
  /** Classes per part (`delta-icon`, `delta-value`), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<DeltaSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** The built-in text, by key: what a screen reader hears, and the dash for a change with no number. */
  strings?: Partial<KitStrings["delta"]>;
  style?: ViewStyle;
}

/** A `Text` whose figures are tabular sets it as a style (Uniwind does not hand `tabular-nums` to React Native Web once mounted). */
const TABULAR = StyleSheet.create({ figures: { fontVariant: ["tabular-nums"] } }).figures;

const DEFAULT_FORMAT: FormatSpec = { type: "percent", sign: true };
const ARROW = { up: "arrow-up-right", down: "arrow-down-right", flat: "minus" } as const;

/**
 * How a number changed: an arrow, the change, and a colour that says whether that is good. The phone's Delta is the web's, from the same spec through
 * Uniwind; the arrow takes its size and ink from its classes, and every `Text` says its own type.
 */
export function Delta({ value, inverse = false, format = DEFAULT_FORMAT, size = "md", variant = "text", strings, classNames, className, style, testID, ...rest }: DeltaProps) {
  const str = useStrings("delta", strings);
  const locale = useLocale();
  const id = (part: string) => partId(testID, "delta", part);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const known = Number.isFinite(value);
  const direction = !known || value === 0 ? "flat" : value > 0 ? "up" : "down";
  // Good or bad is the direction against `inverse`: two inputs, which a variant cannot join, so the kit picks the tone (`deltaTone`).
  const tone = direction === "flat" ? "neutral" : (direction === "up") !== inverse ? "positive" : "negative";
  const base = delta({ size, variant });
  const ink = tones({ tone, badge: variant === "badge" });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, ink[slot as DeltaSlot], classNames?.[slot as DeltaSlot])])) as typeof base;
  const good = tone === "positive";
  const change = () => ({ value: fmt(withoutSign(format), Math.abs(value), formatWords, locale) });
  const said = !known ? str("changeUnavailable") : direction === "flat" ? str("noChange") : direction === "up" ? (good ? str("upGood", change()) : str("upBad", change())) : good ? str("downGood", change()) : str("downBad", change());
  return (
    <View testID={id("root")} {...slotProps("delta")} accessible accessibilityRole="image" accessibilityLabel={said} {...rootProps(rest)} className={nativeClasses(c.delta, className)} style={style}>
      <PartClasses.Provider value={{ icon: { slot: "delta-icon", className: c["delta-icon"], colorClassName: c["delta-icon"], testID: id("icon") } }}>
        <Icon name={ARROW[direction]} />
      </PartClasses.Provider>
      {/* Every Text sets its own type: it inherits nothing. */}
      <Text testID={id("value")} {...slotProps("delta-value")} className={nativeText(c["delta-value"])} style={TABULAR}>
        {known ? fmt(format, value, formatWords, locale) : str("unavailable")}
      </Text>
    </View>
  );
}
