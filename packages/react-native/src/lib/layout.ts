import type { ViewStyle } from "react-native";

/**
 * Stretches a control to its container: what 1.2's `full` did, and what `className="self-stretch w-full"` does on the web. The phone kit has no
 * Uniwind yet, so a phone part that must fill its row takes this as its `style`.
 */
export const stretch: ViewStyle = { alignSelf: "stretch", width: "100%" };
