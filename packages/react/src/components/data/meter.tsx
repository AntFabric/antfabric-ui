import type { ComponentProps } from "react";
import { defineVariants, meterSpec, meterTone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { meterIcon, meterReading, meterTone as toneOf, type FormatSpec, type MeterKind, type MeterThresholds, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type { MeterKind, MeterThresholds };

const meter = defineVariants(meterSpec, { merge: cn });
const tones = defineVariants(meterTone, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type MeterSlot = keyof typeof meterSpec.slots;

export interface MeterProps extends Omit<ComponentProps<"div">, "children"> {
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
  /** Classes per part (`meter-track`, `meter-fill`, …), merged over each part's own. */
  classNames?: Partial<Record<MeterSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: the dash for a value that is not a number, and `value of max`. */
  strings?: Partial<KitStrings["meter"]>;
}

/**
 * One value against a capacity or a target, as a bar that changes colour at its thresholds (`usage` turns as it fills, `score` as it falls). The value
 * is printed beside the label and is the meter's text, so the colour is never the only signal; a state mark and the spoken value ("78%, caution") say
 * the rest. A value that is not a number is a named image, not a meter missing its value.
 *
 *   <Meter value={0.78} label="Fabric runs used this month" />
 */
export function Meter({ value, max = 1, label, kind = "usage", format = "percent", thresholds, compact = false, showState = true, strings, classNames, className, ...props }: MeterProps) {
  const s = useStrings("meter", strings);
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const known = Number.isFinite(value) && Number.isFinite(max) && max > 0;
  const share = known ? value / max : 0;
  // No value has no state: an empty score is not critical, in the fill, the icon or the words.
  const tone = known ? toneOf(kind, share, thresholds) : "ok";
  const reading = meterReading(value, max, formatWords, format, locale);
  const shown = reading.kind === "unavailable" ? s("unavailable") : reading.kind === "of" ? s("valueOfMax", { value: reading.value, max: reading.max }) : reading.value;
  // The state is spoken as well as drawn: the fill's colour is never the only signal.
  const said = tone === "warning" ? s("stateWarning", { value: shown }) : tone === "danger" ? s("stateDanger", { value: shown }) : shown;
  const icon = meterIcon(tone);
  const marked = showState && Boolean(icon);
  const base = meter({ kind, compact });
  const state = tones({ tone, marked });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, state[slot as keyof typeof state], classNames?.[slot as MeterSlot])])) as typeof base;
  const valueText = (
    <span data-slot="meter-value" className={c["meter-value"]}>
      {marked && icon ? (
        <PartClasses.Provider value={{ icon: { slot: "meter-icon", className: c["meter-icon"] } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
      ) : null}
      {shown}
    </span>
  );
  return (
    <div data-slot="meter" {...props} className={cn(c.meter, className)}>
      {!compact ? (
        <div data-slot="meter-head" className={c["meter-head"]}>
          <span data-slot="meter-label" className={c["meter-label"]}>{label}</span>
          {valueText}
        </div>
      ) : null}
      <div
        // A meter has a value: without one (not a number) there is no meter to read, so it is a named image saying so, not a role missing its required `aria-valuenow`.
        role={known ? "meter" : "img"}
        aria-label={known ? label : `${label}, ${shown}`}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? max : undefined}
        aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined}
        aria-valuetext={known ? said : undefined}
        data-slot="meter-track"
        className={c["meter-track"]}
        // The track's colour is the chart's, which has no utility.
        style={{ background: t.chart.trackColor }}
      >
        {/* The fill is the track's whole width, slid left by what is unfilled: a transform moves on the compositor, where a width would lay the page out every frame. The track clips it. */}
        <div data-slot="meter-fill" className={c["meter-fill"]} style={{ transform: `translateX(${-(1 - Math.min(1, Math.max(0, share))) * 100}%)` }} />
      </div>
      {compact ? valueText : null}
    </div>
  );
}
