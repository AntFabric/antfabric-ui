import { Pressable, Text, View, type ViewStyle } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { defineVariants, goalRingsPhone, RING_SIZE_STEPS, SCALE_STEP, useControllable, useLocale, useStrings, type GoalRingsStep, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, fmt, goalsOf, overallOf, ringAt, ringBands, seriesColors, summarizeGoals, type FormatSpec, type Goal, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { createStyles } from "../../theme";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses } from "../../lib/utils";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { ChartFrame } from "../../data/frame";
import { useChartTokens } from "../../data/theme";
import { MetricValue } from "./metric-value";

export type { GoalRingsStep };

const goalRings = defineVariants(goalRingsPhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type GoalRingsSlot = keyof ReturnType<typeof goalRings>;

export interface GoalRingsProps extends RootProps {
  /** Rows, one per goal, in order (the first three are drawn): [{ goal: "Tickets resolved", done: 455, target: 600 }, …]. The same rows can feed a table. */
  data: Row[];
  /** The field of each row that names its goal. */
  name: string;
  /** The field of each row that is what is done. */
  value: string;
  /** The field of each row that is its target. A target of 0, or one that is not a number, is no goal: the ring is its empty track. */
  goal: string;
  /** The card's title. It names the plot too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes. What is done, the target and what is left print through it. */
  format?: FormatSpec;
  /** The done column's name in "View as table". */
  valueLabel?: string;
  /** The target column's name in "View as table". */
  goalLabel?: string;
  /** What the middle says above the overall share: "Completed". It says "This goal" while a goal is picked. */
  centerLabel?: string;
  /** The rings' size, a step of the 4px scale: "50" is 200 points, "47" is 188. Left out, `chart.ringSize`: 200 here, 188 on the web. */
  size?: GoalRingsStep;
  /** The goal that is picked, by its name: the middle shows its share and the other rings step back. Left out, the chart keeps its own, starting with none. */
  selected?: string | null;
  /** Called with the picked goal's name, or null when it is picked again. */
  onSelectedChange?: (selected: string | null) => void;
  /** No Card frame and a smaller title: a chart inside a message or a panel that is already a surface. */
  bare?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Grey bars in place of the rings, and no "View as table". */
  loading?: boolean;
  /** The data failed: the error state's title in place of the plot (`true` says the kit's words). */
  error?: boolean | string;
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["goal-rings"]>;
  /** The card title's heading level. The phone has one kind of header, so it is read for the web's sake and has no effect here. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`goal-rings-header`, `goal-rings-goal`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<GoalRingsSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A slice of nothing would not draw; this is nothing a person could see. */
const SLIVER = 0.0001;
/** The percent the middle and the list print: whole numbers. */
const WHOLE = { type: "percent", digits: 0 } as const;

/** The phone's rings when `size` is left out: `chart.ringSize`, 200, a step of the scale. */
const DEFAULT_SIZE: GoalRingsStep = "50";

/** What no class says: a ring's entrance is `Enter`, an Animated view that takes styles; the bands lie over one another and the hit area over them all. */
const useStyles = createStyles(() => ({
  ring: { alignSelf: "center", alignItems: "center", justifyContent: "center" },
  band: { position: "absolute" },
  hit: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  of: { fontVariant: ["tabular-nums"] },
}));

interface GoalItemProps {
  goal: Goal;
  color: string;
  format?: FormatSpec;
  /** Another goal is picked, so this one steps back. */
  dim: boolean;
  /** This goal is the one that is picked. */
  picked: boolean;
  onPress: () => void;
  classes: Record<GoalRingsSlot, string>;
  /** The goal row's classes: its own, and stepped back while another is picked. */
  goalClass: (dim: boolean) => string;
  testID?: string;
  strings?: Partial<KitStrings["goal-rings"]>;
}

/** One goal in the list: its colour and name, what is done of the target, and what is left. Tapping it picks its ring. */
function GoalItem({ goal, color, format, dim, picked, onPress, classes: c, goalClass, testID, strings }: GoalItemProps) {
  const locale = useLocale();
  const str = useStrings("goal-rings", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const s = useStyles();
  const left = !goal.known ? str("noGoal") : goal.met ? str("goalMet") : str("toGo", { value: fmt(format, goal.left, formatWords, locale) });
  return (
    <Pressable
      testID={partId(testID, "goal-rings", "goal")}
      {...slotProps("goal-rings-goal")}
      accessibilityRole="button"
      accessibilityLabel={goal.known ? str("goalSummary", { label: goal.label, done: fmt(format, goal.done, formatWords, locale), target: fmt(format, goal.target, formatWords, locale), left }) : str("goalUnknown", { label: goal.label, left })}
      accessibilityState={{ selected: picked }}
      onPress={() => onPress()}
      className={goalClass(dim)}
    >
      <View testID={partId(testID, "goal-rings", "goalHead")} {...slotProps("goal-rings-head")} className={c["goal-rings-head"]}>
        <View testID={partId(testID, "goal-rings", "swatch")} {...slotProps("goal-rings-swatch")} className={c["goal-rings-swatch"]} style={{ backgroundColor: color }} />
        <Text testID={partId(testID, "goal-rings", "label")} {...slotProps("goal-rings-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={c["goal-rings-label"]}>{goal.label}</Text>
      </View>
      {/* The number leads under its name: what is done, large, then the target and what is left, quieter. */}
      <View {...slotProps("goal-rings-figures")} className={c["goal-rings-figures"]}>
        {goal.known ? (
          <Text testID={partId(testID, "goal-rings", "of")} {...slotProps("goal-rings-of")} maxFontSizeMultiplier={fontScale.chrome} className={c["goal-rings-of"]} style={s.of}>
            <Text testID={partId(testID, "goal-rings", "done")} {...slotProps("goal-rings-done")} maxFontSizeMultiplier={fontScale.chrome} className={c["goal-rings-done"]}>{fmt(format, goal.done, formatWords, locale)}</Text> / {fmt(format, goal.target, formatWords, locale)}
          </Text>
        ) : null}
        <Text testID={partId(testID, "goal-rings", "left")} {...slotProps("goal-rings-left")} maxFontSizeMultiplier={fontScale.chrome} className={c["goal-rings-left"]}>{left}</Text>
      </View>
    </Pressable>
  );
}

export function GoalRings({ data, name, value, goal, title, subtitle = "", format = "integer", valueLabel, goalLabel, centerLabel, size, selected, onSelectedChange, bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel: _headingLevel, classNames, className, testID, style, ...rest }: GoalRingsProps) {
  const str = useStrings("goal-rings", strings);
  const chartStr = useStrings("chart");
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const s = useStyles();
  const tk = useChartTokens();
  const base = goalRings({ bare });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as GoalRingsSlot])])) as typeof base;
  const goals = goalsOf(data, name, value, goal);
  const palette = seriesColors(tk);
  const diameter = RING_SIZE_STEPS[size ?? DEFAULT_SIZE] * SCALE_STEP;
  const bands = ringBands(diameter, tk.chart.ringW, tk.chart.ringGap, goals.length);
  // The goal that is picked: a finger has no hover, so a tap on a ring or on its row picks it, and a tap on it again puts it back.
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  const at = picked == null ? -1 : goals.findIndex((g) => g.key === picked);
  const lit = at >= 0 ? (goals[at] ?? null) : null;
  const summary = summarizeGoals({ label: title, goals, format, formatWords, locale }, {
    noGoals: (v) => str("summaryNoGoals", v),
    goal: (v) => str("summaryGoal", v),
    noGoal: (v) => str("summaryNoGoal", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const dimmed = (k: number) => at >= 0 && at !== k;
  const pick = (k: number) => {
    const next = goals[k]?.key;
    if (next !== undefined) setPicked(picked === next ? null : next);
  };
  const goalClass = (dim: boolean) => cn(goalRings({ dim })["goal-rings-goal"], classNames?.["goal-rings-goal"]);
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      chart="goal-rings"
      classes={chromeClasses("goal-rings", c)}
      className={className}
      bare={bare}
      testID={testID}
      root={rootProps(rest)}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      table={!loading && !failed && data.length ? { data, x: name, y: [value, goal], format, labels: { [value]: valueLabel ?? str("valueLabel"), [goal]: goalLabel ?? str("goalLabel") } } : null}
      style={style}
    >
      <ChartFrame
        height={diameter}
        grow
        interactive
        label={loading ? str("loading", { title }) : summary}
        loading={loading}
        empty={goals.length === 0}
        error={failed ? (error === true ? chartStr("error") : error) : undefined}
        errorLine={chartStr("errorLine")}
        emptyTitle={empty ?? str("empty")}
        emptyLine={emptyLine ?? str("emptyLine")}
        loadingLabel={str("loadingChart")}
      >
        {() => (
          <View testID={partId(testID, "goal-rings", "rings")} {...slotProps("goal-rings-rings")} className={c["goal-rings-rings"]}>
            <Enter motion="pop" testID={partId(testID, "goal-rings", "ring")} {...slotProps("goal-rings-ring")} accessible accessibilityRole="image" accessibilityLabel={summary} style={[s.ring, { width: diameter, height: diameter }]}>
              {/* gifted-charts' pie starts at 12 o'clock and runs clockwise. One donut per ring, the biggest first, each in a view as wide as its outer edge and centred, so a smaller ring sits in the hole of the one before. */}
              {goals.map((g, k) => (
                <View key={g.key} pointerEvents="none" style={[s.band, { left: diameter / 2 - bands[k]!.outer, top: diameter / 2 - bands[k]!.outer, opacity: dimmed(k) ? DIMMED : 1 }]}>
                  <PieChart
                    donut
                    radius={bands[k]!.outer}
                    innerRadius={bands[k]!.inner}
                    innerCircleColor={tk.surface.card}
                    strokeWidth={0}
                    focusOnPress={false}
                    data={[
                      { value: Math.max(g.ratio, SLIVER), color: g.ratio > 0 ? palette[k % palette.length]! : tk.chart.track },
                      { value: Math.max(1 - g.ratio, SLIVER), color: tk.chart.track },
                    ]}
                  />
                </View>
              ))}
              {/* gifted-charts finds a pressed ring from the page's coordinates on the web, which are wrong wherever the chart is not at the page's corner; this finds it from where the touch landed. */}
              <View
                testID={partId(testID, "goal-rings", "hit")}
                style={s.hit}
                onStartShouldSetResponder={() => goals.length > 0}
                onResponderRelease={(e) => {
                  const hit = ringAt(e.nativeEvent.locationX, e.nativeEvent.locationY, diameter, bands);
                  if (hit >= 0) pick(hit);
                }}
              />
              <View testID={partId(testID, "goal-rings", "center")} {...slotProps("goal-rings-center")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" className={c["goal-rings-center"]}>
                <Text testID={partId(testID, "goal-rings", "centerLabel")} {...slotProps("goal-rings-center-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={c["goal-rings-center-label"]}>{lit ? str("thisGoal") : (centerLabel ?? str("centerLabel"))}</Text>
                <MetricValue value={lit ? lit.share : overallOf(goals)} format={WHOLE} size="md" />
              </View>
            </Enter>
            <View testID={partId(testID, "goal-rings", "list")} {...slotProps("goal-rings-list")} accessibilityRole="list" accessibilityLabel={str("goals")} className={c["goal-rings-list"]}>
              {goals.map((g, k) => (
                <GoalItem key={g.key} goal={g} color={palette[k % palette.length]!} format={format} dim={dimmed(k)} picked={at === k} onPress={() => pick(k)} classes={c} goalClass={goalClass} testID={testID} strings={strings} />
              ))}
            </View>
          </View>
        )}
      </ChartFrame>
    </ChartChrome>
  );
}
