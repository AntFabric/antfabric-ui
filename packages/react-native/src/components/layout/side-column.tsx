import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, sideColumnSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type SideColumnWidth = "sidebar" | "rail" | "pane-list" | "pane-aside";
export type SideColumnTone = "background" | "card" | "muted" | "sidebar" | "raised" | "chrome" | "recessed";
export type SideColumnSide = "start" | "end";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const sideColumn = defineVariants(sideColumnSpec, { merge: nativeClasses });

export interface SideColumnProps extends RootProps {
  /** What the column holds. */
  children?: ReactNode;
  /** The column's width, a role of the layout widths. Any other through className (`w-dialog-sm`). */
  width?: SideColumnWidth;
  /** The ground, a surface tone. */
  tone?: SideColumnTone;
  /** Which edge of the window it sits on: its hairline is on the other, inner, edge. */
  side?: SideColumnSide;
  /** Draws the column on its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the column, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A fixed-width column with a hairline on its inner edge. Its accessible name is `accessibilityLabel`. */
export function SideColumn({ width = "sidebar", tone = "sidebar", side = "start", asChild = false, className, style, testID, children, ...rest }: SideColumnProps) {
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  const { "side-column": columnClass } = sideColumn({ width, tone, side });
  return (
    <Root testID={partId(testID, "side-column", "root")} {...slotProps("side-column")} {...rootProps(rest)} className={nativeClasses(columnClass, className)} style={style}>
      {children}
    </Root>
  );
}
