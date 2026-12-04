import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { KeyboardAvoidingView, PixelRatio, Platform, Pressable, StyleSheet, Text, TextInput, View, type ViewStyle } from "react-native";
import { buttonBadgeClass, composerSheet, composerSpec, defineVariants, useControllable, useStrings, type Attachment, type ComposerSuggestion, type IconActionItem, type KitStrings } from "@antfabric/ui-core";
import { useResolveClassNames, withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { announce, useAnnounce, useBackHandler } from "../../lib/a11y";
import { rootProps, partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Avatar } from "../display/avatar";
import { Badge } from "../display/badge";
import { Button } from "../actions/button";
import { AttachmentCard } from "./attachment-card";

/** The web's spec as the phone applies it, and the phone's own sheet over it (`composerSheet`: the parts whose web classes a view cannot lose). */
const composer = defineVariants(composerSpec, { merge: nativeClasses });
const sheet = defineVariants(composerSheet, { merge: nativeClasses });

/** An Animated view Uniwind reads `className` on. */
const Enter = withUniwind(Entering);

export type ComposerMode = "default" | "editing" | "thread" | "offline" | "readonly" | "archived";
export type { ComposerSuggestion };
/** What opens the suggestions: `@` for the people to mention, `/` for the commands, `:` and two characters for emoji. */
export type ComposerTrigger = "@" | "/" | ":";
export type ComposerSize = "default" | "hero";
/**
 * The selection in the field when Formatting is pressed: `[start, end)` as offsets into `value` (the phone's field holds the markdown
 * itself), and `value.slice(start, end)`. A caret with nothing selected has `start === end` and an empty `text`.
 */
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
  | "composer-cancel"
  | "composer-cancel-text"
  | "composer-offline"
  | "composer-offline-icon"
  | "composer-offline-text"
  | "composer-locked"
  | "composer-locked-icon"
  | "composer-locked-body"
  | "composer-locked-title"
  | "composer-locked-detail"
  | "composer-card"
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
  | "composer-also-label"
  | "composer-also-box"
  | "composer-also-tick"
  | "composer-hint"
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

export interface ComposerProps extends RootProps {
  /** "Message #<channel>", "Message <person>", "Reply…" in a thread. Empty reads strings `placeholder`. */
  placeholder?: string;
  /** The draft. */
  value?: string;
  /** editing: one of your messages. thread: the reply box. offline: sends refused, draft kept. readonly / archived: a notice, no box. */
  mode?: ComposerMode;
  /** default: the chat box. hero: a home screen's big ask box, with the card corner and a taller field. */
  size?: ComposerSize;
  /** One row: the tools, the field and Send side by side, instead of the field over its tools. */
  inline?: boolean;
  /** An answer is being written: Send becomes Stop (`onStop`). */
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
  /** The Formatting button beside Attach. */
  formatting?: boolean;
  /** Attach. Disabled offline. */
  attach?: boolean;
  /** Emoji. */
  emoji?: boolean;
  /** Mention someone. */
  mention?: boolean;
  /** The commands button. Hidden while editing. */
  commands?: boolean;
  /** The mic beside Send. Hidden while editing, disabled offline. */
  record?: boolean;
  /** The product's own tools, drawn as icon buttons after the built-in ones. */
  tools?: IconActionItem[];
  /** The composer takes no input: the field and every tool are disabled. */
  disabled?: boolean;
  /** The most characters the field takes, enforced by the platform. Pair it with `lengthHint` to show how many are left. */
  maxLength?: number;
  /** Focuses the field when the composer mounts (after Reply or Edit opens it). */
  autoFocus?: boolean;
  /** A ref to the text field (`ref` is the root), so the app can focus it or read what it holds. The composer's own focus and autofocus keep working. */
  fieldRef?: Ref<TextInput>;
  /**
   * The composer lifts itself above the keyboard (a `KeyboardAvoidingView`, padding on iOS). Off by default: a screen that already
   * resizes for the keyboard (Android's `adjustResize`, a navigator, a sheet) must not do it twice. Home-indicator spacing is the
   * screen's (`SafeAreaView` or `useSafeAreaInsets` around the composer); the composer adds none of its own.
   */
  avoidKeyboard?: boolean;
  /** Draws the focused edge, as focusing the box does. */
  focused?: boolean;
  /** Whatever the product puts at the bottom of the card, under the tools (a hero box's suggestion chips). */
  footer?: ReactNode;
  /** Called with the draft as it is typed, and with "" when Send clears it. */
  onValueChange?: (value: string) => void;
  /** Called with `alsoSend` as a tap on "Also send to" leaves it. */
  onAlsoSendChange?: (alsoSend: boolean) => void;
  /** Send, or Enter, with words or at least one staged file: the words as typed, which may be "" when only files are staged (the app sends `attachments`). */
  onSend?: (text: string) => void;
  /** Editing only: Enter or Save with the draft emptied. Given, the press is not refused: the app offers to delete the message instead of saving an empty edit. Left out, an emptied edit is refused and Save stays disabled. */
  onEmptySave?: () => void;
  /** Stop was pressed while `streaming`. */
  onStop?: () => void;
  onCancelEdit?: () => void;
  /** The "Add to your message" sheet: Upload File, Upload Image, Take Photo. */
  onAttach?: () => void;
  /** The mic: the app's recorder takes it from here. */
  onRecord?: () => void;
  /** The Emoji button was pressed: the app opens its picker (a phone's is a sheet, so there is no anchor). */
  onEmoji?: () => void;
  /** The Mention button was pressed: the app opens its list. */
  onMention?: () => void;
  onCommands?: () => void;
  /**
   * The Formatting button was pressed, with the field's selection (`start` and `end` are offsets into `value`, `text` the words between). The
   * app wraps those words in the markdown it wants, sets `value`, and may put the selection back through `fieldRef` (`setSelection`). A handler
   * that takes no argument still works.
   */
  onFormatting?: (selection: ComposerSelection) => void;
  /**
   * The rows for what is typed after `@` or `/` at the start of a word, or after `:` once two characters follow it: people, commands, or emoji
   * (`emojiSuggestions(searchEmoji(query, emojis))` from `@antfabric/ui-core`), filtered and ordered by the app. Drawn above the bar while the
   * word is typed; a tap picks one.
   */
  suggestions?: ComposerSuggestion[];
  /** The suggestions list opens with a heading, "People" for `@`, "Commands" for `/` or "Emoji" for `:` (strings `mentionSuggestions`, `commandSuggestions`, `emojiSuggestions`, the list's accessible name), hidden from VoiceOver and TalkBack. Not drawn when the rows carry `group`: each run of rows has its own heading then. */
  suggestionHeading?: boolean;
  /** Typing the `:` that closes a complete `:code:` puts the glyph in its place when the app's `:` rows hold a row whose `detail` is that `:code:` (as `emojiSuggestions` writes it); a code no row holds stays as typed. */
  replaceShortcodes?: boolean;
  /** The word at the caret changed: its trigger and what follows it, or `null` and `""` when no such word is being typed. */
  onSuggestionQueryChange?: (trigger: ComposerTrigger | null, query: string) => void;
  /** A row was picked: the trigger and the typed words were replaced by its `insert` (or the trigger, the label and a space). Also called when a closing `:` put an emoji row's glyph in (`replaceShortcodes`). */
  onSuggestionSelect?: (item: ComposerSuggestion, trigger: ComposerTrigger) => void;
  /** A product tool was pressed. */
  onAction?: (action: IconActionItem) => void;
  /** A staged attachment's card was pressed (the preview). */
  onAttachmentOpen?: (attachment: Attachment) => void;
  /** A staged attachment's remove or cancel was pressed: take it out of `attachments`. */
  onAttachmentCancel?: (attachment: Attachment) => void;
  /** A failed attachment's Retry was pressed: start its upload again. Left out, or for an attachment that is `retryable: false`, its card draws no Retry. */
  onAttachmentRetry?: (attachment: Attachment) => void;
  /** Classes over the root, merged over the composer's own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ComposerSlot, string>>;
  /** This composer's built-in text (its field, tools, notices and hints) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["composer"]>;
  style?: ViewStyle;
}

type Classes = Record<string, string>;
type Extra = Partial<Record<ComposerSlot, string>>;

/** Each part's name in code, and the `data-slot` it draws (a map, so no slot name is written where a class string is read). */
const SLOTS = {
  editBanner: "composer-edit-banner",
  editGlyph: "composer-edit-icon",
  editLabel: "composer-edit-label",
  cancel: "composer-cancel",
  cancelText: "composer-cancel-text",
  offline: "composer-offline",
  offlineGlyph: "composer-offline-icon",
  offlineText: "composer-offline-text",
  locked: "composer-locked",
  lockedGlyph: "composer-locked-icon",
  lockedBody: "composer-locked-body",
  lockedTitle: "composer-locked-title",
  lockedDetail: "composer-locked-detail",
  card: "composer-card",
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
  alsoLabel: "composer-also-label",
  alsoBox: "composer-also-box",
  alsoTick: "composer-also-tick",
  hint: "composer-hint",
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

/** Whether a word that starts with `@` or `/` begins at `start` (at the start of the draft or after a space). */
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
 * closing `:` ends, and the code. Read from the text alone, since a phone reports the caret on its own schedule.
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

/** A part's classes as the phone applies them: its spec's, then the product's `classNames`. */
const parts = (classes: Classes, extra: Extra) => Object.fromEntries(Object.entries(SLOTS).map(([part, slot]) => [part, nativeClasses(classes[slot], extra[slot])])) as Record<keyof typeof SLOTS, string>;
type Parts = ReturnType<typeof parts>;

function CancelEdit({ onPress, p, strings, testID }: Pick<ComposerProps, "strings" | "testID"> & { onPress: () => void; p: Parts }) {
  const str = useStrings("composer", strings);
  const press = usePress();
  return (
    <Pressable
      testID={partId(testID, "composer", "cancel")}
      {...slotProps("composer-cancel")}
      accessibilityRole="button"
      accessibilityLabel={str("cancelEdit")}
      onPress={() => onPress()}
      {...press.handlers}
      data-af-force={press.pressed ? "active" : undefined}
      className={p.cancel}
    >
      <Text testID={partId(testID, "composer", "cancelText")} {...slotProps("composer-cancel-text")} className={p.cancelText}>
        {str("cancel")}
      </Text>
    </Pressable>
  );
}

function AlsoSend({
  on,
  to,
  onToggle,
  p,
  strings,
  testID,
}: Pick<ComposerProps, "strings" | "testID"> & { on: boolean; to: string; onToggle: () => void; p: Parts }) {
  const { t } = useTheme();
  const str = useStrings("composer", strings);
  const press = usePress();
  const root = splitType(p.alsoSend);
  const box = p.alsoBox;
  return (
    <Pressable
      testID={partId(testID, "composer", "alsoSend")}
      {...slotProps("composer-also-send")}
      accessibilityRole="checkbox"
      accessibilityLabel={str("alsoSendTo", { to })}
      accessibilityState={{ checked: on }}
      onPress={() => onToggle()}
      {...press.handlers}
      className={root.view}
      style={press.focused ? shadowStyle(t, "focus") : undefined}
    >
      <View testID={partId(testID, "composer", "alsoBox")} {...slotProps("composer-also-box")} className={splitType(box).view}>
        {on ? (
          <Enter motion="pop">
            <PartClasses.Provider
              value={{ icon: { slot: "composer-also-tick", className: p.alsoTick, colorClassName: box, testID: partId(testID, "composer", "alsoTick"), size: undefined } }}
            >
              <Icon name="check" />
            </PartClasses.Provider>
          </Enter>
        ) : null}
      </View>
      <Text numberOfLines={1} {...slotProps("composer-also-label")} className={nativeClasses(root.text, p.alsoLabel)}>
        {str.parts("alsoSendTo", { to })}
      </Text>
    </Pressable>
  );
}

export function Composer({
  placeholder = "",
  value,
  mode = "default",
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
  attach = false,
  emoji = false,
  mention = false,
  commands = false,
  record = false,
  tools = [],
  focused = false,
  disabled = false,
  maxLength,
  autoFocus = false,
  fieldRef,
  avoidKeyboard = false,
  footer,
  onValueChange,
  onAlsoSendChange,
  onSend,
  onEmptySave,
  onStop,
  onCancelEdit,
  onAttach,
  onRecord,
  onEmoji,
  onMention,
  onCommands,
  onFormatting,
  suggestions = [],
  suggestionHeading = false,
  replaceShortcodes = true,
  onSuggestionQueryChange,
  onSuggestionSelect,
  onAction,
  onAttachmentOpen,
  onAttachmentCancel,
  onAttachmentRetry,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: ComposerProps) {
  const { t } = useTheme();
  const str = useStrings("composer", strings);
  const [draft = "", setDraft] = useControllable(value, onValueChange);
  const [also = false, setAlso] = useControllable(alsoSend, onAlsoSendChange);
  const [inside, setInside] = useState(false);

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
  const held = failed ? (attachments.some((a) => a.status === "failed" && retries(a)) ? str("uploadFailed") : str("uploadFailedRemove")) : str("uploadWaiting");
  const sendable = content && !attachmentsLoading && !failed && !tooLong && !offline && !disabled && !streaming;
  // The suggestions: the word at the caret (the end of the draft until the field reports a caret), unless back closed them for that word or
  // focus has left the field.
  const [caret, setCaret] = useState<number | null>(null);
  // The far end of the selection (equal to the caret when nothing is selected), for Formatting.
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [away, setAway] = useState(false);
  const [dismissed, setDismissed] = useState<number | null>(null);
  // A dismissal lasts as long as the word it closed: once no `@` or `/` word starts there, a new one typed at that place opens the list again.
  if (dismissed !== null && !triggerAt(draft, dismissed)) setDismissed(null);
  const at = Math.min(caret ?? draft.length, draft.length);
  const found = locked || disabled ? null : wordAt(draft, at);
  const word = found && found.start !== dismissed ? found : null;
  const rows = word && !away ? suggestions : [];
  const listing = rows.length > 0;
  const asked = useRef("");
  useEffect(() => {
    const now = word ? `${word.trigger}${word.query}` : "";
    if (now === asked.current) return;
    asked.current = now;
    onSuggestionQueryChange?.(word?.trigger ?? null, word?.query ?? "");
  });
  useAnnounce(listing && str("suggestionCount", { count: rows.length }));
  const listName = word?.trigger === "@" ? str("mentionSuggestions") : word?.trigger === "/" ? str("commandSuggestions") : str("emojiSuggestions");
  // Android's back closes the suggestions for that word before it does anything else.
  useBackHandler(() => word && setDismissed(word.start), listing);
  const choose = (item: ComposerSuggestion) => {
    if (!word) return;
    // A person or a command goes in with a space after it; an emoji is its glyph alone.
    const words = (word.trigger === ":" ? glyphOf(item) : item.insert) ?? `${word.trigger}${item.label}${word.trigger === ":" ? "" : " "}`;
    setDraft(draft.slice(0, word.start) + words + draft.slice(at));
    setCaret(word.start + words.length);
    onSuggestionSelect?.(item, word.trigger);
  };
  // Only the upload, or a failed file, stands in the way: Send stays pressable, so a tap says why it waits.
  const waiting = content && (attachmentsLoading || failed) && !tooLong && !offline && !disabled && !streaming;
  // An edit emptied of its words: with `onEmptySave` the press goes to the app (which offers to delete the message); without it, refused as before.
  const emptySave = editing && !typed && onEmptySave !== undefined && !disabled && !streaming;
  // The counter is read at a few thresholds (100, 50, 10 left, then over), not on every keystroke.
  const left = /\d/.test(lengthHint) ? Number(lengthHint.replace(/[^\d]/g, "")) : null;
  const bucket = tooLong ? "over" : left === null ? "none" : left <= 10 ? "10" : left <= 50 ? "50" : left <= 100 ? "100" : "none";
  const lastBucket = useRef(bucket);
  useEffect(() => {
    if (lastBucket.current === bucket) return;
    lastBucket.current = bucket;
    if (bucket !== "none" && lengthHint) announce(lengthHint);
  }, [bucket, lengthHint]);

  const focus = inside || focused;
  const web = composer({ mode, size, inline, focused: focus, tooLong, alsoSend: also });
  const own = sheet({ size, inline, tooLong, alsoSend: also });
  // The phone's classes: its sheet's where it has one, else the web spec's.
  const classes: Classes = { ...web, ...own };
  const extra = classNames ?? {};
  const p = parts(classes, extra);
  // The field grows with Dynamic Type, within the platform's own cap, so a large size is not clipped to two lines: its classes say the floor, the cap and the line, scaled here.
  const scale = Math.min(PixelRatio.getFontScale(), fontScale.content);
  const base = StyleSheet.flatten(useResolveClassNames(p.input)) as ViewStyle & { lineHeight?: number };
  const grown = { minHeight: (base.minHeight as number) * scale, maxHeight: (base.maxHeight as number) * scale, lineHeight: (base.lineHeight as number) * scale };

  // Going offline, or the channel locking, while the composer is on screen is said; the line itself is plain text.
  useAnnounce(offline && str("offline"));
  useAnnounce(locked && (mode === "archived" ? str("archivedTitle") : str("readonlyTitle")));
  const send = () => {
    // Send waits while a file uploads or a staged file has failed; a tap in that window says why (iOS has no live region for the hint), and the draft stays.
    if (waiting) announce(held);
    if (emptySave) {
      onEmptySave?.();
      return;
    }
    if (!sendable) return;
    const words = draft;
    // Cleared in the same tick as the tap, so a double tap cannot send twice.
    setDraft("");
    onSend?.(words);
  };
  const part = (name: string) => partId(testID, "composer", name);
  const actionClass = p.action;
  const sendClass = p.send;
  const banner = splitType(p.editBanner);
  const offlineBox = splitType(p.offline);
  const lockedIcon = splitType(p.lockedGlyph);

  const input = (
    <TextInput
      ref={fieldRef}
      multiline
      value={draft}
      placeholder={placeholder || str("placeholder")}
      testID={part("input")}
      {...slotProps("composer-input")}
      placeholderTextColor={t.color.text.placeholder}
      editable={!disabled}
      maxLength={maxLength}
      autoFocus={autoFocus}
      accessibilityLabel={editing ? str("inputEdit") : mode === "thread" ? str("inputThread") : str("input")}
      accessibilityHint={placeholder || str("placeholder")}
      onChangeText={(v) => {
        setAway(false);
        // The `:` that closes a complete `:code:` the app's `:` rows know puts the glyph in its place.
        const closed = replaceShortcodes && asked.current.startsWith(":") ? closedShortcode(draft, v) : null;
        const row = closed && closed.start !== dismissed ? suggestions.find((r) => r.detail === `:${closed.code}:` && glyphOf(r)) : undefined;
        if (closed && row) {
          const glyph = glyphOf(row)!;
          setDraft(v.slice(0, closed.start) + glyph + v.slice(closed.end));
          setCaret(closed.start + glyph.length);
          onSuggestionSelect?.(row, ":");
          return;
        }
        setDraft(v);
      }}
      onSelectionChange={(e) => {
        setCaret(e.nativeEvent.selection.start);
        setSelectionEnd(e.nativeEvent.selection.end);
      }}
      onFocus={() => {
        setInside(true);
        setAway(false);
      }}
      onBlur={() => {
        setInside(false);
        setAway(true);
      }}
      className={p.input}
      style={[grown, inline ? { flex: 1, minWidth: 0 } : { width: "100%" }]}
    />
  );
  // Attach, then the rest of the tools in one group a product can style as one (`composer-tool-group`).
  const grouped = formatting || emoji || mention || (commands && !editing) || tools.length > 0;
  const group = (
    <>
      {formatting ? (
        <Button size="icon" variant="ghost" accessibilityLabel={str("formatting")} onPress={() => {
            // The field's selection as offsets into the draft, clamped to it (the field reports on its own schedule); the end of the draft until it reports one.
            const start = Math.min(caret ?? draft.length, draft.length);
            const end = Math.max(start, Math.min(selectionEnd ?? start, draft.length));
            onFormatting?.({ start, end, text: draft.slice(start, end) });
          }} disabled={disabled} className={actionClass}>
          <Icon name="type" />
        </Button>
      ) : null}
      {emoji ? (
        <Button size="icon" variant="ghost" accessibilityLabel={str("emojiPhone")} onPress={() => onEmoji?.()} disabled={disabled} className={actionClass}>
          <Icon name="smile" />
        </Button>
      ) : null}
      {mention ? (
        <Button
          size="icon"
          variant="ghost"
          accessibilityLabel={str("mention")}
          onPress={() => {
            // The button asks for the list again: a word back closed opens it once more.
            setDismissed(null);
            onMention?.();
          }}
          disabled={disabled}
          className={actionClass}
        >
          <Icon name="at-sign" />
        </Button>
      ) : null}
      {commands && !editing ? (
        <Button
          size="icon"
          variant="ghost"
          accessibilityLabel={str("commandsPhone")}
          onPress={() => {
            setDismissed(null);
            onCommands?.();
          }}
          disabled={disabled}
          className={actionClass}
        >
          <Icon name="slash" />
        </Button>
      ) : null}
      {tools.map((a) => (
        <Button
          key={a.key}
          size="icon"
          variant="ghost"
          accessibilityLabel={a.badge ? str("labelWithUnread", { label: a.label, count: a.badge }) : a.label}
          onPress={() => onAction?.(a)}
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
      {attach ? (
        <Button size="icon" variant="ghost" accessibilityLabel={str("attachPhone")} onPress={() => onAttach?.()} disabled={offline || disabled} className={actionClass}>
          <Icon name="plus" />
        </Button>
      ) : null}
      {grouped ? (
        <View testID={part("toolGroup")} {...slotProps("composer-tool-group")} className={p.toolGroup}>
          {group}
        </View>
      ) : null}
    </>
  );
  const end = (
    <>
      {lengthHint ? (
        <Text testID={part("counter")} {...slotProps("composer-counter")} accessibilityElementsHidden importantForAccessibility="no" className={p.counter}>
          {lengthHint}
        </Text>
      ) : null}
      {record && !editing && !streaming ? (
        <Button size="icon" variant="ghost" accessibilityLabel={str("record")} onPress={() => onRecord?.()} disabled={offline || disabled} className={actionClass}>
          <Icon name="mic" />
        </Button>
      ) : null}
      {streaming ? (
        <Button size="icon" variant="primary" accessibilityLabel={str("stop")} onPress={() => onStop?.()} className={sendClass}>
          <Icon name="square" />
        </Button>
      ) : (
        <Button
          size="icon"
          variant={sendable || emptySave ? "primary" : "ghost"}
          accessibilityLabel={editing ? str("save") : str("sendMessage")}
          onPress={send}
          disabled={!sendable && !waiting && !emptySave}
          className={sendClass}
        >
          <Icon name={editing ? "check" : "send"} />
        </Button>
      )}
    </>
  );

  // With any `group` on the rows, a run of rows with the same group is one menu under its heading (the list's own heading is not drawn).
  const runs = rows.some((r) => r.group)
    ? rows.reduce<{ heading?: string; rows: ComposerSuggestion[] }[]>((all, item) => {
        const last = all[all.length - 1];
        if (last && last.heading === item.group) last.rows.push(item);
        else all.push({ heading: item.group, rows: [item] });
        return all;
      }, [])
    : null;
  const suggestionRow = (item: ComposerSuggestion) => (
    <Pressable key={item.key} testID={part(`suggestion.${item.key}`)} {...slotProps("composer-suggestion")} accessibilityRole="menuitem" onPress={() => choose(item)} className={p.suggestion}>
      {item.person ? (
        <View {...slotProps("composer-suggestion-avatar")} className={p.suggestionAvatar}>
          <Avatar
            name={item.person.name}
            src={item.person.src ?? ""}
            identity={item.person.identity ?? "indigo"}
            presence={item.person.presence ?? "none"}
            agent={item.person.agent ?? false}
            size="xs"
            decorative
          />
        </View>
      ) : item.emoji ? (
        <Text
          {...slotProps("composer-suggestion-emoji")}
          accessibilityElementsHidden
          importantForAccessibility="no"
          maxFontSizeMultiplier={fontScale.content}
          className={p.suggestionEmoji}
        >
          {item.emoji}
        </Text>
      ) : item.icon ? (
        <PartClasses.Provider value={{ icon: { slot: "composer-suggestion-icon", className: splitType(p.suggestionGlyph).view, colorClassName: splitType(p.suggestionGlyph).text } }}>
          <Icon name={item.icon} />
        </PartClasses.Provider>
      ) : null}
      <Text {...slotProps("composer-suggestion-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p.suggestionLabel}>
        {word?.trigger === "/" ? `${word?.trigger}${item.label}` : item.label}
      </Text>
      {item.args ? (
        <Text {...slotProps("composer-suggestion-args")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p.suggestionArgs}>
          {item.args}
        </Text>
      ) : null}
      {item.detail ? (
        <Text {...slotProps("composer-suggestion-detail")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p.suggestionDetail}>
          {item.detail}
        </Text>
      ) : null}
      {item.tag ? (
        <Text {...slotProps("composer-suggestion-tag")} maxFontSizeMultiplier={fontScale.chrome} className={p.suggestionTag}>
          {item.tag}
        </Text>
      ) : null}
    </Pressable>
  );
  const body = (
    <View {...rootProps(rest)} testID={part("root")} {...slotProps("composer")} className={nativeClasses(splitType(classes.composer ?? "").view, className)} style={style}>
      {editing ? (
        <Enter motion="rise" testID={part("editBanner")} {...slotProps("composer-edit-banner")} className={banner.view}>
          <PartClasses.Provider value={{ icon: { slot: "composer-edit-icon", className: p.editGlyph, colorClassName: p.editBanner, testID: part("editIcon") } }}>
            <Icon name="pencil" />
          </PartClasses.Provider>
          <Text testID={part("editLabel")} {...slotProps("composer-edit-label")} className={p.editLabel}>
            {str("editing")}
          </Text>
          <CancelEdit onPress={() => onCancelEdit?.()} p={p} strings={strings} testID={testID} />
        </Enter>
      ) : null}
      {offline ? (
        <Enter motion="rise" testID={part("offline")} {...slotProps("composer-offline")} className={offlineBox.view}>
          <PartClasses.Provider value={{ icon: { slot: "composer-offline-icon", className: p.offlineGlyph, colorClassName: p.offlineGlyph, testID: part("offlineIcon") } }}>
            <Icon name="wifi-off" />
          </PartClasses.Provider>
          <Text {...slotProps("composer-offline-text")} className={nativeClasses(offlineBox.text, p.offlineText)}>
            {str("offline")}
          </Text>
        </Enter>
      ) : null}
      {locked ? (
        <View testID={part("locked")} {...slotProps("composer-locked")} accessible accessibilityRole="summary" className={p.locked}>
          <PartClasses.Provider value={{ icon: { slot: "composer-locked-icon", className: lockedIcon.view, colorClassName: lockedIcon.text, testID: part("lockedIcon") } }}>
            <Icon name={mode === "archived" ? "archive" : "lock"} />
          </PartClasses.Provider>
          <View {...slotProps("composer-locked-body")} className={p.lockedBody}>
            <Text testID={part("lockedTitle")} {...slotProps("composer-locked-title")} className={p.lockedTitle}>
              {mode === "archived" ? str("archivedTitle") : str("readonlyTitle")}
            </Text>
            <Text testID={part("lockedDetail")} {...slotProps("composer-locked-detail")} className={p.lockedDetail}>
              {mode === "archived" ? str("archivedDetail") : str("readonlyDetail")}
            </Text>
          </View>
        </View>
      ) : null}
      {listing && word ? (
        <View testID={part("suggestions")} {...slotProps("composer-suggestions")} accessibilityRole="menu" accessibilityLabel={listName} className={p.suggestions} style={shadowStyle(t, "menu")}>
          {runs ? (
            runs.map((run, r) => {
              const items = run.rows.map((item) => suggestionRow(item));
              return run.heading ? (
                <View key={r} accessibilityRole="menu" accessibilityLabel={run.heading}>
                  <Text
                    testID={part(`suggestionsHeading.${r}`)}
                    {...slotProps("composer-suggestions-heading")}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    numberOfLines={1}
                    maxFontSizeMultiplier={fontScale.chrome}
                    className={p.suggestionsHeading}
                  >
                    {run.heading}
                  </Text>
                  {items}
                </View>
              ) : (
                items
              );
            })
          ) : (
            <>
            {suggestionHeading ? (
              <Text
                testID={part("suggestionsHeading")}
                {...slotProps("composer-suggestions-heading")}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                numberOfLines={1}
                maxFontSizeMultiplier={fontScale.chrome}
                className={p.suggestionsHeading}
              >
                {listName}
              </Text>
            ) : null}
              {rows.map((item) => suggestionRow(item))}
            </>
          )}
        </View>
      ) : null}
      {!locked ? (
        <View testID={part("card")} {...slotProps("composer-card")} className={p.card} style={shadowStyle(t, "hairline")}>
          {attachments.length > 0 ? (
            <View accessibilityLabel={str("attachedFiles")} {...slotProps("composer-staged")} className={p.staged}>
              {attachments.map((a, i) => (
                <AttachmentCard
                  key={a.key ?? `${a.name ?? a.url ?? ""}-${i}`}
                  compact
                  // The tray's cards fill its width, as the row they sit in does: a chip stops at its own measure only on the web.
                  className="mobile:w-full"
                  classNames={{ "attachment-card-chip": "mobile:w-full" }}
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
            </View>
          ) : null}
          {inline ? (
            <View {...slotProps("composer-field")} className={p.field}>
              {start}
              {input}
              {end}
            </View>
          ) : (
            <>
              {input}
              <View {...slotProps("composer-actions")} className={p.actions}>
                {start}
                <View {...slotProps("composer-spacer")} className={p.spacer} />
                {end}
              </View>
            </>
          )}
          {footer ? (
            <View {...slotProps("composer-footer")} className={p.footer}>
              {footer}
            </View>
          ) : null}
        </View>
      ) : null}
      {mode === "thread" || attachmentsLoading || failed ? (
        <View {...slotProps("composer-below")} className={p.below}>
          {mode === "thread" ? <AlsoSend on={also} to={alsoSendTo || str("conversation")} onToggle={() => setAlso(!also)} p={p} strings={strings} testID={testID} /> : null}
          {attachmentsLoading || failed ? (
            <Text testID={part("hint")} {...slotProps("composer-hint")} className={p.hint}>
              {held}
            </Text>
          ) : null}
          <View {...slotProps("composer-spacer")} className={p.spacer} />
        </View>
      ) : null}
    </View>
  );
  return avoidKeyboard ? <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>{body}</KeyboardAvoidingView> : body;
}
