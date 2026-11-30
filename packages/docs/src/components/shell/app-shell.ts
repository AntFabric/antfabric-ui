import type { ComponentDocs, Scene } from "../../types";
import { NAV_RAIL_DESTINATIONS } from "../../samples";

const c = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });
const words = (text: string): Scene => c("text", { children: text });

/** The app's navigation: a NavRail in its groups, which follows the shell's width. */
const rail: Scene = c("nav-rail", {
  logo: "a",
  title: "AntFabric",
  search: true,
  active: "channels",
  userName: "Priya Raman",
  userDetail: "Product designer",
  destinations: [
    { key: "home", label: "Home", icon: "house", href: "#/home", group: "Workspace" },
    { key: "assistant", label: "Assistant", icon: "sparkles", href: "#/assistant", group: "Workspace" },
    { key: "channels", label: "Channels", icon: "hash", href: "#/channels", group: "Connect", badge: 4 },
    { key: "meetings", label: "Meetings", icon: "calendar", href: "#/meetings", group: "Connect" },
  ],
});

/** The module's header: the trigger, the page's name, and its buttons. */
const header: Scene = c("pane-header", {
  children: [
    c("pane-header.leading", {}, [c("app-shell.trigger")]),
    c("pane-header.heading", {}, [c("pane-header.title", { children: "Channels" })]),
    c("pane-header.actions", {}, [c("button", { variant: "secondary", size: "icon", "aria-label": "Notifications", children: [{ el: "icon", icon: "bell" }] })]),
  ],
});

const inset = (...kids: Scene[]): Scene => c("app-shell.inset", {}, kids);
const body: Scene = c("stack", { gap: "2", style: { padding: 20 } }, [words("#platform-eng"), words("Priya: the migration plan is in the doc"), words("Fabric: summarised 148 unread messages from #design-crit")]);

const docs: ComponentDocs = {
  id: "app-shell",
  name: "App shell",
  category: "shell",
  level: "organism",
  status: "beta",
  kind: "primitive",
  description:
    "The app's frame on web and desktop: its navigation (a NavRail) on the canvas, and the module the person is in beside it, in an inset panel with its own edge and corners. AppShell owns whether the navigation is expanded: the NavRail inside follows it, AppShellTrigger in the module's header flips it, and useAppShell() reads it anywhere inside. Every app built on the kit, and every module inside one, uses the same frame; the app's theme decides its colours.",
  props: {},
  parts: {
    root: {
      slot: "app-shell",
      element: "div",
      description: "The canvas: a row as tall as its parent, over the chrome fill, holding the navigation and the inset panel.",
      required: true,
      props: {
        children: { type: "node", sample: [rail, inset(header, body)], description: "The app's navigation (a NavRail), then an AppShellInset holding the module." },
        navExpanded: { type: "boolean", description: "Whether the navigation is expanded. Left out, the shell keeps its own, starting at defaultNavExpanded." },
        defaultNavExpanded: { type: "boolean", default: true, description: "Where an uncontrolled shell starts. The app passes what it remembered, from a cookie so a server render draws the same width." },
        onNavExpandedChange: { type: "event", args: "navExpanded: boolean", changes: "navExpanded", description: "The navigation was opened or closed (the trigger, or anything calling setNavExpanded). The app remembers it per device; the kit never touches storage." },
        className: { type: "string", description: "Classes over the canvas, merged over its own." },
        style: { type: "object", description: "Inline style over the classes. Its height comes from its parent, or a class (h-dvh)." },
      },
    },
    inset: {
      slot: "app-shell-inset",
      element: "div",
      description: "The module's panel: the page fill, a hairline edge and the sheet's corners, inset 10 from the canvas's top, bottom and end. A column that clips, so a module's own sidebar and its scrolling body sit inside its corners.",
      props: {
        children: { type: "node", description: "The module: its header (a PaneHeader), its own sidebar (a SideColumn holding a Sidebar) and its body." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
    trigger: {
      slot: "app-shell-trigger",
      element: "button",
      description: "The ghost icon Button that opens and closes the app's navigation, for the leading end of a module's header: panel-left-close while open, panel-left-open while closed, aria-expanded. Outside an AppShell it draws nothing.",
      props: {
        onClick: { type: "event", description: "The trigger was pressed, before the shell flips. Call event.preventDefault() to keep it as it is." },
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div> canvas and an inset <div> drawn from one spec, a React context for the navigation's width (useControllable), and a ghost icon Button for the trigger.",
      import: 'import { AppShell, AppShellInset, AppShellTrigger, useAppShell } from "@antfabric/ui-react/shell"',
      notes: [
        "Child apps and modules render inside the AppShellInset and bring their own header and sidebar; they never draw the app's navigation. A module's header holds an AppShellTrigger, which reaches the shell through useAppShell().",
        "The kit never reads or writes storage: pass defaultNavExpanded from a cookie (so a server render draws the same width) and save it in onNavExpandedChange.",
      ],
    },
    desktop: {
      status: "ready",
      base: "The same @antfabric/ui-react component as the web. Under a title bar, put the shell below it.",
      import: 'import { AppShell, AppShellInset, AppShellTrigger, useAppShell } from "@antfabric/ui-react/shell"',
    },
    mobile: {
      status: "not-applicable",
      alternative: "tab-bar. The phone has no side navigation: the destinations are the tab bar's, and a module is a full screen under the mobile header.",
    },
  },
  a11y: {
    notes: [
      "The trigger is a button named for what pressing it does ('Collapse sidebar', 'Expand sidebar') with aria-expanded.",
      "The navigation is the NavRail's landmark (nav, 'Main'); give the module's main region its own landmark inside the panel.",
    ],
  },
  examples: [
    { name: "A module in the shell", props: { style: { height: 460 } }, width: 960 },
    { name: "Navigation collapsed", props: { defaultNavExpanded: false, style: { height: 460 } }, width: 960 },
  ],
  related: ["nav-rail", "sidebar", "pane-header", "side-column", "tab-bar"],
};

export default docs;
