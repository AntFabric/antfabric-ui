import { createContext, useContext, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, tableSpec, useControllable } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type TableAlign = "start" | "end";
export type TableSortDirection = "asc" | "desc" | "none";
export type TableHeadScope = "col" | "row" | "colgroup" | "rowgroup";

const table = defineVariants(tableSpec, { merge: cn });

/** What the table decided, which its rows and cells read: a dense table's cells are shorter. */
const TableContext = createContext({ dense: false });
/** What a row decided, which its cells read: a ticked row fills its cells, and a row under the pointer fills them softer. */
const RowContext = createContext({ selected: false, last: false });

export interface TableProps extends ComponentProps<"table"> {
  /** The table's parts: a `TableHeader` and a `TableBody` of `TableRow`s, and a `TableFooter` and a `TableCaption` if it has them. */
  children?: ReactNode;
  /** The scroll region's accessible name (and the grid's, through the caption you draw): one or two words. */
  label?: string;
  /** Shorter rows: 36px, for a table that is mostly data. */
  dense?: boolean;
  /** The most px the table is tall: past it the rows scroll under the sticky header. Left out, the table is as tall as its rows and the header has nothing to stick to. */
  maxHeight?: number;
  /** Classes over the `<table>`, merged over its own. */
  className?: string;
  /** Classes over the scroll region around it, merged over its own. */
  containerClassName?: string;
  style?: CSSProperties;
}

/**
 * A grid in a scroll region: the region is a keyboard stop that scrolls the rows under a sticky header, and the `<table>` inside holds the
 * parts. Compose a table from them, or pass data to `DataTable`.
 *
 *   <Table label="Accounts"><TableHeader><TableRow><TableHead>Account</TableHead></TableRow></TableHeader><TableBody>…</TableBody></Table>
 */
export function Table({ label, dense = false, maxHeight, className, containerClassName, style, children, ref, ...props }: TableProps) {
  const { "table-container": containerClass, table: tableClass } = table({ dense });
  // The scroll region is the root: a passed `id` and `aria-label` name it, as `label` does.
  const { id, "aria-label": ariaLabel, ...rest } = props;
  return (
    <TableContext.Provider value={{ dense }}>
      <div
        id={id}
        data-slot="table-container"
        data-af-scroll
        role="region"
        aria-label={ariaLabel ?? label}
        tabIndex={0}
        className={cn(containerClass, containerClassName)}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
      >
        <table ref={ref} data-slot="table" {...rest} className={cn(tableClass, className)} style={style}>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

export interface TableCaptionProps extends ComponentProps<"caption"> {
  children?: ReactNode;
  /** Classes over the caption, merged over its own. */
  className?: string;
}

/** The table's caption: under the grid, in a muted caption size. Hide it (`className="sr-only"`) when it only names the table. */
export function TableCaption({ className, children, ...props }: TableCaptionProps) {
  const { "table-caption": captionClass } = table();
  return (
    <caption data-slot="table-caption" {...props} className={cn(captionClass, className)}>
      {children}
    </caption>
  );
}

export interface TableHeaderProps extends ComponentProps<"thead"> {
  /** The header's `TableRow`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own. */
  className?: string;
}

/** The header row group (`<thead>`): its cells stick to the top of the region. */
export function TableHeader({ className, children, ...props }: TableHeaderProps) {
  const { "table-header": headerClass } = table();
  return (
    <thead data-slot="table-header" {...props} className={cn(headerClass, className)}>
      {children}
    </thead>
  );
}

export interface TableBodyProps extends ComponentProps<"tbody"> {
  /** The `TableRow`s. */
  children?: ReactNode;
  /** Classes over the body, merged over its own. */
  className?: string;
}

/** The body row group (`<tbody>`). */
export function TableBody({ className, children, ...props }: TableBodyProps) {
  const { "table-body": bodyClass } = table();
  return (
    <tbody data-slot="table-body" {...props} className={cn(bodyClass, className)}>
      {children}
    </tbody>
  );
}

export interface TableFooterProps extends ComponentProps<"tfoot"> {
  /** The closing `TableRow`: a total, a sum. */
  children?: ReactNode;
  /** Classes over the footer, merged over its own. */
  className?: string;
}

/** The footer row group (`<tfoot>`): a closing row on the recessed fill, in medium type. */
export function TableFooter({ className, children, ...props }: TableFooterProps) {
  const { "table-footer": footerClass } = table();
  return (
    <tfoot data-slot="table-footer" {...props} className={cn(footerClass, className)}>
      {children}
    </tfoot>
  );
}

export interface TableRowProps extends ComponentProps<"tr"> {
  /** The row's `TableHead`s or `TableCell`s. */
  children?: ReactNode;
  /** A ticked row: its cells take the selected fill (and the row says `data-state="selected"`). */
  selected?: boolean;
  /** The last body row: its cells draw no rule under them (the region's edge is the rule). The last row passes true. */
  last?: boolean;
  /** Classes over the row, merged over its own. */
  className?: string;
}

/** One row (`<tr>`). A body row's cells fill under the pointer. */
export function TableRow({ selected = false, last = false, className, children, ...props }: TableRowProps) {
  const { "table-row": rowClass } = table();
  return (
    <RowContext.Provider value={{ selected, last }}>
      <tr data-slot="table-row" data-state={selected ? "selected" : undefined} {...props} className={cn(rowClass, className)}>
        {children}
      </tr>
    </RowContext.Provider>
  );
}

export interface TableHeadProps extends Omit<ComponentProps<"th">, "align"> {
  /** The column's name. With `sort` it is the label of the sort button. */
  children?: ReactNode;
  /** Which side the text sits on: `end` for a column of figures. Left out, the browser's own. */
  align?: TableAlign;
  /** The selection column's header: a fixed 40 wide, to hold a tick box. */
  check?: boolean;
  /** What the header names. `col` (the default), `colgroup` and `rowgroup` draw the column header: recessed, sticky, in the muted caption. `row` is a row header, the label that starts a row of a comparison or spec table: drawn as a body cell (not sticky, no fill, body type, the row's hover and selected fills) and read by assistive technology as that row's header. A row header draws no sort control and sets no `aria-sort`: `sort` is ignored for it. */
  scope?: TableHeadScope;
  /** Makes the header sortable and says how the column is sorted now: a button with an arrow draws, and `aria-sort` is set. `none` is sortable but not sorted. Left out, the header is plain text. */
  sort?: TableSortDirection;
  /** Called with the next order when the sort button is pressed: the first press goes to `firstDirection`, the second reverses it, the third gives `none`. */
  onSortChange?: (sort: TableSortDirection) => void;
  /** The direction a first press sorts to: `desc` for a number or a date (biggest first), `asc` for a name. */
  firstDirection?: "asc" | "desc";
  /** Classes over the header cell, merged over its own. */
  className?: string;
}

const ARIA_SORT = { asc: "ascending", desc: "descending", none: "none" } as const;

/** The next order after a press: the first direction, then the other, then none. */
function next(sort: TableSortDirection, first: "asc" | "desc"): TableSortDirection {
  if (sort === "none") return first;
  return sort === first ? (first === "asc" ? "desc" : "asc") : "none";
}

/** A header cell (`<th scope="col">`), sticky to the top of the region. Sortable when it is given a `sort`: its label becomes a button. With `scope="row"` it is a row header, drawn as a body cell, never sortable. */
export function TableHead({ align, check = false, scope = "col", sort, onSortChange, firstDirection = "asc", className, children, ...props }: TableHeadProps) {
  const { dense } = useContext(TableContext);
  const { selected, last } = useContext(RowContext);
  const [order = "none", setOrder] = useControllable(sort, onSortChange);
  const rowHeader = scope === "row";
  const sorted = rowHeader || sort === undefined ? undefined : order;
  const { "table-head": headClass, "table-sort": sortClass, "table-sort-icon": iconClass } = table({
    scope,
    align,
    check,
    sort: sorted,
    ...(rowHeader ? { dense, selected, last } : {}),
  });
  const icon = order === "none" ? "chevrons-up-down" : order === "asc" ? "arrow-up" : "arrow-down";
  return (
    <th data-slot="table-head" scope={scope} aria-sort={sorted === undefined ? undefined : ARIA_SORT[sorted]} {...props} className={cn(headClass, className)}>
      {sorted === undefined ? (
        children
      ) : (
        <button type="button" data-slot="table-sort" onClick={() => setOrder(next(order, firstDirection))} className={sortClass}>
          {children}
          <PartClasses.Provider value={{ icon: { slot: "table-sort-icon", className: iconClass } }}>
            <Icon name={icon} />
          </PartClasses.Provider>
        </button>
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentProps<"td">, "align"> {
  /** The cell's content. */
  children?: ReactNode;
  /** Which side the text sits on: `end` for a figure. Left out, the browser's own. */
  align?: TableAlign;
  /** The selection column's cell: a fixed 40 wide, to hold a tick box. */
  check?: boolean;
  /** Lets a long text wrap onto more lines instead of keeping one. */
  wrap?: boolean;
  /** Classes over the cell, merged over its own. */
  className?: string;
}

/** A body cell (`<td>`): 44 tall (36 in a `dense` table) with a rule under it, filled under the pointer and on a ticked row. */
export function TableCell({ align, check = false, wrap = false, className, children, ...props }: TableCellProps) {
  const { dense } = useContext(TableContext);
  const { selected, last } = useContext(RowContext);
  const { "table-cell": cellClass } = table({ align, check, wrap, dense, selected, last });
  return (
    <td data-slot="table-cell" {...props} className={cn(cellClass, className)}>
      {children}
    </td>
  );
}
