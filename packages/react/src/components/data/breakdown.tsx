import { useState, type ComponentProps, type CSSProperties } from "react";
import { breakdownParts, breakdownSpec, defineVariants, useControllable, useLocale, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { DIMMED, fmt, segmentsOf, seriesColors, shareOf, summarizeSegments, totalOf, type FormatSpec, type Row, type Segment, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { enter } from "../../lib/style";
import { cn } from "../../lib/utils";
import { ChartChrome, chromeClasses } from "../../data/chrome";
import { useChartTokens } from "../../data/theme";
import { ChartContainer } from "./chart";

const breakdown = defineVariants(breakdownSpec, { merge: cn });
const breakdownList = defineVariants(breakdownParts, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type BreakdownSlot = keyof typeof breakdownSpec.slots | keyof typeof breakdownParts.slots;
type SlotClasses = Partial<Record<BreakdownSlot, string>>;

export interface BreakdownProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** Rows, one per part: `[{ channel: "Email", tickets: 312 }, …]`. The same rows can feed a table and a donut. */
  data: Row[];
  /** The field of each row that names its part. */
  name: string;
  /** The field of each row that is its value. A value under zero counts as 0: a share is never negative. */
  value: string;
  /** The card's title. It names the figure too. */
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
  /** The part that is picked, by its name: its segment of the bar and its row stay lit and the rest step back. Pointing at a part or tabbing to its row lights it too, for as long as the pointer or the keyboard is there. Left out, the chart keeps its own, starting with none. */
  selected?: string | null;
  /** Called with the picked part's name, or null when it is picked again. */
  onSelectedChange?: (selected: string | null) => void;
  /** The height of the loading, empty and error states, a step of the 4px scale: "40" is 160. */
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
  /** The card title's heading level, 1 to 6, so the chart keeps the page's heading order. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes per part (`breakdown-header`, `breakdown-part`, …), merged over each part's own. */
  classNames?: SlotClasses;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/** The product's classes over each part's own, so a part reads one string. */
function merged<C extends Record<string, string>>(c: C, classNames?: SlotClasses): C {
  return Object.fromEntries(Object.entries(c).map(([slot, value]) => [slot, cn(value, classNames?.[slot as BreakdownSlot])])) as C;
}

/** A share in the list: a whole number. */
const WHOLE = { type: "percent", digits: 0 } as const;

interface PartProps {
  part: Segment;
  value: string;
  share: string;
  color: string;
  /** The part the bar is lighting is this one. */
  active: boolean;
  /** This part is the one that is picked. */
  picked: boolean;
  onPick: () => void;
  onHot: (hot: boolean) => void;
  classNames?: SlotClasses;
  strings?: Partial<KitStrings["breakdown"]>;
}

/** One row of the list: a colour, a name, a value and a share. Pointing at it or tabbing to it lights its part of the bar, and pressing it picks it. */
function Part({ part, value, share, color, active, picked, onPick, onHot, classNames, strings }: PartProps) {
  const str = useStrings("breakdown", strings);
  const { "breakdown-entry": entryClass, "breakdown-part": partClass, "breakdown-swatch": swatchClass, "breakdown-label": labelClass, "breakdown-figures": figuresClass, "breakdown-value": valueClass, "breakdown-share": shareClass } = merged(breakdownList({ active }), classNames);
  return (
    <li data-slot="breakdown-entry" className={entryClass}>
      <button
        type="button"
        data-af-press
        data-slot="breakdown-part"
        aria-pressed={picked}
        aria-label={str("partLabel", { label: part.label, value, share })}
        onClick={() => onPick()}
        onPointerEnter={() => onHot(true)}
        onPointerLeave={() => onHot(false)}
        onFocus={() => onHot(true)}
        onBlur={() => onHot(false)}
        className={partClass}
        // The wash eases in (a transition on the part's own colour, which the class does not say).
        style={{ transition: `background-color ${t.motion.duration.base} ${t.motion.easing.out}` }}
      >
        {/* The swatch is drawn in its part's colour, which no class can say. */}
        <span aria-hidden data-slot="breakdown-swatch" className={swatchClass} style={{ background: color }} />
        <span data-slot="breakdown-label" className={labelClass}>{part.label}</span>
        <span data-slot="breakdown-figures" className={figuresClass}>
          <b data-slot="breakdown-value" className={valueClass}>{value}</b>
          <span data-slot="breakdown-share" className={shareClass}>{share}</span>
        </span>
      </button>
    </li>
  );
}

export function Breakdown({ data, name, value, title, subtitle = "", format = "integer", valueLabel, delta, deltaFormat, inverse = false, period = "", selected, onSelectedChange, height = "40", bare = false, empty, emptyLine, loading = false, error = false, strings, headingLevel, classNames, className, ...props }: BreakdownProps) {
  const str = useStrings("breakdown", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) };
  const tk = useChartTokens();
  const c = merged(breakdown({ bare }), classNames);
  // Up to eight parts keep a colour of the palette; any after that are one more, "Other", in a neutral grey.
  const parts = segmentsOf(data, name, value, str("other"));
  const palette = seriesColors(tk);
  const colors = parts.map((p, i) => (p.folded ? tk.chart.otherColor : palette[i % palette.length]!));
  const total = totalOf(parts);
  // What the bar is lighting: the part under the pointer or the keyboard, else the one that was picked.
  const [picked, setPicked] = useControllable(selected, onSelectedChange);
  const [hot, setHot] = useState<number | null>(null);
  const pickedAt = picked == null ? -1 : parts.findIndex((p) => p.key === picked);
  const at = hot ?? (pickedAt >= 0 ? pickedAt : null);
  const pick = (i: number) => {
    const next = parts[i]?.key;
    if (next !== undefined) setPicked(picked === next ? null : next);
  };
  const summary = summarizeSegments({ label: title, segments: parts, format, formatWords, locale }, {
    noData: (v) => str("noData", v),
    allZero: (v) => str("summaryAllZero", v),
    more: (v) => str("summaryMore", v),
    part: (v) => str("summaryPart", v),
    separator: () => str("summarySeparator"),
    summary: (v) => str("summary", v),
  });
  // A part with nothing in it has no width to give the bar: it stays in the list.
  const drawn = parts.map((p, i) => ({ p, i })).filter(({ p }) => p.value > 0);
  // The first and the last part are rounded at the bar's outer ends. Longhands, so a part that becomes the first does not fight a shorthand.
  const radii = (first: boolean, last: boolean): CSSProperties => ({ borderTopLeftRadius: first ? t.radius.pill : 0, borderBottomLeftRadius: first ? t.radius.pill : 0, borderTopRightRadius: last ? t.radius.pill : 0, borderBottomRightRadius: last ? t.radius.pill : 0 });
  const failed = error !== false && error !== "";
  const segmentClass = c["breakdown-segment"];
  return (
    <ChartChrome
      {...props}
      chart="breakdown"
      classes={chromeClasses("breakdown", c)}
      className={className}
      bare={bare}
      headingLevel={headingLevel}
      viewAsTable={str("viewAsTable")}
      viewAsChart={str("viewAsChart")}
      title={title}
      subtitle={subtitle}
      headline={!loading && !failed && data.length ? { value: total, format, delta, deltaFormat, inverse, period } : undefined}
      table={!loading && !failed && data.length ? { data, x: name, y: value, format, labels: { [value]: valueLabel ?? str("valueLabel") } } : null}
    >
      <ChartContainer height={height} grow label={loading ? str("loading", { title }) : summary} loading={loading} empty={parts.length === 0} error={error} emptyTitle={empty ?? str("empty")} emptyLine={emptyLine ?? str("emptyLine")} strings={{ loadingChart: str("loadingChart") }}>
        {() => (
          <div data-slot="breakdown-plot" data-af-plot className={c["breakdown-plot"]}>
            <div role="img" aria-label={summary} data-slot="breakdown-bar" className={c["breakdown-bar"]} style={enter("grow-x")}>
              {drawn.length ? (
                drawn.map(({ p, i }, k) => (
                  <span
                    key={p.key}
                    data-slot="breakdown-segment"
                    className={segmentClass}
                    onPointerEnter={() => setHot(i)}
                    onPointerLeave={() => setHot((h) => (h === i ? null : h))}
                    onClick={() => pick(i)}
                    // Its width, colour and ends are the data's, which no class can say; a product's own classes for the segment take the fade over.
                    style={{ flex: `${p.value} 0 0`, cursor: "pointer", background: colors[i], opacity: classNames?.["breakdown-segment"] ? undefined : at === null || at === i ? 1 : DIMMED, transition: `opacity ${t.motion.duration.base} ${t.motion.easing.out}`, ...radii(k === 0, k === drawn.length - 1) }}
                  />
                ))
              ) : (
                // Every value is 0: the whole is nothing, so the bar is its empty track.
                <span data-slot="breakdown-segment" className={segmentClass} style={{ flex: 1, background: tk.chart.trackColor, ...radii(true, true) }} />
              )}
            </div>
            <ul data-slot="breakdown-list" aria-label={str("parts")} className={c["breakdown-list"]}>
              {parts.map((p, i) => (
                <Part key={p.key} part={p} value={fmt(format, p.value, formatWords, locale)} share={fmt(WHOLE, shareOf(p.value, total), formatWords, locale)} color={colors[i]!} active={at === i} picked={pickedAt === i} onPick={() => pick(i)} onHot={(isHot) => setHot((h) => (isHot ? i : h === i ? null : h))} classNames={classNames} strings={strings} />
              ))}
            </ul>
          </div>
        )}
      </ChartContainer>
    </ChartChrome>
  );
}
