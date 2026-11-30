import { useEffect, useState, type ComponentProps } from "react";
import { defineVariants, kpiCardSpec, kpiCardTrend, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, withoutSign, type FormatSpec, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { visuallyHidden } from "../../lib/style";
import { cn } from "../../lib/utils";
import { LoadingLines } from "../../data/loading";
import { useWidth } from "../../data/frame";
import { Card } from "../display/card";
import { Delta } from "./delta";
import { MetricValue } from "./metric-value";
import { Sparkline } from "./sparkline";

const kpiCard = defineVariants(kpiCardSpec, { merge: cn });
const withTrend = defineVariants(kpiCardTrend, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type KpiCardSlot = keyof typeof kpiCardSpec.slots;

export interface KpiCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the headline number is: "Monthly recurring revenue". */
  label: string;
  value: number;
  /** A format name, its options, or a function: what core's `fmt` takes. */
  format?: FormatSpec;
  /** The change, as a number the delta format prints: `0.044` is `+4.4%`. Left out, there is no badge and no sentence. */
  delta?: number;
  deltaFormat?: FormatSpec;
  /** Down is good (open tickets, response time): the badge's colours swap. */
  inverse?: boolean;
  /** What the change is against, after the sentence: "on September" makes "Up 4.4% on September". */
  period?: string;
  /** A line of context under the sentence: "Forecast was $185,000". */
  note?: string;
  /** Rows for the trend bled into the card's foot, one per period. Used with `trendY`. */
  trend?: Row[];
  trendY?: string;
  /** Grey lines the size of the card's text, while the numbers load. */
  loading?: boolean;
  /** Classes per part (`kpi-card-body`, `kpi-card-label`, …), merged over each part's own. */
  classNames?: Partial<Record<KpiCardSlot, string>>;
  /** Classes over the root (the Card), merged over its own. */
  className?: string;
  /** The built-in text, by key: the sentence about the change, and what a screen reader hears while it loads. */
  strings?: Partial<KitStrings["kpi-card"]>;
}

/** The same figure written short ($1.3B for $1,284,000,000) for a card too narrow to hold it whole. A format that is a function is left as it is. */
function compactOf(format: FormatSpec): FormatSpec {
  if (typeof format === "function") return format;
  const o = typeof format === "string" ? { type: format } : format;
  if (o.type === "currency") return { ...o, compact: true };
  if (o.type === "integer" || o.type === "decimal") return "compact";
  return format;
}

const TRENDING = { up: "trending-up", down: "trending-down", flat: "minus" } as const;

/**
 * The headline KPI that leads a dashboard, a Card composition: the label and a Delta badge on top, the number large (MetricValue), a sentence saying what
 * moved with its trending arrow, a note, and a trend bled into the card's foot (a flush Sparkline as wide as the card). The card is a labelled group
 * named by `label`, not a landmark.
 *
 *   <KpiCard label="Monthly recurring revenue" value={184200} delta={0.044} period="on September" trend={months} trendY="mrr" />
 */
export function KpiCard({ label, value, format = { type: "currency" }, delta, deltaFormat, inverse = false, period = "", note = "", trend, trendY = "", loading = false, strings, classNames, className, ...props }: KpiCardProps) {
  const s = useStrings("kpi-card", strings);
  const locale = useLocale();
  // A figure that does not fit its card is written short, with the whole figure as its title: the number is never clipped.
  const [width, figure] = useWidth();
  const [short, setShort] = useState(false);
  const formatKey = typeof format === "function" ? "fn" : JSON.stringify(format);
  useEffect(() => setShort(false), [width, value, formatKey]);
  useEffect(() => {
    const el = figure.current;
    if (el && !short && el.scrollWidth > el.clientWidth) setShort(true);
  }, [short, width, value, formatKey, figure]);
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const rows = trend && trend.length > 0 && trendY !== "" && !loading ? trend : null;
  const base = kpiCard();
  const trending = withTrend({ trend: rows !== null });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, trending[slot as keyof typeof trending], classNames?.[slot as KpiCardSlot])])) as typeof base;
  // The card is the root: the product's `className` and native props reach it, and it is the labelled group.
  const frame = { "data-slot": "kpi-card", role: "group", pad: "none", shadow: "card", ...props, className: cn(c["kpi-card"], className) } as const;
  if (loading) {
    return (
      <Card {...frame} aria-busy aria-label={props["aria-label"] ?? s("loading", { label })}>
        <div data-slot="kpi-card-body" className={c["kpi-card-body"]}>
          <LoadingLines lines={[{ width: t.kpi.loadWidthMd, height: t.kpi.loadLineHeight }, { width: t.kpi.loadWidthLg, height: t.kpi.loadValueHeight }, { width: t.kpi.loadWidthXl, height: t.kpi.loadLineHeight }]} label={s("loadingLines", { label })} />
        </div>
      </Card>
    );
  }
  // The sentence about the change: core says which way it went and by how much, the words are the card's.
  const known = delta !== undefined && Number.isFinite(delta);
  const direction = delta === undefined || !known || delta === 0 ? "flat" : delta > 0 ? "up" : "down";
  const m = delta === undefined ? null : ({ direction, known, value: direction === "flat" ? "" : fmt(withoutSign(deltaFormat ?? "percent"), Math.abs(delta), formatWords, locale) } as const);
  const change = m === null ? "" : !m.known ? s("changeUnavailable") : m.direction === "flat" ? s("noChange") : m.direction === "up" ? s("up", { value: m.value }) : s("down", { value: m.value });
  const said = m === null ? null : ({ direction: m.direction, text: period ? s("againstPeriod", { change, period }) : change } as const);
  return (
    <Card {...frame} aria-label={props["aria-label"] ?? label}>
      {/* The trend runs to the card's edges, so the card's inset is this section's; its foot sits a step closer to the trend. */}
      <div data-slot="kpi-card-body" className={c["kpi-card-body"]}>
        <div data-slot="kpi-card-top" className={c["kpi-card-top"]}>
          <span data-slot="kpi-card-label" className={c["kpi-card-label"]}>{label}</span>
          {/* The sentence under the figure says the change once, after the value; the badge is for the eye. */}
          {delta !== undefined ? <span aria-hidden className="contents"><Delta value={delta} inverse={inverse} format={deltaFormat} variant="badge" /></span> : null}
        </div>
        <div ref={figure} data-slot="kpi-card-figure" className={c["kpi-card-figure"]} title={short ? fmt(format, value, formatWords, locale) : undefined}>
          {/* Written short, the figure is for the eye: a screen reader hears the whole one. */}
          {short ? <span style={visuallyHidden}>{fmt(format, value, formatWords, locale)}</span> : null}
          <MetricValue value={value} format={short ? compactOf(format) : format} size="lg" {...(short ? { "aria-hidden": true } : {})} />
        </div>
        {said || note ? (
          <div data-slot="kpi-card-foot" className={c["kpi-card-foot"]}>
            {said ? (
              <span data-slot="kpi-card-moved" className={c["kpi-card-moved"]}>
                {said.text}
                <PartClasses.Provider value={{ icon: { slot: "kpi-card-moved-icon", className: c["kpi-card-moved-icon"] } }}>
                  <Icon name={TRENDING[said.direction]} />
                </PartClasses.Provider>
              </span>
            ) : null}
            {note ? <span data-slot="kpi-card-note" className={c["kpi-card-note"]}>{note}</span> : null}
          </div>
        ) : null}
      </div>
      {rows ? (
        <div data-slot="kpi-card-trend" className={c["kpi-card-trend"]}>
          <Sparkline data={rows} y={trendY} width="full" height="14" area flush animate label={s("trend", { label })} />
        </div>
      ) : null}
    </Card>
  );
}
