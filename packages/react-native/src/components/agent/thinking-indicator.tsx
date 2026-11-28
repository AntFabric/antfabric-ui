import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, thinkingIndicatorPhone, useControllable, useStrings, type AgentStep, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { announce } from "../../lib/a11y";
import { useReducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import { AgentSteps } from "./agent-steps";

/** The phone's own geometry (`thinkingIndicatorPhone`), over the web's slots, through Uniwind. */
const thinkingIndicator = defineVariants(thinkingIndicatorPhone, { merge: nativeClasses });

/** The animated views Uniwind reads `className` on. */
const Cell = withUniwind(Animated.View);
const Word = withUniwind(Animated.Text);

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ThinkingIndicatorSlot = Exclude<keyof typeof thinkingIndicatorPhone.slots, "thinking-indicator">;
export type ThinkingIndicatorState = "thinking" | "done";

export interface ThinkingIndicatorProps extends RootProps {
  /** thinking: the turn is in flight. done: it finished; the lattice rests, the word says "Used 3 tools" and the clock holds the time it took. */
  state?: ThinkingIndicatorState;
  /** Every step this turn has taken, oldest first. Empty while the agent is only thinking. */
  steps?: AgentStep[];
  /** The agent's display name, for what a screen reader hears: "Invoice agent is thinking". Empty names none. */
  agentName?: string;
  /** The word beside the lattice, rotating through these every few seconds. Empty shows the strings' `word` ("Thinking") and keeps it still. */
  words?: string[];
  /** When this stretch began, in epoch ms, so the clock survives a screen switch. 0 counts from when it mounts. */
  since?: number;
  /** How long a finished turn took, in ms. Only read when `state` is done; 0 draws no clock. */
  elapsed?: number;
  /** The steps are unfolded. Only drawn once there is a step. Unfolded while thinking; folded once done. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ThinkingIndicatorSlot, string>>;
  /** This indicator's built-in text (the word, what it announces, Show steps and Hide steps) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["thinking-indicator"]>;
  style?: ViewStyle;
}

const MOOD_MS = 2400;
/** Ring of each cell from the centre: the ripple reaches the edges last. */
const RINGS = [2, 1, 2, 1, 0, 1, 2, 1, 2];
const RING_MS = 135;
/** One 648 ms cycle: up over 18%, held to 42%, down by 62%, then dim. */
const PHASES = [116.64, 155.52, 129.6, 246.24];

function formatElapsed(ms: number): string {
  const s = Math.max(0, ms) / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${String(Math.floor(s % 60)).padStart(2, "0")}s`;
}

/**
 * The clock paints itself every 100 ms in a child of its own: its state changes re-render this one Text, not the indicator, its lattice
 * and its steps (which would be ten renders a second on the JS thread, in a busy chat screen with the keyboard open). A finished turn holds `held`.
 */
function Clock({ started, held, className, testID }: { started: { current: number }; held?: number; className: string; testID?: string }) {
  const [elapsed, setElapsed] = useState(() => (held ?? Date.now() - started.current));
  useEffect(() => {
    if (held !== undefined) return;
    const id = setInterval(() => setElapsed(Date.now() - started.current), 100);
    return () => clearInterval(id);
  }, [started, held]);
  return (
    <Text testID={testID} {...slotProps("thinking-indicator-clock")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden maxFontSizeMultiplier={fontScale.chrome} className={className}>
      {formatElapsed(held ?? elapsed)}
    </Text>
  );
}

function Lamp({ ring, animate, className, testID }: { ring: number; animate: boolean; className: string; testID?: string }) {
  const v = useRef(new Animated.Value(0.15)).current;
  useEffect(() => {
    if (!animate) return;
    const native = Platform.OS !== "web";
    const easing = Easing.bezier(0.77, 0, 0.175, 1);
    const [up, hold, down, rest] = PHASES as [number, number, number, number];
    const loop = Animated.sequence([
      Animated.delay(ring * RING_MS),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: up, easing, useNativeDriver: native }),
          Animated.delay(hold),
          Animated.timing(v, { toValue: 0.15, duration: down, easing, useNativeDriver: native }),
          Animated.delay(rest),
        ]),
      ),
    ]);
    loop.start();
    return () => loop.stop();
  }, [animate, ring, v]);
  return <Cell testID={testID} {...slotProps("thinking-indicator-cell")} className={className} style={animate ? { opacity: v } : undefined} />;
}

/** The word breathes on the phone: React Native has no text clipped to a moving gradient without a mask. */
function useBreath(still: boolean) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (still) return;
    const native = Platform.OS !== "web";
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 0.45, duration: 900, easing: Easing.linear, useNativeDriver: native }),
        Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [still, v]);
  return v;
}

/**
 * An agent's turn in flight, where its answer will appear: a lattice rippling beside a breathing word, how long it has been, and once it runs a tool,
 * the steps folded underneath. `state="done"` is the finished turn. The phone's geometry is `thinkingIndicatorPhone`, through Uniwind.
 */
export function ThinkingIndicator({ state = "thinking", steps = [], agentName = "", words = [], since = 0, elapsed = 0, expanded, onExpandedChange, classNames, className, strings, style, testID, ...rest }: ThinkingIndicatorProps) {
  const { t } = useTheme();
  const str = useStrings("thinking-indicator", strings);
  const done = state === "done";
  const [unfolded = !done, setUnfolded] = useControllable(expanded, onExpandedChange);
  // Follows Settings live: turning Reduce Motion on stops the lattice at once. A finished turn rests the same way.
  const calm = useReducedMotion() || done;
  const [mood, setMood] = useState(0);
  const started = useRef(since || Date.now());
  const press = usePress();
  const breath = useBreath(calm);
  const c = mergeSlots(thinkingIndicator({ state: calm ? "done" : "thinking" }), classNames, "thinking-indicator");
  const hasTrace = steps.length > 0;
  const rotation = words.length > 0 ? words : [str("word")];
  const word = done ? str("done", { count: steps.length }) : str("wordShown", { word: rotation[mood % rotation.length]! });
  // What a screen reader hears: what the agent is doing now, not the word on screen.
  const current = [...steps].reverse().find((st) => st.state === "running") ?? steps[steps.length - 1];
  const step = current ? (current.source ? str("stepVia", { label: current.label, source: current.source }) : current.label) : "";
  const announcement = done
    ? str("done", { count: steps.length })
    : !current
      ? agentName
        ? str("thinkingNamed", { name: agentName })
        : str("thinking")
      : agentName
        ? str("runningNamed", { name: agentName, step })
        : str("running", { step });

  useEffect(() => {
    if (calm || words.length === 0) return;
    const id = setInterval(() => setMood((m) => (m + 1) % rotation.length), MOOD_MS);
    return () => clearInterval(id);
  }, [calm, words.length, rotation.length]);

  started.current = since || started.current;

  // iOS has no live regions: what the agent is doing is said as it changes. A finished turn says nothing.
  useEffect(() => {
    if (!done) announce(announcement);
  }, [announcement, done]);

  const hidden = { importantForAccessibility: "no-hide-descendants" as const, accessibilityElementsHidden: true };
  const head = (
    <>
      <View testID={partId(testID, "thinking-indicator", "mark")} {...slotProps("thinking-indicator-mark")} {...hidden} className={c.mark}>
        <View {...slotProps("thinking-indicator-lattice")} className={c.lattice}>
          {RINGS.map((ring, i) => (
            <Lamp key={i} ring={ring} animate={!calm} className={c.cell} testID={partId(testID, "thinking-indicator", "cell")} />
          ))}
        </View>
      </View>
      <Word testID={partId(testID, "thinking-indicator", "word")} {...slotProps("thinking-indicator-word")} {...hidden} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={c.word} style={{ opacity: calm ? 1 : breath }}>
        {word}
      </Word>
      {!done || elapsed > 0 ? <Clock testID={partId(testID, "thinking-indicator", "clock")} started={started} held={done ? elapsed : undefined} className={c.clock} /> : null}
      {hasTrace ? (
        <View {...hidden} style={{ transform: [{ rotate: unfolded ? "180deg" : "0deg" }] }}>
          <PartClasses.Provider value={{ icon: { slot: "thinking-indicator-chevron", className: c.chevron, colorClassName: c.chevron, testID: partId(testID, "thinking-indicator", "chevron") } }}>
            <Icon name="chevron-down" />
          </PartClasses.Provider>
        </View>
      ) : null}
    </>
  );

  return (
    <View testID={partId(testID, "thinking-indicator", "root")} {...slotProps("thinking-indicator")} accessible={!hasTrace} accessibilityLabel={announcement} {...rootProps(rest)} className={nativeClasses(c.root, className)} style={style}>
      {hasTrace ? (
        <Pressable
          testID={partId(testID, "thinking-indicator", "toggle")}
          {...slotProps("thinking-indicator-toggle")}
          accessibilityRole="button"
          accessibilityLabel={str("toggleLabel", { word, action: unfolded ? str("hideSteps") : str("showSteps") })}
          accessibilityHint={announcement}
          accessibilityState={{ expanded: unfolded }}
          hitSlop={t.space.sm}
          onPress={() => setUnfolded(!unfolded)}
          {...press.handlers}
          className={c.toggle}
          data-af-force={press.focused ? "focus-visible" : undefined}
        >
          {head}
        </Pressable>
      ) : (
        <View testID={partId(testID, "thinking-indicator", "head")} {...slotProps("thinking-indicator-head")} className={c.head}>
          {head}
        </View>
      )}
      {hasTrace && unfolded ? (
        <View testID={partId(testID, "thinking-indicator", "trace")} {...slotProps("thinking-indicator-trace")} className={c.trace}>
          <AgentSteps steps={steps} />
        </View>
      ) : null}
    </View>
  );
}
