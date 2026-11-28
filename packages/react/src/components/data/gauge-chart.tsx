import type { ComponentProps } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { defineVariants, gaugeChartSpec, GAUGE_STEPS, SCALE_STEP, useLocale, useStrings, type GaugeStep, type KitStrings } from "@antfabric/ui-core";
import { GAUGE_GAP_DEG, GAUGE_HOLE, fmt, gaugeState, meterIcon, meterShown, onHalfRing, summarizeGauge, type FormatSpec, type MeterKind, type MeterThresholds, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { cn } from "../../lib/utils";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { ChartFrame } from "../../data/frame";
import { rechartsDraw, useChartTokens, useReducedMotion } from "../../data/theme";
import { MetricValue } from "./metric-value";

export type { ChartHeadline, GaugeStep, MeterKind, MeterThresholds };

const gaugeChart = defineVariants(gaugeChartSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type GaugeChartSlot = keyof typeof gaugeChartSpec.slots;

export interface GaugeChartProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** What there is, in the same unit as `max`. */
  value: number;
  /** What a full ring is: 1 when the value is already a share. */
  max?: number;
  /** Where the tick sits, in the value's unit: the goal the value is measured against. Left out, there is no tick. */
  target?: number;
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** What the value is of, under it in the hole: "of resolved tickets". */
  label?: string;
  /** `score` (a goal, a health rating) is fine while high; `usage` (seats, storage, a quota) is fine while low. Meter's two kinds. */
  kind?: MeterKind;
  /** The shares of `max` where the fill turns to the caution colour and then the loss colour. Default Meter's for the kind. */
  thresholds?: MeterThresholds;
  /** A format name, its options, or a function: what core's `fmt` takes. The value, the target, the ends, the summary and the table print through it; a percent format prints each as its share of `max`. */
  format?: FormatSpec;
  /** An icon beside the value in the caution and critical states, so the state is not the ring's colour alone. On by default. The summary always says it. */
  showState?: boolean;
  /** The half ring's width, a step of the 4px scale: "70" is 280, "55" is 220; its height is half. Left out, `chart.gaugeWidth`: 280 here, 220 on the phone. */
  size?: GaugeStep;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when the value is not a number. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey bars in place of the plot, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the plot (`true` says the kit's words). */
  error?: boolean | string;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["gauge-chart"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`gauge-chart-header`, `gauge-chart-ring`, …), merged over each part's own. */
  classNames?: Partial<Record<GaugeChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The web's ring when `size` is left out: `chart.gaugeWidth`, 280, a step of the scale. */
const DEFAULT_SIZE: GaugeStep = "70";

export function GaugeChart({ value, max = 1, target, title, subtitle = "", headline, label = "", kind = "score", thresholds, format = "percent", showState = true, size, bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel, classNames, className, ...props }: GaugeChartProps) {
  const str = useStrings("gauge-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const step = size ?? DEFAULT_SIZE;
  const base = gaugeChart({ bare, size: step });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as GaugeChartSlot])])) as typeof base;
  const g = gaugeState({ value, max, target, kind, thresholds });
  // Meter's three states: a series colour while it is fine (the first for usage, the third for a score), the caution colour, the loss colour.
  const color = g.tone === "danger" ? tk.color.background.data.negative : g.tone === "warning" ? tk.color.background.data.warning : kind === "usage" ? tk.chart.series1Color : tk.chart.series3Color;
  const w = GAUGE_STEPS[step] * SCALE_STEP;
  const outer = w / 2;
  const inner = outer * GAUGE_HOLE;
  const over = tk.chart.tickOverhang;
  // The ring's flat edge is `over` above the bottom, so the tick has room to reach past the ring's top and ends.
  const cy = outer + over;
  // Meter's state mark: an icon beside the number in caution and critical, and the state said after the value, so it is not the ring's colour alone.
  const tone = g.known ? g.tone : "ok";
  const icon = showState ? meterIcon(tone) : null;
  const summary = summarizeGauge({ label: title, value, max, target, caption: label, format, formatWords, locale }, {
    noValue: (v) => str("summaryNoValue", v),
    caption: (v) => str("summaryCaption", v),
    over: (v) => str("summaryOver", v),
    target: (v) => str("summaryTarget", v),
    summary: (v) => str("summary", { ...v, value: tone === "warning" ? str("stateWarning", { value: v.value }) : tone === "danger" ? str("stateDanger", { value: v.value }) : v.value }),
  });
  const tick = g.targetShare === null ? null : { a: onHalfRing(g.targetShare, w / 2, cy, inner - over), b: onHalfRing(g.targetShare, w / 2, cy, outer + over) };
  const hasTarget = g.targetShare !== null;
  // Meter's reading: a percent format prints the share of `max` (58 of 100 is 58%), any other the value itself.
  const shown = (v: number) => meterShown(v, max, format);
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      {...props}
      chart="gauge-chart"
      classes={chromeClasses("gauge-chart", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline, value: headline.format === undefined ? shown(headline.value) : headline.value }}
      table={!loading && !failed && g.known ? { data: [{ measure: title, value: shown(value), ...(hasTarget ? { target: shown(target!) } : {}) }], x: "measure", y: hasTarget ? ["value", "target"] : ["value"], format, labels: { value: str("value"), target: str("target") }, xLabel: str("measure") } : null}
    >
      <ChartFrame
        height={cy + over}
        grow
        label={loading ? str("loading", { title }) : summary}
        loading={loading}
        empty={!g.known}
        error={failed ? (error === true ? str("error") : error) : undefined}
        errorLine={str("errorLine")}
        emptyTitle={empty ?? str("empty")}
        emptyLine={emptyLine ?? str("emptyLine")}
        loadingLabel={str("loadingChart")}
      >
        {() => (
          <div data-slot="gauge-chart-plot" data-af-plot className={c["gauge-chart-plot"]}>
            <div data-slot="gauge-chart-ring" className={c["gauge-chart-ring"]}>
              <PieChart accessibilityLayer={false} width={w} height={cy + over} style={{ display: "block" }}>
                {/* The track and the fill are one pie, fill first: the fill runs from the left end over the top. */}
                <Pie
                  data={[{ v: g.share }, { v: 1 - g.share }]}
                  dataKey="v"
                  cx="50%"
                  cy={cy}
                  startAngle={180}
                  endAngle={0}
                  innerRadius={inner}
                  outerRadius={outer}
                  cornerRadius={tk.chart.gaugeCapRadius}
                  paddingAngle={g.share > 0 && g.share < 1 ? GAUGE_GAP_DEG : 0}
                  stroke="none"
                  tooltipType="none"
                  rootTabIndex={-1}
                  {...rechartsDraw(tk, reduced)}
                >
                  <Cell fill={color} />
                  <Cell fill={tk.chart.trackColor} />
                </Pie>
              </PieChart>
              {/* The tick is its own svg over the pie: recharts draws its pie above anything else in its own svg, which would hide the half of the tick over the band. */}
              {tick ? (
                <svg aria-hidden width={w} height={cy + over} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
                  <line x1={tick.a.x} y1={tick.a.y} x2={tick.b.x} y2={tick.b.y} stroke={tk.color.text.strong} strokeWidth={tk.chart.tickWidth} strokeLinecap="round" />
                </svg>
              ) : null}
              <div aria-hidden data-slot="gauge-chart-center" className={c["gauge-chart-center"]}>
                {icon ? (
                  <span data-slot="gauge-chart-value" className={c["gauge-chart-value"]}>
                    <Icon name={icon} size={t.size.icon.md} color={color} />
                    <MetricValue value={shown(value)} format={format} size="lg" />
                  </span>
                ) : (
                  <MetricValue value={shown(value)} format={format} size="lg" />
                )}
                {label ? <span data-slot="gauge-chart-center-label" className={c["gauge-chart-center-label"]}>{label}</span> : null}
              </div>
            </div>
            <div data-slot="gauge-chart-foot" className={c["gauge-chart-foot"]}>
              <span>{fmt(format, shown(0), formatWords, locale)}</span>
              {hasTarget ? <span>{str.parts("targetValue", { value: fmt(format, shown(target!), formatWords, locale) })}</span> : null}
              <span>{fmt(format, shown(max), formatWords, locale)}</span>
            </div>
          </div>
        )}
      </ChartFrame>
    </ChartChrome>
  );
}
