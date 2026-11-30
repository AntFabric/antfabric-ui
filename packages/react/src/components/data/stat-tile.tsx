import type { ComponentProps } from "react";
import { defineVariants, statTileRow, statTileSpec, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, type FormatSpec, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { LoadingLines } from "../../data/loading";
import { Card } from "../display/card";
import { Delta } from "./delta";
import { MetricValue } from "./metric-value";
import { ProgressRing } from "./progress-ring";
import { SparkBars } from "./spark-bars";
import { Sparkline } from "./sparkline";

const statTile = defineVariants(statTileSpec, { merge: cn });
const row = defineVariants(statTileRow, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type StatTileSlot = keyof typeof statTileSpec.slots;

export type StatTileTrendKind = "line" | "bars";

export interface StatTileProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is counted: "Open tickets", "Orders shipped". One line; a long one is cut. */
  label: string;
  /** A lucide icon name or component, in a soft chip before the label. Empty draws no chip. */
  icon?: IconName;
  /** A word at the end of the top row: the period the number covers ("24h"), or "Now". */
  aside?: string;
  value: number;
  /** A format name, its options, or a function: what core's `fmt` takes. */
  format?: FormatSpec;
  /** The change, as a number the delta format prints: `-0.101` is `-10.1%`. Left out, there is no Delta and no period. */
  delta?: number;
  deltaFormat?: FormatSpec;
  /** Down is good (open tickets, response time): the Delta's colours swap. */
  inverse?: boolean;
  /** What the change is against, after the Delta: "vs September". */
  period?: string;
  /** Rows for the visual at the end of the tile, one per period. Used with `trendY`. */
  trend?: Row[];
  trendY?: string;
  /** `line` is a Sparkline with its fill and a dot on the last point; `bars` is SparkBars, the latest period in full colour. */
  trendKind?: StatTileTrendKind;
  /** A share of a goal, 0 to 1: a ProgressRing at the start of the tile, in place of a trend. */
  progress?: number;
  /** Grey lines the size of the tile's text, while the numbers load. */
  loading?: boolean;
  /** Classes per part (`stat-tile-body`, `stat-tile-chip`, …), merged over each part's own. */
  classNames?: Partial<Record<StatTileSlot, string>>;
  /** Classes over the root (the Card), merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears while it loads, and the names of the ring and the trend. */
  strings?: Partial<KitStrings["stat-tile"]>;
}

/**
 * The compact KPI for a grid, a Card composition: an icon chip, the label and an aside on top, the number (MetricValue) with its Delta and the period,
 * and a visual at the end: a Sparkline, SparkBars or a ProgressRing at the start. The tile is a labelled group named by `label`.
 *
 *   <StatTile label="Open tickets" icon="inbox" value={142} delta={-0.101} inverse period="vs September" trend={months} trendY="backlog" />
 */
export function StatTile({ label, icon = "", aside = "", value, format = "integer", delta, deltaFormat, inverse = false, period = "", trend, trendY = "", trendKind = "line", progress, loading = false, strings, classNames, className, ...props }: StatTileProps) {
  const s = useStrings("stat-tile", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const base = statTile();
  const shape = row({ progress: progress !== undefined && !loading });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, shape[slot as keyof typeof shape], classNames?.[slot as StatTileSlot])])) as typeof base;
  // The tile is the root: the product's `className` and native props reach it, and it is the labelled group.
  const frame = { "data-slot": "stat-tile", role: "group", pad: "none", shadow: "card", ...props, className: cn(c["stat-tile"], className) } as const;
  if (loading) {
    return (
      <Card {...frame} aria-busy aria-label={props["aria-label"] ?? s("loading", { label })}>
        <div data-slot="stat-tile-body" className={c["stat-tile-body"]}>
          <LoadingLines lines={[{ width: t.kpi.loadWidthMd, height: t.kpi.loadLineHeight }, { width: t.kpi.loadWidthSm, height: t.kpi.loadValueHeight }, { width: t.kpi.loadWidthLg, height: t.kpi.loadLineHeight }]} label={s("loadingLines", { label })} />
        </div>
      </Card>
    );
  }
  // A ring takes the place of a trend; no rows or no y is no visual.
  const rows = trend && trend.length > 0 && trendY !== "" && progress === undefined ? trend : null;
  const said = trendKind === "bars" ? s("byPeriod", { label }) : s("trend", { label });
  return (
    <Card {...frame} aria-label={props["aria-label"] ?? label}>
      <div data-slot="stat-tile-body" className={c["stat-tile-body"]}>
        <div data-slot="stat-tile-top" className={c["stat-tile-top"]}>
          {icon ? (
            <span data-slot="stat-tile-chip" className={c["stat-tile-chip"]}>
              <PartClasses.Provider value={{ icon: { slot: "stat-tile-icon", className: c["stat-tile-icon"] } }}>
                <Icon name={icon} />
              </PartClasses.Provider>
            </span>
          ) : null}
          <span data-slot="stat-tile-label" className={c["stat-tile-label"]}>{label}</span>
          {aside ? <span data-slot="stat-tile-aside" className={c["stat-tile-aside"]}>{aside}</span> : null}
        </div>
        <div data-slot="stat-tile-row" className={c["stat-tile-row"]}>
          {progress !== undefined ? <ProgressRing value={progress} animate label={s("ringOfGoal", { label, percent: fmt("percent", progress, formatWords, locale) })} /> : null}
          <div data-slot="stat-tile-main" className={c["stat-tile-main"]}>
            <MetricValue value={value} format={format} size="md" />
            {delta !== undefined ? (
              <div data-slot="stat-tile-foot" className={c["stat-tile-foot"]}>
                <Delta value={delta} inverse={inverse} format={deltaFormat} variant="badge" size="sm" />
                {period ? <span data-slot="stat-tile-period" className={c["stat-tile-period"]}>{period}</span> : null}
              </div>
            ) : null}
          </div>
          {rows && trendKind === "bars" ? <SparkBars data={rows} y={trendY} width="21" height="9.5" animate label={said} /> : null}
          {rows && trendKind === "line" ? <Sparkline data={rows} y={trendY} width="23" height="9.5" area marker animate label={said} /> : null}
        </div>
      </div>
    </Card>
  );
}
