import type { ComponentProps } from "react";
import { defineVariants, lineChartSpec, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { lineScale, prepare, summarize, useSeries, type FormatSpec, type FormatWords, type Row, configColors, configLabels, type ChartConfig } from "@antfabric/ui-core/chart";
import { cn } from "../../lib/utils";
import { usePlatform } from "../../platform";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { RechartsLines } from "../../data/lines";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer, ChartLegendContent } from "./chart";

export type { ChartHeadline };

const lineChart = defineVariants(lineChartSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type LineChartSlot = keyof typeof lineChartSpec.slots;

export interface LineChartProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per point, in order. The same rows can feed a table, a stat and a bar chart. */
  data: Row[];
  /** The field of each row that is the category: a date or a word. */
  x: string;
  /** The field, or fields (one to five), that are the values. */
  y: string | string[];
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** A format name, its options, or a function: what core's `fmt` takes. The axis, the tooltip and the table print through it. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** A field's name for people, for the legend and the tooltip: `{ opened: "Opened" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`, a colour over the palette's. */
  config?: ChartConfig;
  /** A flat fill under the first series: its colour at one opacity, never a gradient. */
  area?: boolean;
  /** Each series gets its own dash and marker besides its colour, in the plot and in the legend, so two series are never told apart by hue alone. Left out, on for two or more series. */
  marks?: boolean;
  /** A reference line at this value: a goal, a limit. The scale takes it in. */
  target?: number;
  /** What the target line says, at its right end. */
  targetLabel?: string;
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
  strings?: Partial<KitStrings["line-chart"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`line-chart-header`, `line-chart-plot`, …), merged over each part's own. */
  classNames?: Partial<Record<LineChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The most series a line chart draws: what the phone's library takes (`data` to `data5`), and the web draws the same five, so both kits show the same chart. */
const MOST = 5;

export function LineChart({ data, x, y, title, subtitle = "", headline, format = "integer", xFormat, labels: labelsProp = {}, config, area = false, marks: marksProp, target, targetLabel = "", height = "60", bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, strings, headingLevel, classNames, className, ...props }: LineChartProps) {
  const str = useStrings("line-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const { scheme } = usePlatform();
  const labels = configLabels(labelsProp, config);
  const theme = rechartsTheme(tk, useReducedMotion());
  const base = lineChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as LineChartSlot])])) as typeof base;
  const every = [y].flat();
  const fields = every.slice(0, MOST);
  // Two or more series are told apart by more than hue unless the product says otherwise (WCAG 1.4.1); one series needs no key.
  const marks = marksProp ?? fields.length > 1;
  const s = useSeries(fields, configColors(fields, config, theme.series, scheme), { hidden, onHiddenChange });
  const { rows, keys, ordered } = prepare(data, x, formatWords, xFormat, locale);
  const scale = lineScale(data, s.visible, target);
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
  const { "line-chart-plot": plotClass } = c;
  return (
    <ChartChrome
      {...props}
      chart="line-chart"
      classes={chromeClasses("line-chart", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      legend={!loading && !failed && data.length > 0 ? <ChartLegendContent series={s} labels={labels} label={str("legend")} marks={marks} /> : null}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x, y: every, format, xFormat, labels } : null}
    >
      <ChartContainer config={chartConfig} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {({ width, height: h }) => (
          <RechartsLines tk={tk} theme={theme} plotSlot="line-chart-plot" plotClassName={plotClass} hint={str("arrowKeys", { title })} rows={rows} s={s} labels={labels} format={format} formatWords={formatWords} scale={scale} area={area} marks={marks} target={target} targetLabel={targetLabel} width={width} height={h} />
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
