import type { ComponentProps } from "react";
import { defineVariants, deltaSpec, deltaTone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, withoutSign, type FormatSpec, type FormatWords } from "@antfabric/ui-core/chart";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type DeltaSize = "sm" | "md" | "lg";
export type DeltaVariant = "text" | "badge";

const delta = defineVariants(deltaSpec, { merge: cn });
const tones = defineVariants(deltaTone, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type DeltaSlot = keyof typeof deltaSpec.slots;

export interface DeltaProps extends Omit<ComponentProps<"span">, "children"> {
  /** The change, as the number the format prints: `0.044` is `+4.4%` under the default percent format. Zero, or a value that is not a number, has no direction. */
  value: number;
  /** Down is good (open tickets, response time): the colours swap, the arrow does not. */
  inverse?: boolean;
  /** A format name, its options, or a function: what core's `fmt` takes. The default prints a signed percent. */
  format?: FormatSpec;
  size?: DeltaSize;
  /** `text` is the arrow and the number in the data ink; `badge` sits them on the soft fill of the same hue. */
  variant?: DeltaVariant;
  /** Classes per part (`delta-icon`, `delta-value`), merged over each part's own. */
  classNames?: Partial<Record<DeltaSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears, and the dash for a change with no number. */
  strings?: Partial<KitStrings["delta"]>;
}

const DEFAULT_FORMAT: FormatSpec = { type: "percent", sign: true };
const ARROW = { up: "arrow-up-right", down: "arrow-down-right", flat: "minus" } as const;

/**
 * How a number changed: an arrow, the change, and a colour that says whether that is good (up is good unless `inverse`; the hues are the data palette's
 * own). The label says the direction, the size and whether it is good or bad, so the colour is never the only signal; a value that is not a number reads
 * "Change unavailable" and draws a dash.
 *
 *   <Delta value={0.044} variant="badge" />
 */
export function Delta({ value, inverse = false, format = DEFAULT_FORMAT, size = "md", variant = "text", strings, classNames, className, ...props }: DeltaProps) {
  const s = useStrings("delta", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const known = Number.isFinite(value);
  const direction = !known || value === 0 ? "flat" : value > 0 ? "up" : "down";
  // Good or bad is the direction against `inverse`: two inputs, which a variant cannot join, so the kit picks the tone (`deltaTone`).
  const tone = direction === "flat" ? "neutral" : (direction === "up") !== inverse ? "positive" : "negative";
  const base = delta({ size, variant });
  const ink = tones({ tone, badge: variant === "badge" });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, ink[slot as DeltaSlot], classNames?.[slot as DeltaSlot])])) as typeof base;
  const good = tone === "positive";
  const change = () => ({ value: fmt(withoutSign(format), Math.abs(value), formatWords, locale) });
  const said = !known ? s("changeUnavailable") : direction === "flat" ? s("noChange") : direction === "up" ? (good ? s("upGood", change()) : s("upBad", change())) : good ? s("downGood", change()) : s("downBad", change());
  return (
    <span data-slot="delta" role="img" aria-label={said} {...props} className={cn(c.delta, className)}>
      <PartClasses.Provider value={{ icon: { slot: "delta-icon", className: c["delta-icon"] } }}>
        <Icon name={ARROW[direction]} />
      </PartClasses.Provider>
      <span data-slot="delta-value" className={c["delta-value"]}>
        {known ? fmt(format, value, formatWords, locale) : s("unavailable")}
      </span>
    </span>
  );
}
