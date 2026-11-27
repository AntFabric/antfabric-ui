import { useState } from "react";
import { TextInput } from "react-native";
import { defineVariants, textareaSpec } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import { useFormField } from "./field";

/** The web's spec, as the phone applies it. The focus ring is the token's shadow as a style (below), not the web's inset ring class. */
const textarea = defineVariants(textareaSpec, { merge: nativeClasses });
const noRing = (classes: string) => classes.split(" ").filter((c) => !c.includes("inset-ring") && !c.startsWith("resize-")).join(" ");

export interface TextareaProps extends RootProps<TextInput> {
  /** An example of the answer, never the instructions. */
  placeholder?: string;
  /** The starting value of an uncontrolled field. Pass `value` and `onChangeText` to control it. */
  defaultValue?: string;
  value?: string;
  /** How many lines tall the field is at least; it grows with what is typed. */
  rows?: number;
  /** Sets the text in the monospace face, for code, JSON and templates. Capitals and autocorrect are off. */
  mono?: boolean;
  /** Caps typing at this many characters. Pair it with a FieldCounter to show the count. */
  maxLength?: number;
  /** Not editable and not announced as editable. Say why next to it. */
  disabled?: boolean;
  /** The text can be read, selected and copied but not changed. */
  readOnly?: boolean;
  /** Paints the edge red, and keeps it red while focused. Inside a Field with an error it is set for you. */
  "aria-invalid"?: boolean;
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Classes over the field, merged over its own. */
  className?: string;
}

/**
 * The phone's Textarea: one multiline `TextInput` drawn as a box from the web's spec. It grows with its text from `rows` lines. Its name is the
 * FieldLabel of the Field around it (the field gives it the label's words), or the `accessibilityLabel` you pass.
 */
export function Textarea({ placeholder = "", defaultValue, value, rows = 4, mono = false, maxLength, disabled = false, readOnly = false, "aria-invalid": invalid, onChangeText, onFocus, onBlur, className, testID, ...rest }: TextareaProps) {
  const { t } = useTheme();
  const f = useFormField();
  const [hasFocus, setFocus] = useState(false);
  const bad = invalid ?? f?.invalid;
  // `rows` lines of the body's line height, plus the field's inset and edge: the least the field is tall. It grows with the text from there.
  const least = t.font.lineHeight.body * rows + 2 * t.space.smMd + 2 * t.border.width.hairline;
  return (
    <TextInput
      testID={partId(testID, "textarea", "root")}
      {...slotProps("textarea")}
      multiline
      numberOfLines={rows}
      textAlignVertical="top"
      value={value}
      defaultValue={defaultValue}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={t.color.text.placeholder}
      accessibilityLabel={f?.label || placeholder || undefined}
      accessibilityState={{ disabled }}
      editable={!disabled && !readOnly}
      maxLength={maxLength && maxLength > 0 ? maxLength : undefined}
      // Code and JSON are typed as they are: no capitals and no autocorrect.
      autoCapitalize={mono ? "none" : undefined}
      autoCorrect={mono ? false : undefined}
      // Entry text grows with the person's text size like reading text; the field's `minHeight` grows with it.
      maxFontSizeMultiplier={fontScale.content}
      onFocus={() => {
        setFocus(true);
        onFocus?.();
      }}
      onBlur={() => {
        setFocus(false);
        onBlur?.();
      }}
      {...rootProps(rest)}
      accessibilityHint={[f?.hint, rest.accessibilityHint].filter(Boolean).join(". ") || undefined}
      data-af-force={disabled ? "disabled" : hasFocus ? "focus-visible" : undefined}
      data-invalid={bad ? "true" : undefined}
      data-readonly={readOnly ? "true" : undefined}
      className={nativeClasses(noRing(textarea({ mono }).textarea), className)}
      // The focus ring is the token's shadow as a style: Uniwind writes `px` inside an `rgba()` shadow, which a device draws as none.
      style={[{ minHeight: least }, hasFocus ? { boxShadow: `inset 0 0 0 1px ${bad ? t.color.text.danger : t.color.border.selected}` } : undefined]}
    />
  );
}
