import type { ComponentDocs } from "../../types";
import { projectCard, projectCards } from "./scenes";

const docs: ComponentDocs = {
  id: "grid",
  name: "Grid",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A grid of equal columns: a fixed number of them with columns, or as many as fit with minColumn, a width role of the layout widths. It is for cards and stats, things of one size that wrap. A phone has no CSS grid, so its Grid lays the same cells out as rows of equal width, and measures its own width for minColumn.",
  props: {},
  parts: {
    root: {
      slot: "grid",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The grid. With asChild it lays out its one child's children instead. The phone's is a View of rows (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: projectCards, description: "The cells." },
        columns: { type: "enum", options: ["1", "2", "3", "4", "5", "6", "12"], sample: "2", description: "A fixed number of equal columns. Left out, one." },
        minColumn: {
          type: "enum",
          options: ["sidebar", "rail", "pane-list", "pane-aside", "content-reading", "content-prose", "dialog-sm", "dialog-md", "dialog-auth"],
          description: "As many columns as fit, each at least this wide: a role of the layout widths (sidebar, pane-aside, content-reading…). Wins over columns. On the phone the count is worked out from the grid's own width, so it is one column until the grid has been measured.",
        },
        gap: { type: "enum", options: ["0", "1", "2", "3", "4", "5", "6", "8", "3xs", "2xs", "xs", "sm", "sm-md", "md", "md-lg", "lg", "lg-xl", "xl", "2xl", "3xl", "4xl", "5xl"], default: "0", sample: "3", description: "The space between cells: a step of the 4px scale (\"3\" is 12) or of the named space scale (\"sm\" is 8, \"md\" 12, \"lg\" 16), which follows the theme." },
        asChild: { type: "boolean", default: false, description: "Lays out its one child instead of a <div> of its own." },
        className: { type: "string", description: "Classes over the grid, merged over its own. Padding and size belong here: p-4, max-w-content-reading." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "A <div> (or its one child, with asChild) with display: grid from the shared spec; minColumn is an inline grid-template-columns over the width role's variable", import: 'import { Grid } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div> at desktop density", import: 'import { Grid } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View of rows of equal cells (React Native has no grid), measured with onLayout for minColumn", import: 'import { Grid } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It has no role and no name: it is only layout. Use asChild with a <ul> when the cells are a list."] },
  examples: [
    { name: "Project cards", description: "Four projects in two equal columns.", props: {}, width: 440 },
    { name: "Three columns", props: { columns: "3", gap: "2", children: projectCards.slice(0, 3) }, width: 520 },
    { name: "Fills the width", description: "minColumn sidebar: as many columns, at least a sidebar wide, as the width has room for: two here.", props: { minColumn: "sidebar" }, width: 600 },
    { name: "Narrow", description: "The same grid in a narrow pane: one column, never narrower than the role.", props: { minColumn: "sidebar" }, width: 280 },
  ],
  matrix: [{ prop: "gap", width: 360, values: ["0", "1", "2", "3", "4", "5", "6", "8"] }],
  edgeCases: [
    {
      title: "columns and minColumn together",
      platforms: ["web", "desktop", "mobile"],
      handling: "minColumn wins: the grid fills the width, and columns is ignored. Pass one of them.",
      example: { name: "Both", props: { columns: "4", minColumn: "sidebar" }, width: 600 },
    },
    {
      title: "An odd number of cells",
      platforms: ["web", "desktop", "mobile"],
      handling: "The last row has empty cells, which keep their width: a single card is not stretched across the grid.",
      example: { name: "One card", props: { children: [projectCard("Checkout revamp", "4 open tasks")] }, width: 440 },
    },
  ],
  related: ["stack", "surface"],
};

export default docs;
