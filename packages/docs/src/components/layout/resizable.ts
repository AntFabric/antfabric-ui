import { inboxScene, stackedScene, threePanelScene } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "resizable",
  name: "Resizable",
  category: "layout",
  level: "organism",
  status: "draft",
  kind: "primitive",
  description:
    "Panels side by side or stacked, parted by a line the person drags or moves with the arrow keys: the inbox's list against its reading pane, an editor over its preview. Each panel names its size as a percentage of the group and may name a least and a most. The sizes can be saved in the browser. A phone has no pointer to drag with, so it does not draw it: use a sheet or a stack there.",
  props: {},
  parts: {
    root: {
      slot: "resizable-panel-group",
      element: "div",
      primitive: "react-resizable-panels#PanelGroup",
      required: true,
      description: "The group, the kit's ResizablePanelGroup (the bare Resizable is the same component). It fills the height it is given: size the thing around it, or give it a height.",
      props: {
        children: { type: "node", sample: inboxScene(), description: "ResizablePanels with a ResizableHandle between each pair." },
        direction: { type: "enum", options: ["horizontal", "vertical"], default: "horizontal", description: "horizontal puts the panels side by side, parted by vertical lines; vertical stacks them, parted by horizontal lines." },
        onLayout: { type: "event", args: "sizes: number[]", description: "Called with every panel's size (a percentage of the group, in order) as a drag or a key leaves them." },
        autoSaveId: { type: "string", description: "Saves the sizes in the browser under this key and restores them next time." },
        className: { type: "string", description: "Classes over the group, merged over its own." },
        style: { type: "object", description: "Inline style over the classes: its height, where a class is not at hand." },
      },
    },
    panel: {
      slot: "resizable-panel",
      element: "div",
      primitive: "react-resizable-panels#Panel",
      required: true,
      description: "One panel: a column that may shrink and holds what it is given.",
      props: {
        children: { type: "node", description: "What the panel holds." },
        defaultSize: { type: "number", sample: 36, description: "Its size at first, as a percentage of the group. Panels that name none share what the others leave." },
        minSize: { type: "number", sample: 25, description: "The least it can be dragged to, as a percentage." },
        maxSize: { type: "number", description: "The most it can be dragged to, as a percentage." },
        collapsible: { type: "boolean", default: false, description: "It may be dragged shut, or shut and opened with Enter on its handle." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
    handle: {
      slot: "resizable-handle",
      element: "div",
      primitive: "react-resizable-panels#PanelResizeHandle",
      required: true,
      description:
        "The line between two panels, a separator the library names (aria-valuenow is the panel's size): drag it, or focus it and press an arrow key. It is a hairline that turns darker on hover and while dragged, with the kit's focus ring on the keyboard. With withHandle it carries a small grip (slot resizable-grip, its dots resizable-grip-icon).",
      props: {
        withHandle: { type: "boolean", default: false, description: "Draws a grip on the line, so it can be seen and found." },
        disabled: { type: "boolean", default: false, description: "It cannot be dragged or moved with the keys." },
        className: { type: "string", description: "Classes over the handle, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "react-resizable-panels 3.0.6 behind primitives/resizable.ts: panels sized by flex-grow, handles as separators, Tailwind classes over the shared spec (packages/core/src/variants/layout/resizable.ts)",
      import: 'import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@antfabric/ui-react"',
      keyboard: [
        { keys: "ArrowLeft / ArrowRight", action: "On a handle between side-by-side panels: moves the line one step" },
        { keys: "ArrowUp / ArrowDown", action: "On a handle between stacked panels: moves the line one step" },
        { keys: "Home / End", action: "Takes the line to the least or the most the panels allow" },
        { keys: "Enter", action: "Shuts or opens the collapsible panel the handle is beside" },
      ],
    },
    desktop: { status: "ready", base: "The same panels at desktop density", import: 'import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@antfabric/ui-react"' },
    mobile: {
      status: "not-applicable",
      alternative: "A phone has no pointer to drag a line with and no room for two panes. Show the list, and push the detail over it (a stack), or open it in a sheet.",
    },
  },
  a11y: {
    role: "separator",
    label: "{aria-label}",
    notes: [
      "Each handle is a focusable separator that carries aria-valuenow, aria-valuemin and aria-valuemax for the panel before it, and moves with the arrow keys.",
      "The focus ring is drawn on the line itself (the neighbouring panels do not paint over it).",
      "Give the group's panels names (aria-label) when they are landmarks, such as a list and its reading pane.",
    ],
  },
  examples: [
    { name: "Inbox: list and reading pane", description: "The list at 36%, the reading pane the rest; a grip on the line.", props: {}, width: 720 },
    { name: "Stacked", props: { direction: "vertical", children: stackedScene(), style: { height: 280 } }, width: 480 },
    { name: "Three panels", props: { children: threePanelScene() }, width: 840 },
    { name: "A bare line", description: "No grip: a hairline, still draggable and still keyboard-operable.", props: { children: inboxScene({ withGrip: false }) }, width: 720 },
  ],
  matrix: [
    {
      prop: "direction",
      width: 560,
      cases: [
        { name: "horizontal", props: { direction: "horizontal" } },
        { name: "vertical", props: { direction: "vertical", children: stackedScene(), style: { height: 240 } } },
      ],
    },
  ],
  edgeCases: [
    {
      title: "A narrow group",
      platforms: ["web", "desktop"],
      handling: "Each panel stops at its minSize, so the list cannot be dragged away: the line stays where the least allows and the rest of the group is the reading pane's.",
      example: { name: "Narrow", props: { children: inboxScene({ sizes: [30, 70] }), style: { height: 240 } }, width: 360 },
    },
  ],
  related: ["pane", "side-column", "scroll-area"],
};

export default docs;
