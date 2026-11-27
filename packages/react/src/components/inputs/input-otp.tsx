import { useContext, type ComponentProps, type ReactNode } from "react";
import { defineVariants, inputOtpSpec, useControllable } from "@antfabric/ui-core";
import { InputOTP as InputOTPPrimitive, InputOTPContext } from "../../primitives/input-otp";
import { cn } from "../../lib/utils";
import { joinIds, useFormField } from "./field";

const inputOtp = defineVariants(inputOtpSpec, { merge: cn });

/**
 * The hidden input covers the cells and is not a part of the spec (the library draws it with inline styles, and its `outline: 0` is why the ring
 * is `!`): while a keyboard has focus in it the whole code is ringed, beside the active cell's edge.
 */
const FOCUS_RING = "rounded-input focus-visible:outline-2! focus-visible:outline-offset-4 focus-visible:outline-ring!";

/** Every prop of an `<input>` passes through to the one hidden field that holds the code; the ones the docs name are spelt out here. */
export interface InputOTPProps extends Omit<ComponentProps<typeof InputOTPPrimitive>, "onChange" | "value" | "children" | "render" | "containerClassName" | "maxLength"> {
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
  /** Which keyboard a touch screen shows. Default `numeric`. */
  inputMode?: "numeric" | "text" | "tel" | "decimal" | "email" | "search" | "url" | "none";
  /** What a password manager or the phone's SMS suggestion fills in. Default `one-time-code`. */
  autoComplete?: string;
  /** Takes focus when it first appears. */
  autoFocus?: boolean;
  disabled?: boolean;
  /** Draws the danger edge on every cell and sets `aria-invalid`. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The name a form posts the code under. */
  name?: string;
  /** The id a `<Label htmlFor>` points at. Inside a Field it is the field's. */
  id?: string;
  /** The accessible name when no `<Label>` names the code. */
  "aria-label"?: string;
  /** Classes over the row of cells, merged over its own. */
  className?: string;
}

/**
 * A code typed one character a cell: a sign-in code, a recovery code. One real `<input>` holds the code, so typing, paste, a password manager's
 * fill, the SMS suggestion and a screen reader all work as on any field; the cells are drawn from it (`input-otp` owns that).
 *
 *   <Label htmlFor="code">Sign-in code</Label>
 *   <InputOTP id="code" maxLength={6} pattern="^\d+$" value={code} onValueChange={setCode} onComplete={verify}>
 *     <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
 *     <InputOTPSeparator />
 *     <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
 *   </InputOTP>
 */
export function InputOTP({
  children,
  maxLength,
  value,
  onValueChange,
  onComplete,
  pattern,
  inputMode = "numeric",
  autoComplete = "one-time-code",
  disabled = false,
  invalid = false,
  className,
  id,
  ...props
}: InputOTPProps) {
  const form = useFormField();
  const [code = "", setCode] = useControllable(value, onValueChange);
  const { "input-otp": rootClass } = inputOtp();
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  const bad = invalid || !!form?.invalid;
  return (
    <InputOTPPrimitive
      maxLength={maxLength}
      className={FOCUS_RING}
      noScriptCSSFallback={null}
      value={code}
      onChange={setCode}
      onComplete={(done: string) => onComplete?.(done)}
      pattern={pattern}
      inputMode={inputMode}
      autoComplete={autoComplete}
      disabled={disabled}
      id={id ?? form?.id}
      aria-labelledby={!named && form ? form.labelId : undefined}
      aria-invalid={bad || undefined}
      aria-required={form?.required || undefined}
      {...props}
      aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
    >
      <div data-slot="input-otp" data-disabled={disabled ? "" : undefined} data-invalid={bad ? "" : undefined} className={cn(rootClass, className)}>
        {children}
      </div>
    </InputOTPPrimitive>
  );
}

/** Every prop of a `<div>` passes through. */
export interface InputOTPGroupProps extends ComponentProps<"div"> {
  /** The group's `InputOTPSlot`s. */
  children?: ReactNode;
  className?: string;
}

/** Cells side by side: a code of six is two groups of three, or one of six. */
export function InputOTPGroup({ className, ...props }: InputOTPGroupProps) {
  const { "input-otp-group": groupClass } = inputOtp();
  return <div data-slot="input-otp-group" className={cn(groupClass, className)} {...props} />;
}

/** Every prop of a `<div>` passes through; the ones the docs name are spelt out here. */
export interface InputOTPSlotProps extends ComponentProps<"div"> {
  /** Which character of the code this cell shows, from 0. */
  index: number;
  className?: string;
}

/** One cell: its character, or while it is the next to be typed, a caret. The active cell has the selected edge. */
export function InputOTPSlot({ index, className, ...props }: InputOTPSlotProps) {
  const { slots } = useContext(InputOTPContext);
  const { char, isActive, hasFakeCaret } = slots[index] ?? { char: null, isActive: false, hasFakeCaret: false };
  const { "input-otp-slot": slotClass, "input-otp-caret": caretClass } = inputOtp();
  return (
    <div data-slot="input-otp-slot" data-active={isActive ? "" : undefined} className={cn(slotClass, className)} {...props}>
      {char}
      <span data-slot="input-otp-caret" data-visible={hasFakeCaret ? "" : undefined} className={caretClass} />
    </div>
  );
}

/** Every prop of a `<div>` passes through. */
export interface InputOTPSeparatorProps extends ComponentProps<"div"> {
  className?: string;
}

/** The dash between two groups. Decorative: a screen reader reads the code, not the dash. */
export function InputOTPSeparator({ className, ...props }: InputOTPSeparatorProps) {
  const { "input-otp-separator": separatorClass } = inputOtp();
  return <div data-slot="input-otp-separator" aria-hidden className={cn(separatorClass, className)} {...props} />;
}
