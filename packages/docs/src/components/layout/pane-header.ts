import type { ComponentDocs, PartDocs, Scene } from "../../types";
import { scene } from "./scenes";

const part = (slot: string, element: string, description: string, extra: PartDocs["props"] = {}): PartDocs => ({
  slot,
  element,
  description,
  props: { children: { type: "node" }, className: { type: "string", description: "Classes over the part, merged over its own." }, style: { type: "object" }, ...extra },
});

const heading = (title: string, description?: string): Scene =>
  scene("pane-header.heading", {
    children: [scene("pane-header.title", { children: title }), ...(description ? [scene("pane-header.description", { children: description })] : [])],
  });
const invite = scene("pane-header.actions", { children: [scene("button", { variant: "secondary", size: "sm", children: "Invite" })] });
const tabs = scene("pane-header.below", { children: [scene("button", { variant: "ghost", size: "sm", children: "All" }), scene("button", { variant: "ghost", size: "sm", children: "Threads" }), scene("button", { variant: "ghost", size: "sm", children: "Files" })] });

const CHANNEL: Scene[] = [scene("pane-header.leading", { children: [{ el: "icon", icon: "hash" }] }), heading("platform-eng", "12 members · Code freeze Friday"), invite];

const docs: ComponentDocs = {
  id: "pane-header",
  name: "PaneHeader",
  category: "layout",
  level: "molecule",
  status: "draft",
  kind: "primitive",
  description:
    "The strip every pane starts with: a leading mark, the title over its description, the actions, and an optional second row of tabs or filters, under a hairline. It is composed from parts (PaneHeaderLeading, PaneHeaderHeading, PaneHeaderTitle, PaneHeaderDescription, PaneHeaderActions, PaneHeaderBelow) rather than slot props, as Dialog is, so a product passes exactly what it has. TitleBar and WebTopBar are window-level; this is a pane's.",
  props: {},
  parts: {
    root: {
      slot: "pane-header",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The strip, a wrapping row. With asChild it draws on its one child (a <header>). The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: CHANNEL, description: "The parts, in order." },
        asChild: { type: "boolean", default: false, description: "Draws the strip on its one child instead of a <div> of its own." },
        className: { type: "string", description: "Classes over the strip, merged over its own." },
        style: { type: "object", description: "Inline style over the classes." },
      },
    },
    leading: part("pane-header-leading", "div", "A mark or a back button before the heading."),
    heading: part("pane-header-heading", "div", "Groups the title and its description; it takes the room the leading and the actions leave."),
    title: part("pane-header-title", "h2", "The pane's name, on one line, an <h2> (the phone marks it a header)."),
    description: part("pane-header-description", "p", "A line under the title: a count, a topic."),
    actions: part("pane-header-actions", "div", "The controls at the end of the strip."),
    below: part("pane-header-below", "div", "A second row under the title, the strip's full width: tabs or filters."),
  },
  platforms: {
    web: { status: "ready", base: "A <div> of parts drawn from the shared spec; the title is an <h2>", import: 'import { PaneHeader, PaneHeaderHeading, PaneHeaderTitle } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same, at desktop density", import: 'import { PaneHeader, PaneHeaderHeading, PaneHeaderTitle } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "Views and Texts through Uniwind with the same classes", import: 'import { PaneHeader, PaneHeaderHeading, PaneHeaderTitle } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["The title is a heading (<h2>, accessibilityRole header). Draw the header with asChild on a <header> when it is the pane's banner."] },
  examples: [
    { name: "Channel header", props: {}, width: 480 },
    { name: "Title only", props: { children: [heading("Settings")] }, width: 480 },
    { name: "With tabs", description: "A second row under the title for filters.", props: { children: [heading("platform-eng"), invite, tabs] }, width: 480 },
    { name: "Long title", description: "The title and its description stay on one line each and are cut; the actions keep their size.", props: { children: [heading("Fabric summarised 148 unread messages from #design-crit and #platform-eng", "Both channels, since Friday"), invite] }, width: 320 },
  ],
  related: ["pane", "title-bar", "web-top-bar"],
};

export default docs;
