import type { ComponentDocs, Scene } from "../../types";

/** A scene of one of the table's parts (`table.row`), with the props and children it is given. */
const part = (use: string, props?: Record<string, unknown>, children?: Scene[]): Scene => ({
  el: "component",
  use,
  ...(props && Object.keys(props).length ? { props } : {}),
  ...(children?.length ? { children } : {}),
});
const head = (label: string, props: Record<string, unknown> = {}) => part("table.head", { children: label, ...props });
const cell = (text: string, props: Record<string, unknown> = {}) => part("table.cell", { children: text, ...props });
const tick = (): Scene => ({ el: "component", use: "checkbox", props: { defaultChecked: true } });

/** Accounts, as the table samples draw them: a name, a stage and a figure. */
const accounts = [
  ["Northwind Logistics", "Customer", "$186,000"],
  ["Helio Labs", "Customer", "$92,400"],
  ["Kestrel Health", "Renewal", "$148,000"],
  ["Brightline Retail", "Customer", "$64,800"],
];

const header = (sort?: "asc" | "desc" | "none") =>
  part("table.header", {}, [part("table.row", {}, [head("Account", { sort: "none", firstDirection: "asc" }), head("Stage"), head("ARR", { align: "end", firstDirection: "desc", ...(sort ? { sort } : {}) })])]);
const rows = (selected: string[] = []) =>
  part(
    "table.body",
    {},
    accounts.map(([name, stage, arr], i) => part("table.row", { ...(selected.includes(name!) ? { selected: true } : {}), ...(i === accounts.length - 1 ? { last: true } : {}) }, [cell(name!), cell(stage!), cell(arr!, { align: "end" })])),
  );

const docs: ComponentDocs = {
  id: "table",
  name: "Table",
  category: "data",
  level: "molecule",
  group: "table",
  status: "draft",
  kind: "primitive",
  description:
    "A grid of rows and columns, as parts you compose: a Table holds a TableHeader and a TableBody of TableRows, whose TableHeads and TableCells draw the sticky header, the rules, the hover and selected fills and the sort buttons. For data in and a table out (sorting, ticking, paging, cards on a narrow box), pass rows and columns to DataTable.",
  props: {},
  parts: {
    root: {
      slot: "table",
      element: "table",
      required: true,
      description:
        "The <table>, in a scroll region (tabindex 0, labelled by `label`) that scrolls both ways and keeps the header stuck to its top. The phone has no grid: the parts are plain rows and cells in a column, and a table of data is DataTable's cards.",
      props: {
        children: {
          type: "node",
          sample: [header("desc"), rows()],
          description: "The table's parts: a TableHeader and a TableBody, a TableFooter and a TableCaption if it has them.",
        },
        label: { type: "string", sample: "Accounts", description: "What the table is: the scroll region's accessible name. One or two words." },
        dense: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "Shorter rows: 36px against 44px, for a table that is mostly data." },
        maxHeight: {
          type: "number",
          platforms: ["web", "desktop"],
          description: "The most px the table is tall: past it the rows scroll under the sticky header. Left out, the table is as tall as its rows and the header has nothing to stick to.",
        },
        className: { type: "string", description: "Classes over the table, merged over its own. On the phone, through Uniwind." },
        containerClassName: { type: "string", platforms: ["web", "desktop"], description: "Classes over the scroll region around the table, merged over its own." },
      },
    },
    caption: {
      slot: "table-caption",
      element: "caption",
      description: "The table's caption: under the grid, in a muted caption size. Hide it (className=\"sr-only\") when it only names the table.",
      props: {
        children: { type: "node", sample: "Accounts by ARR" },
        className: { type: "string", description: "Classes over the caption, merged over its own." },
      },
    },
    header: {
      slot: "table-header",
      element: "thead",
      description: "The header row group. Its cells stick to the top of the scroll region.",
      props: {
        children: { type: "node", description: "The header's TableRow." },
        className: { type: "string", description: "Classes over the header, merged over its own." },
      },
    },
    body: {
      slot: "table-body",
      element: "tbody",
      description: "The body row group.",
      props: {
        children: { type: "node", description: "The TableRows." },
        className: { type: "string", description: "Classes over the body, merged over its own." },
      },
    },
    footer: {
      slot: "table-footer",
      element: "tfoot",
      description: "The footer row group: a closing row (a total, a sum) on the recessed fill, in medium type.",
      props: {
        children: { type: "node", description: "The closing TableRow." },
        className: { type: "string", description: "Classes over the footer, merged over its own." },
      },
    },
    row: {
      slot: "table-row",
      element: "tr",
      description:
        "One row. A body row's cells fill under the pointer. `selected` fills the row's cells (and the row says data-state=\"selected\"); a plain table does not support aria-selected, so the ticked box carries the state for a screen reader.",
      props: {
        children: { type: "node", description: "The row's TableHeads or TableCells." },
        selected: { type: "boolean", default: false, description: "A ticked row: its cells take the selected fill." },
        last: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "The last body row: its cells draw no rule under them, the region's edge is the rule. The last row passes true." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    head: {
      slot: "table-head",
      element: "th",
      description:
        "A header cell (<th scope=\"col\">), a step recessed, sticky to the top of the region. Given a `sort` it is sortable: its label becomes a button with an arrow after it (before it for a column aligned to the end), and aria-sort is set.",
      props: {
        children: { type: "node", sample: "Account", description: "The column's name. With `sort` it is the label of the sort button." },
        align: { type: "enum", options: ["start", "end"], description: "Which side the text sits on: end for a column of figures. Left out, the browser's own." },
        check: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "The selection column's header: a fixed 40 wide, to hold a tick box." },
        sort: {
          type: "enum",
          options: ["asc", "desc", "none"],
          description: "Makes the header sortable and says how the column is sorted now. none is sortable but not sorted. Left out, the header is plain text. The app owns it: it passes the new order back.",
        },
        onSortChange: {
          type: "event",
          args: "sort: \"asc\" | \"desc\" | \"none\"",
          changes: "sort",
          description: "The sort button was pressed. The first press goes to `firstDirection`, the second reverses it, the third gives none.",
        },
        firstDirection: { type: "enum", options: ["asc", "desc"], default: "asc", description: "The direction a first press sorts to: desc for a number or a date (biggest first), asc for a name." },
        className: { type: "string", description: "Classes over the header cell, merged over its own." },
      },
    },
    cell: {
      slot: "table-cell",
      element: "td",
      description: "A body cell: 44 tall (36 in a dense table) with a rule under it, filled under the pointer and on a ticked row. On the phone it takes its share of the row, and a string is drawn in body-small type.",
      props: {
        children: { type: "node", sample: "Northwind Logistics", description: "The cell's content." },
        align: { type: "enum", options: ["start", "end"], description: "Which side the text sits on: end for a figure. Left out, the browser's own." },
        check: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "The selection column's cell: a fixed 40 wide, to hold a tick box." },
        wrap: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "Lets a long text wrap onto more lines instead of keeping one." },
        className: { type: "string", description: "Classes over the cell, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A native <table> in a scroll region (tabindex 0): sticky <th>, a sort <button> in each sortable header, Tailwind classes over the shared spec (packages/core/src/variants/data/table.ts); the parts are plain table elements",
      import: "import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from \"@antfabric/ui-react/data\"",
      notes: [
        "Shipped from the data subpath, with DataTable.",
        "The header sticks to the top of the scroll region. A table that is as tall as its rows never scrolls the region, so it has nothing to stick to: pass maxHeight (or give the table a parent with a height) and the rows scroll under the header.",
        "A column is as wide as its widest cell. Wider than the region, the table scrolls sideways; the region is a keyboard stop, so the arrow keys scroll it.",
        "A ticked row is <TableRow selected> with a Checkbox in a check TableCell; the header's box is a check TableHead.",
      ],
      keyboard: [
        { keys: "Tab", action: "Moves to the scroll region, then through the sort buttons and the boxes" },
        { keys: "Enter", action: "On a sort button: sorts by that column, then reverses it, then clears it" },
        { keys: "ArrowDown", action: "In the focused scroll region: scrolls the rows" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <table> as web, at desktop density",
      import: "import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from \"@antfabric/ui-react/data\"",
      keyboard: [
        { keys: "Tab", action: "Moves to the scroll region, then through the sort buttons and the boxes" },
        { keys: "Enter", action: "On a sort button: sorts by that column, then reverses it, then clears it" },
      ],
    },
    mobile: {
      status: "ready",
      base: "Plain Views in a column and a row, with Uniwind classes from the phone's sheet; a sortable header is a Pressable. A table of data on the phone is DataTable's cards",
      import: "import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from \"@antfabric/ui-react-native/data\"",
      notes: [
        "React Native has no table: a row is a flex row, a cell takes its share of it and a header cell is the muted caption. The web's sticky header, scroll region and `dense` have no meaning here and are not props.",
      ],
      gestures: [{ gesture: "Tap a sortable header", action: "Sorts by that column, then reverses it, then clears it" }],
    },
  },
  a11y: {
    role: "table, in a labelled region (web, desktop)",
    label: "The `label` prop: the scroll region's name; a TableCaption names the grid",
    notes: [
      "A sortable TableHead carries aria-sort (ascending, descending or none) and holds a button with a visible focus ring. Announce the change yourself (DataTable says \"Sorted by ARR, descending\").",
      "A ticked row is told by its Checkbox, which is named for the row; the row itself carries no aria-selected, which a plain table does not support.",
      "Colour is never the only signal: a sorted column has an arrow, a ticked row a ticked box.",
    ],
  },
  examples: [
    {
      name: "Accounts",
      description: "A header with a sortable name and a figure column sorted biggest first, and four rows.",
      props: { label: "Accounts", children: [header("desc"), rows()] },
      width: 520,
    },
    {
      name: "Footer and caption",
      description: "A closing row on the recessed fill, and a caption under the grid.",
      props: {
        label: "Accounts",
        children: [
          part("table.caption", { children: "Accounts by ARR" }),
          header(),
          rows(),
          part("table.footer", {}, [part("table.row", {}, [cell("Total"), cell(""), cell("$491,200", { align: "end" })])]),
        ],
      },
      width: 520,
    },
    {
      name: "Rows ticked",
      description: "A check column of boxes, and the ticked row filled.",
      props: {
        label: "Accounts",
        children: [
          part("table.header", {}, [part("table.row", {}, [part("table.head", { check: true, children: "" }), head("Account"), head("Stage"), head("ARR", { align: "end" })])]),
          part(
            "table.body",
            {},
            accounts.map(([name, stage, arr], i) =>
              part("table.row", { ...(i === 2 ? { selected: true } : {}), ...(i === accounts.length - 1 ? { last: true } : {}) }, [part("table.cell", { check: true }, [tick()]), cell(name!), cell(stage!), cell(arr!, { align: "end" })]),
            ),
          ),
        ],
      },
      width: 560,
      platforms: ["web", "desktop"],
    },
    {
      name: "Dense",
      description: "36px rows, for a table that is mostly figures.",
      props: { label: "Accounts", dense: true, children: [header(), rows()] },
      width: 520,
      platforms: ["web", "desktop"],
    },
  ],
  related: ["data-table", "pagination", "checkbox", "tag", "avatar", "delta", "sparkline", "meter", "empty", "skeleton"],
};

export default docs;
