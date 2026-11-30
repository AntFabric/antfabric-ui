import type { ComponentDocs } from "../../types";
import { NAV_RAIL_DESTINATIONS, NAV_RAIL_UTILITIES } from "../../samples";

const docs: ComponentDocs = {
  id: "nav-rail",
  name: "Nav rail",
  category: "shell",
  level: "organism",
  status: "beta",
  description: "The app's one persistent navigation column, at the left edge on desktop and web: a 68px rail of icons collapsed, 260px with labels open, opened and closed by the app shell's trigger, the title bar or the web top bar. It reads top to bottom as identity, search, the places to be (in labelled groups), what is waiting, then you — and the place you are is a raised card. Every row sits at one x in both widths, so collapsing only narrows the column: the words fade, nothing jumps. Its colours are roles, so the app's theme decides them. Two variants: flat (variant 1) lists the destinations; drill-in (variant 2), which the web and desktop screens use, opens a destination's sections in the rail itself, its icon taking the logo's place at the top.",
  props: {},
  kind: "pattern",
  parts: {
    root: {
      slot: "nav-rail",
      element: "nav",
      description: "The icon rail down the start edge of the window: the lockup and the workspace chip, search, the destinations, the utility rows, and the profile. Drawn from its own data-slots (nav-rail-header, -brand, -lockup, -logo, -logo-glyph, -tile-icon, -wordmark, -pill, -chevron, -search, -search-icon, -search-text, -list, -group, -group-label, -group-text, -group-rule, -row, -row-indicator, -row-icon, -row-mark, -row-label, -spacer, -notice, -separator, -profile, -profile-text, -profile-name, -profile-email, -profile-chevron). Its groups and rows are SidebarGroup, SidebarMenu and SidebarMenuButton, a collapsed row's name a Tooltip, the profile's menu a DropdownMenu.",
      required: true,
      props: {
        variant: {
          type: "enum",
          options: ["flat", "drill-in"],
          default: "flat",
          description: "flat (variant 1): one list of destinations. drill-in (variant 2): pressing a destination moves its icon into the logo's place and lists its sections under it; the top icon, the Main menu chip or Esc go back.",
        },
        expanded: {
          type: "boolean",
          default: false,
          description: "260px with labels, or a 68px rail of icons. Inside an AppShell the shell's width wins and this is ignored (its trigger, and the rail's own chevron, set it). Outside one, the sidebar button in the title bar (title-bar) or the web top bar (web-top-bar) sets it; pass `onExpandedChange` and the rail draws its own chevron too. Remembered per device.",
        },
        bareLogo: {
          type: "boolean",
          default: false,
          description: "The logo without its brand tile: the mark alone, with the tile's size and none of its fill. Left off, an element or a glyph sits on the brand tile.",
        },
        logo: {
          type: "node",
          sample: "a",
          description: "The mark in the lockup tile. A string is drawn as the tile's glyph; an element is drawn bare in the tile. Leave it out for no tile.",
        },
        title: {
          type: "string",
          default: "",
          sample: "AntFabric",
          description: "The wordmark beside the tile while expanded. With no `logo` and no `title`, the lockup is not drawn at the menu level; with a `title` and no `logo` it is drawn only while expanded (collapsed, there would be nothing in it).",
        },
        home: {
          type: "string",
          default: "",
          sample: "assistant",
          description: "The key of the destination the lockup opens; its name is that destination's label, else the key itself. Empty opens the first destination.",
        },
        workspace: {
          type: "string",
          default: "",
          sample: "Ashgrove",
          description: "The signed-in workspace, drawn under the lockup when expanded. It opens the workspace switcher. Empty draws no chip.",
        },
        active: {
          type: "string",
          default: "",
          sample: "channels",
          description: "The key of the row drawn current (the raised card). A key no destination has (\"none\" while the profile screen covers the workspace) marks none.",
        },
        level: {
          type: "enum",
          options: ["menu", "sections"],
          default: "sections",
          description: "drill-in: the active destination's sections with its icon at the top (sections), where the rail rests, or the destinations (menu), where you go to change destination. A destination without sections always shows the menu. Variant 1 ignores it.",
        },
        section: {
          type: "string",
          default: "",
          description: "drill-in: the current section of the active destination, by key. \"none\" lights no section (a page of that destination that is in none of them); any other key that names none of them makes the first current.",
        },
        destinations: {
          type: "array",
          default: [],
          sample: NAV_RAIL_DESTINATIONS,
          description: "{ key, label, icon, badge, max?, href?, group?, sections? } in rail order. href makes the row a real link (with onActiveChange passed, a plain click is the app's to route); consecutive destinations with one group are listed under that heading, which is a short line while collapsed. max defaults to 9 (9+); the Inbox opts up to 999 because a mail backlog is measured in hundreds. Meetings and My tasks never badge: a schedule is not a backlog. sections, for the drill-in variant, are { key, label, icon, badge?, max? }, supplied by the app: the Inbox's mail folders, a channel sidebar's sections, Meetings' Day and Week, My tasks' Due today and Done.",
        },
        search: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Draws the Search row (its field while expanded).",
        },
        utilities: {
          type: "array",
          default: [],
          sample: NAV_RAIL_UTILITIES,
          description: "NavItem: { key, label, icon, badge?, max?, badgeLabel? }. The rows above the profile: notifications, a bug report. Collapsed, a badge is a corner count (9+ by default) read as `badgeLabel`; expanded the row reads \"{label} · {count}\" with no pill.",
        },
        userName: {
          type: "string",
          default: "",
          sample: "Priya Raman",
          description: "The person's name, in the profile button at the foot. Empty draws no profile button.",
        },
        email: {
          type: "string",
          default: "",
          sample: "priya.raman@example.com",
          description: "Under the name while expanded, when there is no `userDetail`.",
        },
        userDetail: {
          type: "string",
          default: "",
          description: "The line under the name while expanded, such as a role (Product designer). Empty shows `email`.",
        },
        profileMenu: {
          type: "array",
          default: [],
          description: "MenuItem[]: the profile button's menu (Account, Settings, a separator, Sign out with tone danger). The rail opens it itself, above the button. Empty, the button calls `onProfile` and the app opens its own.",
        },
        avatarSrc: {
          type: "string",
          default: "",
        },
        identity: {
          type: "enum",
          options: ["indigo", "red", "ochre", "green", "ink", "agent"],
          default: "ink",
          description: "The colour of the profile's initials when there is no `avatarSrc`.",
        },
        presence: {
          type: "enum",
          options: ["none", "active", "away", "dnd", "offline"],
          default: "active",
        },
        searchKeys: {
          type: "string",
          default: "Mod+K",
          description: "The palette shortcut shown on the expanded search field and in its tooltip. Empty draws no keycap.",
        },
        notice: {
          type: "node",
          default: "",
          description: "A card above the bottom rows, such as the over-the-air update card (UpdateNotice). Draws nothing when empty.",
        },
        onExpandedChange: {
          type: "event",
          args: "expanded: boolean",
          changes: "expanded",
          description: "The rail's own chevron was pressed, with `expanded` as it leaves it. The chevron is drawn only while this is passed: under the logo collapsed, beside the wordmark expanded.",
        },
        onActiveChange: {
          type: "event",
          args: "active: string",
          changes: "active",
        },
        onLevelChange: {
          type: "event",
          args: "level: 'menu' | 'sections'",
          changes: "level",
          description: "drill-in: a destination with sections was pressed (sections), or the top icon, the Main menu chip or Esc took the rail back (menu).",
        },
        onSectionChange: {
          type: "event",
          args: "section: string",
          changes: "section",
          description: "drill-in: a section was pressed, or a destination opened on one: the section last open there, or its first.",
        },
        onSearch: {
          type: "event",
        },
        onAction: {
          type: "event",
          args: "item: NavItem",
          description: "A utility row was pressed: its item, whole.",
        },
        onProfile: {
          type: "event",
          description: "The profile button was pressed, when there is no `profileMenu`.",
        },
        onProfileMenuSelect: {
          type: "event",
          args: "item: MenuItem",
          description: "A row of `profileMenu` was chosen: its item, whole.",
        },
        onWorkspace: {
          type: "event",
        },
        workspaceMenuOpen: {
          type: "boolean",
          default: false,
          platforms: ["web", "desktop"],
          description: "The menu the workspace chip opens is open: the chip's aria-expanded. The app opens it from `onWorkspace`.",
        },
        profileMenuOpen: {
          type: "boolean",
          default: false,
          platforms: ["web", "desktop"],
          description: "The menu the profile button opens is open: the button's aria-expanded. The app opens it from `onProfile` (with no `profileMenu`).",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over its own.",
        },
        classNames: {
          type: "object",
          description: "Classes per part, by data-slot, merged over each part's own.",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <nav aria-label=\"Main\"> with a nested <nav aria-label=\"Mode\">: each group a SidebarGroup holding a SidebarMenu, each row a SidebarMenuButton (an <a> when the destination has an href; aria-current=\"page\" on the current one), a collapsed row's name a Tooltip, with Badge, Kbd and Avatar, the profile's menu a DropdownMenu and the expand chevron a Button; classes from its spec (data-slot per part), hover and focus from CSS. active, level and section are useControllable with onActiveChange, onLevelChange and onSectionChange; expanded is the app's (AppShell, the web top bar's sidebar button). ↑ and ↓ move between the rows.",
      import: "import { NavRail } from \"@antfabric/ui-react/shell\"",
      notes: [
        "The same rail as desktop, under the web top bar rather than beside traffic lights. Every row is a real link — /assistant, /projects, /channels — so ⌘-click and middle-click open a destination in a new tab.",
        "The active row comes from the route, not from state: Back in the browser moves the current row.",
        "Desktop's jump chords mostly collide in a browser (⌘⇧T reopens a closed tab, ⌘⇧C is the inspector, ⌘⇧P a private window in Firefox, ⌘⇧M Chrome's profile menu). The web uses two-key sequences instead: G then A, P, C, M, T, R, I.",
        "Report a bug on the web opens the same report flow without the native screenshot; it asks to capture the tab with getDisplayMedia and works without it.",
        "The rail's width is opened and closed from the web top bar, by the sidebar button before Back, as shadcn's sidebar puts its trigger outside the sidebar. The rail holds only navigation.",
        "The web screens draw the drill-in variant (variant 2) inside Channels. With routes, the destination, the level and the section are all in the URL (/channels/dms), so Back in the browser also steps back out of a destination.",
      ],
      keyboard: [
        {
          keys: "Mod+K",
          action: "Opens the command palette",
        },
        {
          keys: "Esc",
          action: "Drill-in: from a destination's sections back to the destinations, focus on the destination",
        },
        {
          keys: "G then A / P / C / M / T / R / I",
          action: "Assistant, Projects, Channels, Meetings, My tasks, Recordings, Inbox (not while typing)",
        },
        {
          keys: "↑ / ↓",
          action: "Moves between rows inside the rail",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same @antfabric/ui-react component as the web: SidebarMenuButton rows with Badge, Kbd, Avatar and Tooltip, states from CSS; the width animates by a CSS transition and the labels, always mounted, fade with it. Drill-in: the sections slide in with enter(\"slide-left\") and the destinations back with enter(\"slide-right\"), the tile pops in with enter(\"pop\"). The coral pill is drawn on the current row; the sliding indicator (useSlidingIndicator) and the destination icon's flight to the top are not in the kit yet",
      import: "import { NavRail } from \"@antfabric/ui-react/shell\"",
      notes: [
        "Every row is 36px and the full width, its icon at one x whether the rail is open or not (centred in the 68px rail), so the width animates and the words fade without anything moving.",
        "The current row is a raised card (bg-card, shadow-hairline, strong ink, medium weight) with a 3px bar of the brand down its start edge: a theme recolours both by their roles.",
        "Badge caps come from the destination: 9+ for Channels and Recordings; the Inbox prints up to 999 and then '1k+', because the collapsed rail fits three glyphs and a fourth hangs over the seam.",
        "UpdateNotice mounts here and renders nothing unless a release is waiting (it was once mounted nowhere, and an offered update drew nothing).",
        "Pressing a destination sets `active` and it becomes the current row. The rail keeps it itself until the app passes it back (useControllable), and reports it through onActiveChange, so the catalogue preview is interactive.",
        "The rail has no collapse control of its own: the sidebar button sits in the title bar, after the traffic lights (or ☰) and before Back, as shadcn's sidebar puts its trigger outside the sidebar. Its onSidebarToggle gives the app the width to pass as `expanded`, and the rail's width animates between 68px and 260px while the labels fade.",
        "Drill-in (variant 2), which the desktop screens draw: pressing a destination that has sections moves its icon onto the brand tile where the logo was and lists its sections under it (`level` 'sections'); expanded, the wordmark becomes the destination's name and the workspace pill a Main menu chip. The tile (an arrow on hover or focus), the chip and Esc go back to the destinations (`level` 'menu'). Each destination reopens on the section last open there. A destination without sections opens directly, as in variant 1.",
        "The drill-in variant puts a destination's sections in the rail itself; a flat rail leaves them in the pane beside it.",
        "The workspace pill opens the workspace switcher. Collapsed, the pill is hidden, so the profile menu carries 'Switch workspace'.",
        "Window chrome: under the macOS traffic lights the rail starts below the 44px title bar (title-bar).",
      ],
      keyboard: [
        {
          keys: "Mod+K",
          action: "Opens the command palette",
        },
        {
          keys: "Esc",
          action: "Drill-in: from a destination's sections back to the destinations, focus on the destination",
        },
        {
          keys: "Mod+J",
          action: "Assistant, and back",
        },
        {
          keys: "Mod+Shift+C",
          action: "Channels",
        },
        {
          keys: "Mod+Shift+P",
          action: "Projects",
        },
        {
          keys: "Mod+Shift+M",
          action: "Meetings",
        },
        {
          keys: "Mod+Shift+T",
          action: "My tasks",
        },
        {
          keys: "Mod+Shift+B",
          action: "Report a problem",
        },
      ],
    },
    mobile: {
      status: "not-applicable",
      alternative: "tab-bar. The phone navigates with the floating bottom bar (Messages, Recording, Inbox, Meetings) and the Fabric disc; notifications are the bell and the profile is the photo in the mobile header.",
    },
  },
  a11y: {
    role: "navigation",
    notes: [
      "The current row has aria-current=\"page\", so the place is announced once. To the eye it is marked by the bar at its start (the primary, which holds 3:1 on the chrome; WCAG 1.4.11), not by the white-on-grey fill alone, and by its strong ink and weight. A group's heading names its role=\"group\"; the visible heading is aria-hidden so it is not read twice.",
      "Labels are built from the UNCAPPED number — 'Inbox, 390 unread' — even when the eye sees 9+ or 1k+.",
      "Collapsed, every row keeps its accessible name and gets a tooltip; nothing is icon-only to a screen reader.",
      "Drill-in: the list is a <nav> named for where it is ('Mode', or 'Channels sections'). The top tile is a button named 'Channels. Back to the main menu', so the destination is announced where the logo was.",
      "Drill-in: opening a destination or going back replaces the pressed row, so focus moves to the row that is now current instead of falling to the page. Escape in a destination's sections goes back.",
      "The workspace chip and the profile button are menu buttons (aria-haspopup=\"menu\"). With `profileMenu` the rail opens the profile's menu itself (a DropdownMenu, which sets aria-expanded); without it, aria-expanded follows `workspaceMenuOpen` and `profileMenuOpen`, which the app sets while its menu is open.",
      "The profile button says the face's presence in words: 'Priya Raman, active, profile and sign out' (`profileWithPresence`); with `presence: \"none\"` it is 'Priya Raman, profile and sign out'.",
      "The destination list scrolls when it does not fit, so the utilities and the profile stay in view. Every row, the utilities and the profile draw a focus ring.",
    ],
  },
  examples: [
    {
      name: "Variant 1 · flat, collapsed",
      description: "The destinations in one list. The sidebar button that widens it is in the title bar or the web top bar.",
      platforms: ["web", "desktop"],
    },
    {
      name: "Variant 1 · flat, expanded",
      props: {
        expanded: true,
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Grouped, with links and a profile menu",
      description: "Destinations under group headings, each a real link, and the person's role under their name. The profile button opens Account, Settings and Sign out above it. Collapse it and the headings become short lines.",
      props: {
        expanded: true,
        active: "channels",
        userName: "Priya Raman",
        userDetail: "Product designer",
        utilities: [],
        destinations: [
          { key: "home", label: "Home", icon: "house", href: "#/home", group: "Workspace" },
          { key: "assistant", label: "Assistant", icon: "sparkles", href: "#/assistant", group: "Workspace" },
          { key: "channels", label: "Channels", icon: "hash", href: "#/channels", group: "Connect", badge: 4 },
          { key: "meetings", label: "Meetings", icon: "calendar", href: "#/meetings", group: "Connect" },
        ],
        profileMenu: [
          { key: "account", label: "Account", icon: "circle-user-round" },
          { key: "settings", label: "Settings", icon: "settings" },
          { type: "separator" },
          { key: "sign-out", label: "Sign out", icon: "log-out", tone: "danger" },
        ],
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Grouped, collapsed",
      props: {
        active: "channels",
        utilities: [],
        destinations: [
          { key: "home", label: "Home", icon: "house", href: "#/home", group: "Workspace" },
          { key: "assistant", label: "Assistant", icon: "sparkles", href: "#/assistant", group: "Workspace" },
          { key: "channels", label: "Channels", icon: "hash", href: "#/channels", group: "Connect", badge: 4 },
          { key: "meetings", label: "Meetings", icon: "calendar", href: "#/meetings", group: "Connect" },
        ],
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Variant 2 · drill-in, inside Channels",
      description: "Channels' icon has taken the logo's place and its sections are listed under it. The tile goes back to the destinations.",
      props: {
        variant: "drill-in",
        level: "sections",
        section: "channels",
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Variant 2 · drill-in, inside Channels, expanded",
      props: {
        variant: "drill-in",
        level: "sections",
        section: "channels",
        expanded: true,
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Variant 2 · drill-in, the destinations",
      description: "The menu level: the same rows as variant 1, but pressing one opens its sections. Expanded, a chevron on hover says so.",
      props: {
        variant: "drill-in",
        level: "menu",
        expanded: true,
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Variant 2 · drill-in, inside the Inbox",
      props: {
        variant: "drill-in",
        level: "sections",
        active: "inbox",
        section: "inbox",
        expanded: true,
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Assistant active",
      props: {
        active: "assistant",
        expanded: true,
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Inbox active, collapsed",
      props: {
        active: "inbox",
      },
      platforms: ["web", "desktop"],
    },
    {
      name: "Update waiting",
      props: {
        expanded: true,
        notice: "UpdateNotice — Update available · Restart to update",
      },
      platforms: ["desktop"],
    },
    {
      name: "Nothing new",
      props: {
        utilities: [
          { key: "notifications", label: "Notifications", icon: "bell", badgeLabel: "unread notifications" },
          { key: "report", label: "Report a bug", icon: "bug" },
        ],
        destinations: [
          {
            key: "assistant",
            label: "Assistant",
            icon: "sparkles",
            badge: 0,
          },
          {
            key: "projects",
            label: "Projects",
            icon: "folder-kanban",
            badge: 0,
          },
          {
            key: "channels",
            label: "Channels",
            icon: "hash",
            badge: 0,
          },
          {
            key: "meetings",
            label: "Meetings",
            icon: "calendar",
            badge: 0,
          },
          {
            key: "tasks",
            label: "My tasks",
            icon: "check",
            badge: 0,
          },
          {
            key: "recordings",
            label: "Recordings",
            icon: "mic",
            badge: 0,
          },
          {
            key: "inbox",
            label: "Inbox",
            icon: "mail",
            badge: 0,
            max: 999,
          },
        ],
      },
      platforms: ["web", "desktop"],
    },
  ],
  matrix: [
    {
      prop: "variant",
    },
    {
      prop: "expanded",
    },
    {
      prop: "active",
      values: ["assistant", "channels", "inbox", "none"],
    },
  ],
  states: ["focus"],
  edgeCases: [
    {
      title: "A wordmark with no logo",
      platforms: ["web", "desktop"],
      handling: "A product that passes a `title` and no `logo` gets its wordmark while the rail is expanded. Collapsed there is no tile to draw it in, so the lockup is left out rather than drawn as an empty button that Tab would stop on.",
      example: {
        name: "Collapsed, title only",
        props: {
          logo: "",
          expanded: false,
        },
      },
    },
    {
      title: "Big counts in a 68px column",
      platforms: ["web", "desktop"],
      handling: "Channels and Recordings print 9+. The Inbox prints its real number up to 999 and then 1k+ — never 999+, which is four glyphs and hangs nine pixels past the rail's hairline. The accessible name keeps the exact count.",
      example: {
        name: "Backlog",
        props: {
          utilities: [
            { key: "notifications", label: "Notifications", icon: "bell", badge: 42, badgeLabel: "unread notifications" },
            { key: "report", label: "Report a bug", icon: "bug" },
          ],
          destinations: [
            {
              key: "assistant",
              label: "Assistant",
              icon: "sparkles",
              badge: 0,
            },
            {
              key: "projects",
              label: "Projects",
              icon: "folder-kanban",
              badge: 0,
            },
            {
              key: "channels",
              label: "Channels",
              icon: "hash",
              badge: 57,
            },
            {
              key: "meetings",
              label: "Meetings",
              icon: "calendar",
              badge: 0,
            },
            {
              key: "tasks",
              label: "My tasks",
              icon: "check",
              badge: 0,
            },
            {
              key: "recordings",
              label: "Recordings",
              icon: "mic",
              badge: 14,
            },
            {
              key: "inbox",
              label: "Inbox",
              icon: "mail",
              badge: 812,
              max: 999,
            },
          ],
        },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "No row is current",
      platforms: ["web", "desktop"],
      handling: "The profile screen draws over the workspace and lights no row; no row is drawn current until a destination is chosen.",
      example: {
        name: "Profile open",
        props: {
          active: "none",
          expanded: true,
        },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Long workspace, name or email",
      platforms: ["web", "desktop"],
      handling: "The workspace pill hugs its text and ellipsises at the rail's width; the profile's name and email truncate on one line each. Full values are in the tooltips.",
      example: {
        name: "Long identity",
        props: {
          expanded: true,
          workspace: "Northwind Health Partners — Clinical Ops",
          userName: "Oluwaseun Adeyemi-Fitzgerald",
          email: "oluwaseun.adeyemi-fitzgerald@northwind-health.com",
        },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Reduced motion",
      platforms: ["web", "desktop"],
      handling: "The current row changes at once, and the rail's width change is instant. Drill-in: the sections and the destinations swap in place, without sliding, and the tile appears without popping. Hover washes keep their 120ms fade, which is not motion.",
    },
    {
      title: "Drill-in: a destination with no sections",
      platforms: ["web", "desktop"],
      handling: "It opens directly, as in variant 1: it becomes current and the rail stays on the destinations, with no chevron on hover. Only a destination with sections gets a second level.",
      example: {
        name: "Nothing to drill into",
        props: {
          // Not a destination here, so the lockup's name is the text itself (the old rail always said "Assistant").
          home: "Assistant",
          variant: "drill-in",
          level: "sections",
          active: "inbox",
          expanded: true,
          destinations: [
            {
              key: "channels",
              label: "Channels",
              icon: "hash",
              badge: 4,
            },
            {
              key: "inbox",
              label: "Inbox",
              icon: "mail",
              badge: 390,
              max: 999,
            },
          ],
        },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Drill-in: a section the destination does not have",
      platforms: ["web", "desktop"],
      handling: "When `section` names none of the active destination's sections (an old link, a folder that was removed), the first section is current rather than none, so the rail always says where you are.",
      example: {
        name: "Unknown section",
        props: {
          variant: "drill-in",
          level: "sections",
          active: "meetings",
          section: "archived",
          expanded: true,
        },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Read on another device",
      platforms: ["web", "desktop"],
      handling: "Counts are server-owned: reading #design-crit on the phone lowers the Channels badge here, the Dock or taskbar badge and the tab title in one read-state event.",
    },
    {
      title: "Offline",
      platforms: ["web", "desktop"],
      handling: "An app that draws the rail from a cache shows the last known counts; the web keeps what it has in memory. The profile's presence dot is hidden — this device cannot know anyone's presence — and Report a bug queues the report until reconnect.",
    },
    {
      title: "Short window",
      platforms: ["web", "desktop"],
      handling: "At 720px tall the rail still fits: the spacer shrinks to its 12px minimum first. Below that (web at high zoom) the destinations scroll inside the rail while identity, notifications and the profile stay pinned.",
    },
    {
      title: "Touch laptop",
      platforms: ["web", "desktop"],
      handling: "pointer: coarse keeps the 40px rows (already above the 24px minimum) and opens tooltips on long-press instead of hover; the collapsed rail never relies on hover to reveal a label.",
    },
    {
      title: "Dark mode",
      platforms: ["web", "desktop"],
      handling: "Every colour is a role, so dark is the theme's: the rail is the chrome fill, the current row the dark card with its hairline shadow, a row at rest the subtle ink.",
    },
  ],
  related: [
    "workspace-switcher",
    "title-bar",
    "web-top-bar",
    "tab-bar",
    "update-notice",
    "command",
    "profile-menu",
  ],
  flows: [
    {
      id: "go-to-a-destination",
      title: "Go to the Inbox from the rail",
      description: "The rail never decides where you are. The store on the desktop, or the route on the web, says which row is current; pressing a row asks to go there, and the current row follows.",
      platforms: ["web", "desktop"],
      steps: [
        {
          kind: "data",
          title: "One key from the workspace store lights a row",
          detail: "activeNav reads screen, wsMode and projPane and returns exactly one key, so two rows can never be lit at once. The counts come from acrossProjectsCounts: unread channels, untranscribed recordings and unread mail.",
          code: "const active = activeNav(s)  // 'channels'",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The route lights the row",
          detail: "Each row is a TanStack Router <Link>, and the route gives `active`, so the browser's own Back moves the current row too. The counts are one TanStack Query read, shared with the tab title.",
          code: "<Link to=\"/inbox\" activeProps={{ 'aria-current': 'page' }}>",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "Inbox is pressed",
          detail: "A click, or Enter on the focused row. Collapsed, the row's tooltip names it. On the web, G then I does the same from anywhere outside a text field.",
        },
        {
          kind: "event",
          title: "onActiveChange('inbox') fires",
          detail: "The rail hands back the destination's key and nothing else. What the Inbox is, and how to get there, belongs to the app.",
          code: "onActiveChange?.(item.key)  // 'inbox'",
        },
        {
          kind: "state",
          title: "The store opens the Inbox pane",
          detail: "openInbox writes the new location and closes whatever was drawn over the old one (the notifications popover, the profile menu, the profile screen), so the pane you asked for is the one you see.",
          code: "set({ screen: 'channels', wsMode: 'projects', projPane: 'inbox', panel: 'none', notifOpen: false, profileOpen: false, profileScreen: false })",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "The router goes to /inbox",
          detail: "A push onto the browser's history, so Back returns to #platform-eng. ⌘-click or middle-click opens the Inbox in a new tab instead, because the row is a real link. The route's loader warms the mail list through TanStack Query.",
          code: "navigate({ to: '/inbox' })  // loader: queryClient.ensureQueryData(inboxQuery)",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The current card moves to Inbox",
          detail: "The raised card leaves Channels and draws on Inbox, its fill and ink easing with the row's transition. With Reduce Motion it changes at once.",
        },
        {
          kind: "result",
          title: "The Inbox is open and its row is current",
          detail: "aria-current moves to Inbox and the pane lists the 390 unread. The count is still drawn on the row you're on.",
          code: "const showBadge = badge > 0 && !isOn",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          platforms: ["desktop"],
          props: {},
        },
        {
          step: 1,
          hold: 1300,
          platforms: ["web"],
          props: {},
        },
        {
          step: 2,
          press: "Inbox, 390 unread",
          hold: 900,
          props: {},
        },
        {
          step: 6,
          hold: 1700,
          props: {
            active: "inbox",
          },
        },
      ],
    },
    {
      id: "expand-and-pick",
      title: "Open the rail, pick a place, and it tucks itself away",
      description: "The expanded rail is for finding a destination. Once one is chosen the rail collapses again, so the pane that just opened gets the width back.",
      platforms: ["web", "desktop"],
      steps: [
        {
          kind: "data",
          title: "Whether it's open is one store field",
          detail: "The app can remember the open state per device.",
          code: "const open = s.navOpen",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "Remembered in this browser",
          detail: "Read from a cookie in the root route's loader, before the first paint, so the rail never draws collapsed and then jumps open.",
          code: "const { railExpanded } = Route.useLoaderData()",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "The sidebar button is pressed",
          detail: "The panel icon in the title bar (after the traffic lights, or ☰) or the web top bar, before Back: outside the rail, as shadcn's sidebar puts its trigger. Its name says which way it goes: Expand the sidebar, Collapse the sidebar.",
        },
        {
          kind: "event",
          title: "The bar's onSidebarToggle(true) fires",
          detail: "The title bar or the web top bar passes the width the rail is about to have, so the caller can save it without reading it back, and hands it to the rail as `expanded`.",
          code: "<TitleBar sidebarExpanded={open} onSidebarToggle={setOpen} /> … <NavRail expanded={open} />",
        },
        {
          kind: "state",
          title: "The store flips navOpen and shuts the profile menu",
          detail: "A profile menu anchored to the narrow rail would hang in the wrong place once it widens, so it closes.",
          code: "toggleNav: () => set((s) => ({ navOpen: !s.navOpen, profileOpen: false }))",
          platforms: ["desktop"],
        },
        {
          kind: "motion",
          title: "The rail widens to 260px and the labels fade in",
          detail: "The width eases over 200ms (--duration-base). The pill is re-measured without easing, so it widens with the rows instead of chasing them. The workspace pill and the search field fade in under the lockup.",
          enter: "fade",
        },
        {
          kind: "trigger",
          title: "Meetings is chosen",
          detail: "Any destination row. Search, Notifications, Report a bug and the profile menu are not destinations and leave the rail open.",
        },
        {
          kind: "state",
          title: "The destination opens and the rail puts itself away",
          detail: "Once a place is chosen, the labels are only taking width from the pane that just opened.",
          code: "const go = (navigate) => () => { navigate(); if (s.navOpen) a.toggleNav() }",
        },
        {
          kind: "motion",
          title: "The rail narrows and the pill lands on Meetings",
          detail: "The width eases back to 68px and the current row moves from Channels to Meetings. The labels fade rather than squeezing; the icons stay where they are.",
        },
        {
          kind: "result",
          title: "Meetings this week, at full width",
          detail: "The rail is a column of icons again, with Meetings current. Hovering a row shows its name.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          platforms: ["desktop"],
          props: {},
        },
        {
          step: 1,
          hold: 1300,
          platforms: ["web"],
          props: {},
        },
        {
          step: 2,
          press: "Expand the sidebar",
          hold: 900,
          props: {},
        },
        {
          step: 5,
          hold: 1600,
          props: {
            expanded: true,
          },
        },
        {
          step: 6,
          press: "Meetings",
          hold: 900,
          props: {
            expanded: true,
          },
        },
        {
          step: 8,
          hold: 1800,
          props: {
            active: "meetings",
          },
        },
      ],
    },
    {
      id: "drill-into-a-destination",
      title: "Variant 2: open the Inbox's folders in the rail, and come back",
      description: "The drill-in rail is one level deep at a time. A destination with sections takes the logo's place and lists them; the tile, the Main menu chip or Esc go back.",
      platforms: ["web", "desktop"],
      steps: [
        {
          kind: "data",
          title: "Where you are, and how deep",
          detail: "Three values from the app: the destination (active), whether the rail shows the destinations or its sections (level), and the section open inside it. On the web all three are the route, /inbox/drafts.",
          code: "<NavRail variant=\"drill-in\" active={dest} level={level} section={section} />",
        },
        {
          kind: "trigger",
          title: "Inbox is pressed",
          detail: "A click, or Enter on the focused row. Expanded, a chevron on hover says the row opens its sections.",
        },
        {
          kind: "event",
          title: "onActiveChange, onLevelChange and onSectionChange fire",
          detail: "The rail reports the destination, that it now shows its sections, and the section that opens: the one last open in the Inbox, or its first.",
          code: "onActiveChange?.('inbox'); onLevelChange?.('sections'); onSectionChange?.('inbox')",
        },
        {
          kind: "state",
          title: "The app opens the Inbox on that folder",
          detail: "The same store write (or route push) as variant 1, plus the folder. Nothing is drawn over the rail.",
          code: "open({ dest: 'inbox', level: 'sections', section: 'inbox' })",
        },
        {
          kind: "motion",
          title: "The Inbox's icon takes the logo's place and its folders slide in",
          detail: "The brand tile pops in where the logo was and the folders slide in from the right. Expanded, the wordmark becomes Inbox and the workspace pill the Main menu chip. With Reduce Motion they swap in place.",
          enter: "slide-left",
        },
        {
          kind: "trigger",
          title: "Drafts is pressed",
          detail: "Any section row.",
        },
        {
          kind: "event",
          title: "onSectionChange('drafts') fires",
          detail: "The rail remembers it for the Inbox, so opening the Inbox again comes back to Drafts.",
          code: "onSectionChange?.('drafts')",
        },
        {
          kind: "result",
          title: "Drafts is open, the rail still inside the Inbox",
          detail: "The pill is on Drafts and the tile still says where you are.",
        },
        {
          kind: "trigger",
          title: "The Inbox tile is pressed, or Main menu, or Esc",
          detail: "The tile turns into a back arrow on hover or focus; its name is 'Inbox. Back to the main menu'.",
        },
        {
          kind: "event",
          title: "onLevelChange('menu') fires",
          detail: "Only the level changes: the Inbox stays the current destination.",
          code: "onLevelChange?.('menu')",
        },
        {
          kind: "motion",
          title: "The destinations slide back in from the left",
          detail: "The logo pops back and the destinations slide in from the left, the way you came. Focus moves to the Inbox row.",
          enter: "slide-right",
        },
        {
          kind: "result",
          title: "The destinations, with the Inbox current",
          detail: "The pill is on the Inbox. Pressing it again opens the folders on Drafts.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          props: {
            variant: "drill-in",
            level: "menu",
            expanded: true,
          },
        },
        {
          step: 1,
          press: "Inbox, 390 unread",
          hold: 900,
          props: {
            variant: "drill-in",
            level: "menu",
            expanded: true,
          },
        },
        {
          step: 4,
          hold: 1600,
          props: {
            variant: "drill-in",
            expanded: true,
            active: "inbox",
            level: "sections",
            section: "inbox",
          },
        },
        {
          step: 5,
          press: "Drafts",
          hold: 900,
          props: {
            variant: "drill-in",
            expanded: true,
            active: "inbox",
            level: "sections",
            section: "inbox",
          },
        },
        {
          step: 7,
          hold: 1400,
          props: {
            variant: "drill-in",
            expanded: true,
            active: "inbox",
            level: "sections",
            section: "drafts",
          },
        },
        {
          step: 8,
          press: "Back to the main menu",
          hold: 900,
          props: {
            variant: "drill-in",
            expanded: true,
            active: "inbox",
            level: "sections",
            section: "drafts",
          },
        },
        {
          step: 10,
          hold: 1800,
          props: {
            variant: "drill-in",
            expanded: true,
            active: "inbox",
            level: "menu",
            section: "drafts",
          },
        },
      ],
    },
  ],
};

export default docs;
