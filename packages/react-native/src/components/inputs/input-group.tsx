import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import { defineVariants, inputGroupSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/a11y";
import { useTheme } from "../../theme";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { Button, type ButtonProps } from "../actions/button";
import { useFormField } from "./field";

/** How long `copied` stays on before the kit clears it (1.2's TextField). */
const COPIED_MS = 1500;

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). The phone has one field size. */
const group = defineVariants(inputGroupSpec, { merge: nativeClasses });
const { "input-group": BOX, "input-group-input": INPUT, "input-group-icon": ICON, "input-group-text": TEXT, "input-group-addon": ADDON, "input-group-button": BUTTON } = group();

/** The box without its web height: the phone's is a floor (`mobile:min-h-control-input`), and a class's height cannot be unset on React Native Web. */
const BOX_VIEW = BOX.split(" ").filter((c) => c !== "h-control-input" && c !== "h-control-sm" && !c.includes("inset-ring")).join(" ");
/** The addon as 1.2 laid it out: its children stacked (a view's own direction), not in a row. */
const ADDON_VIEW = splitType(ADDON).view.split(" ").filter((c) => c !== "flex-row" && c !== "items-center").join(" ");
/** The input on a phone is a TextInput: no fill and no resize handle to restate. */
const INPUT_VIEW = INPUT.split(" ").filter((c) => c !== "bg-transparent" && c !== "resize-none").join(" ");

/** What the box tells its input: that it has focus (the phone has no `focus-within`, so the box is drawn focused from here). */
const GroupContext = createContext<{ setFocus: (on: boolean) => void } | null>(null);

/** The group's `strings`, for the buttons inside it. */
const StringsContext = createContext<Partial<KitStrings["input-group"]> | undefined>(undefined);

export interface InputGroupProps extends RootProps {
  /** The box's contents, in order: an `<Icon>`, an InputGroupText, an InputGroupInput, an InputGroupAddon. */
  children?: ReactNode;
  /** Draws the focus edge without real focus: for screenshots and a form's jump-to-first-error. Real focus is the input's. */
  focused?: boolean;
  /** Paints the edge red. Left out, the box follows its Field. The phone cannot read its input's state, so say it here. */
  invalid?: boolean;
  /** The muted fill. Left out, the box follows its Field. */
  disabled?: boolean;
  /** The recessed fill. */
  readOnly?: boolean;
  /** Classes over the box, merged over its own. */
  className?: string;
  style?: ViewStyle;
  /** The group's built-in text (what a `copied` button announces) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["input-group"]>;
}

/**
 * A field box that holds an input and the furniture around it. The phone cannot ask what its input is (no `:has()`), so the box takes
 * `invalid`, `disabled` and `readOnly` as props (the Field's `invalid` and `disabled` when it has none), and learns the input's focus
 * from `InputGroupInput`.
 */
export function InputGroup({ focused = false, invalid, disabled, readOnly, className, style, children, testID, strings, ...rest }: InputGroupProps) {
  const f = useFormField();
  const [hasFocus, setFocus] = useState(false);
  const { t } = useTheme();
  const force = focused || hasFocus ? "focus-visible" : undefined;
  const bad = invalid ?? f?.invalid;
  // The focus ring is the token's shadow as a style: Uniwind writes `px` inside an `rgba()` shadow, which a device draws as none.
  const ring = force ? { boxShadow: `inset 0 0 0 1px ${bad ? t.color.text.danger : t.color.border.selected}` } : undefined;
  return (
    <GroupContext.Provider value={{ setFocus }}>
      <StringsContext.Provider value={strings}>
      <PartClasses.Provider value={{ icon: { slot: "input-group-icon", className: ICON, colorClassName: ICON, testID: partId(testID, "input-group", "icon") } }}>
        <View
          testID={partId(testID, "input-group", "root")}
          {...slotProps("input-group")}
          {...rootProps(rest)}
          data-af-force={force}
          data-invalid={invalid ?? f?.invalid ? "true" : undefined}
          data-disabled={disabled ?? f?.disabled ? "true" : undefined}
          data-readonly={readOnly ? "true" : undefined}
          className={nativeClasses(BOX_VIEW, className)}
          style={[ring, style]}
        >
          {children}
        </View>
      </PartClasses.Provider>
      </StringsContext.Provider>
    </GroupContext.Provider>
  );
}

export type InputGroupType = "text" | "email" | "password" | "search" | "tel" | "url" | "number";

/** The phone's keyboard, capitals, autofill and secure entry for what the field holds. */
export function entry(type: InputGroupType, autoComplete?: string): Partial<TextInputProps> {
  const address = type === "email" || type === "url" || type === "password" || type === "tel" || type === "number";
  // The web's autocomplete names, in the phone's.
  const known: Record<string, TextInputProps["autoComplete"]> = { "current-password": "current-password", "new-password": "new-password", email: "email", username: "username", tel: "tel", "one-time-code": "one-time-code", off: "off" };
  return {
    secureTextEntry: type === "password",
    keyboardType: type === "email" ? "email-address" : type === "tel" ? "phone-pad" : type === "url" ? "url" : type === "number" ? "decimal-pad" : "default",
    autoCapitalize: address ? "none" : undefined,
    autoCorrect: address ? false : undefined,
    // A sign-up field (`new-password`) is offered a strong new password, not the saved one.
    textContentType: type === "email" ? "emailAddress" : type === "password" ? (autoComplete === "new-password" ? "newPassword" : "password") : type === "tel" ? "telephoneNumber" : type === "url" ? "URL" : undefined,
    autoComplete: autoComplete ? known[autoComplete] : undefined,
    returnKeyType: type === "search" ? "search" : undefined,
  };
}

export interface InputGroupInputProps extends RootProps<TextInput> {
  /** What the field holds: it picks the keyboard, turns off capitals and autocorrect for an address, and, for `password`, hides the characters. */
  type?: InputGroupType;
  /** An example of the answer, never the instructions. */
  placeholder?: string;
  /** What the phone may fill in: `email`, `username`, `current-password`, `new-password`, `one-time-code`, `tel`, `off`. */
  autoComplete?: string;
  /** Caps typing at this many characters. Pair it with a FieldCounter. */
  maxLength?: number;
  /** The starting value of an uncontrolled field. Pass `value` and `onChangeText` to control it. */
  defaultValue?: string;
  value?: string;
  /** Not editable and not announced as editable. */
  disabled?: boolean;
  /** The value can be read, selected and copied but not changed. */
  readOnly?: boolean;
  /** The text changed. */
  onChangeText?: (text: string) => void;
  /** The keyboard's Return key was pressed. */
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Classes over the input, merged over its own. */
  className?: string;
}

/** The borderless input that fills an InputGroup. Inside a Field it is named by the field's label and read with its hint. */
export function InputGroupInput({ type = "text", placeholder = "", autoComplete, maxLength, defaultValue, value, disabled = false, readOnly = false, onChangeText, onSubmitEditing, onFocus, onBlur, className, testID, ...rest }: InputGroupInputProps) {
  const { t } = useTheme();
  const f = useFormField();
  const g = useContext(GroupContext);
  // The text sits inside the box's edge, one width in from each side.
  const minHeight = t.size.control.input - 2 * t.border.width.hairline;
  return (
    <TextInput
      testID={partId(testID, "input-group", "input")}
      {...slotProps("input-group-input")}
      value={value}
      defaultValue={defaultValue}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={t.color.text.placeholder}
      // Inside a Field its visible label beats the placeholder (WCAG 2.5.3).
      accessibilityLabel={f?.label || placeholder || undefined}
      accessibilityState={{ disabled }}
      editable={!disabled && !readOnly}
      maxLength={maxLength && maxLength > 0 ? maxLength : undefined}
      {...entry(type, autoComplete)}
      returnKeyType={type === "search" ? "search" : onSubmitEditing ? "done" : undefined}
      onSubmitEditing={() => onSubmitEditing?.()}
      // Entry text grows with the person's setting like reading text; the box's `minHeight` grows with it.
      maxFontSizeMultiplier={fontScale.content}
      onFocus={() => {
        g?.setFocus(true);
        onFocus?.();
      }}
      onBlur={() => {
        g?.setFocus(false);
        onBlur?.();
      }}
      {...rootProps(rest)}
      // What is said after the name: the field's description and error, that it is required, then the product's hint.
      accessibilityHint={[f?.hint, rest.accessibilityHint].filter(Boolean).join(". ") || undefined}
      data-af-force={disabled ? "disabled" : undefined}
      // A read-only input is not editable, which Uniwind reads as disabled: its `disabled:` look is for a disabled one.
      className={nativeClasses(readOnly && !disabled ? INPUT_VIEW.split(" ").filter((c) => !c.startsWith("disabled:")).join(" ") : INPUT_VIEW, className)}
      style={{ minHeight }}
    />
  );
}

export interface InputGroupTextProps extends RootProps {
  /** The words that come before the value without being part of it. */
  children?: ReactNode;
  className?: string;
}

/** Text before the value that is not part of it, like the # of a channel name. Hidden from screen readers: the label names the field. */
export function InputGroupText({ className, children, testID }: InputGroupTextProps) {
  return (
    <Text aria-hidden testID={partId(testID, "input-group", "text")} {...slotProps("input-group-text")} className={nativeClasses(TEXT, className)}>
      {children}
    </Text>
  );
}

export interface InputGroupAddonProps extends RootProps {
  /** A control at the end of the box: an InputGroupButton, an icon Button. */
  children?: ReactNode;
  className?: string;
}

/** The end of the box: a control that sits on its inner edge, not behind its padding. */
export function InputGroupAddon({ className, children, testID }: InputGroupAddonProps) {
  return (
    <View testID={partId(testID, "input-group", "addon")} {...slotProps("input-group-addon")} className={nativeClasses(ADDON_VIEW, className)}>
      {/* The group's icon classes are for the icon before the input; a control in the addon (an icon Button, a Button) draws its own icon. */}
      <PartClasses.Provider value={{}}>{children}</PartClasses.Provider>
    </View>
  );
}

export interface InputGroupButtonProps extends ButtonProps {
  /** The words, or an `<Icon>`. */
  children?: ReactNode;
  /** The app's Copy worked: "Copied" is said once and the kit clears it after 1.5s, so the button can swap its own glyph and name meanwhile. */
  copied?: boolean;
  /** The button's name when it differs from its words: `Show password` says what Show shows. */
  "aria-label"?: string;
  /** Classes over the button, merged over its own. */
  className?: string;
}

/** A small ghost Button for an InputGroupAddon: Show, Copy, Clear. */
export function InputGroupButton({ className, "aria-label": label, copied = false, ...props }: InputGroupButtonProps) {
  const strings = useContext(StringsContext);
  const s = useStrings("input-group", strings);
  const [justCopied, setCopied] = useControllable(copied);
  const copiedSaid = s("copied");
  useEffect(() => {
    if (!justCopied) return;
    announce(copiedSaid);
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [justCopied, setCopied, copiedSaid]);
  return <Button variant="ghost" size="sm" accessibilityLabel={label} className={nativeClasses(BUTTON, className)} {...props} />;
}
