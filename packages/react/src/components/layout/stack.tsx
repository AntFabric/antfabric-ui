import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, stackSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

/** A step of the 4px scale (`"3"` is 12px), or of the named space scale (`"sm"` is `space.sm`, 8px; a theme may move it). */
export type StackGap = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "3xs" | "2xs" | "xs" | "sm" | "sm-md" | "md" | "md-lg" | "lg" | "lg-xl" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
export type StackDirection = "row" | "column";
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

const stack = defineVariants(stackSpec, { merge: cn });

export interface StackProps extends ComponentProps<"div"> {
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
  /** Lays out its one child instead of a `<div>` of its own: a `<ul>`, a `<nav>`, a `<form>`. */
  asChild?: boolean;
  /** Classes over the stack, merged over its own. Padding and size are classes: `p-4`, `w-sidebar`, `grow`. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A flex container. Padding, margin and size are utility classes through `className`, not props:
 *
 *   <Stack gap="3" className="p-4"> … </Stack>
 */
export function Stack({ direction = "column", gap = "0", align = "stretch", justify = "start", wrap = false, asChild = false, className, children, ...props }: StackProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp data-slot="stack" className={cn(stack({ direction, gap, align, justify, wrap }).stack, className)} {...props}>
      {children}
    </Comp>
  );
}
