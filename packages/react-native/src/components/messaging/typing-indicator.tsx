import { useEffect, useRef } from "react";
import { Animated, Easing, Platform, Text, View, type ViewStyle } from "react-native";
import { defineVariants, typingIndicatorSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { useReducedMotion } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { rootProps, partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";

/** The bouncing dot: an Animated view, with Uniwind reading its `className`. */
const Dot = withUniwind(Animated.View);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's `animate-typing`, which the phone draws with `Animated`). */
const typingIndicator = defineVariants(typingIndicatorSpec, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type TypingIndicatorSlot = "typing-indicator-dots" | "typing-indicator-dot" | "typing-indicator-who" | "typing-indicator-verb";

export interface TypingIndicatorProps extends RootProps {
  /** First names of the people typing in this conversation, oldest first. Never includes you. */
  names?: string[];
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<TypingIndicatorSlot, string>>;
  /** This indicator's built-in text ("is typing", "Several people", the announced sentence) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["typing-indicator"]>;
  style?: ViewStyle;
}

// At rest (and under Reduce Motion) the dots hold these opacities; moving, they bounce 160 ms apart.
const REST = [0.35, 0.65, 1];

/** af-bounce: up 3pt and to full opacity at 30% of a 1.2 s cycle, back down by 60%, then still. */
function useBounce(typing: boolean) {
  const { t } = useTheme();
  const values = useRef(REST.map(() => new Animated.Value(0))).current;
  // Follows Settings live: turning Reduce Motion on stops the bounce at once. Nobody typing, nothing is drawn and nothing loops.
  const moving = !useReducedMotion() && typing;
  useEffect(() => {
    if (!moving) return;
    const native = Platform.OS !== "web";
    const [a, b, c, d] = (/\(([^)]+)\)/.exec(t.motion.easing.nudge)?.[1] ?? ".22,.61,.36,1").split(",").map(Number);
    const easing = Easing.bezier(a!, b!, c!, d!);
    const step = (v: Animated.Value, toValue: number) => Animated.timing(v, { toValue, duration: 360, easing, useNativeDriver: native });
    const runs = values.map((v, i) =>
      Animated.sequence([Animated.delay(i * 160), Animated.loop(Animated.sequence([step(v, 1), step(v, 0), Animated.delay(480)]))]),
    );
    runs.forEach((r) => r.start());
    return () => runs.forEach((r) => r.stop());
  }, [moving, values, t.motion.duration, t.motion.easing]);
  return values.map((v, i) =>
    moving
      ? { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] }
      : { opacity: REST[i] },
  );
}

/**
 * The line that says who is writing right now: one name, two names, or "Several people", with three dots that bounce beside it (held still under
 * Reduce Motion, which the phone follows as it is turned on). Not a live region. The same spec as the web's, through Uniwind.
 */
export function TypingIndicator({ names = [], classNames, className, strings, style, testID, ...rest }: TypingIndicatorProps) {
  const str = useStrings("typing-indicator", strings);
  const dots = useBounce(names.length > 0);
  const { "typing-indicator": rootClass, "typing-indicator-dots": dotsClass, "typing-indicator-dot": dotClass, "typing-indicator-who": whoClass, "typing-indicator-verb": verbClass } = typingIndicator();
  const { "typing-indicator-dots": dotsExtra, "typing-indicator-dot": dotExtra, "typing-indicator-who": whoExtra, "typing-indicator-verb": verbExtra } = classNames ?? {};
  const root = splitType(rootClass);
  if (names.length === 0) return null;
  const who = names.length === 1 ? names[0]! : names.length === 2 ? str("two", { first: names[0]!, second: names[1]! }) : str("several");
  const verb = names.length === 1 ? str("isTyping") : str("areTyping");
  // The names and the verb are `Text`s of their own: the row's type reaches each (the phone's `Text` inherits none).
  return (
    // Not a live region: typing changes every few seconds and would talk over the reader.
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={str("announce", { who, verb })}
      {...rootProps(rest)}
      testID={partId(testID, "typing-indicator", "root")}
      {...slotProps("typing-indicator")}
      className={nativeClasses(root.view, className)}
      style={style}
    >
      <View
        testID={partId(testID, "typing-indicator", "dots")}
        {...slotProps("typing-indicator-dots")}
        className={nativeClasses(dotsClass, dotsExtra)}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {dots.map((d, i) => (
          <Dot key={i} testID={partId(testID, "typing-indicator", "dot")} {...slotProps("typing-indicator-dot")} className={nativeClasses(dotClass, dotExtra)} style={d} />
        ))}
      </View>
      <Text
        testID={partId(testID, "typing-indicator", "who")}
        {...slotProps("typing-indicator-who")}
        maxFontSizeMultiplier={fontScale.content}
        numberOfLines={1}
        className={nativeClasses(root.text, whoClass, whoExtra)}
      >
        {who}
      </Text>
      <Text
        testID={partId(testID, "typing-indicator", "verb")}
        {...slotProps("typing-indicator-verb")}
        maxFontSizeMultiplier={fontScale.content}
        numberOfLines={1}
        className={nativeClasses(root.text, verbClass, verbExtra)}
      >
        {str.parts("verbShown", { verb })}
      </Text>
    </View>
  );
}
