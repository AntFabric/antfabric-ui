import type { ComponentDocs } from "../../types";
import { scene, text, tile } from "./scenes";

const TILES = [tile("Review the migration plan"), tile("Reply to Priya in #platform-eng"), tile("Ship the checkout copy")];

const docs: ComponentDocs = {
  id: "stack",
  name: "Stack",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A flex container: it lays its children out in a column or a row, with a gap, and says how they line up. It draws nothing of its own, and nothing in it is interactive. Padding, margin and size are utility classes through className (p-4, w-sidebar, grow), not props, so there is one way to write each. A Row is a Stack that is a row and centres its children.",
  props: {},
  parts: {
    root: {
      slot: "stack",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The container. With asChild it lays out its one child (a <ul>, a <nav>, a <form>) instead. The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: TILES, description: "What it lays out." },
        direction: { type: "enum", options: ["row", "column"], default: "column", description: "row lays children out across, column down." },
        gap: { type: "enum", options: ["0", "1", "2", "3", "4", "5", "6", "8", "3xs", "2xs", "xs", "sm", "sm-md", "md", "md-lg", "lg", "lg-xl", "xl", "2xl", "3xl", "4xl", "5xl"], default: "0", sample: "3", description: "The space between children: a step of the 4px scale (\"3\" is 12) or of the named space scale (\"sm\" is 8, \"md\" 12, \"lg\" 16), which follows the theme." },
        align: { type: "enum", options: ["start", "center", "end", "stretch", "baseline"], default: "stretch", description: "How children sit across the direction. stretch fills it." },
        justify: { type: "enum", options: ["start", "center", "end", "between", "around", "evenly"], default: "start", description: "How children share the room along the direction." },
        wrap: { type: "boolean", default: false, description: "Children that do not fit go on a new line instead of squeezing." },
        asChild: { type: "boolean", default: false, description: "Lays out its one child instead of a <div> of its own. The child keeps its element, its props and its own className." },
        className: { type: "string", description: "Classes over the stack, merged over its own. Padding and size belong here: p-4, w-sidebar, max-w-content-prose, grow." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "A <div> (or its one child, with asChild) drawn with Tailwind classes from the shared spec (packages/core/src/variants/layout/layout.ts)", import: 'import { Stack } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div> at desktop density", import: 'import { Stack } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View through Uniwind with the same classes; a view is already a column, so only a row says its direction", import: 'import { Stack } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It has no role and no name: it is only layout. Give the child a role (asChild with a <nav> or a <ul>) when the group means something to a screen reader."] },
  examples: [
    { name: "Column", props: { gap: "2" }, width: 320 },
    { name: "Row", props: { direction: "row", gap: "2", align: "center", children: [tile("Inbox"), tile("Drafts"), tile("Sent")] }, width: 360 },
    { name: "Spread", props: { direction: "row", justify: "between", children: [text("Platform Engineering", 600), text("12 members")] }, width: 320 },
    { name: "Wrapping", description: "Four filters in a row too narrow for them: the last wraps onto a new line.", props: { direction: "row", wrap: true, gap: "2", children: [tile("Unread"), tile("Mentions"), tile("Threads"), tile("Saved")] }, width: 200 },
  ],
  matrix: [{ prop: "gap", width: 240, values: ["0", "1", "2", "3", "4", "5", "6", "8"] }],
  edgeCases: [
    {
      title: "Padding and size",
      platforms: ["web", "desktop", "mobile"],
      handling: "There is no padding or width prop. Write p-4, w-sidebar or grow in className; tailwind-merge resolves a class that conflicts with one the stack sets, the last one winning.",
      example: { name: "Padding", props: { gap: "1", style: { padding: 16 }, children: [scene("surface", { tone: "muted", children: [text("Padding is a class or a style, never a prop")] })] }, width: 320 },
    },
  ],
  related: ["row", "grid", "spacer", "surface"],
};

export default docs;
