import { Children, isValidElement, useEffect, type ReactNode } from "react";
import { Pressable, Text, type ViewStyle } from "react-native";
import { recipes, useStrings, type KitStrings } from "@antfabric/ui-core";
import { createStyles, useTheme } from "../../theme";
import { announce, hitSlopTo } from "../../lib/a11y";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partStyle, useRecipe } from "../../lib/recipe";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { Slot } from "../../primitives/slot";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "ink" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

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
  /** Classes over the root, for an app styled with Uniwind (`self-stretch w-full` stretches it, as `full` did). */
  className?: string;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["button"]>;
  style?: ViewStyle;
}

const useStyles = createStyles(() => ({
  root: { flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "flex-start" },
}));

/** The words of the button's text children: its accessible name, as the label was. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join(" ");

/**
 * The phone's Button: the same props as the web's (`onPress` for `onClick`, as React Native names it). Its children are its content: an
 * `<Icon>` before the words is the leading icon, which the spinner stands in for while loading. Drawn from the Button recipe (the phone has no
 * Uniwind yet); `className` reaches the Pressable for an app that has it.
 */
export function Button({ children, variant = "primary", size = "md", asChild = false, loading = false, disabled = false, onPress, className, strings, style, testID, ...rest }: ButtonProps) {
  const { t } = useTheme();
  const s = useStyles();
  const str = useStrings("button", strings);
  const press = usePress({ disabled: disabled || loading });
  // A phone has no hover, so there is none here. A loading button is blocked but not greyed: the spinner already says why.
  const r = useRecipe(recipes.button, { variants: { variant, size }, state: { pressed: press.pressed, focus: press.focused, disabled: press.disabled && !loading } });
  const root = partStyle(r, "root", { view: [press.pressed && { transform: [{ scale: 0.97 }] }], text: { lineHeight: (r.root.text.fontSize as number) * 1.2 } });
  const ink = root.text.color;
  // The wait is said once, when it starts (iOS has no live regions); the spinner is hidden, as the button's state carries it.
  const loadingSaid = str("loading");
  useEffect(() => {
    if (loading) announce(loadingSaid);
  }, [loading, loadingSaid]);
  // The drawn height is a floor, so a label grown by Dynamic Type fits; the touch area reaches 44pt without drawing more.
  const drawn = root.view.height as number | undefined;
  // The icon's size is its width and height (`size`); what else the recipe sets goes on the glyph.
  const { width: iconSize, height: _h, ...iconRest } = r.icon.view;
  const iconStyle = Object.keys(iconRest).length ? iconRest : undefined;
  const iconInk = (r.icon.text.color as string | undefined) ?? (ink as string | undefined);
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
      hitSlop={drawn ? hitSlopTo(t.size.target.min, drawn) : undefined}
      disabled={press.disabled}
      onPress={() => onPress?.()}
      {...press.handlers}
      {...rootProps(rest)}
      {...(className ? { className } : {})}
      style={[s.root, root.view, drawn ? { height: undefined, minHeight: drawn } : null, style]}
    >
      {asChild ? (
        children
      ) : (
        <PartClasses.Provider
          value={{
            icon: { slot: "button-icon", size: iconSize as number, color: iconInk, testID: partId(testID, "button", "icon"), style: iconStyle },
            spinner: { slot: "button-spinner", size: r.spinner.view.width as number, color: (r.spinner.text.color as string | undefined) ?? (ink as string | undefined), testID: partId(testID, "button", "spinner"), style: r.spinner.view },
          }}
        >
          {loading ? <Spinner decorative /> : null}
          {list.map((child, i) => {
            if (loading && i === 0 && leadingIcon) return null;
            if (typeof child === "string" || typeof child === "number")
              return (
                <Text key={`label-${i}`} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} style={root.text}>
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
