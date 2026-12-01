import type { ComponentDocs, PartDocs, Scene } from "../../types";
import { channelList, scene, text } from "./scenes";

const part = (slot: string, element: string, description: string): PartDocs => ({
  slot,
  element,
  description,
  props: { children: { type: "node" }, className: { type: "string", description: "Classes over the part, merged over its own." }, style: { type: "object" } },
});

const header: Scene = scene("pane-header", {
  children: [
    scene("pane-header.heading", { children: [scene("pane-header.title", { children: "platform-eng" }), scene("pane-header.description", { children: "12 members" })] }),
    scene("pane-header.actions", { children: [scene("button", { variant: "secondary", size: "sm", children: "Invite" })] }),
  ],
});
const body = (lines: string[], extra: Record<string, unknown> = {}): Scene =>
  scene("pane.body", { "aria-label": "Messages", children: [scene("stack", { gap: "2", style: { padding: 16 }, children: lines.map((l) => text(l)) })], ...extra });
const LINES = ["Priya: the migration plan is in the doc", "Tomás: reviewing it now", "Fabric: summarised 148 unread messages from #design-crit", "Priya: ship the checkout copy today", "Tomás: copy is approved", "Fabric: the staging build is green"];
const footer: Scene = scene("pane.footer", { children: [text("Message #platform-eng")] });
const main = (...kids: Scene[]): Scene => scene("pane.main", { children: kids });
const aside: Scene = scene("pane.aside", { style: { padding: 12 }, children: channelList });

const docs: ComponentDocs = {
  id: "pane",
  name: "Pane",
  category: "layout",
  level: "organism",
  status: "draft",
  kind: "primitive",
  description:
    "A full-height pane: a main column with a header, a body that scrolls and a footer pinned under it (a composer), and an optional aside beside it. It is composed from parts (PaneMain, PaneBody, PaneFooter, PaneAside, with a PaneHeader in the main column) so a product passes exactly what the pane has, and it is built from Stack's flex classes, ScrollArea and PaneHeader. The pane fills the height it is given: size the thing around it.",
  props: {},
  parts: {
    root: {
      slot: "pane",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The pane, a row of the main column and the aside, as tall as its parent. With asChild it draws on its one child. The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: [main(header, body(LINES), footer)], description: "A PaneMain and, optionally, a PaneAside." },
        asChild: { type: "boolean", default: false, description: "Draws the pane on its one child instead of a <div> of its own." },
        className: { type: "string", description: "Classes over the pane, merged over its own." },
        style: { type: "object", description: "Inline style over the classes. Its height comes from its parent, or a class (h-full, h-screen)." },
      },
    },
    main: part("pane-main", "div", "The column that holds the header, the body and the footer."),
    body: {
      slot: "pane-body",
      element: "div",
      description: "The part that scrolls: a ScrollArea that takes the height the header and the footer leave. It takes ScrollArea's props.",
      props: {
        children: { type: "node" },
        axis: { type: "enum", options: ["y", "x", "both"], default: "y" },
        scrollbar: { type: "enum", options: ["drawn", "native"], default: "drawn", platforms: ["web", "desktop"], description: "Whose scrollbars the body shows: the kit's own (drawn) or the platform's (native), as ScrollArea's. Not applicable on the phone, whose ScrollView draws the system's." },
        "aria-label": { type: "string", platforms: ["web", "desktop"], description: "The body's accessible name, since it is focusable while it scrolls." },
        className: { type: "string", description: "Classes over the body, merged over its own." },
        style: { type: "object" },
      },
    },
    footer: part("pane-footer", "div", "Pinned under the body, under a hairline: a composer, a row of actions."),
    aside: part("pane-aside", "aside", "A detail column beside the main one, a pane-aside wide, with a hairline on its inner edge."),
  },
  platforms: {
    web: { status: "ready", base: "A <div> of parts drawn from the shared spec; the body is a Radix ScrollArea", import: 'import { Pane, PaneMain, PaneBody, PaneFooter } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same, at desktop density", import: 'import { Pane, PaneMain, PaneBody, PaneFooter } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "Views and a ScrollView through Uniwind with the same classes", import: 'import { Pane, PaneMain, PaneBody, PaneFooter } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["The body is a focusable region while it scrolls: give it an aria-label. Draw the aside as a named landmark by giving it an aria-label."] },
  examples: [
    { name: "Channel", props: { style: { height: 320 } }, width: 480 },
    { name: "With an aside", props: { children: [main(header, body(LINES, { "aria-label": "Messages" }), footer), aside], style: { height: 320 } }, width: 720 },
    { name: "No footer, scrolling", description: "Six lines in a 220-tall pane: the body scrolls under the header, and takes focus.", props: { children: [main(header, body(LINES))], style: { height: 220 } }, width: 480 },
  ],
  related: ["pane-header", "scroll-area", "side-column", "stack"],
};

export default docs;
