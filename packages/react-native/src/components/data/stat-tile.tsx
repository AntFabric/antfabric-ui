import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, statTilePhone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, withoutSign, type FormatSpec, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { useTheme } from "../../theme";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses } from "../../lib/utils";
import { LoadingLines } from "../../data/loading";
import { Card } from "../display/card";
import { Delta } from "./delta";
import { MetricValue } from "./metric-value";
import { ProgressRing } from "./progress-ring";
import { SparkBars } from "./spark-bars";
import { Sparkline } from "./sparkline";

/** The phone's sheet (`statTilePhone`): the tile's parts as 1.2 drew them in views and texts. */
const statTile = defineVariants(statTilePhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type StatTileSlot = keyof typeof statTilePhone.slots;

export type StatTileTrendKind = "line" | "bars";

export interface StatTileProps extends RootProps<View> {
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
  /** Rows for the visual under the value, one per period. Used with `trendY`. */
  trend?: Row[];
  trendY?: string;
  /** `line` is a Sparkline with its fill and a dot on the last point; `bars` is SparkBars, the latest period in full colour. */
  trendKind?: StatTileTrendKind;
  /** A share of a goal, 0 to 1: a ProgressRing at the start of the tile, in place of a trend. */
  progress?: number;
  /** Grey lines the size of the tile's text, while the numbers load. */
  loading?: boolean;
  /** Classes per part (`stat-tile-body`, `stat-tile-chip`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<StatTileSlot, string>>;
  /** Classes over the root (the Card), merged over its own. */
  className?: string;
  /** The built-in text, by key: what a screen reader hears while it loads, and the names of the ring and the trend. */
  strings?: Partial<KitStrings["stat-tile"]>;
  style?: ViewStyle;
}

/**
 * The compact KPI for a grid, a Card composition: an icon chip, the label and an aside on top, the number with its Delta and the period, and a visual
 * under it (a Sparkline or SparkBars, stretched to the tile) or a ProgressRing beside it. The whole tile is one accessible element with the sentence.
 */
export function StatTile({ label, icon = "", aside = "", value, format = "integer", delta, deltaFormat, inverse = false, period = "", trend, trendY = "", trendKind = "line", progress, loading = false, strings, classNames, className, style, testID, ...rest }: StatTileProps) {
  const { t } = useTheme();
  const s = useStrings("stat-tile", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const base = statTile({ progress: progress !== undefined && !loading });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as StatTileSlot])])) as typeof base;
  const root = (children: React.ReactNode) => (
    <Card pad="none" shadow="card" testID={partId(testID, "stat-tile", "root")} {...rootProps(rest)} className={nativeClasses(c["stat-tile"], className)} style={style}>
      {children}
    </Card>
  );
  if (loading) {
    return root(
      <View testID={partId(testID, "stat-tile", "body")} {...slotProps("stat-tile-body")} accessible accessibilityLabel={rest.accessibilityLabel ?? s("loading", { label })} accessibilityState={{ busy: true }} className={c["stat-tile-body"]}>
        <LoadingLines lines={[{ width: `${t.kpi.loadWidthMd}px`, height: `${t.kpi.loadLineHeight}px` }, { width: `${t.kpi.loadWidthSm}px`, height: `${t.kpi.loadValueHeight}px` }, { width: `${t.kpi.loadWidthLg}px`, height: `${t.kpi.loadLineHeight}px` }]} label={s("loadingLines", { label })} />
      </View>,
    );
  }
  // A ring takes the place of a trend; no rows or no y is no visual.
  const rows = trend && trend.length > 0 && trendY !== "" && progress === undefined ? trend : null;
  // What a screen reader hears for the tile: core says which way the number went and by how much, the words are the tile's (the common `up` and `down`).
  const known = delta !== undefined && Number.isFinite(delta);
  const direction = delta === undefined || !known || delta === 0 ? "flat" : delta > 0 ? "up" : "down";
  const m = delta === undefined ? null : ({ direction, known, value: direction === "flat" ? "" : fmt(withoutSign(deltaFormat ?? "percent"), Math.abs(delta), formatWords, locale) } as const);
  const change = m === null ? null : !m.known ? s("changeUnavailable") : m.direction === "flat" ? s("noChange") : m.direction === "up" ? s("up", { value: m.value }) : s("down", { value: m.value });
  const said = [label, fmt(format, value, formatWords, locale), change, period || null].filter((x) => x !== null).join(", ");
  const trendLabel = trendKind === "bars" ? s("byPeriod", { label }) : s("trend", { label });
  return root(
    <View testID={partId(testID, "stat-tile", "body")} {...slotProps("stat-tile-body")} accessible accessibilityLabel={rest.accessibilityLabel ?? said} className={c["stat-tile-body"]}>
      <View testID={partId(testID, "stat-tile", "top")} {...slotProps("stat-tile-top")} className={c["stat-tile-top"]}>
        {icon ? (
          <View testID={partId(testID, "stat-tile", "chip")} {...slotProps("stat-tile-chip")} className={c["stat-tile-chip"]}>
            <PartClasses.Provider value={{ icon: { slot: "stat-tile-icon", className: c["stat-tile-icon"], colorClassName: c["stat-tile-icon"], testID: partId(testID, "stat-tile", "icon") } }}>
              <Icon name={icon} />
            </PartClasses.Provider>
          </View>
        ) : null}
        <Text testID={partId(testID, "stat-tile", "label")} {...slotProps("stat-tile-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={c["stat-tile-label"]}>{label}</Text>
        {aside ? <Text testID={partId(testID, "stat-tile", "aside")} {...slotProps("stat-tile-aside")} maxFontSizeMultiplier={fontScale.chrome} className={c["stat-tile-aside"]} style={{ fontVariant: ["tabular-nums"] }}>{aside}</Text> : null}
      </View>
      <View testID={partId(testID, "stat-tile", "row")} {...slotProps("stat-tile-row")} className={c["stat-tile-row"]}>
        {progress !== undefined ? <ProgressRing value={progress} animate label={s("ringOfGoal", { label, percent: fmt("percent", progress, formatWords, locale) })} /> : null}
        <View testID={partId(testID, "stat-tile", "main")} {...slotProps("stat-tile-main")} className={c["stat-tile-main"]}>
          <MetricValue value={value} format={format} size="md" />
          {delta !== undefined ? (
            <View testID={partId(testID, "stat-tile", "foot")} {...slotProps("stat-tile-foot")} className={c["stat-tile-foot"]}>
              <Delta value={delta} inverse={inverse} format={deltaFormat} variant="badge" size="sm" />
              {period ? <Text testID={partId(testID, "stat-tile", "period")} {...slotProps("stat-tile-period")} maxFontSizeMultiplier={fontScale.chrome} className={c["stat-tile-period"]}>{period}</Text> : null}
            </View>
          ) : null}
        </View>
        {rows ? (
          <View {...slotProps("stat-tile-visual")} className={c["stat-tile-visual"]}>
            {trendKind === "bars" ? <SparkBars data={rows} y={trendY} width="full" height="8.5" animate label={trendLabel} /> : <Sparkline data={rows} y={trendY} width="full" height="8.5" area marker animate label={trendLabel} />}
          </View>
        ) : null}
      </View>
    </View>,
  );
}
