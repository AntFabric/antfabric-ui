import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, rowSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";
import type { StackAlign, StackGap, StackJustify } from "./stack";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const row = defineVariants(rowSpec, { merge: nativeClasses });

export interface RowProps extends RootProps {
  /** What sits in the row. */
  children?: ReactNode;
  /** The space between children: a step of the 4px scale, or of the named space scale (`"sm"`). */
  gap?: StackGap;
  /** How children sit across the row. Centred by default. */
  align?: StackAlign;
  /** How children share the room along the row. */
  justify?: StackJustify;
  /** Children that do not fit go on a new line. */
  wrap?: boolean;
  /** Lays out its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A Stack that is a row and centres its children across: a header, a toolbar, a line of a list. */
export function Row({ gap = "0", align = "center", justify = "start", wrap = false, asChild = false, className, style, testID, children, ...rest }: RowProps) {
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root testID={partId(testID, "row", "root")} {...slotProps("row")} {...rootProps(rest)} className={nativeClasses(row({ gap, align, justify, wrap }).row, className)} style={style}>
      {children}
    </Root>
  );
}
