import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode, type Ref } from "react";
import { buttonBadgeClass, composerSpec, defineVariants, formatShortcut, richTextHref, useControllable, useStrings, type Attachment, type ComposerSuggestion, type IconActionItem, type IconName, type KitStrings } from "@antfabric/ui-core";
import { RichTextEditorContent, RichTextStatic, useRichTextEditor, type RichTextContext, type RichTextEditor, type RichTextFormat, type RichTextParts, type RichTextRange } from "../../primitives/rich-text-editor";
import { useAutoFocus, usePlatform } from "../../platform";
import { Icon } from "../../lib/icon";
import { isComposing } from "../../lib/keys";
import { announce, useAnnounce } from "../../lib/announce";
import { focusDropped } from "../../lib/focus";
import { useRovingKeys } from "../../lib/roving";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Avatar } from "../display/avatar";
import { Badge } from "../display/badge";
import { Button } from "../actions/button";
import { AttachmentCard } from "./attachment-card";

const composer = defineVariants(composerSpec, { merge: cn });

export type ComposerMode = "default" | "editing" | "thread" | "offline" | "readonly" | "archived";
export type { ComposerSuggestion };
/** What opens the suggestions: `@` for the people to mention, `/` for the commands, `:` and two characters for emoji. */
export type ComposerTrigger = "@" | "/" | ":";
export type ComposerSendKey = "enter" | "mod-enter";
export type ComposerSize = "default" | "hero";
/** One button of the formatting toolbar, in the toolbar's order. `quote` is not in the default toolbar; list it in `formats` to draw it. */
export type ComposerFormat = "bold" | "italic" | "underline" | "strikethrough" | "link" | "ordered-list" | "bulleted-list" | "code" | "code-block" | "quote";
/** An entry of `formats`: a formatting button, or `"separator"`, a hairline between two groups of buttons. */
export type ComposerFormatItem = ComposerFormat | "separator";
/** Whether the key hint shows: once something is typed (`true`), before anything is typed too (`"always"`), or never (`false`). */
export type ComposerKeyHint = boolean | "always";
/** Where the key hint is drawn: the line under the card (`"below"`), or the action row, before the counter and Send (`"actions"`). */
export type ComposerKeyHintPlacement = "below" | "actions";

/** The toolbar's buttons and groups when `formats` is left out: its order since 2.0. */
const DEFAULT_FORMATS: ComposerFormatItem[] = [
  "bold",
  "italic",
  "underline",
  "strikethrough",
  "separator",
  "link",
  "separator",
  "ordered-list",
  "bulleted-list",
  "separator",
  "code",
  "code-block",
];
/**
 * The selection in the field: `[start, end)` as the editor's positions (not offsets into the markdown `value`: pass them back to
 * `ComposerEditor.setSelection`), and the words between, as they read (a mention is `@Name`).
 */
export interface ComposerSelection {
  start: number;
  end: number;
  text: string;
}

/**
 * The field's commands, for an app's own shortcuts, buttons and pickers (`editorRef`). Each acts on the selection, as the toolbar does, and
 * gives the field focus. Set once the field is made on the client (it is null in a server render).
 */
export interface ComposerEditor {
  /** Focuses the field: the caret where it was, or at the `start` or `end` of the draft. */
  focus(position?: "start" | "end"): void;
  toggleBold(): void;
  toggleItalic(): void;
  toggleUnderline(): void;
  toggleStrikethrough(): void;
  toggleCode(): void;
  toggleCodeBlock(): void;
  toggleBulletedList(): void;
  toggleOrderedList(): void;
  toggleQuote(): void;
  /** Toggles a format by its toolbar name (`link` takes an address: `setLink`). */
  toggle(format: Exclude<ComposerFormat, "link">): void;
  /**
   * Links the selection (or the link the caret is in) to `href`; with nothing selected, puts the address in as linked words. Only `http:`,
   * `https:` and `mailto:` (`www.…` becomes `https://www.…`): any other address is refused and this returns false.
   */
  setLink(href: string): boolean;
  /** Takes the link off the selection, or off the whole link the caret is in. */
  unsetLink(): void;
  /** Whether the selection carries the format (a mark), or sits in it (a list, a quote, a code block, a link). */
  isActive(format: ComposerFormat): boolean;
  /** Puts plain words in place of the selection, as typed (an emoji picker's glyph). */
  insertText(text: string): void;
  /** Puts markdown's inline words in place of the selection: `@[Name](id)` becomes a mention pill, `#[name](id)` a channel, `**x**` bold. */
  insertMarkdown(markdown: string): void;
  getSelection(): ComposerSelection;
  /** Selects `[start, end)` (positions from `getSelection` or `onFormat`); `end` left out puts the caret at `start`. */
  setSelection(start: number, end?: number): void;
}

/** The parts a product styles through `classNames`, by the `data-slot` each draws. `className` is the root. */
export type ComposerSlot =
  | "composer-edit-banner"
  | "composer-edit-icon"
  | "composer-edit-label"
  | "composer-edit-hint"
  | "composer-offline"
  | "composer-offline-icon"
  | "composer-offline-text"
  | "composer-locked"
  | "composer-locked-icon"
  | "composer-locked-body"
  | "composer-locked-title"
  | "composer-locked-detail"
  | "composer-card"
  | "composer-toolbar"
  | "composer-toolbar-button"
  | "composer-toolbar-rule"
  | "composer-staged"
  | "composer-field"
  | "composer-input"
  | "composer-editable"
  | "composer-placeholder"
  | "composer-paragraph"
  | "composer-strong"
  | "composer-emphasis"
  | "composer-underline"
  | "composer-strike"
  | "composer-code"
  | "composer-code-block"
  | "composer-quote"
  | "composer-list"
  | "composer-list-item"
  | "composer-link"
  | "composer-mention"
  | "composer-channel"
  | "composer-actions"
  | "composer-action"
  | "composer-tool-group"
  | "composer-spacer"
  | "composer-counter"
  | "composer-send"
  | "composer-footer"
  | "composer-below"
  | "composer-also-send"
  | "composer-also-box"
  | "composer-also-label"
  | "composer-also-tick"
  | "composer-hint"
  | "composer-key-hint"
  | "composer-suggestions"
  | "composer-suggestions-heading"
  | "composer-suggestion"
  | "composer-suggestion-icon"
  | "composer-suggestion-avatar"
  | "composer-suggestion-emoji"
  | "composer-suggestion-label"
  | "composer-suggestion-args"
  | "composer-suggestion-detail"
  | "composer-suggestion-tag";

export interface ComposerProps extends ComponentProps<"div"> {
  /** "Message #<channel>", "Message <person>", "Reply…" in a thread. Empty reads strings `placeholder`. */
  placeholder?: string;
  /** The draft. */
  value?: string;
  /** editing: one of your messages. thread: the reply box. offline: sends refused, draft kept. readonly / archived: a notice, no box. */
  mode?: ComposerMode;
  /** enter: Enter sends, Shift+Enter is a new line. mod-enter: Mod+Enter sends, Enter is a new line. Mod+Enter always sends. */
  sendKey?: ComposerSendKey;
  /** default: the chat box. hero: a home screen's big ask box, with the card corner and a taller field. */
  size?: ComposerSize;
  /** One row: the tools, the field and Send side by side, instead of the field over its tools. */
  inline?: boolean;
  /** An answer is being written: Send becomes Stop (`onStop`), and Enter sends nothing until it ends. */
  streaming?: boolean;
  /** A staged file is still uploading. Send waits for it. */
  attachmentsLoading?: boolean;
  /** Staged files, drawn as compact attachment cards above the text. While one has `status: "failed"`, Send holds, as it waits for an upload, until it is retried or removed. */
  attachments?: Attachment[];
  /** Silent until the draft is near the limit: "1,000 left", then "240 over". */
  lengthHint?: string;
  /** Past the limit: the hint turns red and Send is disabled. */
  tooLong?: boolean;
  /** Thread only: also post this reply to the channel. */
  alsoSend?: boolean;
  /** The conversation the reply would also go to. Empty reads strings `conversation`. */
  alsoSendTo?: string;
  /** The formatting toolbar above the text. The shortcuts work either way. */
  formatting?: boolean;
  /**
   * The toolbar's buttons in order, with `"separator"` for a hairline between groups. Left out, every format in four groups: bold,
   * italic, underline, strikethrough | link | ordered-list, bulleted-list | code, code-block. A separator at either end or beside another is not drawn. The shortcuts call `onFormat` for every format, shown or not.
   */
  formats?: ComposerFormatItem[];
  /** An icon per format over the kit's own (a lucide name or the icon component). */
  formatIcons?: Partial<Record<ComposerFormat, IconName>>;
  /** Attach: the file picker. Disabled offline. */
  attach?: boolean;
  /** Insert emoji. */
  emoji?: boolean;
  /** Mention someone. */
  mention?: boolean;
  /** The slash-command button. Hidden while editing. */
  commands?: boolean;
  /** The product's own tools, drawn as icon buttons after the built-in ones. */
  tools?: IconActionItem[];
  /** "⇧↵ for a new line" under the field once something is typed; `"always"` before anything is typed too. Off, only the upload wait (or a failed file's) and "Also send to" use that line. */
  keyHint?: ComposerKeyHint;
  /** Where the key hint is drawn: the line under the card (`"below"`), or the action row before the counter and Send, as "↵ to send · ⇧↵ for a new line" (`"actions"`). */
  keyHintPlacement?: ComposerKeyHintPlacement;
  /** The composer takes no input: the field, every tool and Send are disabled (a conversation that is closing, a permission still loading). */
  disabled?: boolean;
  /**
   * The most characters the draft may hold, counted in the markdown `value` (what is stored and sent, markers included): a change that would
   * take it past is refused whole (a paste is not cut to fit). Pair it with `lengthHint` to show how many are left.
   */
  maxLength?: number;
  /** Focuses the field when the composer mounts (after Reply or Edit opens it). Not under a host that draws overlays as pictures. */
  autoFocus?: boolean;
  /**
   * A ref to the field's editable element (a `contenteditable` with `role="textbox"`; `ref` is the root), set once the field is made on the
   * client. It can be focused and measured; for the selection, the caret and inserting words use `editorRef` (it was a `<textarea>` before the field took formatting).
   */
  fieldRef?: Ref<HTMLElement>;
  /** The field's commands (`ComposerEditor`): focus, each format, links, inserting words or a mention, the selection. Set once the field is made on the client. */
  editorRef?: Ref<ComposerEditor>;
  /** Draws the focused edge, as focusing the box does. */
  focused?: boolean;
  /** Whatever the product puts at the bottom of the card, under the tools (a hero box's suggestion chips). */
  footer?: ReactNode;
  /** Called with the draft as it is typed, and with "" when Send clears it. */
  onValueChange?: (value: string) => void;
  /** Called with `alsoSend` as a press on "Also send to" leaves it. */
  onAlsoSendChange?: (alsoSend: boolean) => void;
  /** Send, or Enter, with words or at least one staged file: the words as typed, which may be "" when only files are staged (the app sends `attachments`). */
  onSend?: (text: string) => void;
  /** Editing only: Enter or Save with the draft emptied. Given, the press is not refused: the app offers to delete the message instead of saving an empty edit. Left out, an emptied edit is refused and Save stays disabled. */
  onEmptySave?: () => void;
  /** Stop was pressed while `streaming`. */
  onStop?: () => void;
  onCancelEdit?: () => void;
  /** The Attach button was pressed, called with the button: the app opens its file picker, or its own menu beside it. */
  onAttach?: (anchor: HTMLElement) => void;
  /** The Emoji button was pressed, called with the button: the app opens its picker beside it. */
  onEmoji?: (anchor: HTMLElement) => void;
  /** The Mention button was pressed, called with the button: the app opens its list beside it. */
  onMention?: (anchor: HTMLElement) => void;
  /** The Commands button was pressed, called with the button: the app opens its list beside it. */
  onCommands?: (anchor: HTMLElement) => void;
  /**
   * The rows for what is typed after `@` or `/` at the start of a word, or after `:` once two characters follow it: people, commands, or emoji
   * (`emojiSuggestions(searchEmoji(query, emojis))` from `@antfabric/ui-core`), filtered and ordered by the app. While there are rows and the
   * word is being typed, the list is drawn above the box; ↑ and ↓ move, Enter or Tab picks, Escape closes it for that word.
   */
  suggestions?: ComposerSuggestion[];
  /** The suggestions list opens with a heading, "People" for `@`, "Commands" for `/` or "Emoji" for `:` (strings `mentionSuggestions`, `commandSuggestions`, `emojiSuggestions`, the list's accessible name), drawn only. Not drawn when the rows carry `group`: each run of rows has its own heading then. */
  suggestionHeading?: boolean;
  /**
   * Typing the `:` that closes a complete `:code:` puts the glyph in its place when the app's `:` rows hold a row whose `detail` is that
   * `:code:` (as `emojiSuggestions` writes it); a code no row holds stays as typed. One Backspace, or Mod+Z, right after puts the `:code:` back.
   */
  replaceShortcodes?: boolean;
  /** The word at the caret changed: its trigger and what follows it (`"@", "ai"`), or `null` and `""` when no such word is being typed. Pass the rows for it in `suggestions`. */
  onSuggestionQueryChange?: (trigger: ComposerTrigger | null, query: string) => void;
  /** A row was picked: the trigger and the typed words were replaced by its `insert` (or the trigger, the label and a space). Also called when a closing `:` put an emoji row's glyph in (`replaceShortcodes`). */
  onSuggestionSelect?: (item: ComposerSuggestion, trigger: ComposerTrigger) => void;
  /**
   * A formatting button or shortcut was pressed, after the field applied it (the app no longer changes `value` itself), with the selection it
   * acted on. `link` is applied only when it can be: a link is taken off, and selected words that are an address are linked; otherwise the app
   * asks for the address and calls `editorRef`'s `setLink`.
   */
  onFormat?: (format: ComposerFormat, selection: ComposerSelection) => void;
  /** A product tool was pressed. */
  onAction?: (action: IconActionItem) => void;
  /** A staged attachment's card was pressed (the preview). */
  onAttachmentOpen?: (attachment: Attachment) => void;
  /** A staged attachment's remove or cancel was pressed: take it out of `attachments`. */
  onAttachmentCancel?: (attachment: Attachment) => void;
  /** A failed attachment's Retry was pressed: start its upload again. Left out, or for an attachment that is `retryable: false`, its card draws no Retry. */
  onAttachmentRetry?: (attachment: Attachment) => void;
  /** Classes over the root, merged over the composer's own (`max-w-none` lifts the width cap). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<ComposerSlot, string>>;
  /** This composer's built-in text (its field, tools, notices and hints) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["composer"]>;
  style?: CSSProperties;
}

/** Each part's name in code, and the `data-slot` it draws (a map, so no slot name is written where a class string is read). */
const SLOTS = {
  editBanner: "composer-edit-banner",
  editGlyph: "composer-edit-icon",
  editLabel: "composer-edit-label",
  editHint: "composer-edit-hint",
  offline: "composer-offline",
  offlineGlyph: "composer-offline-icon",
  offlineText: "composer-offline-text",
  locked: "composer-locked",
  lockedGlyph: "composer-locked-icon",
  lockedBody: "composer-locked-body",
  lockedTitle: "composer-locked-title",
  lockedDetail: "composer-locked-detail",
  card: "composer-card",
  toolbar: "composer-toolbar",
  toolbarButton: "composer-toolbar-button",
  toolbarRule: "composer-toolbar-rule",
  staged: "composer-staged",
  field: "composer-field",
  input: "composer-input",
  editable: "composer-editable",
  fieldPlaceholder: "composer-placeholder",
  paragraph: "composer-paragraph",
  strong: "composer-strong",
  emphasis: "composer-emphasis",
  underline: "composer-underline",
  strike: "composer-strike",
  code: "composer-code",
  codeBlock: "composer-code-block",
  quote: "composer-quote",
  list: "composer-list",
  listItem: "composer-list-item",
  link: "composer-link",
  mention: "composer-mention",
  channel: "composer-channel",
  actions: "composer-actions",
  action: "composer-action",
  toolGroup: "composer-tool-group",
  spacer: "composer-spacer",
  counter: "composer-counter",
  send: "composer-send",
  footer: "composer-footer",
  below: "composer-below",
  alsoSend: "composer-also-send",
  alsoBox: "composer-also-box",
  alsoLabel: "composer-also-label",
  alsoTick: "composer-also-tick",
  hint: "composer-hint",
  keyHint: "composer-key-hint",
  suggestions: "composer-suggestions",
  suggestionsHeading: "composer-suggestions-heading",
  suggestion: "composer-suggestion",
  suggestionGlyph: "composer-suggestion-icon",
  suggestionAvatar: "composer-suggestion-avatar",
  suggestionEmoji: "composer-suggestion-emoji",
  suggestionLabel: "composer-suggestion-label",
  suggestionArgs: "composer-suggestion-args",
  suggestionDetail: "composer-suggestion-detail",
  suggestionTag: "composer-suggestion-tag",
} as const satisfies Record<string, ComposerSlot>;

/** The formatting shortcuts, by key (with Shift where it takes it): they format the selection and call `onFormat`, whether or not the toolbar, or that button, is shown. */
const FORMAT_KEYS: Partial<Record<string, ComposerFormat>> = { b: "bold", i: "italic", u: "underline", e: "code", "shift+x": "strikethrough", "shift+k": "link" };

/** Every format the toolbar can draw, for reading which are on at the caret. */
const ALL_FORMATS: ComposerFormat[] = ["bold", "italic", "underline", "strikethrough", "link", "ordered-list", "bulleted-list", "code", "code-block", "quote"];

/** Each toolbar format as the field's. */
const FIELD_FORMAT: Record<ComposerFormat, RichTextFormat> = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  strikethrough: "strike",
  link: "link",
  "ordered-list": "orderedList",
  "bulleted-list": "bulletList",
  code: "code",
  "code-block": "codeBlock",
  quote: "quote",
};

/** The commands an app reaches through `editorRef`, over the field. */
function commandsOf(field: RichTextEditor): ComposerEditor {
  const toggle = (format: Exclude<ComposerFormat, "link">) => field.toggle(FIELD_FORMAT[format] as Exclude<RichTextFormat, "link">);
  return {
    focus: (position) => field.focus(position),
    toggleBold: () => toggle("bold"),
    toggleItalic: () => toggle("italic"),
    toggleUnderline: () => toggle("underline"),
    toggleStrikethrough: () => toggle("strikethrough"),
    toggleCode: () => toggle("code"),
    toggleCodeBlock: () => toggle("code-block"),
    toggleBulletedList: () => toggle("bulleted-list"),
    toggleOrderedList: () => toggle("ordered-list"),
    toggleQuote: () => toggle("quote"),
    toggle,
    setLink: (href) => field.setLink(href),
    unsetLink: () => field.unsetLink(),
    isActive: (format) => field.isActive(FIELD_FORMAT[format]),
    insertText: (text) => field.insertText(text),
    insertMarkdown: (markdown) => field.insertMarkdown(markdown),
    getSelection: () => {
      const sel = field.selection();
      return { start: sel.from, end: sel.to, text: sel.text };
    },
    setSelection: (start, end) => field.setSelection(start, end),
  };
}

/** Whether a word that starts with `@`, `/` or `:` begins at `start` (at the start of the draft or after a space, so `10:30` and `https://` never do). */
const triggerAt = (text: string, start: number) => (text[start] === "@" || text[start] === "/" || text[start] === ":") && (start === 0 || /\s/.test(text[start - 1]!));

/**
 * The word being typed at the caret when it starts with `@` or `/`, or with `:` and two characters with no space or `:` among them (so `:)`, `:D`
 * and a lone `:` stay text), at the start of the draft or after a space: its trigger, what follows, and where it starts.
 */
function wordAt(text: string, caret: number): { trigger: ComposerTrigger; query: string; start: number } | null {
  const before = text.slice(0, caret);
  const m = /(^|\s)([@/])([^\s@/]*)$/.exec(before);
  if (m) return { trigger: m[2] as ComposerTrigger, query: m[3]!, start: m.index + m[1]!.length };
  const e = /(^|\s):([^\s:]{2,})$/.exec(before);
  return e ? { trigger: ":", query: e[2]!, start: e.index + e[1]!.length } : null;
}

/** The glyph an emoji row puts in the draft. */
const glyphOf = (item: ComposerSuggestion) => item.insert ?? item.emoji;

/** A part's classes: its spec's, then the product's `classNames`. */
const parts = (classes: ReturnType<typeof composer>, extra: Partial<Record<ComposerSlot, string>>) =>
  Object.fromEntries(Object.entries(SLOTS).map(([part, slot]) => [part, cn(classes[slot], extra[slot])])) as Record<keyof typeof SLOTS, string>;

/** An icon part of the composer: the slot it draws and the classes its spec gives it. */
function IconPart({ slot, className, children }: { slot: string; className: string; children: ReactNode }) {
  return <PartClasses.Provider value={{ icon: { slot, className } }}>{children}</PartClasses.Provider>;
}

function AlsoSend({
  on,
  to,
  onToggle,
  classes,
  extra,
  strings,
}: {
  on: boolean;
  to: string;
  onToggle: () => void;
  classes: ReturnType<typeof composer>;
  extra: Partial<Record<ComposerSlot, string>>;
  strings?: Partial<KitStrings["composer"]>;
}) {
  const s = useStrings("composer", strings);
  const p = parts(classes, extra);
  // Not a Checkbox: the whole row is one button (box, tick and words), as 1.2 drew it; Checkbox is the box alone, with a Label beside it, so the markup and
  // the pressed and focus declarations of the row would move.
  return (
    <button
      type="button"
      data-slot="composer-also-send"
      data-af-press
      role="checkbox"
      aria-checked={on}
      aria-label={s("alsoSendTo", { to })}
      onClick={() => onToggle()}
      className={p.alsoSend}
    >
      <span data-slot="composer-also-box" className={p.alsoBox}>
        {on && (
          <IconPart slot="composer-also-tick" className={p.alsoTick}>
            <Icon name="check" />
          </IconPart>
        )}
      </span>
      <span data-slot="composer-also-label" className={p.alsoLabel}>
        {s.parts("alsoSendTo", { to })}
      </span>
    </button>
  );
}

export function Composer({
  placeholder = "",
  value,
  mode = "default",
  sendKey = "enter",
  size = "default",
  inline = false,
  streaming = false,
  attachmentsLoading = false,
  attachments = [],
  lengthHint = "",
  tooLong = false,
  alsoSend,
  alsoSendTo = "",
  formatting = false,
  formats = DEFAULT_FORMATS,
  formatIcons,
  attach = false,
  emoji = false,
  mention = false,
  commands = false,
  tools = [],
  keyHint: showKeyHint = true,
  keyHintPlacement = "below",
  focused = false,
  disabled = false,
  maxLength,
  autoFocus = false,
  fieldRef,
  editorRef,
  footer,
  onValueChange,
  onAlsoSendChange,
  onSend,
  onEmptySave,
  onStop,
  onCancelEdit,
  onAttach,
  onEmoji,
  onMention,
  onCommands,
  suggestions = [],
  suggestionHeading = false,
  replaceShortcodes = true,
  onSuggestionQueryChange,
  onSuggestionSelect,
  onFormat,
  onAction,
  onAttachmentOpen,
  onAttachmentCancel,
  onAttachmentRetry,
  className,
  classNames,
  strings,
  style,
  ...props
}: ComposerProps) {
  const s = useStrings("composer", strings);
  const { shortcutOs } = usePlatform();
  const [draft = "", setDraft] = useControllable(value, onValueChange);
  const [also = false, setAlso] = useControllable(alsoSend, onAlsoSendChange);
  const [inside, setInside] = useState(false);
  const allowFocus = useAutoFocus();
  // The formatting toolbar is one tab stop; the arrows move inside it.
  const toolbar = useRovingKeys<HTMLDivElement>({ items: "button:not(:disabled)", orientation: "horizontal", roving: true });

  const locked = mode === "readonly" || mode === "archived";
  const editing = mode === "editing";
  const offline = mode === "offline";
  const typed = draft.trim() !== "";
  // Something to send: words, or (outside editing) at least one staged file, which may go with no words at all.
  const content = typed || (!editing && attachments.length > 0);
  // A staged file that failed holds Send, as an upload does, so a message never goes without a file the person staged: they retry it or remove it.
  const failed = attachments.some((a) => a.status === "failed");
  // A staged file offers Retry when the app retries and trying again can help (not a file the server refuses: `retryable: false`).
  const retries = (a: Attachment) => onAttachmentRetry !== undefined && a.retryable !== false;
  // What holds Send, in words: a failed file outranks an upload still going, and names Retry only when a failed file offers it.
  const held = failed ? (attachments.some((a) => a.status === "failed" && retries(a)) ? s("uploadFailed") : s("uploadFailedRemove")) : s("uploadWaiting");
  const sendable = content && !attachmentsLoading && !failed && !tooLong && !offline && !disabled && !streaming;
  // Focus draws the active edge; editing's coral edge outranks the `focused` drawing but not real focus.
  const classes = composer({ mode, size, inline, focused: inside || (focused && !editing), tooLong, alsoSend: also });
  const extra = classNames ?? {};
  const p = parts(classes, extra);

  // The field: a rich-text editor over the markdown draft (`primitives/rich-text-editor`), each node and mark drawn in its part. It reports the
  // line the caret is in (`ctx`, for the suggestions) and the formats at the caret (`active`, for the toolbar).
  const fieldParts: RichTextParts = {
    editable: { slot: SLOTS.editable, className: p.editable },
    paragraph: { slot: SLOTS.paragraph, className: p.paragraph },
    strong: { slot: SLOTS.strong, className: p.strong },
    emphasis: { slot: SLOTS.emphasis, className: p.emphasis },
    underline: { slot: SLOTS.underline, className: p.underline },
    strike: { slot: SLOTS.strike, className: p.strike },
    code: { slot: SLOTS.code, className: p.code },
    codeBlock: { slot: SLOTS.codeBlock, className: p.codeBlock },
    quote: { slot: SLOTS.quote, className: p.quote },
    list: { slot: SLOTS.list, className: p.list },
    listItem: { slot: SLOTS.listItem, className: p.listItem },
    link: { slot: SLOTS.link, className: p.link },
    mention: { slot: SLOTS.mention, className: p.mention },
    channel: { slot: SLOTS.channel, className: p.channel },
    placeholder: { slot: SLOTS.fieldPlaceholder, className: p.fieldPlaceholder },
  };
  const [state, setState] = useState<{ ctx: RichTextContext | null; active: string }>({ ctx: null, active: "" });
  const [away, setAway] = useState(false);
  const [dismissed, setDismissed] = useState<number | null>(null);
  // The markdown the field last reported or was given: a `value` that differs from it is put in the field.
  const emitted = useRef(draft);
  // A `:code:` just turned into its glyph: the document it left, where the glyph is, and the `:code:` one Backspace or Mod+Z puts back.
  const unswap = useRef<{ doc: unknown; from: number; to: number; back: string } | null>(null);
  const ph = placeholder || s("placeholder");
  // The editable element's attributes, set once the suggestions are known (below); the field reads them after this render.
  let attributes: Record<string, string> = {};
  const rte = useRichTextEditor({
    value: draft,
    parts: fieldParts,
    attributes: () => attributes,
    placeholder: () => ph,
    editable: !disabled,
    maxLength,
    onChange: (markdown) => {
      emitted.current = markdown;
      unswap.current = null;
      setAway(false);
      setDraft(markdown);
    },
    onState: (f) => {
      const ctx = f.context();
      const active = ALL_FORMATS.filter((format) => f.isActive(FIELD_FORMAT[format])).join(" ");
      setState((prev) => (prev.active === active && JSON.stringify(prev.ctx) === JSON.stringify(ctx) ? prev : { ctx, active }));
    },
    onKeyDown: (e) => keys(e),
    onTextInput: (range, text) => textInput(range, text),
  });

  // A `value` the app changed (a draft restored, the box cleared after Send) goes into the field.
  useEffect(() => {
    if (!rte || draft === emitted.current) return;
    emitted.current = draft;
    rte.setMarkdown(draft);
  }, [draft, rte]);
  useEffect(() => {
    if (!rte) return;
    setRef(fieldRef, rte.dom);
    setRef(editorRef, commandsOf(rte));
    return () => {
      setRef(fieldRef, null);
      setRef(editorRef, null);
    };
  }, [rte, fieldRef, editorRef]);
  const autoFocused = useRef(false);
  useEffect(() => {
    if (!rte || autoFocused.current) return;
    // Once, as the field is made.
    autoFocused.current = true;
    if (autoFocus && allowFocus) rte.focus("end");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rte]);

  // The suggestions: the word at the caret (the end of the draft until the field reports a caret), unless Escape closed them for that word or
  // focus has left the field. Positions are the field's (`base` is where the caret's line starts).
  const field: RichTextContext | null = rte ? state.ctx : { text: draft, caret: draft.length, base: 0 };
  // A dismissal lasts as long as the word it closed: once no `@` or `/` word starts there, a new one typed at that place opens the list again.
  if (dismissed !== null && !(field && triggerAt(field.text, dismissed - field.base))) setDismissed(null);
  const found = locked || disabled || !field ? null : wordAt(field.text, field.caret);
  const word = found && field && field.base + found.start !== dismissed ? found : null;
  const rows = word && !away ? suggestions : [];
  const listing = rows.length > 0;
  const [pick, setPick] = useState(0);
  // A new word or new rows start from the first row.
  const rowsKey = word ? `${word.trigger}${word.query}|${rows.map((r) => r.key).join(",")}` : "";
  const [seenRows, setSeenRows] = useState(rowsKey);
  if (rowsKey !== seenRows) {
    setSeenRows(rowsKey);
    setPick(0);
  }
  const asked = useRef("");
  useEffect(() => {
    const now = word ? `${word.trigger}${word.query}` : "";
    if (now === asked.current) return;
    asked.current = now;
    onSuggestionQueryChange?.(word?.trigger ?? null, word?.query ?? "");
  });
  useAnnounce(listing && s("suggestionCount", { count: rows.length }));
  const listId = useId();
  const choose = (item: ComposerSuggestion) => {
    if (!word || !field) return;
    // A person or a command goes in with a space after it; an emoji is its glyph alone. A mention token (`@[Name](id)`) becomes a pill.
    const words = (word.trigger === ":" ? glyphOf(item) : item.insert) ?? `${word.trigger}${item.label}${word.trigger === ":" ? "" : " "}`;
    if (rte) rte.insertMarkdown(words, { from: field.base + word.start, to: field.base + field.caret });
    else setDraft(draft.slice(0, word.start) + words + draft.slice(field.caret));
    onSuggestionSelect?.(item, word.trigger);
  };
  // Only the upload, or a failed file, stands in the way: Send stays pressable (aria-disabled), so a press says why it waits.
  const waiting = content && (attachmentsLoading || failed) && !tooLong && !offline && !disabled && !streaming;
  // An edit emptied of its words: with `onEmptySave` the press goes to the app (which offers to delete the message); without it, refused as before.
  const emptySave = editing && !typed && onEmptySave !== undefined && !disabled && !streaming;

  // The Stop button goes when the answer ends: focus it had goes to the field, not to the page.
  const wasStreaming = useRef(streaming);
  useEffect(() => {
    if (wasStreaming.current && !streaming && focusDropped()) rte?.focus();
    wasStreaming.current = streaming;
  }, [streaming, rte]);

  // The counter is read at a few thresholds (100, 50, 10 left, then over), not on every keystroke.
  const left = /\d/.test(lengthHint) ? Number(lengthHint.replace(/[^\d]/g, "")) : null;
  const bucket = tooLong ? "over" : left === null ? "none" : left <= 10 ? "10" : left <= 50 ? "50" : left <= 100 ? "100" : "none";
  const lastBucket = useRef(bucket);
  useEffect(() => {
    if (lastBucket.current === bucket) return;
    lastBucket.current = bucket;
    if (bucket !== "none" && lengthHint) announce(lengthHint, bucket === "over" ? "assertive" : "polite");
  }, [bucket, lengthHint]);
  // Going offline, or the channel locking, while the composer is on screen is said; the line itself is plain text.
  useAnnounce(offline && s("offline"));
  useAnnounce(locked && (mode === "archived" ? s("archivedTitle") : s("readonlyTitle")));
  const send = () => {
    // The field's markdown as it is now (a key pressed before the last change was drawn still sends it).
    const words = rte ? rte.markdown() : draft;
    const hasWords = words.trim() !== "";
    const hasContent = hasWords || (!editing && attachments.length > 0);
    // Send waits while a file uploads or a staged file has failed; a press or Enter in that window says why, and the draft stays.
    if (hasContent && (attachmentsLoading || failed) && !tooLong && !offline && !disabled && !streaming) announce(held);
    if (editing && !hasWords && onEmptySave !== undefined && !disabled && !streaming) {
      onEmptySave?.();
      return;
    }
    if (!(hasContent && !attachmentsLoading && !failed && !tooLong && !offline && !disabled && !streaming)) return;
    // Cleared in the same tick as the press, so a double press cannot send twice.
    setDraft("");
    onSend?.(words);
  };
  const selection = (): ComposerSelection => {
    const sel = rte?.selection();
    return sel ? { start: sel.from, end: sel.to, text: sel.text } : { start: 0, end: 0, text: "" };
  };
  // A toolbar button or a shortcut: the field applies the format, then the app hears of it. A link needs an address: the field takes one off,
  // or links selected words that are one, and otherwise leaves it to the app (which asks, then calls `setLink`).
  const applyFormat = (format: ComposerFormat) => {
    if (rte && format === "link") {
      const words = rte.selection().text.trim();
      if (rte.isActive("link")) rte.unsetLink();
      else if (words && richTextHref(words)) rte.setLink(words);
    } else if (rte) rte.toggle(FIELD_FORMAT[format] as Exclude<RichTextFormat, "link">);
    onFormat?.(format, selection());
  };
  // The `:` that closes a complete `:code:` the app's `:` rows know puts the glyph in its place, before the `:` goes in (never mid-composition:
  // the editor reads a composition's words itself).
  const textInput = (range: RichTextRange, text: string): boolean => {
    if (text !== ":" || range.from !== range.to || !replaceShortcodes || !rte || !asked.current.startsWith(":")) return false;
    const line = rte.context();
    if (!line) return false;
    const at = range.from - line.base;
    if (at < line.text.length && !/\s/.test(line.text[at]!)) return false;
    const closing = wordAt(line.text, at);
    if (closing?.trigger !== ":" || line.base + closing.start === dismissed) return false;
    const row = suggestions.find((r) => r.detail === `:${closing.query}:` && glyphOf(r));
    if (!row) return false;
    const glyph = glyphOf(row)!;
    const from = line.base + closing.start;
    rte.insertText(glyph, { from, to: range.from });
    unswap.current = { doc: rte.doc, from, to: from + glyph.length, back: `:${closing.query}:` };
    onSuggestionSelect?.(row, ":");
    return true;
  };
  const keys = (e: KeyboardEvent): boolean => {
    // Enter that commits an IME composition never sends.
    if (isComposing(e)) return false;
    const mod = e.metaKey || e.ctrlKey;
    // Right after a `:code:` became its glyph, one Backspace (or Mod+Z) puts the `:code:` back.
    const undo = unswap.current;
    if (undo && ((e.key === "Backspace" && !mod && !e.altKey && !e.shiftKey) || (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "z"))) {
      unswap.current = null;
      const sel = rte?.selection();
      if (rte && rte.doc === undo.doc && sel?.from === undo.to && sel.to === undo.to) {
        rte.insertText(undo.back, { from: undo.from, to: undo.to });
        return true;
      }
    }
    // The suggestions take the arrows, Enter, Tab and Escape while they are drawn.
    if (listing && word && field) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setPick((pick + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
        return true;
      }
      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
        choose(rows[Math.min(pick, rows.length - 1)]!);
        return true;
      }
      if (e.key === "Escape") {
        e.stopPropagation();
        setDismissed(field.base + word.start);
        return true;
      }
    }
    // Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X and Mod+Shift+K format the selection, whatever the toolbar shows.
    const format = mod && !e.altKey ? FORMAT_KEYS[`${e.shiftKey ? "shift+" : ""}${e.key.toLowerCase()}`] : undefined;
    if (format) {
      applyFormat(format);
      return true;
    }
    if (e.key === "Escape" && editing) {
      onCancelEdit?.();
      return true;
    }
    if (e.key !== "Enter") return false;
    // Mod+Enter always sends; Shift+Enter is a new line (the next list item, out of an empty one); plain Enter sends with the Enter-sends
    // setting, and is the field's own new line with Mod+Enter-sends.
    if (mod) send();
    else if (e.shiftKey) rte?.newLine();
    else if (sendKey === "enter") send();
    else return false;
    return true;
  };
  // The key hint: once something is typed, or from the start with "always"; under the card, or in the action row before Send.
  const hinting = showKeyHint !== false && (typed || showKeyHint === "always");
  const hintBelow = keyHintPlacement === "below";
  const keyHint = hinting && hintBelow && !attachmentsLoading && !failed && !offline && !editing;
  const keyHintInRow = hinting && !hintBelow && !attachmentsLoading && !failed && !offline && !editing;
  const showBelow = mode === "thread" || (hinting && hintBelow && !offline && !locked) || attachmentsLoading || failed;
  // Each format's icon (the product's from `formatIcons`, else the kit's) and its name.
  const formatTools: Record<ComposerFormat, readonly [icon: IconName, label: string]> = {
    bold: [formatIcons?.bold ?? "bold", s("bold")],
    italic: [formatIcons?.italic ?? "italic", s("italic")],
    underline: [formatIcons?.underline ?? "underline", s("underline")],
    strikethrough: [formatIcons?.strikethrough ?? "strikethrough", s("strikethrough")],
    link: [formatIcons?.link ?? "link", s("link")],
    "ordered-list": [formatIcons?.["ordered-list"] ?? "list-ordered", s("orderedList")],
    "bulleted-list": [formatIcons?.["bulleted-list"] ?? "list", s("bulletedList")],
    code: [formatIcons?.code ?? "code", s("code")],
    "code-block": [formatIcons?.["code-block"] ?? "square-code", s("codeBlock")],
    quote: [formatIcons?.quote ?? "text-quote", s("quote")],
  };
  // The toolbar in `formats`' order: each format once, and a separator only between two buttons.
  const toolbarItems: ComposerFormatItem[] = [];
  for (const item of formats) {
    if (item === "separator" ? toolbarItems.length === 0 || toolbarItems[toolbarItems.length - 1] === "separator" : toolbarItems.includes(item) || !(item in formatTools)) continue;
    toolbarItems.push(item);
  }
  if (toolbarItems[toolbarItems.length - 1] === "separator") toolbarItems.pop();
  const active = new Set(state.active.split(" "));
  const actionClass = p.action;
  const sendClass = p.send;

  attributes = {
    "data-slot": SLOTS.editable,
    class: p.editable,
    "aria-label": editing ? s("inputEdit") : mode === "thread" ? s("inputThread") : s("input"),
    "aria-multiline": "true",
    "aria-placeholder": ph,
    dir: "auto",
    "data-af-input": "",
    ...(disabled ? { "aria-disabled": "true" } : {}),
    ...(listing ? { "aria-autocomplete": "list", "aria-controls": listId, "aria-activedescendant": `${listId}-${pick}` } : {}),
  };
  const fieldProps = {
    "data-slot": SLOTS.input,
    className: p.input,
    // A press in the field's padding, around the words, puts the caret in it, as it did in the text area.
    onMouseDown: (e: MouseEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || !rte) return;
      e.preventDefault();
      rte.focus("end");
    },
    onFocus: () => {
      setInside(true);
      setAway(false);
    },
    onBlur: () => {
      setInside(false);
      setAway(true);
    },
  };
  const input = rte ? <RichTextEditorContent editor={rte} {...fieldProps} /> : <RichTextStatic value={draft} parts={fieldParts} attributes={attributes} placeholder={ph} {...fieldProps} />;
  // Drawn over what is above the card; a press on a row picks it and leaves focus in the field.
  const listName = word?.trigger === "@" ? s("mentionSuggestions") : word?.trigger === "/" ? s("commandSuggestions") : s("emojiSuggestions");
  // With any `group` on the rows, a run of rows with the same group is one listbox group under its heading (the list's own heading is not drawn).
  const runs = rows.some((r) => r.group)
    ? rows.reduce<{ heading?: string; rows: { item: ComposerSuggestion; i: number }[] }[]>((all, item, i) => {
        const last = all[all.length - 1];
        if (last && last.heading === item.group) last.rows.push({ item, i });
        else all.push({ heading: item.group, rows: [{ item, i }] });
        return all;
      }, [])
    : null;
  const suggestionRow = (item: ComposerSuggestion, i: number) => (
    <div
      key={item.key}
      id={`${listId}-${i}`}
      role="option"
      aria-selected={i === pick}
      data-slot="composer-suggestion"
      data-highlighted={i === pick || undefined}
      onPointerMove={() => i !== pick && setPick(i)}
      onClick={() => choose(item)}
      className={p.suggestion}
    >
      {item.person ? (
        <span data-slot="composer-suggestion-avatar" className={p.suggestionAvatar}>
          <Avatar
            name={item.person.name}
            src={item.person.src ?? ""}
            identity={item.person.identity ?? "indigo"}
            presence={item.person.presence ?? "none"}
            agent={item.person.agent ?? false}
            size="xs"
            decorative
          />
        </span>
      ) : item.emoji ? (
        <span aria-hidden data-slot="composer-suggestion-emoji" className={p.suggestionEmoji}>
          {item.emoji}
        </span>
      ) : item.icon ? (
        <IconPart slot="composer-suggestion-icon" className={p.suggestionGlyph}>
          <Icon name={item.icon} />
        </IconPart>
      ) : null}
      <span data-slot="composer-suggestion-label" className={p.suggestionLabel}>
        {word?.trigger === "/" ? `${word?.trigger}${item.label}` : item.label}
      </span>
      {item.args ? (
        <span data-slot="composer-suggestion-args" className={p.suggestionArgs}>
          {item.args}
        </span>
      ) : null}
      {item.detail ? (
        <span data-slot="composer-suggestion-detail" className={p.suggestionDetail}>
          {item.detail}
        </span>
      ) : null}
      {item.tag ? (
        <span data-slot="composer-suggestion-tag" className={p.suggestionTag}>
          {item.tag}
        </span>
      ) : null}
    </div>
  );
  const list = listing && word && (
    <div
      id={listId}
      role="listbox"
      aria-label={listName}
      data-slot="composer-suggestions"
      onMouseDown={(e) => e.preventDefault()}
      className={p.suggestions}
    >
      {runs ? (
        runs.map((run, r) => {
          const items = run.rows.map(({ item, i }) => suggestionRow(item, i));
          return run.heading ? (
            <div key={r} role="group" aria-labelledby={`${listId}-group-${r}`}>
              <div aria-hidden id={`${listId}-group-${r}`} data-slot="composer-suggestions-heading" className={p.suggestionsHeading}>
                {run.heading}
              </div>
              {items}
            </div>
          ) : (
            items
          );
        })
      ) : (
        <>
          {suggestionHeading && (
            <div aria-hidden data-slot="composer-suggestions-heading" className={p.suggestionsHeading}>
              {listName}
            </div>
          )}
          {rows.map((item, i) => suggestionRow(item, i))}
        </>
      )}
    </div>
  );
  // The tools before the field (the row's start): Attach, then the rest in one group a product can style as one; the key hint (in the row), the
  // counter and Send after it (its end).
  const grouped = emoji || mention || (commands && !editing) || tools.length > 0;
  const group = (
    <>
      {emoji && (
        <Button size="icon" variant="ghost" aria-label={s("emoji")} onClick={(e) => onEmoji?.(e.currentTarget)} disabled={disabled} className={actionClass}>
          <Icon name="smile" />
        </Button>
      )}
      {mention && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={s("mention")}
          onClick={(e) => {
            // The button asks for the list again: a word Escape closed opens it once more.
            setDismissed(null);
            onMention?.(e.currentTarget);
          }}
          disabled={disabled}
          className={actionClass}
        >
          <Icon name="at-sign" />
        </Button>
      )}
      {commands && !editing && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={s("commands")}
          onClick={(e) => {
            setDismissed(null);
            onCommands?.(e.currentTarget);
          }}
          disabled={disabled}
          className={actionClass}
        >
          <Icon name="slash" />
        </Button>
      )}
      {tools.map((a) => (
        <Button
          key={a.key}
          size="icon"
          variant="ghost"
          aria-label={a.badge ? s("labelWithUnread", { label: a.label, count: a.badge }) : a.label}
          onClick={() => onAction?.(a)}
          disabled={a.disabled || disabled}
          className={actionClass}
        >
          <Icon name={a.icon} />
          <Badge count={a.badge} max={9} className={buttonBadgeClass} />
        </Button>
      ))}
    </>
  );
  const start = (
    <>
      {attach && (
        <Button size="icon" variant="ghost" aria-label={s("attach")} onClick={(e) => onAttach?.(e.currentTarget)} disabled={offline || disabled} className={actionClass}>
          <Icon name="plus" />
        </Button>
      )}
      {grouped && (
        <div data-slot="composer-tool-group" className={p.toolGroup}>
          {group}
        </div>
      )}
    </>
  );
  const end = (
    <>
      {keyHintInRow && (
        <span data-slot="composer-key-hint" className={p.keyHint}>
          {sendKey === "mod-enter"
            ? s.parts("modSend", { send: formatShortcut("Mod+Enter", shortcutOs), newline: formatShortcut("Enter", shortcutOs) })
            : s.parts("enterSend", { send: formatShortcut("Enter", shortcutOs), newline: formatShortcut("Shift+Enter", shortcutOs) })}
        </span>
      )}
      {lengthHint && (
        <span aria-hidden data-slot="composer-counter" className={p.counter}>
          {lengthHint}
        </span>
      )}
      {streaming ? (
        <Button size="icon" variant="primary" aria-label={s("stop")} onClick={() => onStop?.()} className={sendClass}>
          <Icon name="square" />
        </Button>
      ) : (
        <Button
          size="icon"
          variant={sendable || emptySave ? "primary" : "ghost"}
          aria-label={editing ? s("save") : s("sendMessage")}
          onClick={() => send()}
          disabled={!sendable && !waiting && !emptySave}
          aria-disabled={waiting || undefined}
          className={sendClass}
        >
          <Icon name={editing ? "check" : "send"} />
        </Button>
      )}
    </>
  );

  return (
    <div data-slot="composer" {...props} className={cn(classes.composer, className)} style={style}>
      {editing && (
        <div data-slot="composer-edit-banner" className={p.editBanner}>
          <IconPart slot="composer-edit-icon" className={p.editGlyph}>
            <Icon name="pencil" />
          </IconPart>
          <span data-slot="composer-edit-label" className={p.editLabel}>
            {s("editing")}
          </span>
          <span data-slot="composer-edit-hint" className={p.editHint}>
            {s.parts("editHint", { save: formatShortcut(sendKey === "mod-enter" ? "Mod+Enter" : "Enter", shortcutOs) })}
          </span>
        </div>
      )}
      {offline && (
        <div data-slot="composer-offline" className={p.offline}>
          <IconPart slot="composer-offline-icon" className={p.offlineGlyph}>
            <Icon name="wifi-off" />
          </IconPart>
          <span data-slot="composer-offline-text" className={p.offlineText}>
            {s("offline")}
          </span>
        </div>
      )}
      {locked && (
        <div data-slot="composer-locked" className={p.locked}>
          <IconPart slot="composer-locked-icon" className={p.lockedGlyph}>
            <Icon name={mode === "archived" ? "archive" : "lock"} />
          </IconPart>
          <div data-slot="composer-locked-body" className={p.lockedBody}>
            <span data-slot="composer-locked-title" className={p.lockedTitle}>
              {mode === "archived" ? s("archivedTitle") : s("readonlyTitle")}
            </span>
            <span data-slot="composer-locked-detail" className={p.lockedDetail}>
              {mode === "archived" ? s("archivedDetail") : s("readonlyDetail")}
            </span>
          </div>
        </div>
      )}
      {!locked && (
        <div data-slot="composer-card" className={p.card}>
          {list}
          {formatting && (
            // A press on a button keeps the field's focus and selection, so the format lands where the caret is.
            <div ref={toolbar.ref} role="toolbar" aria-label={s("formatting")} data-slot="composer-toolbar" onKeyDown={toolbar.onKeyDown} onMouseDown={(e) => e.preventDefault()} className={p.toolbar}>
              {toolbarItems.map((tool, i) =>
                tool === "separator" ? (
                  <span key={i} data-slot="composer-toolbar-rule" className={p.toolbarRule} />
                ) : (
                  <Button
                    key={tool}
                    size="icon-sm"
                    variant="ghost"
                    className={p.toolbarButton}
                    aria-label={formatTools[tool][1]}
                    aria-pressed={active.has(tool)}
                    onClick={() => applyFormat(tool)}
                    disabled={disabled}
                  >
                    <Icon name={formatTools[tool][0]} />
                  </Button>
                ),
              )}
            </div>
          )}
          {attachments.length > 0 && (
            <div role="group" aria-label={s("attachedFiles")} data-slot="composer-staged" className={p.staged}>
              {attachments.map((a, i) => (
                <AttachmentCard
                  key={a.key ?? `${a.name ?? a.url ?? ""}-${i}`}
                  compact
                  kind={a.kind}
                  name={a.name}
                  fileType={a.fileType}
                  badge={a.badge}
                  badgeIcon={a.badgeIcon}
                  typeLabel={a.typeLabel}
                  size={a.size}
                  status={a.status}
                  progress={a.progress}
                  error={a.error}
                  src={a.src}
                  title={a.title}
                  domain={a.domain}
                  description={a.description}
                  url={a.url}
                  duration={a.duration}
                  onOpen={() => onAttachmentOpen?.(a)}
                  onCancel={() => onAttachmentCancel?.(a)}
                  // Retry is drawn only with a handler: none for a file that cannot be retried.
                  onRetry={onAttachmentRetry && retries(a) ? () => onAttachmentRetry(a) : undefined}
                  // The attachment's own `status` is the truth: the card does not move to uploading before the app says so.
                  onStatusChange={retries(a) ? () => {} : undefined}
                />
              ))}
            </div>
          )}
          {inline ? (
            <div data-slot="composer-field" className={p.field}>
              {start}
              {input}
              {end}
            </div>
          ) : (
            <>
              {input}
              <div data-slot="composer-actions" className={p.actions}>
                {start}
                <span data-slot="composer-spacer" className={p.spacer} />
                {end}
              </div>
            </>
          )}
          {footer && (
            <div data-slot="composer-footer" className={p.footer}>
              {footer}
            </div>
          )}
        </div>
      )}
      {showBelow && (
        <div data-slot="composer-below" className={p.below}>
          {mode === "thread" && <AlsoSend on={also} to={alsoSendTo || s("conversation")} onToggle={() => setAlso(!also)} classes={classes} extra={extra} strings={strings} />}
          {(attachmentsLoading || failed) && (
            <span data-slot="composer-hint" className={p.hint}>
              {held}
            </span>
          )}
          <span data-slot="composer-spacer" className={p.spacer} />
          {keyHint && sendKey === "enter" && (
            <span data-slot="composer-hint" className={p.hint}>
              {s.parts("newLine", { keys: formatShortcut("Shift+Enter", shortcutOs) })}
            </span>
          )}
          {keyHint && sendKey === "mod-enter" && (
            <span data-slot="composer-hint" className={p.hint}>
              {s.parts("modSend", { send: formatShortcut("Mod+Enter", shortcutOs), newline: formatShortcut("Enter", shortcutOs) })}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
