import { useState, type ComponentProps } from "react";
import { checkboxBesideWords, checkboxSpec, defineVariants, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useRowBox } from "../../lib/row-toggle";
import { cn } from "../../lib/utils";
import { Checkbox as CheckboxPrimitive } from "../../primitives/checkbox";
import { joinIds, useFormField } from "./field";

const checkbox = defineVariants(checkboxSpec, { merge: cn });
const { "checkbox-beside-words": BESIDE_WORDS } = defineVariants(checkboxBesideWords, { merge: cn })();

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What the box is: ticked, unticked, or mixed for a parent whose children disagree. */
export type CheckboxState = boolean | "indeterminate";

/** Every prop of Radix's `Checkbox.Root` (a `<button role="checkbox">`) passes through; the ones the docs name are spelt out here. */
export interface CheckboxProps extends Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "checked" | "defaultChecked" | "onCheckedChange"> {
  /** Ticked, unticked, or `"indeterminate"` (a dash: some but not all of the items this box stands for are ticked). Left out, the box holds its own (start it with `defaultChecked`). */
  checked?: CheckboxState;
  /** The starting state of an uncontrolled box. */
  defaultChecked?: CheckboxState;
  /** Called with the value the press moves the box to: `true` or `false`. A mixed box becomes ticked, never unticked. */
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** A form refuses to submit while the box is not ticked. */
  required?: boolean;
  /** The name a form posts the box under (a hidden native checkbox inside a `<form>` carries it). */
  name?: string;
  /** The id a `<Label htmlFor>` or a FieldLabel points at. Inside a Field it is the field's. */
  id?: string;
  /** Classes over the box, merged over its own. */
  className?: string;
}

/**
 * The box: one rounded square, one size, brand-filled when ticked. It means "several of these can be on": a single choice among options is a
 * radio. Its words are a horizontal Field around it, the field wiring the label to the box and the description to what it says:
 *
 *   <Field orientation="horizontal">
 *     <Checkbox defaultChecked />
 *     <FieldContent>
 *       <FieldLabel>Private channel</FieldLabel>
 *       <FieldDescription>Only members can find this channel.</FieldDescription>
 *     </FieldContent>
 *   </Field>
 */
export function Checkbox({ checked, defaultChecked, onCheckedChange, className, id, ref, ...props }: CheckboxProps) {
  const form = useFormField();
  // In an Item, a press on the row presses this box: the row holds its element.
  const row = useRowBox();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  // The tick or the dash: which one is drawn follows the box's state, which Radix holds when the app does not.
  const [own, setOwn] = useState<CheckboxState>(defaultChecked ?? false);
  const state = checked ?? own;
  const mixed = state === "indeterminate";
  const { checkbox: boxClass, "checkbox-indicator": indicatorClass, "checkbox-icon": iconClass } = checkbox();
  return (
    <CheckboxPrimitive.Root
      ref={(node: HTMLButtonElement | null) => {
        if (row) row.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-slot="checkbox"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      id={id ?? form?.id}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        setOwn(next);
        onCheckedChange?.(next === true);
      }}
      aria-invalid={form?.invalid || undefined}
      aria-required={form?.required || undefined}
      className={cn(boxClass, form?.orientation === "horizontal" && BESIDE_WORDS, className)}
      {...props}
      aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className={indicatorClass}>
        <PartClasses.Provider value={{ icon: { slot: "checkbox-icon", className: iconClass } }}>
          <Icon key={mixed ? "minus" : "check"} name={mixed ? "minus" : "check"} strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

/** What a horizontal Field reads to lay out its row for this control. */
Checkbox.fieldChoice = "checkbox" as const;
