import type { VariantSpec } from "../../variants";

/**
 * Table (the standard parts; a new standard name, shadcn's, for what 1.2 drew from one data-driven component, which is `DataTable` now): the
 * grid on the web and the desktop, from its parts. The spec is the 1.2 recipe's, part by part (`reports/look-1.2.json` holds the look).
 *
 * - `table-container`: the scroll region around the `<table>`: a focus stop (`tabindex` 0) that scrolls both ways, edged with a hairline and the input
 *   radius; its own keyboard focus takes the data accent for its edge and an inset ring. `Table` draws it and the table inside.
 * - `table`: the `<table>`: the full width, cells that keep their own edges (`border-separate`, no spacing).
 * - `table-caption`: the caption, in a muted caption size under the grid (`DataTable` hides it: it is the grid's accessible name).
 * - `table-header`, `table-body`: the row groups; they draw nothing of their own. `table-footer`: a closing row on the recessed fill, in medium type.
 * - `table-row`: a `<tr>`; it names the group (`group/row`) its cells read the pointer from, and hands them the ticked state (`selected`) and being the `last` row.
 * - `table-head`: a header cell: a step recessed, the muted caption in semibold, sticky to the top of the region, with a hairline under it. `check` is the
 *   selection column's (a fixed 40). `align` sets the text's side.
 * - `table-cell`: a body cell: 44 tall (36 in a `dense` table), the side padding of a cell, a hairline under it (not under the last row), the hover fill
 *   under the pointer and the selected fill on a ticked row (`selected`); `check` is the selection column's, `wrap` lets a long text wrap. The last row (`last`) draws no rule under it.
 * - `table-sort`: the button a sortable header holds, pulled out by its own padding so the label lines up with the cells; the icon goes after the label
 *   (before it for a column aligned to the end). `table-sort-icon`: its arrow. A sorted column's button takes the strong ink.
 *
 * `scope="row"` turns a `table-head` into a row header: the cell's look (not sticky, no recessed fill, the body's type, 44 tall or 36 when `dense`, the
 * hairline, `last` and the row's hover and selected fills), as a `<th>`. `col`, `colgroup` and `rowgroup` keep the column header's look.
 *
 * Chosen from existing tokens: the cell's side padding is `space.md` (`px-3`), the heights are 36 / 44 / 36 (`h-9`, `h-11`), the selection column 40 (`w-10`);
 * the fills are the roles the 1.2 `table.*` tokens aliased (`bg-recessed`, `bg-accent`, `bg-data-accent-soft`, `border-border`). `table.dividerColor` was one
 * value in neutral's own sheet (`#e7e7e7`, the shadcn border `#e4e4e7` one step off): the hairline is `border-border`, so neutral's rows draw `#e4e4e7`.
 */
const sortReset =
  "appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-[length:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline";

export const tableSpec = {
  slots: {
    "table-container":
      "flex flex-col box-border min-w-0 relative overflow-auto border border-border rounded-input focus-visible:border-data-accent focus-visible:inset-ring-1 focus-visible:inset-ring-data-accent",
    table: "w-full border-separate border-spacing-0 text-[length:inherit]",
    "table-caption": "caption-bottom text-size-caption text-muted-foreground",
    "table-header": "",
    "table-body": "",
    "table-footer": "bg-recessed font-medium",
    "table-row": "group/row",
    "table-head":
      "box-border whitespace-nowrap align-middle sticky top-0 z-1 h-9 ps-3 pe-3 bg-recessed text-muted-foreground text-size-caption font-semibold border-b border-b-border",
    "table-cell": "box-border whitespace-nowrap align-middle h-11 ps-3 pe-3 border-b border-b-border",
    "table-sort": `inline-flex flex-row box-border min-w-0 relative ${sortReset} cursor-pointer items-center gap-1 px-1.5 py-1 -mx-1.5 rounded-row hover:bg-accent hover:text-foreground-strong focus-visible:inset-ring-1 focus-visible:inset-ring-data-accent`,
    "table-sort-icon": "block shrink-0 size-icon-sm",
  },
  variants: {
    scope: {
      col: {},
      colgroup: {},
      rowgroup: {},
      row: {
        "table-head":
          "static top-auto z-auto h-11 bg-transparent text-inherit text-[length:inherit] font-[inherit] [font-weight:inherit] text-start",
      },
    },
    align: {
      start: { "table-head": "text-start", "table-cell": "text-start" },
      end: { "table-head": "text-end", "table-cell": "text-end", "table-sort": "flex-row-reverse" },
    },
    dense: {
      true: { "table-cell": "h-9" },
      false: {},
    },
    check: {
      true: { "table-head": "w-10", "table-cell": "w-10 pe-0" },
      false: {},
    },
    selected: {
      true: { "table-cell": "bg-data-accent-soft" },
      false: { "table-cell": "group-hover/row:bg-accent" },
    },
    last: {
      true: { "table-cell": "border-b-0" },
      false: {},
    },
    wrap: {
      true: { "table-cell": "whitespace-normal" },
      false: {},
    },
    sort: {
      asc: { "table-sort": "text-foreground-strong" },
      desc: { "table-sort": "text-foreground-strong" },
      none: {},
    },
  },
  compoundVariants: [
    { when: { scope: "row", dense: true }, class: { "table-head": "h-9" } },
    { when: { scope: "row", selected: true }, class: { "table-head": "bg-data-accent-soft" } },
    { when: { scope: "row", selected: false }, class: { "table-head": "group-hover/row:bg-accent" } },
    { when: { scope: "row", last: true }, class: { "table-head": "border-b-0" } },
  ],
  defaultVariants: { scope: "col", dense: false, check: false, selected: false, last: false, wrap: false },
} as const satisfies VariantSpec;

/**
 * Table on the phone: a table of rows and cells has no grid there (`DataTable` draws cards), so the parts are plain views in a column and a row:
 * a row is a flex row with a hairline under it, a cell a view that takes the row's room, a header cell the muted caption. Classes only for what
 * a view does; the web's `sticky`, `overflow-auto` and `border-separate` have no meaning in React Native.
 */
export const tableSheet = {
  container: "",
  table: "",
  caption: "py-2 font-sans text-size-caption font-normal text-muted-foreground",
  header: "bg-recessed",
  body: "",
  footer: "bg-recessed",
  row: "flex-row items-center border-b border-border",
  head: "flex-1 min-w-0 px-3 py-2",
  headEnd: "items-end",
  headText: "font-sans text-size-caption font-semibold text-muted-foreground",
  cell: "flex-1 min-w-0 px-3 py-3",
  cellEnd: "items-end",
  cellOn: "bg-data-accent-soft",
  cellText: "font-sans text-body-sm font-regular text-foreground",
  sort: "flex-row items-center gap-1",
  sortEnd: "flex-row-reverse",
  sortIcon: "size-icon-sm",
  sortInk: "text-muted-foreground",
} as const;

/**
 * DataTable (1.2's Table, the data-driven pattern): the grid and the cards it draws, from `Table`'s parts. Everything the grid says in a cell, a
 * header and a row is the parts' (`tableSpec`); what is here is what the pattern adds around them, part by part as 1.2's `table` recipe had it.
 *
 * - `data-table`: the root: a column with a 10px gap holding the sort bar, the grid or the cards, and the pager.
 * - `data-table-bar`, `data-table-bar-sort`: the sort bar above the cards (a Select that takes the room, and the direction's button).
 * - `data-table-cards`, `data-table-card` (`data-state="selected"` fills it and edges it in the data accent), `-card-head`, `-card-title`, `-card-aside`
 *   (the badge's box and the actions' box), `-card-text` (a title that is plain text: one line), `-card-lines`, `-card-line`, `-card-label`, `-card-value`:
 *   the card per row of `narrow="cards"`, a description list of label and value lines.
 * - `data-table-content`, `data-table-emphasis`: the box around a cell's content, set to its column's side (`align`); a column with `emphasis` draws the
 *   second, in the strong ink at medium weight. `data-table-cut`, `data-table-wrap`: a text longer than its column's `maxWidth`, cut with an ellipsis or
 *   wrapped.
 * - `data-table-group`, `data-table-group-count`: the heading over a group's rows when the rows are grouped (`groupBy`): a header row spanning the grid
 *   on the recessed fill (a rounded row in the cards), the group's name in strong caption type, and its count of rows muted after it.
 * - `data-table-link`: the first cell's button of a pressable row. `data-table-check`: the 24px target around a tick box. `data-table-actions`: the box
 *   in the actions column. `data-table-empty`: the empty state's box (a cell in the grid, `narrow="cards"` a column). `data-table-person`,
 *   `data-table-person-name`: an `avatar` cell's face and its name.
 */
export const dataTableSpec = {
  slots: {
    "data-table": "flex flex-col box-border min-w-0 relative min-h-0 gap-2.5 font-sans text-foreground text-size-body-sm",
    "data-table-bar": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "data-table-bar-sort": "flex flex-col box-border min-w-0 relative grow shrink",
    "data-table-cards": "flex flex-col box-border min-w-0 relative gap-2",
    "data-table-card":
      "flex flex-col box-border min-w-0 relative p-3 gap-1.5 bg-card border border-border rounded-card hover:bg-accent data-[state=selected]:bg-data-accent-soft data-[state=selected]:border-data-accent",
    "data-table-card-head": "flex flex-row items-center box-border min-w-0 relative gap-2.5",
    "data-table-card-title": "flex flex-row items-center box-border min-w-0 relative grow shrink text-size-body-sm font-medium text-foreground-strong",
    "data-table-card-aside": "flex flex-row items-center box-border min-w-0 relative shrink-0",
    "data-table-card-text": "block box-border m-0 min-w-0 wrap-anywhere truncate",
    "data-table-card-lines": "flex flex-col box-border min-w-0 relative m-0 gap-1",
    "data-table-card-line": "flex flex-row items-center box-border min-w-0 relative justify-between gap-3 min-h-control-xxs",
    "data-table-card-label": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 max-w-9/20 text-size-body-sm font-regular text-muted-foreground",
    "data-table-card-value":
      "flex flex-row items-center box-border min-w-0 relative m-0 shrink flex-wrap justify-end text-end wrap-anywhere text-size-body-sm font-regular text-foreground",
    "data-table-content": "flex flex-row items-center box-border min-w-0 relative",
    "data-table-emphasis": "flex flex-row items-center box-border min-w-0 relative text-foreground-strong font-medium",
    "data-table-cut": "min-w-0 truncate",
    "data-table-wrap": "min-w-0 wrap-anywhere",
    "data-table-link": `flex flex-col box-border min-w-0 relative ${sortReset} cursor-pointer items-start rounded-row focus-visible:shadow-focus`,
    "data-table-check": "flex flex-col box-border relative shrink-0 items-center justify-center min-w-target-min min-h-target-min cursor-pointer",
    "data-table-actions": "flex flex-row items-center box-border min-w-0 relative justify-end",
    "data-table-empty": "py-4 text-muted-foreground text-center",
    "data-table-group":
      "box-border align-middle h-9 ps-3 pe-3 text-start bg-recessed text-foreground-strong text-size-caption font-semibold border-b border-b-border",
    "data-table-group-count": "ms-2 font-regular text-muted-foreground",
    "data-table-person": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "data-table-person-name": "block box-border m-0 min-w-0 wrap-anywhere truncate text-size-body-sm font-regular text-foreground",
  },
  variants: {
    align: {
      start: { "data-table-content": "justify-start", "data-table-emphasis": "justify-start" },
      end: { "data-table-content": "justify-end tabular-nums", "data-table-emphasis": "justify-end tabular-nums", "data-table-card-value": "tabular-nums" },
    },
    narrow: {
      scroll: {},
      cards: { "data-table-empty": "flex flex-col box-border min-w-0 relative", "data-table-group": "flex flex-row items-center rounded-row" },
    },
  },
  defaultVariants: { narrow: "scroll" },
} as const satisfies VariantSpec;

/**
 * DataTable on the phone: the cards of the table, class for class what 1.2's recipe drew (a card is a 12pt inset, an 8pt gap and the input
 * radius, flat; its title is 14pt semibold). A plain table of strings, like `selectSheet`: the phone's kit reads it through Uniwind. Text goes on
 * the `Text` (`title`, `label`, `value`, `person`), the rest on the view.
 */
export const dataTableSheet = {
  root: "gap-2.5",
  bar: "flex-row items-center gap-2",
  barSort: "flex-1 min-w-0",
  cards: "gap-2",
  card: "p-3 gap-2 rounded-input bg-card border border-border",
  cardOn: "p-3 gap-2 rounded-input bg-data-accent-soft border border-data-accent",
  cardHead: "flex-row items-center gap-2.5",
  cardTitle: "flex-1 min-w-0",
  title: "font-sans text-size-body font-semibold text-foreground-strong",
  cardLines: "gap-1",
  cardLine: "flex-row items-center justify-between gap-3 min-h-control-xxs",
  cardLabel: "shrink font-sans text-size-caption font-regular text-muted-foreground",
  cardValue: "items-end shrink-0 max-w-7/10",
  value: "font-sans text-size-body-sm font-regular text-foreground",
  empty: "py-4",
  group: "flex-row items-center gap-2 px-3 py-2 rounded-input bg-recessed",
  groupText: "font-sans text-size-caption font-semibold text-foreground-strong",
  groupCount: "font-sans text-size-caption font-regular text-muted-foreground",
  person: "flex-row items-center gap-2",
  personName: "font-sans text-size-body-sm font-regular text-foreground",
  num: "tabular-nums",
} as const;
