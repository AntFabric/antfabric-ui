import { dropdownMenuScene, popoverScene } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";
import { checkboxField } from "../../choice-scenes";

/** A DropdownMenu panel open in place: already a card, so the popover round it is `bare`. */
const profileMenu: Scene = {
  el: "component",
  use: "dropdown-menu",
  props: { open: true },
  children: dropdownMenuScene({
    label: "Your profile",
    rows: [
      { type: "label", label: "priya.raman@example.com" },
      { label: "My account", icon: "user-round" },
      { label: "Notification settings", icon: "bell" },
      { type: "separator" },
      { label: "Sign out", icon: "log-out" },
    ],
  }),
};

const filters: Scene = {
  el: "view",
  style: { gap: 8, width: 240 },
  children: [
    { el: "text", text: "Show", style: { fontWeight: 600 } },
    checkboxField({ label: "Unread only" }, { checked: true }),
    checkboxField({ label: "Mentions" }, { checked: false }),
    checkboxField({ label: "From people I follow" }, { checked: false }),
  ],
};

/** A message's actions bar: three icon buttons the popover does not draw, which the panel hangs from. */
const actionsBar: Scene = {
  el: "view",
  style: { direction: "row", gap: 2, padding: 2, bg: "$color.background.card", radius: "$radius.control", borderWidth: 1, borderStyle: "solid", borderColor: "$color.border.subtle", alignSelf: "flex-start" },
  children: [
    { el: "component", use: "icon-button", props: { icon: "smile-plus", label: "Add reaction", size: "sm" } },
    { el: "component", use: "icon-button", props: { icon: "reply", label: "Reply in thread", size: "sm" } },
    { el: "component", use: "icon-button", props: { icon: "ellipsis", label: "More actions", size: "sm" } },
  ],
};

const reactions: Scene = {
  el: "view",
  style: { gap: 4, width: 200 },
  children: [
    { el: "text", text: "React with", style: { fontWeight: 600 } },
    { el: "text", text: "👍  ❤️  😂  🎉  👀  ✅", style: { fontSize: 18 } },
  ],
};

const docs: ComponentDocs = {
  id: "popover",
  name: "Popover",
  category: "overlays",
  level: "molecule",
  status: "draft",
  description:
    "A panel that hangs from a control, or from any element the app points it at: a menu, a short form, a list, a card of anything. Composed from PopoverTrigger, PopoverAnchor, PopoverContent and PopoverClose. It floats above the page in the overlay layer (whatever the page's overflow), flips to the other side where there is no room, follows its anchor as the page scrolls, and closes on Esc and a press outside, giving focus back to the trigger. Not for a decision that blocks the page (Dialog) or a side panel (Sheet).",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "popover",
      element: "Fragment",
      primitive: "radix-ui#Popover.Root",
      required: true,
      description: "Holds whether the panel is open; on the web it draws nothing of its own (its parts do). On the phone it is the view the trigger and, with no overlay host, the panel sit in.",
      props: {
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Open, when the app holds it (with onOpenChange). Left out, the popover holds its own, starting from defaultOpen. A press on the trigger toggles it; Esc and a press outside close it.",
        },
        defaultOpen: { type: "boolean", default: false, description: "Where an uncontrolled popover starts." },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close: the trigger, Esc, a press outside, the phone's backdrop and Android's back, and a PopoverClose.",
        },
        modal: {
          type: "boolean",
          default: false,
          description: "Tab stays inside the panel, and the rest of the page is inert until it closes. Most popovers are not modal. On the phone the screen behind is only hidden from a screen reader. Drawn in place under autoFocus={false} (a catalogue's pictures) a popover is never modal.",
        },
        children: {
          type: "node",
          required: true,
          sample: popoverScene({ trigger: "Filters", label: "Filters", content: [filters] }),
          description: "The PopoverTrigger (or a PopoverAnchor) and the PopoverContent.",
        },
      },
    },
    trigger: {
      slot: "popover-trigger",
      element: "button",
      primitive: "radix-ui#Popover.Trigger",
      description: "The control that toggles the panel. It is told it opens a dialog (aria-haspopup), whether it is open (aria-expanded) and which panel (aria-controls). With asChild it is drawn on its one child (a Button).",
      props: {
        asChild: { type: "boolean", default: false },
        children: { type: "node" },
        className: { type: "string" },
        disabled: { type: "boolean", default: false, platforms: ["mobile"] },
        onPress: { type: "event", platforms: ["mobile"] },
      },
    },
    anchor: {
      slot: "popover-anchor",
      element: "div",
      primitive: "radix-ui#Popover.Anchor",
      description: "Where the panel hangs from when that is not its trigger: an element the popover does not draw (a message's actions bar, a row, a field), or a virtual rect. The panel is placed from the anchor; the trigger, if there is one, still gets focus back. On the phone the anchor is measured each time the panel opens.",
      props: {
        asChild: { type: "boolean", default: false, description: "Draws the anchor on its one child instead of a div." },
        virtualRef: { type: "object", platforms: ["web", "desktop"], description: "A ref to anything with getBoundingClientRect(): anchors the panel to a point or a rect with no element of its own (a context menu opened at the pointer)." },
        children: { type: "node" },
        className: { type: "string" },
        style: { type: "object", platforms: ["mobile"] },
      },
    },
    portal: {
      slot: "popover-portal",
      element: "Fragment",
      primitive: "radix-ui#Popover.Portal",
      description: "Moves the panel to the end of the document, out of any overflow; drawn in place under AntFabricRoot portal={false} (a catalogue, a server render). On the phone it moves into the overlay host when a ThemeProvider portalHost is above. PopoverContent draws its own.",
      props: {
        children: { type: "node" },
        container: { type: "object", description: "Where the portal mounts (default: the document's body)." },
      },
    },
    content: {
      slot: "popover-content",
      element: "div",
      primitive: "radix-ui#Popover.Content",
      required: true,
      description: "The panel. Focus moves in when it opens and back to the trigger when it closes. It is as wide as its content: a width is the product's, className=\"w-72\", and a panel exactly as wide as its trigger (1.2's matchTrigger) is className=\"w-(--radix-popover-trigger-width)\".",
      props: {
        side: {
          type: "enum",
          options: ["top", "bottom", "left", "right"],
          default: "bottom",
          description: "Which side of the trigger (or anchor) the panel hangs on. Where that side has no room and the other has more, it flips. The phone places it above or below: left and right fall back to below.",
        },
        align: {
          type: "enum",
          options: ["start", "center", "end"],
          default: "start",
          description: "Which edge of the trigger the panel lines up with along that side (start is the reading start: the left in a left-to-right page). end suits a trigger at the window's right edge, such as an avatar.",
        },
        sideOffset: { type: "number", default: 6, description: "The gap between the trigger and the panel, in px (points on the phone)." },
        bare: { type: "boolean", default: false, description: "No card: no fill, edge, corner, shadow or padding. For content that is already a card, such as a DropdownMenu's panel." },
        "aria-label": { type: "string", platforms: ["web", "desktop"], description: "The panel's accessible name, when its content does not name itself (a DropdownMenu names itself)." },
        accessibilityLabel: { type: "string", platforms: ["mobile"], description: "The panel's accessible name on the phone, when its content does not name itself." },
        children: { type: "node", description: "What the panel holds: a list, a form, a DropdownMenu panel (with bare), a card of anything." },
        className: { type: "string", description: "Classes over the panel, merged over its own: a width (w-72), or w-(--radix-popover-trigger-width) to match the trigger." },
      },
    },
    close: {
      slot: "popover-close",
      element: "button",
      primitive: "radix-ui#Popover.Close",
      description: "Closes the popover when pressed (onOpenChange(false)): Done, Cancel. With asChild it is drawn on its one child (a Button).",
      props: {
        asChild: { type: "boolean", default: false },
        children: { type: "node" },
        className: { type: "string" },
        onPress: { type: "event", platforms: ["mobile"] },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's Popover (radix-ui#Popover), drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/popover.ts): the panel is a <div role=\"dialog\"> (or its content's own role when bare) in a portal, placed by Radix's popper from the trigger or the anchor, flipped and kept inside the window, re-placed on scroll and resize",
      import: "import { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose } from \"@antfabric/ui-react\"",
      notes: [
        "Only the top overlay takes Esc and a press outside: a popover opened from a dialog closes before the dialog does, and one opened from the panel's content closes first.",
        "On the server, and in the catalogue's pictures, the panel is drawn in place under its trigger (AntFabricRoot portal={false}); in an app it moves into the portal.",
        "The trigger toggles the panel itself: an app passes open and onOpenChange, and does not toggle it again from the trigger's own onClick. With a PopoverAnchor and no trigger the app opens it with open.",
        "1.2's content prop is the PopoverContent's children, label is its aria-label, width is className=\"w-72\", matchTrigger is className=\"w-(--radix-popover-trigger-width)\", and showTrigger and triggerLabel are the app's own PopoverTrigger and Button.",
      ],
      keyboard: [
        { keys: "Enter / Space on the trigger", action: "Opens the panel; focus moves to its first control" },
        { keys: "Esc", action: "Closes it; focus goes back to the trigger" },
        { keys: "Tab", action: "Moves through the panel; with modal it stays inside" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density",
      import: "import { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives Popover (rn-primitives#popover): the root is a view round the trigger; the panel is drawn into the overlay host (ThemeProvider portalHost) over a transparent backdrop button, placed from the trigger's (or the anchor's) measureInWindow and flipped where there is no room; Android's back and a press on the backdrop close it. With no host it is drawn in place under its trigger",
      import: "import { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose } from \"@antfabric/ui-react-native\"",
      notes: [
        "A hosted panel opens from its trigger (a press measures it), not from open alone: the primitive needs the trigger's position. A PopoverAnchor is measured each time the panel opens, and the panel is placed from it.",
        "The backdrop is a button named Close (common's close), so a screen reader can put the panel away as a press outside does.",
        "The phone places the panel above or below its trigger; left and right fall back to below.",
        "It does not follow a scroll under it, which the overlay stops anyway.",
      ],
    },
  },
  a11y: {
    role: "dialog",
    notes: [
      "The trigger gets aria-haspopup (\"dialog\"), aria-expanded and, while open, aria-controls. A panel of a DropdownMenu (bare) drops the dialog role: the menu names itself.",
      "Name the panel with aria-label unless its content names itself.",
      "Focus moves into the panel when it opens and back to the trigger when it closes, unless the person moved it elsewhere.",
    ],
  },
  examples: [
    {
      name: "Filters",
      description: "A short form hanging under its button.",
      props: { children: popoverScene({ trigger: "Filters", label: "Filters", content: [filters] }) },
    },
    {
      name: "A menu (bare)",
      description: "A DropdownMenu's panel is already a card, so the popover draws none round it. end lines it up with a trigger at the window's right edge.",
      props: { children: popoverScene({ trigger: "Profile", bare: true, align: "end", content: [profileMenu] }) },
    },
    {
      name: "Above",
      props: { children: popoverScene({ trigger: "Filters", label: "Filters", side: "top", content: [filters] }) },
    },
    {
      name: "Anchored to an actions bar",
      description: "The panel hangs from an element the popover does not draw: a message's actions bar, wrapped in a PopoverAnchor. The app opens it (open) from the bar's own React button; the bar's other buttons stay the app's.",
      props: { children: popoverScene({ label: "React with", anchor: [actionsBar], content: [reactions] }) },
    },
  ],
  edgeCases: [
    {
      title: "Near the edge of the window",
      platforms: ["web", "desktop", "mobile"],
      handling: "When the chosen side has no room for the panel and the other side has more, the panel flips there. Along the side it is kept inside the window with a gap at the edge, and a panel taller than the room scrolls inside itself.",
    },
    {
      title: "Opened from a dialog",
      platforms: ["web", "desktop"],
      handling: "The popover is above the dialog in the layer stack: Esc and a press outside close the popover first, and the dialog keeps its own.",
    },
    {
      title: "A dialog or popover opened from the panel",
      platforms: ["web", "desktop"],
      handling: "A layer opened from the panel's content is drawn in the overlay layer, outside the popover in the page, though React passes its clicks up through the popover. Only a press on the trigger toggles the popover: a click inside the inner layer leaves it open, and the inner layer, on top of the stack, takes Esc and a press outside first.",
    },
    {
      title: "A right-click, or a drag that ends inside",
      platforms: ["web", "desktop"],
      handling: "A press outside is the primary button going down and coming up outside the panel and its trigger. A right-click, a middle-click, a press on a scrollbar and a drag from outside into the panel (selecting its text) leave it open.",
    },
    {
      title: "The page scrolls while it is open",
      platforms: ["web", "desktop"],
      handling: "The panel follows its anchor, re-placed on every scroll of any box and on resize. It does not close on scroll.",
    },
    {
      title: "Nothing in the panel can take focus",
      platforms: ["web", "desktop"],
      handling: "Focus goes to the panel itself (it is focusable), so Esc still closes it.",
    },
    {
      title: "Anchored to something the popover does not draw",
      platforms: ["web", "desktop", "mobile"],
      handling: "A PopoverAnchor round the element (a message's actions bar), or on the web a virtualRef to anything with getBoundingClientRect() (the pointer's position for a context menu). The panel is placed from the anchor, flips and follows it, and the trigger, when there is one, still gets focus back. With no trigger the app owns open.",
    },
  ],
  related: ["dropdown-menu", "dialog", "hover-card", "tooltip"],
};

export default docs;
