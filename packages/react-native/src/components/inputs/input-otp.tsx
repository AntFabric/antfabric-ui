import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Pressable, Text, TextInput, View, type ViewStyle } from "react-native";
import { defineVariants, inputOtpSheet, inputOtpSpec, useControllable } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, phoneVariants as phone, splitType } from "../../lib/utils";
import { useFormField } from "./field";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const inputOtp = defineVariants(inputOtpSpec, { merge: nativeClasses });
const { input: INPUT } = defineVariants(inputOtpSheet, { merge: nativeClasses })();

/** What the cells read from the code: what is typed, how long it is, whether the field has focus and how it is marked. */
interface Code {
  code: string;
  maxLength: number;
  focused: boolean;
  invalid: boolean;
  disabled: boolean;
  testID?: string;
}
const CodeContext = createContext<Code | null>(null);

export interface InputOTPProps extends RootProps<TextInput> {
  /** The groups, separators and cells that draw the code: `InputOTPGroup`s of `InputOTPSlot`s, with an `InputOTPSeparator` between. */
  children?: ReactNode;
  /** How many characters the code has: the number of `InputOTPSlot`s drawn. */
  maxLength: number;
  /** The code typed so far. Left out, the field holds its own. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** The code is complete: every cell is filled. Called with the code. */
  onComplete?: (value: string) => void;
  /** A regular expression every typed or pasted character must match as a whole (`^\\d+$` for digits only). Anything else is refused. */
  pattern?: string;
  /** Which keyboard the phone shows. Default `numeric`. */
  inputMode?: "numeric" | "text" | "tel" | "decimal" | "email" | "search" | "url" | "none";
  /** What the phone's SMS suggestion or a password manager fills in. Default `one-time-code`. */
  autoComplete?: string;
  /** Takes focus when it first appears. */
  autoFocus?: boolean;
  disabled?: boolean;
  /** Draws the danger edge on every cell. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The name a form posts the code under (the web's). */
  name?: string;
  /** The id a `<Label htmlFor>` points at (the web's: the phone's Label cannot point). */
  id?: string;
  /** The accessibility label when no Field names the code. */
  "aria-label"?: string;
  /** Classes over the row of cells, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's InputOTP: the web's parts and names. One hidden `TextInput` lies over the drawn cells, so a tap anywhere on them opens the keyboard,
 * typing, paste, the SMS suggestion and the screen reader all work on one real field, and the cells draw what it holds.
 */
export function InputOTP({
  children,
  maxLength,
  value,
  onValueChange,
  onComplete,
  pattern,
  inputMode = "numeric",
  autoComplete: _autoComplete = "one-time-code",
  autoFocus = false,
  disabled = false,
  invalid = false,
  name: _name,
  id: _id,
  "aria-label": ariaLabel,
  className,
  style,
  testID,
  ...rest
}: InputOTPProps) {
  const form = useFormField();
  const [code = "", setCode] = useControllable(value, onValueChange);
  const [focused, setFocused] = useState(false);
  const field = useRef<TextInput>(null);
  const { "input-otp": rootClass } = inputOtp();
  const bad = invalid || !!form?.invalid;
  const accepts = pattern ? new RegExp(pattern) : null;
  const type = (typed: string) => {
    const next = typed.slice(0, maxLength);
    // A character the pattern refuses is dropped, the code stays as it was.
    if (next && accepts && !accepts.test(next)) return;
    if (next === code) return;
    setCode(next);
    if (next.length === maxLength && code.length < maxLength) onComplete?.(next);
  };
  return (
    <CodeContext.Provider value={{ code, maxLength, focused, invalid: bad, disabled, testID }}>
      {/* The hidden field is invisible (alpha 0), and iOS never hit-tests a view that faint, so a tap lands on the drawn cells: the row focuses the field. */}
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={() => field.current?.focus()}
        testID={partId(testID, "input-otp", "root")}
        {...slotProps("input-otp")}
        className={nativeClasses(phone(rootClass), disabled && "opacity-disabled", className)}
        style={style}
      >
        {children}
        <TextInput
          ref={field}
          testID={partId(testID, "input-otp", "input")}
          {...slotProps("input-otp-input")}
          {...rootProps(rest)}
          value={code}
          onChangeText={type}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={maxLength}
          inputMode={inputMode}
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          autoCorrect={false}
          autoCapitalize="none"
          autoFocus={autoFocus}
          editable={!disabled}
          caretHidden
          accessibilityLabel={rest.accessibilityLabel ?? ariaLabel ?? form?.label ?? undefined}
          accessibilityHint={[form?.hint, rest.accessibilityHint].filter(Boolean).join(". ") || undefined}
          accessibilityState={{ disabled }}
          className={INPUT}
        />
      </Pressable>
    </CodeContext.Provider>
  );
}

function useCode(part: string): Code {
  const code = useContext(CodeContext);
  if (!code) throw new Error(`${part} is drawn inside an InputOTP`);
  return code;
}

export interface InputOTPGroupProps {
  /** The group's `InputOTPSlot`s. */
  children?: ReactNode;
  className?: string;
}

/** Cells side by side: a code of six is two groups of three, or one of six. */
export function InputOTPGroup({ children, className }: InputOTPGroupProps) {
  const { "input-otp-group": groupClass } = inputOtp();
  return (
    <View {...slotProps("input-otp-group")} className={nativeClasses(groupClass, className)}>
      {children}
    </View>
  );
}

export interface InputOTPSlotProps {
  /** Which character of the code this cell shows, from 0. */
  index: number;
  className?: string;
}

/** One cell: its character, or while it is the next to be typed, a caret. The active cell has the selected edge. */
export function InputOTPSlot({ index, className }: InputOTPSlotProps) {
  const { code, maxLength, focused, invalid, disabled, testID } = useCode("InputOTPSlot");
  const { "input-otp-slot": slotClass, "input-otp-caret": caretClass } = inputOtp();
  const split = splitType(phone(slotClass));
  const char = code[index] ?? null;
  // The next cell to be typed, or the last once the code is full.
  const active = focused && !disabled && (index === code.length || (code.length === maxLength && index === maxLength - 1));
  const force = disabled ? "disabled" : active ? "focus-visible" : undefined;
  return (
    <View
      testID={partId(testID, "input-otp", "slot")}
      {...slotProps("input-otp-slot")}
      className={nativeClasses(split.view, invalid && "border-destructive-text focus-visible:border-destructive-text", className)}
      data-af-force={force}
    >
      <Text maxFontSizeMultiplier={fontScale.control} className={split.text} data-af-force={force}>
        {char}
      </Text>
      {active && char === null ? <View {...slotProps("input-otp-caret")} className={phone(caretClass)} /> : null}
    </View>
  );
}

export interface InputOTPSeparatorProps {
  className?: string;
}

/** The dash between two groups. Decorative: a screen reader reads the code, not the dash. */
export function InputOTPSeparator({ className }: InputOTPSeparatorProps) {
  const { "input-otp-separator": separatorClass } = inputOtp();
  return <View {...slotProps("input-otp-separator")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={nativeClasses(separatorClass, className)} />;
}
