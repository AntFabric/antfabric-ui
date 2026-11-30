import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { useResolveClassNames } from "uniwind";
import { SCALE_STEP, defineVariants, donutChartPhone, useControllable, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, DONUT_HOLE, fmt, labelWidth, segmentAt, segmentsOf, seriesColors, shareOf, summarizeSegments, totalOf, useSeries, withAlpha, type FormatSpec, type FormatWords, type Row, type ChartConfig } from "@antfabric/ui-core/chart";
import { createStyles } from "../../theme";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, shadowStyle } from "../../lib/utils";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { ChartContainer } from "./chart";
import { useTheme } from "../../theme";
import { chartFont, useChartTokens, type ChartTokens } from "../../data/theme";
import { MetricValue } from "./metric-value";

export type { ChartHeadline };

const donutChart = defineVariants(donutChartPhone, { merge: cn });

/** The ring's size, a step of the 4px scale: "50" is 200pt. */
export type DonutChartSize = "40" | "50" | "60";

/** The part names a `classNames` entry is keyed by. */
export type DonutChartSlot = keyof ReturnType<typeof donutChart>;
type SlotClasses = Partial<Record<DonutChartSlot, string>>;

export interface DonutChartProps extends RootProps {
  /** Rows, one per segment: `[{ channel: "Email", tickets: 312 }, …]`. The same rows can feed a table and a bar chart. */
  data: Row[];
  /** The field of each row that names its segment. */
  name: string;
  /** The field of each row that is its value. A value under zero counts as 0: a share is never negative. */
  value: string;
  /** The card's title. It names the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A number to lead with: a value, its change and what it is against. */
  headline?: ChartHeadline;
  /** A format name, its options, or a function: what core's `fmt` takes. The centre, the list, the summary and the table print through it. */
  format?: FormatSpec;
  /** The value column's name in "View as table". */
  valueLabel?: string;
  /** Each segment's name and colour by its name (shadcn's config): a label here wins over the row's, a colour over the palette's. */
  config?: ChartConfig;
  /** What the hole says above the total: "Total". It says the picked segment's name instead while one is. */
  centerLabel?: string;
  /** The ring's width and height, a step of the 4px scale: "50" is 200pt. */
  size?: DonutChartSize;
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
  /** The segments the list has turned off, by name. Left out, the chart keeps its own and starts with every segment on. */
  hidden?: string[];
  /** Called with every segment that is off after a list press. The last one showing cannot be turned off, so that press calls nothing. */
  onHiddenChange?: (hidden: string[]) => void;
  /** The segment that is picked: the centre shows it and the rest step back. Left out, the chart keeps its own, starting with none. */
  selected?: string | null;
  /** Called with the picked segment's name, or null when it is picked again. */
  onSelectedChange?: (selected: string | null) => void;
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["donut-chart"]>;
  /** Classes per part (`donut-chart-list`, `donut-chart-item`, …), merged over each part's own (through Uniwind). */
  classNames?: SlotClasses;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * What no class says on the phone, as 1.2 drew it: the ring's entrance box, the toggle placed over the swatch, and the type of every `Text` (the chart
 * face's file, a number's tabular figures). The swatch is a sheet made as it draws (its segment's colour), as 1.2's `partStyle` made it.
 */
const useStyles = createStyles((t) => ({
  ring: { alignSelf: "center", alignItems: "center", justifyContent: "center" },
  hit: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  row: { alignSelf: "stretch" },
  toggle: { position: "absolute", top: 0, bottom: 0 },
  label: { flex: 1 },
  share: { textAlign: "right" },
  caption: { fontSize: t.font.size.caption, lineHeight: t.font.lineHeight.caption },
  figure: { fontSize: t.font.size.title, lineHeight: t.font.lineHeight.title },
}));

interface ItemProps {
  label: string;
  value: string;
  share: string;
  color: string;
  /** The width the share column keeps, so the values above it line up. */
  shareW: number;
  on: boolean;
  /** The segment is the one the ring is showing: the picked one. */
  active: boolean;
  onPick: () => void;
  onToggle: () => void;
  itemClass: string;
  strings?: Partial<KitStrings["donut-chart"]>;
  testID?: string;
}

/** One row of the key: a swatch, the segment's name, its value and its share. Pressing the row picks the segment, the same as touching it on the ring; the swatch is its own control and turns the segment off or back on. */
function Item({ label, value, share, color, shareW, on, active, onPick, onToggle, itemClass, strings, testID }: ItemProps) {
  const str = useStrings("donut-chart", strings);
  const s = useStyles();
  const tk = useChartTokens();
  // The phone has no hover: a row is lit while it is pressed, or while its segment is the picked one.
  const press = usePress();
  const lit = press.pressed || active;
  const ink = (strong: string) => ({ color: on ? strong : tk.color.text.faint });
  const swatch = StyleSheet.create({ swatch: { width: tk.space.smMd, height: tk.space.smMd, borderRadius: tk.radius.circle, backgroundColor: color, opacity: on ? 1 : tk.opacity.muted } }).swatch;
  // The switch sits beside the row's button, not inside it: a control nested in an accessible Pressable is folded into it, so a screen reader
  // never reaches it. It is drawn over the swatch, the 44pt target wide and the row's height, the swatch's centre on its centre.
  // The row's leading inset is read from its classes (a product's `classNames` may change it), as 1.2 read it from the part's style.
  const inset = StyleSheet.flatten(useResolveClassNames(itemClass)) as ViewStyle;
  const lead = Number(inset.paddingLeft ?? inset.paddingStart ?? inset.paddingHorizontal ?? inset.padding ?? tk.space.sm);
  const left = (Number.isFinite(lead) ? lead : tk.space.sm) + (tk.space.smMd - tk.size.target.min) / 2;
  return (
    <View style={s.row}>
      <Pressable
        testID={partId(testID, "donut-chart", "item")}
        {...slotProps("donut-chart-item")}
        accessibilityRole="button"
        accessibilityLabel={str("segmentLabel", { label, value, share })}
        accessibilityState={{ selected: active, disabled: !on }}
        onPress={() => onPick()}
        {...press.handlers}
        className={cn(itemClass, lit && "bg-accent")}
        style={press.focused ? shadowStyle(tk, "focus") : undefined}
      >
        <View testID={partId(testID, "donut-chart", "swatch")} {...slotProps("donut-chart-swatch")} style={swatch} />
        <Text testID={partId(testID, "donut-chart", "label")} {...slotProps("donut-chart-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} style={[s.label, s.caption, ink(tk.color.text.muted), chartFont(tk), { textDecorationLine: on ? "none" : "line-through" }]}>
          {label}
        </Text>
        <Text testID={partId(testID, "donut-chart", "value")} {...slotProps("donut-chart-value")} maxFontSizeMultiplier={fontScale.chrome} style={[s.figure, ink(tk.color.text.strong), chartFont(tk, "semibold"), { fontVariant: ["tabular-nums"] }]}>
          {value}
        </Text>
        <Text testID={partId(testID, "donut-chart", "share")} {...slotProps("donut-chart-share")} maxFontSizeMultiplier={fontScale.chrome} style={[s.share, { minWidth: shareW }, s.caption, ink(tk.color.text.muted), chartFont(tk), { fontVariant: ["tabular-nums"] }]}>
          {share}
        </Text>
      </Pressable>
      <Pressable
        testID={partId(testID, "donut-chart", "toggle")}
        {...slotProps("donut-chart-toggle")}
        accessibilityRole="switch"
        accessibilityLabel={str("toggleSegment", { label })}
        accessibilityState={{ checked: on }}
        onPress={() => onToggle()}
        style={[s.toggle, { left, width: tk.size.target.min }]}
      />
    </View>
  );
}

export function DonutChart({ data, name, value, title, subtitle = "", headline, format = "integer", valueLabel, centerLabel, size = "50", config, bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, selected, onSelectedChange, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: DonutChartProps) {
  const str = useStrings("donut-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const s = useStyles();
  const tk: ChartTokens = useChartTokens();
  const base = donutChart({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as DonutChartSlot])])) as typeof base;
  const { "donut-chart-plot": plotClass, "donut-chart-list": listClass, "donut-chart-item": itemClass, "donut-chart-center": centerClass } = c;
  const diameter = Number(size) * SCALE_STEP;
  // Up to eight segments keep a colour of the palette; any after that are one more, "Other", in a neutral grey.
  const { scheme } = useTheme();
  const all = segmentsOf(data, name, value, str("other")).map((x) => ({ ...x, label: config?.[x.key]?.label ?? x.label }));
  const palette = seriesColors(tk);
  const colors = all.map((x, i) => config?.[x.key]?.color ?? config?.[x.key]?.theme?.[scheme] ?? (x.folded ? tk.chart.otherColor : palette[i % palette.length]!));
  const series = useSeries(all.map((x) => x.key), colors, { hidden, onHiddenChange });
  const shown = all.filter((x) => series.visible.includes(x.key));
  const total = totalOf(shown);
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  const focus = shown.find((x) => x.key === picked) ?? null;
  const summary = summarizeSegments({ label: title, segments: shown, format, formatWords, locale }, {
    noData: (v) => str("noData", v),
    allZero: (v) => str("summaryAllZero", v),
    more: (v) => str("summaryMore", v),
    part: (v) => str("summaryPart", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const outer = diameter / 2 - tk.chart.sliceInset;
  const inner = outer * DONUT_HOLE;
  const shareW = labelWidth(["100.0%"], tk.font.size.caption);
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      chart="donut-chart"
      classes={chromeClasses("donut-chart", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x: name, y: value, format, labels: { [value]: valueLabel ?? str("valueLabel") } } : null}
      style={style}
    >
      {/* The Chart's drawing, its least height the ring's: the key under the ring may be taller, and holds controls, so the plot is not one image. */}
      <ChartContainer config={Object.fromEntries(all.map((x) => [x.key, { label: x.label, color: series.colorOf(x.key) }]))} height={size} grow interactive label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart"), error: str("error"), errorLine: str("errorLine") }}>
        {() => (
          <View testID={partId(testID, "donut-chart", "plot")} {...slotProps("donut-chart-plot")} className={plotClass}>
            <Enter motion="pop" testID={partId(testID, "donut-chart", "ring")} {...slotProps("donut-chart-ring")} accessible accessibilityRole="image" accessibilityLabel={summary} style={[s.ring, { width: diameter, height: diameter }]}>
              {/* gifted-charts' pie starts at 12 o'clock and runs clockwise; the hole is a disc in the card's colour over a whole pie, and the segments are cut apart by a stroke in the same. */}
              <PieChart
                donut
                radius={outer}
                innerRadius={inner}
                innerCircleColor={tk.color.background.card}
                strokeColor={tk.color.background.card}
                strokeWidth={tk.chart.sliceGap}
                extraRadius={tk.chart.sliceInset}
                focusOnPress={false}
                // Every value is 0: the whole is nothing, so the ring is its track.
                data={total > 0 ? shown.map((x) => ({ value: x.value, color: focus === null || focus.key === x.key ? series.colorOf(x.key) : withAlpha(series.colorOf(x.key), DIMMED) })) : [{ value: 1, color: tk.chart.trackColor }]}
              />
              {/* gifted-charts finds a pressed segment from the page's coordinates on the web, which are wrong wherever the chart is not at the page's corner; this finds it from where the touch landed in the ring. */}
              <View
                testID="donut-chart.hit"
                style={s.hit}
                onStartShouldSetResponder={() => total > 0}
                onResponderRelease={(e) => {
                  const hit = segmentAt(e.nativeEvent.locationX, e.nativeEvent.locationY, diameter, inner, outer, shown.map((x) => x.value));
                  const next = shown[hit]?.key;
                  if (next !== undefined) setPicked(picked === next ? null : next);
                }}
              />
              <View testID={partId(testID, "donut-chart", "center")} {...slotProps("donut-chart-center")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" className={centerClass}>
                <Text testID={partId(testID, "donut-chart", "centerLabel")} {...slotProps("donut-chart-center-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} style={[{ maxWidth: "70%" }, s.caption, { color: tk.color.text.muted }, chartFont(tk)]}>
                  {focus ? focus.label : (centerLabel ?? str("centerLabel"))}
                </Text>
                <MetricValue value={focus ? focus.value : total} format={format} size="md" />
              </View>
            </Enter>
            <View testID={partId(testID, "donut-chart", "list")} {...slotProps("donut-chart-list")} accessibilityRole="list" accessibilityLabel={str("segments")} className={listClass}>
              {all.map((x) => {
                const on = series.visible.includes(x.key);
                return (
                  <Item
                    key={x.key}
                    label={x.label}
                    value={fmt(format, x.value, formatWords, locale)}
                    share={on ? fmt("percent", shareOf(x.value, total), formatWords, locale) : str("unavailable")}
                    color={series.colorOf(x.key)}
                    shareW={shareW}
                    on={on}
                    active={focus?.key === x.key}
                    onPick={() => setPicked(picked === x.key ? null : x.key)}
                    onToggle={() => series.toggle(x.key)}
                    itemClass={itemClass}
                    strings={strings}
                    testID={testID}
                  />
                );
              })}
            </View>
          </View>
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
