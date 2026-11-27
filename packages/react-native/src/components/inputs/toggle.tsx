import { Children, useState, type ReactNode } from "react";
import { Text, type ViewStyle } from "react-native";
import { defineVariants, togglePhone, toggleSpec } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { phoneClasses } from "../../lib/choice";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import * as TogglePrimitive from "../../primitives/toggle";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "sm" | "md" | "lg";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and the phone's own. */
const toggle = defineVariants(toggleSpec, { merge: nativeClasses });
const phone = defineVariants(togglePhone, { merge: nativeClasses });

/** The label's line, one step over its size. It names no part. */
const LABEL = "leading-[1.2]";

export interface ToggleProps extends RootProps {
  /** What names the toggle: its words, an `<Icon>` before them (or alone, with an `accessibilityLabel`). */
  children?: ReactNode;
  /** On or off. Left out, the toggle holds its own (start it with `defaultPressed`). */
  pressed?: boolean;
  /** The starting state of a toggle that holds its own. */
  defaultPressed?: boolean;
  /** Called with the value the tap moves the toggle to. */
  onPressedChange?: (pressed: boolean) => void;
  /** default is quiet until it is on. outline draws its edge at rest. */
  variant?: ToggleVariant;
  /** sm is the toolbar toggle, md the segment's height, lg the roomy one. */
  size?: ToggleSize;
  disabled?: boolean;
  /** The name of an icon-only toggle (the phone reads it as the accessibility label). */
  "aria-label"?: string;
  /** Classes over the toggle, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The phone's Toggle: the same button as the web's, drawn from the same spec through Uniwind, on the vendored rn-primitives Toggle. */
export function Toggle({ pressed, defaultPressed, onPressedChange, variant = "default", size = "md", disabled = false, className, style, testID, children, "aria-label": ariaLabel, ...rest }: ToggleProps) {
  const { t } = useTheme();
  const press = usePress({ disabled });
  const [own, setOwn] = useState(defaultPressed ?? false);
  const on = pressed ?? own;
  const { toggle: toggleClass, "toggle-icon": iconClass } = toggle({ variant, size });
  const { toggle: chosenClass } = phone({ on });
  const { view: viewClass, text: textClass } = splitType(nativeClasses(phoneClasses(toggleClass), chosenClass));
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const height = size === "sm" ? t.size.control.xs : size === "lg" ? t.size.control.md : t.segmentedControl.height;
  return (
    <TogglePrimitive.Root
      testID={partId(testID, "toggle", "root")}
      {...slotProps("toggle")}
      pressed={on}
      onPressedChange={(next) => {
        if (pressed === undefined) setOwn(next);
        onPressedChange?.(next);
      }}
      disabled={press.disabled}
      accessibilityLabel={ariaLabel}
      hitSlop={hitSlopTo(t.size.target.min, height)}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(viewClass, className)}
      data-af-force={force}
      style={[press.focused ? { boxShadow: t.elevation.shadow.focus } : undefined, style]}
    >
      <PartClasses.Provider value={{ icon: { slot: "toggle-icon", className: iconClass, colorClassName: textClass, force, testID: partId(testID, "toggle", "icon") } }}>
        {Children.map(children, (child) =>
          typeof child === "string" || typeof child === "number" ? (
            <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(textClass, LABEL)} data-af-force={force}>
              {child}
            </Text>
          ) : (
            child
          ),
        )}
      </PartClasses.Provider>
    </TogglePrimitive.Root>
  );
}
