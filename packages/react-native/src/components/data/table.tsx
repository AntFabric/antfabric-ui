import { createContext, useContext, type ReactNode } from "react";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { tableSheet, useControllable } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn } from "../../lib/utils";

export type TableAlign = "start" | "end";
export type TableSortDirection = "asc" | "desc" | "none";
export type TableHeadScope = "col" | "row" | "colgroup" | "rowgroup";

/** What a row decided, which its cells read: a ticked row fills its cells. */
const RowContext = createContext({ selected: false });

/** A string child is drawn as the `Text` a phone needs; anything else is drawn as it is. */
function words(children: ReactNode, className: string, max: number): ReactNode {
  return typeof children === "string" || typeof children === "number" ? (
    <Text maxFontSizeMultiplier={max} className={className}>
      {children}
    </Text>
  ) : (
    children
  );
}

export interface TableProps extends RootProps<View> {
  /** The table's parts: a `TableHeader` and a `TableBody` of `TableRow`s, and a `TableFooter` and a `TableCaption` if it has them. */
  children?: ReactNode;
  /** What the table is: the accessible name of its rows. */
  label?: string;
  /** Classes over the table, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** The table's rows, in a column. The phone has no grid: a table of data is `DataTable`'s cards, and the parts are plain rows and cells. */
export function Table({ label, className, children, style, testID, ...rest }: TableProps) {
  return (
    <View testID={partId(testID, "table", "root")} {...slotProps("table")} accessibilityLabel={label} {...rootProps(rest)} className={cn(tableSheet.table, className)} style={style}>
      {children}
    </View>
  );
}

export interface TableCaptionProps extends RootProps<Text> {
  children?: ReactNode;
  /** Classes over the caption, merged over its own (through Uniwind). */
  className?: string;
}

/** The table's caption, in a muted caption size. */
export function TableCaption({ className, children, testID, ...rest }: TableCaptionProps) {
  return (
    <Text testID={partId(testID, "table", "caption")} {...slotProps("table-caption")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} className={cn(tableSheet.caption, className)}>
      {children}
    </Text>
  );
}

export interface TableHeaderProps extends RootProps<View> {
  /** The header's `TableRow`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own (through Uniwind). */
  className?: string;
}

/** The header row group. */
export function TableHeader({ className, children, testID, ...rest }: TableHeaderProps) {
  return (
    <View testID={partId(testID, "table", "header")} {...slotProps("table-header")} {...rootProps(rest)} className={cn(tableSheet.header, className)}>
      {children}
    </View>
  );
}

export interface TableBodyProps extends RootProps<View> {
  /** The `TableRow`s. */
  children?: ReactNode;
  /** Classes over the body, merged over its own (through Uniwind). */
  className?: string;
}

/** The body row group. */
export function TableBody({ className, children, testID, ...rest }: TableBodyProps) {
  return (
    <View testID={partId(testID, "table", "body")} {...slotProps("table-body")} {...rootProps(rest)} className={cn(tableSheet.body, className)}>
      {children}
    </View>
  );
}

export interface TableFooterProps extends RootProps<View> {
  /** The closing `TableRow`: a total, a sum. */
  children?: ReactNode;
  /** Classes over the footer, merged over its own (through Uniwind). */
  className?: string;
}

/** The footer row group: a closing row on the recessed fill. */
export function TableFooter({ className, children, testID, ...rest }: TableFooterProps) {
  return (
    <View testID={partId(testID, "table", "footer")} {...slotProps("table-footer")} {...rootProps(rest)} className={cn(tableSheet.footer, className)}>
      {children}
    </View>
  );
}

export interface TableRowProps extends RootProps<View> {
  /** The row's `TableHead`s or `TableCell`s. */
  children?: ReactNode;
  /** A ticked row: its cells take the selected fill. */
  selected?: boolean;
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** One row: its cells side by side, a rule under it. */
export function TableRow({ selected = false, className, children, style, testID, ...rest }: TableRowProps) {
  return (
    <RowContext.Provider value={{ selected }}>
      <View testID={partId(testID, "table", "row")} {...slotProps("table-row")} {...rootProps(rest)} className={cn(tableSheet.row, className)} style={style}>
        {children}
      </View>
    </RowContext.Provider>
  );
}

export interface TableHeadProps extends RootProps<View> {
  /** The column's name. With `sort` it is the label of the sort button. */
  children?: ReactNode;
  /** Which side the text sits on: `end` for a column of figures. */
  align?: TableAlign;
  /** What the header names. `col` (the default), `colgroup` and `rowgroup` draw the column header's muted caption. `row` is a row header, the label that starts a row: drawn as a body cell (its type, its ticked fill) and read by a screen reader as the row's header. A row header is never sortable: `sort` is ignored for it. */
  scope?: TableHeadScope;
  /** Makes the header sortable and says how the column is sorted now: a button with an arrow draws. `none` is sortable but not sorted. Left out, the header is plain text. */
  sort?: TableSortDirection;
  /** Called with the next order when the sort button is pressed: the first press goes to `firstDirection`, the second reverses it, the third gives `none`. */
  onSortChange?: (sort: TableSortDirection) => void;
  /** The direction a first press sorts to: `desc` for a number or a date (biggest first), `asc` for a name. */
  firstDirection?: "asc" | "desc";
  /** Classes over the header cell, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** The next order after a press: the first direction, then the other, then none. */
function next(sort: TableSortDirection, first: "asc" | "desc"): TableSortDirection {
  if (sort === "none") return first;
  return sort === first ? (first === "asc" ? "desc" : "asc") : "none";
}

/** A header cell. Sortable when it is given a `sort`: its label becomes a button, as the grid's header is on the web. With `scope="row"` it is a row header, drawn as a body cell, never sortable. */
export function TableHead({ align, scope = "col", sort, onSortChange, firstDirection = "asc", className, children, style, testID, ...rest }: TableHeadProps) {
  const { selected } = useContext(RowContext);
  const [order = "none", setOrder] = useControllable(sort, onSortChange);
  const icon = order === "none" ? "chevrons-up-down" : order === "asc" ? "arrow-up" : "arrow-down";
  const end = align === "end";
  if (scope === "row")
    return (
      <View
        testID={partId(testID, "table", "head")}
        {...slotProps("table-head")}
        role="rowheader"
        {...rootProps(rest)}
        className={cn(tableSheet.cell, end && tableSheet.cellEnd, selected && tableSheet.cellOn, className)}
        style={style}
      >
        {words(children, tableSheet.cellText, fontScale.content)}
      </View>
    );
  return (
    <View testID={partId(testID, "table", "head")} {...slotProps("table-head")} {...rootProps(rest)} className={cn(tableSheet.head, end && tableSheet.headEnd, className)} style={style}>
      {sort === undefined ? (
        words(children, tableSheet.headText, fontScale.content)
      ) : (
        <Pressable
          accessibilityRole="button"
          testID={partId(testID, "table", "sort")}
          {...slotProps("table-sort")}
          accessibilityState={{ selected: order !== "none" }}
          onPress={() => setOrder(next(order, firstDirection))}
          className={cn(tableSheet.sort, end && tableSheet.sortEnd)}
        >
          {words(children, tableSheet.headText, fontScale.content)}
          <PartClasses.Provider value={{ icon: { slot: "table-sort-icon", className: tableSheet.sortIcon, colorClassName: tableSheet.sortInk, testID: partId(testID, "table", "sortIcon") } }}>
            <Icon name={icon} />
          </PartClasses.Provider>
        </Pressable>
      )}
    </View>
  );
}

export interface TableCellProps extends RootProps<View> {
  /** The cell's content. A string is drawn in body-small type. */
  children?: ReactNode;
  /** Which side the text sits on: `end` for a figure. */
  align?: TableAlign;
  /** Classes over the cell, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** A body cell: it takes its share of the row, and fills on a ticked row. */
export function TableCell({ align, className, children, style, testID, ...rest }: TableCellProps) {
  const { selected } = useContext(RowContext);
  return (
    <View testID={partId(testID, "table", "cell")} {...slotProps("table-cell")} {...rootProps(rest)} className={cn(tableSheet.cell, align === "end" && tableSheet.cellEnd, selected && tableSheet.cellOn, className)} style={style}>
      {words(children, tableSheet.cellText, fontScale.content)}
    </View>
  );
}
