import type { ComponentProps } from "react";
import { defineVariants, textareaSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { joinIds, useFormField } from "./field";

export type TextareaResize = "vertical" | "none";

const textarea = defineVariants(textareaSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Every prop of a `<textarea>` passes through. */
export interface TextareaProps extends ComponentProps<"textarea"> {
  /** An example of the answer, never the instructions: placeholders vanish the moment someone types. */
  placeholder?: string;
  /** The starting value of an uncontrolled field. Pass `value` and `onChange` to control it. */
  defaultValue?: string;
  /** How many lines tall the field is before it is resized. */
  rows?: number;
  /** Sets the text in the monospace face, for code, JSON and templates. Spellcheck is off and the text is laid out left to right. */
  mono?: boolean;
  /** The name a form posts this field under. */
  name?: string;
  /** vertical lets the person drag the field taller (the grip in its corner); none keeps it at `rows`. */
  resize?: TextareaResize;
  /** Caps typing at this many characters. Pair it with a FieldCounter to show the count. */
  maxLength?: number;
  /** Skipped by Tab and not announced as editable. Say why next to it. */
  disabled?: boolean;
  /** The text can be read, selected and copied but not changed. Stays in the tab order. */
  readOnly?: boolean;
  /** Paints the edge red (and keeps it red while focused). Inside a Field with an error it is set for you. */
  "aria-invalid"?: ComponentProps<"textarea">["aria-invalid"];
  /** Classes over the field, merged over its own. */
  className?: string;
}

/**
 * The bare multi-line field: one `<textarea>` drawn as a box. Inside a Field it takes the field's id, description, `aria-invalid` and `aria-required`;
 * the label, the help line, the error and the counter are the Field's parts.
 *
 *   <Field>
 *     <FieldHeader><FieldLabel>Channel description</FieldLabel></FieldHeader>
 *     <Textarea rows={3} placeholder="What this channel is for" />
 *   </Field>
 */
export function Textarea({ rows = 4, mono = false, resize = "vertical", className, ...props }: TextareaProps) {
  const f = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself when it is that one.
  const forced = useForcedState();
  return (
    <textarea
      data-slot="textarea"
      data-af-input
      data-af-force={forced ? FORCE[forced] : undefined}
      id={f?.id}
      rows={rows}
      aria-invalid={f?.invalid || undefined}
      aria-required={f?.required || undefined}
      // Free text aligns to its own script; code and JSON are always laid out left to right.
      dir={mono ? "ltr" : "auto"}
      spellCheck={mono ? false : undefined}
      className={cn(textarea({ mono, resize }).textarea, className)}
      {...props}
      // A product's description is read after the field's.
      aria-describedby={joinIds(f?.describedBy, props["aria-describedby"])}
    />
  );
}
