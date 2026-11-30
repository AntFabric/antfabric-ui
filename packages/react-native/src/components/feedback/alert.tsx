import { Children, createContext, isValidElement, useContext, useEffect, useRef, type ReactElement, type ReactNode } from "react";
import { Animated, Platform, Text, View, type ViewStyle } from "react-native";
import { alertSpec, defineVariants, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { Icon, type IconName } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { Button } from "../actions/button";

export type AlertVariant = "neutral" | "brand" | "warning" | "danger";
export type AlertActionVariant = "secondary" | "primary";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's transition and entrance, which the phone does with Animated and `Enter`). */
const alert = defineVariants(alertSpec, { merge: nativeClasses });

/** The entrance (an Animated view Uniwind reads `className` on) and the fade-out (an Animated `View`, which is Uniwind's). */
const Enter = withUniwind(Entering);
const Fade = Animated.createAnimatedComponent(View);

/** The glyph an alert draws when it is given none: one per variant, so a warning reads as one without the product picking a glyph. */
const VARIANT_ICON: Record<AlertVariant, IconName> = { neutral: "info", brand: "info", warning: "triangle-alert", danger: "circle-alert" };

/** The classes of the alert a part is in: its title's and description's ink follow the alert's variant. */
const AlertClasses = createContext(alert());
const { "alert-action": ACTION_CLASS } = alert();

export interface AlertProps extends RootProps {
  /** An `AlertTitle`, an `AlertDescription` and an `AlertAction`, which sits under the words (a phone is too narrow for text and a button side by side). The words are announced when the alert appears or they change. */
  children?: ReactNode;
  /** neutral: the state you are in. brand: the product's assistant did this, never an outage. warning: something will go wrong if left. danger: it already failed. */
  variant?: AlertVariant;
  /** The glyph before the words. Left out, the variant's own: `info` for neutral and brand, `triangle-alert` for warning, `circle-alert` for danger; `""` draws none. */
  icon?: IconName;
  /** Tips and announcements can be dismissed; an alert that states a fact cannot. */
  dismissible?: boolean;
  /** Dismissed: the alert fades out. The × sets it; the app unmounts the alert on onDismiss. */
  dismissed?: boolean;
  /** The × was pressed. */
  onDismiss?: () => void;
  /** Classes over the root, merged over the alert's own (through Uniwind). */
  className?: string;
  /** This alert's built-in text (the × label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["alert"]>;
  style?: ViewStyle;
}

/** The words of a node: its strings and numbers, through the elements it holds. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const is = (child: ReactNode, part: unknown): child is ReactElement<{ children?: ReactNode }> => isValidElement(child) && child.type === part;

/**
 * A notice inside a pane that stays as long as it is true. The phone's Alert is the web's, from the same spec through Uniwind: a full-bleed strip
 * with a sunken fill and no rim. iOS has no live regions, so its words are spoken with the screen reader's announcement call when it appears.
 */
export function Alert({ variant = "neutral", icon: given, dismissible = false, dismissed = false, onDismiss, className, children, strings, style, testID, ...rest }: AlertProps) {
  const { t } = useTheme();
  const str = useStrings("alert", strings);
  // The alert fades itself out when dismissed; the app hears about it and unmounts it.
  const [gone, setGone] = useControllable(dismissed);
  const classes = alert({ variant });
  const { "alert-icon": iconClass, "alert-body": bodyClass } = classes;
  const icon = given ?? VARIANT_ICON[variant];
  const fade = useRef(new Animated.Value(gone ? 0 : 1)).current;
  const list = Children.toArray(children);
  const actions = list.filter((c) => is(c, AlertAction));
  const body = list.filter((c) => !is(c, AlertAction));
  const words = list.filter((c) => is(c, AlertTitle) || is(c, AlertDescription)).map((c) => textOf((c as ReactElement<{ children?: ReactNode }>).props.children)).filter(Boolean).join(". ");
  // iOS has no live regions: the alert is spoken when it appears (a failure cuts in).
  useEffect(() => {
    if (!gone && words) announce(words);
  }, [variant, words]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const run = Animated.timing(fade, { toValue: gone ? 0 : 1, duration: t.motion.duration.base, useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [gone, fade, t.motion.duration.base]);
  return (
    <Enter motion="fade" className="self-stretch">
      <Fade
        {...rootProps(rest)}
        testID={partId(testID, "alert", "root")}
        {...slotProps("alert")}
        accessibilityElementsHidden={gone}
        importantForAccessibility={gone ? "no-hide-descendants" : "auto"}
        className={nativeClasses(splitType(classes.alert).view, className)}
        // The 8pt corner is the phone strip's own (1.2's literal); the fade is Animated.
        style={[{ borderRadius: 8, opacity: fade }, gone && { pointerEvents: "none" }, style]}
      >
        {icon ? (
          // The glyph sits 2pt down against the first line of text.
          <PartClasses.Provider value={{ icon: { slot: "alert-icon", className: iconClass, colorClassName: iconClass, testID: partId(testID, "alert", "icon"), style: { marginTop: t.space["3xs"] } } }}>
            <Icon name={icon} />
          </PartClasses.Provider>
        ) : null}
        <AlertClasses.Provider value={classes}>
          <View testID={partId(testID, "alert", "body")} {...slotProps("alert-body")} className={bodyClass}>
            {body}
            {actions}
          </View>
        </AlertClasses.Provider>
        {dismissible ? (
          <Button
            size="icon-sm"
            variant="ghost"
            accessibilityLabel={str("dismiss")}
            onPress={() => {
            setGone(true);
            onDismiss?.();
          }}
            style={{ flexShrink: 0, marginEnd: -4 }}
          >
            <Icon name="x" />
          </Button>
        ) : null}
      </Fade>
    </Enter>
  );
}

export interface AlertTitleProps extends RootProps {
  children?: ReactNode;
  /** Classes over the title, merged over its own (through Uniwind). */
  className?: string;
}

/** The bold first line, in the ink of the alert's variant. */
export function AlertTitle({ className, children, testID, ...rest }: AlertTitleProps) {
  const { "alert-title": titleClass } = useContext(AlertClasses);
  return (
    <Text testID={partId(testID, "alert", "title")} {...slotProps("alert-title")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(titleClass, className)}>
      {children}
    </Text>
  );
}

export interface AlertDescriptionProps extends RootProps {
  children?: ReactNode;
  /** Classes over the description, merged over its own (through Uniwind). */
  className?: string;
}

/** The words: what is true, and what to do about it. It wraps; it is never truncated, because the point is to be read. */
export function AlertDescription({ className, children, testID, ...rest }: AlertDescriptionProps) {
  const { "alert-description": descriptionClass } = useContext(AlertClasses);
  return (
    <Text testID={partId(testID, "alert", "message")} {...slotProps("alert-description")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(descriptionClass, className)}>
      {children}
    </Text>
  );
}

export interface AlertActionProps extends RootProps {
  /** primary only when the alert holds the view's one primary action. */
  variant?: AlertActionVariant;
  /** The action. At most one: a second belongs on the screen this one opens. */
  children?: ReactNode;
  /** Classes over the action's box, merged over its own (through Uniwind). */
  className?: string;
  /** The tap. */
  onPress?: () => void;
}

/** The alert's one action: the kit's small Button, under the words. */
export function AlertAction({ variant = "secondary", className, children, onPress, testID, ...rest }: AlertActionProps) {
  return (
    <View testID={partId(testID, "alert", "action")} {...slotProps("alert-action")} className={nativeClasses(ACTION_CLASS, className)}>
      <Button variant={variant} size="sm" onPress={() => onPress?.()} {...rest}>
        {children}
      </Button>
    </View>
  );
}
