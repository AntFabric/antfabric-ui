import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, toastSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { announce, hitSlopTo } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";

export type ToastVariant = "success" | "danger" | "info";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's transition and entrance, which the phone does with `Enter` and Animated). */
const toast = defineVariants(toastSpec, { merge: nativeClasses });

/** The entrance (an Animated view Uniwind reads `className` on) and the pill that fades and drops back (an Animated Pressable, which is Uniwind's). */
const Enter = withUniwind(Entering);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** The classes of the toast a part is in, and what pressing its action does to it. */
interface ToastContext {
  classes: ReturnType<typeof toast>;
  act: () => void;
  testID?: string;
}
const Toast_ = createContext<ToastContext | null>(null);
const useToast = (part: string): ToastContext => {
  const c = useContext(Toast_);
  if (!c) throw new Error(`${part} must be inside a Toast`);
  return c;
};

export interface ToastProps extends RootProps {
  /** A `ToastTitle` (the message), an optional `ToastDescription` and a `ToastAction`. The words are announced when the toast appears or they change. */
  children?: ReactNode;
  /** success and info are announced politely; danger assertively. */
  variant?: ToastVariant;
  /** Gone: the pill fades back up. A tap on the toast or on its action sets it; the app unmounts the toast on onDismiss. */
  dismissed?: boolean;
  /** How long it stays, in milliseconds, before it dismisses itself (doubled while a screen reader is on). `0` keeps it until it is dismissed. */
  duration?: number;
  /** The toast went: a tap on it, its duration running out, or its action. The app unmounts it, which frees its slot. */
  onDismiss?: () => void;
  /** Classes over the root, merged over the toast's own (through Uniwind). */
  className?: string;
  /** This toast's built-in text (what a tap does, as an accessibility hint) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toast"]>;
  style?: ViewStyle;
}

/** The words of a node: its strings and numbers, through the elements it holds. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const is = (child: ReactNode, part: unknown): child is ReactElement<{ children?: ReactNode; onPress?: () => void }> => isValidElement(child) && child.type === part;

/**
 * A short sentence about something that just happened, on an ink pill that leaves by itself. The phone's Toast is the web's, from the same
 * spec through Uniwind: the whole toast is the dismiss target (a tap), and its action is its own tap. iOS has no live regions, so its words
 * are spoken with the screen reader's announcement call when it appears; Undo is also an accessibility action on the toast.
 */
export function Toast({ variant = "success", dismissed = false, duration = 0, onDismiss, className, children, strings, style, testID, ...rest }: ToastProps) {
  const { t } = useTheme();
  const str = useStrings("toast", strings);
  // The toast leaves by itself once tapped; the app hears about it and unmounts it.
  const [gone, setGone] = useControllable(dismissed);
  const classes = toast({ variant });
  const { toast: rootClass, "toast-icon": iconClass, "toast-body": bodyClass } = classes;
  const root = splitType(rootClass);
  const list = Children.toArray(children);
  const actions = list.filter((c) => is(c, ToastAction));
  const body = list.filter((c) => !is(c, ToastAction));
  const words = list.filter((c) => is(c, ToastTitle) || is(c, ToastDescription)).map((c) => textOf((c as ReactElement<{ children?: ReactNode }>).props.children)).filter(Boolean).join(". ");
  const action = actions[0] as ReactElement<{ children?: ReactNode; onPress?: () => void }> | undefined;
  const actionLabel = action ? textOf(action.props.children) : "";
  const out = useRef(new Animated.Value(gone ? 0 : 1)).current;
  useEffect(() => {
    const run = Animated.timing(out, { toValue: gone ? 0 : 1, duration: t.motion.duration.base, useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [gone, out, t.motion.duration.base]);
  const dismiss = () => {
    setGone(true);
    onDismiss?.();
  };
  // The action puts the toast away too: it is reported as a dismissal, so the app unmounts it and frees its slot.
  const act = () => dismiss();
  // iOS has no live regions: the message is spoken when it appears (an error cuts in, the rest wait their turn).
  useEffect(() => {
    if (!gone && words) announce(words);
  }, [words, variant]); // eslint-disable-line react-hooks/exhaustive-deps
  // The clock: twice as long while a screen reader is on, so the message can be read and Undo reached.
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  useEffect(() => {
    if (!duration || gone) return;
    let id: ReturnType<typeof setTimeout> | undefined;
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled().then((on) => {
      if (alive) id = setTimeout(() => dismissRef.current(), on ? duration * 2 : duration);
    });
    return () => {
      alive = false;
      if (id) clearTimeout(id);
    };
  }, [duration, gone, words]);
  return (
    <Toast_.Provider value={{ classes, act, testID }}>
      <View {...rootProps(rest)} className="self-stretch max-w-full">
        <Enter motion="drop">
          <AnimatedPressable
            accessibilityLabel={words}
            accessibilityHint={str("dismiss")}
            accessibilityElementsHidden={gone}
            importantForAccessibility={gone ? "no-hide-descendants" : "auto"}
            // Undo is also an accessibility action on the announcement (the VoiceOver rotor, TalkBack's actions menu).
            accessibilityActions={actionLabel ? [{ name: "action", label: actionLabel }] : undefined}
            onAccessibilityAction={(e) => {
              if (e.nativeEvent.actionName !== "action") return;
              action?.props.onPress?.();
              act();
            }}
            disabled={gone}
            onPress={dismiss}
            testID={partId(testID, "toast", "root")}
            {...slotProps("toast")}
            className={nativeClasses(root.view, className)}
            // The 8pt corner is the phone pill's own (1.2's literal); the shadow is the token's; the exit is Animated.
            style={[{ borderRadius: 8 }, shadowStyle(t, "pill"), { opacity: out, transform: [{ translateY: out.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }] }, style]}
          >
            <PartClasses.Provider value={{ icon: { slot: "toast-icon", className: iconClass, colorClassName: iconClass, testID: partId(testID, "toast", "icon") } }}>
              <Icon name={variant === "danger" ? "circle-alert" : variant === "success" ? "circle-check" : "info"} />
            </PartClasses.Provider>
            <View testID={partId(testID, "toast", "body")} {...slotProps("toast-body")} className={bodyClass}>
              {body}
            </View>
            {actions}
          </AnimatedPressable>
        </Enter>
      </View>
    </Toast_.Provider>
  );
}

export interface ToastTitleProps extends RootProps {
  children?: ReactNode;
  /** Classes over the title, merged over its own (through Uniwind). */
  className?: string;
}

/** The message: past tense for a confirmation, imperative for a fixable refusal. Two lines at most. */
export function ToastTitle({ className, children, testID, ...rest }: ToastTitleProps) {
  const { classes: { "toast-title": titleClass }, testID: parent } = useToast("ToastTitle");
  return (
    <Text testID={partId(testID ?? parent, "toast", "message")} {...slotProps("toast-title")} {...rootProps(rest)} numberOfLines={2} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(titleClass, className)}>
      {children}
    </Text>
  );
}

export interface ToastDescriptionProps extends RootProps {
  children?: ReactNode;
  /** Classes over the description, merged over its own (through Uniwind). */
  className?: string;
}

/** A second line under the message, quieter: what to do next. Two lines at most. */
export function ToastDescription({ className, children, testID, ...rest }: ToastDescriptionProps) {
  const { classes: { "toast-description": descriptionClass }, testID: parent } = useToast("ToastDescription");
  return (
    <Text testID={partId(testID ?? parent, "toast", "description")} {...slotProps("toast-description")} {...rootProps(rest)} numberOfLines={2} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(descriptionClass, className)}>
      {children}
    </Text>
  );
}

export interface ToastActionProps extends RootProps {
  /** One verb, usually Undo. It takes its own tap. */
  children?: ReactNode;
  /** Classes over the chip, merged over its own (through Uniwind). */
  className?: string;
  /** The tap. The toast goes too, so onDismiss follows it. */
  onPress?: () => void;
}

/** The toast's one action: a word on a chip of its ink, with its own tap (so a near miss lands on it, not on the toast's dismissal). */
export function ToastAction({ className, children, onPress, testID, ...rest }: ToastActionProps) {
  const { t } = useTheme();
  const { classes: { "toast-action": actionClass }, act, testID: parent } = useToast("ToastAction");
  const press = usePress();
  const chip = splitType(actionClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The chip is drawn small; its touch area is the profile's hit size, so a near miss lands on Undo instead of dismissing the toast.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  return (
    <Pressable
      testID={partId(testID ?? parent, "toast", "action")}
      {...slotProps("toast-action")}
      {...rootProps(rest)}
      accessibilityRole="button"
      accessibilityLabel={textOf(children)}
      hitSlop={box ? hitSlopTo(t.size.target.min, box.h, box.w) : undefined}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      onPress={() => {
        onPress?.();
        act();
      }}
      {...press.handlers}
      className={nativeClasses(chip.view, className)}
      data-af-force={force}
    >
      <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(chip.text)} data-af-force={force}>
        {children}
      </Text>
    </Pressable>
  );
}
