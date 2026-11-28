import { useState, type ReactNode } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { chartTable, type ChartTableInput, type Row } from "@antfabric/ui-core/chart";
import { Button } from "../components/actions/button";
import { Card } from "../components/display/card";
import { DataTable } from "../components/data/data-table";
import { Delta } from "../components/data/delta";
import { MetricValue } from "../components/data/metric-value";
import { Icon } from "../lib/icon";
import { slotProps } from "../lib/part-classes";
import { partId } from "../lib/root-props";
import { fontScale } from "../lib/type";
import { cn } from "../lib/utils";
import type { ChartHeadline } from "./chart-card";
import { useChartTokens } from "./theme";
import { createStyles } from "../theme";

/** The chrome's parts on the phone, by their place: a chart passes its sheet's classes for them (`chartChromeSheet(id)` in core). */
export interface ChromeClasses {
  root: string;
  body: string;
  header: string;
  titles: string;
  title: string;
  description: string;
  headline: string;
  period: string;
}

/** A chart's phone classes for its chrome, read from its sheet's result by the chart's id. */
export function chromeClasses<Id extends string>(id: Id, c: { [K in Id | `${Id}-${keyof Omit<ChromeClasses, "root" | "headline" | "meta" | "period">}`]: string } & { [K in `${Id}-${"headline" | "meta" | "period"}`]?: string }): ChromeClasses {
  const at = (part: keyof Omit<ChromeClasses, "root">) => (c as Record<string, string | undefined>)[`${id}-${part}`] ?? "";
  return { root: c[id], body: at("body"), header: at("header"), titles: at("titles"), title: at("title"), description: at("description"), headline: at("headline"), period: at("period") };
}

// The headline's meta row is a StyleSheet style, as 1.2 drew it: a wrapping row is a React Native Web class the mounted hash reads as 1.2 wrote it.
const useStyles = createStyles((t) => ({ meta: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: t.space.sm } }));

export interface ChartChromeProps {
  /** The chart's docs id: each part's testID is `<id>.<part>` (or the product's prefix), and its slot `<id>-<part>`. */
  chart: string;
  classes: ChromeClasses;
  /** No Card frame: the chart sits in what holds it (a message, a panel). */
  bare?: boolean;
  title: string;
  subtitle?: string;
  headline?: ChartHeadline;
  /** What "View as table" shows. Left out (loading, nothing to show), there is no button. */
  table?: ChartTableInput | null;
  /** The series key, above the plot. Not shown while the table is. */
  legend?: ReactNode;
  /** The plot, in a ChartContainer. Not shown while the table is. */
  children: ReactNode;
  viewAsTable: string;
  viewAsChart: string;
  /** The product's `testID` for this chart: the root takes it and the parts are `<testID>.<part>`. */
  testID?: string;
  /** The chart's pass-through props (nativeID, accessibilityLabel, accessibilityHint, ref), put on the root view. */
  root?: Record<string, unknown>;
  /** Classes over the root (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/**
 * A ready-made chart's chrome on the phone, as a Card composition: the Card frame (none when `bare`), a header with the title and the line under it
 * and the Button that swaps the plot for the same rows in DataTable (a card per row), an optional headline (MetricValue, Delta, period), then the
 * legend and the plot. The plot's states (loading, empty, error) are the ChartContainer's.
 */
export function ChartChrome({ chart: id, classes: c, bare = false, title, subtitle = "", headline, table, legend, children, viewAsTable, viewAsChart, testID, root, className, style }: ChartChromeProps) {
  const tk = useChartTokens();
  const s = useStyles();
  // The title's normal tracking in points: a phone takes a number, not the token's em (Uniwind would hand React Native the em as it is).
  const tracking = { letterSpacing: parseFloat(tk.font.letterSpacing.normal) * (bare ? tk.font.size.bodySm : tk.font.size.title) };
  const [asTable, setAsTable] = useState(false);
  const rows = table ? chartTable(table) : null;
  const showing = asTable && rows !== null;
  const body = (
    <View testID={partId(testID, id, bare ? "root" : "body")} {...slotProps(bare ? id : `${id}-body`)} {...(bare ? root : {})} className={bare ? cn(c.body, className) : c.body} style={bare ? style : undefined}>
      <View testID={partId(testID, id, "head")} {...slotProps(`${id}-header`)} className={c.header}>
        <View {...slotProps(`${id}-titles`)} className={c.titles}>
          <Text testID={partId(testID, id, "title")} {...slotProps(`${id}-title`)} accessibilityRole="header" maxFontSizeMultiplier={fontScale.chrome} className={c.title} style={tracking}>
            {title}
          </Text>
          {subtitle ? (
            <Text testID={partId(testID, id, "subtitle")} {...slotProps(`${id}-description`)} maxFontSizeMultiplier={fontScale.chrome} className={c.description}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rows ? (
          <Button variant="secondary" size="sm" onPress={() => setAsTable((v) => !v)}>
            <Icon name={showing ? "chart-column" : "table-2"} />
            {showing ? viewAsChart : viewAsTable}
          </Button>
        ) : null}
      </View>
      {headline ? (
        // The value leads, on a line of its own and the largest text on the card; what it changed by, and against what, sits under it.
        <View testID={partId(testID, id, "headline")} {...slotProps(`${id}-headline`)} className={c.headline}>
          <MetricValue value={headline.value} format={headline.format} size="lg" />
          {headline.delta !== undefined || headline.period ? (
            <View {...slotProps(`${id}-meta`)} style={s.meta}>
              {headline.delta !== undefined ? <Delta value={headline.delta} inverse={headline.inverse} format={headline.deltaFormat} variant="badge" /> : null}
              {headline.period ? (
                <Text testID={partId(testID, id, "period")} {...slotProps(`${id}-period`)} maxFontSizeMultiplier={fontScale.chrome} className={c.period}>
                  {headline.period}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}
      {showing ? (
        <DataTable columns={rows.columns} rows={rows.rows as Row[]} rowKey={rows.rowKey} label={title} />
      ) : (
        <>
          {legend}
          {children}
        </>
      )}
    </View>
  );
  // The Card is the root: the product's `className`, `style` and pass-through props reach the frame. A bare chart's root is its body.
  return bare ? (
    body
  ) : (
    <Card pad="none" shadow="card" testID={partId(testID, id, "root")} {...root} className={cn(c.root, className)} style={style}>
      {body}
    </Card>
  );
}
