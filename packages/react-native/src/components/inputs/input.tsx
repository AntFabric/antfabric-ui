import { useState } from "react";
import { TextInput, type TextInputProps } from "react-native";
import { defineVariants, inputSpec } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import { useFormField } from "./field";
import { entry, type InputGroupType } from "./input-group";

/** The web's spec, as the phone applies it. The phone has one field size, the large one. */
const INPUT = defineVariants(inputSpec, { merge: nativeClasses })({ size: "lg" }).input.split(" ").filter((c) => c !== "h-control-input" && !c.includes("inset-ring")).join(" ");

export type InputType = InputGroupType;

export interface InputProps extends RootProps<TextInput> {
  /** What the field holds: it picks the keyboard, turns off capitals and autocorrect for an address, and, for `password`, hides the characters. */
  type?: InputType;
  /** What the system may fill in: email, username, current-password, new-password, one-time-code, tel, off. A new password gets the keyboard's strong-password offer. */
  autoComplete?: string;
  /** Caps typing at this many characters. Pair it with a FieldCounter. */
  maxLength?: number;
  /** An example of the answer, never the instructions. */
  placeholder?: string;
  /** The starting value of an uncontrolled field. Pass `value` and `onChangeText` to control it. */
  defaultValue?: string;
  value?: string;
  /** Not editable and not announced as editable. */
  disabled?: boolean;
  /** The value can be read, selected and copied but not changed. */
  readOnly?: boolean;
  /** Paints the edge red, and keeps it red while focused. Inside a Field with an error it is set for you. */
  "aria-invalid"?: boolean;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Classes over the field, merged over its own. */
  className?: string;
}

/** The bare text field: one `TextInput` drawn as a box. To put an icon, a prefix or a button inside the box, use an InputGroup. */
export function Input({ type = "text", placeholder = "", autoComplete, maxLength, defaultValue, value, disabled = false, readOnly = false, "aria-invalid": invalid, onChangeText, onSubmitEditing, onFocus, onBlur, className, testID, ...rest }: InputProps) {
  const { t } = useTheme();
  const f = useFormField();
  const [hasFocus, setFocus] = useState(false);
  const bad = invalid ?? f?.invalid;
  return (
    <TextInput
      testID={partId(testID, "input", "root")}
      {...slotProps("input")}
      value={value}
      defaultValue={defaultValue}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={t.color.text.placeholder}
      accessibilityLabel={f?.label || placeholder || undefined}
      accessibilityState={{ disabled }}
      editable={!disabled && !readOnly}
      maxLength={maxLength && maxLength > 0 ? maxLength : undefined}
      {...(entry(type, autoComplete) as TextInputProps)}
      returnKeyType={type === "search" ? "search" : onSubmitEditing ? "done" : undefined}
      onSubmitEditing={() => onSubmitEditing?.()}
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
      className={nativeClasses(INPUT, className)}
      // The focus ring is the token's shadow as a style: Uniwind writes `px` inside an `rgba()` shadow, which a device draws as none.
      style={hasFocus ? { boxShadow: `inset 0 0 0 1px ${bad ? t.color.text.danger : t.color.border.selected}` } : undefined}
    />
  );
}
