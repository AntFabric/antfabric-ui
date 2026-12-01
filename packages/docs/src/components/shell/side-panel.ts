import type { ComponentDocs, Scene } from "../../types";

const text = (value: string, weight?: number): Scene => ({ el: "text", text: value, ...(weight ? { style: { fontWeight: weight } } : {}) });
const stack = (gap: string, children: Scene[]): Scene => ({ el: "component", use: "stack", props: { gap, children } });

/** One reply: who wrote it, then what they wrote. */
const reply = (who: string, words: string): Scene => stack("1", [text(who, 600), text(words)]);

const REPLIES: Scene[] = [
  reply("Priya Raman", "Can we move the copy review to Thursday? Legal has not signed off the pricing line yet."),
  reply("Tomás Herrera", "Thursday works. I will hold the release notes until then."),
  reply("Amara Okafor", "Added the screenshots for the empty states to the checklist."),
];
const LONG: Scene[] = [
  ...REPLIES,
  reply("Kenji Watanabe", "The staging build is green; the search fix is in it."),
  reply("Priya Raman", "Thanks. Who is checking the onboarding emails?"),
  reply("Lena Fischer", "I am, this afternoon. Two of them still link to the old help page."),
  reply("Tomás Herrera", "Fixed the links. The preview should pick them up in a few minutes."),
  reply("Amara Okafor", "Confirmed on my side: both emails point at the new page."),
];
/** The comments a back step returns to, each with how many replies it has. */
const COMMENTS: Scene[] = [
  reply("Priya Raman · 3 replies", "Can we move the copy review to Thursday?"),
  reply("Kenji Watanabe · 1 reply", "The search fix is ready for review."),
  reply("Lena Fischer · no replies", "Two onboarding emails link to the old help page."),
];
/** A record's details, the other kind of panel: label over value. */
const DETAILS: Scene[] = [
  stack("1", [text("Owner", 600), text("Amara Okafor")]),
  stack("1", [text("Due", 600), text("Thursday, 4 December")]),
  stack("1", [text("Status", 600), text("In review")]),
];

/** A reply box, the usual footer: the field and the action that sends it. */
const REPLY_BOX: Scene[] = [
  { el: "component", use: "textarea", props: { placeholder: "Reply to the thread", rows: 2, resize: "none" } },
  { el: "component", use: "button", props: { size: "sm", children: "Reply" } },
];

const docs: ComponentDocs = {
  id: "side-panel",
  name: "Side panel",
  category: "shell",
  level: "organism",
  status: "draft",
  kind: "pattern",
  description:
    "A panel beside a pane's main column, with its own header (an optional ‹ back, the title, ✕) and a body that scrolls: replies to a comment, a record's details, an inspector. On web and desktop it docks in the layout beside the content, as PaneAside does, while its host is at least dockAt wide, and opens as the kit's Sheet from the right when it is not; mode forces either. The phone draws it as a full-height Sheet. Put it in a Pane after the PaneMain.",
  props: {},
  parts: {
    root: {
      slot: "side-panel",
      element: "aside",
      description:
        "Docked, a complementary region (<aside>) in the layout, a pane-aside wide with a hairline on its inner edge; as an overlay, the Sheet's panel (role dialog) on its scrim, at the same width. Drawn from its own data-slots: side-panel-header (the strip), side-panel-title, side-panel-description, side-panel-body (the ScrollArea, or the phone's ScrollView) and side-panel-footer (with footer). The ‹ (with onBack) and the ✕ are the kit's ghost icon Buttons, which keep their own data-slot (button); classNames styles them as side-panel-back and side-panel-close. The phone's root is the Sheet's (sheet-overlay, sheet-content) with the same parts inside.",
      required: true,
      props: {
        open: { type: "boolean", sample: true, description: "Open, when the app holds it (with onOpenChange). Left out, the panel holds its own, starting closed." },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close the panel asks for: the ✕ and Esc, and as an overlay a press on the scrim (the phone: the handle, a drag down, the backdrop and Android's back).",
        },
        title: { type: "string", sample: "Replies", description: "The panel's name, in its header: its accessible name too (the region's, or the dialog's). Left out, name the panel with aria-label." },
        description: { type: "string", sample: "On the launch checklist", description: "A line under the title, truncated." },
        onBack: { type: "event", description: "Draws a ‹ back button before the title, for a step back inside the panel (a reply thread back to the comments). Called with no arguments; the app changes what the panel shows." },
        mode: {
          type: "enum",
          options: ["auto", "docked", "overlay"],
          default: "auto",
          platforms: ["web", "desktop"],
          description: "docked: in the layout beside the content. overlay: the kit's Sheet from the right, modal. auto: docked while the host is at least dockAt wide, an overlay when narrower. The phone always draws the full-height Sheet.",
        },
        dockAt: {
          type: "number",
          default: 960,
          platforms: ["web", "desktop"],
          description:
            "The width in px of the panel's host (the Pane it sits in) at which auto docks. Measured on the host with a ResizeObserver, not the window. The default, 960, is a pane-aside panel (360) beside a main column of at least 600.",
        },
        "aria-label": { type: "string", platforms: ["web", "desktop"], description: "The panel's accessible name when it has no title." },
        children: { type: "node", sample: REPLIES, description: "What the panel holds: drawn in its body, padded, which scrolls under the header." },
        footer: { type: "node", description: "Pinned under the body (a reply box), under a hairline: it never scrolls away, and the body scrolls between the header and it. The same docked and as an overlay; on the phone it sits above the home inset and rises with the keyboard." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
        classNames: { type: "object", description: "Classes per part, by data-slot (side-panel-header, -title, -description, -body, -footer), merged over each part's own; side-panel-back and side-panel-close merge onto the header's Buttons." },
        style: { type: "object", description: "Inline style over the classes. Docked, its height comes from the Pane it sits in." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Docked, an <aside> drawn from the shared spec (packages/core/src/variants/shell/side-panel.ts) like PaneAside, with the kit's focus contract (useOverlayFocus, no trap); as an overlay, the kit's Sheet (Radix Dialog through SheetContent, its scrim, trap, Esc and focus return) holding the same header and body. The header's buttons are the kit's ghost icon Buttons; the body is ScrollArea. auto measures the host with a ResizeObserver",
      import: 'import { SidePanel } from "@antfabric/ui-react/shell"',
      notes: [
        "Until the host is measured (the server, the first render) an auto panel is docked, so a wide layout never flashes a scrim; the measure runs before the first paint.",
        "Docked, focus moves into the panel when it opens (not when it is open from the first render) and goes back to the opener when it closes, if focus was in the panel.",
        "As an overlay it is the Sheet: drawn in place in the catalogue's 640 × 420 window, portalled over the whole window in an app.",
      ],
      keyboard: [
        { keys: "Esc", action: "Closes the panel while focus is inside it (docked) or it is open (overlay); focus goes back to the opener" },
        { keys: "Tab", action: "Docked, moves through the panel and on past it; as an overlay, wraps inside it" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same @antfabric/ui-react component as the web, at desktop density",
      import: 'import { SidePanel } from "@antfabric/ui-react/shell"',
    },
    mobile: {
      status: "ready",
      base: "The kit's Sheet (its root and the drawer's full-height panel: scrim, handle, drag down, Android's back), with the panel's header (back, title, close) and a ScrollView body through Uniwind",
      import: 'import { SidePanel } from "@antfabric/ui-react-native/shell"',
      notes: ["mode and dockAt are the web's: a phone screen has no room for a panel beside its content, so it is always the full-height sheet.", "The back button is a chevron on iOS and an arrow on Android, as the mobile header's."],
      gestures: [{ gesture: "Drag the header or the handle down", action: "Closes the panel (onOpenChange(false))" }],
    },
  },
  a11y: {
    role: "complementary",
    label: "{title}",
    notes: [
      "Docked, a complementary region (<aside>) labelled by its title (aria-labelledby), else by aria-label. It does not trap focus.",
      "As an overlay, a dialog labelled by its title, else by aria-label, and described by its description; modal: Tab wraps inside and the page behind is inert.",
      "The ✕ is named Close and the ‹ Back (the kit's strings: close and back).",
    ],
  },
  examples: [
    { name: "Docked", description: "In the layout, a pane-aside wide, beside the content it belongs to.", props: { mode: "docked", style: { height: 360 } }, width: 400 },
    { name: "Overlay", description: "The kit's Sheet from the right, over a scrim; in an app it covers the whole window.", props: { mode: "overlay" }, width: 680, platforms: ["web", "desktop"] },
    {
      name: "Auto",
      description:
        "Docks while its host is at least dockAt (960) wide and opens over the content when it is narrower, measured on the host, not the window. The server draws it docked until the host is measured; here, in a 480-wide host, the catalogue opens it over the content.",
      props: { mode: "auto", style: { height: 360 } },
      width: 480,
    },
    { name: "With back", description: "onBack draws a ‹ before the title, for a step back inside the panel: one reply thread back to the comments.", props: { mode: "docked", onBack: true, style: { height: 360 } }, width: 400 },
    { name: "Details", description: "A record's details, the other kind of panel.", props: { mode: "docked", title: "Launch checklist", description: "Task", children: DETAILS, style: { height: 300 } }, width: 400 },
    { name: "Long body", description: "Only the body scrolls; the header stays.", props: { mode: "docked", children: LONG, style: { height: 320 } }, width: 400 },
    { name: "With a footer", description: "A reply box pinned under a long body: the body scrolls between the header and the footer.", props: { mode: "docked", children: LONG, footer: REPLY_BOX, style: { height: 420 } }, width: 400 },
  ],
  edgeCases: [
    {
      title: "Switching modes while open",
      platforms: ["web", "desktop"],
      handling:
        "Changing mode, or an auto panel's host crossing dockAt, keeps the panel open: it moves between the layout and the Sheet with its title and body. The body is drawn again in its new place, so keep state that must survive (a draft reply) in the app, not in the body's children.",
      example: { name: "Overlay", props: { mode: "overlay" }, width: 680 },
    },
    {
      title: "A narrow container",
      platforms: ["web", "desktop"],
      handling: "auto opens the panel over the content when its host is narrower than dockAt. A panel forced to docked is never wider than its host: in a host narrower than a pane-aside it fills it.",
      example: { name: "Docked in a 300-wide host", props: { mode: "docked", style: { height: 300 } }, width: 300 },
    },
    {
      title: "No title",
      platforms: ["web", "desktop"],
      handling: "The header keeps ‹ and ✕ and draws no heading; name the panel with aria-label (the phone: accessibilityLabel), which names the region or the dialog. With neither, it has no name: always give one.",
      example: { name: "Named by aria-label", props: { mode: "docked", title: "", description: "", "aria-label": "Task details", children: DETAILS, style: { height: 300 } }, width: 400 },
    },
    {
      title: "A footer with no body",
      platforms: ["web", "desktop", "mobile"],
      handling: "The body is still drawn, empty, and takes the height the header leaves, so the footer stays pinned at the foot of the panel rather than rising under the header.",
      example: { name: "Footer only", props: { mode: "docked", children: [], footer: REPLY_BOX, style: { height: 300 } }, width: 400 },
    },
  ],
  flows: [
    {
      id: "open-back-close",
      title: "Open, step back, close",
      description: "A reply thread opens beside its comment, steps back to the list of comments, then closes.",
      platforms: ["web", "desktop", "mobile"],
      width: 400,
      steps: [
        { kind: "data", title: "The app holds whether it is open, and which thread it shows", code: "const [open, setOpen] = useState(false)" },
        { kind: "trigger", title: "Press Reply on a comment" },
        { kind: "state", title: "The app opens the panel on that thread", code: "setOpen(true); setThread(comment.key)" },
        { kind: "result", title: "The replies show beside the comment (an overlay when the host is narrow), with a ‹ to go back" },
        { kind: "trigger", title: "Press ‹" },
        { kind: "event", title: "onBack", code: "onBack()" },
        { kind: "state", title: "The app shows the list of comments in the panel", code: "setThread(null)" },
        { kind: "trigger", title: "Press ✕" },
        { kind: "event", title: "onOpenChange(false)", code: "onOpenChange(false)" },
        { kind: "result", title: "The panel goes; focus goes back to Reply" },
      ],
      replay: [
        { step: 3, props: { mode: "docked", onBack: true, style: { height: 320 } }, press: "Back", hold: 1400 },
        { step: 6, props: { mode: "docked", title: "Comments", description: "On the launch checklist", children: COMMENTS, style: { height: 320 } }, press: "Close", hold: 1400 },
        { step: 9, props: { mode: "docked", open: false }, hold: 1000 },
      ],
    },
  ],
  related: ["pane", "sheet", "scroll-area", "app-shell"],
};

export default docs;
