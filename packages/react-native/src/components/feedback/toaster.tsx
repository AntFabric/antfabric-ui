import { Children, type ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, toasterSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

export type ToasterSide = "top" | "bottom";
export type ToasterAlign = "start" | "center" | "end";

/** The web's spec, as the phone applies it. */
const toaster = defineVariants(toasterSpec, { merge: nativeClasses });

export interface ToasterProps extends RootProps {
  /** The toasts, oldest first, each with its own React `key`. */
  children?: ReactNode;
  /** Which edge of the screen the toasts stack on. */
  side?: ToasterSide;
  /** Where along that edge. */
  align?: ToasterAlign;
  /** The most toasts shown at once; the newest are kept. */
  max?: number;
  /** Classes over the region, merged over its own (through Uniwind). */
  className?: string;
  /** This region's built-in text (its landmark name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toaster"]>;
  style?: ViewStyle;
}

/**
 * Where the app's toasts appear on the phone: a stack at one edge, the newest nearest it. Drawn where it is mounted: the app lays it
 * over its screen (absolute, inside the safe area), so presses between the toasts reach the screen (`pointerEvents="box-none"`).
 */
export function Toaster({ side = "bottom", align = "center", max = 3, children, className, strings, style, testID, ...rest }: ToasterProps) {
  const str = useStrings("toaster", strings);
  const shown = Children.toArray(children).slice(-Math.max(1, max));
  return (
    <View
      testID={partId(testID, "toaster", "root")}
      {...slotProps("toaster")}
      accessibilityLabel={str("label")}
      pointerEvents="box-none"
      {...rootProps(rest)}
      className={nativeClasses(toaster({ side, align }).toaster, className)}
      style={style}
    >
      {shown}
    </View>
  );
}
