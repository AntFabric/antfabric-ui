import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, rowSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";
import type { StackAlign, StackGap, StackJustify } from "./stack";

const row = defineVariants(rowSpec, { merge: cn });

export interface RowProps extends ComponentProps<"div"> {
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
  /** Lays out its one child instead of a `<div>` of its own. */
  asChild?: boolean;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A Stack that is a row and centres its children across: a header, a toolbar, a line of a list. */
export function Row({ gap = "0", align = "center", justify = "start", wrap = false, asChild = false, className, children, ...props }: RowProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp data-slot="row" className={cn(row({ gap, align, justify, wrap }).row, className)} {...props}>
      {children}
    </Comp>
  );
}
