import type { FormatSpec } from "@antfabric/ui-core/chart";

/** The number a ready-made chart's card leads with: a MetricValue, a Delta badge and what the change is against (the chrome draws it: `ChartChrome`). */
export interface ChartHeadline {
  value: number;
  /** A format name, its options, or a function: what core's `fmt` takes. Default currency, as MetricValue's. */
  format?: FormatSpec;
  /** The change, as a number the delta format prints: `0.015` is `+1.5%`. Left out, there is no badge. */
  delta?: number;
  deltaFormat?: FormatSpec;
  /** Down is good: the badge's colours swap. */
  inverse?: boolean;
  /** What the change is against, after the badge: "resolved in October". */
  period?: string;
}
