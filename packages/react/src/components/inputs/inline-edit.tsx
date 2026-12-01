import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent } from "react";
import { defineVariants, inlineEditSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withClassNames } from "../../lib/class-names";
import { isComposing } from "../../lib/keys";
import { cn } from "../../lib/utils";
import { Input } from "./input";
import { Textarea } from "./textarea";

/** The part names a `classNames` entry is keyed by. */
export type InlineEditSlot = keyof typeof inlineEditSpec.slots;

const inlineEdit = defineVariants(inlineEditSpec, { merge: cn });

export interface InlineEditProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** The saved words. Pass it with `onValueChange` to keep them in the app's state. */
  value?: string;
  /** The words were saved (Enter, or leaving the field), with what they now are, trimmed. Not called when nothing changed. */
  onValueChange?: (value: string) => void;
  /** Whether the field is open. Pass it with `onEditingChange` to open or close it from the app. */
  editing?: boolean;
  /** The field opened (a press on the words) or closed (saved or put back). */
  onEditingChange?: (editing: boolean) => void;
  /** Drawn in place of the words while there are none, and in the empty field: "Add a topic". */
  placeholder?: string;
  /** What the words are, for the accessible name: "Channel topic". */
  label?: string;
  /** Caps the field at this many characters. */
  maxLength?: number;
  /** A field of several lines (a Textarea): Enter saves and Shift+Enter starts a new line. */
  multiline?: boolean;
  /** The words can be read but not opened. */
  disabled?: boolean;
  /** This instance's built-in text (the accessible name). */
  strings?: Partial<KitStrings["inline-edit"]>;
  /** Classes per part (`inline-edit-display`, `inline-edit-text`, `inline-edit-field`), merged over each part's own. */
  classNames?: Partial<Record<InlineEditSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * Words that become a field when pressed: a channel's topic in its header or its details. Enter or leaving the field saves (trimmed, and only
 * when it changed); Escape puts the words back. A keyboard that saved or put back finds focus on the words again.
 *
 *   <InlineEdit label="Channel topic" placeholder="Add a topic" value={topic} onValueChange={setTopic} />
 */
export function InlineEdit({ value, onValueChange, editing, onEditingChange, placeholder = "", label = "", maxLength, multiline = false, disabled = false, strings, classNames, className, style, ...props }: InlineEditProps) {
  const s = useStrings("inline-edit", strings);
  const [current = "", setCurrent] = useControllable(value, onValueChange);
  const [open = false, setOpen] = useControllable(editing, onEditingChange);
  const [draft, setDraft] = useState(current);
  // The draft starts from the saved words each time the field opens, however it was opened.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(current);
  }
  const c = withClassNames(inlineEdit(), classNames);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const words = useRef<HTMLButtonElement>(null);
  // Where focus goes after the next swap: into the field it opened, or back to the words a keyboard saved or put back. Nothing on mount.
  const after = useRef<"field" | "words" | null>(null);
  // The field closed itself: the blur its unmounting may fire saves nothing a second time.
  const closed = useRef(false);

  useEffect(() => {
    const to = after.current;
    after.current = null;
    if (to === "field" && open) {
      field.current?.focus({ preventScroll: true });
      field.current?.select();
    } else if (to === "words" && !open) words.current?.focus({ preventScroll: true });
  }, [open]);

  const start = () => {
    if (disabled) return;
    closed.current = false;
    after.current = "field";
    setOpen(true);
  };
  const finish = (save: boolean, keyboard: boolean) => {
    if (closed.current) return;
    closed.current = true;
    if (save) {
      const next = draft.trim();
      if (next !== current) setCurrent(next);
    }
    if (keyboard) after.current = "words";
    setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isComposing(e)) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      finish(false, true);
    } else if (e.key === "Enter" && !(multiline && e.shiftKey)) {
      e.preventDefault();
      finish(true, true);
    }
  };

  const empty = current === "";
  const shown = empty ? placeholder : current;
  const field_ = {
    ref: field,
    "data-slot": "inline-edit-field",
    value: draft,
    placeholder,
    maxLength,
    "aria-label": label || placeholder || undefined,
    onChange: (e: { currentTarget: { value: string } }) => setDraft(e.currentTarget.value),
    onKeyDown,
    onBlur: () => finish(true, false),
    className: c["inline-edit-field"],
  };

  return (
    <div data-slot="inline-edit" {...props} className={cn(c["inline-edit"], className)} style={style}>
      {open ? (
        multiline ? (
          <Textarea {...field_} rows={3} />
        ) : (
          <Input {...field_} size="md" />
        )
      ) : (
        <button
          ref={words}
          type="button"
          data-slot="inline-edit-display"
          disabled={disabled}
          aria-label={label ? s("named", { label, value: shown || s("empty") }) : undefined}
          onClick={start}
          className={c["inline-edit-display"]}
        >
          <span data-slot="inline-edit-text" data-empty={empty || undefined} data-disabled={disabled || undefined} className={c["inline-edit-text"]}>
            {shown}
          </span>
        </button>
      )}
    </div>
  );
}
