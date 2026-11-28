import { useState, type ComponentProps } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { defineVariants, goalRingsSpec, goalRingsState, RING_SIZE_STEPS, SCALE_STEP, useControllable, useLocale, useStrings, type GoalRingsStep, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, fmt, goalsOf, overallOf, ringBands, seriesColors, summarizeGoals, type FormatSpec, type Goal, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { cn } from "../../lib/utils";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { ChartFrame } from "../../data/frame";
import { rechartsDraw, useChartTokens, useReducedMotion } from "../../data/theme";
import { MetricValue } from "./metric-value";

export type { GoalRingsStep };

const goalRings = defineVariants(goalRingsSpec, { merge: cn });
const state = defineVariants(goalRingsState, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type GoalRingsSlot = keyof typeof goalRingsSpec.slots;

export interface GoalRingsProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per goal, in order (the first three are drawn): [{ goal: "Tickets resolved", done: 455, target: 600 }, …]. The same rows can feed a table. */
  data: Row[];
  /** The field of each row that names its goal. */
  name: string;
  /** The field of each row that is what is done. */
  value: string;
  /** The field of each row that is its target. A target of 0, or one that is not a number, is no goal: the ring is its empty track. */
  goal: string;
  /** The card's title. It names the figure too. */
  title: string;
  /** One line under the title: what it covers. */
  subtitle?: string;
  /** A format name, its options, or a function: what core's `fmt` takes. What is done, the target and what is left print through it. */
  format?: FormatSpec;
  /** The done column's name in "View as table". */
  valueLabel?: string;
  /** The target column's name in "View as table". */
  goalLabel?: string;
  /** What the middle says above the overall share: "Completed". It says "This goal" while a goal is lit. */
  centerLabel?: string;
  /** The rings' size, a step of the 4px scale: "47" is `size-47`, 188; "50" is 200. Left out, `chart.ringSize`: 188 here, 200 on the phone. */
  size?: GoalRingsStep;
  /** The goal that is picked, by its name: the middle shows its share and the other rings step back. Pointing at a goal or tabbing to it lights it too, for as long as the pointer or the keyboard is there. Left out, the chart keeps its own, starting with none. */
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
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`goal-rings-header`, `goal-rings-goal`, …), merged over each part's own. */
  classNames?: Partial<Record<GoalRingsSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The percent the middle and the list print: whole numbers. */
const WHOLE = { type: "percent", digits: 0 } as const;

/** The web's rings when `size` is left out: `chart.ringSize`, 188, a step of the scale. */
const DEFAULT_SIZE: GoalRingsStep = "47";

interface GoalItemProps {
  goal: Goal;
  color: string;
  format?: FormatSpec;
  /** Another goal is lit, so this one steps back. */
  dim: boolean;
  /** This goal is the one that is picked. */
  picked: boolean;
  onPick: () => void;
  onHot: (hot: boolean) => void;
  classes: Record<GoalRingsSlot, string>;
  /** The goal row's classes: its own, and stepped back while another is lit. */
  goalClass: (dim: boolean) => string;
  strings?: Partial<KitStrings["goal-rings"]>;
}

/** One goal in the list: its colour and name, what is done of the target, and what is left. Pointing at it or tabbing to it lights its ring, and pressing it picks it. */
function GoalItem({ goal, color, format, dim, picked, onPick, onHot, classes: c, goalClass, strings }: GoalItemProps) {
  const locale = useLocale();
  const str = useStrings("goal-rings", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const left = !goal.known ? str("noGoal") : goal.met ? str("goalMet") : str("toGo", { value: fmt(format, goal.left, formatWords, locale) });
  return (
    <li data-slot="goal-rings-entry" className={c["goal-rings-entry"]}>
      <button
        type="button"
        data-af-press
        data-slot="goal-rings-goal"
        aria-pressed={picked}
        aria-label={goal.known ? str("goalSummary", { label: goal.label, done: fmt(format, goal.done, formatWords, locale), target: fmt(format, goal.target, formatWords, locale), left }) : str("goalUnknown", { label: goal.label, left })}
        onClick={() => onPick()}
        onPointerEnter={() => onHot(true)}
        onPointerLeave={() => onHot(false)}
        onFocus={() => onHot(true)}
        onBlur={() => onHot(false)}
        className={goalClass(dim)}
      >
        <span data-slot="goal-rings-head" className={c["goal-rings-head"]}>
          <span aria-hidden data-slot="goal-rings-swatch" className={c["goal-rings-swatch"]} style={{ background: color }} />
          <span data-slot="goal-rings-label" className={c["goal-rings-label"]}>{goal.label}</span>
        </span>
        {/* The number leads under its name: what is done, large, then the target and what is left, quieter. */}
        <span data-slot="goal-rings-figures" className={c["goal-rings-figures"]}>
          {goal.known ? (
            <span data-slot="goal-rings-of" className={c["goal-rings-of"]}>
              <b data-slot="goal-rings-done" className={c["goal-rings-done"]}>{fmt(format, goal.done, formatWords, locale)}</b> / {fmt(format, goal.target, formatWords, locale)}
            </span>
          ) : null}
          <span data-slot="goal-rings-left" className={c["goal-rings-left"]}>{left}</span>
        </span>
      </button>
    </li>
  );
}

export function GoalRings({ data, name, value, goal, title, subtitle = "", format = "integer", valueLabel, goalLabel, centerLabel, size, selected, onSelectedChange, bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel, classNames, className, ...props }: GoalRingsProps) {
  const str = useStrings("goal-rings", strings);
  const chartStr = useStrings("chart");
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const base = goalRings({ bare, size: size ?? DEFAULT_SIZE });
  const merged = (extra?: Record<string, string>) => Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, extra?.[slot], classNames?.[slot as GoalRingsSlot])])) as typeof base;
  const goals = goalsOf(data, name, value, goal);
  const palette = seriesColors(tk);
  const diameter = RING_SIZE_STEPS[size ?? DEFAULT_SIZE] * SCALE_STEP;
  const bands = ringBands(diameter, tk.chart.ringW, tk.chart.ringGap, goals.length);
  // The goal that is lit: the one under the pointer or the keyboard, else the one that was picked. The others step back, and the middle shows its own share.
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  const [hot, setHot] = useState<number | null>(null);
  const pickedAt = picked == null ? -1 : goals.findIndex((g) => g.key === picked);
  const at = hot ?? (pickedAt >= 0 ? pickedAt : null);
  const lit = at !== null ? (goals[at] ?? null) : null;
  const pick = (k: number) => {
    const next = goals[k]?.key;
    if (next !== undefined) setPicked(picked === next ? null : next);
  };
  const summary = summarizeGoals({ label: title, goals, format, formatWords, locale }, {
    noGoals: (v) => str("summaryNoGoals", v),
    goal: (v) => str("summaryGoal", v),
    noGoal: (v) => str("summaryNoGoal", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  const dimmed = (k: number) => at !== null && at !== k;
  const goalClass = (dim: boolean) => cn(base["goal-rings-goal"], state({ dim })["goal-rings-goal"], classNames?.["goal-rings-goal"]);
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      {...props}
      chart="goal-rings"
      classes={chromeClasses("goal-rings", merged())}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      table={!loading && !failed && data.length ? { data, x: name, y: [value, goal], format, labels: { [value]: valueLabel ?? str("valueLabel"), [goal]: goalLabel ?? str("goalLabel") } } : null}
    >
      <ChartFrame
        height={diameter}
        grow
        label={loading ? str("loading", { title }) : summary}
        loading={loading}
        empty={goals.length === 0}
        error={failed ? (error === true ? chartStr("error") : error) : undefined}
        errorLine={chartStr("errorLine")}
        emptyTitle={empty ?? str("empty")}
        emptyLine={emptyLine ?? str("emptyLine")}
        loadingLabel={str("loadingChart")}
      >
        {(width) => {
          // The list drops under the rings when the card is too narrow for both.
          const stacked = width < diameter + tk.space["2xl"] + tk.chart.listMinW;
          const shape = state({ stacked });
          const c = merged(shape);
          return (
            <div data-slot="goal-rings-plot" data-af-plot className={c["goal-rings-plot"]}>
              <div data-slot="goal-rings-rings" className={c["goal-rings-rings"]}>
                <div data-slot="goal-rings-ring" className={c["goal-rings-ring"]}>
                  <PieChart accessibilityLayer={false} width={diameter} height={diameter} style={{ display: "block" }}>
                    {/* A whole ring under each value's, so the round ends of the value sit on it. */}
                    {goals.map((g, k) => (
                      <Pie key={`track-${g.key}`} data={[{ v: 1 }]} dataKey="v" cx="50%" cy="50%" innerRadius={bands[k]!.inner} outerRadius={bands[k]!.outer} stroke="none" isAnimationActive={false} tooltipType="none" rootTabIndex={-1}>
                        <Cell fill={tk.chart.track} />
                      </Pie>
                    ))}
                    {goals.map((g, k) => (
                      <Pie
                        key={g.key}
                        data={[{ v: g.ratio }, { v: 1 - g.ratio }]}
                        dataKey="v"
                        cx="50%"
                        cy="50%"
                        innerRadius={bands[k]!.inner}
                        outerRadius={bands[k]!.outer}
                        startAngle={90}
                        endAngle={-270}
                        cornerRadius={tk.chart.ringW / 2}
                        stroke="none"
                        tooltipType="none"
                        rootTabIndex={-1}
                        {...rechartsDraw(tk, reduced)}
                        onMouseEnter={() => setHot(k)}
                        onMouseLeave={() => setHot((h) => (h === k ? null : h))}
                        onClick={() => pick(k)}
                      >
                        <Cell fill={g.ratio > 0 ? palette[k % palette.length]! : "transparent"} fillOpacity={dimmed(k) ? DIMMED : 1} style={{ cursor: "pointer", outline: "none", transition: `fill-opacity ${t.motion.duration.base} ${t.motion.easing.out}` }} />
                        <Cell fill="transparent" />
                      </Pie>
                    ))}
                  </PieChart>
                  <div aria-hidden data-slot="goal-rings-center" className={c["goal-rings-center"]}>
                    <span data-slot="goal-rings-center-label" className={c["goal-rings-center-label"]}>{lit ? str("thisGoal") : (centerLabel ?? str("centerLabel"))}</span>
                    <MetricValue value={lit ? lit.share : overallOf(goals)} format={WHOLE} size="md" />
                  </div>
                </div>
                <ul data-slot="goal-rings-list" aria-label={str("goals")} className={c["goal-rings-list"]}>
                  {goals.map((g, k) => (
                    <GoalItem key={g.key} goal={g} color={palette[k % palette.length]!} format={format} dim={dimmed(k)} picked={pickedAt === k} onPick={() => pick(k)} onHot={(isHot) => setHot((h) => (isHot ? k : h === k ? null : h))} classes={c} goalClass={goalClass} strings={strings} />
                  ))}
                </ul>
              </div>
            </div>
          );
        }}
      </ChartFrame>
    </ChartChrome>
  );
}
