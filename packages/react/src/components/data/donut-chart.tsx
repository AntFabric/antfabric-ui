import { useState, type ComponentProps } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { SCALE_STEP, defineVariants, donutChartKeys, donutChartSpec, useControllable, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, DONUT_HOLE, SLICE_GAP_DEG, fmt, segmentsOf, seriesColors, shareOf, summarizeSegments, totalOf, useSeries, type FormatSpec, type FormatWords, type Row, type ChartConfig } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { cn } from "../../lib/utils";
import type { ChartHeadline } from "../../data/chart-card";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { ChartContainer } from "./chart";
import { usePlatform } from "../../platform";
import { rechartsDraw, useChartTokens, useReducedMotion } from "../../data/theme";
import { MetricValue } from "./metric-value";

export type { ChartHeadline };

const donutChart = defineVariants(donutChartSpec, { merge: cn });
const donutKeys = defineVariants(donutChartKeys, { merge: cn });

/** The ring's size, a step of the 4px scale: "50" is 200 (`chart.donutSize`). */
export type DonutChartSize = keyof typeof donutChartSpec.variants.size;

/** The part names a `classNames` entry is keyed by. */
export type DonutChartSlot = keyof typeof donutChartSpec.slots | keyof typeof donutChartKeys.slots;
type SlotClasses = Partial<Record<DonutChartSlot, string>>;

export interface DonutChartProps extends Omit<ComponentProps<"div">, "title" | "children" | "hidden"> {
  /** Rows, one per segment: `[{ channel: "Email", tickets: 312 }, …]`. The same rows can feed a table and a bar chart. */
  data: Row[];
  /** The field of each row that names its segment. */
  name: string;
  /** The field of each row that is its value. A value under zero counts as 0: a share is never negative. */
  value: string;
  /** The card's title. It names the figure too. */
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
  /** What the hole says above the total: "Total". It says the hovered segment's name instead while one is. */
  centerLabel?: string;
  /** The ring's width and height, a step of the 4px scale: "50" is 200. */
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
  /** This chart's built-in text (its empty state, its labels for a screen reader) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["donut-chart"]>;
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`donut-chart-ring`, `donut-chart-item`, …), merged over each part's own. */
  classNames?: SlotClasses;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The product's classes over each part's own, so a part reads one string. */
function merged<C extends Record<string, string>>(c: C, classNames?: SlotClasses): C {
  return Object.fromEntries(Object.entries(c).map(([slot, value]) => [slot, cn(value, classNames?.[slot as DonutChartSlot])])) as C;
}

interface ItemProps {
  label: string;
  value: string;
  share: string;
  color: string;
  on: boolean;
  /** The segment is the one the ring is showing: hovered, focused, or picked. */
  active: boolean;
  /** The segment is the picked one: the row's `aria-pressed`. */
  picked: boolean;
  /** The row's press: picks the segment (or lets go of it). The swatch is the other control, and turns the segment off or back on. */
  onPick: () => void;
  onToggle: () => void;
  onHot: (hot: boolean) => void;
  toggleLabel: string;
  classNames?: SlotClasses;
}

/**
 * One entry of the key: a swatch and the segment's name, its value and its share under them. Pressing the row picks the segment (the same as pressing it on the ring,
 * so the pick is reachable by keyboard); the swatch is its own button that turns the segment off or back on. Pointing at the row or tabbing to it lights the segment on the ring.
 */
function Item({ label, value, share, color, on, active, picked, onPick, onToggle, onHot, toggleLabel, classNames }: ItemProps) {
  const { "donut-chart-entry": entryClass, "donut-chart-item": itemClass, "donut-chart-swatch": swatchClass, "donut-chart-label": labelClass, "donut-chart-figures": figuresClass, "donut-chart-value": valueClass, "donut-chart-share": shareClass, "donut-chart-toggle": toggleClass } = merged(donutKeys({ on, active }), classNames);
  // The swatch is drawn in its segment's colour (dimmed while it is off), which no class can say; a product's own classes for it take it over.
  const swatch = classNames?.["donut-chart-swatch"] ? undefined : { background: color, opacity: on ? 1 : t.opacity.muted };
  return (
    <li data-slot="donut-chart-entry" className={entryClass}>
      <button
        type="button"
        data-af-press
        data-slot="donut-chart-item"
        aria-pressed={picked}
        onClick={() => onPick()}
        onPointerEnter={() => {
          onHot(true);
        }}
        onPointerLeave={() => {
          onHot(false);
        }}
        onFocus={() => {
          onHot(true);
        }}
        onBlur={() => {
          onHot(false);
        }}
        className={itemClass}
      >
        <span aria-hidden data-slot="donut-chart-swatch" className={swatchClass} style={swatch} />
        <span data-slot="donut-chart-label" className={labelClass}>{label}</span>
        <span data-slot="donut-chart-figures" className={figuresClass}>
          <span data-slot="donut-chart-value" className={valueClass}>{value}</span>
          <span data-slot="donut-chart-share" className={shareClass}>{share}</span>
        </span>
      </button>
      {/* The swatch's own control: a transparent button beside the row's (not inside it), centred on the swatch and `size.target.min` square, WCAG 2.2's
          24px target, so the swatch is drawn once and the button reaches past it. */}
      <button type="button" data-af-press data-slot="donut-chart-toggle" aria-pressed={on} aria-label={toggleLabel} onClick={() => onToggle()} className={toggleClass} />
    </li>
  );
}

export function DonutChart({ data, name, value, title, subtitle = "", headline, format = "integer", valueLabel, centerLabel, size = "50", config, bare = false, empty, emptyLine, loading = false, error = false, hidden, onHiddenChange, selected, onSelectedChange, strings, headingLevel, classNames, className, ...props }: DonutChartProps) {
  const str = useStrings("donut-chart", strings);
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const locale = useLocale();
  const tk = useChartTokens();
  const reduced = useReducedMotion();
  const c = merged(donutChart({ bare, size }), classNames);
  const { "donut-chart-plot": plotClass, "donut-chart-ring": ringClass, "donut-chart-center": centerClass, "donut-chart-center-label": centerLabelClass, "donut-chart-list": listClass } = c;
  const diameter = Number(size) * SCALE_STEP;
  // Up to eight segments keep a colour of the palette; any after that are one more, "Other", in a neutral grey.
  const { scheme } = usePlatform();
  const all = segmentsOf(data, name, value, str("other")).map((x) => ({ ...x, label: config?.[x.key]?.label ?? x.label }));
  const palette = seriesColors(tk);
  const colors = all.map((x, i) => config?.[x.key]?.color ?? config?.[x.key]?.theme?.[scheme] ?? (x.folded ? tk.chart.otherColor : palette[i % palette.length]!));
  const s = useSeries(all.map((x) => x.key), colors, { hidden, onHiddenChange });
  const shown = all.filter((x) => s.visible.includes(x.key));
  const total = totalOf(shown);
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  // What the ring is showing: the segment under the pointer or the keyboard, else the one that was picked.
  const [hot, setHot] = useState<string | null>(null);
  const focus = shown.find((x) => x.key === (hot ?? picked)) ?? null;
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
  const failed = error !== false && error !== "";
  return (
    <ChartChrome
      {...props}
      chart="donut-chart"
      classes={chromeClasses("donut-chart", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={headline && { format, ...headline }}
      table={!loading && !failed && data.length ? { data, x: name, y: value, format, labels: { [value]: valueLabel ?? str("valueLabel") } } : null}
    >
      {/* The Chart's drawing, its least height the ring's: the key under the ring may be taller. */}
      <ChartContainer config={Object.fromEntries(all.map((x) => [x.key, { label: x.label, color: s.colorOf(x.key) }]))} height={size} grow label={loading ? str("loading", { title }) : summary} loading={loading} empty={data.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart"), error: str("error"), errorLine: str("errorLine") }}>
        {() => (
          // The ring in the middle and the key under it in columns, past a rule: the reference dashboard's layout.
          <div data-slot="donut-chart-plot" data-af-plot className={plotClass}>
            <div data-slot="donut-chart-ring" className={ringClass}>
              <PieChart accessibilityLayer={false} width={diameter} height={diameter} style={{ display: "block" }}>
                {total > 0 ? (
                  <Pie
                    data={shown.map((x) => ({ name: x.label, v: x.value }))}
                    dataKey="v"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={inner}
                    outerRadius={outer}
                    paddingAngle={shown.length > 1 ? SLICE_GAP_DEG : 0}
                    cornerRadius={shown.length > 1 ? tk.chart.sliceRadius : 0}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    tooltipType="none"
                    rootTabIndex={-1}
                    {...rechartsDraw(tk, reduced)}
                    onMouseEnter={(_: unknown, i: number) => setHot(shown[i]?.key ?? null)}
                    onMouseLeave={() => setHot(null)}
                    onClick={(_: unknown, i: number) => {
                      const next = shown[i]?.key;
                      if (next !== undefined) setPicked(picked === next ? null : next);
                    }}
                  >
                    {shown.map((x) => (
                      <Cell
                        key={x.key}
                        fill={s.colorOf(x.key)}
                        fillOpacity={focus === null || focus.key === x.key ? 1 : DIMMED}
                        style={{ cursor: "pointer", outline: "none", transition: `fill-opacity ${t.motion.duration.base} ${t.motion.easing.out}` }}
                      />
                    ))}
                  </Pie>
                ) : (
                  // Every value is 0: the whole is nothing, so the ring is its track.
                  <Pie data={[{ v: 1 }]} dataKey="v" cx="50%" cy="50%" innerRadius={inner} outerRadius={outer} stroke="none" isAnimationActive={false} tooltipType="none" rootTabIndex={-1}>
                    <Cell fill={tk.chart.trackColor} />
                  </Pie>
                )}
              </PieChart>
              <div aria-hidden data-slot="donut-chart-center" className={centerClass}>
                <span data-slot="donut-chart-center-label" className={centerLabelClass}>{focus ? focus.label : (centerLabel ?? str("centerLabel"))}</span>
                <MetricValue value={focus ? focus.value : total} format={format} size="md" />
              </div>
            </div>
            <ul data-slot="donut-chart-list" aria-label={str("segments")} className={listClass}>
              {all.map((x) => {
                const on = s.visible.includes(x.key);
                return (
                  <Item
                    key={x.key}
                    label={x.label}
                    value={fmt(format, x.value, formatWords, locale)}
                    share={on ? fmt("percent", shareOf(x.value, total), formatWords, locale) : str("unavailable")}
                    color={s.colorOf(x.key)}
                    on={on}
                    active={focus?.key === x.key}
                    picked={picked === x.key}
                    onPick={() => setPicked(picked === x.key ? null : x.key)}
                    onToggle={() => s.toggle(x.key)}
                    onHot={(isHot) => setHot((h) => (isHot ? (on ? x.key : h) : h === x.key ? null : h))}
                    toggleLabel={str("toggleSegment", { label: x.label })}
                    classNames={classNames}
                  />
                );
              })}
            </ul>
          </div>
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
