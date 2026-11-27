import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { aspectRatioSpec, defineVariants } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const aspectRatio = defineVariants(aspectRatioSpec, { merge: nativeClasses });

export interface AspectRatioProps extends RootProps {
  /** What fills the box: an image, a video, a map. */
  children?: ReactNode;
  /** Width over height: 16 / 9, 4 / 3, 1 for a square. */
  ratio?: number;
  /** Classes over the box, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A box that keeps a ratio of width to height and fills the width it is given; what it holds fills the box. */
export function AspectRatio({ ratio = 1, className, style, testID, children, ...rest }: AspectRatioProps) {
  const { "aspect-ratio": rootClass } = aspectRatio();
  return (
    <View testID={partId(testID, "aspect-ratio", "root")} {...slotProps("aspect-ratio")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={[{ aspectRatio: ratio }, style]}>
      {children}
    </View>
  );
}
