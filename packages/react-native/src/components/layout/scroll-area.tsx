import type { ReactNode } from "react";
import { ScrollView, View, type ViewStyle } from "react-native";
import { defineVariants, scrollAreaSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

export type ScrollAreaAxis = "y" | "x" | "both";

/** The web's spec, as the phone applies it: the root and the viewport. The bars are the system's (a ScrollView draws its own). */
const scrollArea = defineVariants(scrollAreaSpec, { merge: nativeClasses });

export interface ScrollAreaProps extends RootProps {
  /** What scrolls. */
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /** Classes over the area, merged over its own. Give it a size (`h-64`, `grow`): it scrolls what does not fit. */
  className?: string;
  style?: ViewStyle;
}

/**
 * A region that scrolls: a ScrollView in a clipped box. Its accessible name is `accessibilityLabel`. `both` is a horizontal ScrollView that holds
 * a vertical one.
 */
export function ScrollArea({ axis = "y", className, style, testID, children, ...rest }: ScrollAreaProps) {
  const { "scroll-area": rootClass, "scroll-area-viewport": viewportClass } = scrollArea();
  const vertical = (
    <ScrollView testID={partId(testID, "scroll-area", "viewport")} {...slotProps("scroll-area-viewport")} className={viewportClass} horizontal={axis === "x"} nestedScrollEnabled bounces={false} showsVerticalScrollIndicator showsHorizontalScrollIndicator>
      {children}
    </ScrollView>
  );
  return (
    <View testID={partId(testID, "scroll-area", "root")} {...slotProps("scroll-area")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={style}>
      {axis === "both" ? (
        <ScrollView horizontal nestedScrollEnabled bounces={false} className={viewportClass}>
          {vertical}
        </ScrollView>
      ) : (
        vertical
      )}
    </View>
  );
}
