import type { Scene } from "../types";

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });
/** A v1 component (a stack, a surface) takes its children as the `children` prop; only a part composes the scene's own. */
const box = (use: string, props: Record<string, unknown>, children: Scene[]): Scene => part(use, { ...props, children });
const words = (text: string, weight?: number): Scene => ({ el: "text", text, ...(weight ? { style: { fontWeight: weight } } : {}) });

/** One message of the inbox: who wrote it and what it says. */
export interface InboxMessage {
  from: string;
  subject: string;
  preview: string;
}

/** The inbox's messages (Resizable's sample: the draggable divider between the list and the reading pane). */
export const INBOX: InboxMessage[] = [
  { from: "Priya Raman", subject: "Migration plan, v3", preview: "The cutover is Thursday night. I put the rollback steps at the end of the doc." },
  { from: "Tomás Rivera", subject: "Checkout copy approved", preview: "Legal signed off. Shipping the new copy with the Friday release." },
  { from: "Fabric", subject: "148 unread in #design-crit", preview: "Three decisions are waiting on you; the rest is chatter." },
  { from: "Lena Okafor", subject: "Offsite agenda", preview: "Draft attached. Tell me what to cut from Tuesday." },
];

/** The inbox's list, as a panel's content: a row per message, the first one picked. */
const inboxList = (messages: InboxMessage[]): Scene =>
  box(
    "stack",
    { gap: "1", style: { padding: 8, minHeight: 264 } },
    messages.map((m, i) => box("surface", { tone: i === 0 ? "muted" : "background", radius: "control", style: { padding: 10, gap: 2 } }, [words(m.from, 600), words(m.subject)])),
  );

/** The message, as a panel's content: its subject, who wrote it, and its words. */
const readingPane = (m: InboxMessage): Scene => box("stack", { gap: "2", style: { padding: 16, minHeight: 264 } }, [words(m.subject, 600), words(`From ${m.from}`), words(m.preview)]);

/**
 * A Resizable's `children` for the inbox: the list against the reading pane, parted by a handle with a grip or a bare line. `sizes` are the
 * panels' percentages at first; the list may not shrink below a quarter.
 */
export function inboxScene({ sizes = [36, 64], withGrip = true }: { sizes?: [number, number]; withGrip?: boolean } = {}): Scene[] {
  return [
    part("resizable.panel", { defaultSize: sizes[0], minSize: 25 }, [inboxList(INBOX)]),
    part("resizable.handle", { withHandle: withGrip }),
    part("resizable.panel", { defaultSize: sizes[1], minSize: 30 }, [readingPane(INBOX[0]!)]),
  ];
}

/** A vertical group's `children`: an editor over its preview. */
export function stackedScene(): Scene[] {
  return [
    part("resizable.panel", { defaultSize: 60, minSize: 30 }, [box("stack", { gap: "1", style: { padding: 12 } }, [words("release-notes.md", 600), words("2.0: parts, Radix and a phone kit from the same spec.")])]),
    part("resizable.handle", { withHandle: true }),
    part("resizable.panel", { defaultSize: 40, minSize: 20 }, [box("stack", { gap: "1", style: { padding: 12 } }, [words("Preview", 600), words("Parts, Radix and a phone kit from the same spec.")])]),
  ];
}

/** Three panels: the channels, the list and the reading pane; the channels may not grow past a third. */
export function threePanelScene(): Scene[] {
  return [
    part("resizable.panel", { defaultSize: 20, minSize: 15, maxSize: 30 }, [box("stack", { gap: "2", style: { padding: 12, minHeight: 264 } }, [words("Channels", 600), words("# platform-eng"), words("# design-crit")])]),
    part("resizable.handle"),
    part("resizable.panel", { defaultSize: 35, minSize: 25 }, [inboxList(INBOX.slice(0, 3))]),
    part("resizable.handle", { withHandle: true }),
    part("resizable.panel", { defaultSize: 45, minSize: 30 }, [readingPane(INBOX[0]!)]),
  ];
}
