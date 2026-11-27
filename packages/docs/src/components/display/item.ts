import type { ComponentDocs } from "../../types";
import { itemProps, itemScene } from "../../item-scenes";

const docs: ComponentDocs = {
  id: "item",
  name: "Item",
  category: "display",
  level: "molecule",
  status: "stable",
  description: "One row in a list or a menu, composed from parts: a leading icon, tile or face, a title with an optional description, and trailing detail, count, shortcut, chevron or controls. Dense on web and desktop (30–36px), touch-sized on mobile (52–72pt).",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "item",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The row: a plain container (a <div>, a View on the phone) that holds the row's parts. A row that is one link or button is drawn on that element with asChild (<Item asChild><a href>…</a></Item>), and only when the row holds no other control. A row with nested controls puts its link on the title (ItemTitle asChild), stretched over the row, so the controls in ItemActions keep their own presses.",
      required: true,
      props: {
        children: {
          type: "node",
          sample: itemProps({ title: "platform-eng", icon: "hash" }).children,
          description: "The row's parts: ItemMedia, ItemContent (an ItemTitle and an ItemDescription) and ItemActions. With asChild, the one link or button that holds them.",
        },
        asChild: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Draws the row on its one child, so the whole row is that link or button. Use it only when the row holds no other control.",
        },
        size: {
          type: "enum",
          options: ["default", "lg"],
          default: "default",
          description: "default is the dense row (32px on web, 30 on desktop, 52pt on mobile); lg is the roomier one beside a tile (8 by 12 inset, a 12px gap).",
        },
        selected: {
          type: "boolean",
          default: false,
          description: "The open conversation: the row keeps the selected wash (a grey fill on web and desktop; the phone's row has none). Opening it is the app's, so the app also marks its link aria-current=\"page\".",
        },
        interactive: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The whole row answers the pointer: a hover wash, a deeper one while pressed, and the focus ring (on the row itself, or on a link stretched over it from the title). Left out it follows asChild; set it on a row whose link is on the title.",
        },
        unread: {
          type: "boolean",
          default: false,
          description: "Bold title and detail in strong ink: the one signal that something is new without a mention.",
        },
        destructive: {
          type: "boolean",
          default: false,
          description: "Leave, delete, remove. Red title and glyphs; the action still confirms.",
        },
        divider: {
          type: "boolean",
          default: false,
          description: "A hairline under the row, for card-less lists. The last row passes false.",
        },
        onLongPress: {
          type: "event",
          platforms: ["mobile"],
          description: "A long press on the row, for its menu. It is also the screen reader's \"More actions\" action (accessibilityActions with the name longpress). Only a row that is asChild over a Pressable has one; a row with controls of its own puts it on the ItemTitle.",
        },
        className: { type: "string", description: "Classes over the row, merged over its own. On the phone, through Uniwind." },
      },
    },
    group: {
      slot: "item-group",
      element: "div",
      description: "A list of rows: a column of items. Give it role=\"list\" and each row role=\"listitem\" when the rows are a list to a screen reader.",
      props: {
        children: { type: "node", description: "The rows, with an ItemSeparator between any two." },
        className: { type: "string", description: "Classes over the group, merged over its own." },
      },
    },
    separator: {
      slot: "item-separator",
      element: "div",
      description: "The hairline between two rows (role=\"separator\").",
      props: {
        className: { type: "string", description: "Classes over the rule, merged over its own." },
      },
    },
    media: {
      slot: "item-media",
      element: "div",
      description: "What leads the row: a tile around a glyph, a face (an Avatar), or a box (a Checkbox). An Icon inside a tile is sized and inked by it; a bare Icon directly in the row is the leading glyph (web and desktop; every glyph sits in a tile on the phone).",
      props: {
        children: { type: "node", description: "An Icon, an Avatar, or any picture." },
        variant: {
          type: "enum",
          options: ["default", "tile", "tile-sm"],
          default: "default",
          description: "default holds what it is given as it is. tile is a 36 muted square around a glyph (the desktop file row's chip; every glyph on the phone); tile-sm is the 32 one with a smaller glyph (Settings, ADR-9419).",
        },
        className: { type: "string", description: "Classes over the media box, merged over its own." },
      },
    },
    content: {
      slot: "item-content",
      element: "div",
      description: "The column of the title over the description, taking the row's room: the title gives way before the trailing parts do.",
      props: {
        children: { type: "node", description: "An ItemTitle and an ItemDescription." },
        className: { type: "string", description: "Classes over the column, merged over its own." },
      },
    },
    title: {
      slot: "item-title",
      element: "div",
      description: "The row's name: body-small, medium; bold and strong when the row is unread, red when it is destructive. With asChild it is drawn on one link or button and stretched over the whole row (a stretched link), so a row with other controls still opens from its title.",
      props: {
        asChild: { type: "boolean", default: false, description: "Draws the title on its one child (a link or a button) and stretches it over the row. The controls in ItemActions sit above it. Set interactive on the Item. On the phone the title is the Pressable and dims under the finger." },
        lines: { type: "enum", options: [1, 2, 3], description: "How many lines the title may take before it ends in an ellipsis. Left out, the title takes one line on web and desktop and two on mobile, which is how each platform draws a row; a number sets the same limit everywhere." },
        children: { type: "node", sample: "platform-eng" },
        onLongPress: {
          type: "event",
          platforms: ["mobile"],
          description: "A long press on the title's Pressable, for the row's menu in a row with controls of its own; also the screen reader's \"More actions\" action. Only with asChild.",
        },
        className: { type: "string", description: "Classes over the title, merged over its own." },
      },
    },
    description: {
      slot: "item-description",
      element: "p",
      description: "The line under the title, in a faint caption. One line on web and desktop, up to two on mobile.",
      props: {
        lines: { type: "enum", options: [1, 2, 3], description: "How many lines the description may take before it ends in an ellipsis. Left out: one on web and desktop, two on mobile." },
        children: { type: "node", sample: "Product Designer" },
        className: { type: "string", description: "Classes over the description, merged over its own." },
      },
    },
    detail: {
      slot: "item-detail",
      element: "span",
      description: "Trailing text that never shrinks: a time, a value (\"Mentions only\"), a size, a channel. Strong and semibold when the row is unread.",
      props: {
        children: { type: "node", sample: "Mentions only" },
        className: { type: "string", description: "Classes over the detail, merged over its own." },
      },
    },
    actions: {
      slot: "item-actions",
      element: "div",
      description: "What trails the row: the detail, a Badge (the count), a Kbd (a menu row's shortcut), a chevron or a check, and any buttons the row carries. Its controls sit above a title stretched over the row, so a press on one never also presses the row. An Icon inside is the faint chevron by default; a Checkbox here makes a selection row (wrap the row in a <label>).",
      props: {
        children: { type: "node", description: "The detail, a Badge, a Kbd, an Icon, a Checkbox, a button." },
        className: { type: "string", description: "Classes over the trailing group, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div> (or, with asChild, the one <a> or <button> that holds the parts) with Tailwind classes over the shared spec (packages/core/src/variants/display/item.ts); the parts are plain elements, the Avatar, Badge, Kbd and Checkbox the kit's own",
      import: "import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from \"@antfabric/ui-react\"",
      notes: [
        "A row that opens a conversation is <Item asChild><a href>: middle-click and ⌘-click open it in a new tab; the open one carries aria-current=\"page\" (the app's) and selected (the wash).",
        "A row with controls of its own (a ⋯ menu, a mark-as-read button) is a plain <Item interactive> with its link on the title, <ItemTitle asChild><a href>, stretched over the row (after:absolute after:inset-0). The controls sit in ItemActions above it, so pressing one never also presses the row, and a nested button is never inside a link.",
        "Hover washes the row; the same actions are on the row's context menu and in the keyboard map, so hover is never the only way in.",
        "A selection row (Add people, Forward) is <Item asChild><label> with a Checkbox in ItemActions: a press anywhere on the row toggles the box. A single-choice row is <button role=\"option\" aria-selected> with a trailing check Icon when chosen. The row never marks itself chosen: the app holds the state.",
        "A disabled row is aria-disabled (not disabled), dimmed to 45%, so it stays focusable and its reason, in the description, can be heard.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Focuses the row's link or button; the ring is drawn around the whole row, also when the link is on the title",
        },
        {
          keys: "Enter",
          action: "Opens the row or runs the menu item",
        },
        {
          keys: "↑ / ↓",
          action: "Moves between rows when the product gives the list a roving tabindex (a menu, a listbox)",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <div> as web, at desktop density (30px rows)",
      import: "import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from \"@antfabric/ui-react\"",
      notes: [
        "Sidebar rows are 30px with a 7px radius fill; the ⋮ is a button in ItemActions, shown on hover and keyboard focus by the product (2026-10-06).",
        "FileRow is the two-line, tiled case: <Item size=\"lg\" divider> with an ItemMedia variant=\"tile\" (a 36px chip), the name in semibold, middot-joined provenance (\"Figma · Nuthan · yesterday · 4.2 MB\") as the description, and the channel as the detail. Today's chip is coral-soft; this spec draws it grey because coral is reserved for \"needs you\" — owner to confirm. The tile's corners are 9px (radius.control): the old 10px has no role in the vocabulary — owner to confirm.",
        "Right-click opens the same menu as the ⋮ (native-feeling context menu, drawn in-app).",
        "A selection row is a <label> around a Checkbox, as CreateChannel's invite list (ADR-0527) and ForwardMessage.",
      ],
      keyboard: [
        {
          keys: "↑ / ↓",
          action: "Moves between rows",
        },
        {
          keys: "Alt+↑ / Alt+↓",
          action: "Previous / next conversation from anywhere (sidebar rows)",
        },
        {
          keys: "Alt+Shift+↑ / Alt+Shift+↓",
          action: "Previous / next UNREAD conversation",
        },
        {
          keys: "Enter",
          action: "Opens it",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "A View (or, with asChild, the one Pressable that holds the parts: a row that is one press dims to 60% under the finger); Uniwind classes from the same spec; every glyph in a tile; the kit's Avatar, Badge and Checkbox",
      import: "import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from \"@antfabric/ui-react-native\"",
      notes: [
        "12pt on all four sides and a 12pt gap (owner, 2026-09-09); a row inside a sheet passes its own horizontal inset.",
        "Every glyph sits in an ItemMedia tile: 36 by default, tile-sm (32) on Settings. The tile is the muted surface so it reads on both a white card and the page (ADR-8910).",
        "Title and description wrap to two lines rather than truncating to one — a phone row has the height.",
        "A row with controls of its own makes its title the press: <ItemTitle asChild><Pressable onPress>, and the controls in ItemActions are their own Pressables. A row that is one press is <Item asChild><Pressable>, which dims. What desktop reveals on hover is on a swipe (SwipeRow) and on long-press; give the Pressable accessibilityActions so VoiceOver and TalkBack users reach them (ADR-9418).",
        "A selection row is a Pressable around a Checkbox: the 20pt brand box fills and its tick pops in, and the whole row is the 44pt target.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Opens; dims to 60% while pressed",
        },
        {
          gesture: "Swipe left",
          action: "Reveals the row's actions (Mark read, Mute, Leave), when the row is in a SwipeRow",
        },
        {
          gesture: "Long press",
          action: "Opens the row's action sheet with a light haptic (the product's onLongPress on the Pressable)",
        },
      ],
    },
  },
  a11y: {
    notes: [
      "The row's accessible name is its content: the title, the description, the detail and the count read in order (\"Notifications, Mentions only\"). A leading Avatar is decorative, so the name is not read twice; a shortcut is read from aria-keyshortcuts on the link, which the product sets.",
      "A whole-row link is an <a href> (middle-click and ⌘-click open a new tab) and a whole-row button a <button>; the row never draws a role of its own. Menu rows and options set role=\"menuitem\" or \"option\" on that element; the kit gives them no parent role and no arrow-key roving, so each is a Tab stop unless the product supplies a menu or listbox.",
      "A row with controls keeps one link: the title's, stretched over the row. Nesting a button in a link would be invalid and read twice, so the controls are siblings of the link, above it, each with its own name.",
      "Sidebar rows use aria-current=\"page\" for the open conversation (link rows); picker rows (role option) use aria-selected.",
      "Selection rows hold a Checkbox, which says checked itself; the <label> around it makes the whole row its target.",
      "A disabled row stays focusable (aria-disabled) so a screen-reader user hears that it exists and why it is off.",
    ],
  },
  examples: [
    {
      name: "Channel",
      props: itemProps({
        title: "platform-eng",
      }),
      width: 248,
    },
    {
      name: "Unread with mentions",
      props: itemProps({
        title: "design-crit",
        unread: true,
        count: 3,
      }),
      width: 248,
    },
    {
      name: "Open conversation",
      props: itemProps({
        title: "release-train",
        selected: true,
      }),
      width: 248,
    },
    {
      name: "Multi-select row — press it",
      description: "A row in the Add people picker: the whole row ticks and unticks.",
      props: itemProps({
        leading: "avatar",
        avatar: {
          name: "Amara Okafor",
          identity: "green",
        },
        title: "Amara Okafor",
        subtitle: "Product Designer",
        role: "checkbox",
        selected: true,
      }),
      width: 320,
    },
    {
      name: "Direct message",
      props: itemProps({
        leading: "avatar",
        avatar: {
          name: "Aisha Bello",
          identity: "ochre",
        },
        title: "Aisha Bello",
        subtitle: "Can you check the rollout plan before 4?",
        detail: "2m",
        unread: true,
      }),
      width: 320,
    },
    {
      name: "Menu row with shortcut",
      props: itemProps({
        role: "menuitem",
        icon: "pencil",
        title: "New message",
        shortcut: "Mod+N",
      }),
      platforms: ["desktop"],
      width: 240,
    },
    {
      name: "Menu row, web shortcut",
      props: itemProps({
        role: "menuitem",
        icon: "pencil",
        title: "New message",
        shortcut: "Mod+Alt+N",
      }),
      platforms: ["web"],
      width: 240,
    },
    {
      name: "Destructive",
      props: itemProps({
        role: "menuitem",
        icon: "log-out",
        title: "Leave channel",
        destructive: true,
      }),
      width: 240,
    },
    {
      name: "File row",
      props: itemProps({
        leading: "tile",
        icon: "file-text",
        title: "Q4 roadmap.pdf",
        subtitle: "Figma · Nuthan · yesterday · 4.2 MB",
        detail: "#design-crit",
        divider: true,
        role: "button",
      }),
      width: 380,
    },
    {
      name: "Settings row",
      props: itemProps({
        icon: "bell",
        title: "Notifications",
        detail: "Mentions only",
        chevron: true,
        tile: 32,
        role: "button",
      }),
      platforms: ["mobile"],
      width: 343,
    },
    {
      name: "Picker option, chosen",
      props: itemProps({
        leading: "none",
        title: "Mentions only",
        role: "option",
        selected: true,
      }),
      width: 280,
    },
  ],
  matrix: [
    {
      prop: "leading",
      cases: [
        { name: "none", props: itemProps({ title: "platform-eng", leading: "none" }) },
        { name: "icon", props: itemProps({ title: "platform-eng", leading: "icon", icon: "hash" }) },
        { name: "tile", props: itemProps({ title: "platform-eng", leading: "tile", icon: "hash" }) },
        { name: "avatar", props: itemProps({ title: "platform-eng", leading: "avatar", avatar: { name: "Priya Raman", identity: "indigo" } }) },
      ],
    },
    {
      prop: "tile",
      cases: [
        { name: "32", props: itemProps({ title: "platform-eng", icon: "hash", tile: 32 }) },
        { name: "36", props: itemProps({ title: "platform-eng", icon: "hash", tile: 36 }) },
      ],
    },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "Long title or subtitle",
      platforms: ["web", "desktop", "mobile"],
      handling: "Web and desktop truncate each line to one with an ellipsis and show the full title as the tooltip; mobile wraps to two lines and then truncates. Trailing detail, count and chevron never shrink — the title gives way first.",
      example: {
        name: "Long",
        props: itemProps({
          title: "customer-escalations-emea-weekend-oncall",
          subtitle: "Rotation changes on Saturday — Kofi is covering for Ingrid until Monday morning",
          detail: "Yesterday",
          count: 2,
          unread: true,
        }),
        width: 280,
      },
    },
    {
      title: "Huge unread count",
      platforms: ["web", "desktop", "mobile"],
      handling: "The Badge caps at 99+; the accessible name still says the real number (\"142 mentions\").",
      example: {
        name: "99+",
        props: itemProps({
          title: "announcements",
          unread: true,
          count: 142,
        }),
        width: 248,
      },
    },
    {
      title: "Disabled with a reason",
      platforms: ["web", "desktop", "mobile"],
      handling: "Dimmed to 45% and inert, but still focusable in a menu and on a phone so the reason is reachable: the subtitle says why (\"Only an owner can delete a channel\"). Never hide an action someone can see a colleague use.",
      example: {
        name: "Owner only",
        props: itemProps({
          role: "menuitem",
          icon: "trash-2",
          title: "Delete channel",
          subtitle: "Only an owner can delete a channel",
          disabled: true,
          destructive: true,
        }),
        width: 280,
      },
    },
    {
      title: "Hover-only affordances",
      platforms: ["web", "desktop", "mobile"],
      handling: "The desktop ⋮ appears on hover and on keyboard focus of the row. On mobile there is no hover: the same actions are a swipe and a long-press away, and are exposed as accessibilityActions. On a touch laptop (pointer: coarse) the ⋮ is always visible.",
    },
    {
      title: "Read on another device",
      platforms: ["web", "desktop", "mobile"],
      handling: "One read-state event clears the bold title and the count on every device, live; the row does not re-sort or jump while you are looking at the list — it re-sorts the next time the list is opened.",
      example: {
        name: "After read elsewhere",
        props: itemProps({
          title: "design-crit",
        }),
        width: 248,
      },
    },
    {
      title: "Offline and stale rows",
      platforms: ["desktop", "mobile"],
      handling: "Rows draw from the desktop's SQLite cache and the phone's snapshot. A channel you were removed from on another device disappears on the next resync rather than staying with a stale count; opening a cached row while offline shows its cached messages with the pane's offline banner.",
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "Min-heights are minimums: the row grows with the type, the tile stays 36, and the title wraps to its two lines before anything truncates.",
    },
    {
      title: "Double press",
      platforms: ["web", "desktop", "mobile"],
      handling: "Opening is idempotent — a second press while the conversation loads does nothing new. A destructive menu row closes the menu on the first press, so a second press cannot fire it twice.",
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "Leading and trailing swap; the chevron mirrors to point left; the shortcut stays in its OS order.",
    },
  ],
  related: ["dropdown-menu", "sidebar", "swipe-row", "skeleton", "tag"],
  flows: [
    {
      id: "open-a-conversation",
      title: "Open a conversation from the list",
      description: "The row draws what the store or the query says about the conversation. Pressing it fires onPress; the screen opens the conversation, and opening it is what clears the bold and the count.",
      platforms: ["web", "desktop", "mobile"],
      width: 280,
      steps: [
        {
          kind: "data",
          title: "The row reads the store",
          detail: "Each sidebar row takes the channel's name, its badge (channelUnread), its bold (channelActivity) and whether it's the open one.",
          code: "const on = s.activeChannel === id; const n = s.channelUnread[id] ?? 0; const active = (s.channelActivity ?? {})[id] ?? 0",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The channels tab maps the list query to rows",
          detail: "Today's row there is ChannelRow, the tab's own composite on this pattern; its title and count come from useChannelsQuery.",
          code: "unread: Math.max(0, c.unread_count ?? 0)",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "The sidebar reads the channels query and the route",
          detail: "Counts come from the TanStack Query cache; the open conversation is the route param, so aria-current follows the URL.",
          code: "const { data: channels } = useQuery(channelsQuery); const { channelId } = Route.useParams()",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "#design-crit is pressed",
          detail: "A click, or Enter with the row focused. On the phone a tap, which dims the row to 0.6 while the finger is down.",
        },
        {
          kind: "event",
          title: "onPress fires",
          code: "onPress?.()",
        },
        {
          kind: "state",
          title: "selectChannel makes it the open conversation",
          detail: "navPatch sets activeChannel and swaps in that conversation's draft; the message cursor and any open panel are cleared.",
          code: "set((s) => ({ ...navPatch(s, id), msgCursor: null, panel: 'none', pickerFor: null }))",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "The router pushes the channel screen",
          code: "router.push({ pathname: '/channel/[id]', params: { id } })",
          platforms: ["mobile"],
        },
        {
          kind: "effect",
          title: "The row is a link to the channel route",
          detail: "An <a href>, so ⌘-click opens the conversation in a new tab. The route's loader reads the history.",
          code: "<Link to=\"/c/$channelId\" params={{ channelId }} preload=\"intent\" />",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The selected fill fades in",
          detail: "surface.selected fades in on the row over 120ms and leaves the one it moved from. The bold and the count stay until the history has been read.",
          platforms: ["web", "desktop"],
        },
        {
          kind: "effect",
          title: "Opening reads the history and clears both counts",
          detail: "An effect on the active channel calls hydrateChannel, which fetches the messages and sets the badge and the bold to zero together.",
          code: "set((s) => ({ channelUnread: { ...s.channelUnread, [key]: 0 }, channelActivity: { ...(s.channelActivity ?? {}), [key]: 0 } }))",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "markRead zeroes the row before the server answers",
          detail: "The channel screen marks its newest message read; onMutate sets the list query's count to zero, and a failure refetches the real one.",
          code: "onMutate: (input) => { client.setQueryData<WireChannel[]>(channelKeys.list(), (current) => current?.map((c) => (c.id === input.channelId ? { ...c, unread_count: 0 } : c))) }",
          platforms: ["mobile"],
        },
        {
          kind: "result",
          title: "The conversation is open and the row is read",
          detail: "On web and desktop the row keeps its grey fill and aria-current=\"page\". Back on the phone's list, the row is regular weight with no count.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          platforms: ["desktop"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                  selected: true,
                }),
              { el: "component", use: "item.separator" },
              itemScene({
                  title: "design-crit",
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 1,
          hold: 1300,
          platforms: ["mobile"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 2,
          hold: 1300,
          platforms: ["web"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                  selected: true,
                }),
              itemScene({
                  title: "design-crit",
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 3,
          press: 1,
          hold: 1000,
          platforms: ["web", "desktop"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                  selected: true,
                }),
              itemScene({
                  title: "design-crit",
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 3,
          press: 1,
          hold: 1000,
          platforms: ["mobile"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 8,
          hold: 1400,
          platforms: ["web", "desktop"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                  selected: true,
                  unread: true,
                  count: 3,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 9,
          hold: 1600,
          platforms: ["desktop"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 10,
          hold: 1600,
          platforms: ["mobile"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
        {
          step: 11,
          hold: 1600,
          platforms: ["web"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "platform-eng",
                }),
              itemScene({
                  title: "design-crit",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                }),
            ],
          },
        },
      ],
    },
    {
      id: "tick-to-forward",
      title: "Tick people and channels to forward to",
      description: "In a multi-select picker the whole row is a checkbox. Each press flips one id in the picker's selection; nothing is sent, and no conversation is created, until Forward.",
      platforms: ["web", "desktop", "mobile"],
      width: 320,
      steps: [
        {
          kind: "data",
          title: "The dialog lists where you can send it",
          detail: "ForwardMessage builds one list (Recent, People, Channels) and a row is ticked when its id is in the dialog's selection in the store.",
          code: "picked={row.kind === 'channel' ? dlg.channelIds.includes(row.id) : dlg.userIds.includes(row.id)}",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The forward sheet keeps the selection itself",
          code: "const [picked, setPicked] = useState<ForwardSelection>({ channelIds: [], userIds: [] });",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "The dialog's selection is component state",
          detail: "The rows come from the directory and channels queries already in the cache; what is ticked lives in the dialog until Forward.",
          code: "const [picked, setPicked] = useState<ForwardSelection>({ channelIds: [], userIds: [] })",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "Amara Okafor's row is pressed",
          detail: "Anywhere on the row: the box is drawn inside it, not a second control. On the desktop a bare Enter ticks the highlighted row and ⌘↵ sends.",
        },
        {
          kind: "event",
          title: "onPress fires",
          code: "onPress?.()",
        },
        {
          kind: "state",
          title: "toggleForwardTarget flips the id",
          detail: "It also clears the last refusal, which described a different selection.",
          code: "const next = held.includes(id) ? held.filter((x) => x !== id) : [...held, id]",
          platforms: ["desktop"],
        },
        {
          kind: "state",
          title: "toggle flips the id in the sheet's selection",
          code: "return { ...p, [key]: held.includes(id) ? held.filter((x) => x !== id) : [...held, id] };",
          platforms: ["mobile"],
        },
        {
          kind: "state",
          title: "setPicked flips the id",
          code: "setPicked((p) => toggleTarget(p, row.kind, row.id))",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The box fills and the tick pops in",
          detail: "The box cross-fades to coral while the tick pops; unticking fades the fill back with no exit motion. Today's desktop row says it with aria-pressed and a SquareCheckMark; this spec makes it role=checkbox with aria-checked, as the phone's row already is.",
          enter: "pop",
        },
        {
          kind: "result",
          title: "Ticked, and nothing sent yet",
          detail: "A ticked person becomes a conversation only when Forward is pressed, so unticking never leaves an empty DM behind. Then one request sends the message everywhere that was ticked.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          platforms: ["desktop"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "Amara Okafor",
                  subtitle: "Product Designer",
                  leading: "avatar",
                  avatar: {
                    name: "Amara Okafor",
                    identity: "green",
                  },
                  role: "checkbox",
                  selected: false,
                }),
              itemScene({
                  title: "Kofi Mensah",
                  subtitle: "Platform Engineer",
                  leading: "avatar",
                  avatar: {
                    name: "Kofi Mensah",
                    identity: "ochre",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                  subtitle: "Channel · 48 members",
                  role: "checkbox",
                  selected: false,
                }),
            ],
          },
        },
        {
          step: 1,
          hold: 1300,
          platforms: ["mobile"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "Amara Okafor",
                  subtitle: "Product Designer",
                  leading: "avatar",
                  avatar: {
                    name: "Amara Okafor",
                    identity: "green",
                  },
                  role: "checkbox",
                  selected: false,
                }),
              itemScene({
                  title: "Kofi Mensah",
                  subtitle: "Platform Engineer",
                  leading: "avatar",
                  avatar: {
                    name: "Kofi Mensah",
                    identity: "ochre",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                  subtitle: "Channel · 48 members",
                  role: "checkbox",
                  selected: false,
                }),
            ],
          },
        },
        {
          step: 2,
          hold: 1300,
          platforms: ["web"],
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "Amara Okafor",
                  subtitle: "Product Designer",
                  leading: "avatar",
                  avatar: {
                    name: "Amara Okafor",
                    identity: "green",
                  },
                  role: "checkbox",
                  selected: false,
                }),
              itemScene({
                  title: "Kofi Mensah",
                  subtitle: "Platform Engineer",
                  leading: "avatar",
                  avatar: {
                    name: "Kofi Mensah",
                    identity: "ochre",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                  subtitle: "Channel · 48 members",
                  role: "checkbox",
                  selected: false,
                }),
            ],
          },
        },
        {
          step: 3,
          press: 0,
          hold: 1000,
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "Amara Okafor",
                  subtitle: "Product Designer",
                  leading: "avatar",
                  avatar: {
                    name: "Amara Okafor",
                    identity: "green",
                  },
                  role: "checkbox",
                  selected: false,
                }),
              itemScene({
                  title: "Kofi Mensah",
                  subtitle: "Platform Engineer",
                  leading: "avatar",
                  avatar: {
                    name: "Kofi Mensah",
                    identity: "ochre",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                  subtitle: "Channel · 48 members",
                  role: "checkbox",
                  selected: false,
                }),
            ],
          },
        },
        {
          step: 8,
          hold: 1700,
          scene: {
            el: "component",
            use: "item.group",
            children: [
              itemScene({
                  title: "Amara Okafor",
                  subtitle: "Product Designer",
                  leading: "avatar",
                  avatar: {
                    name: "Amara Okafor",
                    identity: "green",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "Kofi Mensah",
                  subtitle: "Platform Engineer",
                  leading: "avatar",
                  avatar: {
                    name: "Kofi Mensah",
                    identity: "ochre",
                  },
                  role: "checkbox",
                  selected: true,
                }),
              itemScene({
                  title: "release-train",
                  subtitle: "Channel · 48 members",
                  role: "checkbox",
                  selected: false,
                }),
            ],
          },
        },
      ],
    },
  ],
};

export default docs;
