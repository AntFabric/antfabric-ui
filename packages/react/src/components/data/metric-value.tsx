import type { ComponentProps } from "react";
import { defineVariants, metricValueSpec, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, useTween, valueParts, type FormatSpec, type FormatWords } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { visuallyHidden } from "../../lib/style";
import { useChartTokens, useReducedMotion } from "../../data/theme";

export type MetricValueSize = "sm" | "md" | "lg" | "xl";

const metricValue = defineVariants(metricValueSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type MetricValueSlot = keyof typeof metricValueSpec.slots;

export interface MetricValueProps extends Omit<ComponentProps<"span">, "children"> {
  /** The number. When it changes the digits ease to the new one (not under reduced motion). */
  value: number;
  /** A format name, its options, or a function: what core's `fmt` takes. Its symbol and unit are drawn smaller and fainter than the digits. */
  format?: FormatSpec;
  /** The kit's type scale: sm is the lead size, md is h2, lg is h1, xl is display (md, lg and xl one step down on the phone). */
  size?: MetricValueSize;
  /** Classes per part (`metric-value-unit`), merged over each part's own. */
  classNames?: Partial<Record<MetricValueSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: the words a format writes (the dash for no value, the unit of points, minutes and seconds). */
  strings?: Partial<KitStrings["metric-value"]>;
}

const DEFAULT_FORMAT: FormatSpec = { type: "currency" };

/**
 * A number as a headline: the digits large and strong, the symbol and unit around them smaller and fainter, so `$184,200` reads as 184,200 first.
 * A change eases to the new value (`useTween`, not under reduced motion); a screen reader gets the finished value once, not the digits on their way.
 * Figures are proportional: tabular ones are for numbers that stack in a column.
 *
 *   <MetricValue value={184200} format={{ type: "currency", compact: true }} size="lg" />
 */
export function MetricValue({ value, format = DEFAULT_FORMAT, size = "md", strings, classNames, className, ...props }: MetricValueProps) {
  const str = useStrings("metric-value", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const base = metricValue({ size });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as MetricValueSlot])])) as typeof base;
  const tk = useChartTokens();
  const shown = useTween(value, { easing: tk.motion.easing.out, off: useReducedMotion() });
  return (
    <span data-slot="metric-value" {...props} className={cn(c["metric-value"], className)}>
      {/* A screen reader gets the finished value once, not the digits on their way. */}
      <span style={visuallyHidden}>{fmt(format, value, formatWords, locale)}</span>
      <span aria-hidden className="contents">
        {valueParts(format, shown, formatWords, locale).map((p, i) =>
          p.digits ? (
            <span key={i}>{p.s}</span>
          ) : (
            <span key={i} data-slot="metric-value-unit" className={c["metric-value-unit"]}>
              {p.s}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
