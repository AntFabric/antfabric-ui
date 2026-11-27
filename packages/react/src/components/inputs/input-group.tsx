import { createContext, useContext, useEffect, type ComponentProps, type ReactNode } from "react";
import { defineVariants, inputGroupSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/announce";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../actions/button";
import { joinIds, useFormField } from "./field";

/** How long `copied` stays on before the kit clears it (1.2's TextField). */
const COPIED_MS = 1500;

export type InputGroupSize = "lg" | "sm";

const group = defineVariants(inputGroupSpec, { merge: cn });
type Classes = ReturnType<typeof group>;

/** The size's classes for the parts inside a group, so an input or a prefix is as large as the box it is in. */
const GroupContext = createContext<Classes | null>(null);
const useClasses = (): Classes => useContext(GroupContext) ?? group();

/** A forced state by the name the variants match (`hover:`, `focus-within:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The group's `strings`, for the buttons inside it. */
const StringsContext = createContext<Partial<KitStrings["input-group"]> | undefined>(undefined);

export interface InputGroupProps extends ComponentProps<"div"> {
  /** The box's contents, in order: an `<Icon>`, an InputGroupText, an InputGroupInput, an InputGroupAddon. */
  children?: ReactNode;
  /** lg is the 44px dialog and wizard field. sm is the 32px toolbar field. The phone has one 48pt field. */
  size?: InputGroupSize;
  /** Draws the focus edge without real focus: for screenshots and a form's jump-to-first-error. Real focus is the input's. */
  focused?: boolean;
  /** Paints the edge red. Left out, the box follows its Field. On the web it also reads `aria-invalid` on the input; the phone cannot, so say it here. */
  invalid?: boolean;
  /** The muted fill. Left out, the box follows its Field. On the web it also reads the input's `disabled`; the phone cannot. */
  disabled?: boolean;
  /** The recessed fill. On the web the box also reads the input's `readOnly`; the phone cannot. */
  readOnly?: boolean;
  /** Classes over the box, merged over its own. */
  className?: string;
  /** The group's built-in text (what a `copied` button announces) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["input-group"]>;
}

/**
 * A field box that holds an input and the furniture around it: an `<Icon>` before it, a prefix, a control at its end. The box draws the edge
 * and the ring for what is inside it: focus, an invalid, read-only or disabled input.
 *
 *   <InputGroup>
 *     <Icon name="mail" />
 *     <InputGroupInput type="email" placeholder="name@company.com" />
 *   </InputGroup>
 */
export function InputGroup({ size = "lg", focused = false, invalid, disabled, readOnly, className, children, strings, ...props }: InputGroupProps) {
  const f = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself when it is that one.
  const forced = useForcedState();
  const classes = group({ size });
  const { "input-group": root, "input-group-icon": iconClass } = classes;
  const force = [focused && "focus-visible", forced && FORCE[forced]].filter(Boolean).join(" ");
  return (
    <GroupContext.Provider value={classes}>
      <StringsContext.Provider value={strings}>
      <PartClasses.Provider value={{ icon: { slot: "input-group-icon", className: iconClass } }}>
        <div
          data-slot="input-group"
          data-af-force={force || undefined}
          data-invalid={invalid ?? f?.invalid ? "true" : undefined}
          data-disabled={disabled ?? f?.disabled ? "true" : undefined}
          data-readonly={readOnly ? "true" : undefined}
          className={cn(root, className)}
          {...props}
        >
          {children}
        </div>
      </PartClasses.Provider>
      </StringsContext.Provider>
    </GroupContext.Provider>
  );
}

export interface InputGroupInputProps extends ComponentProps<"input"> {
  /** What the field holds: it picks the keyboard on a phone, what a browser autofills and, for `password`, hides the characters. */
  type?: ComponentProps<"input">["type"];
  /** An example of the answer, never the instructions. */
  placeholder?: string;
  /** What the browser may fill in: `email`, `username`, `current-password`, `new-password`, `one-time-code`, `tel`, `off`. */
  autoComplete?: string;
  /** Caps typing at this many characters. Pair it with a FieldCounter. */
  maxLength?: number;
  /** The starting value of an uncontrolled field. Pass `value` and `onChange` to control it. */
  defaultValue?: string;
  /** Skipped by Tab. The box turns to the muted fill. */
  disabled?: boolean;
  /** The value can be read, selected and copied. The box turns to the recessed fill. */
  readOnly?: boolean;
  /** Classes over the input, merged over its own. */
  className?: string;
}

/** The borderless input that fills an InputGroup. Inside a Field it takes the field's id, description, `aria-invalid` and `aria-required`. */
export function InputGroupInput({ className, type = "text", readOnly, ...props }: InputGroupInputProps) {
  const f = useFormField();
  const { "input-group-input": inputClass } = useClasses();
  return (
    <input
      data-slot="input-group-input"
      data-af-input
      // The box reads it (`input[data-readonly]`): the attribute's own spelling differs between a browser's parser and a server render.
      data-readonly={readOnly ? "true" : undefined}
      readOnly={readOnly}
      type={type}
      id={f?.id}
      aria-invalid={f?.invalid || undefined}
      aria-required={f?.required || undefined}
      // A free-text value aligns to its own script; an address, a number or a password is always left to right.
      dir={type === "text" || type === "search" ? "auto" : "ltr"}
      className={cn(inputClass, className)}
      {...props}
      // A product's description is read after the field's.
      aria-describedby={joinIds(f?.describedBy, props["aria-describedby"])}
    />
  );
}

export interface InputGroupTextProps extends ComponentProps<"span"> {
  /** The words that come before the value without being part of it. */
  children?: ReactNode;
  className?: string;
}

/** Text before the value that is not part of it, like the # of a channel name. Hidden from screen readers: the label names the field. */
export function InputGroupText({ className, ...props }: InputGroupTextProps) {
  const { "input-group-text": textClass } = useClasses();
  return <span data-slot="input-group-text" aria-hidden className={cn(textClass, className)} {...props} />;
}

export interface InputGroupAddonProps extends ComponentProps<"div"> {
  /** A control at the end of the box: an InputGroupButton, an icon Button. */
  children?: ReactNode;
  className?: string;
}

/** The end of the box: a control that sits on its inner edge, not behind its padding. */
export function InputGroupAddon({ className, children, ...props }: InputGroupAddonProps) {
  const { "input-group-addon": addonClass } = useClasses();
  return (
    <div data-slot="input-group-addon" className={cn(addonClass, className)} {...props}>
      {/* The group's icon classes are for the icon before the input; a control in the addon (an icon Button, a Button) draws its own icon. */}
      <PartClasses.Provider value={{}}>{children}</PartClasses.Provider>
    </div>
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
export function InputGroupButton({ className, variant = "ghost", size = "sm", copied = false, ...props }: InputGroupButtonProps) {
  const { "input-group-button": buttonClass } = useClasses();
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
  return <Button data-slot="input-group-button" variant={variant} size={size} className={cn(buttonClass, className)} {...props} />;
}
