import { useEffect, useRef } from "react";
import { Animated, Easing, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { agentStepsPhone, agentStepsSpec, defineVariants, useControllable, useStrings, type AgentStep, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { Icon } from "../../lib/icon";
import { Enter as Entering, useReducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, phoneVariants, splitType } from "../../lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../display/collapsible";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's entrance and pulse, which the phone does with `Enter` and Animated). */
const agentSteps = defineVariants(agentStepsSpec, { merge: nativeClasses });

const phone = defineVariants(agentStepsPhone, { merge: nativeClasses });

/** A row's entrance and the pulsing dot: views Uniwind reads `className` on. */
const Enter = withUniwind(Entering);
const Dot = withUniwind(Animated.View);

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AgentStepsSlot = Exclude<keyof typeof agentStepsSpec.slots, "agent-steps">;

export interface AgentStepsProps extends RootProps {
  /** Every step this turn has taken, oldest first. */
  steps?: AgentStep[];
  /** How many of the newest to draw; the rest are counted. 0 is the platform's own: 3 on the phone. */
  max?: number;
  /** A finished turn: the list folds behind one line, "Used 3 tools", that opens to the steps. */
  summary?: boolean;
  /** The summary's steps are unfolded. Only read with `summary`. */
  expanded?: boolean;
  /** Called with `expanded` as a press on the summary leaves it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Classes over the list, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<AgentStepsSlot, string>>;
  /** This list's built-in text (its name, "+N earlier", "via …", the markers' names, the summary) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["agent-steps"]>;
  style?: ViewStyle;
}

/** The newest `max` steps and how many were left out. Never drops a step silently. */
function visibleSteps(steps: AgentStep[], max: number): { shown: AgentStep[]; hidden: number } {
  const cap = Math.max(0, Math.floor(max));
  if (cap === 0) return { shown: [], hidden: steps.length };
  if (steps.length <= cap) return { shown: steps, hidden: 0 };
  return { shown: steps.slice(-cap), hidden: steps.length - cap };
}

type Slots = ReturnType<typeof slotsOf>;
const slotsOf = (classNames: AgentStepsProps["classNames"]) => mergeSlots({ ...agentSteps(), "agent-steps-marker": phone()["agent-steps-marker"] }, classNames, "agent-steps");

/** 0.55 to full and back, 800 ms each way; held at full under Reduce Motion. */
function Pulse({ className, testID }: { className: string; testID?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  // Follows Settings live.
  const moving = !useReducedMotion();
  useEffect(() => {
    if (!moving) return;
    const native = Platform.OS !== "web";
    const easing = Easing.bezier(0.77, 0, 0.175, 1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 800, easing, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 800, easing, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [moving, v]);
  return <Dot testID={testID} {...slotProps("agent-steps-dot")} className={className} style={{ opacity: moving ? v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) : 1 }} />;
}

function Step({ step, strings, c, testID }: { step: AgentStep; strings: AgentStepsProps["strings"]; c: Slots; testID?: string }) {
  const str = useStrings("agent-steps", strings);
  const running = step.state === "running";
  const label = splitType(nativeClasses(phoneVariants(c.label), phone({ running })["agent-steps-label"]));
  const source = splitType(c.source);
  return (
    // One stop per step, with its state in words ("running: Search the CRM via Salesforce"): the marker, label and source are not three stops.
    <Enter
      motion="fade"
      testID={partId(testID, "agent-steps", "row")}
      {...slotProps("agent-steps-row")}
      accessible
      accessibilityRole="text"
      accessibilityLabel={[str("stepLabel", { state: str(running ? "running" : step.state === "done" ? "done" : "failed"), label: step.label }), step.source ? str("via", { source: step.source }) : ""].filter(Boolean).join(" ")}
      className={c.row}
    >
      <View testID={partId(testID, "agent-steps", "marker")} {...slotProps("agent-steps-marker")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={c.marker}>
        {running ? <Pulse testID={partId(testID, "agent-steps", "dot")} className={c.dot} /> : null}
        {step.state === "done" ? (
          <PartClasses.Provider value={{ icon: { slot: "agent-steps-done", className: c.done, colorClassName: c.done, testID: partId(testID, "agent-steps", "done") } }}>
            <Icon name="check" />
          </PartClasses.Provider>
        ) : null}
        {step.state === "failed" ? (
          <PartClasses.Provider value={{ icon: { slot: "agent-steps-failed", className: c.failed, colorClassName: c.failed, testID: partId(testID, "agent-steps", "failed") } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        ) : null}
      </View>
      {/* Labels and sources are text a server named, never Markdown. */}
      <Text testID={partId(testID, "agent-steps", "label")} {...slotProps("agent-steps-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(label.view, label.text)}>
        {step.label}
      </Text>
      {step.source ? (
        <Text testID={partId(testID, "agent-steps", "source")} {...slotProps("agent-steps-source")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(source.view, source.text)}>
          {str.parts("via", { source: step.source })}
        </Text>
      ) : null}
    </Enter>
  );
}

/**
 * The tools an agent has run this turn, newest last: a pulsing dot while one runs, a tick when it is done, a cross when it failed, each with where
 * it ran. The same spec as the web's, through Uniwind; the phone keeps three rows, not five.
 */
export function AgentSteps({ steps = [], max = 0, summary = false, expanded, onExpandedChange, classNames, className, strings, style, testID, ...rest }: AgentStepsProps) {
  const str = useStrings("agent-steps", strings);
  const [open = false, setOpen] = useControllable(expanded, onExpandedChange);
  const c = slotsOf(classNames);
  const { shown, hidden } = visibleSteps(steps, max > 0 ? max : 3);
  if (steps.length === 0) return null;
  const more = splitType(c.more);
  const list = (
    <View accessibilityLabel={str("label")} {...(summary ? {} : rootProps(rest))} testID={partId(testID, "agent-steps", "root")} {...slotProps("agent-steps")} accessibilityRole="list" className={nativeClasses(splitType(c.root).view, !summary && className)} style={summary ? undefined : style}>
      {hidden > 0 ? (
        <Text testID={partId(testID, "agent-steps", "more")} {...slotProps("agent-steps-more")} className={nativeClasses(more.view, more.text)}>
          {str.parts("earlier", { count: hidden })}
        </Text>
      ) : null}
      {shown.map((st) => (
        <Step key={st.key} step={st} strings={strings} c={c} testID={testID} />
      ))}
    </View>
  );
  if (!summary) return list;
  const trigger = splitType(nativeClasses(phoneVariants(c.summary), phone({ open })["agent-steps-summary"]));
  return (
    <Collapsible {...rest} testID={testID} expanded={open} onExpandedChange={setOpen} className={className} style={style}>
      <CollapsibleTrigger asChild>
        <Pressable testID={partId(testID, "agent-steps", "summary")} {...slotProps("agent-steps-summary")} accessibilityRole="button" accessibilityState={{ expanded: open }} hitSlop={8} className={trigger.view}>
          <Text maxFontSizeMultiplier={fontScale.content} className={trigger.text}>
            {str("summary", { count: steps.length })}
          </Text>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
            <PartClasses.Provider value={{ icon: { slot: "agent-steps-chevron", className: phoneVariants(c.chevron), colorClassName: phoneVariants(c.chevron) } }}>
              <Icon name="chevron-down" />
            </PartClasses.Provider>
          </View>
        </Pressable>
      </CollapsibleTrigger>
      <CollapsibleContent>{list}</CollapsibleContent>
    </Collapsible>
  );
}
