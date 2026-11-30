import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, kpiCardPhone, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import { fmt, withoutSign, type FormatSpec, type Row, type FormatWords } from "@antfabric/ui-core/chart";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";
import { LoadingLines } from "../../data/loading";
import { Card } from "../display/card";
import { Delta } from "./delta";
import { MetricValue } from "./metric-value";
import { Sparkline } from "./sparkline";

/** The phone's sheet (`kpiCardPhone`): the card's parts as 1.2 drew them in views and texts. */
const kpiCard = defineVariants(kpiCardPhone, { merge: nativeClasses });

/** The part names a `classNames` entry is keyed by. */
export type KpiCardSlot = keyof typeof kpiCardPhone.slots;

export interface KpiCardProps extends RootProps<View> {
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
  /** Classes per part (`kpi-card-body`, `kpi-card-label`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<KpiCardSlot, string>>;
  /** Classes over the root (the Card), merged over its own. */
  className?: string;
  /** The built-in text, by key: the sentence about the change, and what a screen reader hears while it loads. */
  strings?: Partial<KitStrings["kpi-card"]>;
  style?: ViewStyle;
}

const TRENDING = { up: "trending-up", down: "trending-down", flat: "minus" } as const;

/**
 * The headline KPI that leads a dashboard, a Card composition: the label and a Delta badge on top, the number large, a sentence saying what moved with its
 * trending arrow, a note, and a trend bled into the card's foot. The whole card is one accessible element with the sentence, so one swipe reads a card.
 */
export function KpiCard({ label, value, format = { type: "currency" }, delta, deltaFormat, inverse = false, period = "", note = "", trend, trendY = "", loading = false, strings, classNames, className, style, testID, ...rest }: KpiCardProps) {
  const { t } = useTheme();
  const s = useStrings("kpi-card", strings);
  const locale = useLocale();
  const formatWords: FormatWords = { unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) };
  const rows = trend && trend.length > 0 && trendY !== "" && !loading ? trend : null;
  const base = kpiCard({ trend: rows !== null });
  const c = Object.fromEntries(Object.entries(base).map(([slot, v]) => [slot, cn(v, classNames?.[slot as KpiCardSlot])])) as typeof base;
  const root = (children: React.ReactNode) => (
    <Card pad="none" shadow="card" testID={partId(testID, "kpi-card", "root")} {...rootProps(rest)} className={nativeClasses(c["kpi-card"], className)} style={style}>
      {children}
    </Card>
  );
  if (loading) {
    return root(
      <View testID={partId(testID, "kpi-card", "body")} {...slotProps("kpi-card-body")} accessible accessibilityLabel={rest.accessibilityLabel ?? s("loading", { label })} accessibilityState={{ busy: true }} className={c["kpi-card-body"]}>
        <LoadingLines lines={[{ width: `${t.kpi.loadWidthMd}px`, height: `${t.kpi.loadLineHeight}px` }, { width: `${t.kpi.loadWidthLg}px`, height: `${t.kpi.loadValueHeight}px` }, { width: `${t.kpi.loadWidthXl}px`, height: `${t.kpi.loadLineHeight}px` }]} label={s("loadingLines", { label })} />
      </View>,
    );
  }
  // The sentence about the change: core says which way it went and by how much, the words are the card's.
  const known = delta !== undefined && Number.isFinite(delta);
  const direction = delta === undefined || !known || delta === 0 ? "flat" : delta > 0 ? "up" : "down";
  const m = delta === undefined ? null : ({ direction, known, value: direction === "flat" ? "" : fmt(withoutSign(deltaFormat ?? "percent"), Math.abs(delta), formatWords, locale) } as const);
  const sentence = m === null ? "" : !m.known ? s("changeUnavailable") : m.direction === "flat" ? s("noChange") : m.direction === "up" ? s("up", { value: m.value }) : s("down", { value: m.value });
  const change = m === null ? null : ({ direction: m.direction, text: period ? s("againstPeriod", { change: sentence, period }) : sentence } as const);
  const said = [label, fmt(format, value, formatWords, locale), change ? change.text : null, note || null].filter((x) => x !== null).join(", ");
  const moved = splitType(c["kpi-card-moved"]);
  return root(
    <>
      <View testID={partId(testID, "kpi-card", "body")} {...slotProps("kpi-card-body")} accessible accessibilityLabel={rest.accessibilityLabel ?? said} className={c["kpi-card-body"]}>
        <View testID={partId(testID, "kpi-card", "top")} {...slotProps("kpi-card-top")} className={c["kpi-card-top"]}>
          <Text testID={partId(testID, "kpi-card", "label")} {...slotProps("kpi-card-label")} maxFontSizeMultiplier={fontScale.chrome} className={c["kpi-card-label"]}>{label}</Text>
          {delta !== undefined ? <Delta value={delta} inverse={inverse} format={deltaFormat} variant="badge" /> : null}
        </View>
        <MetricValue value={value} format={format} size="lg" />
        {change || note ? (
          <View testID={partId(testID, "kpi-card", "foot")} {...slotProps("kpi-card-foot")} className={c["kpi-card-foot"]}>
            {change ? (
              <View testID={partId(testID, "kpi-card", "moved")} {...slotProps("kpi-card-moved")} className={moved.view}>
                <Text maxFontSizeMultiplier={fontScale.chrome} className={moved.text}>{change.text}</Text>
                <PartClasses.Provider value={{ icon: { slot: "kpi-card-moved-icon", className: c["kpi-card-moved-icon"], colorClassName: c["kpi-card-moved-icon"] } }}>
                  <Icon name={TRENDING[change.direction]} />
                </PartClasses.Provider>
              </View>
            ) : null}
            {note ? <Text testID={partId(testID, "kpi-card", "note")} {...slotProps("kpi-card-note")} maxFontSizeMultiplier={fontScale.chrome} className={c["kpi-card-note"]}>{note}</Text> : null}
          </View>
        ) : null}
      </View>
      {rows ? (
        <View testID={partId(testID, "kpi-card", "trend")} {...slotProps("kpi-card-trend")} className={c["kpi-card-trend"]}>
          <Sparkline data={rows} y={trendY} width="full" height="14" area flush animate label={s("trend", { label })} />
        </View>
      ) : null}
    </>,
  );
}
