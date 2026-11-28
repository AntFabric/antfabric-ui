import type { ComponentProps } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { defineVariants, progressRingSpec, RING_STEPS, SCALE_STEP, useLocale, useStrings, type KitStrings, type RingStep } from "@antfabric/ui-core";
import { fmt, type FormatWords } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { rechartsMotion, useChartTokens, useReducedMotion } from "../../data/theme";

export type ProgressRingTone = "default" | "positive" | "negative" | "warning";

const progressRing = defineVariants(progressRingSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type ProgressRingSlot = keyof typeof progressRingSpec.slots;

export interface ProgressRingProps extends Omit<ComponentProps<"span">, "children"> {
  /** What is done, in the same unit as `max`. */
  value: number;
  /** The goal: 1 when the value is already a share. */
  max?: number;
  /** The ring's size, a step of the 4px scale: "14" is `size-14`, 56px. Left out, the kit's: 56 on the web and desktop, 48 on the phone. */
  size?: RingStep;
  /** The stroke's width, px. 0 is 12% of the size, at least 5. */
  thickness?: number;
  /** The hue: the first series colour, or the data palette's gain, loss or caution. */
  tone?: ProgressRingTone;
  /** The text in the middle. Empty is the share, `58%`. */
  center?: string;
  /** Draws in once when it mounts. Off by default. */
  animate?: boolean;
  /** The ring's name, for a screen reader. Default: the text in the middle if there is one, then the share of the goal. The share is the ring's spoken value either way. */
  label?: string;
  /** Classes per part (`progress-ring-center`), merged over each part's own. */
  classNames?: Partial<Record<ProgressRingSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears by default, and the dash in the middle for a value that is not a number. */
  strings?: Partial<KitStrings["progress-ring"]>;
}

/* The stroke is this share of the ring's size, with a floor of `kpi.ringMinWidth`. */
const STROKE = 0.12;

/**
 * A value against its goal as a ring, with a label in the middle. It is a share, not a state: no thresholds and no colour change of its own (a Meter is
 * for a value that runs out). A progressbar with a value (min 0, max the goal) and the share as its text; its pieces are not focus stops.
 *
 *   <ProgressRing value={455} max={600} size="14" label="Tickets resolved by Fabric, 455 of 600" />
 */
export function ProgressRing({ value, max = 1, size, thickness = 0, tone = "default", center = "", animate = false, label, strings, classNames, className, ...props }: ProgressRingProps) {
  const t = useChartTokens();
  const s = useStrings("progress-ring", strings);
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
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
  const inner = outer - stroke;
  const percent = known ? fmt({ type: "percent", digits: 0 }, share, formatWords, locale) : s("unavailable");
  // What the ring reads as: its own text in the middle and the share, so "455" is not lost behind a bare percentage.
  const spoken = known ? (center ? s("ofGoalCenter", { center, percent: fmt("percent", share, formatWords, locale) }) : s("ofGoal", { percent: fmt("percent", share, formatWords, locale) })) : s("progressUnavailable");
  return (
    <span
      data-slot="progress-ring"
      role="progressbar"
      aria-label={label || spoken}
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? max : undefined}
      aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined}
      aria-valuetext={known ? spoken : undefined}
      {...props}
      className={cn(classes["progress-ring"], classNames?.["progress-ring"], className)}
    >
      <PieChart accessibilityLayer={false} width={diameter} height={diameter} style={{ display: "block" }}>
        {/* The track: a whole ring under the value's, so the round ends of the value sit on it. */}
        <Pie data={[{ v: 1 }]} dataKey="v" cx="50%" cy="50%" innerRadius={inner} outerRadius={outer} stroke="none" isAnimationActive={false} tooltipType="none" rootTabIndex={-1}>
          <Cell fill={t.chart.trackColor} />
        </Pie>
        <Pie data={[{ v: share }, { v: 1 - share }]} dataKey="v" cx="50%" cy="50%" innerRadius={inner} outerRadius={outer} startAngle={90} endAngle={-270} cornerRadius={stroke / 2} stroke="none" tooltipType="none" rootTabIndex={-1} {...rechartsMotion(animate, reduced)}>
          <Cell fill={share > 0 ? color : "none"} />
          <Cell fill="none" />
        </Pie>
      </PieChart>
      {/* The middle text is the chart's, in its face (the token, which no utility spells). */}
      <span data-slot="progress-ring-center" className={cn(classes["progress-ring-center"], classNames?.["progress-ring-center"])} style={{ fontFamily: t.chart.fontFamily }}>
        {center || percent}
      </span>
    </span>
  );
}
