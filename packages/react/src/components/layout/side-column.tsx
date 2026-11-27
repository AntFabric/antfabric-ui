import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, sideColumnSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

export type SideColumnWidth = "sidebar" | "rail" | "pane-list" | "pane-aside";
export type SideColumnTone = "background" | "card" | "muted" | "sidebar" | "raised" | "chrome" | "recessed";
export type SideColumnSide = "start" | "end";

const sideColumn = defineVariants(sideColumnSpec, { merge: cn });

export interface SideColumnProps extends ComponentProps<"aside"> {
  /** What the column holds. */
  children?: ReactNode;
  /** The column's width, a role of the layout widths. Any other through className (`w-dialog-sm`). */
  width?: SideColumnWidth;
  /** The ground, a surface tone. */
  tone?: SideColumnTone;
  /** Which edge of the window it sits on: its hairline is on the other, inner, edge. */
  side?: SideColumnSide;
  /** The column's accessible name, for a screen reader's landmark list. */
  "aria-label"?: string;
  /** Draws the column on its one child instead of an `<aside>` of its own. */
  asChild?: boolean;
  /** Classes over the column, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A fixed-width column with a hairline on its inner edge: a history rail, a folder column, a detail panel. */
export function SideColumn({ width = "sidebar", tone = "sidebar", side = "start", asChild = false, className, children, ...props }: SideColumnProps) {
  const Comp = asChild ? Slot.Root : "aside";
  const { "side-column": columnClass } = sideColumn({ width, tone, side });
  return (
    <Comp data-slot="side-column" className={cn(columnClass, className)} {...props}>
      {children}
    </Comp>
  );
}
