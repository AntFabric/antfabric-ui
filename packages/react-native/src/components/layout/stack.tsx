import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, stackSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

/** A step of the 4px scale (`"3"` is 12pt), or of the named space scale (`"sm"` is `space.sm`, 8pt; a theme may move it). */
export type StackGap = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "3xs" | "2xs" | "xs" | "sm" | "sm-md" | "md" | "md-lg" | "lg" | "lg-xl" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
export type StackDirection = "row" | "column";
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

/** The web's spec, as the phone applies it (`nativeClasses`: a view is already a flex column, so only `flex-row` is said). */
const stack = defineVariants(stackSpec, { merge: nativeClasses });

export interface StackProps extends RootProps {
  /** The words, controls and boxes it lays out. */
  children?: ReactNode;
  /** row lays them out across, column down. */
  direction?: StackDirection;
  /** The space between children: a step of the 4px scale, or of the named space scale (`"sm"`). */
  gap?: StackGap;
  /** How children sit across the direction. */
  align?: StackAlign;
  /** How children share the room along the direction. */
  justify?: StackJustify;
  /** Children that do not fit go on a new line. */
  wrap?: boolean;
  /** Lays out its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the stack, merged over its own. Padding and size are classes: `p-4`, `w-sidebar`, `grow`. */
  className?: string;
  style?: ViewStyle;
}

/** A flex container. Padding, margin and size are utility classes through `className`, not props. */
export function Stack({ direction = "column", gap = "0", align = "stretch", justify = "start", wrap = false, asChild = false, className, style, testID, children, ...rest }: StackProps) {
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root testID={partId(testID, "stack", "root")} {...slotProps("stack")} {...rootProps(rest)} className={nativeClasses(stack({ direction, gap, align, justify, wrap }).stack, className)} style={style}>
      {children}
    </Root>
  );
}
