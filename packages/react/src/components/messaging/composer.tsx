import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { buttonBadgeClass, composerSpec, defineVariants, formatShortcut, useControllable, useStrings, type Attachment, type ComposerSuggestion, type IconActionItem, type IconName, type KitStrings } from "@antfabric/ui-core";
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
/** One button of the formatting toolbar, in the toolbar's order. */
export type ComposerFormat = "bold" | "italic" | "underline" | "strikethrough" | "link" | "ordered-list" | "bulleted-list" | "code" | "code-block";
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
/** The part of the draft a formatting button acts on, read from the field when the button is pressed: `[start, end)` and the text between. */
export interface ComposerSelection {
  start: number;
  end: number;
  text: string;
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
  /** Staged files, drawn as compact attachment cards above the text. */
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
  /** "⇧↵ for a new line" under the field once something is typed; `"always"` before anything is typed too. Off, only the upload wait and "Also send to" use that line. */
  keyHint?: ComposerKeyHint;
  /** Where the key hint is drawn: the line under the card (`"below"`), or the action row before the counter and Send, as "↵ to send · ⇧↵ for a new line" (`"actions"`). */
  keyHintPlacement?: ComposerKeyHintPlacement;
  /** The composer takes no input: the field, every tool and Send are disabled (a conversation that is closing, a permission still loading). */
  disabled?: boolean;
  /** The most characters the field takes, enforced by the browser. Pair it with `lengthHint` to show how many are left. */
  maxLength?: number;
  /** Focuses the field when the composer mounts (after Reply or Edit opens it). Not under a host that draws overlays as pictures. */
  autoFocus?: boolean;
  /** A ref to the text field (`ref` is the root), so the app can focus it, restore the caret after a format or picker button, or read the selection. The composer's own focus and autofocus keep working. */
  fieldRef?: Ref<HTMLTextAreaElement>;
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
  /** A formatting button was pressed, with the part of the draft it acts on. */
  onFormat?: (format: ComposerFormat, selection: ComposerSelection) => void;
  /** A product tool was pressed. */
  onAction?: (action: IconActionItem) => void;
  /** A staged attachment's card was pressed (the preview). */
  onAttachmentOpen?: (attachment: Attachment) => void;
  /** A staged attachment's remove or cancel was pressed: take it out of `attachments`. */
  onAttachmentCancel?: (attachment: Attachment) => void;
  /** A failed attachment's Retry was pressed: start its upload again. */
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

/** The formatting shortcuts, by key (with Shift where it takes it): they call `onFormat` whether or not the toolbar, or that button, is shown. */
const FORMAT_KEYS: Partial<Record<string, ComposerFormat>> = { b: "bold", i: "italic", u: "underline", e: "code", "shift+x": "strikethrough", "shift+k": "link" };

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

/**
 * The `:code` word that one typed `:` closes, when `next` is `prev` with a `:` put in at the end of such a word: where the word starts, where the
 * closing `:` ends, and the code.
 */
function closedShortcode(prev: string, next: string): { start: number; end: number; code: string } | null {
  if (next.length !== prev.length + 1) return null;
  let i = 0;
  while (i < prev.length && prev[i] === next[i]) i++;
  if (next[i] !== ":" || next.slice(i + 1) !== prev.slice(i) || (i < prev.length && !/\s/.test(prev[i]!))) return null;
  const word = wordAt(prev, i);
  return word?.trigger === ":" ? { start: word.start, end: i + 1, code: word.query } : null;
}

/** The glyph an emoji row puts in the draft. */
const glyphOf = (item: ComposerSuggestion) => item.insert ?? item.emoji;

/** A part's classes: its spec's, then the product's `classNames`. */
const parts = (classes: ReturnType<typeof composer>, extra: Partial<Record<ComposerSlot, string>>) =>
  Object.fromEntries(Object.entries(SLOTS).map(([part, slot]) => [part, cn(classes[slot], extra[slot])])) as Record<keyof typeof SLOTS, string>;

/** The chat range: one line, growing to 220px before it scrolls inside (the spec's `max-h-55`; a hero box's cap is its own). */
const grow = (el: HTMLTextAreaElement) => {
  el.style.height = "auto";
  const cap = parseFloat(getComputedStyle(el).maxHeight);
  el.style.height = `${Number.isFinite(cap) ? Math.min(el.scrollHeight, cap) : el.scrollHeight}px`;
};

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
  const field = useRef<HTMLTextAreaElement>(null);
  const fieldCallback = useCallback(
    (el: HTMLTextAreaElement | null) => {
      field.current = el;
      setRef(fieldRef, el);
    },
    [fieldRef],
  );
  const allowFocus = useAutoFocus();
  useEffect(() => {
    if (autoFocus && allowFocus) field.current?.focus({ preventScroll: true });
    // Once, as the composer opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The formatting toolbar is one tab stop; the arrows move inside it.
  const toolbar = useRovingKeys<HTMLDivElement>({ items: "button:not(:disabled)", orientation: "horizontal", roving: true });

  const locked = mode === "readonly" || mode === "archived";
  const editing = mode === "editing";
  const offline = mode === "offline";
  const typed = draft.trim() !== "";
  // Something to send: words, or (outside editing) at least one staged file, which may go with no words at all.
  const content = typed || (!editing && attachments.length > 0);
  const sendable = content && !attachmentsLoading && !tooLong && !offline && !disabled && !streaming;

  // The suggestions: the word at the caret (the end of the draft until the field reports a caret), unless Escape closed them for that word or
  // focus has left the field.
  const [caret, setCaret] = useState<number | null>(null);
  const [away, setAway] = useState(false);
  const [dismissed, setDismissed] = useState<number | null>(null);
  // A dismissal lasts as long as the word it closed: once no `@` or `/` word starts there, a new one typed at that place opens the list again.
  if (dismissed !== null && !triggerAt(draft, dismissed)) setDismissed(null);
  const at = Math.min(caret ?? draft.length, draft.length);
  const found = locked || disabled ? null : wordAt(draft, at);
  const word = found && found.start !== dismissed ? found : null;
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
  // Where the caret goes after a pick, set on the field once the new draft is drawn.
  const place = useRef<number | null>(null);
  // A `:code:` just turned into its glyph: the draft and caret it left, and the `:code:` one Backspace or Mod+Z puts back.
  const unswap = useRef<{ text: string; caret: number; back: string; backCaret: number } | null>(null);
  useEffect(() => {
    if (place.current === null || !field.current) return;
    field.current.setSelectionRange(place.current, place.current);
    place.current = null;
  });
  const choose = (item: ComposerSuggestion) => {
    if (!word) return;
    // A person or a command goes in with a space after it; an emoji is its glyph alone.
    const words = (word.trigger === ":" ? glyphOf(item) : item.insert) ?? `${word.trigger}${item.label}${word.trigger === ":" ? "" : " "}`;
    const to = word.start + words.length;
    setDraft(draft.slice(0, word.start) + words + draft.slice(at));
    setCaret(to);
    place.current = to;
    onSuggestionSelect?.(item, word.trigger);
  };
  // Only the upload stands in the way: Send stays pressable (aria-disabled), so a press says why it waits.
  const waiting = content && attachmentsLoading && !tooLong && !offline && !disabled && !streaming;
  // An edit emptied of its words: with `onEmptySave` the press goes to the app (which offers to delete the message); without it, refused as before.
  const emptySave = editing && !typed && onEmptySave !== undefined && !disabled && !streaming;

  // Grows with the text: one line to the cap (the browser's `field-sizing` does it where it can; this is the rest), then it scrolls inside.
  useEffect(() => {
    if (field.current) grow(field.current);
  }, [draft, mode, size, inline]);

  // The Stop button goes when the answer ends: focus it had goes to the field, not to the page.
  const wasStreaming = useRef(streaming);
  useEffect(() => {
    if (wasStreaming.current && !streaming && focusDropped()) field.current?.focus({ preventScroll: true });
    wasStreaming.current = streaming;
  }, [streaming]);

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
    // Send waits while a file uploads; a press or Enter in that window says why.
    if (waiting) announce(s("uploadWaiting"));
    if (emptySave) {
      onEmptySave?.();
      return;
    }
    if (!sendable) return;
    const words = draft;
    // Cleared in the same tick as the press, so a double press cannot send twice.
    setDraft("");
    onSend?.(words);
  };
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter that commits an IME composition never sends.
    if (isComposing(e)) return;
    // Right after a `:code:` became its glyph, one Backspace (or Mod+Z) puts the `:code:` back.
    const undo = unswap.current;
    const mod = e.metaKey || e.ctrlKey;
    if (undo && ((e.key === "Backspace" && !mod && !e.altKey && !e.shiftKey) || (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "z"))) {
      unswap.current = null;
      const el = e.currentTarget;
      if (draft === undo.text && el.selectionStart === undo.caret && el.selectionEnd === undo.caret) {
        e.preventDefault();
        setDraft(undo.back);
        setCaret(undo.backCaret);
        place.current = undo.backCaret;
        return;
      }
    }
    // The suggestions take the arrows, Enter, Tab and Escape while they are drawn.
    if (listing && word) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setPick((pick + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
        return;
      }
      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
        e.preventDefault();
        choose(rows[Math.min(pick, rows.length - 1)]!);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setDismissed(word.start);
        return;
      }
    }
    // Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X and Mod+Shift+K format the selection, whatever the toolbar shows; left to the browser when the app takes no formats.
    const format = (e.metaKey || e.ctrlKey) && !e.altKey && onFormat ? FORMAT_KEYS[`${e.shiftKey ? "shift+" : ""}${e.key.toLowerCase()}`] : undefined;
    if (format) {
      e.preventDefault();
      onFormat?.(format, selection());
      return;
    }
    if (e.key === "Escape" && editing) {
      e.preventDefault();
      onCancelEdit?.();
      return;
    }
    if (e.key !== "Enter") return;
    // Mod+Enter always sends; plain Enter only with the Enter-sends setting.
    if (!(e.metaKey || e.ctrlKey) && (sendKey !== "enter" || e.shiftKey)) return;
    e.preventDefault();
    send();
  };
  // The key hint: once something is typed, or from the start with "always"; under the card, or in the action row before Send.
  const hinting = showKeyHint !== false && (typed || showKeyHint === "always");
  const hintBelow = keyHintPlacement === "below";
  const keyHint = hinting && hintBelow && !attachmentsLoading && !offline && !editing;
  const keyHintInRow = hinting && !hintBelow && !attachmentsLoading && !offline && !editing;
  const showBelow = mode === "thread" || (hinting && hintBelow && !offline && !locked) || attachmentsLoading;
  // Focus draws the active edge; editing's coral edge outranks the `focused` drawing but not real focus.
  const classes = composer({ mode, size, inline, focused: inside || (focused && !editing), tooLong, alsoSend: also });
  const extra = classNames ?? {};
  const p = parts(classes, extra);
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
  };
  // The toolbar in `formats`' order: each format once, and a separator only between two buttons.
  const toolbarItems: ComposerFormatItem[] = [];
  for (const item of formats) {
    if (item === "separator" ? toolbarItems.length === 0 || toolbarItems[toolbarItems.length - 1] === "separator" : toolbarItems.includes(item) || !(item in formatTools)) continue;
    toolbarItems.push(item);
  }
  if (toolbarItems[toolbarItems.length - 1] === "separator") toolbarItems.pop();
  const selection = (): ComposerSelection => {
    const el = field.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? start;
    return { start, end, text: draft.slice(start, end) };
  };
  const actionClass = p.action;
  const sendClass = p.send;

  const input = (
    <textarea
      ref={fieldCallback}
      data-slot="composer-input"
      data-af-input
      rows={1}
      value={draft}
      placeholder={placeholder || s("placeholder")}
      aria-label={editing ? s("inputEdit") : mode === "thread" ? s("inputThread") : s("input")}
      disabled={disabled}
      maxLength={maxLength}
      dir="auto"
      aria-autocomplete={listing ? "list" : undefined}
      aria-controls={listing ? listId : undefined}
      aria-activedescendant={listing ? `${listId}-${pick}` : undefined}
      onChange={(e) => {
        const next = e.target.value;
        unswap.current = null;
        setAway(false);
        // The `:` that closes a complete `:code:` the app's `:` rows know puts the glyph in its place (never mid-composition).
        const closed = replaceShortcodes && !(e.nativeEvent as InputEvent).isComposing && asked.current.startsWith(":") ? closedShortcode(draft, next) : null;
        const row = closed && closed.start !== dismissed ? suggestions.find((r) => r.detail === `:${closed.code}:` && glyphOf(r)) : undefined;
        if (closed && row) {
          const glyph = glyphOf(row)!;
          const swapped = next.slice(0, closed.start) + glyph + next.slice(closed.end);
          const to = closed.start + glyph.length;
          setDraft(swapped);
          setCaret(to);
          place.current = to;
          unswap.current = { text: swapped, caret: to, back: next, backCaret: closed.end };
          onSuggestionSelect?.(row, ":");
          return;
        }
        setDraft(next);
        setCaret(e.target.selectionStart);
      }}
      onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
      onKeyDown={keys}
      onFocus={() => {
        setInside(true);
        setAway(false);
      }}
      onBlur={() => {
        setInside(false);
        setAway(true);
      }}
      className={p.input}
    />
  );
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
            <div ref={toolbar.ref} role="toolbar" aria-label={s("formatting")} data-slot="composer-toolbar" onKeyDown={toolbar.onKeyDown} className={p.toolbar}>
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
                    onClick={() => onFormat?.(tool, selection())}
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
                  src={a.src}
                  title={a.title}
                  domain={a.domain}
                  description={a.description}
                  url={a.url}
                  duration={a.duration}
                  onOpen={() => onAttachmentOpen?.(a)}
                  onCancel={() => onAttachmentCancel?.(a)}
                  onRetry={onAttachmentRetry ? () => onAttachmentRetry(a) : undefined}
                  // The attachment's own `status` is the truth: the card does not move to uploading before the app says so.
                  onStatusChange={onAttachmentRetry ? () => {} : undefined}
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
          {attachmentsLoading && (
            <span data-slot="composer-hint" className={p.hint}>
              {s("uploadWaiting")}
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
