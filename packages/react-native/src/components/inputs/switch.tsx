import { useEffect, useRef, useState } from "react";
import { Animated, I18nManager, Platform, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { defineVariants, switchPhone, switchSpec, usePending } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { phoneClasses } from "../../lib/choice";
import { bezier } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import * as SwitchPrimitive from "../../primitives/switch";
import { useFormField } from "./field";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const switchClasses = defineVariants(switchSpec, { merge: nativeClasses });

/** The thumb slides by transform, as the native switches animate it; Uniwind styles the Animated view from its classes. */
const Thumb = withUniwind(Animated.View);

export interface SwitchProps extends RootProps {
  /** On or off. Left out, the switch holds its own (start it with `defaultChecked`). */
  checked?: boolean;
  /** The starting state of an uncontrolled switch. */
  defaultChecked?: boolean;
  /** Called with the value the tap moves the switch to. Given `checked` too, it reports a request: the switch is busy until the app answers with `checked`, or the handler's promise settles. */
  onCheckedChange?: (checked: boolean) => void;
  /** The app is saving the last change: the switch keeps its place, is dimmed and says it is busy, and taps do nothing until it clears. */
  loading?: boolean;
  disabled?: boolean;
  /** Read after the switch's name: it must be on. */
  required?: boolean;
  /** Classes over the track, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's Switch: the same track and thumb as the web's, drawn from the same spec through Uniwind, on the vendored rn-primitives Switch.
 * Each OS's own shape is in the tokens: UISwitch's 51 by 31 pill on iOS, Material's thin track under a bigger thumb on Android. Its name is
 * the label of the horizontal Field it sits in, or the `accessibilityLabel` you pass; a tap on the row's words toggles it.
 */
export function Switch({ checked, defaultChecked, onCheckedChange, loading = false, disabled = false, required = false, className, style, testID, ...rest }: SwitchProps) {
  const { t } = useTheme();
  const form = useFormField();
  const press = usePress({ disabled });
  const [own, setOwn] = useState(defaultChecked ?? false);
  const on = checked ?? own;
  // Controlled, a tap is a request: busy until the app answers. A switch never shows the result of a request before the app confirms it.
  const { pending, run } = usePending([checked]);
  const busy = loading || pending;
  const toggle = () => {
    if (busy) return;
    const next = !on;
    if (checked !== undefined && onCheckedChange) run(() => onCheckedChange(next));
    else {
      setOwn(next);
      onCheckedChange?.(next);
    }
  };
  // The row's words press the switch: the field calls this.
  const register = form?.toggle;
  useEffect(() => {
    if (!register) return;
    register.current = press.disabled ? null : toggle;
    return () => {
      register.current = null;
    };
  });
  const { switch: trackClass, "switch-thumb": thumbClass } = switchClasses();
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The thumb slides by transform.
  const x = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.timing(x, { toValue: on ? 1 : 0, duration: t.motion.duration.quick, easing: bezier(t.motion.easing.out), useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [on, x, t.motion.duration.quick, t.motion.easing.out]);
  return (
    <SwitchPrimitive.Root
      testID={partId(testID, "switch", "root")}
      {...slotProps("switch")}
      checked={on}
      onCheckedChange={() => toggle()}
      disabled={press.disabled}
      aria-busy={busy || undefined}
      accessibilityState={{ checked: on, disabled: press.disabled, busy }}
      accessibilityLabel={form?.label || undefined}
      accessibilityHint={[form?.hint, required && !form?.required ? "Required" : ""].filter(Boolean).join(". ") || undefined}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(phoneClasses(trackClass), on && switchPhone.on, busy && "opacity-secondary", className)}
      data-af-force={force}
      style={[press.focused ? { boxShadow: t.elevation.shadow.focus } : undefined, style]}
    >
      <Thumb
        testID={partId(testID, "switch", "thumb")}
        {...slotProps("switch-thumb")}
        className={nativeClasses(phoneClasses(thumbClass))}
        style={[{ boxShadow: t.switch.thumbShadow }, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, I18nManager.isRTL ? -t.switch.thumbTravel : t.switch.thumbTravel] }) }] }]}
      />
    </SwitchPrimitive.Root>
  );
}

/** What a horizontal Field reads to lay out its row for this control. */
Switch.fieldChoice = "switch" as const;
