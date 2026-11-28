import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { barChartPhone, defineVariants, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { barScale, bySign, fmt, prepare, summarize, useSeries, type FormatSpec, type FormatWords, type Row, configColors, configLabels, type ChartConfig } from "@antfabric/ui-core/chart";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn } from "../../lib/utils";
import { useTheme } from "../../theme";
import { createStyles } from "../../theme";
import { GiftedBars } from "../../data/bars";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { chartFont, giftedTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer, ChartLegendContent } from "./chart";

export type { ChartHeadline };

const barChart = defineVariants(barChartPhone, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type BarChartSlot = keyof ReturnType<typeof barChart>;

export interface BarChartProps extends RootProps {
  /** Rows, one per category, in order. The same rows can feed a table, a stat and a line chart. */
  data: Row[];
  /** The field of each row that is the category: a word or a date. */
  x: string;
  /** The field, or fields, that are the values: more than one are grouped side by side, or stacked. */
  y: string | string[];
  /** The card's title. It names the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** A format name, its options, or a function: what core's `fmt` takes. The axis, the labels at the ends of bars, the tooltip and the table print through it. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** A field's name for people, for the legend and the tooltip: `{ revenue: "Revenue" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`, a colour over the palette's. */
  config?: ChartConfig;
  /** Stack the series on one bar, in order, instead of side by side. The tooltip adds a total. */
  stacked?: boolean;
  /** Bars run left to right, categories down the side. A single series is a ranked list of rows on the phone, not a rotated chart. */
  horizontal?: boolean;
  /** Each series past the first is filled with a texture (lines one way, the other, both, dots) over its colour, in the plot and in the legend, so two series are never told apart by hue alone. Left out, on for two or more series. */
  marks?: boolean;
  /** The plot's height, a step of the 4px scale: "60" is 240pt, "45" is 180. */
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
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`bar-chart-header`, `bar-chart-rank-fill`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<BarChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The share of the track a bar fills, never less than this, so a value near zero is still a bar you can see. */
const LEAST = 0.02;

/** The fill and the value are styles, as 1.2 drew them: the fill's width and colour are the value's (a sheet made as it draws, as 1.2's `partStyle` made it), and the value's tabular figures are a `fontVariant` Uniwind does not hand React Native Web once mounted. */
const useStyles = createStyles((t) => ({ fill: { height: "100%" }, value: { fontVariant: ["tabular-nums"], fontSize: t.font.size.bodySm } }));

export function BarChart({ data, x, y, title, subtitle = "", headline, format = "integer", xFormat, labels: labelsProp = {}, config, stacked = false, horizontal = false, marks: marksProp, height = "60", bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: BarChartProps) {
  const str = useStrings("bar-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const { scheme } = useTheme();
  const labels = configLabels(labelsProp, config);
  const s = useStyles();
  const theme = giftedTheme(tk, useReducedMotion());
  const base = barChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as BarChartSlot])])) as typeof base;
  const fields = [y].flat();
  const marks = marksProp ?? fields.length > 1;
  const series = useSeries(fields, configColors(fields, config, theme.series, scheme), { hidden, onHiddenChange });
  const { rows, keys, ordered } = prepare(data, x, formatWords, xFormat, locale);
  // A single series with a loss colours each bar by its sign, so a bar below zero reads as a loss.
  const signed = bySign(data, fields, stacked);
  const scale = barScale(data, series.visible, { stacked });
  const chartConfig = Object.fromEntries(fields.map((f) => [f, { label: labels[f] ?? f, color: series.colorOf(f) }]));
  const summary = summarize({ label: title, data, keys, fields: series.visible, labels, format, formatWords, locale, ordered }, {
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
  // Horizontal bars on the phone are a ranked list: rotated bar charts set their labels sideways on a 390pt screen.
  const ranked = horizontal && fields.length === 1;
  const field = fields[0]!;
  // The ranked bars share one scale with a zero line in it: a value under zero is drawn to the left of that line, in the loss colour, as the web's horizontal bars are.
  const amounts = rows.map((row) => +(row[field] as number) || 0);
  const least = Math.min(...amounts, 0);
  const most = Math.max(...amounts, 0);
  const range = most - least || 1;
  const zeroAt = -least / range;
  const failed = error !== false && error !== "";
  const { "bar-chart-rank": rankClass, "bar-chart-rank-row": rowClass, "bar-chart-rank-head": headClass, "bar-chart-rank-label": labelClass, "bar-chart-rank-track": trackClass } = c;
  return (
    <ChartChrome
      chart="bar-chart"
      classes={chromeClasses("bar-chart", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      legend={!loading && !failed && data.length > 0 ? <ChartLegendContent series={series} labels={labels} label={str("legend")} marks={marks && "texture"} /> : null}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x, y: fields, format, xFormat, labels } : null}
      style={style}
    >
      <ChartContainer config={chartConfig} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {({ width, height: h }) =>
          ranked ? (
            <View testID={partId(testID, "bar-chart", "rank")} {...slotProps("bar-chart-rank")} className={rankClass}>
              {rows.map((row, at) => {
                const amount = amounts[at]!;
                const colour = signed ? (amount < 0 ? tk.color.background.data.negative : tk.color.background.data.positive) : series.colorOf(field);
                // The fill is styles, not classes: its width and colour are the value's, which no class can say, and its pill is drawn with them, as 1.2 drew it.
                const fill: ViewStyle = { width: `${Math.max(LEAST, Math.abs(amount) / range) * 100}%`, backgroundColor: colour, ...(least < 0 ? { marginLeft: `${(amount < 0 ? zeroAt - Math.max(LEAST, -amount / range) : zeroAt) * 100}%` } : {}) };
                return (
                  <View key={row.__i} testID={partId(testID, "bar-chart", "rankRow")} {...slotProps("bar-chart-rank-row")} className={rowClass}>
                    <View testID={partId(testID, "bar-chart", "rankHead")} {...slotProps("bar-chart-rank-head")} className={headClass}>
                      <Text testID={partId(testID, "bar-chart", "rankLabel")} {...slotProps("bar-chart-rank-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={labelClass}>
                        {row.__x}
                      </Text>
                      <Text testID={partId(testID, "bar-chart", "rankValue")} {...slotProps("bar-chart-rank-value")} maxFontSizeMultiplier={fontScale.chrome} style={[s.value, chartFont(tk, "semibold"), { color: tk.color.text.strong }]}>
                        {fmt(format, row[field], formatWords, locale)}
                      </Text>
                    </View>
                    <View testID={partId(testID, "bar-chart", "rankTrack")} {...slotProps("bar-chart-rank-track")} className={trackClass} style={{ backgroundColor: tk.chart.trackColor }}>
                      <View testID={partId(testID, "bar-chart", "rankFill")} {...slotProps("bar-chart-rank-fill")} style={[s.fill, StyleSheet.create({ fill: { borderRadius: tk.radius.pill, ...fill } }).fill]} />
                      {least < 0 ? <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: `${zeroAt * 100}%`, width: tk.border.width.hairline, backgroundColor: tk.chart.axisColor }} /> : null}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <GiftedBars tk={tk} theme={theme} rows={rows} s={series} fields={series.visible} labels={labels} format={format} formatWords={formatWords} stacked={stacked} totalLabel={str("total")} signed={signed} marks={marks} width={width} height={h} scale={scale} />
          )
        }
      </ChartContainer>
    </ChartChrome>
  );
}
