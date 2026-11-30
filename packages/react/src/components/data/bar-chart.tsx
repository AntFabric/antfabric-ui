import type { ComponentProps } from "react";
import { barChartSpec, defineVariants, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { barScale, prepare, summarize, useSeries, type FormatSpec, type FormatWords, type Row, configColors, configLabels, type ChartConfig } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { usePlatform } from "../../platform";
import { RechartsBars } from "../../data/bars";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer, ChartLegendContent } from "./chart";

export type { ChartHeadline };

const barChart = defineVariants(barChartSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type BarChartSlot = keyof typeof barChartSpec.slots;

export interface BarChartProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per category, in order. The same rows can feed a table, a stat and a line chart. */
  data: Row[];
  /** The field of each row that is the category: a word or a date. */
  x: string;
  /** The field, or fields, that are the values: more than one are grouped side by side, or stacked. */
  y: string | string[];
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** A format name, its options, or a function: what core's `fmt` takes. The axis, the labels, the tooltip and the table print through it. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** A field's name for people, for the legend and the tooltip: `{ revenue: "Revenue" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`, a colour over the palette's. */
  config?: ChartConfig;
  /** Stack the series on one bar, in order, instead of side by side. The tooltip adds a total. */
  stacked?: boolean;
  /** Bars run left to right, categories down the side: for long labels and ranked lists. A single series gets its value at each bar's end. */
  horizontal?: boolean;
  /** Each series past the first is filled with a texture (lines one way, the other, both, dots) over its colour, in the plot and in the legend, so two series are never told apart by hue alone. Left out, on for two or more series. */
  marks?: boolean;
  /** The plot's height, a step of the 4px scale: "60" is 240, "45" is 180. */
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
  strings?: Partial<KitStrings["bar-chart"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`bar-chart-header`, `bar-chart-plot`, …), merged over each part's own. */
  classNames?: Partial<Record<BarChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

export function BarChart({ data, x, y, title, subtitle = "", headline, format = "integer", xFormat, labels: labelsProp = {}, config, stacked = false, horizontal = false, marks: marksProp, height = "60", bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, strings, headingLevel, classNames, className, ...props }: BarChartProps) {
  const str = useStrings("bar-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const { scheme } = usePlatform();
  const labels = configLabels(labelsProp, config);
  const theme = rechartsTheme(tk, useReducedMotion());
  const base = barChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as BarChartSlot])])) as typeof base;
  const fields = [y].flat();
  const marks = marksProp ?? fields.length > 1;
  const s = useSeries(fields, configColors(fields, config, theme.series, scheme), { hidden, onHiddenChange });
  const { rows, keys, ordered } = prepare(data, x, formatWords, xFormat, locale);
  const scale = barScale(data, s.visible, { stacked });
  const chartConfig = Object.fromEntries(fields.map((f) => [f, { label: labels[f] ?? f, color: s.colorOf(f) }]));
  const summary = summarize({ label: title, data, keys, fields: s.visible, labels, format, formatWords, locale, ordered }, {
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
  const { "bar-chart-plot": plotClass } = c;
  return (
    <ChartChrome
      {...props}
      chart="bar-chart"
      classes={chromeClasses("bar-chart", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      legend={!loading && !failed && data.length > 0 ? <ChartLegendContent series={s} labels={labels} label={str("legend")} marks={marks && "texture"} /> : null}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x, y: fields, format, xFormat, labels } : null}
    >
      <ChartContainer config={chartConfig} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {({ width, height: h }) => (
          <RechartsBars tk={tk} theme={theme} plotSlot="bar-chart-plot" plotClassName={plotClass} hint={str("arrowKeys", { title })} data={data} rows={rows} keys={keys} fields={fields} s={s} labels={labels} format={format} formatWords={formatWords} scale={scale} stacked={stacked} totalLabel={str("total")} horizontal={horizontal} marks={marks} width={width} height={h} />
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
