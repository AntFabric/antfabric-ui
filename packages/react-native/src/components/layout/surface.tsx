import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, surfaceBorderClasses, surfaceSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";
import { useTheme } from "../../theme";

export type SurfaceTone = "background" | "card" | "popover" | "muted" | "sidebar" | "raised" | "chrome" | "recessed" | "app";
export type SurfaceRadius = "none" | "tag" | "row" | "control" | "input" | "card" | "rail" | "panel" | "sheet" | "tray" | "pill";
export type SurfaceShadow = "none" | "hairline" | "card" | "raise" | "float" | "menu" | "modal";
export type SurfaceSide = "top" | "right" | "bottom" | "left";

/**
 * The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). The shadow is the token's, as a style, so the
 * spec's `shadow-*` class is left out here: Uniwind 1.14's box-shadow parser appends `px` to every number, the ones inside `rgba()` too, which
 * a device cannot draw.
 */
const surface = defineVariants(surfaceSpec, { merge: (...c) => nativeClasses(...c).split(" ").filter((k) => !k.startsWith("shadow-")).join(" ") });

export interface SurfaceProps extends RootProps {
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
  /** Draws the surface on its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the surface, merged over its own. Padding and size are classes: `p-4`, `w-sidebar`. */
  className?: string;
  style?: ViewStyle;
}

/** A box with a ground, corners, a shadow and a hairline on the sides you choose. */
export function Surface({ tone = "background", radius = "none", shadow = "none", border = false, asChild = false, className, style, testID, children, ...rest }: SurfaceProps) {
  const { t } = useTheme();
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root
      testID={partId(testID, "surface", "root")}
      {...slotProps("surface")}
      {...rootProps(rest)}
      className={nativeClasses(surface({ tone, radius, shadow }).surface, surfaceBorderClasses(border), className)}
      style={shadow === "none" ? style : [{ boxShadow: t.elevation.shadow[shadow] }, style]}
    >
      {children}
    </Root>
  );
}
