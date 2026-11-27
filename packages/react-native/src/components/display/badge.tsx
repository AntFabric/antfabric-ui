import type { ReactNode } from "react";
import { Text, type ViewStyle } from "react-native";
import { badgeSpec, cap, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { Enter as Entering } from "../../lib/motion";
import { useAnnounce } from "../../lib/a11y";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, splitType } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type BadgeVariant = "brand" | "neutral" | "inverse";

/** The entrance, with Uniwind reading its `className` (the pill is an Animated view). */
const Enter = withUniwind(Entering);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const badge = defineVariants(badgeSpec, { merge: nativeClasses });

/** The digits: tabular figures on a 12pt line (the web's is the font's size). They name no part. */
const COUNT = "leading-none mobile:leading-3 tabular-nums";

export interface BadgeProps extends RootProps {
  /** The number the badge shows. Zero (or none) draws nothing, never an empty pill. */
  count?: number;
  /** Above this the badge reads max+. */
  max?: number;
  /** A dot instead of a number — activity without a mention. */
  dot?: boolean;
  /** brand (coral) means it needs you; neutral means something is new but nobody asked for you; inverse sits on a dark ground. */
  variant?: BadgeVariant;
  /** What the number counts, for the accessible name. */
  label?: string;
  /** The count is of unread things: with no `label`, the name says "3 unread". Off, a bare count is named by its number alone. */
  unread?: boolean;
  /** A change of the count is announced politely. Off by default: a sidebar of badges should not each speak. */
  live?: boolean;
  /** Draws the badge's look on its one child, which brings its own content. */
  asChild?: boolean;
  /** The content of an `asChild` badge. */
  children?: ReactNode;
  /** Classes over the pill, merged over the badge's own (through Uniwind). */
  className?: string;
  /** Built-in text (the accessible names) for this instance. */
  strings?: Partial<KitStrings["badge"]>;
  style?: ViewStyle;
}

/**
 * The phone's Badge: the same props as the web's, drawn from the same spec through Uniwind. The root's type classes go on the count's `Text`
 * (`splitType`: React Native has no inherited type). Its entrance is `Enter` (Animated), as it was, so the web's `animate-pop` is left out.
 */
export function Badge({ count = 0, max = 99, dot = false, variant = "brand", label, unread = false, live = false, asChild = false, className, children, strings, style, testID, ...rest }: BadgeProps) {
  const str = useStrings("badge", strings);
  const classes = badge({ variant, dot });
  const root = splitType(classes.badge);
  // A view does not shrink on its own: the web's `shrink-0` says what the phone already is.
  const view = root.view.split(" ").filter((c) => c !== "shrink-0").join(" ");
  const name = dot ? str("newActivity") : label ? str("countWithLabel", { count, label }) : unread ? str("countUnread", { count }) : str("count", { count });
  const shown = asChild || dot || count > 0;
  // `live`: a change of the count is said (iOS has no live regions; on Android a region reads the count each time it is drawn).
  useAnnounce(live && shown && !asChild && name);
  // Zero draws nothing, never an empty pill.
  if (!shown) return null;
  if (asChild)
    return (
      <Slot testID={partId(testID, "badge", "root")} {...slotProps("badge")} {...rootProps(rest)} className={nativeClasses(view, className)} style={style}>
        {children}
      </Slot>
    );
  return (
    // Pops once, on mount: a count that changes swaps its digits without a second pop.
    <Enter
      testID={partId(testID, "badge", "root")}
      {...slotProps("badge")}
      motion="pop"
      accessible
      accessibilityRole="text"
      accessibilityLabel={name}
      {...rootProps(rest)}
      className={nativeClasses(view, className)}
      style={style}
    >
      {dot ? null : (
        <Text className={nativeClasses(root.text, COUNT)}>
          {cap(count, max)}
        </Text>
      )}
    </Enter>
  );
}
