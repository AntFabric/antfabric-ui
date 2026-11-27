import { Children, isValidElement, type ReactNode } from "react";
import { I18nManager, Pressable, Text, View, type ViewStyle } from "react-native";
import { cardSpec, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, splitType } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type CardLevel = "pane" | "rail" | "inner";
export type CardElevate = "none" | "hairline" | "card" | "raise" | "float";
export type CardTint = "default" | "brand" | "recessed";
export type CardPad = "default" | "none";
export type CardAccent = "none" | "brand" | "success" | "warning" | "danger" | "info";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const card = defineVariants(cardSpec, { merge: nativeClasses });

/** The parts' classes, which no variant changes. */
const { "card-header": HEADER_CLASS, "card-title": TITLE_CLASS, "card-description": DESCRIPTION_CLASS, "card-action": ACTION_CLASS, "card-content": CONTENT_CLASS, "card-footer": FOOTER_CLASS } = card();

/** What the web's spec says that a phone card does not: its shadows (`elevate`, the focus ring) and its stacking context. */
const PHONE_OFF = /^(?:isolate|shadow-|\[box-shadow|focus-visible:shadow-)/;

export interface CardProps extends RootProps {
  /** Whatever the card holds: the card's parts, or any content. The card adds the frame and an 8pt gap between direct children; it never styles the content. */
  children?: ReactNode;
  /** Kept for the shared API: a phone card is always radius 16. */
  level?: CardLevel;
  /** Kept for the shared API: phone cards are flat, and the hairline border separates them. */
  elevate?: CardElevate;
  /** brand is a coral-tinted note ("Fabric wrote this"); recessed is a box on white. */
  tint?: CardTint;
  /** The whole card opens something: it scales to 0.99 under the finger. */
  interactive?: boolean;
  /** Accessibility label of the card when interactive, e.g. "Open Checkout revamp". */
  label?: string;
  /** default is the app-wide 12pt inset; none for full-bleed rows. */
  pad?: CardPad;
  /** A 3pt leading colour rail, used sparingly. */
  accent?: CardAccent;
  /** The tap, when interactive. */
  onPress?: () => void;
  /** Acts on the card instead of opening it (multi-select in Recordings). Also offered as the "Select" accessibility action. */
  onLongPress?: () => void;
  /** Classes over the surface, merged over the card's own (through Uniwind). */
  className?: string;
  /** Built-in text (the long-press action's label) for this instance. */
  strings?: Partial<KitStrings["card"]>;
  style?: ViewStyle;
}

/**
 * A surface for one thing: a project, a task, a note from Fabric. The phone's Card is the web's, drawn from the same spec through Uniwind: one
 * radius, flat, a 12pt inset, clipped to its radius. React Native has no inherited type, so what the surface's own type classes say is left to the
 * `Text` inside it.
 */
export function Card({ children, level = "pane", elevate = "hairline", tint = "default", interactive = false, label = "", pad = "default", accent = "none", onPress, onLongPress, className, strings, style, testID, ...rest }: CardProps) {
  const { t } = useTheme();
  const str = useStrings("card", strings);
  // The rail takes 3pt of the inset (a number no class says: see the spec's note on `card-accent`).
  const railInset = accent !== "none" ? (I18nManager.isRTL ? { paddingRight: t.space.md + 3 } : { paddingLeft: t.space.md + 3 }) : null;
  const press = usePress({ disabled: !interactive });
  const classes = card({ level, elevate, tint, pad, interactive, accent });
  const { "card-placeholder": placeholderClass, "card-accent": accentClass } = classes;
  // The phone's card is flat and does not isolate (the web's elevation, its focus ring and its stacking context are the web's): `PHONE_OFF`.
  const root = splitType(classes.card).view.split(" ").filter((c) => !PHONE_OFF.test(c)).join(" ");
  const force = interactive ? (press.pressed ? "active" : press.focused ? "focus-visible" : undefined) : undefined;
  const body = (
    <>
      {accent !== "none" ? <View testID={partId(testID, "card", "accent")} {...slotProps("card-accent")} importantForAccessibility="no" className={accentClass} /> : null}
      {typeof children === "string" || typeof children === "number" ? (
        <Text testID={partId(testID, "card", "placeholder")} {...slotProps("card-placeholder")} className={placeholderClass}>
          {children}
        </Text>
      ) : (
        children
      )}
    </>
  );
  if (!interactive)
    return (
      <View testID={partId(testID, "card", "root")} {...slotProps("card")} {...rootProps(rest)} className={nativeClasses(root, className)} style={[railInset, style]}>
        {body}
      </View>
    );
  return (
    <Pressable
      testID={partId(testID, "card", "root")}
      {...slotProps("card")}
      accessibilityRole="button"
      accessibilityLabel={label || undefined}
      accessibilityActions={onLongPress ? [{ name: "longpress", label: str("select") }] : undefined}
      onAccessibilityAction={(e) => e.nativeEvent.actionName === "longpress" && onLongPress?.()}
      onPress={() => onPress?.()}
      onLongPress={onLongPress ? () => onLongPress() : undefined}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(root, className)}
      data-af-force={force}
      style={[railInset, style]}
    >
      {body}
    </Pressable>
  );
}

export interface CardHeaderProps extends RootProps {
  /** The title, the description and, at the trailing edge, a `CardAction`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

const isAction = (child: ReactNode) => isValidElement(child) && child.type === CardAction;

/** The top of a card: a title over a description, and a `CardAction` (a Tag, a menu button) at the trailing edge. */
export function CardHeader({ className, children, style, testID, ...rest }: CardHeaderProps) {
  const list = Children.toArray(children);
  const action = list.filter(isAction);
  if (!action.length)
    return (
      <View testID={partId(testID, "card", "header")} {...slotProps("card-header")} {...rootProps(rest)} className={nativeClasses(HEADER_CLASS, className)} style={style}>
        {children}
      </View>
    );
  return (
    <View testID={partId(testID, "card", "header")} {...slotProps("card-header")} {...rootProps(rest)} className={nativeClasses(HEADER_CLASS, "flex-row items-start gap-2", className)} style={style}>
      <View className="flex-1 min-w-0 gap-0.5">{list.filter((c) => !isAction(c))}</View>
      {action}
    </View>
  );
}

export interface CardTitleProps extends RootProps {
  children?: ReactNode;
  /** Draws the title's look on its one child. */
  asChild?: boolean;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** The card's name: a title-size semibold heading. */
export function CardTitle({ asChild = false, className, children, testID, ...rest }: CardTitleProps) {
  const Comp = asChild ? (Slot as unknown as typeof Text) : Text;
  return (
    <Comp testID={partId(testID, "card", "title")} {...slotProps("card-title")} accessibilityRole="header" {...rootProps(rest)} className={nativeClasses(TITLE_CLASS, className)}>
      {children}
    </Comp>
  );
}

export interface CardDescriptionProps extends RootProps {
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** What the card holds, in a muted caption under its title. */
export function CardDescription({ className, children, testID, ...rest }: CardDescriptionProps) {
  return (
    <Text testID={partId(testID, "card", "description")} {...slotProps("card-description")} {...rootProps(rest)} className={nativeClasses(DESCRIPTION_CLASS, className)}>
      {children}
    </Text>
  );
}

export interface CardActionProps extends RootProps {
  children?: ReactNode;
  /** Classes over the action, merged over its own. */
  className?: string;
}

/** A control or a tag at the header's trailing edge. */
export function CardAction({ className, children, testID, ...rest }: CardActionProps) {
  return (
    <View testID={partId(testID, "card", "action")} {...slotProps("card-action")} {...rootProps(rest)} className={nativeClasses(ACTION_CLASS, className)}>
      {children}
    </View>
  );
}

export interface CardContentProps extends RootProps {
  children?: ReactNode;
  /** Classes over the content, merged over its own. */
  className?: string;
}

/** The body of a card; its children keep the card's 8pt gap. */
export function CardContent({ className, children, testID, ...rest }: CardContentProps) {
  return (
    <View testID={partId(testID, "card", "content")} {...slotProps("card-content")} {...rootProps(rest)} className={nativeClasses(CONTENT_CLASS, className)}>
      {children}
    </View>
  );
}

export interface CardFooterProps extends RootProps {
  children?: ReactNode;
  /** Classes over the footer, merged over its own. */
  className?: string;
}

/** The bottom of a card: a row for its actions or its meta line. */
export function CardFooter({ className, children, testID, ...rest }: CardFooterProps) {
  return (
    <View testID={partId(testID, "card", "footer")} {...slotProps("card-footer")} {...rootProps(rest)} className={nativeClasses(FOOTER_CLASS, className)}>
      {children}
    </View>
  );
}
