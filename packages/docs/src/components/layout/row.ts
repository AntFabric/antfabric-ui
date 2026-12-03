import type { ComponentDocs } from "../../types";
import { channelHeader, text, tile } from "./scenes";

const docs: ComponentDocs = {
  id: "row",
  name: "Row",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A Stack that is a row and centres its children across: a header, a toolbar, a line of a list. It is the one to reach for when things sit side by side, and Spacer pushes the ones after it to the far end. Padding, margin and size are classes through className, as on Stack.",
  props: {},
  parts: {
    root: {
      slot: "row",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The row. With asChild it lays out its one child instead. The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: channelHeader, description: "What sits in the row." },
        gap: { type: "enum", options: ["0", "1", "2", "3", "4", "5", "6", "8", "3xs", "2xs", "xs", "sm", "sm-md", "md", "md-lg", "lg", "lg-xl", "xl", "2xl", "3xl", "4xl", "5xl"], default: "0", sample: "2", description: "The space between children: a step of the 4px scale (\"2\" is 8) or of the named space scale (\"sm\" is 8, \"md\" 12, \"lg\" 16), which follows the theme." },
        align: { type: "enum", options: ["start", "center", "end", "stretch", "baseline"], default: "center", description: "How children sit across the row. Centred by default; baseline lines up the first line of text." },
        justify: { type: "enum", options: ["start", "center", "end", "between", "around", "evenly"], default: "start", description: "How children share the room along the row." },
        wrap: { type: "boolean", default: false, description: "Children that do not fit go on a new line instead of squeezing." },
        asChild: { type: "boolean", default: false, description: "Lays out its one child instead of a <div> of its own." },
        className: { type: "string", description: "Classes over the row, merged over its own. Padding and size belong here: px-4, h-top-bar." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "A <div> (or its one child, with asChild) drawn with Tailwind classes from the shared spec (packages/core/src/variants/layout/layout.ts)", import: 'import { Row } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div> at desktop density", import: 'import { Row } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View through Uniwind with flex-row and the same classes", import: 'import { Row } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It has no role and no name: it is only layout. Use asChild with a <header> or a <nav> when the row is a landmark."] },
  examples: [
    { name: "Channel header", description: "A hash and the channel's name, its unread count, a Spacer, and a ghost action pushed to the far end.", props: { style: { padding: 12 } }, width: 360 },
    { name: "Spread", props: { justify: "between", children: [text("Platform Engineering", 600), text("12 members")] }, width: 320 },
    { name: "Top aligned", description: "align start leaves a short child at the top of a tall one.", props: { align: "start", gap: "3", children: [tile("Fabric summarised 148 unread messages from #design-crit"), text("2m")] }, width: 320 },
    { name: "Wrapping", props: { wrap: true, gap: "2", children: [tile("Unread"), tile("Mentions"), tile("Threads"), tile("Saved")] }, width: 200 },
  ],
  matrix: [{ prop: "justify", width: 320 }],
  related: ["stack", "spacer", "surface"],
};

export default docs;
