import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View, type TextInput, type ViewStyle } from "react-native";
import { defineVariants, inlineEditPhone, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useBackHandler } from "../../lib/a11y";
import { withClassNames } from "../../lib/class-names";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import { Input } from "./input";
import { Textarea } from "./textarea";

/** The part names a `classNames` entry is keyed by. */
export type InlineEditSlot = keyof typeof inlineEditPhone.slots;

const inlineEdit = defineVariants(inlineEditPhone, { merge: nativeClasses });

export interface InlineEditProps extends RootProps {
  /** The saved words. Pass it with `onValueChange` to keep them in the app's state. */
  value?: string;
  /** The words were saved (Done, or leaving the field), with what they now are, trimmed. Not called when nothing changed. */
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
  /** A field of several lines (a Textarea): Return starts a new line and leaving the field saves. */
  multiline?: boolean;
  /** The words can be read but not opened. */
  disabled?: boolean;
  /** This instance's built-in text (the accessible name). */
  strings?: Partial<KitStrings["inline-edit"]>;
  /** Classes per part (`inline-edit-display`, `inline-edit-text`, `inline-edit-field`), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<InlineEditSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's InlineEdit: the words in a Pressable, then the kit's Input (Done saves) or Textarea; leaving the field saves, and Android's back
 * puts the words back.
 */
export function InlineEdit({ value, onValueChange, editing, onEditingChange, placeholder = "", label = "", maxLength, multiline = false, disabled = false, strings, classNames, className, style, testID, ...rest }: InlineEditProps) {
  const str = useStrings("inline-edit", strings);
  const [current = "", setCurrent] = useControllable(value, onValueChange);
  const [open = false, setOpen] = useControllable(editing, onEditingChange);
  const [draft, setDraft] = useState(current);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(current);
  }
  const c = withClassNames(inlineEdit(), classNames);
  const press = usePress({ disabled });
  const field = useRef<TextInput>(null);
  const opened = useRef(false);
  const closed = useRef(false);

  // The field takes focus when a press opened it (not when the app mounts it open), so the keyboard comes up.
  useEffect(() => {
    if (open && opened.current) field.current?.focus();
    opened.current = false;
  }, [open]);

  const start = () => {
    if (press.disabled) return;
    closed.current = false;
    opened.current = true;
    setOpen(true);
  };
  const finish = (save: boolean) => {
    if (closed.current) return;
    closed.current = true;
    if (save) {
      const next = draft.trim();
      if (next !== current) setCurrent(next);
    }
    setOpen(false);
  };
  useBackHandler(() => finish(false), open);

  const empty = current === "";
  const shown = empty ? placeholder : current;
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;

  return (
    <View testID={partId(testID, "inline-edit", "root")} {...slotProps("inline-edit")} {...rootProps(rest)} className={nativeClasses(c["inline-edit"], className)} style={style}>
      {open ? (
        multiline ? (
          <Textarea ref={field} testID={partId(testID, "inline-edit", "field")} value={draft} placeholder={placeholder} maxLength={maxLength} rows={3} accessibilityLabel={label || placeholder || undefined} onChangeText={setDraft} onBlur={() => finish(true)} className={c["inline-edit-field"]} />
        ) : (
          <Input ref={field} testID={partId(testID, "inline-edit", "field")} value={draft} placeholder={placeholder} maxLength={maxLength} accessibilityLabel={label || placeholder || undefined} onChangeText={setDraft} onSubmitEditing={() => finish(true)} onBlur={() => finish(true)} className={c["inline-edit-field"]} />
        )
      ) : (
        <Pressable
          testID={partId(testID, "inline-edit", "display")}
          {...slotProps("inline-edit-display")}
          accessibilityRole="button"
          accessibilityLabel={label ? str("named", { label, value: shown || str("empty") }) : undefined}
          accessibilityState={{ disabled: press.disabled }}
          disabled={press.disabled}
          {...press.handlers}
          onPress={start}
          data-af-force={force}
          className={c["inline-edit-display"]}
        >
          <Text {...slotProps("inline-edit-text")} maxFontSizeMultiplier={fontScale.content} data-empty={empty ? "true" : undefined} data-disabled={press.disabled ? "true" : undefined} className={c["inline-edit-text"]}>
            {shown}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
