import type { Scene } from "../types";

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });
const words = (text: string): Scene => ({ el: "text", text });

/** A Collapsible's `children`: a ghost Button as the trigger (`asChild`) and the region it opens. */
export function collapsibleScene(label: string, body: string, bare = false): Scene[] {
  return [
    bare ? part("collapsible.trigger", { children: label }) : part("collapsible.trigger", { asChild: true }, [part("button", { variant: "ghost", size: "sm", children: label })]),
    part("collapsible.content", {}, [words(body)]),
  ];
}

/** One item of an Accordion: its key, its heading and the words it opens onto. */
export interface AccordionWords {
  key: string;
  title: string;
  body: string;
  disabled?: boolean;
}

/** An Accordion's `children`: an item per entry, each a trigger over its content. */
export function accordionScene(items: AccordionWords[]): Scene[] {
  return items.map((item) =>
    part("accordion.item", { value: item.key, ...(item.disabled ? { disabled: true } : {}) }, [part("accordion.trigger", { children: item.title }), part("accordion.content", { children: item.body })]),
  );
}

/** The questions a workspace's help page answers (Accordion's sample). */
export const HELP_QUESTIONS: AccordionWords[] = [
  { key: "invite", title: "How do I invite someone to a channel?", body: "Open the channel, choose Add people, and type a name or an email. They get a notification as soon as you add them." },
  { key: "mute", title: "Can I mute a noisy channel?", body: "Yes. Muting keeps the channel in your sidebar and stops its notifications; mentions of you still come through." },
  { key: "export", title: "How do I export a channel's history?", body: "Workspace admins can export from Settings, Data. The export covers public channels and takes a few minutes." },
];

/** What 1.2's EmptyState took as props, as the words and choices an Empty composes. */
export interface EmptyWords {
  /** One of the drawings, or `none` (and an `icon`) for an error or a refusal. */
  art?: "none" | "messages" | "tasks" | "notifications" | "mail" | "files" | "projects";
  /** The glyph in a disc, when `art` is `none`. */
  icon?: string;
  title: string;
  line?: string;
  actionLabel?: string;
  actionIcon?: string;
  headingLevel?: number;
}

/** The empty state the catalogue draws first (and the matrix draws in every art): the conversations list with nothing in it. */
export const EMPTY_SAMPLE: EmptyWords = {
  art: "messages",
  title: "No conversations yet",
  line: "Public channels in your organisation and the direct messages you start will appear here.",
};

/** An Empty's `children`: the header (media, title, description) and the one action, as the parts the kits export. */
export function emptyScene(w: EmptyWords, mobile = false): Scene[] {
  const art = w.art && w.art !== "none" ? w.art : undefined;
  const media = art ? [part("empty.media", { art })] : w.icon ? [part("empty.media", { variant: "icon" }, [{ el: "icon", icon: w.icon } as Scene])] : [];
  return [
    part("empty.header", {}, [
      ...media,
      part("empty.title", { children: w.title, ...(w.headingLevel ? { headingLevel: w.headingLevel } : {}) }),
      ...(w.line ? [part("empty.description", { children: w.line })] : []),
    ]),
    ...(w.actionLabel
      ? [part("empty.content", {}, [part("button", { variant: "secondary", size: mobile ? "md" : "lg", children: [...(w.actionIcon ? [{ el: "icon", icon: w.actionIcon } as Scene] : []), w.actionLabel] })])]
      : []),
  ];
}

/**
 * What 1.2's EmptyState took as props, as the Empty root's props: `compact` stays, the rest is the composition (`emptyScene`). The words
 * start from `EMPTY_SAMPLE`, as the catalogue's props started from the 1.2 samples.
 */
export function emptyProps(p: Partial<EmptyWords> & { compact?: boolean }, mobile = false) {
  const { compact, ...words } = p;
  return { ...(compact ? { compact } : {}), children: emptyScene({ ...EMPTY_SAMPLE, ...words }, mobile) };
}

/** One attachment of a message: its glyph, its name and its size (the Carousel's sample, the paging base of an attachment preview). */
export interface AttachmentSlide {
  icon: string;
  name: string;
  size: string;
}

/** The files of a channel's thread, as the attachment preview pages through them. */
export const ATTACHMENTS: AttachmentSlide[] = [
  { icon: "file-image", name: "checkout-flow.png", size: "2.4 MB" },
  { icon: "file-text", name: "q4-roadmap.pdf", size: "860 KB" },
  { icon: "file-spreadsheet", name: "launch-budget.xlsx", size: "112 KB" },
  { icon: "file-video", name: "design-crit.mp4", size: "48 MB" },
];

/** A Carousel's `children`: a track of one slide per attachment (a muted card with the glyph, the name and the size), then Previous and Next. A vertical carousel's `track` is the height of its track. */
export function carouselScene(slides: AttachmentSlide[] = ATTACHMENTS, height = 176, track?: number): Scene[] {
  return [
    part(
      "carousel.content",
      track ? { style: { height: track } } : {},
      slides.map((a) =>
        part("carousel.item", {}, [
          part("surface", { tone: "muted", radius: "card", style: { height, alignItems: "center", justifyContent: "center", gap: 8 }, children: [{ el: "icon", icon: a.icon } as Scene, words(a.name), words(a.size)] }),
        ]),
      ),
    ),
    part("carousel.previous"),
    part("carousel.next"),
  ];
}
