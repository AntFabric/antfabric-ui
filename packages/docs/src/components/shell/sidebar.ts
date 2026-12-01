import type { ComponentDocs, Scene } from "../../types";

/** A part's scene: `sidebar.menuButton` with props and children. */
const part = (use: string, props?: Record<string, unknown>, children?: (Scene | string)[], platforms?: Scene["platforms"]): Scene => {
  // Bare strings are the part's text: they go in `props.children`, since a string in `children` draws as an empty view.
  const text = children?.filter((c): c is string => typeof c === "string") ?? [];
  const nodes = children?.filter((c): c is Scene => typeof c !== "string") ?? [];
  const all = { ...props, ...(text.length ? { children: text.join("") } : {}) };
  return {
    el: "component",
    use: `sidebar.${use}`,
    ...(Object.keys(all).length ? { props: all } : {}),
    ...(nodes.length ? { children: nodes } : {}),
    ...(platforms ? { platforms } : {}),
  };
};

interface RowScene {
  name: string;
  glyph?: string;
  icon?: string;
  isActive?: boolean;
  unread?: boolean;
  muted?: boolean;
  mentions?: number;
  /** The row's ⋮ (web and desktop). */
  action?: boolean;
  /** Parts nested under the row. */
  sub?: Scene;
}

/** One row of a menu, composed from the parts a product writes by hand. */
const row = ({ name, glyph, icon, isActive, unread, muted, mentions, action, sub }: RowScene): Scene =>
  part("menuItem", {}, [
    part("menuButton", { ...(glyph ? { glyph } : {}), ...(icon ? { icon } : {}), ...(isActive ? { isActive } : {}), ...(unread ? { unread } : {}), ...(muted ? { muted } : {}), ...(action ? { hasAction: true } : {}) }, [
      part("menuLabel", {}, [name]),
      ...(muted ? [{ el: "icon", icon: "bell-off" } as Scene] : []),
      ...(mentions ? [part("menuBadge", { count: mentions, label: "mentions" })] : []),
    ]),
    ...(action ? [part("menuAction", { showOnHover: false }, [], ["web", "desktop"])] : []),
    ...(sub ? [sub] : []),
  ]);

const group = (label: string, rows: Scene[], props: Record<string, unknown> = {}, unread?: number): Scene =>
  part("group", { label, ...props }, [
    part("groupHeader", {}, [part("groupLabel", unread ? { unread } : {}, [label]), part("groupAction", { showOnHover: false }, [{ el: "icon", icon: "plus" } as Scene], ["web", "desktop"])]),
    part("groupContent", props.expanded === false ? { peek: true } : {}, [part("menu", {}, rows)]),
  ]);

const CHANNELS: Scene = group("Channels", [row({ name: "platform-eng", glyph: "#" }), row({ name: "design-crit", glyph: "#", unread: true, mentions: 3 }), row({ name: "release-train", glyph: "#", isActive: true })], { divided: false });

const TREE: Scene = group("Projects", [
  row({
    name: "Atlas",
    icon: "folder",
    sub: part("menuSub", {}, [
      part("menuSubItem", {}, [part("menuSubButton", { glyph: "#", isActive: true }, [part("menuLabel", {}, ["atlas-launch"])])]),
      part("menuSubItem", {}, [part("menuSubButton", { glyph: "#", unread: true }, [part("menuLabel", {}, ["atlas-design"])])]),
      part("menuSubItem", {}, [part("menuSubButton", { glyph: "#" }, [part("menuLabel", {}, ["atlas-qa"])])]),
    ]),
  }),
  row({ name: "Beacon", icon: "folder" }),
], { divided: false });

const sidebarProps = (...groups: Scene[]) => ({ children: groups });

/** The open row's branch: a tree of projects, the one holding the open channel framed, its guide line darker down to that row. */
const BRANCH: Scene = part("group", { label: "Projects" }, [
  part("groupHeader", {}, [part("groupLabel", {}, ["Projects"])]),
  part("groupContent", {}, [
    part("menu", { tree: true }, [
      row({ name: "Beacon", icon: "folder" }),
      part("menuItem", { framed: true }, [
        part("menuButton", { icon: "folder" }, [part("menuLabel", {}, ["Atlas"])]),
        part("menuSub", {}, [
          part("menuSubItem", {}, [part("menuSubButton", { glyph: "#" }, [part("menuLabel", {}, ["atlas-design"])])]),
          part("menuSubItem", {}, [part("menuSubButton", { glyph: "#", isActive: true }, [part("menuLabel", {}, ["atlas-launch"])])]),
          part("menuSubItem", {}, [part("menuSubButton", { glyph: "#" }, [part("menuLabel", {}, ["atlas-qa"])])]),
        ]),
      ]),
      row({ name: "Cobalt", icon: "folder" }),
    ]),
  ]),
]);

/** A module's own sidebar, as the app-shell design draws it: search and New message above, groups whose rows hang off a guide line, Add channels below. */
const MODULE: Scene[] = [
  part("header", {}, [
    { el: "component", use: "search-field", props: { placeholder: "Search channels and DMs", label: "Search channels and DMs" } },
    part("menu", {}, [part("menuItem", {}, [part("menuButton", { icon: "users" }, [part("menuLabel", {}, ["New message"])])])]),
  ], ["web", "desktop"]),
  part("group", { label: "Channels" }, [
    part("groupHeader", {}, [part("groupLabel", {}, ["Channels"])]),
    part("groupContent", {}, [
      part("menu", { tree: true }, [row({ name: "platform-eng", glyph: "#" }), row({ name: "design-crit", glyph: "#", unread: true, mentions: 3 }), row({ name: "release-train", glyph: "#", isActive: true })]),
    ]),
  ]),
  part("group", { label: "Projects" }, [
    part("groupHeader", {}, [part("groupLabel", {}, ["Projects"])]),
    part("groupContent", {}, [
      part("menu", { tree: true }, [
        row({
          name: "Atlas",
          icon: "folder",
          sub: part("menuSub", {}, [
            part("menuSubItem", {}, [part("menuSubButton", { glyph: "#" }, [part("menuLabel", {}, ["atlas-launch"])])]),
            part("menuSubItem", {}, [part("menuSubButton", { glyph: "#", unread: true }, [part("menuLabel", {}, ["atlas-design"])])]),
          ]),
        }),
        row({ name: "Beacon", icon: "folder" }),
      ]),
    ]),
  ]),
  part("footer", {}, [part("menu", {}, [part("menuItem", {}, [part("menuButton", { icon: "plus" }, [part("menuLabel", {}, ["Add channels"])])])])], ["web", "desktop"]),
];

const docs: ComponentDocs = {
  id: "sidebar",
  name: "Sidebar",
  category: "shell",
  level: "organism",
  status: "beta",
  description:
    "The sidebar's parts: a group with a header, a label that folds it, and a list of rows, each a button with a mark, a name and what it needs from you (bold when unread, a count for mentions, dimmed when muted), a ⋮ laid over its end, and a nested list under a row with a connector line. They replace 1.2's SidebarItem and SidebarSection, whose data-driven APIs stay as patterns drawn from these parts.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "sidebar",
      element: "div",
      description: "The sidebar's column: one SidebarGroup under another.",
      required: true,
      props: {
        children: { type: "node", sample: [CHANNELS], description: "The groups, one under another." },
        className: { type: "string", description: "Classes over the column, merged over its own." },
      },
    },
    header: {
      slot: "sidebar-header",
      element: "div",
      platforms: ["web", "desktop"],
      description: "The rows above the groups: a SearchField that filters them and a New message row. On the phone the screen's own header holds the search.",
      props: {
        children: { type: "node", description: "A SearchField, and rows (a SidebarMenu of SidebarMenuButtons)." },
        className: { type: "string", description: "Classes over the header, merged over its own." },
      },
    },
    footer: {
      slot: "sidebar-footer",
      element: "div",
      platforms: ["web", "desktop"],
      description: "The rows below the groups: an Add channels row.",
      props: {
        children: { type: "node", description: "Rows (a SidebarMenu of SidebarMenuButtons)." },
        className: { type: "string", description: "Classes over the footer, merged over its own." },
      },
    },
    group: {
      slot: "sidebar-group",
      element: "div",
      description: "A collapsible section (role=group): a header over its rows. A hairline above it parts it from the section before.",
      props: {
        children: { type: "node", description: "A SidebarGroupHeader and a SidebarGroupContent." },
        label: { type: "string", sample: "Channels", description: "The group's name: what the role=group is called, and what its label's tooltip, unread count and hint say." },
        divided: { type: "boolean", default: false, description: "A hairline above the group, parting it from the one before (and 12px of air above the rule on the web and desktop). Off for the first group." },
        expanded: { type: "boolean", description: "Whether the group's rows are shown. Left out, the group keeps its own state, which pressing its label flips." },
        onExpandedChange: { type: "event", args: "expanded: boolean", changes: "expanded", description: "The group was opened or closed: its label was pressed." },
        className: { type: "string", description: "Classes over the group, merged over its own." },
      },
    },
    groupHeader: {
      slot: "sidebar-group-header",
      element: "div",
      description: "The row of the group's label and its actions. The actions are drawn transparent until the pointer is over it or focus is in it.",
      props: {
        children: { type: "node", description: "A SidebarGroupLabel, then a SidebarGroupAction." },
        className: { type: "string", description: "Classes over the header, merged over its own." },
      },
    },
    groupLabel: {
      slot: "sidebar-group-label",
      element: "button",
      description: "The group's disclosure toggle, the full width of the header: an optional mark, the words (a small muted heading), the unread count while the group is collapsed, and a chevron at its end that turns as the group closes. Pressing it opens or closes the group.",
      props: {
        children: { type: "node", sample: "Channels", description: "The group's name, as words." },
        icon: { type: "icon", default: "", description: "A mark before the words, in the group's accent (a star for Starred). Empty draws none." },
        unread: { type: "number", default: 0, description: "Unread across the group's rows, muted rows excluded unless they hold a mention. Drawn only while the group is collapsed." },
        onClick: { type: "event", platforms: ["web", "desktop"], description: "The label was pressed (the group has already been toggled)." },
        onPress: { type: "event", platforms: ["mobile"], description: "The label was pressed (the group has already been toggled)." },
        onLongPress: { type: "event", platforms: ["mobile"], description: "A long press on the label, and the screen reader's options action in its place: the group's menu (Rename, Sort, Move up, Delete). Only with a handler." },
        optionsLabel: { type: "string", default: "", platforms: ["mobile"], description: "The long-press action's name ('Channels options'). Empty uses the `options` string." },
        className: { type: "string", description: "Classes over the label, merged over its own." },
      },
    },
    groupAction: {
      slot: "sidebar-group-action",
      element: "div",
      description: "The group's trailing buttons: a + and a ⋯, each an icon Button. The kit reveals them on header hover and focus-within, in the layout at rest so revealing never moves the label. The phone draws only a +; the group's other actions are a long press on the label.",
      props: {
        children: { type: "node", description: "The buttons. Each is drawn only when it does something." },
        showOnHover: { type: "boolean", default: false, description: "Draw the buttons transparent until the header is hovered or holds focus. Off, they are always there." },
        className: { type: "string", description: "Classes over the buttons' box, merged over its own." },
      },
    },
    groupContent: {
      slot: "sidebar-group-content",
      element: "div",
      description: "The room a group's rows sit in. A collapsed group hides it.",
      props: {
        children: { type: "node", description: "A SidebarMenu, or a SidebarGroupEmpty." },
        peek: { type: "boolean", default: false, description: "While the group is collapsed, still draw the children: for a group that keeps only the open row, as SidebarSection does. Left out, a collapsed group hides its content." },
        className: { type: "string", description: "Classes over the content, merged over its own." },
      },
    },
    groupEmpty: {
      slot: "sidebar-group-empty",
      element: "span",
      description: "The line a group with no rows says ('Star a channel to keep it here').",
      props: {
        children: { type: "node", sample: "Star a channel to keep it here" },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
    menu: {
      slot: "sidebar-menu",
      element: "div",
      description: "The list of rows (role=list), a hairline apart. On web and desktop ↑ and ↓ (and Home and End) move focus between its buttons, nested ones included; every button also stays in the tab order.",
      props: {
        children: { type: "node", description: "SidebarMenuItems." },
        tree: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "Hang the rows off a guide line, 24 in, with a rounded elbow into each (as a SidebarMenuSub's): a list of channels under its heading." },
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    menuItem: {
      slot: "sidebar-menu-item",
      element: "div",
      description: "One row's box (role=listitem inside a SidebarMenu). It knows when the pointer is over the row or focus is in it, so its SidebarMenuAction can show, and it asks for the row's menu on a right click or Shift+F10.",
      props: {
        children: { type: "node", description: "A SidebarMenuButton, a SidebarMenuAction and a SidebarMenuSub." },
        onMenu: { type: "event", platforms: ["web", "desktop"], description: "The row's options were asked for: the context menu was opened on it, or Shift+F10 or the Menu key was pressed on it. The app opens its menu (Move to…, Mute, Leave) from it." },
        framed: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "A card round the row and what is nested under it: pass it on the project that holds the open conversation, so the open row's branch reads at a glance." },
        className: { type: "string", description: "Classes over the row's box, merged over its own." },
      },
    },
    menuButton: {
      slot: "sidebar-menu-button",
      element: "button",
      primitive: "radix-ui#Slot.Root",
      description: "The row's press: a mark (a glyph, an icon, a face), the name and what it needs from you. A grey wash on hover, a deeper one when pressed or open; the open row is medium weight, never coral. On the phone it is a 44pt full-width line (56 with a face, 64 while someone types) with no hover.",
      props: {
        children: { type: "node", description: "What the row holds: a face (an Avatar), the SidebarMenuLabel, small glyphs after it (an Icon is the faint meta glyph) and a SidebarMenuBadge. With asChild, the one link that holds them." },
        asChild: { type: "boolean", default: false, description: "Draws the row on its one child (a link: <SidebarMenuButton asChild><a href>…</a></SidebarMenuButton>)." },
        glyph: { type: "string", default: "", description: "A one-character text mark before the name ('#' for a channel), not read. Empty draws none." },
        icon: { type: "icon", default: "", description: "A leading icon, not read ('lock', 'users'). Empty draws none." },
        isActive: { type: "boolean", default: false, description: "This is the conversation on screen: a grey wash and a medium weight, never coral (which marks selection only in the nav rail). Sets aria-current=\"page\"." },
        unread: { type: "boolean", default: false, description: "Something new you have not read: the name is bold, unless the row is muted." },
        muted: { type: "boolean", default: false, description: "Dims the mark and the name. A mention count still shows." },
        hasAction: { type: "boolean", default: false, platforms: ["web", "desktop"], description: "Keeps the room of a trailing SidebarMenuAction at the row's end, so the action never covers the count." },
        size: { type: "enum", options: ["default", "lg"], default: "default", platforms: ["mobile"], description: "default is the 44pt line; lg is the 56pt one that holds a face." },
        twoLines: { type: "boolean", default: false, platforms: ["mobile"], description: "The row is 64pt tall: it holds a second line (someone is typing)." },
        optionsLabel: { type: "string", default: "", platforms: ["mobile"], description: "The name of the long-press accessibility action. Empty uses the `options` string." },
        onClick: { type: "event", platforms: ["web", "desktop"], description: "The row was pressed." },
        onPress: { type: "event", platforms: ["mobile"], description: "The row was pressed. The app navigates and marks the row isActive: a press never makes a row current on its own." },
        onLongPress: { type: "event", platforms: ["mobile"], description: "A long press, and the screen reader's options action in its place: the row's action sheet. Only with a handler; attached, a hold is taken by the long press and never becomes the press." },
        className: { type: "string", description: "Classes over the press, merged over its own." },
      },
    },
    menuBody: {
      slot: "sidebar-menu-body",
      element: "div",
      platforms: ["mobile"],
      description: "The phone's column of a row: its name line over a second line while someone types. A phone row is two lines tall at most, so the web draws none of this.",
      props: {
        children: { type: "node", description: "One or two SidebarMenuLines." },
        className: { type: "string", description: "Classes over the column, merged over its own." },
      },
    },
    menuLine: {
      slot: "sidebar-menu-line",
      element: "div",
      platforms: ["mobile"],
      description: "One line of a phone row: the name, the marks after it and, at the end, the draft, the bell and the count.",
      props: {
        children: { type: "node", description: "The name (a SidebarMenuLabel) or the preview, the marks, a SidebarMenuSpacer and a SidebarMenuBadge." },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
    menuSpacer: {
      slot: "sidebar-menu-spacer",
      element: "div",
      platforms: ["mobile"],
      description: "Takes the room left on a line, so what follows it sits at the end.",
      props: {
        className: { type: "string", description: "Classes over the spacer, merged over its own." },
      },
    },
    menuPreview: {
      slot: "sidebar-menu-button-preview",
      element: "span",
      platforms: ["mobile"],
      description: "The phone's second line of a row, in a faint italic: what someone is doing ('typing…'). The web draws the typing dots instead.",
      props: {
        children: { type: "node", sample: "typing…" },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
    menuLabel: {
      slot: "sidebar-menu-label",
      element: "span",
      description: "The row's name: one line and an ellipsis at the end; bold when the row is unread, medium when it is open, faint when it is muted.",
      props: {
        children: { type: "node", sample: "platform-eng" },
        className: { type: "string", description: "Classes over the name, merged over its own." },
      },
    },
    menuTyping: {
      slot: "sidebar-menu-button-typing",
      element: "svg",
      platforms: ["web", "desktop"],
      description: "The dots that say someone is typing, drawn after the name. The phone says it on a second line instead.",
      props: {
        className: { type: "string", description: "Classes over the dots, merged over their own." },
      },
    },
    menuAction: {
      slot: "sidebar-menu-action",
      element: "div",
      platforms: ["web", "desktop"],
      description: "The row's ⋮: an icon Button laid over the row's end. Give the row's SidebarMenuButton hasAction so it never covers the count. A phone has no hover, so it draws none: a long press opens the row's menu.",
      props: {
        label: { type: "string", default: "", description: "The button's accessible name and tooltip ('Options for #design-crit'). Empty uses the `options` string." },
        icon: { type: "icon", default: "ellipsis-vertical", description: "The button's icon." },
        showOnHover: { type: "boolean", default: false, description: "Draw it transparent until the pointer is over the row or focus is in it; hidden, it takes no press (a tap on a touch screen lands on the row). Off, it is always there." },
        onClick: { type: "event", description: "The button was pressed." },
        className: { type: "string", description: "Classes over the button's box, merged over its own." },
      },
    },
    menuBadge: {
      slot: "sidebar-menu-badge",
      element: "span",
      description: "The row's count: a coral pill that says someone asked for you (a mention, or every unread message in a DM). Shown even when the row is muted. The count caps at 99+.",
      props: {
        count: { type: "number", sample: 3, description: "The number. Zero draws nothing." },
        label: { type: "string", sample: "mentions", description: "What the number counts, for the accessible name." },
        className: { type: "string", description: "Classes over the pill, merged over its own." },
      },
    },
    menuSub: {
      slot: "sidebar-menu-sub",
      element: "div",
      description: "The list nested under a row (a project's channels), 24 in: its rows hang off a guide line from under the parent's mark, with a rounded elbow into each, drawn from the hairline token. The phone indents it and draws no line.",
      props: {
        children: { type: "node", description: "SidebarMenuSubItems." },
        className: { type: "string", description: "Classes over the nested list, merged over its own." },
      },
    },
    menuSubItem: {
      slot: "sidebar-menu-sub-item",
      element: "div",
      description: "One nested row's box (role=listitem).",
      props: {
        children: { type: "node", description: "A SidebarMenuSubButton." },
        className: { type: "string", description: "Classes over the box, merged over its own." },
      },
    },
    menuSubButton: {
      slot: "sidebar-menu-sub-button",
      element: "button",
      primitive: "radix-ui#Slot.Root",
      description: "A nested row's press: the same height, ink and washes as a top-level row.",
      props: {
        children: { type: "node", description: "The words (a SidebarMenuLabel) and a count. With asChild, the one link that holds them." },
        asChild: { type: "boolean", default: false, description: "Draws the row on its one child (a link)." },
        glyph: { type: "string", default: "", description: "A one-character text mark before the name ('#' for a channel), not read." },
        isActive: { type: "boolean", default: false, description: "This is the page on screen: a grey wash and a medium weight. Sets aria-current=\"page\"." },
        unread: { type: "boolean", default: false, description: "Something new you have not read: the name is bold, unless the row is muted." },
        muted: { type: "boolean", default: false, description: "Dims the mark and the name." },
        onClick: { type: "event", platforms: ["web", "desktop"], description: "The row was pressed." },
        onPress: { type: "event", platforms: ["mobile"], description: "The row was pressed." },
        className: { type: "string", description: "Classes over the press, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Plain elements drawn from one Tailwind spec (data-slot on every part): a role=group <div>, a toggle <button> (aria-expanded), role=list of role=listitem rows and a <button> per row. Hover, press and focus are CSS variants. Behaviour is the kit's: the ⋮ shows on hover or focus-within, ↑ and ↓ move between rows, right-click and Shift+F10 ask for the row's menu.",
      import: "import { Sidebar, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from \"@antfabric/ui-react/shell\"",
      notes: [
        "A row that is one link is <SidebarMenuButton asChild><a href>…</a></SidebarMenuButton>; the row's ⋮ is a sibling of the link, never inside it.",
        "The open row is aria-current=\"page\" and the grey wash: never coral, which marks selection only in the nav rail.",
        "The guide line sits 15px in, under the parent's mark, and ends in a rounded elbow into each row; it is the hairline token, so it follows the theme.",
        "A row at rest is the subtle ink with a muted wash on hover; the open row and an unread one take the strong ink.",
      ],
      keyboard: [
        { keys: "Enter / Space", action: "On a row: opens the conversation. On a group's label: collapses or expands it" },
        { keys: "← / →", action: "On a group's label: collapses / expands (swapped in right-to-left)" },
        { keys: "↑ / ↓ / Home / End", action: "Moves between a menu's rows, nested ones included" },
        { keys: "Shift+F10 / Menu key", action: "On a row with onMenu: opens the row's menu" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same @antfabric/ui-react parts as the web: 32px rows and a 32px group heading whose chevron sits at its end.",
      import: "import { Sidebar, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from \"@antfabric/ui-react/shell\"",
      notes: ["The same keys as the web; Alt+↑ / Alt+↓ (previous and next conversation from anywhere) are the app's."],
      keyboard: [
        { keys: "Enter / Space", action: "On a row: opens the conversation. On a group's label: collapses or expands it" },
        { keys: "↑ / ↓", action: "Moves between a menu's rows" },
        { keys: "Shift+F10", action: "On a row with onMenu: opens the row's menu" },
      ],
    },
    mobile: {
      status: "ready",
      base: "Pressable, View and Text with Uniwind classes from the same spec; a row is a 44pt full-width line (56 with a face, 64 with a second line). The group label's chevron turns with Animated, still under reduced motion.",
      import: "import { Sidebar, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from \"@antfabric/ui-react-native/shell\"",
      notes: [
        "There is no hover, so the ⋮ does not exist on a phone: a long press (and the screen reader's options action) opens the row's menu.",
        "A group's label takes a long press for the group's menu (Rename, Sort, Move up, Delete).",
        "The nested list is indented and draws no connector line: a phone row is already a full-width target.",
      ],
      gestures: [
        { gesture: "Tap", action: "On a row: opens the conversation. On a group's label: collapses or expands it" },
        { gesture: "Long press", action: "On a row or a group's label: its options" },
      ],
    },
  },
  a11y: {
    notes: [
      "A group is role=group named by its label; its rows are a role=list of role=listitem, each holding a button.",
      "The group's label is a button with aria-expanded. Collapsed with something unread, it is named '<label>, 12 unread'.",
      "The open row is aria-current=\"page\" (selected on the phone); selection is never carried by colour alone.",
      "Mentions and unread are said in the row's accessible name (the SidebarItem pattern composes it: '#design-crit, 3 mentions, muted, draft'); a bare SidebarMenuButton takes the aria-label the product gives it.",
    ],
  },
  examples: [
    { name: "Group", props: sidebarProps(CHANNELS), width: 248 },
    {
      name: "A module's sidebar",
      description: "Search and New message above, groups whose rows hang off a guide line (tree), a project's channels nested under it, and Add channels below.",
      props: { children: MODULE },
      platforms: ["web", "desktop"],
      width: 280,
    },
    {
      name: "Rows",
      props: sidebarProps(
        group(
          "Direct messages",
          [
            row({ name: "Aisha Bello", unread: true, mentions: 2 }),
            row({ name: "random", glyph: "#", muted: true, unread: true }),
            row({ name: "leadership-sync", icon: "lock" }),
            row({ name: "incident-review", glyph: "#", isActive: true, unread: true }),
          ],
          { divided: false },
        ),
      ),
      width: 248,
    },
    { name: "Collapsed", props: sidebarProps(group("Channels", [row({ name: "platform-eng", glyph: "#" }), row({ name: "release-train", glyph: "#", isActive: true })], { divided: false, expanded: false }, 12)), width: 248 },
    { name: "Row with a ⋮", description: "The row's ⋮ (web and desktop), laid over its end, with the room reserved so it never covers the count.", props: sidebarProps(group("Channels", [row({ name: "design-crit", glyph: "#", unread: true, mentions: 3, action: true })], { divided: false })), platforms: ["web", "desktop"], width: 248 },
    { name: "Tree", description: "Projects with their channels nested under a connector line.", props: sidebarProps(TREE), width: 248 },
    {
      name: "The open row's branch",
      description: "The project that holds the open channel is framed (`framed` on its SidebarMenuItem), and the guide lines are darker from their top down to the open row: the elbow of every row on the way, and the line itself once the page is up.",
      props: sidebarProps(BRANCH),
      platforms: ["web", "desktop"],
      width: 248,
    },
    {
      name: "Empty group",
      description: "A group with a mark and no rows says what it is for.",
      props: sidebarProps(
        part("group", { label: "Starred" }, [
          part("groupHeader", {}, [part("groupLabel", { icon: "star" }, ["Starred"])]),
          part("groupContent", {}, [part("groupEmpty", {}, ["Star a channel to keep it here"])]),
        ]),
      ),
      width: 248,
    },
    {
      name: "Typing",
      description: "Someone is typing: the web draws dots after the name; the phone draws a second line under it.",
      props: sidebarProps(
        part("group", { label: "Direct messages" }, [
          part("groupContent", {}, [
            part("menu", {}, [
              part("menuItem", {}, [
                part("menuButton", { size: "lg", twoLines: true }, [
                  { el: "component", use: "avatar", props: { name: "Marcus Chen", size: "sm", identity: "green", decorative: true }, platforms: ["web", "desktop"] },
                  part("menuLabel", {}, ["Marcus Chen"], ["web", "desktop"]),
                  part("menuTyping", {}, [], ["web", "desktop"]),
                  { el: "component", use: "avatar", props: { name: "Marcus Chen", size: "md", identity: "green", decorative: true }, platforms: ["mobile"] },
                  part("menuBody", {}, [part("menuLine", {}, [part("menuLabel", {}, ["Marcus Chen"]), part("menuSpacer")]), part("menuLine", {}, [part("menuPreview", {}, ["typing…"])])], ["mobile"]),
                ]),
              ]),
            ]),
          ]),
        ]),
      ),
      width: 248,
    },
    {
      name: "Footer row",
      description: "A last row that is an action, not a conversation: 'Add channels'.",
      props: sidebarProps(group("Channels", [row({ name: "platform-eng", glyph: "#" }), row({ name: "design-crit", glyph: "#" }), row({ name: "Add channels", icon: "plus" })], { divided: false })),
      width: 248,
    },
    {
      name: "Custom leading mark",
      description: "A row whose mark is the product's own: a square Avatar for a project.",
      props: sidebarProps(
        part("group", { label: "Projects" }, [
          part("groupContent", {}, [
            part("menu", {}, [
              part("menuItem", {}, [
                part("menuButton", {}, [{ el: "component", use: "avatar", props: { name: "Atlas", shape: "square", size: "sm", identity: "indigo", decorative: true } }, part("menuLabel", {}, ["Atlas"])]),
              ]),
            ]),
          ]),
        ]),
      ),
      width: 248,
    },
  ],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "Name longer than the sidebar",
      platforms: ["web", "desktop", "mobile"],
      handling: "One line, ellipsis at the end; the count and the small glyphs never shrink.",
      example: { name: "Long name", props: sidebarProps(group("Channels", [row({ name: "customer-escalations-emea-q4-renewals", glyph: "#", unread: true, mentions: 4 })], { divided: false })), width: 248 },
    },
    {
      title: "A collapsed group with nothing open",
      platforms: ["web", "desktop", "mobile"],
      handling: "A group's content is hidden: only the header stays, carrying the unread total. SidebarSection keeps the open row visible under it (peek).",
      example: { name: "Nothing open", props: sidebarProps(group("Channels", [row({ name: "platform-eng", glyph: "#" })], { divided: false, expanded: false }, 3)), width: 248 },
    },
  ],
  related: ["sidebar-section", "sidebar-item", "nav-rail", "context-menu"],
};

export default docs;
