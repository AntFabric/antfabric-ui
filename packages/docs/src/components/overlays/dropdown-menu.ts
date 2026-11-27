import { channelMenu, dropdownMenuScene, type MenuRow } from "../../samples";
import type { ComponentDocs, FlowFrame, Scene } from "../../types";

/*
 * Both kits draw DropdownMenu from its parts (docs schema v2), 1.2's Menu taken apart: the rows were an `items` array, they are now
 * DropdownMenuItem, -CheckboxItem, -RadioItem, -Sub and the rest. The samples write rows in 1.2's shape (`MenuRow`) and `dropdownMenuScene`
 * builds the parts an app writes.
 */

const TRIGGER = { label: "More actions for #release-train" };

const TOGGLE_ROWS: MenuRow[] = [
  { type: "label", label: "Status" },
  { label: "To do", checked: true },
  { label: "In progress", checked: true },
  { label: "In review", checked: false },
  { label: "Done", checked: false },
  { type: "separator" },
  { type: "label", label: "Assignee" },
  { label: "Assigned to me", icon: "user", checked: false },
  { label: "Fabric's tasks", icon: "sparkles", checked: true },
];

const MESSAGE_ROWS: MenuRow[] = [
  { label: "Edit message", icon: "pencil" },
  { label: "Forward", icon: "arrow-up-right" },
  { label: "Pin to channel", icon: "pin" },
  { type: "separator" },
  { label: "Delete message", icon: "trash-2", tone: "danger" },
];

const CONVERSATION_ROWS: MenuRow[] = [
  { label: "View profile", icon: "user" },
  { label: "Pinned messages", icon: "pin", count: 2 },
  { label: "Mark as unread", icon: "mail-check" },
  { label: "Close conversation", icon: "archive", sublabel: "Reopens with the next message" },
  { label: "Block Kenji", icon: "circle-alert", tone: "danger" },
];

/** The ⋮ and the panel under it, right-aligned in a 260-wide frame (1.2's flow frames), the menu open or put away. */
const frame = (open: boolean, rows: MenuRow[] = []): Scene => ({
  el: "view",
  style: { align: "flex-end", gap: "$space.2xs", width: 260 },
  children: [
    {
      el: "component",
      use: "dropdown-menu",
      props: { open },
      children: dropdownMenuScene({ trigger: { ...TRIGGER }, ...(open ? { label: "Actions for #release-train", rows } : { rows: [{ label: "Search in channel" }] }) }),
    },
  ],
});

const FLOW_ROWS: MenuRow[] = [
  { label: "Search in channel", icon: "search", shortcut: "Mod+F", webShortcut: "" },
  { label: "Pinned messages", icon: "pin", count: 3 },
  { label: "Files", icon: "folder", count: "None", disabled: true },
  { type: "separator" },
  { label: "Leave channel", icon: "log-out", tone: "danger" },
];

const settings = (sound: boolean): Record<string, unknown> => ({
  children: dropdownMenuScene({
    label: "Notification settings",
    rows: [
      { type: "label", label: "Notifications" },
      { label: "Notification sound", icon: "volume-2", checked: sound },
      { label: "Show notifications", icon: "bell", checked: true },
    ],
  }),
});

const pickFrames: FlowFrame[] = [
  { step: 0, hold: 1300, platforms: ["desktop"], scene: frame(false) },
  { step: 1, hold: 1300, platforms: ["mobile"], scene: frame(false) },
  { step: 2, hold: 1300, platforms: ["web"], scene: frame(false) },
  { step: 3, press: "More actions for #release-train", hold: 900, scene: frame(false) },
  { step: 4, hold: 1500, scene: frame(true, FLOW_ROWS) },
  { step: 6, press: "Pinned messages, 3", hold: 1100, scene: frame(true, FLOW_ROWS) },
  { step: 9, hold: 1600, scene: frame(false) },
];

const web = ["web", "desktop"] as ("web" | "desktop")[];
const phone = ["mobile"] as "mobile"[];

const docs: ComponentDocs = {
  id: "dropdown-menu",
  name: "DropdownMenu",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "The panel a ⋮ or a ▾ opens (1.2's Menu): a floating card of rows, each with an optional icon or avatar, a second line saying what it will do, a trailing count or key hint, a check for toggles, a one-of-many choice, and sub-menus. Composed from DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem and the rest. Destructive rows are danger-coloured text, never a pill.",
  props: {},
  parts: {
    root: {
      slot: "dropdown-menu",
      element: "Fragment",
      primitive: "radix-ui#DropdownMenu.Root",
      required: true,
      description: "Holds whether the menu is open; on the web it draws nothing of its own (its parts do). On the phone it is the view the trigger and, with no overlay host, the panel sit in.",
      props: {
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Open, when the app holds it (with onOpenChange). Left out, the menu holds its own, starting from defaultOpen. A press on the trigger toggles it; choosing a row, Esc and a press outside close it.",
        },
        defaultOpen: { type: "boolean", default: false, description: "Where an uncontrolled menu starts." },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close: the trigger, a choice, Esc, a press outside, the phone's backdrop and Android's back (1.2's onClose).",
        },
        modal: {
          type: "boolean",
          default: true,
          description: "While it is open the rest of the page is out of reach: no presses, hidden from a screen reader. Turn it off for a menu that sits beside live content. A catalogue's pictures are never modal. On the phone a menu is always modal to a screen reader.",
        },
        children: { type: "node", required: true, sample: channelMenu(), description: "The DropdownMenuTrigger and the DropdownMenuContent." },
      },
    },
    trigger: {
      slot: "dropdown-menu-trigger",
      element: "button",
      primitive: "radix-ui#DropdownMenu.Trigger",
      description: "The control that opens the menu: with asChild it is drawn on its one child (an icon Button for the ⋮, a Button for a ▾), the menu button. It is told it opens a menu (aria-haspopup), whether it is open (aria-expanded) and which panel (aria-controls). Enter, Space and ↓ open it from the keyboard.",
      props: {
        asChild: { type: "boolean", default: false, description: "Draws the trigger on its one child instead of a button of its own: the menu button." },
        children: { type: "node" },
        className: { type: "string" },
        disabled: { type: "boolean", default: false },
        onPress: { type: "event", platforms: ["mobile"] },
      },
    },
    portal: {
      slot: "dropdown-menu-portal",
      element: "Fragment",
      primitive: "radix-ui#DropdownMenu.Portal",
      description: "Moves the panel to the end of the document, out of any overflow; drawn in place under AntFabricRoot portal={false} (a catalogue, a server render). On the phone it moves into the overlay host when a ThemeProvider portalHost is above. DropdownMenuContent draws its own.",
      props: {
        children: { type: "node" },
        container: { type: "object", description: "Where the portal mounts (default: the document's body)." },
      },
    },
    content: {
      slot: "dropdown-menu-content",
      element: "div",
      primitive: "radix-ui#DropdownMenu.Content",
      required: true,
      description: "The panel: the card, 240 wide unless the app says otherwise (className=\"w-48\"; the phone's is 256pt), popping in from the trigger. It is placed from the trigger, flipped where there is no room, and scrolls inside the room there is. Focus moves in when it opens and back to the trigger when it closes.",
      props: {
        side: { type: "enum", options: ["top", "bottom", "left", "right"], default: "bottom", description: "Which side of the trigger the panel hangs on. Where that side has no room and the other has more, it flips (1.2's placement above is `side=\"top\"`). The phone places it above or below." },
        align: { type: "enum", options: ["start", "center", "end"], default: "start", description: "Which edge of the trigger the panel lines up with along that side (start is the reading start). end suits a ⋮ at the window's right edge." },
        sideOffset: { type: "number", default: 6, description: "The gap between the trigger and the panel, in px (points on the phone)." },
        loop: { type: "boolean", default: true, platforms: web, description: "↑ from the first row goes to the last and ↓ from the last to the first, as 1.2's menu did. Off, the keys stop at the ends." },
        "aria-label": { type: "string", platforms: web, description: "The panel's accessible name (1.2's label). Left out, the trigger names it." },
        accessibilityLabel: { type: "string", platforms: phone, description: "The panel's accessible name on the phone." },
        onOpenAutoFocus: {
          type: "event",
          args: "event: Event",
          platforms: web,
          description: "Called as focus is about to move into the panel when it opens. event.preventDefault() leaves focus where it is: a menu a pointer opened, or rows beside a field that keeps the caret (1.2's autoFocus={false}).",
        },
        children: { type: "node", description: "The rows: items, groups, separators, sub-menus." },
        className: { type: "string", description: "Classes over the panel, merged over its own: a width (w-48; the default is w-60)." },
      },
    },
    group: {
      slot: "dropdown-menu-group",
      element: "div",
      primitive: "radix-ui#DropdownMenu.Group",
      description: "A group of rows under one heading.",
      props: { children: { type: "node", description: "A DropdownMenuLabel, then the group's rows." }, className: { type: "string" } },
    },
    label: {
      slot: "dropdown-menu-label",
      element: "div",
      primitive: "radix-ui#DropdownMenu.Label",
      description: "A group's heading (1.2's section label): small, bold and faint. Not a row: the keys skip it.",
      props: {
        children: { type: "node", description: "The heading." },
        inset: { type: "boolean", default: false, description: "Lines the heading up with rows that have an icon." },
        className: { type: "string" },
      },
    },
    item: {
      slot: "dropdown-menu-item",
      element: "div",
      primitive: "radix-ui#DropdownMenu.Item",
      required: true,
      description: "A row: its icon or avatar, its words (one line, truncated), a second line (DropdownMenuItemDescription) and a trailing count or key hint (DropdownMenuShortcut). Choosing it runs onSelect and closes the menu. 32px tall on web and desktop, 44pt on the phone.",
      props: {
        variant: { type: "enum", options: ["default", "destructive"], default: "default", description: "destructive is danger-coloured text over a danger wash: Delete, Leave, Block (1.2's tone danger). Never a pill." },
        inset: { type: "boolean", default: false, description: "Lines the words up with rows that have an icon." },
        disabled: { type: "boolean", default: false, description: "Faded; the keys and type-ahead skip it and a press does nothing. Say why in its description, or in the shortcut's word (\"None\"): an option that vanishes teaches nothing." },
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "The row was chosen: a press, Enter or Space. event.preventDefault() keeps the menu open." },
        onPress: { type: "event", platforms: phone, description: "The row was pressed; the menu closes." },
        textValue: { type: "string", platforms: web, description: "The text type-ahead matches, when the words are not plain text. Default: the row's words." },
        title: { type: "string", platforms: web, description: "The row's tooltip. Default: its words, so a truncated label can still be read." },
        "aria-label": { type: "string", platforms: web, description: "The row's accessible name when it is more than its words: \"Files, None\"." },
        accessibilityLabel: { type: "string", platforms: phone, description: "The row's accessible name when it is more than its words." },
        children: { type: "node", sample: ["Copy link"], description: "In order: an <Icon> or an <Avatar>, the words, a DropdownMenuItemDescription, a DropdownMenuShortcut." },
        className: { type: "string" },
      },
    },
    itemDescription: {
      slot: "dropdown-menu-item-description",
      element: "span",
      description: "A row's second line (1.2's sublabel), muted, under its words: what the row will do, or why it is disabled.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    checkboxItem: {
      slot: "dropdown-menu-checkbox-item",
      element: "div",
      primitive: "radix-ui#DropdownMenu.CheckboxItem",
      description: "A toggle row (role menuitemcheckbox): the words and a trailing check, a box that fills with the brand while the row is on. The state is the app's: pass checked and onCheckedChange.",
      props: {
        checked: { type: "boolean", default: false, description: "On or off." },
        onCheckedChange: { type: "event", args: "checked: boolean", changes: "checked", description: "The row was chosen: called with the value it moves to." },
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "Called when the row is chosen. event.preventDefault() keeps the menu open, as a filter that takes several toggles wants." },
        onPress: { type: "event", platforms: phone },
        textValue: { type: "string", platforms: web },
        "aria-label": { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", description: "In order: an <Icon>, the words, a DropdownMenuItemDescription, a DropdownMenuShortcut. The check trails them." },
        className: { type: "string" },
      },
    },
    radioGroup: {
      slot: "dropdown-menu-radio-group",
      element: "div",
      primitive: "radix-ui#DropdownMenu.RadioGroup",
      description: "A one-of-many group: its rows are radio items and the one whose value matches is on.",
      props: {
        value: { type: "string", description: "The chosen row's value." },
        onValueChange: { type: "event", args: "value: string", changes: "value", description: "The chosen row's value." },
        children: { type: "node", description: "A DropdownMenuLabel, then the DropdownMenuRadioItems." },
        className: { type: "string" },
      },
    },
    radioItem: {
      slot: "dropdown-menu-radio-item",
      element: "div",
      primitive: "radix-ui#DropdownMenu.RadioItem",
      description: "A row of a DropdownMenuRadioGroup (role menuitemradio): the words and a trailing check that is filled while it is the chosen one.",
      props: {
        value: { type: "string", required: true, sample: "newest", description: "What choosing the row sets the group's value to." },
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        onSelect: { type: "event", args: "event: Event", platforms: web },
        onPress: { type: "event", platforms: phone },
        textValue: { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", sample: ["Newest first"] },
        className: { type: "string" },
      },
    },
    separator: {
      slot: "dropdown-menu-separator",
      element: "div",
      primitive: "radix-ui#DropdownMenu.Separator",
      description: "The hairline between two groups.",
      props: { className: { type: "string" } },
    },
    shortcut: {
      slot: "dropdown-menu-shortcut",
      element: "span",
      description: "What trails a row's words (1.2's count and shortcut), muted, on the same line: a count (3), a word (Mentions), or a <Kbd variant=\"bare\"> key hint. It is for eyes: a row that owns a shortcut sets aria-keyshortcuts itself. The phone has no key hints.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    sub: {
      slot: "dropdown-menu-sub",
      element: "Fragment",
      primitive: "radix-ui#DropdownMenu.Sub",
      description: "A sub-menu: a row that opens another panel beside it (under it on the phone).",
      props: {
        open: { type: "boolean", default: false, description: "Open, when the app holds it." },
        defaultOpen: { type: "boolean", default: false },
        onOpenChange: { type: "event", args: "open: boolean", changes: "open", description: "→ and Enter on the trigger, ← and Esc inside, the pointer resting on it." },
        children: { type: "node", description: "The DropdownMenuSubTrigger and the DropdownMenuSubContent." },
      },
    },
    subTrigger: {
      slot: "dropdown-menu-sub-trigger",
      element: "div",
      primitive: "radix-ui#DropdownMenu.SubTrigger",
      description: "The row that opens a sub-menu: its words and a chevron. → and Enter open it, ← closes it.",
      props: {
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        textValue: { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", description: "In order: an <Icon>, the words. The chevron trails them." },
        className: { type: "string" },
      },
    },
    subContent: {
      slot: "dropdown-menu-sub-content",
      element: "div",
      primitive: "radix-ui#DropdownMenu.SubContent",
      description: "The sub-menu's panel: the same card, as wide as its rows.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's DropdownMenu (radix-ui#DropdownMenu), drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/dropdown-menu.ts): the panel is a <div role=\"menu\"> in a portal, placed by Radix's popper from the trigger, flipped and kept inside the window, re-placed on scroll and resize; rows are <div role=\"menuitem\"> (menuitemcheckbox, menuitemradio)",
      import: "import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from \"@antfabric/ui-react\"",
      notes: [
        "Radix owns the behaviour: ↑ ↓ Home End and type-ahead between rows, → into a sub-menu and ← out, Enter and Space choose, Esc closes and stops there (a dialog under it keeps its own), Tab closes, and focus goes back to the trigger.",
        "A disabled row is skipped by the arrow keys (Radix's choice). 1.2 kept it reachable so a screen reader could hear why: say why in the row's description, which is read with its words.",
        "Opening with a pointer focuses the panel; opening from the keyboard focuses its first row. onOpenAutoFocus={(e) => e.preventDefault()} leaves focus where it was (1.2's autoFocus={false}).",
        "1.2's items array is the rows as parts: an entry is a DropdownMenuItem, { checked } a DropdownMenuCheckboxItem, { radio } a DropdownMenuRadioItem in a DropdownMenuRadioGroup, { type: 'separator' } a DropdownMenuSeparator, { type: 'label' } a DropdownMenuLabel, { tone: 'danger' } variant=\"destructive\", count and shortcut a DropdownMenuShortcut, sublabel a DropdownMenuItemDescription. bare is gone: rows on another surface are that surface's.",
        "A row that navigates is a DropdownMenuItem with asChild around an <a href>. The menu button (1.2's showTrigger and placement) is the trigger with asChild on an icon Button, and side=\"top\".",
        "On the server, and in the catalogue's pictures, the panel is drawn in place (AntFabricRoot portal={false}); in an app it moves into the portal.",
      ],
      keyboard: [
        { keys: "Enter / Space / ↓", action: "On the trigger: opens it and focuses the first row" },
        { keys: "↑", action: "On the trigger: opens it and focuses the last row" },
        { keys: "↑ / ↓", action: "Moves between rows, wrapping at either end; disabled rows are skipped" },
        { keys: "Home / End", action: "First / last row" },
        { keys: "A–Z", action: "Type-ahead to the next row starting with that letter" },
        { keys: "→ / Enter", action: "On a sub-menu's row: opens it" },
        { keys: "←", action: "In a sub-menu: closes it and goes back to its row" },
        { keys: "Enter / Space", action: "Runs the row and closes; preventDefault in onSelect keeps it open" },
        { keys: "Esc", action: "Closes and returns focus to the trigger" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density (32px rows)",
      import: "import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from \"@antfabric/ui-react\"",
      notes: ["Key hints are drawn on the desktop; the web leaves out the ones the browser owns (⌘W, ⌘T, ⌘N, ⌘L)."],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives DropdownMenu (rn-primitives#dropdown-menu): the root is a view round the trigger; the panel is drawn into the overlay host (ThemeProvider portalHost) over a transparent backdrop button, placed from the trigger's measureInWindow and flipped where there is no room; Android's back and a press on the backdrop close it. With no host it is drawn in place under its trigger (the catalogue, the check)",
      import: "import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from \"@antfabric/ui-react-native\"",
      notes: [
        "A dropdown, not a sheet: 256pt wide, 6pt padding, 44pt rows (more with a second line), the icon level with the first line.",
        "A hosted panel opens from its trigger (a press measures it), not from open alone. The backdrop is a button named Close, so a screen reader can put the panel away.",
        "Rows are pressed (onPress), and a press closes the menu. A row that opens a sheet waits for the menu's close on iOS before presenting.",
        "There are no key hints on the phone. A sub-menu opens under its row.",
        "A row with nothing behind it is disabled at 45% and says why in its shortcut (\"None\") or its description: the menu explains itself rather than changing shape.",
      ],
      gestures: [
        { gesture: "Tap a row", action: "Runs it and closes the menu" },
        { gesture: "Tap outside", action: "Closes without running anything" },
        { gesture: "Android back", action: "Closes the menu" },
      ],
    },
  },
  a11y: {
    role: "menu",
    label: "{aria-label || the trigger's name}",
    notes: [
      "The trigger is aria-haspopup=\"menu\" with aria-expanded; the panel is role=menu named by aria-label, or by its trigger. Rows are menuitem; a toggle is menuitemcheckbox and a choice menuitemradio, each with aria-checked.",
      "A row's accessible name is its text: the words, then its description and shortcut. Give a row an aria-label when that reads badly (\"Files, None\").",
      "A group's label names the group. Section headings are not focusable.",
      "Web: ↑ ↓ Home End and type-ahead move between rows, → and ← open and close a sub-menu, Esc closes (and stops there), and focus returns to the trigger.",
      "Phone: the panel is modal to the screen reader; a press on the backdrop, the screen reader's escape gesture and Android's back close it.",
    ],
  },
  examples: [
    {
      name: "Channel menu",
      description: "The ⋮ on a channel header: shortcut, trailing word, two-line row, a disabled row that says why, and a destructive row last.",
      props: { children: channelMenu() },
    },
    {
      name: "Hanging from its trigger",
      props: { children: channelMenu({ trigger: { ...TRIGGER } }) },
    },
    {
      name: "Toggles with sections",
      description: "The task filter popover: checked rows are CheckboxItems; onSelect with preventDefault keeps the menu open so several can be chosen at once.",
      props: { children: dropdownMenuScene({ label: "Filter tasks", width: 220, rows: TOGGLE_ROWS }) },
    },
    {
      name: "Message actions",
      description: "The kebab on a message row, 168 wide on desktop.",
      props: { children: dropdownMenuScene({ label: "Message actions", width: 168, rows: MESSAGE_ROWS }) },
    },
    {
      name: "Conversation menu (phone)",
      description: "Mobile / Menu with a two-line row: the icon sits level with the first line.",
      props: { children: dropdownMenuScene({ label: "Actions for Kenji Watanabe", rows: CONVERSATION_ROWS }) },
      platforms: phone,
    },
  ],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "Trigger near the bottom of the window or screen",
      platforms: ["web", "desktop", "mobile"],
      handling: "Radix measures the space beside the trigger against the panel's height and flips the panel above it when that side does not fit and the other has more room (side=\"top\" starts it there); it also keeps the panel inside the window as the page scrolls. On the phone the same rule uses the 12pt gutter as the edge.",
      example: { name: "Flipped above", props: { children: channelMenu({ trigger: { ...TRIGGER }, side: "top" }) } },
    },
    {
      title: "A row that has nothing behind it",
      platforms: ["web", "desktop", "mobile"],
      handling: "Disabled, not hidden, and it says why: \"None\" in the shortcut, or the reason as the description. A delete past the 12-hour window is a disabled Delete reading \"Messages can only be deleted within 12 hours of sending.\" An option that vanishes teaches nothing.",
      example: {
        name: "Explains itself",
        props: {
          children: dropdownMenuScene({
            label: "Message actions",
            width: 260,
            rows: [
              { label: "Edit message", icon: "pencil" },
              { label: "Forward", icon: "arrow-up-right" },
              { type: "separator" },
              { label: "Delete message", icon: "trash-2", tone: "danger", disabled: true, sublabel: "Messages can only be deleted within 12 hours of sending." },
            ],
          }),
        },
      },
    },
    {
      title: "Label longer than the panel",
      platforms: ["web", "desktop", "mobile"],
      handling: "One line with an ellipsis; the panel never widens past its width. The full label stays the accessible name and, on web and desktop, the tooltip.",
      example: {
        name: "Long label",
        props: { children: dropdownMenuScene({ rows: [{ label: "Move to #platform-eng-incident-review-2026-q4-follow-ups", icon: "folder" }, { label: "Copy link", icon: "link" }] }) },
      },
    },
    {
      title: "A row that navigates",
      platforms: ["web", "desktop"],
      handling: "A DropdownMenuItem with asChild around an <a href>: ⌘-click and middle-click open a new tab, a plain click, Enter and Space follow it and close the menu.",
    },
    {
      title: "A person in a row",
      platforms: ["web", "desktop", "mobile"],
      handling: "An <Avatar> is the row's first child, before the words (MISSING_COMPONENTS, Menu: rows with an avatar). The row keeps its height; the avatar draws its own size.",
      example: {
        name: "Mention suggestions",
        props: {
          children: dropdownMenuScene({
            label: "Mention a person",
            rows: [
              { label: "Priya Raman", sublabel: "Platform", avatar: { identity: "indigo" } },
              { label: "Tomás Herrera", sublabel: "Design", avatar: { identity: "green" } },
            ],
          }),
        },
      },
    },
    {
      title: "A choice among several, and sub-menus",
      platforms: ["web", "desktop", "mobile"],
      handling: "Radio items in a DropdownMenuRadioGroup mark the chosen row with the same trailing check as a toggle (MISSING_COMPONENTS, Menu: a trailing check). A DropdownMenuSub opens a second panel beside its row (under it on the phone); → opens it and ← closes it.",
      example: {
        name: "Sort and move",
        props: {
          children: [
            {
              el: "component",
              use: "dropdown-menu.content",
              props: { "aria-label": "Sort threads", accessibilityLabel: "Sort threads" },
              children: [
                {
                  el: "component",
                  use: "dropdown-menu.radioGroup",
                  props: { value: "newest" },
                  children: [
                    { el: "component", use: "dropdown-menu.label", props: { children: "Sort by" } },
                    { el: "component", use: "dropdown-menu.radioItem", props: { value: "newest", children: ["Newest first"] } },
                    { el: "component", use: "dropdown-menu.radioItem", props: { value: "oldest", children: ["Oldest first"] } },
                  ],
                },
                { el: "component", use: "dropdown-menu.separator" },
                {
                  el: "component",
                  use: "dropdown-menu.sub",
                  props: { open: true },
                  children: [
                    { el: "component", use: "dropdown-menu.subTrigger", props: { children: [{ el: "icon", icon: "folder" }, "Move to project"] } },
                    {
                      el: "component",
                      use: "dropdown-menu.subContent",
                      children: [
                        { el: "component", use: "dropdown-menu.item", props: { children: ["Atlas onboarding"] } },
                        { el: "component", use: "dropdown-menu.item", props: { children: ["Billing v2"] } },
                      ],
                    },
                  ],
                },
              ],
            },
          ] as Scene[],
        },
      },
    },
    {
      title: "More rows than the window has room for",
      platforms: ["web", "desktop", "mobile"],
      handling: "The panel caps at the room Radix measured between the trigger and the window edge and scrolls inside, keeping its shadow and corners. On a phone, a list longer than about eight rows is a sheet (Drawer), not a dropdown.",
    },
    {
      title: "Keyboard only",
      platforms: ["web", "desktop"],
      handling: "Opening from the keyboard focuses the first row; ↑/↓ wrap, Home/End jump, a letter type-aheads. Esc closes only this menu and gives focus back to the trigger. Focus is never left on <body>.",
    },
    {
      title: "Window scrolls or resizes while open",
      platforms: ["web", "desktop"],
      handling: "The panel follows its trigger, re-placed on every scroll of any box and on resize. The menu is modal, so the page behind does not scroll under it.",
    },
    {
      title: "The action is refused by the server",
      platforms: ["web", "desktop", "mobile"],
      handling: "Rows are gated by what the client knows, but the server stays the control: a permission changed on another device makes the write fail, the menu has already closed, and a toast says what happened in the server's own words. Rows are never re-gated optimistically.",
    },
    {
      title: "Touch screen on a laptop",
      platforms: ["web", "desktop"],
      handling: "With pointer: coarse rows grow to 40px and the panel to the phone's 6px padding, so a finger can hit them.",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop", "mobile"],
      handling: "The panel anchors to the trigger's end edge in the reading direction; icons lead and counts, key hints and checks trail on the mirrored side. A sub-menu's chevron mirrors.",
    },
  ],
  related: ["context-menu", "button", "kbd", "dialog"],
  flows: [
    {
      id: "pick-a-row",
      title: "Open the ⋮ menu and pick a row",
      description: "The caller builds the rows from data it already holds, the ⋮ opens the panel, and choosing a row hands it back to the caller, which closes the menu and acts.",
      platforms: ["web", "desktop", "mobile"],
      width: 300,
      steps: [
        { kind: "data", title: "The screen builds the rows", detail: "The menu holds no data of its own. The DM menu reads the conversation from the workspace store and only offers Go to profile once the peer has resolved, so no row's only outcome is a refusal.", code: "const dm = useWorkspace().dms.find((d) => d.id === dmId)", platforms: ["desktop"] },
        { kind: "data", title: "The screen builds the rows from its queries", detail: "The channel's ⋮ rows come from two React Query reads, so Pinned messages and Files show their real counts, and a public channel you haven't joined shows them locked.", code: "shelfMenuRows({ pins: pins.data?.length, files: files.data?.items.length, locked: canJoin })", platforms: ["mobile"] },
        { kind: "data", title: "The route builds the rows from its loader", detail: "The channel route's loader already fetched pins and files for the header, so the ⋮ reads the same TanStack Query cache and draws the counts without a second request.", code: "const { pins, files } = Route.useLoaderData()", platforms: ["web"] },
        { kind: "trigger", title: "The ⋮ is pressed", detail: "A click, or Enter / Space / ↓ with the ⋮ focused. On the phone a tap, and the primitive measures the ⋮ with measureInWindow so the panel hangs from it.", code: "<DropdownMenuTrigger asChild><Button size=\"icon\" variant=\"ghost\" aria-label=\"More actions\"><Icon name=\"ellipsis-vertical\" /></Button></DropdownMenuTrigger>" },
        { kind: "motion", title: "The panel pops in under the ⋮", detail: "It grows from the ⋮'s corner over the dimmed-free page; nothing else moves.", enter: "pop" },
        { kind: "state", title: "Focus moves to the first row", detail: "Opened from the keyboard, focus lands on the first row that isn't disabled. ↑ ↓ move it, Home / End jump, typing a letter jumps to the row that starts with it. Radix holds all of it.", platforms: ["web", "desktop"] },
        { kind: "trigger", title: "A row is chosen", detail: "Pinned messages is pressed. A disabled row (Files, with none yet) takes no press at all." },
        { kind: "event", title: "onSelect fires", detail: "The row's own handler runs; the caller knows which row it wrote it on, so it never matches labels.", code: "<DropdownMenuItem onSelect={() => router.navigate({ to: '/pins' })}>Pinned messages</DropdownMenuItem>" },
        { kind: "effect", title: "The caller acts", detail: "On the phone the row navigates to the pinned list. On the desktop a row calls its store action, for example opening the person's profile.", code: "router.push({ pathname: '/channel/pinned/[id]', params: { id: channelId } })" },
        { kind: "result", title: "The menu closes and focus returns to the ⋮", detail: "Escape, a click outside and choosing a row all close it the same way, and keyboard focus goes back to the ⋮ that opened it." },
      ],
      replay: pickFrames,
    },
    {
      id: "toggle-a-row",
      title: "Turn a setting on or off from the menu",
      description: "A toggle row shows a setting the caller owns. Choosing it asks the caller to flip the setting; the app keeps the menu open (preventDefault) so the person sees the check change.",
      platforms: ["web", "desktop", "mobile"],
      width: 300,
      steps: [
        { kind: "data", title: "checked comes from the saved setting", detail: "Notification sound and Show notifications are read from the workspace store, which loads them from the saved notification preferences.", code: "<DropdownMenuCheckboxItem checked={s.notifSoundEnabled}>Notification sound</DropdownMenuCheckboxItem>" },
        { kind: "trigger", title: "The toggle row is pressed", detail: "Click, Space or Enter on the row. The whole row is the control, not just the box." },
        { kind: "event", title: "onCheckedChange(checked) fires", detail: "The row says the value it moves to, so the caller sets that, never a stale copy.", code: "onCheckedChange={(on) => a.setNotificationSound(on)}" },
        { kind: "state", title: "The caller flips the setting and passes it back", detail: "The menu doesn't keep its own copy of checked. The store saves the new value and the row redraws from it.", code: "a.setNotificationSound(!s.notifSoundEnabled)" },
        { kind: "motion", title: "The box fills and the check pops in", detail: "The box cross-fades to the brand fill (150ms) while the check pops; turning it off fades the fill back with no exit motion.", enter: "pop" },
        { kind: "result", title: "The menu stays open on the new value", detail: "With onSelect={(e) => e.preventDefault()} a toggle doesn't close the menu, so two settings can be changed in one visit. Escape or a click outside closes it." },
      ],
      replay: [
        { step: 0, hold: 1400, props: settings(false) },
        { step: 1, press: "Notification sound", hold: 900, props: settings(false) },
        { step: 4, hold: 1500, props: settings(true) },
      ],
    },
  ],
};

export default docs;
