import { Children, isValidElement, useEffect, type ReactNode } from "react";
import { Pressable, Text, type ViewStyle } from "react-native";
import { buttonSpec, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { announce, hitSlopTo } from "../../lib/a11y";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "ink" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const button = defineVariants(buttonSpec, { merge: nativeClasses });

/** The label: one line, at 1.2× its size so a label grown by Dynamic Type keeps its line. It names no part (the web's `LABEL`). */
const LABEL = "leading-[1.2]";

export interface ButtonProps extends RootProps {
  /** The content, in order: an `<Icon>` before the words, the words, an `<Icon>` after them. Text is drawn in the button's label. */
  children?: ReactNode;
  /** primary is the brand fill: one per view. danger is for an action that cannot be undone. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Draws the button on its one child instead of a Pressable of its own (an expo-router `Link`). */
  asChild?: boolean;
  /** Shows a spinner in place of the leading icon and blocks presses. The label stays, so the width does not change. */
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Classes over the root, merged over the button's own (`self-stretch w-full` stretches it, as `full` did). */
  className?: string;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["button"]>;
  style?: ViewStyle;
}

/** The words of the button's text children: its accessible name, as the label was. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join(" ");

/**
 * The phone's Button: the same props as the web's (`onPress` for `onClick`, as React Native names it), drawn from the same spec through
 * Uniwind. Its children are its content: an `<Icon>` before the words is the leading icon, which the spinner stands in for while loading.
 * React Native has no inherited type, so the root's type classes go on the label (`splitType`) and its ink on the icons (`PartClasses`).
 */
export function Button({ children, variant = "primary", size = "md", asChild = false, loading = false, disabled = false, onPress, className, strings, style, testID, ...rest }: ButtonProps) {
  const { t } = useTheme();
  const str = useStrings("button", strings);
  const press = usePress({ disabled: disabled || loading });
  const { button: rootClass, "button-icon": iconClass, "button-spinner": spinnerClass } = button({ variant, size });
  const root = splitType(rootClass);
  // A loading button is blocked but not greyed: the spinner already says why, so the disabled look is left out while it loads.
  const view = loading ? root.view.split(" ").filter((c) => !c.startsWith("disabled:")).join(" ") : root.view;
  // The state the parts follow (`active:` ink on the label and the icons; the root's own press is Uniwind's): a press, or a forced state.
  // A phone has no hover, so the spec's `hover:` classes never apply here.
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The wait is said once, when it starts (iOS has no live regions); the spinner is hidden, as the button's state carries it.
  const loadingSaid = str("loading");
  useEffect(() => {
    if (loading) announce(loadingSaid);
  }, [loading, loadingSaid]);
  // The touch area reaches 44pt from the drawn height (`h-action-*`) without drawing more.
  const drawn = { sm: t.size.control.actionSm, md: t.size.control.actionMd, lg: t.size.control.actionLg }[size];
  const Root = asChild ? (Slot as typeof Pressable) : Pressable;
  const list = Children.toArray(children);
  const leadingIcon = isValidElement(list[0]) && list[0].type === Icon;
  return (
    <Root
      testID={partId(testID, "button", "root")}
      {...slotProps("button")}
      accessibilityRole="button"
      accessibilityLabel={wordsOf(children) || undefined}
      accessibilityState={{ disabled: press.disabled, busy: loading }}
      hitSlop={hitSlopTo(t.size.target.min, drawn)}
      disabled={press.disabled}
      onPress={() => onPress?.()}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(view, className)}
      data-af-force={force}
      // The class's height is a floor on a device (`mobile:min-h-action-*`), so a label grown by Dynamic Type fits: an undefined height
      // after it unsets it there. React Native Web keeps the class's, as it kept 1.2's.
      style={[{ height: undefined }, press.focused ? shadowStyle(t, "focus") : undefined, style]}
    >
      {asChild ? (
        children
      ) : (
        <PartClasses.Provider
          value={{
            icon: { slot: "button-icon", className: iconClass, colorClassName: root.text, force, testID: partId(testID, "button", "icon") },
            spinner: { slot: "button-spinner", className: spinnerClass, colorClassName: root.text, force, testID: partId(testID, "button", "spinner") },
          }}
        >
          {loading ? <Spinner decorative /> : null}
          {list.map((child, i) => {
            if (loading && i === 0 && leadingIcon) return null;
            if (typeof child === "string" || typeof child === "number")
              return (
                <Text key={`label-${i}`} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(root.text, LABEL)} data-af-force={force}>
                  {child}
                </Text>
              );
            return child;
          })}
        </PartClasses.Provider>
      )}
    </Root>
  );
}
