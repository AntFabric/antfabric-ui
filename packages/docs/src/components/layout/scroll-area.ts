import type { ComponentDocs } from "../../types";
import { scene, text } from "./scenes";

const MESSAGES = [
  "Priya: the migration plan is in the doc",
  "Tomás: reviewing it now",
  "Fabric: summarised 148 unread messages from #design-crit",
  "Priya: ship the checkout copy today",
  "Tomás: copy is approved",
  "Fabric: the staging build is green",
].map((line) => text(line));

const docs: ComponentDocs = {
  id: "scroll-area",
  name: "ScrollArea",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A region that scrolls: a message list, a settings column, a wide table. Give it a size and it scrolls what does not fit, along y, x or both. On the web it is Radix's ScrollArea with the kit's bars, and it takes focus (with the kit's ring) while it has something to scroll, so a keyboard can scroll it with the arrow keys; give it an aria-label. On the phone it is a ScrollView.",
  props: {},
  parts: {
    root: {
      slot: "scroll-area",
      element: "div",
      primitive: "radix-ui#ScrollArea.Root",
      description: "The clipped box, with a viewport inside and the bars that show the scrolling. The phone's is a View around a ScrollView (react-native ScrollView).",
      required: true,
      props: {
        children: { type: "node", sample: [scene("stack", { gap: "2", children: MESSAGES })], description: "What scrolls." },
        axis: { type: "enum", options: ["y", "x", "both"], default: "y", description: "Which way it scrolls. both scrolls two ways and draws a corner." },
        "aria-label": { type: "string", platforms: ["web", "desktop"], sample: "Messages", description: "The region's accessible name. A region that scrolls is focusable, and a focusable region needs a name." },
        className: { type: "string", description: "Classes over the area, merged over its own. Its size goes here (h-64, grow); without one it is as tall as what it holds." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix ScrollArea (Root, Viewport, Scrollbar, Thumb, Corner) drawn from the shared spec; the viewport is focusable only while it overflows", import: 'import { ScrollArea } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same, at desktop density", import: 'import { ScrollArea } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View around a ScrollView; the bars are the system's", import: 'import { ScrollArea } from "@antfabric/ui-react-native"' },
  },
  a11y: { role: "region", label: "{aria-label}", notes: ["While it scrolls it is a focusable region named by aria-label; the arrow keys, Page Up and Page Down scroll it. When everything fits it is neither focusable nor a region."] },
  examples: [
    { name: "Messages", description: "A height of 120 and six lines: it scrolls, and takes focus.", props: { style: { height: 120 } }, width: 320 },
    { name: "Everything fits", props: { style: { height: 240 } }, width: 320 },
    { name: "Wide", description: "axis x: a row too wide for its box scrolls sideways.", props: { axis: "x", "aria-label": "Filters", children: [scene("row", { gap: "2", children: ["Unread", "Mentions", "Threads", "Saved", "Drafts", "Sent", "Archived"].map((t) => scene("button", { variant: "secondary", size: "sm", children: t })) })], style: { height: 56 } }, width: 280 },
  ],
  matrix: [{ prop: "axis", width: 240 }],
  related: ["pane", "stack"],
};

export default docs;
