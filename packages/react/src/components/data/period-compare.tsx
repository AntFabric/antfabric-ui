import type { ComponentProps } from "react";
import { defineVariants, periodCompareSpec, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { compareTotals, lineScale, prepare, summarizeCompare, useSeries, configLabels, type ChartConfig, type FormatSpec, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { cn } from "../../lib/utils";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { RechartsLines } from "../../data/lines";
import { LoadingLines } from "../../data/loading";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer } from "./chart";
import { Delta } from "./delta";
import { MetricValue } from "./metric-value";

const periodCompare = defineVariants(periodCompareSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type PeriodCompareSlot = keyof typeof periodCompareSpec.slots;

export interface PeriodCompareProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per point of the period, in order: [{ day: "Mon", thisWeek: 64, lastWeek: 58 }, …]. The same rows can feed a table and a line chart. */
  data: Row[];
  /** The field of each row that is the category: a day, a date or a word. */
  x: string;
  /** The field that holds this period's values. */
  current: string;
  /** The field that holds the last period's values. */
  previous: string;
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes. The totals, the axis, the tooltip and the table print through it. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** A field's name for people, for the totals, the tooltip and the table: `{ thisWeek: "This week" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`. This period keeps the first series colour and the last the chart's grey, as the totals' keys say. */
  config?: ChartConfig;
  /** A line under each total, by field: `{ thisWeek: "Oct 19 to 25" }`. */
  notes?: Record<string, string>;
  /** What the change is against, after the badge: "vs last week". */
  period?: string;
  /** Down is good (spend, churn, response time): the badge's colours and its spoken "good" or "bad" swap. */
  inverse?: boolean;
  /** The plot's height, a step of the 4px scale: "50" is 200, "45" is 180. */
  height?: ChartHeight;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey lines and bars in place of the totals and the plot, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the plot (`true` says the kit's words). */
  error?: boolean | string;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["period-compare"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`period-compare-side`, `period-compare-figure`, …), merged over each part's own. */
  classNames?: Partial<Record<PeriodCompareSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

export function PeriodCompare({ data, x, current, previous, title, subtitle = "", format = "integer", xFormat, labels: labelsProp = {}, config, notes = {}, period, inverse = false, height = "50", bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel, classNames, className, ...props }: PeriodCompareProps) {
  const str = useStrings("period-compare", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const theme = rechartsTheme(tk, reduced);
  const labels = configLabels(labelsProp, config);
  const base = periodCompare({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as PeriodCompareSlot])])) as typeof base;
  // This period is the first series colour, solid; the last is the chart's grey, dashed and thinner. Both are always on, so there is no legend: the totals are the key.
  const s = useSeries([current, previous], [tk.chart.series1Color, tk.chart.previousColor]);
  const { rows, keys } = prepare(data, x, formatWords, xFormat, locale);
  const total = compareTotals(data, current, previous);
  const scale = lineScale(data, s.fields);
  const summary = summarizeCompare({ label: title, data, keys, fields: [current, previous], labels, format, formatWords, locale }, {
    noData: (v) => str("noData", v),
    noValues: (v) => str("summaryNoValues", v),
    extremes: (v) => str("summaryExtremes", v),
    same: () => str("summarySame"),
    up: (v) => str("summaryUp", v),
    down: (v) => str("summaryDown", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const totals = [
    { field: current, value: total.current, size: "md", dashed: false },
    { field: previous, value: total.previous, size: "sm", dashed: true },
  ] as const;
  const lines = [{ width: t.kpi.loadWidthSm, height: t.kpi.loadLineHeight }, { width: t.kpi.loadWidthMd, height: t.kpi.loadValueHeight }, { width: t.kpi.loadWidthSm, height: t.kpi.loadLineHeight }];
  const failed = error !== false && error !== "";
  const chartConfig = { [current]: { label: labels[current] ?? current, color: s.colorOf(current) }, [previous]: { label: labels[previous] ?? previous, color: s.colorOf(previous) } };
  return (
    <ChartChrome
      {...props}
      chart="period-compare"
      classes={chromeClasses("period-compare", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      table={!loading && !failed && data.length ? { data, x, y: [current, previous], format, xFormat, labels } : null}
    >
      <div data-slot="period-compare-compare" className={c["period-compare-compare"]}>
        {loading ? (
          <div data-slot="period-compare-side" className={c["period-compare-side"]}>
            <LoadingLines lines={lines} label={str("loadingTotals")} />
          </div>
        ) : data.length ? (
          <div data-slot="period-compare-side" className={c["period-compare-side"]}>
            {totals.map(({ field, value, size, dashed }) => (
              <figure key={field} data-slot="period-compare-figure" className={c["period-compare-figure"]}>
                <figcaption data-slot="period-compare-caption" className={c["period-compare-caption"]}>
                  <span aria-hidden data-slot="period-compare-key" className={c["period-compare-key"]} style={{ borderTopStyle: dashed ? "dashed" : "solid", borderTopColor: s.colorOf(field) }} />
                  {labels[field] ?? field}
                </figcaption>
                <MetricValue value={value} format={format} size={size} />
                {!dashed ? (
                  <div data-slot="period-compare-foot" className={c["period-compare-foot"]}>
                    <Delta value={total.change} inverse={inverse} variant="badge" size="sm" />
                    <span data-slot="period-compare-period" className={c["period-compare-period"]}>{period ?? str("period")}</span>
                  </div>
                ) : null}
                {notes[field] ? <small data-slot="period-compare-note" className={c["period-compare-note"]}>{notes[field]}</small> : null}
              </figure>
            ))}
          </div>
        ) : null}
        <ChartContainer
          data-slot="period-compare-chart"
          config={chartConfig}
          height={height}
          className={c["period-compare-chart"]}
          label={loading ? str("loading", { title }) : summary}
          loading={loading}
          empty={data.length === 0}
          error={error}
          emptyTitle={empty ?? str("empty")}
          emptyLine={emptyLine ?? str("emptyLine")}
          strings={{ loadingChart: str("loadingChart") }}
        >
          {({ width, height: h }) => (
            <RechartsLines tk={tk} theme={theme} plotSlot="period-compare-plot" plotClassName={c["period-compare-plot"]} hint={str("arrowKeys", { title })} rows={rows} s={s} labels={labels} format={format} formatWords={formatWords} scale={scale} area dashed={[previous]} width={width} height={h} />
          )}
        </ChartContainer>
      </div>
    </ChartChrome>
  );
}
