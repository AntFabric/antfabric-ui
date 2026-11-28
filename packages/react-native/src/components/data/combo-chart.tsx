import type { ViewStyle } from "react-native";
import { comboChartPhone, defineVariants, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { barScale, prepare, summarize, useSeries, type FormatSpec, type Row, type FormatWords, configColors, configLabels, type ChartConfig } from "@antfabric/ui-core/chart";
import { rootProps, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { useTheme } from "../../theme";
import { GiftedBars } from "../../data/bars";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { giftedTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { ChartContainer, ChartLegendContent } from "./chart";

export type { ChartHeadline };

const comboChart = defineVariants(comboChartPhone, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type ComboChartSlot = keyof ReturnType<typeof comboChart>;

export interface ComboChartProps extends RootProps {
  /** Rows, one per category, in order. */
  data: Row[];
  /** The field of each row that is the category: a date or a word. */
  x: string;
  /** The field drawn as bars: what happened. */
  bars: string;
  /** The field drawn as a dashed line over the bars: a forecast, a plan. */
  line: string;
  /** The card's title. It names the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** A format name, its options, or a function: what core's `fmt` takes. */
  format?: FormatSpec;
  /** The category's format, for a date: `"month"`, `"day"`. */
  xFormat?: FormatSpec;
  /** A field's name for people, for the legend and the tooltip: `{ mrr: "MRR", forecast: "Forecast" }`. */
  labels?: Record<string, string>;
  /** Each series key's name, icon and colour (shadcn's config): a label here wins over `labels`, a colour over the palette's. */
  config?: ChartConfig;
  /** A reference line at this value: a goal. The scale takes it in. */
  target?: number;
  /** What the target line says, at its left end. */
  targetLabel?: string;
  /** The plot's height, a step of the 4px scale: "65" is 260pt, "45" is 180. */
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
  strings?: Partial<KitStrings["combo-chart"]>;
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`combo-chart-header`, `combo-chart-title`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ComboChartSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

export function ComboChart({ data, x, bars, line, title, subtitle = "", headline, format = "integer", xFormat, labels: labelsProp = {}, config, target, targetLabel = "", height = "65", bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: ComboChartProps) {
  const str = useStrings("combo-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const { scheme } = useTheme();
  const labels = configLabels(labelsProp, config);
  const theme = giftedTheme(tk, useReducedMotion());
  const base = comboChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as ComboChartSlot])])) as typeof base;
  const fields = [bars, line];
  const s = useSeries(fields, configColors(fields, config, theme.series, scheme), { hidden, onHiddenChange });
  const { rows, keys, ordered } = prepare(data, x, formatWords, xFormat, locale);
  // Both series are in the scale whether or not the legend has them on, so the axis does not jump when one is turned off.
  const scale = barScale(data, s.fields, { target });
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
  const barsOn = s.visible.includes(bars);
  const lineOn = s.visible.includes(line);
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      chart="combo-chart"
      classes={chromeClasses("combo-chart", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      legend={!loading && !failed && data.length > 0 ? <ChartLegendContent series={s} labels={labels} label={str("legend")} /> : null}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x, y: fields, format, xFormat, labels } : null}
      style={style}
    >
      <ChartContainer config={chartConfig} height={height} label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {({ width, height: h }) => (
          <GiftedBars
            tk={tk}
            theme={theme}
            rows={rows}
            s={s}
            fields={[bars]}
            tipFields={s.visible}
            barsOff={!barsOn}
            labels={labels}
            format={format}
            formatWords={formatWords}
            width={width}
            height={h}
            scale={scale}
            line={{ field: lineOn ? line : null, color: s.colorOf(line) }}
            target={target}
            targetLabel={targetLabel}
          />
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
