import type { ComponentDocs } from "../../types";
import { channelList } from "./scenes";

const docs: ComponentDocs = {
  id: "side-column",
  name: "SideColumn",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A fixed-width column with a hairline on its inner edge: a history rail, a folder column, a detail panel. Its width is a role of the layout widths (or any width through className), its ground a surface tone, and side says which edge of the window it sits on. NavRail and SidebarSection draw rows; this draws the column they sit in.",
  props: {},
  parts: {
    root: {
      slot: "side-column",
      element: "aside",
      primitive: "radix-ui#Slot.Root",
      description: "The column, an <aside>. With asChild it draws on its one child. The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: channelList, description: "What the column holds." },
        width: { type: "enum", options: ["sidebar", "rail", "pane-list", "pane-aside"], default: "sidebar", description: "The column's width, a role of the layout widths: sidebar 260, rail 64, pane-list 400, pane-aside 360. Any other through className (w-dialog-sm)." },
        tone: { type: "enum", options: ["background", "card", "muted", "sidebar", "raised", "chrome", "recessed"], default: "sidebar", description: "The ground, a surface tone." },
        side: { type: "enum", options: ["start", "end"], default: "start", description: "Which edge of the window it sits on, by reading direction. Its hairline is on the other, inner, edge." },
        "aria-label": { type: "string", platforms: ["web", "desktop"], sample: "Channels", description: "The column's accessible name, for the landmark list. The phone's is accessibilityLabel." },
        asChild: { type: "boolean", default: false, description: "Draws the column on its one child instead of an <aside> of its own." },
        className: { type: "string", description: "Classes over the column, merged over its own. Padding goes here: p-3." },
        style: { type: "object", sample: { padding: 12 }, description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "An <aside> (or its one child, with asChild) drawn from the shared spec", import: 'import { SideColumn } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <aside> at desktop density", import: 'import { SideColumn } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View with the same classes", import: 'import { SideColumn } from "@antfabric/ui-react-native"' },
  },
  a11y: { role: "complementary", label: "{aria-label}", notes: ["An <aside> is a landmark: name it so a screen reader's landmark list says which column it is."] },
  examples: [
    { name: "Channels", props: {}, width: 300 },
    { name: "At the end", description: "A detail panel on the far side: its hairline is on its start edge.", props: { side: "end", width: "pane-aside", tone: "card", "aria-label": "Details" }, width: 400 },
    { name: "Rail", props: { width: "rail", tone: "chrome" }, width: 100 },
  ],
  matrix: [{ prop: "side", width: 300 }],
  related: ["pane", "surface", "nav-rail"],
};

export default docs;
