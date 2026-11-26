import type { ViewStyle } from "react-native";

/**
 * Stretches a control to its container: what 1.2's `full` did, and what `className="self-stretch w-full"` does on both kits. The kit's own
 * phone components that stretch a Button pass it as `style` (their 1.2 look is held by the snapshot); an app writes the classes.
 */
export const stretch: ViewStyle = { alignSelf: "stretch", width: "100%" };
