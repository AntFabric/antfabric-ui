import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, gridSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";
import type { StackGap } from "./stack";

export type GridColumns = "1" | "2" | "3" | "4" | "5" | "6" | "12";
/** A width role of the semantic layout widths (`w-sidebar`, `max-w-content-prose`). */
export type GridMinColumn = "sidebar" | "rail" | "pane-list" | "pane-aside" | "content-reading" | "content-prose" | "dialog-sm" | "dialog-md" | "dialog-auth";

const grid = defineVariants(gridSpec, { merge: cn });

export interface GridProps extends ComponentProps<"div"> {
  /** The cells. */
  children?: ReactNode;
  /** A fixed number of equal columns. */
  columns?: GridColumns;
  /** As many columns as fit, each at least this wide. Wins over `columns`. */
  minColumn?: GridMinColumn;
  /** The space between cells: a step of the 4px scale, or of the named space scale (`"sm"`). */
  gap?: StackGap;
  /** Lays out its one child instead of a `<div>` of its own. */
  asChild?: boolean;
  /** Classes over the grid, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A grid of equal columns: a fixed `columns`, or `minColumn` to fill the width with as many as fit. */
export function Grid({ columns, minColumn, gap = "0", asChild = false, className, style, children, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : "div";
  // The width is a role, which no utility spells inside `repeat(auto-fill, minmax())`: the one dynamic style the grid draws.
  const fill = minColumn ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, var(--width-${minColumn})), 1fr))` } : undefined;
  return (
    <Comp data-slot="grid" className={cn(grid({ gap, columns: minColumn ? undefined : columns }).grid, className)} style={fill ? { ...fill, ...style } : style} {...props}>
      {children}
    </Comp>
  );
}
