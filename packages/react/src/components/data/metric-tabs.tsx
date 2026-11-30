import type { ComponentProps } from "react";
import { defineVariants, metricTabsSpec, metricTabsState, useControllable, useDirection, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { METRIC_KEY, barScale, fmt, metricTotal, prepare, seriesColors, summarize, useSeries, type FormatSpec, type Metric, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { Tabs as TabsPrimitive } from "../../primitives/tabs";
import { cn } from "../../lib/utils";
import { RechartsBars } from "../../data/bars";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { LoadingLines } from "../../data/loading";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer } from "./chart";
import { MetricValue } from "./metric-value";

export type { Metric };

const metricTabs = defineVariants(metricTabsSpec, { merge: cn });
const state = defineVariants(metricTabsState, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type MetricTabsSlot = keyof typeof metricTabsSpec.slots;

export interface MetricTabsProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per point, in order: [{ date: 1791763200000, resolved: 58, escalated: 6 }, …]. The same rows can feed a table and a bar chart. */
  data: Row[];
  /** The field of each row that is the category: a date or a word. */
  x: string;
  /** The metrics, one tab each (the first eight): { field, label, format?, total? }. A tab shows the sum of its field unless it names its own `total`. */
  metrics: Metric[];
  /** The card's title. It names the tab list and the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes, for a metric that names none. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** The field of the metric that is chosen. Left out, the chart keeps its own, starting with the first metric. Controlled when the app passes it with `onValueChange`. */
  value?: string;
  /** A tab was pressed, or an arrow key moved to one (the arrows follow the reading direction). Called with its field. */
  onValueChange?: (value: string) => void;
  /** The plot's height, a step of the 4px scale: "55" is 220, "50" is 200. */
  height?: ChartHeight;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey lines and bars in place of the tabs and the plot, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the plot (`true` says the kit's words). */
  error?: boolean | string;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["metric-tabs"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`metric-tabs-list`, `metric-tabs-trigger`, …), merged over each part's own. */
  classNames?: Partial<Record<MetricTabsSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The palette has eight colours, so a ninth tab would wrap onto the first: the first eight are tabs. */
const MOST = 8;

export function MetricTabs({ data, x, metrics, title, subtitle = "", format = "integer", xFormat, value, onValueChange, height = "55", bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel, classNames, className, ...props }: MetricTabsProps) {
  const str = useStrings("metric-tabs", strings);
  const locale = useLocale();
  const dir = useDirection();
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const theme = rechartsTheme(tk, reduced);
  const base = metricTabs({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as MetricTabsSlot])])) as typeof base;
  const [picked, setPicked] = useControllable(value, onValueChange);
  const tabs = metrics.slice(0, MOST);
  const palette = seriesColors(tk);
  const at = Math.max(0, tabs.findIndex((m) => m.field === picked));
  const chosen = tabs[at];
  // The chosen metric is always drawn under one data key, so switching tabs moves the same bars to their new heights (and the fill eases to the metric's colour) and does not draw a new series from zero.
  const s = useSeries([METRIC_KEY], [palette[at % palette.length]!]);
  const { rows: base$, keys, ordered } = prepare(data, x, formatWords, xFormat, locale);
  const rows = chosen ? base$.map((row) => ({ ...row, [METRIC_KEY]: row[chosen.field] })) : base$;
  const shown = chosen?.format ?? format;
  const labels = { [METRIC_KEY]: chosen?.label ?? "" };
  const scale = barScale(rows, [METRIC_KEY]);
  const summary = chosen ? summarize({ label: `${title}, ${chosen.label}`, data, keys, fields: [chosen.field], labels: { [chosen.field]: chosen.label }, format: shown, formatWords, ordered, locale }, {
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
  }) : str("noData", { title });
  const nothing = data.length === 0 || tabs.length === 0;
  const failed = error !== false && error !== "";
  const lines = [{ width: t.kpi.loadWidthMd, height: t.kpi.loadValueHeight }];
  const plot = (
    <ChartContainer config={{ [METRIC_KEY]: { label: chosen?.label ?? "", color: s.colorOf(s.visible[0]!) } }} height={height} style={{ color: s.colorOf(s.visible[0]!), transition: `color ${tk.motion.duration.slow} ${tk.motion.easing.out}` }} label={loading ? str("loading", { title }) : summary} loading={loading} empty={nothing} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
      {({ width, height: h }) => (
        <RechartsBars tk={tk} theme={theme} plotSlot="metric-tabs-plot" plotClassName={c["metric-tabs-plot"]} hint={str("arrowKeys", { title })} data={rows} rows={rows} keys={keys} fields={[METRIC_KEY]} s={s} labels={labels} format={shown} formatWords={formatWords} scale={scale} easeColor width={width} height={h} />
      )}
    </ChartContainer>
  );
  return (
    <ChartChrome
      {...props}
      chart="metric-tabs"
      classes={chromeClasses("metric-tabs", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      table={!loading && !failed && !nothing ? { data, x, y: tabs.map((m) => m.field), format, xFormat, formats: Object.fromEntries(tabs.map((m) => [m.field, m.format])), labels: Object.fromEntries(tabs.map((m) => [m.field, m.label])) } : null}
    >
      {loading ? (
        <>
          <LoadingLines lines={lines} label={str("loadingMetrics")} />
          {/* While loading there is no tab to point at, so the title names the panel. */}
          <div role="tabpanel" aria-label={title} data-slot="metric-tabs-panel" className={c["metric-tabs-panel"]}>
            {plot}
          </div>
        </>
      ) : nothing || !chosen ? (
        <div role="tabpanel" aria-label={title} data-slot="metric-tabs-panel" className={c["metric-tabs-panel"]}>
          {plot}
        </div>
      ) : (
        // The arrows move by the reading direction and the tab chosen is the one focused (automatic activation); Home and End go to the ends. The strip runs to the card's edges: the card's inset is pulled back out.
        <TabsPrimitive.Root data-slot="metric-tabs-tabs" value={chosen.field} onValueChange={(next) => setPicked(next)} dir={dir} activationMode="automatic" className={c["metric-tabs-tabs"]}>
          <TabsPrimitive.List data-slot="metric-tabs-list" aria-label={title} className={c["metric-tabs-list"]}>
            {tabs.map((m, i) => {
              const total = metricTotal(data, m);
              const shape = state({ first: i === 0, on: m.field === chosen.field });
              const trigger = cn(base["metric-tabs-trigger"], shape["metric-tabs-trigger"], classNames?.["metric-tabs-trigger"]);
              const rule = cn(base["metric-tabs-rule"], shape["metric-tabs-rule"], classNames?.["metric-tabs-rule"]);
              return (
                <TabsPrimitive.Trigger
                  key={m.field}
                  value={m.field}
                  data-slot="metric-tabs-trigger"
                  data-field={m.field}
                  aria-label={str("tabLabel", { label: m.label, total: fmt(m.format ?? format, total, formatWords, locale) })}
                  className={trigger}
                >
                  <span data-slot="metric-tabs-label" className={c["metric-tabs-label"]}>
                    <span aria-hidden data-slot="metric-tabs-swatch" className={c["metric-tabs-swatch"]} style={{ background: palette[i % palette.length]! }} />
                    {m.label}
                  </span>
                  <MetricValue value={total} format={m.format ?? format} size="sm" />
                  <span aria-hidden data-slot="metric-tabs-rule" className={rule} style={{ background: palette[i % palette.length]! }} />
                </TabsPrimitive.Trigger>
              );
            })}
          </TabsPrimitive.List>
          <TabsPrimitive.Content value={chosen.field} data-slot="metric-tabs-panel" className={c["metric-tabs-panel"]}>
            {plot}
          </TabsPrimitive.Content>
        </TabsPrimitive.Root>
      )}
    </ChartChrome>
  );
}
