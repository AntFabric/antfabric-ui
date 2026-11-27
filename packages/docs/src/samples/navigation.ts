import type { Scene } from "../types";

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });

/* ---------- Tabs, as part scenes ---------- */

/** What 1.2's `items` said about one tab, as the words a 2.0 composition draws: the samples and examples of Tabs are written in it. */
export interface TabWords {
  key: string;
  label: string;
  /** How many are in the tab (a TabsCount after the words); 0 or missing draws none. */
  badge?: number;
  /** The count is a floor: drawn `100+`. */
  badgeMore?: boolean;
  /** The scope, as the native tooltip. */
  title?: string;
  disabled?: boolean;
  /** A pictogram before the words. */
  icon?: string;
}

/** A `TabsList` of `TabsTrigger`s, named `label`: what 1.2 drew from `items` and `label`. The root's `children`. */
export function tabsScene(label: string | undefined, tabs: TabWords[], panels: Record<string, string> = {}): Scene[] {
  return [
    part(
      "tabs.list",
      label ? { "aria-label": label } : {},
      tabs.map((tab) =>
        part("tabs.trigger", {
          value: tab.key,
          ...(tab.disabled ? { disabled: true } : {}),
          ...(tab.title ? { title: tab.title } : {}),
          children: [...(tab.icon ? [{ el: "icon", icon: tab.icon } as Scene] : []), tab.label, ...(tab.badge ? [part("tabs.count", { count: tab.badge, ...(tab.badgeMore ? { more: true } : {}) })] : [])],
        }),
      ),
    ),
    ...Object.entries(panels).map(([key, text]) => part("tabs.content", { value: key }, [{ el: "text", text }])),
  ];
}

/** The channel shelf: what a channel's strip says it holds (Tabs' sample). */
export const CHANNEL_SHELF: TabWords[] = [
  { key: "messages", label: "Messages", title: "Messages in this channel" },
  { key: "pinned", label: "Pinned", badge: 3, title: "Pinned messages in this channel" },
  { key: "files", label: "Files", badge: 12, title: "Files shared in this channel" },
  { key: "canvases", label: "Canvas", badge: 2, title: "Canvases shared in this channel" },
];

/** The product areas AntFabric's settings and navigation sections are named after. */
export const PRODUCT_AREAS: TabWords[] = [
  { key: "chat", label: "Chat", icon: "message-square" },
  { key: "projects", label: "Projects", icon: "folder-kanban" },
  { key: "meetings", label: "Meetings", icon: "video" },
  { key: "inbox", label: "Inbox", icon: "inbox", badge: 4 },
];

/* ---------- Breadcrumb, as part scenes ---------- */

/** One crumb of a trail: a link (with `to`), plain text (a step with no page of its own), or the current page (the last). */
export interface CrumbWords {
  label: string;
  /** Where the crumb goes; left out, it is a step. The last crumb is the current page and is never a link. */
  to?: string;
  /** A pictogram before the label. */
  icon?: string;
}

/**
 * A `BreadcrumbList` of `BreadcrumbItem`s with a `BreadcrumbSeparator` between them: what 1.2 drew from `items`. A crumb with a `to` is a
 * `BreadcrumbLink`; one without is a step (a link with no `href`); the last is the `BreadcrumbPage`. A trail of three or more marks its middle crumbs
 * (and their separators) `fold="hide"` and puts a `BreadcrumbEllipsis` (`fold="show"`) in their place, so the root's `expanded: false` folds it.
 * The root's `children`.
 */
export function breadcrumbScene(trail: CrumbWords[]): Scene[] {
  const last = trail.length - 1;
  const items: Scene[] = [];
  trail.forEach((c, i) => {
    const middle = i > 0 && i < last;
    const fold = middle ? { fold: "hide" } : {};
    // The stand-in for the middle crumbs of a folded trail, before the first of them.
    if (i === 1 && last > 1) items.push(part("breadcrumb.separator", { fold: "show" }), part("breadcrumb.item", { fold: "show" }, [part("breadcrumb.ellipsis")]));
    if (i > 0) items.push(part("breadcrumb.separator", fold));
    const body: unknown[] = [...(c.icon ? [{ el: "icon", icon: c.icon }] : []), c.label];
    items.push(part("breadcrumb.item", fold, [i === last ? part("breadcrumb.page", { children: body }) : part("breadcrumb.link", { ...(c.to ? { href: c.to } : {}), children: body })]));
  });
  return [part("breadcrumb.list", {}, items)];
}

/** The recorder's pill an app composes beside the trail (1.2 drew it as part of the bar): a small Button, named by its words (`Recording 00:00:12`). */
export function recordingPillScene(word: string, detail: string, paused = false): Scene {
  return {
    el: "component",
    use: "button",
    style: { marginLeft: "auto" },
    props: { variant: "secondary", size: "sm", children: [{ el: "icon", icon: paused ? "pause" : "circle" }, `${word} ${detail}`] },
  };
}

/** The trail to a channel: Projects, Release Train, #release-train (Breadcrumb's sample). */
export const CHANNEL_TRAIL: CrumbWords[] = [
  { label: "Projects", to: "/projects" },
  { label: "Release Train", to: "/projects/release-train" },
  { label: "#release-train" },
];

/* ---------- NavigationMenu, as part scenes ---------- */

/** One entry of a navigation menu: a link, or a trigger that opens a panel of links (`links`). */
export interface NavWords {
  key: string;
  label: string;
  /** A link entry goes here. */
  to?: string;
  /** A trigger entry opens a panel of these. */
  links?: { label: string; description?: string; to: string }[];
}

/** A `NavigationMenuList` of items: a link, or a trigger over its panel of links. `active` is the key of the link for the page you are on. The root's `children`; it draws its own viewport. */
export function navigationMenuScene(entries: NavWords[], active?: string): Scene[] {
  return [
    part(
      "navigation-menu.list",
      {},
      entries.map((e) =>
        part("navigation-menu.item", { value: e.key }, e.links
          ? [
              part("navigation-menu.trigger", { children: e.label }),
              part("navigation-menu.content", {}, e.links.map((l) => part("navigation-menu.link", { href: l.to, children: [l.label, ...(l.description ? [l.description] : [])] }))),
            ]
          : [part("navigation-menu.link", { href: e.to ?? "#", ...(e.key === active ? { active: true } : {}), children: e.label })]),
      ),
    ),
  ];
}

/** AntFabric's areas as a menu: Chat opens its channels, Projects opens its views, and Meetings and Inbox are plain links. */
export const PRODUCT_MENU: NavWords[] = [
  {
    key: "chat",
    label: "Chat",
    links: [
      { label: "Channels", description: "#release-train, #platform-eng and the rest", to: "/chat/channels" },
      { label: "Direct messages", description: "One-to-one and small groups", to: "/chat/dms" },
      { label: "Threads", description: "Every thread you are in", to: "/chat/threads" },
    ],
  },
  {
    key: "projects",
    label: "Projects",
    links: [
      { label: "Board", description: "Tickets by status", to: "/projects/board" },
      { label: "Timeline", description: "What ships when", to: "/projects/timeline" },
    ],
  },
  { key: "meetings", label: "Meetings", to: "/meetings" },
  { key: "inbox", label: "Inbox", to: "/inbox" },
];
