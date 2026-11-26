import { View, type ViewStyle } from "react-native";
import { defineVariants, spacerSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const spacer = defineVariants(spacerSpec, { merge: nativeClasses });

export interface SpacerProps extends RootProps {
  /** Classes over the spacer, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A flex filler: it takes the room a Row or Stack has left, pushing what follows it to the far end. Hidden from VoiceOver and TalkBack. */
export function Spacer({ className, style, testID, ...rest }: SpacerProps) {
  return (
    <View
      testID={partId(testID, "spacer", "root")}
      {...slotProps("spacer")}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rootProps(rest)}
      className={nativeClasses(spacer().spacer, className)}
      style={style}
    />
  );
}
