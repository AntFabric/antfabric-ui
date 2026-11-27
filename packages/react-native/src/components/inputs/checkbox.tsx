import { useEffect, useState } from "react";
import type { ViewStyle } from "react-native";
import { checkboxBesideWords, checkboxPhone, checkboxSpec, defineVariants } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { phoneClasses } from "../../lib/choice";
import { Icon } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { useRowToggle } from "../../lib/row-toggle";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, splitType } from "../../lib/utils";
import * as CheckboxPrimitive from "../../primitives/checkbox";
import { useFormField } from "./field";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const checkbox = defineVariants(checkboxSpec, { merge: nativeClasses });
const { "checkbox-beside-words": BESIDE_WORDS } = defineVariants(checkboxBesideWords, { merge: nativeClasses })();

/** What the box is: ticked, unticked, or mixed for a parent whose children disagree. */
export type CheckboxState = boolean | "indeterminate";

export interface CheckboxProps extends RootProps {
  /** Ticked, unticked, or `"indeterminate"` (a dash: some but not all of the items this box stands for are ticked). Left out, the box holds its own (start it with `defaultChecked`). */
  checked?: CheckboxState;
  /** The starting state of an uncontrolled box. */
  defaultChecked?: CheckboxState;
  /** Called with the value the tap moves the box to: `true` or `false`. A mixed box becomes ticked, never unticked. */
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Read after the box's name: the box must be ticked. */
  required?: boolean;
  /** Classes over the box, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's Checkbox: the same box as the web's, drawn from the same spec through Uniwind, on the vendored rn-primitives Checkbox. Its name
 * is the label of the horizontal Field it sits in (the field gives the box its words and its hint), or the `accessibilityLabel` you pass; a
 * tap on the row's words toggles it.
 */
export function Checkbox({ checked, defaultChecked, onCheckedChange, disabled = false, required = false, className, style, testID, ...rest }: CheckboxProps) {
  const { t } = useTheme();
  const form = useFormField();
  const press = usePress({ disabled });
  const [own, setOwn] = useState<CheckboxState>(defaultChecked ?? false);
  const state = checked ?? own;
  const mixed = state === "indeterminate";
  const filled = state !== false;
  const toggle = () => {
    const next = mixed ? true : !state;
    setOwn(next);
    onCheckedChange?.(next);
  };
  // The row's words press the box: the field (or the Item) calls this.
  const rowToggle = useRowToggle();
  const register = form?.toggle ?? rowToggle;
  useEffect(() => {
    if (!register) return;
    register.current = press.disabled ? null : toggle;
    return () => {
      register.current = null;
    };
  });
  const { checkbox: boxClass, "checkbox-indicator": indicatorClass, "checkbox-icon": iconClass } = checkbox();
  const root = splitType(nativeClasses(phoneClasses(boxClass), form?.orientation === "horizontal" && BESIDE_WORDS, filled && checkboxPhone.filled));
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <CheckboxPrimitive.Root
      testID={partId(testID, "checkbox", "root")}
      {...slotProps("checkbox")}
      checked={state === true}
      onCheckedChange={() => toggle()}
      disabled={press.disabled}
      aria-checked={mixed ? "mixed" : state}
      accessibilityState={{ checked: mixed ? "mixed" : state, disabled: press.disabled }}
      accessibilityLabel={form?.label || undefined}
      accessibilityHint={[form?.hint, required && !form?.required ? "Required" : ""].filter(Boolean).join(". ") || undefined}
      hitSlop={hitSlopTo(t.size.target.min, t.checkbox.size)}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(root.view, className)}
      data-af-force={force}
      style={[press.focused ? { boxShadow: t.elevation.shadow.focus } : undefined, style]}
    >
      {filled ? (
        <CheckboxPrimitive.Indicator forceMount {...slotProps("checkbox-indicator")} className={phoneClasses(indicatorClass)}>
          <PartClasses.Provider value={{ icon: { slot: "checkbox-icon", className: phoneClasses(iconClass), colorClassName: root.text, force, testID: partId(testID, "checkbox", "tick") } }}>
            <Enter key={mixed ? "minus" : "check"} motion="pop">
              <Icon name={mixed ? "minus" : "check"} strokeWidth={t.size.stroke.tick} />
            </Enter>
          </PartClasses.Provider>
        </CheckboxPrimitive.Indicator>
      ) : null}
    </CheckboxPrimitive.Root>
  );
}

/** What a horizontal Field reads to lay out its row for this control. */
Checkbox.fieldChoice = "checkbox" as const;
