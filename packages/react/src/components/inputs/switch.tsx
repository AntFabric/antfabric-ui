import type { ComponentProps } from "react";
import { defineVariants, switchSpec, useForcedState, usePending, type InteractionState } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { Switch as SwitchPrimitive } from "../../primitives/switch";
import { joinIds, useFormField } from "./field";

const switchClasses = defineVariants(switchSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Every prop of Radix's `Switch.Root` (a `<button role="switch">`) passes through; the ones the docs name are spelt out here. */
export interface SwitchProps extends Omit<ComponentProps<typeof SwitchPrimitive.Root>, "checked" | "defaultChecked" | "onCheckedChange"> {
  /** On or off. Left out, the switch holds its own (start it with `defaultChecked`). */
  checked?: boolean;
  /** The starting state of an uncontrolled switch. */
  defaultChecked?: boolean;
  /** Called with the value the press moves the switch to. Given `checked` too, it reports a request: the switch is busy until the app answers with `checked`, or the handler's promise settles. */
  onCheckedChange?: (checked: boolean) => void;
  /** The app is saving the last change: the switch keeps its place, is dimmed and says it is busy, and presses do nothing until it clears. */
  loading?: boolean;
  disabled?: boolean;
  /** A form refuses to submit while the switch is off. */
  required?: boolean;
  /** The name a form posts the switch under (a hidden native checkbox inside a `<form>` carries it). */
  name?: string;
  /** The id a `<Label htmlFor>` or a FieldLabel points at. Inside a Field it is the field's. */
  id?: string;
  /** Classes over the track, merged over its own. */
  className?: string;
}

/**
 * The switch: a track and a thumb for a setting that is on or off at once. Its words are a horizontal Field around it, the label first and the
 * track at the end:
 *
 *   <Field orientation="horizontal" className="items-center">
 *     <FieldContent>
 *       <FieldLabel>Notification sound</FieldLabel>
 *       <FieldDescription>Plays when a message arrives.</FieldDescription>
 *     </FieldContent>
 *     <Switch checked={on} onCheckedChange={save} />
 *   </Field>
 */
export function Switch({ checked, defaultChecked, onCheckedChange, loading = false, className, id, onClick, ...props }: SwitchProps) {
  const form = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  // Controlled, a press is a request: busy until the app answers. A switch never shows the result of a request before the app confirms it.
  const { pending, run } = usePending([checked]);
  const busy = loading || pending;
  const { switch: trackClass, "switch-thumb": thumbClass } = switchClasses();
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      id={id ?? form?.id}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        if (checked !== undefined && onCheckedChange) run(() => onCheckedChange(next));
        else onCheckedChange?.(next);
      }}
      onClick={(e) => {
        onClick?.(e);
        // While busy a press asks for nothing: the click's default is what flips an uncontrolled switch.
        if (busy) e.preventDefault();
      }}
      aria-busy={busy || undefined}
      aria-invalid={form?.invalid || undefined}
      aria-required={form?.required || undefined}
      className={cn(trackClass, className)}
      {...props}
      aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={thumbClass} />
    </SwitchPrimitive.Root>
  );
}

/** What a horizontal Field reads to lay out its row for this control. */
Switch.fieldChoice = "switch" as const;
