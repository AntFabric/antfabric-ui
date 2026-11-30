import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { dataTableSpec, defineVariants, useControllable, useLocale, useStrings, type KitStrings } from "@antfabric/ui-core";
import {
  alignOf,
  ariaSort,
  cardLayout,
  cellOf,
  cellText,
  clampPage,
  firstDirection,
  groupRows,
  identityOf,
  isBlank,
  isSortable,
  nextSort,
  pageCountOf,
  pickState,
  rowIds,
  sortRows,
  sparkRows,
  togglePage,
  toggleRow,
  trendTone,
  type CardLayout,
  type CellTone,
  type CellType,
  type FormatWords,
  type Row,
  type TableColumn,
  type TableSort,
} from "@antfabric/ui-core/chart";
import { t } from "../../tokens";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { cn } from "../../lib/utils";
import { useChartTokens, type ChartTokens } from "../../data/theme";
import { Button } from "../actions/button";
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
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type { CellTone, CellType, TableColumn, TableSort };

/** What a table does when its own box is too narrow for the grid: scroll it sideways, or draw a card per row. */
export type DataTableNarrow = "scroll" | "cards";

/** The part names a `classNames` entry is keyed by: the pattern's own, and the `Table` parts it draws. */
export type DataTableSlot = keyof typeof dataTableSpec.slots | "table-container" | "table" | "table-row" | "table-head" | "table-cell" | "table-sort" | "table-sort-icon";

const dataTable = defineVariants(dataTableSpec, { merge: cn });
type Classes = ReturnType<typeof dataTable>;
type SlotClasses = Partial<Record<DataTableSlot, string>>;

/** The pattern's classes with the product's `classNames` merged over each part's own, so a part reads one string. */
function merged(c: Classes, classNames?: SlotClasses): Classes {
  const out: Record<string, string> = {};
  for (const [slot, value] of Object.entries(c)) out[slot] = cn(value, classNames?.[slot as DataTableSlot]);
  return out as Classes;
}

export interface DataTableProps extends Omit<ComponentProps<"div">, "children"> {
  /** One per column, left to right: `{ key: "arr", label: "ARR", cell: "currency" }`. `key` is the field of each row the column reads. */
  columns: TableColumn[];
  /** One object per row. The same rows can feed a chart, a stat and a table. */
  rows: Row[];
  /** The field of each row that names it, for selection and for React's keys. Default `key`; the keys `selected` holds are its values as text. A row without the field is named by its index in `rows`. */
  rowKey?: string;
  /** The column the rows are ordered by and which way, or `null` for the order they came in. */
  sort?: TableSort | null;
  /** Called with the new order when a header is pressed: the first press sorts (biggest first for a number or a date), the second reverses it, the third clears it. */
  onSortChange?: (sort: TableSort | null) => void;
  /** A box before each row to tick it, and one in the header for the rows on the page. */
  selectable?: boolean;
  /** The keys of the ticked rows. Rows on other pages stay ticked. */
  selected?: string[];
  /** Called with the keys ticked after a press. */
  onSelectedChange?: (selected: string[]) => void;
  /** Rows a page, with a Pagination under the table when there are more rows than that. 0 shows every row. */
  pageSize?: number;
  /** How many rows there are in all, when `rows` holds only the page on show (a list the server pages and sorts). The table then draws exactly the rows it is given, never sorts or slices them, and only reports `onSortChange` and `onPageChange`. Left out, `rows` is every row and the table sorts and pages them itself. */
  total?: number;
  /** An ISO 4217 code for the currency columns that name none in their `format` (default USD). */
  currency?: string;
  /** The most px the table is tall: the rows scroll under the sticky header past that. Left out, the table is as tall as its rows. */
  maxHeight?: number;
  /** Draws a cell yourself: called with the column and the row, it returns what goes in the cell. Returning `undefined` keeps the column's own cell. */
  renderCell?: (column: TableColumn, row: Row) => ReactNode;
  /** Draws a row's actions (a menu, a button) in a last column: called with the row. Returning `undefined` or `null` leaves the cell empty. */
  renderActions?: (row: Row) => ReactNode;
  /** The field of each row that groups it: rows that share its value sit under one heading row (the value, and its count of rows), groups in the order their first row appears. The rows on the page are grouped, so with `total` (server paging) send them in group order. Left out, no headings. */
  groupBy?: string;
  /** Draws a group's heading yourself: called with the group's value (text; "" for rows with none) and its rows, it returns what goes in the heading. Returning `undefined` keeps the value and its count. */
  renderGroup?: (group: string, rows: Row[]) => ReactNode;
  /** A row was clicked: its first cell is a button, and a click on the row elsewhere does the same, except on a box, a button or any control inside it. Called with the row's key, the row and the click event. */
  onRowClick?: (key: string, row: Row, event: MouseEvent<HTMLElement>) => void;
  /** The page on show, counted from 1. Sorting goes back to page 1. */
  page?: number;
  /** Called with the page (from 1) a press, or a new sort, goes to. */
  onPageChange?: (page: number) => void;
  /** Grey lines in place of the rows, from the kit's Skeleton. */
  loading?: boolean;
  /** The title of the empty state when there are no rows. */
  empty?: string;
  /** One sentence under it: what to do about it. */
  emptyLine?: string;
  /** Shorter rows: 36px, for a table that is mostly data. */
  dense?: boolean;
  /** When the table's own box is narrower than `table.cardsBreakpoint` (600px): `scroll` keeps the grid and scrolls it sideways, `cards` draws the phone's card per row (the title column, its badge and actions, then a label and value line for each other column) with a sort bar above. Measured on the table's box, not the window. */
  narrow?: DataTableNarrow;
  /** What the table is: its caption, and the scroll region's accessible name. */
  label: string;
  /** Classes per part, merged over each part's own: `{ "data-table-bar": "…", "table-head": "…" }`. */
  classNames?: SlotClasses;
  /** The built-in text, by key: the empty title, the tick boxes' names, what a screen reader hears for a trend or a meter in a cell, and the blank cell's dash. */
  strings?: Partial<KitStrings["data-table"]>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** What each cell type draws, one entry per type. A new type is one entry here and one in the docs. */
interface CellContext {
  /** The pattern's classes, the product's merged in. */
  m: Classes;
  tk: ChartTokens;
  /** The row's name, for a screen reader: "Northwind Logistics, Seats used". */
  name: string;
  /** The words a format writes: `unavailable` is what a cell with no value says. */
  words: FormatWords;
  /** The locale numbers and dates are written in, and the currency a column with none of its own uses. */
  locale: string;
  currency?: string;
  /** The accessible name of a trend in a cell. */
  trendLabel: (column: string, values: string) => string;
  /** The accessible name of a meter in a cell. */
  progressLabel: (column: string) => string;
}

const CELLS: Record<CellType, (v: unknown, c: TableColumn, row: Row, x: CellContext) => ReactNode> = {
  text: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  number: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  currency: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  percent: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  date: (v, c, _row, x) => cellText(c, v, x.words, x.locale, x.currency),
  delta: (v, c, _row, x) => (typeof v === "number" && Number.isFinite(v) ? <Delta value={v} inverse={c.inverse} format={c.format} size="sm" /> : x.words.unavailable),
  badge: (v, c, _row, x) => (isBlank(v) ? x.words.unavailable : <Tag tone={c.tones?.[String(v)] ?? "neutral"} size="sm">{String(v)}</Tag>),
  tag: (v, _c, _row, x) => (isBlank(v) ? x.words.unavailable : <Tag size="sm">{String(v)}</Tag>),
  avatar: (v, _c, _row, x) => {
    if (isBlank(v)) return x.words.unavailable;
    const { "data-table-person": personClass, "data-table-person-name": nameClass } = x.m;
    return (
      <span data-slot="data-table-person" className={personClass}>
        <Avatar name={String(v)} size="xs" identity={identityOf(String(v))} />
        <span data-slot="data-table-person-name" title={String(v)} className={nameClass}>
          {String(v)}
        </span>
      </span>
    );
  },
  // A trend is a list of numbers; its colour says which way it went (the loss colour when the last point is below the first).
  sparkline: (v, c, _row, x) =>
    Array.isArray(v) && v.length ? <Sparkline data={sparkRows(v)} y="v" width="21" height="6.5" area tone={trendTone(v)} label={x.trendLabel(c.label, v.join(", "))} /> : x.words.unavailable,
  progress: (v, c, _row, x) => <Meter value={typeof v === "number" ? v : NaN} kind={c.kind ?? "score"} compact label={x.progressLabel(c.label)} />,
};

export interface DataTableContentProps extends ComponentProps<"div"> {
  /** What the cell holds: text, a Tag, a Delta, a control. */
  children?: ReactNode;
  /** Which side the content sits on: `end` for a figure (and in tabular figures). */
  align?: "start" | "end";
  /** Draws it in the strong ink at medium weight: the column that names the row. */
  emphasis?: boolean;
  /** The widest px the content is: a text longer than it is cut with an ellipsis, and its whole text is the title. */
  maxWidth?: number;
  /** Wraps a text longer than `maxWidth` onto more lines instead of cutting it. */
  wrap?: boolean;
  /** Classes per part (`data-table-content`, `data-table-emphasis`, `data-table-cut`, `data-table-wrap`), merged over each part's own. */
  classNames?: Partial<Record<"data-table-content" | "data-table-emphasis" | "data-table-cut" | "data-table-wrap", string>>;
  /** Classes over the content's box, merged over its own. */
  className?: string;
}

/**
 * A cell's content, set to its column's side (a Delta or a Tag is a block, so the side is the wrapper's). A column with a `maxWidth` cuts a
 * long text with an ellipsis (or wraps it, with `wrap`) and keeps the whole text as the cell's `title`. A column with `emphasis` draws it as the
 * `data-table-emphasis` part: the strong ink at medium weight.
 */
export function DataTableContent({ align = "start", emphasis = false, maxWidth, wrap = false, classNames, className, style, children, ...props }: DataTableContentProps) {
  const { "data-table-content": contentClass, "data-table-emphasis": emphasisClass, "data-table-cut": cutClass, "data-table-wrap": wrapClass } = merged(dataTable({ align }), classNames);
  const bound = maxWidth !== undefined;
  return (
    <div data-slot={emphasis ? "data-table-emphasis" : "data-table-content"} {...props} className={cn(emphasis ? emphasisClass : contentClass, className)} style={bound ? { maxWidth, ...style } : style}>
      {bound && typeof children === "string" ? (
        <span data-slot={wrap ? "data-table-wrap" : "data-table-cut"} title={children} className={wrap ? wrapClass : cutClass}>
          {children}
        </span>
      ) : (
        children
      )}
    </div>
  );
}

/** The first cell of a pressable row: its text is a button, so the row is reachable by keyboard and named. */
function RowLink({ children, onClick, m }: { children: ReactNode; onClick: (event: MouseEvent<HTMLElement>) => void; m: Classes }) {
  const { "data-table-link": linkClass } = m;
  return (
    <button type="button" data-slot="data-table-link" onClick={(event) => onClick(event)} className={linkClass}>
      {children}
    </button>
  );
}

/** A lone checkbox in a target: the label around it makes the whole box a press on the checkbox, as 1.2's label-less checkbox was a 24px target. */
function Tick({ name, checked, onToggle, m }: { name: string; checked: boolean | "indeterminate"; onToggle: () => void; m: Classes }) {
  const { "data-table-check": checkClass } = m;
  return (
    <label data-slot="data-table-check" className={checkClass}>
      <Checkbox aria-label={name} checked={checked} onCheckedChange={() => onToggle()} />
    </label>
  );
}

/** A click that lands on a control inside the row (a box, a button, a link, a switch, a combobox) is that control's, not the row's. */
const INSIDE = "button, a, input, label, select, textarea, [role='checkbox'], [role='button'], [role='switch'], [role='combobox']";

/** Memoised: a row draws again only when its own props change, so a table of hundreds of rows does not redraw them all for a parent's update. */
const BodyRow = memo(function BodyRow({ row: data, id, columns, selectable, on, last, name, tk, locale, currency, actions, renderCell, renderActions, onRowClick, onToggle, m, parts, strings }: BodyRowProps) {
  const s = useStrings("data-table", strings);
  const formatWords: FormatWords = useMemo(() => ({ unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) }), [s]);
  const { "data-table-actions": actionsClass } = m;
  const press = onRowClick ? (event: MouseEvent<HTMLElement>) => onRowClick(id, data, event) : undefined;
  const click = press
    ? (e: MouseEvent<HTMLElement>) => {
        if (!(e.target as HTMLElement).closest(INSIDE)) press(e);
      }
    : undefined;
  return (
    <TableRow selected={on} last={last} onClick={click} className={cn(press && "cursor-pointer", parts.row)}>
      {selectable ? (
        <TableCell check className={parts.cell}>
          <Tick name={s("selectRow", { name })} checked={on} onToggle={() => onToggle(id)} m={m} />
        </TableCell>
      ) : null}
      {columns.map((col, i) => {
        const own = renderCell?.(col, data);
        const out = own !== undefined ? own : CELLS[cellOf(col)](data[col.key], col, data, { m, tk, name, words: formatWords, locale, currency, trendLabel: (column, values) => s("trendCell", { name, column, values }), progressLabel: (column) => s("progressCell", { name, column }) });
        const content = press && i === 0 ? <RowLink onClick={press} m={m}>{out}</RowLink> : out;
        return (
          <TableCell key={col.key} align={alignOf(col)} wrap={col.wrap} className={parts.cell} style={col.width !== undefined ? { width: col.width } : undefined}>
            <DataTableContent align={alignOf(col)} emphasis={col.emphasis} maxWidth={col.maxWidth} wrap={col.wrap} classNames={parts.content}>{content}</DataTableContent>
          </TableCell>
        );
      })}
      {actions ? (
        <TableCell align="end" className={parts.cell}>
          <div data-slot="data-table-actions" className={actionsClass}>{renderActions?.(data)}</div>
        </TableCell>
      ) : null}
    </TableRow>
  );
});

interface BodyRowProps {
  row: Row;
  id: string;
  columns: TableColumn[];
  selectable: boolean;
  on: boolean;
  last: boolean;
  name: string;
  tk: ChartTokens;
  locale: string;
  currency?: string;
  actions: boolean;
  renderCell?: (column: TableColumn, row: Row) => ReactNode;
  renderActions?: (row: Row) => ReactNode;
  onRowClick?: (key: string, row: Row, event: MouseEvent<HTMLElement>) => void;
  onToggle: (id: string) => void;
  m: Classes;
  /** The product's classes for the Table parts a row draws, and for the content box in its cells. */
  parts: { row?: string; cell?: string; content: SlotClasses };
  strings?: Partial<KitStrings["data-table"]>;
}

interface CardProps {
  row: Row;
  id: string;
  layout: CardLayout;
  /** The columns drawn as label and value lines: the card's own, then the rest (the web has no details button, so it shows them all). */
  lines: TableColumn[];
  selectable: boolean;
  on: boolean;
  name: string;
  tk: ChartTokens;
  locale: string;
  currency?: string;
  renderCell?: (column: TableColumn, row: Row) => ReactNode;
  renderActions?: (row: Row) => ReactNode;
  onRowClick?: (key: string, row: Row, event: MouseEvent<HTMLElement>) => void;
  onToggle: (id: string) => void;
  /** The pattern's classes for a column's side, the product's merged in. */
  classes: (align: "start" | "end") => Classes;
  strings?: Partial<KitStrings["data-table"]>;
}

/**
 * One row as a card, for a table drawn with `narrow="cards"` in a narrow box: the phone's card (core's `cardLayout`), in the web's type. The
 * title is a button when the row is pressable, and a click anywhere on the card does the same, except on a control inside it.
 */
const Card = memo(function Card({ row: data, id, layout, lines, selectable, on, name, tk, locale, currency, renderCell, renderActions, onRowClick, onToggle, classes, strings }: CardProps) {
  const s = useStrings("data-table", strings);
  const formatWords: FormatWords = useMemo(() => ({ unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) }), [s]);
  const m = classes("start");
  const { "data-table-card": cardClass, "data-table-card-head": headClass, "data-table-card-title": titleClass, "data-table-card-aside": asideClass, "data-table-card-text": textClass, "data-table-card-lines": linesClass } = m;
  const press = onRowClick ? (event: MouseEvent<HTMLElement>) => onRowClick(id, data, event) : undefined;
  const click = press
    ? (e: MouseEvent<HTMLElement>) => {
        if (!(e.target as HTMLElement).closest(INSIDE)) press(e);
      }
    : undefined;
  const value = (col: TableColumn): ReactNode => {
    const own = renderCell?.(col, data);
    return own !== undefined ? own : CELLS[cellOf(col)](data[col.key], col, data, { m, tk, name, words: formatWords, locale, currency, trendLabel: (column, values) => s("trendCell", { name, column, values }), progressLabel: (column) => s("progressCell", { name, column }) });
  };
  const head = value(layout.title);
  const title = typeof head === "string" ? <span data-slot="data-table-card-text" title={head} className={textClass}>{head}</span> : head;
  return (
    <div role="listitem" data-slot="data-table-card" data-state={on ? "selected" : undefined} onClick={click} className={cn(cardClass, press && "cursor-pointer")}>
      <div data-slot="data-table-card-head" className={headClass}>
        {selectable ? <Tick name={s("selectRow", { name })} checked={on} onToggle={() => onToggle(id)} m={m} /> : null}
        <div data-slot="data-table-card-title" className={titleClass}>
          {press ? <RowLink onClick={press} m={m}>{title}</RowLink> : title}
        </div>
        {layout.badge ? <div data-slot="data-table-card-aside" className={asideClass}>{value(layout.badge)}</div> : null}
        {renderActions ? <div data-slot="data-table-card-aside" className={asideClass}>{renderActions(data)}</div> : null}
      </div>
      {lines.length ? (
        <dl data-slot="data-table-card-lines" className={linesClass}>
          {lines.map((col) => {
            const { "data-table-card-line": lineClass, "data-table-card-label": labelClass, "data-table-card-value": valueClass } = classes(alignOf(col));
            return (
              <div key={col.key} data-slot="data-table-card-line" className={lineClass}>
                <dt data-slot="data-table-card-label" className={labelClass}>{col.label}</dt>
                <dd data-slot="data-table-card-value" className={valueClass}>{value(col)}</dd>
              </div>
            );
          })}
        </dl>
      ) : null}
    </div>
  );
});

/** Until the table has measured its box, a table that may draw cards draws them: they fit any width, the grid does not. */
function useCards(narrow: DataTableNarrow, below: number, root: RefObject<HTMLDivElement | null>): boolean {
  const [cards, setCards] = useState(true);
  useLayoutEffect(() => {
    const el = root.current;
    if (narrow !== "cards" || !el) return;
    // A box with no width (not laid out yet, or hidden) keeps what it drew.
    const fit = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setCards(width < below);
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, [narrow, below, root]);
  return narrow === "cards" && cards;
}

const NONE: string[] = [];
/** The sort bar's "As listed" row: a Select row's value is never empty, so it carries one no column key can be (a key is an identifier). */
const AS_LISTED = " as listed";

/**
 * Data in, a table out: the grid of `Table`'s parts on the web and the desktop, or a card per row when the box is narrow. Sorting, ticking rows
 * and paging are its own, and each reports its change.
 *
 *   <DataTable label="Accounts" columns={columns} rows={rows} sort={sort} onSortChange={setSort} pageSize={20} />
 */
export function DataTable({
  columns,
  rows,
  rowKey = "key",
  sort,
  onSortChange,
  selectable = false,
  selected,
  onSelectedChange,
  pageSize = 0,
  total,
  currency,
  maxHeight,
  renderCell,
  renderActions,
  onRowClick,
  groupBy,
  renderGroup,
  page,
  onPageChange,
  loading = false,
  empty,
  emptyLine = "",
  dense = false,
  narrow = "scroll",
  label,
  classNames,
  strings,
  className,
  style,
  ref: outer,
  ...rest
}: DataTableProps) {
  const s = useStrings("data-table", strings);
  const locale = useLocale();
  const formatWords: FormatWords = useMemo(() => ({ unavailable: s("unavailable"), points: ({ value }) => s("formatPoints", { value }), duration: ({ minutes, seconds }) => s("formatDuration", { minutes, seconds }) }), [s]);
  const tk = useChartTokens();
  // The root is measured (`narrow="cards"`) and is also the product's `ref`.
  const node = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (el: HTMLDivElement | null) => {
      node.current = el;
      if (typeof outer === "function") return outer(el);
      if (outer) (outer as RefObject<HTMLDivElement | null>).current = el;
    },
    [outer],
  );
  const asCards = useCards(narrow, tk.table.cardsBreakpoint, node);
  const [order, setOrder] = useControllable(sort, onSortChange);
  const [ticked, setTicked] = useControllable(selected, onSelectedChange);
  const [at, setAt] = useControllable(page, onPageChange);
  const picked = ticked ?? NONE;
  const classes = (align: "start" | "end" = "start") => merged(dataTable({ align, narrow: asCards ? "cards" : "scroll" }), classNames);
  const m = classes("start");
  const {
    "data-table": rootSlotClass,
    "data-table-bar": barClass,
    "data-table-bar-sort": barSortClass,
    "data-table-cards": cardsClass,
    "data-table-card": cardClass,
    "data-table-empty": emptyClass,
    "data-table-group": groupClass,
    "data-table-group-count": groupCountClass,
  } = m;
  // The Table parts the grid draws take the product's classes by their own slots.
  const { "table-container": containerClass, table: tableClass, "table-row": rowClass, "table-head": headClass, "table-cell": cellClass } = classNames ?? {};
  const parts = { row: rowClass, cell: cellClass, content: classNames ?? {} };
  // A server-paged list (`total`) is drawn as given; otherwise the table orders and pages every row itself.
  const manual = total !== undefined;
  const sorted = useMemo(() => (manual ? rows : sortRows(rows, columns, order, locale)), [manual, rows, columns, order, locale]);
  const rowTotal = manual ? total : sorted.length;
  const count = pageCountOf(rowTotal, pageSize);
  const current = clampPage(at ?? 1, count);
  const shown = pageSize > 0 && !manual ? sorted.slice((current - 1) * pageSize, current * pageSize) : sorted;
  const ids = rowIds(shown, rows, rowKey);
  const { all, some } = pickState(ids, picked);
  const lead = columns[0];
  const actions = renderActions !== undefined;
  const wide = columns.length + (selectable ? 1 : 0) + (actions ? 1 : 0);
  // `table.headRadius` rounds the header row's two ends: the first header cell's start corners, the last's end corners. At 0 (the default)
  // nothing is added, so a table drawn without it is drawn exactly as before.
  const rounded = tk.table.headRadius > 0;
  const ends = (i: number): CSSProperties | undefined =>
    rounded
      ? {
          ...(i === 0 && { borderStartStartRadius: t.table.headRadius, borderEndStartRadius: t.table.headRadius }),
          ...(i === wide - 1 && { borderStartEndRadius: t.table.headRadius, borderEndEndRadius: t.table.headRadius }),
        }
      : undefined;
  const firstColumn = selectable ? 1 : 0;
  const change = (next: TableSort | null) => {
    setOrder(next);
    const col = next ? columns.find((x) => x.key === next.column) : undefined;
    announce(next && col ? s("announceSorted", { column: col.label, direction: s(next.direction === "asc" ? "ascending" : "descending") }) : s("announceUnsorted"));
    if (current !== 1) setAt(1);
  };
  const press = (col: TableColumn) => change(nextSort(col, order));
  // The card's columns, once per set of columns, so a memoised card is not drawn again for a parent's update.
  const layout = useMemo(() => (asCards ? cardLayout(columns) : null), [asCards, columns]);
  const lines = useMemo(() => (layout ? [...layout.lines, ...layout.hidden] : []), [layout]);
  // Rows are ticked through the latest selection, so a row's toggle keeps one identity and a memoised row is not redrawn by it.
  const latest = useRef({ picked, setTicked });
  latest.current = { picked, setTicked };
  const toggle = useCallback((id: string) => latest.current.setTicked(toggleRow(id, latest.current.picked)), []);
  // The rows arriving, and the rows running out, are said once: a reader on a sort button or a filter hears nothing change otherwise.
  const seen = useRef({ loading, rows: shown.length });
  useEffect(() => {
    const was = seen.current;
    seen.current = { loading, rows: shown.length };
    if (loading) return;
    if (was.loading) announce(shown.length ? s("announceLoaded", { count: shown.length }) : s("announceEmpty"));
    else if (was.rows > 0 && shown.length === 0) announce(s("announceEmpty"));
  }, [loading, shown.length, s]);
  const pager = pageSize > 0 && rowTotal > pageSize ? <Pagination page={current} total={rowTotal} pageSize={pageSize} compact={asCards} onPageChange={(n) => setAt(n)} /> : null;
  const rootClass = cn(rootSlotClass, className);
  // The rows on the page under their group's heading, when the table groups by a field.
  const groups = groupBy ? groupRows(shown, groupBy) : null;
  const heading = (group: { value: string; rows: Row[] }) =>
    renderGroup?.(group.value, group.rows) ?? (
      <>
        {group.value || s("unavailable")}
        <span data-slot="data-table-group-count" className={groupCountClass}>
          {s("groupCount", { count: group.rows.length })}
        </span>
      </>
    );
  const emptyState = (
    <Empty compact>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="inbox" />
        </EmptyMedia>
        <EmptyTitle>{empty ?? s("empty")}</EmptyTitle>
        {emptyLine ? <EmptyDescription>{emptyLine}</EmptyDescription> : null}
      </EmptyHeader>
    </Empty>
  );

  if (asCards) {
    const sortable = columns.filter(isSortable);
    // The sort bar the phone has: a Select of the sortable columns, and a button that reverses the order once there is one.
    const bar =
      sortable.length > 0 || selectable ? (
        <div data-slot="data-table-bar" className={barClass}>
          {selectable ? <Tick name={s("selectAll")} checked={some ? "indeterminate" : all} onToggle={() => setTicked(togglePage(ids, picked))} m={m} /> : null}
          {sortable.length > 0 ? (
            <div data-slot="data-table-bar-sort" className={barSortClass}>
              <Select
                value={order?.column ?? AS_LISTED}
                onValueChange={(key) => {
                  const col = columns.find((x) => x.key === key);
                  change(col ? { column: col.key, direction: firstDirection(col) } : null);
                }}
              >
                <SelectTrigger size="sm" aria-label={s("sortBy")}>
                  <SelectValue placeholder={s("sortBy")}>{sortable.find((col) => col.key === order?.column)?.label ?? s("asListed")}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AS_LISTED}>{s("asListed")}</SelectItem>
                  {sortable.map((col) => (
                    <SelectItem key={col.key} value={col.key}>
                      {col.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          {sortable.length > 0 && order ? (
            <Button
              size="icon-sm"
              variant="secondary"
              className="rounded-control"
              aria-label={order.direction === "asc" ? s("sortedAscending") : s("sortedDescending")}
              onClick={() => change({ ...order, direction: order.direction === "asc" ? "desc" : "asc" })}
            >
              <Icon name={order.direction === "asc" ? "arrow-up" : "arrow-down"} />
            </Button>
          ) : null}
        </div>
      ) : null;
    let body: ReactNode;
    if (loading) {
      body = (
        <div data-slot="data-table-cards" role="list" aria-label={label} aria-busy className={cardsClass}>
          {Array.from({ length: pageSize > 0 ? Math.min(pageSize, 3) : 3 }, (_, i) => {
            const titleLine = <Skeleton shape="line" width={t.table.loadCardWidthLg} height={t.table.loadHeight} label={s("loadingLines", { label })} />;
            return (
              <div key={i} role="listitem" data-slot="data-table-card" className={cardClass}>
                {i === 0 ? titleLine : <span aria-hidden>{titleLine}</span>}
                <span aria-hidden>
                  <Skeleton shape="line" width={t.table.loadCardWidthSm} height={t.table.loadHeight} label={s("loadingLines", { label })} />
                </span>
              </div>
            );
          })}
        </div>
      );
    } else if (shown.length === 0 || !layout) {
      body = (
        <div data-slot="data-table-empty" className={emptyClass}>
          {emptyState}
        </div>
      );
    } else {
      body = (
        <div data-slot="data-table-cards" role="list" aria-label={label} className={cardsClass}>
          {(groups ?? [{ value: "", rows: shown, at: shown.map((_, i) => i) }]).flatMap((group) => [
            ...(groups ? [<div key={`group-${group.value}`} data-slot="data-table-group" role="presentation" className={groupClass}>{heading(group)}</div>] : []),
            ...group.rows.map((x, j) => {
              const i = group.at[j]!;
              return (
                <Card
                  key={ids[i]}
                  row={x}
                  id={ids[i]!}
                  layout={layout}
                  lines={lines}
                  selectable={selectable}
                  on={picked.includes(ids[i]!)}
                  name={cellText(layout.title, x[layout.title.key], formatWords, locale, currency)}
                  tk={tk}
                  locale={locale}
                  currency={currency}
                  renderCell={renderCell}
                  renderActions={renderActions}
                  onRowClick={onRowClick}
                  onToggle={toggle}
                  classes={classes}
                  strings={strings}
                />
              );
            }),
          ])}
        </div>
      );
    }
    return (
      <div data-slot="data-table" {...rest} ref={setRoot} className={rootClass} style={style}>
        {bar}
        {body}
        {pager}
      </div>
    );
  }

  return (
    <div data-slot="data-table" {...rest} ref={setRoot} className={rootClass} style={style}>
      <Table label={label} dense={dense} maxHeight={maxHeight} aria-busy={loading} containerClassName={containerClass} className={tableClass}>
        <TableCaption className="sr-only">{label}</TableCaption>
        <TableHeader>
          <TableRow className={rowClass}>
            {selectable ? (
              <TableHead check style={ends(0)} className={headClass}>
                <Tick name={s("selectAll")} checked={some ? "indeterminate" : all} onToggle={() => setTicked(togglePage(ids, picked))} m={m} />
              </TableHead>
            ) : null}
            {columns.map((col, i) => {
              const sortable = isSortable(col);
              const aria = sortable ? ariaSort(col, order ?? null) : undefined;
              return (
                <TableHead
                  key={col.key}
                  align={alignOf(col)}
                  sort={sortable ? (aria === "ascending" ? "asc" : aria === "descending" ? "desc" : "none") : undefined}
                  onSortChange={sortable ? () => press(col) : undefined}
                  firstDirection={firstDirection(col)}
                  style={{ ...(col.width !== undefined && { width: col.width }), ...ends(firstColumn + i) }}
                  className={headClass}
                >
                  {col.label}
                </TableHead>
              );
            })}
            {actions ? (
              <TableHead style={ends(wide - 1)} className={headClass}>
                <span className="sr-only">{s("actions")}</span>
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: pageSize > 0 ? pageSize : 4 }, (_, i) => (
                <TableRow key={i} className={rowClass}>
                  {selectable ? <TableCell check className={cellClass} /> : null}
                  {columns.map((col, j) => {
                    const first = i === 0 && j === 0;
                    const line = <Skeleton shape="line" width={[t.table.loadWidthSm, t.table.loadWidthMd, t.table.loadWidthLg][(i + j) % 3]} height={t.table.loadHeight} label={s("loadingLines", { label })} />;
                    return (
                      <TableCell key={col.key} className={cellClass}>
                        <DataTableContent align={alignOf(col)} maxWidth={col.maxWidth} wrap={col.wrap} classNames={parts.content}>{first ? line : <span aria-hidden>{line}</span>}</DataTableContent>
                      </TableCell>
                    );
                  })}
                  {actions ? <TableCell className={cellClass} /> : null}
                </TableRow>
              ))
            : shown.length === 0
              ? (
                  <TableRow>
                    <td colSpan={wide} data-slot="data-table-empty" className={emptyClass}>
                      {emptyState}
                    </td>
                  </TableRow>
                )
              : (groups ?? [{ value: "", rows: shown, at: shown.map((_, i) => i) }]).flatMap((group) => [
                  ...(groups
                    ? [
                        <TableRow key={`group-${group.value}`}>
                          <th colSpan={wide} scope="colgroup" data-slot="data-table-group" className={groupClass}>
                            {heading(group)}
                          </th>
                        </TableRow>,
                      ]
                    : []),
                  ...group.rows.map((x, j) => {
                    const i = group.at[j]!;
                    return (
                      <BodyRow
                        key={ids[i]}
                        row={x}
                        id={ids[i]!}
                        columns={columns}
                        selectable={selectable}
                        on={picked.includes(ids[i]!)}
                        last={i === shown.length - 1}
                        name={lead ? cellText(lead, x[lead.key], formatWords, locale, currency) : ids[i]!}
                        tk={tk}
                        locale={locale}
                        currency={currency}
                        actions={actions}
                        renderCell={renderCell}
                        renderActions={renderActions}
                        onRowClick={onRowClick}
                        onToggle={toggle}
                        m={m}
                        parts={parts}
                        strings={strings}
                      />
                    );
                  }),
                ])}
        </TableBody>
      </Table>
      {pager}
    </div>
  );
}
