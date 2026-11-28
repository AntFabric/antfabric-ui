import { useState, type ComponentProps, type ReactNode } from "react";
import { chartTable, type ChartTableInput, type Row } from "@antfabric/ui-core/chart";
import { Button } from "../components/actions/button";
import { Card } from "../components/display/card";
import { DataTable } from "../components/data/data-table";
import { Delta } from "../components/data/delta";
import { MetricValue } from "../components/data/metric-value";
import { Icon } from "../lib/icon";
import { cn } from "../lib/utils";
import type { ChartHeadline } from "./chart-card";

/** The chrome's parts, by their place: a chart passes its own spec's classes for them (`chartChrome(id)` in core). */
export interface ChromeClasses {
  root: string;
  body: string;
  header: string;
  titles: string;
  title: string;
  description: string;
  actions: string;
  headline: string;
  meta: string;
  period: string;
}

/** A chart's classes for its chrome, read from its spec's result by the chart's id. */
export function chromeClasses<Id extends string>(id: Id, c: { [K in Id | `${Id}-${keyof Omit<ChromeClasses, "root" | "headline" | "meta" | "period">}`]: string } & { [K in `${Id}-${"headline" | "meta" | "period"}`]?: string }): ChromeClasses {
  const at = (part: keyof Omit<ChromeClasses, "root">) => (c as Record<string, string | undefined>)[`${id}-${part}`] ?? "";
  return { root: c[id], body: at("body"), header: at("header"), titles: at("titles"), title: at("title"), description: at("description"), actions: at("actions"), headline: at("headline"), meta: at("meta"), period: at("period") };
}

export interface ChartChromeProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** The chart's docs id: each part draws `data-slot="<id>-<part>"`. */
  chart: string;
  classes: ChromeClasses;
  /** No Card frame: the chart sits in what holds it (a message, a panel), with the root's own classes. */
  bare?: boolean;
  title: string;
  subtitle?: string;
  headline?: ChartHeadline;
  /** What "View as table" shows: the chart's rows as columns and rows (`chartTable`'s input). Left out (loading, nothing to show), there is no button. */
  table?: ChartTableInput | null;
  /** The series key, beside "View as table". Not shown while the table is. */
  legend?: ReactNode;
  /** The plot, in a ChartContainer. Not shown while the table is. */
  children: ReactNode;
  /** The button's labels, from the chart's strings. */
  viewAsTable: string;
  viewAsChart: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * A ready-made chart's chrome, as a Card composition: the Card frame (`pad="none"`, the card's own inset inside; none when `bare`), a header with the
 * title (CardTitle's look) and the line under it, the legend and a Button that swaps the plot for the same rows in DataTable, and an optional
 * headline (MetricValue, its Delta and the period). The plot's states (loading, empty, error) are the ChartContainer's, so a bare chart has them too.
 */
export function ChartChrome({ chart: id, classes: c, bare = false, title, subtitle = "", headline, table, legend, children, viewAsTable, viewAsChart, headingLevel = 3, className, ...props }: ChartChromeProps) {
  const Title = `h${headingLevel}` as "h3";
  const [asTable, setAsTable] = useState(false);
  const rows = table ? chartTable(table) : null;
  const showing = asTable && rows !== null;
  // A plain element, not a landmark: a page of charts would otherwise add one region each. The figure inside is named by the summary.
  const body = (
    <div data-slot={bare ? id : `${id}-body`} {...(bare ? props : {})} className={bare ? cn(c.body, className) : c.body}>
      <div data-slot={`${id}-header`} className={c.header}>
        <div data-slot={`${id}-titles`} className={c.titles}>
          <Title data-slot={`${id}-title`} className={c.title}>
            {title}
          </Title>
          {subtitle ? (
            <p data-slot={`${id}-description`} className={c.description}>
              {subtitle}
            </p>
          ) : null}
        </div>
        {/* The legend and the button keep to the right; on a card too narrow for them beside the title they drop under it, still to the right. */}
        <div data-slot={`${id}-actions`} className={c.actions}>
          {showing ? null : legend}
          {rows ? (
            <Button variant="secondary" size="sm" onClick={() => setAsTable((v) => !v)}>
              <Icon name={showing ? "chart-column" : "table-2"} />
              {showing ? viewAsChart : viewAsTable}
            </Button>
          ) : null}
        </div>
      </div>
      {headline ? (
        // The value leads, on a line of its own and the largest text on the card; what it changed by, and against what, sits under it.
        <div data-slot={`${id}-headline`} className={c.headline}>
          <MetricValue value={headline.value} format={headline.format} size="lg" />
          {headline.delta !== undefined || headline.period ? (
            <div data-slot={`${id}-meta`} className={c.meta}>
              {headline.delta !== undefined ? <Delta value={headline.delta} inverse={headline.inverse} format={headline.deltaFormat} variant="badge" /> : null}
              {headline.period ? (
                <span data-slot={`${id}-period`} className={c.period}>
                  {headline.period}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {showing ? <DataTable columns={rows.columns} rows={rows.rows as Row[]} rowKey={rows.rowKey} dense label={title} /> : children}
    </div>
  );
  // The Card is the root: the product's `className` (a grid span, a width) and its native props (`id`, `aria-*`) reach the frame. A bare chart's root is its body.
  return bare ? (
    body
  ) : (
    <Card pad="none" shadow="card" data-slot={id} {...props} className={cn(c.root, className)}>
      {body}
    </Card>
  );
}
