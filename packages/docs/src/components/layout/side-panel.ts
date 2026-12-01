import type { ComponentDocs, PartDocs, Scene } from "../../types";
import { scene, text } from "./scenes";

const web = ["web", "desktop"] as ("web" | "desktop")[];

const internal = (slot: string, element: string, description: string): PartDocs => ({ slot, element, internal: true, description, props: {} });

const REPLIES = [
  "Priya Raman: the migration plan is in the doc, step 4 needs a second pair of eyes",
  "Tomás Ortega: reviewing it now",
  "Fabric: three of the five checks are green; the two left wait on the staging deploy",
  "Aisha Bello: I'll take the staging deploy after lunch",
];
const MEMBERS = ["Aisha Bello", "Marcus Chen", "Priya Raman", "Tomás Ortega", "Yuki Tanaka", "Fabric (AI agent)"];

const lines = (rows: string[]): Scene[] => [scene("stack", { gap: "3", style: { padding: 16 }, children: rows.map((r) => text(r)) })];
const header = (props: Record<string, unknown>): Scene => scene("side-panel.header", props);
const body = (label: string, rows: string[]): Scene => scene("side-panel.body", { "aria-label": label, children: lines(rows) });
const footer = (words: string): Scene => scene("side-panel.footer", { children: [text(words)] });

const thread: Scene[] = [header({ title: "Thread", icon: "messages-square", count: 4 }), body("Replies", REPLIES), footer("Reply…")];
const members: Scene[] = [
  header({ title: "Members", icon: "users", count: 48, back: true, actions: [scene("button", { variant: "ghost", size: "icon-sm", "aria-label": "Add people", children: [{ el: "icon", icon: "user-plus" }] })] }),
  body("Members", MEMBERS),
];

const docs: ComponentDocs = {
  id: "side-panel",
  name: "SidePanel",
  category: "layout",
  level: "organism",
  status: "draft",
  kind: "primitive",
  description:
    "A panel beside the content: a thread, the pinned messages, the files, the members, a record's details. It docks (a PaneAside) while its row has room and lies over the content on a scrim (a Sheet from the end edge) when it has not; the kit measures the row with a ResizeObserver, since a spec cannot query its container. Focus moves in when it opens and back to what opened it when it closes; Escape closes it unless a field has focus; its contents fade in when it switches from one panel to another (`view`).",
  props: {},
  parts: {
    root: {
      slot: "side-panel",
      element: "aside",
      required: true,
      description: "Docked, an <aside> (PaneAside: a pane-aside wide, a hairline on its inner edge) on the card's fill, the row's full height, named by `label`. Over the content, a Sheet's panel (role dialog, modal) from the end edge, as wide, on its scrim; a press on the scrim closes it.",
      props: {
        children: { type: "node", sample: thread, description: "A SidePanelHeader, a SidePanelBody and, optionally, a SidePanelFooter." },
        expanded: {
          type: "boolean",
          default: true,
          description: "Whether the panel is drawn. Escape, the header's ✕ and (over the content) a press on the scrim ask to close it.",
        },
        mode: {
          type: "enum",
          options: ["auto", "docked", "overlay"],
          default: "auto",
          description: "auto docks the panel while its row is at least `dockMinWidth` wide and lays it over the content below that (docked until the row is measured, as on a server render). docked and overlay fix it.",
        },
        dockMinWidth: {
          type: "number",
          default: 960,
          description: "The width of the panel's row, the content and the panel together, in px, from which an `auto` panel docks.",
        },
        view: {
          type: "string",
          default: "",
          sample: "thread",
          description: "What the panel holds (thread, pinned, files, members, details): when it changes, the contents fade in, as one panel switches to another.",
        },
        label: {
          type: "string",
          default: "",
          sample: "Thread",
          description: "The panel's accessible name: the landmark's while docked, the dialog's while over the content.",
        },
        onExpandedChange: {
          type: "event",
          args: "expanded: boolean",
          changes: "expanded",
          description: "The panel was closed from inside it (Escape, the ✕, the scrim). Focus has gone back to what opened it.",
        },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
        style: { type: "object", description: "Inline style over the classes. Docked, its height comes from its row." },
      },
    },
    header: {
      slot: "side-panel-header",
      element: "div",
      description: "The strip the panel starts with, under a hairline: back, the icon, the title and its count, the app's actions and the ✕.",
      props: {
        title: { type: "node", description: "The panel's name, on one line (an <h2>)." },
        icon: { type: "icon", description: "A mark before the title, in the muted ink." },
        count: { type: "number", default: 0, description: "How many the panel holds (replies, members, files), after the title. Zero draws nothing." },
        back: { type: "boolean", default: false, description: "Draws a back button first (inside a SidePanel), for a panel opened from another (a thread from the list of threads)." },
        onBack: { type: "event", description: "The back button was pressed." },
        actions: { type: "node", description: "The app's buttons (icon Buttons), before the ✕." },
        closable: { type: "boolean", default: true, description: "Draws the ✕ that closes the panel (inside a SidePanel)." },
        children: { type: "node", description: "Anything else in the strip, after the title and before the actions." },
        className: { type: "string", description: "Classes over the part, merged over its own." },
      },
    },
    body: {
      slot: "side-panel-body",
      element: "div",
      description: "The part that scrolls: a ScrollArea that takes the height the header and the footer leave. It takes ScrollArea's props.",
      props: {
        children: { type: "node" },
        axis: { type: "enum", options: ["y", "x", "both"], default: "y" },
        "aria-label": { type: "string", description: "The body's accessible name, since it is focusable while it scrolls." },
        className: { type: "string", description: "Classes over the body, merged over its own." },
        style: { type: "object" },
      },
    },
    footer: {
      slot: "side-panel-footer",
      element: "div",
      description: "Pinned under the body, over a hairline: a thread's reply composer, a row of actions.",
      props: { children: { type: "node" }, className: { type: "string", description: "Classes over the part, merged over its own." }, style: { type: "object" } },
    },
    anchor: internal("side-panel-anchor", "span", "Where the panel sits in its row while it lies over the content, drawn as nothing: the kit measures its parent."),
    view: internal("side-panel-view", "div", "The panel's contents, drawn again (and faded in) when `view` changes."),
    back: internal("side-panel-back", "button", "The header's back button (an icon Button, arrow left), named \"Back\"."),
    icon: internal("side-panel-icon", "svg", "The header's mark before the title."),
    title: internal("side-panel-title", "h2", "The header's title, on one line."),
    count: internal("side-panel-count", "span", "How many the panel holds, in tabular figures after the title."),
    actions: internal("side-panel-actions", "div", "The header's row of the app's buttons."),
    close: internal("side-panel-close", "button", "The header's ✕ (an icon Button), named \"Close panel\", which closes the panel."),
  },
  platforms: {
    web: {
      status: "ready",
      base: "PaneAside while docked, a Radix Dialog (the kit's Sheet, from the end edge) while over the content; ScrollArea for the body; classes from the shared spec (packages/core/src/variants/layout/side-panel.ts)",
      import: "import { SidePanel, SidePanelHeader, SidePanelBody, SidePanelFooter } from \"@antfabric/ui-react\"",
      notes: [
        "Put the panel in the row beside the content (a Pane's row, beside its PaneMain): it measures that row. Under `dockMinWidth` it moves over the content on a scrim and back beside it when there is room again.",
        "Docked, the panel takes focus only when it opens while the page is up (never when the page is drawn with it open) and gives it back to what opened it when it closes. Over the content it is a modal dialog: focus stays inside until it closes.",
        "Escape closes the panel unless a field has focus (a composer's draft, a search) or a control inside is open; Escape there belongs to it.",
        "Switching panels (`view`: thread, then members) draws the new contents and fades them in; reduced motion turns the fade off.",
      ],
      keyboard: [
        { keys: "Escape", action: "Closes the panel, unless a field has focus" },
        { keys: "Tab", action: "Moves through the panel (and stays in it while it lies over the content)" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same as web, at desktop density",
      import: "import { SidePanel, SidePanelHeader, SidePanelBody, SidePanelFooter } from \"@antfabric/ui-react\"",
      keyboard: [{ keys: "Escape", action: "Closes the panel, unless a field has focus" }],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone has no room beside the content: the thread, the members or the details open as a screen of their own, pushed onto the stack, with the MobileHeader's back.",
    },
  },
  a11y: {
    role: "complementary, or dialog over the content",
    notes: [
      "Docked, the panel is a complementary landmark named by `label`; over the content, a modal dialog named by it.",
      "The header's title is an <h2>; back and ✕ are named icon buttons.",
      "Focus moves into the panel when it opens and back to what opened it when it closes; while it lies over the content, Tab stays inside.",
    ],
  },
  examples: [
    { name: "A thread, docked", props: { mode: "docked", style: { height: 360 } }, width: 360 },
    { name: "Over the content", props: { mode: "overlay" }, width: 680 },
    { name: "Members, from another panel", props: { mode: "docked", view: "members", label: "Members", children: members, style: { height: 360 } }, width: 360 },
  ],
  edgeCases: [
    {
      title: "The window narrows while the panel is docked",
      platforms: web,
      handling: "Below `dockMinWidth` the panel moves over the content on a scrim, and back beside it when the row widens again. Its contents are drawn again in the new place, so the app keeps what they hold (a draft, a scroll) in its own state.",
    },
    {
      title: "A field has focus",
      platforms: web,
      handling: "Escape in the thread's composer or a search clears or cancels there; it never closes the panel under the person typing.",
    },
    {
      title: "Nothing to count",
      platforms: web,
      handling: "A count of zero draws nothing after the title, never a 0.",
      example: { name: "No count", props: { mode: "docked", children: [header({ title: "Pinned", icon: "pin", count: 0 }), body("Pinned messages", ["Nothing is pinned in #platform-eng yet."])], style: { height: 240 } }, width: 360 },
    },
  ],
  related: ["pane", "sheet", "pane-header", "scroll-area"],
  flows: [
    {
      id: "open-thread",
      title: "Open a thread beside the channel",
      description: "Replying in a thread opens the panel beside the conversation; the ✕ closes it and focus goes back to the message's Reply button.",
      platforms: web,
      steps: [
        { kind: "trigger", title: "Press Reply in thread on a message" },
        { kind: "state", title: "The app opens the thread panel", code: "setPanel({ view: \"thread\", id: message.id })" },
        { kind: "motion", title: "The thread fades in beside the channel", enter: "fade" },
        { kind: "trigger", title: "Press the ✕" },
        { kind: "event", title: "The panel asks to close", code: "onExpandedChange(false)" },
        { kind: "result", title: "The panel goes; focus is back on Reply in thread" },
      ],
      replay: [
        { step: 0, hold: 900, props: { mode: "docked", expanded: false, style: { height: 360 } } },
        { step: 2, hold: 1600, props: { mode: "docked", expanded: true, style: { height: 360 } } },
        { step: 3, hold: 900, props: { mode: "docked", expanded: true, style: { height: 360 } }, press: "Close panel" },
        { step: 5, hold: 1200, props: { mode: "docked", expanded: false, style: { height: 360 } } },
      ],
      width: 360,
    },
  ],
};

export default docs;
