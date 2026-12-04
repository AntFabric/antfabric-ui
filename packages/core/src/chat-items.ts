/**
 * The shapes the conversation and agent components draw from data: a person, a reaction, an attachment, an agent's step, a gated tool
 * call's argument, an answer row, a decision routed to a person. Like `items.ts` they live here once and each kit re-exports them as types
 * from its root (`import type { Reaction } from "@antfabric/ui-react"`). Items carry no functions: data stays serialisable, so a server or
 * a plugin can produce it. A kit keeps a component-named type only where a component has one, derived from these; it never copies a shape.
 */

/** Which colour family a face without a photo takes, or the agent's own. MOVED from both kits' display/avatar.tsx; unchanged values. */
export type AvatarIdentity = "ink" | "indigo" | "green" | "ochre" | "red" | "agent";

/** A person's presence dot. MOVED from both kits' display/avatar.tsx; unchanged values. */
export type AvatarPresence = "none" | "active" | "away" | "dnd" | "offline";

/** Someone who wrote, replied or reacted. ThreadSummary's participants; the base of every face a chat component draws. */
export interface Person {
  name: string;
  identity?: AvatarIdentity;
  src?: string;
  /** An AI agent: the agent face, never mistaken for a colleague. The product sets the flag; the kit never decides who is one. */
  agent?: boolean;
  presence?: AvatarPresence;
}

/** One reaction on a message, in first-reacted order. Keyed by emoji: one entry per emoji. */
export interface Reaction {
  /** The glyph, or a custom emoji's `:shortcode:` (with `image`). */
  emoji: string;
  /** A custom emoji's picture (a URL), drawn in the glyph's place; `emoji` is then its `:shortcode:`. */
  image?: string;
  /** Server-owned. A reaction at 0 is removed, never drawn. */
  count: number;
  mine?: boolean;
  /** Who reacted, as one sentence the product writes in its locale: "You, Marcus Chen and Aisha Bello reacted". */
  reactors?: string;
}

/** A file, image, link preview or voice note on a message or staged in a composer. AttachmentCard's data props. */
export interface Attachment {
  /** What a list keys on; falls back to `name ?? url` plus the index. */
  key?: string;
  kind?: "file" | "image" | "link" | "voice";
  name?: string;
  /** The badge's colour family: the component's palette, not product content, so it stays closed. */
  fileType?: "pdf" | "doc" | "sheet" | "deck" | "image" | "video" | "audio" | "archive" | "code" | "other";
  badge?: string;
  /** The badge draws the family's icon (`attachmentGlyph`) instead of the letters. */
  badgeIcon?: boolean;
  typeLabel?: string;
  size?: string;
  status?: "ready" | "uploading" | "paused" | "failed";
  progress?: number;
  /** A failed upload's own reason, as the app words it: shown in place of the card's generic `error` string, and of a staged chip's "Didn't upload" (AttachmentCard `error`). */
  error?: string;
  /**
   * Whether trying a failed upload again can help. Left out, it can: given a retry handler, the card offers Retry. False when it cannot (a file
   * type the server refuses): the card offers no Retry, and the file can only be removed.
   */
  retryable?: boolean;
  src?: string;
  title?: string;
  domain?: string;
  description?: string;
  url?: string;
  duration?: string;
  /** A picture of a file that is not an image (a PDF's first page, a video's poster): a ready file card draws it (AttachmentCard `thumbnail`). */
  thumbnail?: string;
  /** An image card draws a Download button once it is ready (AttachmentCard `downloadable`); the phone opens the picture in its viewer instead. */
  downloadable?: boolean;
}

/**
 * The icon of each file family, by its lucide name: the badge draws it on a file's card when `badgeIcon` is on (the phone always does). The
 * family is the component's palette, not product content, so the map is closed. MOVED from the phone kit's attachment-card.tsx; unchanged values.
 */
export const attachmentGlyph: Readonly<Record<NonNullable<Attachment["fileType"]>, string>> = {
  pdf: "file-text",
  doc: "file-text",
  sheet: "file-spreadsheet",
  deck: "presentation",
  image: "file-image",
  video: "file-video",
  audio: "file-audio",
  archive: "file-archive",
  code: "file-code",
  other: "file",
};

/**
 * One row of the Composer's suggestions: a person for an @mention, a command for a /command. The app passes the rows for what is typed after
 * the trigger (`onSuggestionQueryChange`), already filtered and ordered.
 */
export interface ComposerSuggestion {
  key: string;
  /** The person's name or the command's name, without its trigger: "Aisha Bello", "remind". */
  label: string;
  /** A line after the label: a person's role or handle, what a command does. */
  detail?: string;
  /** A command's arguments, drawn in the mono face after its name: "[who] [what] [when]". */
  args?: string;
  /** A short note at the row's end: "Not in channel". */
  tag?: string;
  /** A lucide name, drawn before the label. */
  icon?: string;
  /** An emoji row's glyph, drawn before the label (decorative: the label names it), in place of `icon`. */
  emoji?: string;
  /** The person a mention row stands for: their face is drawn before the label (a decorative Avatar, with presence when they have one), in place of `icon`. */
  person?: Person;
  /** What replaces the trigger and the typed words when the row is picked. Left out, the trigger, the label and a space ("@Aisha Bello "). */
  insert?: string;
  /** The heading of the run this row belongs to: consecutive rows with the same `group` share one heading, drawn before the first ("Groups", "People", an app's name). Left out on every row, the list draws as today (one heading by trigger with `suggestionHeading`). */
  group?: string;
}

/** A file opened in FileViewer: its name, where it is, its content type and, when known, its size in bytes. */
export interface FileViewerFile {
  /** The file name as uploaded: the viewer's title and its download name. */
  name: string;
  /** Where the file is (http, https, blob, a relative path, or an image, PDF or video `data:` URL); the viewer only renders it in an img, an iframe or a video. */
  url: string;
  /** Its content type (`image/png`, `application/pdf`, `video/mp4`), which picks the preview. */
  type: string;
  /** Its size in bytes; left out, the meta line shows the type alone. */
  size?: number;
  /** The file's family, for the detailed header's icon (`attachmentGlyph`). Left out, the family is read from `type`; unknown, the generic file icon. */
  fileType?: NonNullable<Attachment["fileType"]>;
  /** A video's still, shown before it plays (an image URL: http, https, blob, relative or `data:image/…`). Left out, the browser draws the first frame once it has loaded it (some draw nothing until it plays). */
  poster?: string;
}

/** One step an agent took: a tool call, a plugin action. AgentSteps and ThinkingIndicator draw it. */
export interface AgentStep {
  key: string;
  /** As a person reads it: "Recent messages", never `recent_messages`. */
  label: string;
  /** Where it ran, drawn "via {source}": an MCP server, a plugin, an integration. */
  source?: string;
  state: "running" | "done" | "failed";
}

/** One argument of a tool call an agent wants to make, printed whole as plain text. */
export interface ToolArg {
  name: string;
  value: string;
}

/** One answer row of an agent's question. */
export interface QuestionOption {
  key: string;
  label: string;
  detail?: string;
}

/** A decision routed to a person: an agent's proposal, a plugin's request, an external ticket. ApprovalItem's data props. */
export interface Approval {
  key?: string;
  subject: string;
  context?: string;
  /** The tag's words: "Agent", "Purchase orders", "Jira"; "" draws no tag. */
  source?: string;
  /** An agent proposed it: the tag takes the brand tone. */
  agent?: boolean;
  /** The source's own id, drawn beside the tag: "PO-4821", "PROJ-217". */
  reference?: string;
  amount?: string;
  requestedBy?: string;
  time?: string;
  status?: "pending" | "question" | "approved" | "rejected";
  decidedBy?: string;
  /** Pending: deciding asks the person to confirm it is them. Decided: it was confirmed that way. */
  verify?: boolean;
}
