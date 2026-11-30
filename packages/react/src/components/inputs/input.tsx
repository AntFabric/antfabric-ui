import type { ComponentProps } from "react";
import { defineVariants, inputSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { joinIds, useFormField } from "./field";

export type InputSize = "lg" | "md" | "sm";

const input = defineVariants(inputSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Every prop of an `<input>` passes through; `size` is the field's size, not the attribute's character width. */
export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /** What the field holds: it picks the keyboard on a phone, what a browser autofills and, for `password`, hides the characters. */
  type?: ComponentProps<"input">["type"];
  /** An example of the answer, never the instructions: placeholders vanish the moment someone types. */
  placeholder?: string;
  /** The starting value of an uncontrolled field. Pass `value` and `onChange` to control it. */
  defaultValue?: string;
  /** lg is the 44px dialog and wizard field. md is the 34px field Button md and Select md share. sm is the 32px toolbar field. */
  size?: InputSize;
  /** Skipped by Tab and not announced as editable. Say why next to it. */
  disabled?: boolean;
  /** The value can be read, selected and copied but not changed. Stays in the tab order. */
  readOnly?: boolean;
  /** Paints the edge red (and keeps it red while focused). Inside a Field with an error it is set for you. */
  "aria-invalid"?: ComponentProps<"input">["aria-invalid"];
  /** Classes over the field, merged over its own. */
  className?: string;
}

/**
 * The bare text field: one `<input>` drawn as a box. Inside a Field it takes the field's id, description, `aria-invalid` and `aria-required`;
 * to put an icon, a prefix or a button inside the box, use an InputGroup.
 *
 *   <Input type="email" placeholder="name@company.com" aria-invalid />
 */
export function Input({ size = "lg", type = "text", className, ...props }: InputProps) {
  const f = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself when it is that one.
  const forced = useForcedState();
  return (
    <input
      data-slot="input"
      data-af-input
      data-af-force={forced ? FORCE[forced] : undefined}
      type={type}
      id={f?.id}
      aria-invalid={f?.invalid || undefined}
      aria-required={f?.required || undefined}
      // A free-text value aligns to its own script; an address, a number or a password is always left to right.
      dir={type === "text" || type === "search" ? "auto" : "ltr"}
      className={cn(input({ size }).input, className)}
      {...props}
      // A product's description is read after the field's.
      aria-describedby={joinIds(f?.describedBy, props["aria-describedby"])}
    />
  );
}
