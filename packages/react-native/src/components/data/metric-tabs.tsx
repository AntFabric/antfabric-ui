import { ScrollView, Text, View, type ViewStyle } from "react-native";
import { defineVariants, metricTabsPhone, useControllable, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { METRIC_KEY, barScale, fmt, metricTotal, prepare, seriesColors, summarize, useSeries, type FormatSpec, type Metric, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { createStyles } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";
import * as TabsPrimitive from "../../primitives/tabs";
import { GiftedBars } from "../../data/bars";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { LoadingLines } from "../../data/loading";
import { giftedTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer } from "./chart";
import { MetricValue } from "./metric-value";

export type { Metric };

const metricTabs = defineVariants(metricTabsPhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type MetricTabsSlot = keyof ReturnType<typeof metricTabs>;

export interface MetricTabsProps extends RootProps<View> {
  /** Rows, one per point, in order: [{ date: 1791763200000, resolved: 58, escalated: 6 }, …]. The same rows can feed a table and a bar chart. */
  data: Row[];
  /** The field of each row that is the category: a date or a word. */
  x: string;
  /** The metrics, one tab each (the first eight): { field, label, format?, total? }. A tab shows the sum of its field unless it names its own `total`. */
  metrics: Metric[];
  /** The card's title. It names the tab list and the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes, for a metric that names none. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** The field of the metric that is chosen. Left out, the chart keeps its own, starting with the first metric. Controlled when the app passes it with `onValueChange`. */
  value?: string;
  /** A tab was tapped. Called with its field. */
  onValueChange?: (value: string) => void;
  /** The plot's height, a step of the 4px scale: "55" is 220 points, "50" is 200. */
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
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`metric-tabs-list`, `metric-tabs-trigger`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MetricTabsSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The palette has eight colours, so a ninth tab would wrap onto the first: the first eight are tabs. */
const MOST = 8;

/** Up to this many tabs share the strip's width; more scroll sideways, each at least as wide as the web's. */
const SHARE = 3;

/** What no class says: a scrolling strip's content grows to the strip. */
const useStyles = createStyles(() => ({
  scroller: { flexGrow: 1 },
}));

export function MetricTabs({ data, x, metrics, title, subtitle = "", format = "integer", xFormat, value, onValueChange, height = "55", bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: MetricTabsProps) {
  const str = useStrings("metric-tabs", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const s = useStyles();
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const theme = giftedTheme(tk, reduced);
  const [picked, setPicked] = useControllable(value, onValueChange);
  const tabs = metrics.slice(0, MOST);
  const palette = seriesColors(tk);
  const at = Math.max(0, tabs.findIndex((m) => m.field === picked));
  const chosen = tabs[at];
  const base = metricTabs({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as MetricTabsSlot])])) as typeof base;
  // The chosen metric is always drawn under one data key, so switching tabs moves the same bars to their new heights and does not draw a new series from zero.
  const series = useSeries([METRIC_KEY], [palette[at % palette.length]!]);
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
  const scrolls = tabs.length > SHARE;
  const failed = error !== false && error !== "";
  const lines = [{ width: `${tk.kpi.loadWidthMd}px`, height: `${tk.kpi.loadValueHeight}px` }];
  const plot = (
    <ChartContainer config={{ [METRIC_KEY]: { label: chosen?.label ?? "", color: series.colorOf(series.visible[0]!) } }} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={nothing} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
      {({ width, height: h }) => <GiftedBars tk={tk} theme={theme} rows={rows} s={series} fields={[METRIC_KEY]} labels={labels} format={shown} formatWords={formatWords} width={width} height={h} scale={scale} />}
    </ChartContainer>
  );
  const items = tabs.map((m, i) => {
    const on = chosen !== undefined && m.field === chosen.field;
    const shape = metricTabs({ bare, first: i === 0, on, scrolled: scrolls });
    const label = splitType(cn(c["metric-tabs-label"], classNames?.["metric-tabs-label"]));
    const total = metricTotal(data, m);
    return (
      <TabsPrimitive.Trigger
        key={m.field}
        value={m.field}
        testID={partId(testID, "metric-tabs", "tab")}
        {...slotProps("metric-tabs-trigger")}
        accessibilityLabel={str("tabLabel", { label: m.label, total: fmt(m.format ?? format, total, formatWords, locale) })}
        className={cn(shape["metric-tabs-trigger"], classNames?.["metric-tabs-trigger"])}
      >
        <View testID={partId(testID, "metric-tabs", "tabLabel")} {...slotProps("metric-tabs-label")} className={label.view}>
          <View testID={partId(testID, "metric-tabs", "swatch")} {...slotProps("metric-tabs-swatch")} className={c["metric-tabs-swatch"]} style={{ backgroundColor: palette[i % palette.length]! }} />
          <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={label.text}>{m.label}</Text>
        </View>
        <MetricValue value={total} format={m.format ?? format} size="sm" />
        <View testID={partId(testID, "metric-tabs", "rule")} {...slotProps("metric-tabs-rule")} pointerEvents="none" className={cn(shape["metric-tabs-rule"], classNames?.["metric-tabs-rule"])} style={{ backgroundColor: palette[i % palette.length]! }} />
      </TabsPrimitive.Trigger>
    );
  });
  return (
    <ChartChrome
      chart="metric-tabs"
      classes={chromeClasses("metric-tabs", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      table={!loading && !failed && !nothing ? { data, x, y: tabs.map((m) => m.field), format, xFormat, formats: Object.fromEntries(tabs.map((m) => [m.field, m.format])), labels: Object.fromEntries(tabs.map((m) => [m.field, m.label])) } : null}
      style={style}
    >
      {loading ? (
        <>
          <LoadingLines lines={lines} label={str("loadingMetrics")} />
          {plot}
        </>
      ) : nothing || !chosen ? (
        plot
      ) : (
        <TabsPrimitive.Root value={chosen.field} onValueChange={setPicked} {...slotProps("metric-tabs-tabs")} className={c["metric-tabs-tabs"]}>
          {/* The strip runs to the card's edges: the card's inset is pulled back out. */}
          <TabsPrimitive.List testID={partId(testID, "metric-tabs", "tabs")} {...slotProps("metric-tabs-list")} accessibilityLabel={title} className={c["metric-tabs-list"]}>
            {scrolls ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.scroller}>{items}</ScrollView> : items}
          </TabsPrimitive.List>
          {plot}
        </TabsPrimitive.Root>
      )}
    </ChartChrome>
  );
}
