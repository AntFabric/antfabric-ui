import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, surfaceBorderClasses, surfaceSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

export type SurfaceTone = "background" | "card" | "popover" | "muted" | "sidebar" | "raised" | "chrome" | "recessed" | "app";
export type SurfaceRadius = "none" | "tag" | "row" | "control" | "input" | "card" | "rail" | "panel" | "sheet" | "tray" | "pill";
export type SurfaceShadow = "none" | "hairline" | "card" | "raise" | "float" | "menu" | "modal";
export type SurfaceSide = "top" | "right" | "bottom" | "left";

const surface = defineVariants(surfaceSpec, { merge: cn });

export interface SurfaceProps extends ComponentProps<"div"> {
  /** What the surface holds. */
  children?: ReactNode;
  /** The ground, a colour role of the theme. */
  tone?: SurfaceTone;
  /** The corners, a radius role of the theme. */
  radius?: SurfaceRadius;
  /** The shadow, a shadow role of the theme. */
  shadow?: SurfaceShadow;
  /** A hairline: `true` on all four edges, or a list of the sides that have one. */
  border?: boolean | SurfaceSide[];
  /** Draws the surface on its one child instead of a `<div>` of its own: an `<aside>`, a `<section>`. */
  asChild?: boolean;
  /** Classes over the surface, merged over its own. Padding and size are classes: `p-4`, `w-sidebar`. */
  className?: string;
  style?: CSSProperties;
}

/** A box with a ground, corners, a shadow and a hairline on the sides you choose. */
export function Surface({ tone = "background", radius = "none", shadow = "none", border = false, asChild = false, className, children, ...props }: SurfaceProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp data-slot="surface" className={cn(surface({ tone, radius, shadow }).surface, surfaceBorderClasses(border), className)} {...props}>
      {children}
    </Comp>
  );
}
