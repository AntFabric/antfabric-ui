import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { buttonBadgeClass, composerSpec, defineVariants, formatShortcut, useControllable, useStrings, type Attachment, type IconActionItem, type KitStrings } from "@antfabric/ui-core";
import { useAutoFocus, usePlatform } from "../../platform";
import { Icon } from "../../lib/icon";
import { isComposing } from "../../lib/keys";
import { announce, useAnnounce } from "../../lib/announce";
import { focusDropped } from "../../lib/focus";
import { useRovingKeys } from "../../lib/roving";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Badge } from "../display/badge";
import { Button } from "../actions/button";
import { AttachmentCard } from "./attachment-card";

const composer = defineVariants(composerSpec, { merge: cn });

export type ComposerMode = "default" | "editing" | "thread" | "offline" | "readonly" | "archived";
export type ComposerSendKey = "enter" | "mod-enter";
export type ComposerSize = "default" | "hero";
/** One button of the formatting toolbar, in the toolbar's order. */
export type ComposerFormat = "bold" | "italic" | "underline" | "strikethrough" | "link" | "ordered-list" | "bulleted-list" | "code" | "code-block";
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
  | "composer-spacer"
  | "composer-counter"
  | "composer-send"
  | "composer-footer"
  | "composer-below"
  | "composer-also-send"
  | "composer-also-box"
  | "composer-also-label"
  | "composer-also-tick"
  | "composer-hint";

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
  /** "⇧↵ for a new line" under the field once something is typed. Off, only the upload wait and "Also send to" use that line. */
  keyHint?: boolean;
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
  onSend?: (text: string) => void;
  /** Editing only: Enter or Save with the draft emptied. Given, the press is not refused: the app offers to delete the message instead of saving an empty edit. Left out, an emptied edit is refused and Save stays disabled. */
  onEmptySave?: () => void;
  /** Stop was pressed while `streaming`. */
  onStop?: () => void;
  onCancelEdit?: () => void;
  /** The file picker (multiple). */
  onAttach?: () => void;
  /** The Emoji button was pressed, called with the button: the app opens its picker beside it. */
  onEmoji?: (anchor: HTMLElement) => void;
  /** The Mention button was pressed, called with the button: the app opens its list beside it. */
  onMention?: (anchor: HTMLElement) => void;
  /** The Commands button was pressed, called with the button: the app opens its list beside it. */
  onCommands?: (anchor: HTMLElement) => void;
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
} as const satisfies Record<string, ComposerSlot>;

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
  attach = false,
  emoji = false,
  mention = false,
  commands = false,
  tools = [],
  keyHint: showKeyHint = true,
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
  const sendable = typed && !attachmentsLoading && !tooLong && !offline && !disabled && !streaming;
  // Only the upload stands in the way: Send stays pressable (aria-disabled), so a press says why it waits.
  const waiting = typed && attachmentsLoading && !tooLong && !offline && !disabled && !streaming;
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
  const keyHint = showKeyHint && typed && !attachmentsLoading && !offline && !editing;
  const showBelow = mode === "thread" || (showKeyHint && typed && !offline && !locked) || attachmentsLoading;
  // Focus draws the active edge; editing's coral edge outranks the `focused` drawing but not real focus.
  const classes = composer({ mode, size, inline, focused: inside || (focused && !editing), tooLong, alsoSend: also });
  const extra = classNames ?? {};
  const p = parts(classes, extra);
  // The toolbar's buttons, in its order; "rule" is a divider between groups.
  const formats: (readonly [format: ComposerFormat, icon: string, label: string] | "rule")[] = [
    ["bold", "bold", s("bold")],
    ["italic", "italic", s("italic")],
    ["underline", "underline", s("underline")],
    ["strikethrough", "strikethrough", s("strikethrough")],
    "rule",
    ["link", "link", s("link")],
    "rule",
    ["ordered-list", "list-ordered", s("orderedList")],
    ["bulleted-list", "list", s("bulletedList")],
    "rule",
    ["code", "code", s("code")],
    ["code-block", "square-code", s("codeBlock")],
  ];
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
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={keys}
      onFocus={() => setInside(true)}
      onBlur={() => setInside(false)}
      className={p.input}
    />
  );
  // The tools before the field (the row's start), and the counter and Send after it (its end).
  const start = (
    <>
      {attach && (
        <Button size="icon" variant="ghost" aria-label={s("attach")} onClick={() => onAttach?.()} disabled={offline || disabled} className={actionClass}>
          <Icon name="plus" />
        </Button>
      )}
      {emoji && (
        <Button size="icon" variant="ghost" aria-label={s("emoji")} onClick={(e) => onEmoji?.(e.currentTarget)} disabled={disabled} className={actionClass}>
          <Icon name="smile" />
        </Button>
      )}
      {mention && (
        <Button size="icon" variant="ghost" aria-label={s("mention")} onClick={(e) => onMention?.(e.currentTarget)} disabled={disabled} className={actionClass}>
          <Icon name="at-sign" />
        </Button>
      )}
      {commands && !editing && (
        <Button size="icon" variant="ghost" aria-label={s("commands")} onClick={(e) => onCommands?.(e.currentTarget)} disabled={disabled} className={actionClass}>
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
  const end = (
    <>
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
          {formatting && (
            <div ref={toolbar.ref} role="toolbar" aria-label={s("formatting")} data-slot="composer-toolbar" onKeyDown={toolbar.onKeyDown} className={p.toolbar}>
              {formats.map((tool, i) =>
                tool === "rule" ? (
                  <span key={i} data-slot="composer-toolbar-rule" className={p.toolbarRule} />
                ) : (
                  <Button
                    key={tool[0]}
                    size="icon-sm"
                    variant="ghost"
                    className={p.toolbarButton}
                    aria-label={tool[2]}
                    onClick={() => onFormat?.(tool[0], selection())}
                    disabled={disabled}
                  >
                    <Icon name={tool[1]} />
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
