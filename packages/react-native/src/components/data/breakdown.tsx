import { Pressable, Text, View, type ViewStyle } from "react-native";
import { useResolveClassNames } from "uniwind";
import { breakdownPhone, defineVariants, useControllable, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, fmt, labelWidth, segmentsOf, seriesColors, shareOf, summarizeSegments, totalOf, type FormatSpec, type Row, type Segment, type FormatWords } from "@antfabric/ui-core/chart";
import { createStyles } from "../../theme";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { cn, shadowStyle } from "../../lib/utils";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { chartFont, useChartTokens } from "../../data/theme";
import { ChartContainer } from "./chart";

const breakdown = defineVariants(breakdownPhone, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type BreakdownSlot = keyof ReturnType<typeof breakdown>;

export interface BreakdownProps extends RootProps<View> {
  /** Rows, one per part: `[{ channel: "Email", tickets: 312 }, …]`. The same rows can feed a table and a donut. */
  data: Row[];
  /** The field of each row that names its part. */
  name: string;
  /** The field of each row that is its value. A value under zero counts as 0: a share is never negative. */
  value: string;
  /** The card's title. It names the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes. The total, each part, the summary and the table print through it. */
  format?: FormatSpec;
  /** The value column's name in "View as table". */
  valueLabel?: string;
  /** The change in the total, as a number the delta format prints: `0.034` is `+3.4%`. Left out, the headline has no badge. */
  delta?: number;
  deltaFormat?: FormatSpec;
  /** Down is good: the badge's colours swap. */
  inverse?: boolean;
  /** What the change is against, after the badge: "tickets, vs September". */
  period?: string;
  /** The part that is picked, by its name: its segment of the bar and its row stay lit and the rest step back. Left out, the chart keeps its own, starting with none. */
  selected?: string | null;
  /** Called with the picked part's name, or null when it is picked again. */
  onSelectedChange?: (selected: string | null) => void;
  /** The height of the loading, empty and error states, a step of the 4px scale: "40" is 160pt. */
  height?: ChartHeight;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey bars in place of the bar and the list, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the bar and the list (`true` says the kit's words). */
  error?: boolean | string;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["breakdown"]>;
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`breakdown-header`, `breakdown-part`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<BreakdownSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A share in the list: a whole number. */
const WHOLE = { type: "percent", digits: 0 } as const;

/** What no class says on the phone, as 1.2 drew it: the type of every `Text` (the chart face's file, a number's tabular figures). */
const useStyles = createStyles((t) => ({
  label: { flex: 1, fontSize: t.font.size.caption, lineHeight: t.font.lineHeight.caption },
  value: { fontSize: t.font.size.title, lineHeight: t.font.lineHeight.title, fontVariant: ["tabular-nums"] },
  share: { textAlign: "right", fontSize: t.font.size.caption, lineHeight: t.font.lineHeight.caption, fontVariant: ["tabular-nums"] },
  swatch: { width: t.space.smMd, height: t.space.smMd, borderRadius: t.radius.circle },
}));

interface PartProps {
  id: (part: string) => string;
  part: Segment;
  value: string;
  share: string;
  shareW: number;
  color: string;
  /** The part the bar is lighting is this one. */
  active: boolean;
  onPress: () => void;
  partClass: string;
  strings?: Partial<KitStrings["breakdown"]>;
}

/** One row of the list: a colour, a name, a value and a share. Tapping it lights its part of the bar. */
function Part({ id, part, value, share, shareW, color, active, onPress, partClass, strings }: PartProps) {
  const str = useStrings("breakdown", strings);
  const s = useStyles();
  const tk = useChartTokens();
  // The phone has no hover: a row is lit while it is pressed, or while its part is the one picked.
  const press = usePress();
  const lit = press.pressed || active;
  return (
    <Pressable
      testID={id("part")}
      {...slotProps("breakdown-part")}
      accessibilityRole="button"
      accessibilityLabel={str("partLabel", { label: part.label, value, share })}
      accessibilityState={{ selected: active }}
      onPress={() => onPress()}
      {...press.handlers}
      className={cn(partClass, lit && "bg-accent")}
      style={press.focused ? shadowStyle(tk, "focus") : undefined}
    >
      <View testID={id("swatch")} {...slotProps("breakdown-swatch")} style={[s.swatch, { backgroundColor: color }]} />
      <Text testID={id("label")} {...slotProps("breakdown-label")} numberOfLines={1} style={[s.label, { color: tk.color.text.muted }, chartFont(tk)]}>{part.label}</Text>
      <Text testID={id("value")} {...slotProps("breakdown-value")} style={[s.value, { color: tk.color.text.strong }, chartFont(tk, "semibold")]}>{value}</Text>
      <Text testID={id("share")} {...slotProps("breakdown-share")} style={[s.share, { minWidth: shareW, color: tk.color.text.muted }, chartFont(tk)]}>{share}</Text>
    </Pressable>
  );
}

export function Breakdown({ data, name, value, title, subtitle = "", format = "integer", valueLabel, delta, deltaFormat, inverse = false, period = "", selected, onSelectedChange, height = "40", bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: BreakdownProps) {
  const str = useStrings("breakdown", strings);
  const locale = useLocale();
  const id = (part: string) => partId(testID, "breakdown", part);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const tk = useChartTokens();
  const base = breakdown({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as BreakdownSlot])])) as typeof base;
  const barStyle = useResolveClassNames(c["breakdown-bar"]);
  const segmentStyle = useResolveClassNames(c["breakdown-segment"]);
  // Up to eight parts keep a colour of the palette; any after that are one more, "Other", in a neutral grey.
  const parts = segmentsOf(data, name, value, str("other"));
  const palette = seriesColors(tk);
  const colors = parts.map((p, i) => (p.folded ? tk.chart.otherColor : palette[i % palette.length]!));
  const total = totalOf(parts);
  // A finger has no hover: a tap on a part of the bar or on its row picks it, and a tap on it again puts it back.
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  const at = picked == null ? -1 : parts.findIndex((p) => p.key === picked);
  const summary = summarizeSegments({ label: title, segments: parts, format, formatWords, locale }, {
    noData: (v) => str("noData", v),
    allZero: (v) => str("summaryAllZero", v),
    more: (v) => str("summaryMore", v),
    part: (v) => str("summaryPart", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const shareW = labelWidth(["100%"], tk.font.size.caption);
  // A part with nothing in it has no width to give the bar: it stays in the list.
  const drawn = parts.map((p, i) => ({ p, i })).filter(({ p }) => p.value > 0);
  const pick = (i: number) => {
    const next = parts[i]?.key;
    if (next !== undefined) setPicked(picked === next ? null : next);
  };
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      chart="breakdown"
      classes={chromeClasses("breakdown", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={!loading && !failed && data.length ? { value: total, format, delta, deltaFormat, inverse, period } : undefined}
      table={!loading && !failed && data.length ? { data, x: name, y: value, format, labels: { [value]: valueLabel ?? str("valueLabel") } } : null}
      style={style}
    >
      <ChartContainer height={height} grow interactive label={loading ? str("loading", { title }) : summary} loading={loading} empty={parts.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {() => (
          <View testID={id("plot")} {...slotProps("breakdown-plot")} className={c["breakdown-plot"]}>
            <Enter motion="grow-x" testID={id("bar")} {...slotProps("breakdown-bar")} accessible accessibilityRole="image" accessibilityLabel={summary} style={barStyle}>
              {drawn.length ? (
                drawn.map(({ p, i }, k) => (
                  <Pressable
                    key={p.key}
                    testID={id("segment")}
                    {...slotProps("breakdown-segment")}
                    accessible={false}
                    onPress={() => pick(i)}
                    // Its width, colour and ends are the data's, which no class can say.
                    style={[
                      segmentStyle,
                      {
                        flex: p.value,
                        backgroundColor: colors[i],
                        opacity: at < 0 || at === i ? 1 : DIMMED,
                        borderTopLeftRadius: k === 0 ? tk.radius.pill : 0,
                        borderBottomLeftRadius: k === 0 ? tk.radius.pill : 0,
                        borderTopRightRadius: k === drawn.length - 1 ? tk.radius.pill : 0,
                        borderBottomRightRadius: k === drawn.length - 1 ? tk.radius.pill : 0,
                      },
                    ]}
                  />
                ))
              ) : (
                // Every value is 0: the whole is nothing, so the bar is its empty track.
                <View testID={id("segment")} {...slotProps("breakdown-segment")} style={[segmentStyle, { flex: 1, backgroundColor: tk.chart.trackColor, borderRadius: tk.radius.pill }]} />
              )}
            </Enter>
            <View testID={id("list")} {...slotProps("breakdown-list")} accessibilityRole="list" accessibilityLabel={str("parts")} className={c["breakdown-list"]}>
              {parts.map((p, i) => (
                <Part key={p.key} id={id} part={p} value={fmt(format, p.value, formatWords, locale)} share={fmt(WHOLE, shareOf(p.value, total), formatWords, locale)} shareW={shareW} color={colors[i]!} active={at === i} onPress={() => pick(i)} partClass={c["breakdown-part"]} strings={strings} />
              ))}
            </View>
          </View>
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
