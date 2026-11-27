import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { dataTableSheet, useControllable, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import {
  alignOf,
  cardLayout,
  cellOf,
  cellText,
  clampPage,
  firstDirection,
  fmt,
  groupRows,
  identityOf,
  isBlank,
  isSortable,
  pageCountOf,
  pickState,
  rowIds,
  sortRows,
  sparkRows,
  togglePage,
  toggleRow,
  trendTone,
  type CellTone,
  type CellType,
  type FormatWords,
  type Row,
  type TableColumn,
  type TableSort,
} from "@antfabric/ui-core/chart";
import { useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn } from "../../lib/utils";
import { useChartTokens, type ChartTokens } from "../../data/theme";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";
import { Avatar } from "../display/avatar";
import { Tag } from "../display/tag";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../feedback/empty";
import { Skeleton } from "../feedback/skeleton";
import { Checkbox } from "../inputs/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../inputs/select";
import { Delta } from "./delta";
import { Meter } from "./meter";
import { Pagination } from "./pagination";
import { Sparkline } from "./sparkline";

export type { CellTone, CellType, TableColumn, TableSort };

/** The parts a `classNames` entry is keyed by: the web's slot names for the parts the phone draws too. */
export type DataTableSlot =
  | "data-table"
  | "data-table-bar"
  | "data-table-bar-sort"
  | "data-table-cards"
  | "data-table-card"
  | "data-table-card-head"
  | "data-table-card-title"
  | "data-table-card-lines"
  | "data-table-card-line"
  | "data-table-group"
  | "data-table-card-label"
  | "data-table-card-value"
  | "data-table-empty"
  | "data-table-person"
  | "data-table-person-name";
type SlotClasses = Partial<Record<DataTableSlot, string>>;

/** The sheet's classes with the product's `classNames` merged over each part's own (the product's keys are the web's slot names). */
function merged(classNames: SlotClasses | undefined, className: string | undefined) {
  const {
    "data-table": rootC,
    "data-table-bar": barC,
    "data-table-bar-sort": barSortC,
    "data-table-cards": cardsC,
    "data-table-card": cardC,
    "data-table-card-head": cardHeadC,
    "data-table-card-title": cardTitleC,
    "data-table-card-lines": cardLinesC,
    "data-table-card-line": cardLineC,
    "data-table-group": groupC,
    "data-table-card-label": cardLabelC,
    "data-table-card-value": cardValueC,
    "data-table-empty": emptyC,
    "data-table-person": personC,
    "data-table-person-name": personNameC,
  } = classNames ?? {};
  return {
    root: cn(dataTableSheet.root, rootC, className),
    bar: cn(dataTableSheet.bar, barC),
    barSort: cn(dataTableSheet.barSort, barSortC),
    cards: cn(dataTableSheet.cards, cardsC),
    card: cn(dataTableSheet.card, cardC),
    cardOn: cn(dataTableSheet.cardOn, cardC),
    cardHead: cn(dataTableSheet.cardHead, cardHeadC),
    cardTitle: cn(dataTableSheet.cardTitle, cardTitleC),
    cardLines: cn(dataTableSheet.cardLines, cardLinesC),
    cardLine: cn(dataTableSheet.cardLine, cardLineC),
    group: cn(dataTableSheet.group, groupC),
    cardLabel: cn(dataTableSheet.cardLabel, cardLabelC),
    cardValue: cn(dataTableSheet.cardValue, cardValueC),
    empty: cn(dataTableSheet.empty, emptyC),
    person: cn(dataTableSheet.person, personC),
    personName: cn(dataTableSheet.personName, personNameC),
  };
}
type Merged = ReturnType<typeof merged>;

export interface DataTableProps extends RootProps<View> {
  /** One per column: `{ key: "arr", label: "ARR", cell: "currency" }`. `key` is the field of each row the column reads. The phone draws a card per row from the columns' `priority`. */
  columns: TableColumn[];
  /** One object per row. The same rows can feed a chart, a stat and a table. */
  rows: Row[];
  /** The field of each row that names it, for selection and for React's keys. Default `key`; the keys `selected` holds are its values as text. A row without the field is named by its index in `rows`. */
  rowKey?: string;
  /** The column the rows are ordered by and which way, or `null` for the order they came in. */
  sort?: TableSort | null;
  /** Called with the new order when the sort Select or the direction button above the cards is pressed. */
  onSortChange?: (sort: TableSort | null) => void;
  /** A box on each card to tick it, and one above the cards for the rows on the page. */
  selectable?: boolean;
  /** The keys of the ticked rows. Rows on other pages stay ticked. */
  selected?: string[];
  /** Called with the keys ticked after a press. */
  onSelectedChange?: (selected: string[]) => void;
  /** Rows a page, with a Pagination under the cards when there are more rows than that. 0 shows every row. */
  pageSize?: number;
  /** How many rows there are in all, when `rows` holds only the page on show (a list the server pages and sorts). The table then draws exactly the rows it is given, never sorts or slices them, and only reports `onSortChange` and `onPageChange`. Left out, `rows` is every row and the table sorts and pages them itself. */
  total?: number;
  /** An ISO 4217 code for the currency columns that name none in their `format` (default USD). */
  currency?: string;
  /** Draws a value yourself: called with the column and the row, it returns what goes in that place on the card. Returning `undefined` keeps the column's own. */
  renderCell?: (column: TableColumn, row: Row) => ReactNode;
  /** Draws a row's actions (a button, a menu) at the end of the card's head: called with the row. */
  renderActions?: (row: Row) => ReactNode;
  /** The field of each row that groups it: cards that share its value sit under one heading (the value, and its count of rows), groups in the order their first card appears. The rows on the page are grouped, so with `total` (server paging) send them in group order. Left out, no headings. */
  groupBy?: string;
  /** Draws a group's heading yourself: called with the group's value (text; "" for rows with none) and its rows, it returns what goes in the heading. Returning `undefined` keeps the value and its count. */
  renderGroup?: (group: string, rows: Row[]) => ReactNode;
  /** A card was tapped. Called with the row's key and the row. */
  onRowPress?: (key: string, row: Row) => void;
  /** The keys of the cards that show every column, not only the card's own few. A card with columns it does not show has a button for it. */
  expanded?: string[];
  /** Called with the keys expanded after the button on a card is pressed. */
  onExpandedChange?: (expanded: string[]) => void;
  /** The page on show, counted from 1. Sorting goes back to page 1. */
  page?: number;
  /** Called with the page (from 1) a press, or a new sort, goes to. */
  onPageChange?: (page: number) => void;
  /** Grey cards in place of the rows, from the kit's Skeleton. */
  loading?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** What the table is: the list's accessible name. */
  label: string;
  /** Classes per part, merged over each part's own (through Uniwind): `{ "data-table-card": "…", "data-table-bar": "…" }`. */
  classNames?: SlotClasses;
  /** The built-in text, by key: the empty title, the tick boxes' names, what a screen reader hears for a trend or a meter in a card, and the blank value's dash. */
  strings?: Partial<KitStrings["data-table"]>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

interface CellContext {
  tk: ChartTokens;
  /** The row's name, for a screen reader: "Northwind Logistics, Seats used". */
  name: string;
  /** The words a format writes: `unavailable` is what a value that is not there says. */
  words: FormatWords;
  /** The locale numbers and dates are written in, and the currency a column with none of its own uses. */
  locale: string;
  currency?: string;
  /** A part's `testID`: the product's, or the kit's `data-table.<part>`. */
  id: (part: string) => string;
  /** The sheet's classes, the product's merged in. */
  k: Merged;
  /** The accessible name of a trend in a card. */
  trendLabel: (column: string, values: string) => string;
  /** The accessible name of a meter in a card. */
  progressLabel: (column: string) => string;
}

/** What each cell type draws, one entry per type. Text comes back as a string, which the card sets in its own type; a component comes back as itself. */
const CELLS: Record<CellType, (v: unknown, c: TableColumn, row: Row, x: CellContext) => ReactNode> = {
  text: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  number: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  currency: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  percent: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  date: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  delta: (v, c, _row, x) => (typeof v === "number" && Number.isFinite(v) ? <Delta value={v} inverse={c.inverse} format={c.format} size="sm" /> : x.words.unavailable),
  badge: (v, c, _row, x) => (isBlank(v) ? x.words.unavailable : <Tag label={String(v)} tone={c.tones?.[String(v)] ?? "neutral"} size="sm" />),
  tag: (v, _c, _row, x) => (isBlank(v) ? x.words.unavailable : <Tag label={String(v)} size="sm" />),
  avatar: (v, _c, _row, x) =>
    isBlank(v) ? (
      x.words.unavailable
    ) : (
      <View testID={x.id("person")} {...slotProps("data-table-person")} className={x.k.person}>
        <Avatar name={String(v)} size="xs" identity={identityOf(String(v))} />
        <Text testID={x.id("personName")} {...slotProps("data-table-person-name")} numberOfLines={1} className={x.k.personName}>{String(v)}</Text>
      </View>
    ),
  // A trend is a list of numbers; its colour says which way it went (the loss colour when the last point is below the first).
  sparkline: (v, c, _row, x) =>
    Array.isArray(v) && v.length ? <Sparkline data={sparkRows(v)} y="v" width={x.tk.table.sparkW} height={x.tk.table.sparkH} area tone={trendTone(v)} label={x.trendLabel(c.label, v.join(", "))} /> : x.words.unavailable,
  progress: (v, c, _row, x) => <Meter value={typeof v === "number" ? v : NaN} kind={c.kind ?? "score"} compact label={x.progressLabel(c.label)} />,
};

const NONE: string[] = [];
/** The sort bar's "As listed" row: its value is one no column key can be (a key is an identifier), as on the web. */
const AS_LISTED = " as listed";

/**
 * Data in, cards out: a card per row, the title column beside its box and a badge, then a label and value line for the columns after it. Sorting,
 * ticking and paging are its own, and each reports its change. The web's `DataTable` draws the same cards in a narrow box.
 */
export function DataTable({ columns, rows, rowKey = "key", sort, onSortChange, selectable = false, selected, onSelectedChange, pageSize = 0, total, currency, renderCell, renderActions, onRowPress, groupBy, renderGroup, expanded, onExpandedChange, page, onPageChange, loading = false, empty, emptyLine = "", label, classNames, strings, className, style, testID, ...rest }: DataTableProps) {
  const { t } = useTheme();
  const tk = useChartTokens();
  const str = useStrings("data-table", strings);
  const locale = useLocale();
  const id = (part: string) => partId(testID, "data-table", part);
  const k = merged(classNames, className);
  const formatWords: FormatWords = useMemo(() => ({ unavailable: str("unavailable"), points: ({ value }) => str("formatPoints", { value }), duration: ({ minutes, seconds }) => str("formatDuration", { minutes, seconds }) }), [str]);
  const [order, setOrder] = useControllable(sort, onSortChange);
  const [ticked, setTicked] = useControllable(selected, onSelectedChange);
  const [open, setOpen] = useControllable(expanded, onExpandedChange);
  const [at, setAt] = useControllable(page, onPageChange);
  const picked = ticked ?? NONE;
  const opened = open ?? NONE;
  // A server-paged list (`total`) is drawn as given; otherwise the table orders and pages every row itself.
  const manual = total !== undefined;
  const sorted = useMemo(() => (manual ? rows : sortRows(rows, columns, order, locale)), [manual, rows, columns, order, locale]);
  const rowTotal = manual ? total : sorted.length;
  const count = pageCountOf(rowTotal, pageSize);
  const current = clampPage(at ?? 1, count);
  const shown = pageSize > 0 && !manual ? sorted.slice((current - 1) * pageSize, current * pageSize) : sorted;
  const ids = rowIds(shown, rows, rowKey);
  const { all, some } = pickState(ids, picked);
  const layout = cardLayout(columns);
  const sortable = columns.filter(isSortable);
  const order$ = order ?? null;
  const change = (next: TableSort | null) => {
    setOrder(next);
    const c = next ? columns.find((x) => x.key === next.column) : undefined;
    announce(next && c ? str("announceSorted", { column: c.label, direction: str(next.direction === "asc" ? "ascending" : "descending") }) : str("announceUnsorted"));
    if (current !== 1) setAt(1);
  };
  // The rows arriving, and the rows running out, are said once.
  const seen = useRef({ loading, rows: shown.length });
  useEffect(() => {
    const was = seen.current;
    seen.current = { loading, rows: shown.length };
    if (loading) return;
    if (was.loading) announce(shown.length ? str("announceLoaded", { count: shown.length }) : str("announceEmpty"));
    else if (was.rows > 0 && shown.length === 0) announce(str("announceEmpty"));
  }, [loading, shown.length, str]);
  const pager = pageSize > 0 && rowTotal > pageSize ? <Pagination page={current} total={rowTotal} pageSize={pageSize} compact onPageChange={(n) => setAt(n)} /> : null;

  /** A cell's content: the product's own if `renderCell` drew it, else a string in the part's type or a component. */
  const content = (c: TableColumn, x: Row, name: string, text: string, numeric: boolean, one = false): ReactNode => {
    const own = renderCell?.(c, x);
    const out = own !== undefined ? own : CELLS[cellOf(c)](x[c.key], c, x, { tk, name, words: formatWords, locale, currency, id, k, trendLabel: (column, values) => str("trendCell", { name, column, values }), progressLabel: (column) => str("progressCell", { name, column }) });
    return typeof out === "string" ? <Text numberOfLines={one ? 1 : undefined} className={cn(numeric && dataTableSheet.num, text)}>{out}</Text> : out;
  };
  /** What a screen reader says for a value, as text. */
  const spoken = (c: TableColumn, v: unknown): string => {
    if (cellOf(c) === "sparkline") return Array.isArray(v) && v.length ? v.join(", ") : formatWords.unavailable;
    if (cellOf(c) === "progress") return typeof v === "number" && Number.isFinite(v) ? fmt("percent", v, formatWords, locale) : formatWords.unavailable;
    return cellText(c, v, formatWords, locale, currency);
  };

  // The bar holds the select-all box and the sort: with neither (no column sorts, rows that are not picked), there is no bar.
  const bar = !selectable && sortable.length === 0 ? null : (
    <View testID={id("bar")} {...slotProps("data-table-bar")} className={k.bar}>
      {selectable ? <Checkbox accessibilityLabel={str("selectAll")} checked={some ? "indeterminate" : all} onCheckedChange={() => setTicked(togglePage(ids, picked))} /> : null}
      {sortable.length === 0 ? null : (
        <>
          <View testID={id("barSort")} {...slotProps("data-table-bar-sort")} className={k.barSort}>
            <Select
              value={order$?.column ?? AS_LISTED}
              onValueChange={(key) => {
                const c = columns.find((x) => x.key === key);
                change(c ? { column: c.key, direction: firstDirection(c) } : null);
              }}
            >
              <SelectTrigger aria-label={str("sortBy")} title={str("sortBy")}>
                <SelectValue placeholder={str("sortBy")}>{sortable.find((c) => c.key === order$?.column)?.label ?? str("asListed")}</SelectValue>
              </SelectTrigger>
              <SelectContent title={str("sortBy")}>
                <SelectItem value={AS_LISTED}>{str("asListed")}</SelectItem>
                {sortable.map((c) => (
                  <SelectItem key={c.key} value={c.key}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </View>
          {order$ ? (
            <Button
              size="icon-sm"
              variant="secondary"
              className="rounded-control"
              accessibilityLabel={order$.direction === "asc" ? str("sortedAscending") : str("sortedDescending")}
              onPress={() => change({ ...order$, direction: order$.direction === "asc" ? "desc" : "asc" })}
            >
              <Icon name={order$.direction === "asc" ? "arrow-up" : "arrow-down"} />
            </Button>
          ) : null}
        </>
      )}
    </View>
  );

  /** One label and value line. Each is one stop for a screen reader ("Seats used: 86%"), unless the product drew the value itself. */
  const line = (c: TableColumn, x: Row, name: string) => {
    const custom = renderCell?.(c, x) !== undefined;
    return (
      <View key={c.key} testID={id("cardLine")} {...slotProps("data-table-card-line")} accessible={!custom} accessibilityLabel={custom ? undefined : str("cardLine", { label: c.label, value: spoken(c, x[c.key]) })} className={k.cardLine}>
        <Text testID={id("cardLabel")} {...slotProps("data-table-card-label")} numberOfLines={1} className={k.cardLabel}>{c.label}</Text>
        <View testID={id("cardValue")} {...slotProps("data-table-card-value")} className={k.cardValue}>{content(c, x, name, dataTableSheet.value, alignOf(c) === "end")}</View>
      </View>
    );
  };

  // The cards on the page under their group's heading, when the table groups by a field.
  const groups = groupBy ? groupRows(shown, groupBy) : null;
  const heading = (group: { value: string; rows: Row[] }) =>
    renderGroup?.(group.value, group.rows) ?? (
      <>
        <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={dataTableSheet.groupText}>{group.value || str("unavailable")}</Text>
        <Text maxFontSizeMultiplier={fontScale.content} className={dataTableSheet.groupCount}>{str("groupCount", { count: group.rows.length })}</Text>
      </>
    );

  let body: ReactNode;
  if (loading) {
    const title = `${t.table.loadCardWidthLg}px`;
    const lineW = `${t.table.loadCardWidthSm}px`;
    const height = `${t.table.loadHeight}px`;
    body = (
      <View testID={id("cards")} {...slotProps("data-table-cards")} accessibilityState={{ busy: true }} className={k.cards}>
        {Array.from({ length: pageSize > 0 ? Math.min(pageSize, 3) : 3 }, (_, i) => (
          <View key={i} testID={id("card")} {...slotProps("data-table-card")} className={k.card}>
            {i === 0 ? <Skeleton shape="line" width={title} height={height} label={str("loadingLines", { label })} /> : <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Skeleton shape="line" width={title} height={height} label={str("loadingLines", { label })} /></View>}
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Skeleton shape="line" width={lineW} height={height} label={str("loadingLines", { label })} /></View>
          </View>
        ))}
      </View>
    );
  } else if (shown.length === 0 || !layout) {
    body = (
      <View testID={id("empty")} {...slotProps("data-table-empty")} className={k.empty}>
        <Empty><EmptyHeader><EmptyMedia variant="icon"><Icon name="inbox" /></EmptyMedia><EmptyTitle>{empty ?? str("empty")}</EmptyTitle>{emptyLine ? <EmptyDescription>{emptyLine}</EmptyDescription> : null}</EmptyHeader></Empty>
      </View>
    );
  } else {
    body = (
      <View testID={id("cards")} {...slotProps("data-table-cards")} accessibilityRole="list" accessibilityLabel={label} className={k.cards}>
        {(groups ?? [{ value: "", rows: shown, at: shown.map((_, i) => i) }]).flatMap((group) => [
          ...(groups ? [<View key={`group-${group.value}`} testID={id("group")} {...slotProps("data-table-group")} accessibilityRole="header" className={k.group}>{heading(group)}</View>] : []),
          ...group.rows.map((x, j) => {
          const i = group.at[j]!;
          const key = ids[i]!;
          const ticks = picked.includes(key);
          const cardClass = ticks ? k.cardOn : k.card;
          const name = cellText(layout.title, x[layout.title.key], formatWords, locale, currency);
          const more = layout.hidden.length > 0;
          const shows = more && opened.includes(key);
          const title = <View testID={id("cardTitle")} {...slotProps("data-table-card-title")} className={k.cardTitle}>{content(layout.title, x, name, dataTableSheet.title, false, true)}</View>;
          const inner = (
            <>
              <View testID={id("cardHead")} {...slotProps("data-table-card-head")} className={k.cardHead}>
                {selectable ? <Checkbox accessibilityLabel={str("selectRow", { name })} checked={ticks} onCheckedChange={() => setTicked(toggleRow(key, picked))} /> : null}
                {onRowPress ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={() => onRowPress(key, x)} className={dataTableSheet.cardTitle}>
                    {title}
                  </Pressable>
                ) : (
                  title
                )}
                {layout.badge ? content(layout.badge, x, name, dataTableSheet.value, false) : null}
                {renderActions?.(x)}
                {more ? <Button
                  size="icon-sm"
                  variant="ghost"
                  className="rounded-control"
                  accessibilityLabel={str(shows ? "hideDetails" : "showDetails", { name })}
                  onPress={() => setOpen(toggleRow(key, opened))}
                >
                  <Icon name={shows ? "chevron-up" : "chevron-down"} />
                </Button> : null}
              </View>
              {layout.lines.length || shows ? (
                <View testID={id("cardLines")} {...slotProps("data-table-card-lines")} className={k.cardLines}>
                  {layout.lines.map((c) => line(c, x, name))}
                  {shows ? layout.hidden.map((c) => line(c, x, name)) : null}
                </View>
              ) : null}
            </>
          );
          return onRowPress ? (
            <Pressable key={key} testID={id("card")} {...slotProps("data-table-card")} accessible={false} onPress={() => onRowPress(key, x)} className={cardClass}>
              {inner}
            </Pressable>
          ) : (
            <View key={key} testID={id("card")} {...slotProps("data-table-card")} className={cardClass}>
              {inner}
            </View>
          );
          }),
        ])}
      </View>
    );
  }

  return (
    <View testID={id("root")} {...slotProps("data-table")} {...rootProps(rest)} className={k.root} style={style}>
      {bar}
      {body}
      {pager}
    </View>
  );
}
