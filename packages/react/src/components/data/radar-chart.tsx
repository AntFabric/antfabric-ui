import type { ComponentProps } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RechartsRadarChart } from "recharts";
import { defineVariants, radarChartSpec, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { FLAT_FILL, markPath, seriesMark, clampScore, prepare, summarize, tipRows, useSeries, type FormatSpec, type Row, type FormatWords, configColors, configLabels, type ChartConfig } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { usePlatform } from "../../platform";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { hoveredRow, type TipContentArgs } from "../../data/tooltip";
import { ChartContainer, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "./chart";

export type { ChartHeadline };

const radarChart = defineVariants(radarChartSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type RadarChartSlot = keyof typeof radarChartSpec.slots;

export interface RadarChartProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per axis: `[{ area: "Accuracy", q4: 86, q3: 78 }, …]`. The same rows can feed a table and a bar chart. */
  data: Row[];
  /** The field of each row that names its axis. */
  x: string;
  /** The field, or fields (one to five), that are the scores: one polygon each. */
  y: string | string[];
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** What a score at the outer ring is. A score past it is drawn on the ring; the tooltip and the table still say the real number. */
  max?: number;
  /** A format name, its options, or a function: what core's `fmt` takes. The tooltip, the summary and the table print through it. */
  format?: FormatSpec;
  /** A field's name for people, for the legend and the tooltip: `{ q4: "Q4 2026" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`, a colour over the palette's. */
  config?: ChartConfig;
  /** Each series gets its own dash and marker shape besides its colour, in the plot and in the legend, so two series are never told apart by hue alone. Left out, on for two or more series. */
  marks?: boolean;
  /** The plot's height, a step of the 4px scale: "70" is 280, "45" is 180. */
  height?: ChartHeight;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey bars in place of the plot, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the plot (`true` says the kit's words). */
  error?: boolean | string;
  /** The series the legend has turned off, by field. Left out, the chart keeps its own and starts with every series on. */
  hidden?: string[];
  /** Called with every series that is off after a legend press. The last one showing cannot be turned off, so that press calls nothing. */
  onHiddenChange?: (hidden: string[]) => void;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["radar-chart"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`radar-chart-header`, `radar-chart-plot`, …), merged over each part's own. */
  classNames?: Partial<Record<RadarChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The most polygons a radar draws: past five they are a tangle, and the phone's library draws the same five. */
const MOST = 5;
/** The polygon's size, as a share of the room the plot has left for the axes' names. */
const OUTER = "72%";
/** Rings across the grid, as recharts counts ticks: the centre and four rings. */
const RINGS = 5;

export function RadarChart({ data, x, y, title, subtitle = "", headline, max = 100, format = "integer", labels: labelsProp = {}, config, marks: marksProp, height = "70", bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, strings, headingLevel, classNames, className, ...props }: RadarChartProps) {
  const str = useStrings("radar-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const { scheme } = usePlatform();
  const labels = configLabels(labelsProp, config);
  const theme = rechartsTheme(tk, useReducedMotion());
  const base = radarChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as RadarChartSlot])])) as typeof base;
  const fields = [y].flat().slice(0, MOST);
  const marks = marksProp ?? fields.length > 1;
  const s = useSeries(fields, configColors(fields, config, theme.series, scheme), { hidden, onHiddenChange });
  const { rows, keys } = prepare(data, x, formatWords, undefined, locale);
  // A score is held to the scale for drawing, so no polygon leaves the outer ring; the tooltip reads the row as it was.
  const plotted = rows.map((row) => ({ ...row, ...Object.fromEntries(fields.map((f) => [f, clampScore(row[f], max)])) }));
  const chartConfig = Object.fromEntries(fields.map((f) => [f, { label: labels[f] ?? f, color: s.colorOf(f) }]));
  const summary = summarize({ label: title, data, keys, fields: s.visible, labels, format, formatWords, locale, ordered: false }, {
    noData: (v) => str("noData", v),
    noValues: (v) => str("summaryNoValues", v),
    extremes: (v) => str("summaryExtremes", v),
    single: (v) => str("summarySingle", v),
    held: (v) => str("summaryHeld", v),
    rose: (v) => str("summaryRose", v),
    fell: (v) => str("summaryFell", v),
    peak: (v) => str("summaryPeak", v),
    range: (v) => str("summaryRange", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      {...props}
      chart="radar-chart"
      classes={chromeClasses("radar-chart", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      legend={!loading && !failed && data.length > 0 ? <ChartLegendContent series={s} labels={labels} label={str("legend")} marks={marks} /> : null}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x, y: fields, format, labels } : null}
    >
      <ChartContainer config={chartConfig} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {({ width, height: h }) => (
          <div data-slot="radar-chart-plot" data-af-plot className={c["radar-chart-plot"]}>
            <RechartsRadarChart aria-label={str("arrowKeys", { title })} width={width} height={h} data={plotted} outerRadius={OUTER} margin={{ top: tk.space.xs, right: tk.space["2xl"], bottom: tk.space.xs, left: tk.space["2xl"] }} style={{ display: "block" }}>
              <PolarGrid stroke={theme.grid.stroke} />
              <PolarAngleAxis dataKey="__x" tick={{ fill: tk.color.text.body, fontSize: tk.chart.labelSize, fontFamily: theme.font }} />
              <PolarRadiusAxis domain={[0, max]} tick={false} axisLine={false} tickCount={RINGS} />
              <ChartTooltip
                content={(args: TipContentArgs) => {
                  const row = hoveredRow(args);
                  return row ? <ChartTooltipContent tip={tipRows(rows[row.__i as number]!, { fields: s.visible, labels, colorOf: s.colorOf, format, formatWords, locale })} /> : null;
                }}
              />
              {s.visible.map((f) => {
                // Another channel than hue: the outline's dash and a marker at each axis, the line chart's (`seriesMark`).
                const mark = marks ? seriesMark(s.fields.indexOf(f)) : null;
                const dash = mark && mark.dash.length ? mark.dash.map((n) => n * theme.line.strokeWidth).join(" ") : undefined;
                const dot = mark
                  ? ({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => <path key={index} d={markPath(mark.shape, cx ?? 0, cy ?? 0, theme.line.dotRadius * 2)} fill={mark.shape === "cross" ? "none" : s.colorOf(f)} stroke={s.colorOf(f)} strokeWidth={tk.border.width.thick} strokeDasharray="none" />
                  : { r: theme.line.dotRadius - 1, fill: s.colorOf(f), strokeWidth: 0 };
                return (
                  <Radar
                    key={f}
                    dataKey={f}
                    name={labels[f] ?? f}
                    stroke={s.colorOf(f)}
                    strokeWidth={theme.line.strokeWidth}
                    strokeDasharray={dash}
                    fill={s.colorOf(f)}
                    fillOpacity={FLAT_FILL}
                    dot={dot}
                    activeDot={{ r: theme.line.dotRadius + 1, fill: s.colorOf(f), stroke: theme.card, strokeWidth: tk.chart.activeRingWidth, strokeDasharray: "none" }}
                    {...theme.motion.draw}
                  />
                );
              })}
            </RechartsRadarChart>
          </div>
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
