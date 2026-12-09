import { sheetScene } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";
import { textField } from "../../field-scenes";
import { itemScene } from "../../item-scenes";

const details: Scene[] = [
  textField({ label: "Name", value: "Grace Hopper" }),
  textField({ label: "Email", value: "grace@demo.test", type: "email", disabled: true }),
  { el: "text", text: "Roles decide what Grace can open and change. A change takes effect at once on every device.", style: { opacity: 0.7 } },
];

const close = (children: string, variant: "primary" | "secondary"): Scene =>
  variant === "secondary"
    ? { el: "component", use: "sheet.close", props: { asChild: true }, children: [{ el: "component", use: "button", props: { variant, children } }] }
    : { el: "component", use: "button", props: { variant, children } };

const actions: Scene[] = [close("Close", "secondary"), close("Save roles", "primary")];

const nav: Scene[] = [
  itemScene({ title: "Home", leading: "icon", icon: "house", selected: true }),
  itemScene({ title: "Sales", leading: "icon", icon: "briefcase" }),
  itemScene({ title: "Chat", leading: "icon", icon: "hash" }),
];

const notifications: Scene[] = ([
  ["Comment on the launch plan", "Priya Raman replied 2 minutes ago", "message-square"],
  ["Build finished", "Release 2.4 passed every check", "check"],
  ["New teammate", "Arjun Mehta joined the platform team", "users"],
  ["Review requested", "Sana Qureshi asked for a look at the billing page", "eye"],
  ["Deadline moved", "The audit is now due on Friday", "calendar"],
  ["Mention in a thread", "Ravi Nair mentioned you in the design review", "at-sign"],
  ["File shared", "Quarterly numbers were shared with you", "file"],
  ["Invitation accepted", "Meera Das accepted your invitation", "mail"],
  ["Storage nearly full", "The workspace has used 90% of its space", "briefcase"],
  ["Backup complete", "Last night's backup finished without errors", "check"],
  ["Password changed", "Your password was changed from a new device", "eye"],
  ["Meeting starts soon", "Weekly planning begins in 15 minutes", "calendar"],
  ["Comment resolved", "Tom Becker resolved a comment on the roadmap", "message-square"],
  ["Weekly summary", "Your activity for the week is ready to read", "file"],
] as [string, string, string][]).map(([title, subtitle, icon]) => itemScene({ title, subtitle, leading: "icon", icon }));

const docs: ComponentDocs = {
  id: "sheet",
  name: "Sheet",
  category: "overlays",
  level: "organism",
  status: "draft",
  description:
    "A panel that slides in from an edge of the window over a scrim, composed from its parts: SheetContent at a side, SheetHeader with the close button, SheetBody, SheetFooter. A record's details, a short form, a navigation drawer on a narrow window. Always modal: the page behind does not scroll and is out of reach until it closes. Not for a yes-or-no decision (Dialog) or a small panel that hangs from a control (Popover). The phone draws the bottom sheet.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "sheet",
      element: "Fragment",
      primitive: "radix-ui#Dialog.Root",
      required: true,
      description: "Holds whether the sheet is open; it draws nothing of its own (its parts do).",
      props: {
        open: { type: "boolean", sample: true, description: "Open, when the app holds it (with onOpenChange). Left out, the sheet holds its own, starting from defaultOpen." },
        defaultOpen: { type: "boolean", default: false, description: "Where an uncontrolled sheet starts." },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close: the trigger, the ✕, a SheetClose, Esc and a press on the scrim (the phone: the handle, a drag down and Android's back).",
        },
        modal: { type: "boolean", default: true, description: "The page behind is inert and does not scroll, and focus stays inside. Drawn in place (a catalogue's picture) it is never modal." },
        children: {
          type: "node",
          required: true,
          sample: sheetScene({ title: "Grace Hopper", subtitle: "grace@demo.test", body: details, footer: actions }),
          description: "The SheetTrigger and the SheetContent.",
        },
      },
    },
    trigger: {
      slot: "sheet-trigger",
      element: "button",
      primitive: "radix-ui#Dialog.Trigger",
      description: "The control that opens the sheet; focus comes back to it when the sheet closes. With asChild it is drawn on its one child (a Button).",
      props: { asChild: { type: "boolean", default: false }, children: { type: "node" }, className: { type: "string" }, onPress: { type: "event", platforms: ["mobile"] } },
    },
    portal: {
      slot: "sheet-portal",
      element: "Fragment",
      primitive: "radix-ui#Dialog.Portal",
      description: "Moves the overlay to the end of the document; drawn in place under AntFabricRoot portal={false}. SheetContent draws its own.",
      props: { children: { type: "node" }, container: { type: "object", description: "Where the portal mounts (default: the document's body)." } },
    },
    overlay: {
      slot: "sheet-overlay",
      element: "div",
      primitive: "radix-ui#Dialog.Overlay",
      description: "The scrim, which puts the panel at its side. SheetContent draws its own; a theme restyles it through [data-slot=\"sheet-overlay\"].",
      props: { children: { type: "node" }, className: { type: "string" }, style: { type: "object" }, side: { type: "enum", options: ["top", "right", "bottom", "left"], default: "right" } },
    },
    content: {
      slot: "sheet-content",
      element: "div",
      primitive: "radix-ui#Dialog.Content",
      required: true,
      description: "The panel on its scrim, in the portal. Focus moves in when it opens, Tab stays inside, and focus goes back where it was when it closes. Its width is the semantic w-sheet (480); another through className. A narrower window draws it full width.",
      props: {
        side: { type: "enum", options: ["top", "right", "bottom", "left"], description: "The edge it slides in from: right for details and forms, left for a navigation drawer (1.2's end and start), top and bottom for a tray. Left out, web and desktop draw it at the right, and the phone draws its bottom sheet. On the phone left and right are a panel the screen's height from that edge; top draws the bottom sheet." },
        showCloseButton: { type: "boolean", default: true, description: "Draws the ✕ at the end of the SheetHeader (1.2's showClose). On the phone a sheet with no header has no ✕: it has its handle, a drag down, the backdrop and back." },
        dismissible: { type: "boolean", default: true, description: "✕, Esc and a press on the scrim close it. Off while something must be finished first." },
        "aria-label": { type: "string", platforms: ["web", "desktop"], description: "The panel's accessible name when it has no title (a navigation drawer: \"Menu\")." },
        accessibilityLabel: { type: "string", platforms: ["mobile"], description: "The sheet's accessible name; left out, its title's words." },
        children: { type: "node", description: "The header, the body and the footer." },
        className: { type: "string", description: "Classes over the panel (w-71: a narrower drawer)." },
        style: { type: "object" },
      },
    },
    header: {
      slot: "sheet-header",
      element: "div",
      description: "The title strip, parted from the body by a hairline, with the ✕ at its end.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    title: {
      slot: "sheet-title",
      element: "h2",
      primitive: "radix-ui#Dialog.Title",
      description: "The sheet's name, on one line: its accessible name too. A sheet with no title names itself with aria-label (a navigation drawer: \"Menu\").",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    description: {
      slot: "sheet-description",
      element: "p",
      primitive: "radix-ui#Dialog.Description",
      description: "A line under the title (1.2's subtitle); on the phone it sits at the top of the body.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    body: {
      slot: "sheet-body",
      element: "div",
      description: "What the sheet is for; it scrolls when it is taller than the window, so the header and the footer stay.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    footer: {
      slot: "sheet-footer",
      element: "div",
      description: "The actions under the body, parted by a hairline, at the end of the row (1.2's footer).",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    close: {
      slot: "sheet-close",
      element: "button",
      primitive: "radix-ui#Dialog.Close",
      description: "Closes the sheet when pressed (onOpenChange(false)). The header's ✕ carries the same slot.",
      props: { asChild: { type: "boolean", default: false }, children: { type: "node" }, className: { type: "string" }, onPress: { type: "event", platforms: ["mobile"] } },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's Dialog (radix-ui#Dialog) with a side, drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/sheet.ts): a role=\"dialog\" panel the window's height, sliding in from its side over a scrim. Tab wraps inside, Esc and a press on the scrim close it (the top overlay only), the page's scroll is locked while it is open",
      import: "import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } from \"@antfabric/ui-react\"",
      notes: [
        "On the server, and in the catalogue's pictures, it is drawn in place in a 640 × 420 window.",
        "Focus moves to the first control in the sheet when it opens and back to what opened it when it closes.",
      ],
      keyboard: [
        { keys: "Esc", action: "Closes the sheet (when dismissible); focus goes back to the opener" },
        { keys: "Tab", action: "Moves through the sheet and wraps inside it" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same panel as web at desktop density",
      import: "import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody, SheetFooter } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "partial",
      base: "The Drawer's hosted bottom sheet with the sheet's parts: the title row with the ✕, the description at the top of the body and the footer under it; dragged down to dismiss. At `side=\"left\"` or `\"right\"` it is a panel the screen's height that slides in from that edge instead (a navigation drawer from the left, opened by MobileHeader's `leadingAction`): no handle, 320 wide and never more than five sixths of the screen, closed by its backdrop, a drag towards its edge, Android's back and the ✕ in its SheetHeader",
      import: "import { Sheet } from \"@antfabric/ui-react-native\"",
      alternative: "Drawer",
      notes: ["The ✕ is drawn in the SheetHeader: a sheet with no header has its handle (named Dismiss) and the drag down instead."],
    },
  },
  a11y: {
    role: "dialog",
    label: "{title}",
    notes: [
      "Labelled by its SheetTitle, else by aria-label.",
      "Modal: Tab wraps inside, the rest of the page is inert and hidden from assistive tech while it is open.",
    ],
  },
  examples: [
    {
      name: "Details with actions",
      description: "A person's details from a table row, with the footer's actions.",
      props: { children: sheetScene({ title: "Grace Hopper", subtitle: "grace@demo.test", body: details, footer: actions }) },
    },
    {
      name: "Navigation drawer",
      description: "From the left edge, no title: it names itself.",
      platforms: ["web", "desktop"],
      props: { children: sheetScene({ side: "left", className: "w-71", label: "Menu", showClose: false, body: nav }) },
    },
    {
      name: "Navigation drawer on the phone",
      description: "From the left edge, the screen's height: what a menu button in the MobileHeader opens.",
      platforms: ["mobile"],
      props: { children: sheetScene({ side: "left", title: "AntFabric", body: nav }) },
    },
    {
      name: "From the right on the phone",
      description: "The same panel from the right edge.",
      platforms: ["mobile"],
      props: { children: sheetScene({ side: "right", title: "Grace Hopper", subtitle: "grace@demo.test", body: details, footer: actions }) },
    },
    {
      name: "Taller than the window",
      description: "A long list in SheetBody: the header and the footer stay, the body scrolls.",
      props: { children: sheetScene({ title: "Notifications", subtitle: "Everything since Monday", body: notifications, footer: actions }) },
    },
  ],
  edgeCases: [
    {
      title: "Taller than the window",
      platforms: ["web", "desktop"],
      handling: "Only the body scrolls; the header and the footer stay in view. Long content goes inside SheetBody: put it straight into SheetContent and nothing scrolls. An element between SheetContent and SheetBody (a form, a wrapper) must be `flex flex-1 flex-col min-h-0` so it can shrink and the body can scroll.",
    },
    { title: "A window narrower than the sheet", platforms: ["web", "desktop"], handling: "The panel is never wider than the window: on a phone-width browser it fills it." },
    {
      title: "A right-click, or a press on the scrim's scrollbar",
      platforms: ["web", "desktop"],
      handling: "A press on the scrim cancels only when the primary button goes down and comes up on it. A right-click or middle-click, a press on the scrollbar of a scrim that scrolls, and a drag that starts on the scrim and ends in the panel (selecting its text) leave it open.",
    },
    {
      title: "Something must be finished first",
      platforms: ["web", "desktop", "mobile"],
      handling: "With `dismissible` off on SheetContent, Esc and the scrim do nothing and the ✕ is disabled (the phone draws none); the footer's actions close it.",
    },
    {
      title: "The status bar and the home indicator",
      platforms: ["mobile"],
      handling: "A panel at the left or the right is the screen's height: it keeps the status bar's height clear above its content and the home indicator's under it, as the bottom sheet keeps the home inset. The kit does not read the device's insets; a device whose top inset is taller pads SheetContent through `style`.",
    },
    {
      title: "Right-to-left on the phone",
      platforms: ["mobile"],
      handling: "React Native mirrors rows under a right-to-left layout (I18nManager), so `side=\"left\"` is the start edge there: the panel, its slide and the drag that closes it mirror together.",
    },
  ],
  related: ["dialog", "drawer", "popover", "mobile-header"],
};

export default docs;
