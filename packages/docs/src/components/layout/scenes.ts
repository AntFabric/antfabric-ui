import type { Scene } from "../../types";

/**
 * The scenes the layout components' examples are drawn from: AntFabric's own channels and projects, composed from the layout components
 * themselves. Padding and size are `style` here (a number is a point on the phone and a pixel on the web), since a class an example writes is
 * not one the catalogue's stylesheets have compiled.
 */

export const text = (value: string, weight?: number): Scene => ({ el: "text", text: value, ...(weight ? { style: { fontWeight: weight } } : {}) });

export const scene = (use: string, props: Record<string, unknown>): Scene => ({ el: "component", use, props });

/** A small muted box that says what it is: the cell an example lays out. */
export const tile = (label: string): Scene => scene("surface", { tone: "muted", radius: "control", style: { padding: 12 }, children: [text(label)] });

/** The channel header from the desktop app: a hash, the name, the unread count, a filler, and a ghost action. */
export const channelHeader: Scene[] = [
  { el: "icon", icon: "hash" },
  text("platform-eng", 600),
  scene("badge", { count: 3, label: "unread mentions" }),
  scene("spacer", {}),
  scene("button", { variant: "ghost", size: "sm", children: "Invite" }),
];

/** One project card of the overview: its name, how much is open, and who owns it. */
export const projectCard = (name: string, detail: string): Scene =>
  scene("surface", {
    tone: "card",
    radius: "card",
    shadow: "card",
    border: true,
    style: { padding: 16 },
    children: [scene("stack", { gap: "1", children: [text(name, 600), text(detail)] })],
  });

export const projectCards: Scene[] = [
  projectCard("Checkout revamp", "4 open tasks"),
  projectCard("Design crit", "2 open tasks"),
  projectCard("Launch plan", "9 open tasks"),
  projectCard("Platform migration", "1 open task"),
];

/** The channels column: a heading and the channels under it. */
export const channelList: Scene[] = [
  scene("stack", {
    gap: "2",
    children: [text("Channels", 600), text("# platform-eng"), text("# design-crit"), text("# launch-plan")],
  }),
];
