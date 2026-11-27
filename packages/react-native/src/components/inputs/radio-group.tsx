import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Platform, Text, View, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { defineVariants, radioGroupPhone, radioGroupSpec } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { phoneClasses } from "../../lib/choice";
import { bezier } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import * as RadioGroupPrimitive from "../../primitives/radio-group";
import { ChosenContext, useFormField } from "./field";

export type RadioGroupAppearance = "list" | "pills" | "cards";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const radio = defineVariants(radioGroupSpec, { merge: nativeClasses });

/** The dot grows from the ring's centre as the old one shrinks away; Uniwind styles the Animated view from its classes. */
const AnimatedView = withUniwind(Animated.View);

/** What the items read from their group: how they are drawn, which one is chosen, and how to choose one. */
/** A card's parts draw the same classes whatever the group says, so they are read once. */
const {
  "radio-group-card-preview": CARD_PREVIEW,
  "radio-group-card-head": CARD_HEAD,
  "radio-group-card-label": CARD_LABEL,
  "radio-group-card-tags": CARD_TAGS,
  "radio-group-card-description": CARD_DESCRIPTION,
} = radio({ appearance: "cards" });

const GroupContext = createContext<{ appearance: RadioGroupAppearance; value: string; choose: (value: string) => void; testID?: string }>({ appearance: "list", value: "", choose: () => {} });

/** What a card's parts read from their card: its test id prefix. */
const CardContext = createContext<{ testID?: string }>({});

export interface RadioGroupProps extends RootProps {
  /** The `RadioGroupItem`s, each in its own horizontal Field with its label (a card is the whole item). */
  children?: ReactNode;
  /** The chosen item's `value`. Empty or left out, nothing is chosen. Left out and uncontrolled, the group holds its own (start it with `defaultValue`). */
  value?: string;
  /** The starting choice of an uncontrolled group. */
  defaultValue?: string;
  /** Called with the `value` of the item the tap chose. */
  onValueChange?: (value: string) => void;
  /** list is a ring and a label per row. pills is drawn as the list on the phone. cards is a card per option, stacked one per row. */
  appearance?: RadioGroupAppearance;
  /** The whole group, for a write in flight or a person who may read but not change it. Say why near it. */
  disabled?: boolean;
  /** The group's accessible name when no FieldLabel names it. */
  "aria-label"?: string;
  /** Classes over the group, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's RadioGroup: the same parts and names as the web's, on the vendored rn-primitives RadioGroup. The group's name is the label of
 * the Field around it, which the group reads as its accessibility label (iOS and Android never read a group's own name, so there the drawn
 * question is read before the options).
 */
export function RadioGroup({ children, value, defaultValue, onValueChange, appearance = "list", disabled = false, className, style, testID, "aria-label": ariaLabel, ...rest }: RadioGroupProps) {
  const form = useFormField();
  const [own, setOwn] = useState(defaultValue ?? "");
  const current = value ?? own;
  const choose = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const { "radio-group": groupClass } = radio({ appearance: appearance === "pills" ? "list" : appearance });
  return (
    <GroupContext.Provider value={{ appearance, value: current, choose, testID }}>
      <ChosenContext.Provider value={current}>
      <RadioGroupPrimitive.Root
        testID={partId(testID, "radio-group", "root")}
        {...slotProps("radio-group")}
        value={current}
        onValueChange={choose}
        disabled={disabled}
        accessibilityLabel={ariaLabel ?? (form?.label || undefined)}
        accessibilityHint={form?.hint}
        accessibilityState={{ disabled }}
        {...rootProps(rest)}
        className={nativeClasses(phoneClasses(groupClass), className)}
        style={style}
      >
        {children}
      </RadioGroupPrimitive.Root>
      </ChosenContext.Provider>
    </GroupContext.Provider>
  );
}

/** The words of the first part of this type in the children (its string child), `undefined` when there is none. */
function wordsOf(children: ReactNode, type: unknown): string | undefined {
  let found: string | undefined;
  Children.forEach(children, (child) => {
    if (found !== undefined || !isValidElement(child)) return;
    const kids = (child.props as { children?: ReactNode }).children;
    if (child.type === type) found = typeof kids === "string" ? kids : "";
    else found = wordsOf(kids, type);
  });
  return found;
}

/** The labels of the tag chips in a card's `RadioGroupCardTags` (each chip's `label` or its string child). */
function tagWords(children: ReactNode): string[] {
  const out: string[] = [];
  const walk = (nodes: ReactNode, inTags: boolean) =>
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      const props = child.props as { children?: ReactNode; label?: unknown };
      const tags = inTags || child.type === RadioGroupCardTags;
      if (inTags && typeof props.label === "string") out.push(props.label);
      else if (inTags && typeof props.children === "string") out.push(props.children);
      else walk(props.children, tags);
    });
  walk(children, false);
  return out;
}

export interface RadioGroupItemProps extends RootProps {
  /** What a card holds: its `RadioGroupCardPreview`, `RadioGroupCardHead` and `RadioGroupCardDescription`; on a pills group, the words. A ring draws only its dot, so leave it out there. */
  children?: ReactNode;
  /** The key this item chooses: what the group's `value` is when this one is chosen. */
  value: string;
  /** This one option, for a choice the person may not make. Say why in its description. */
  disabled?: boolean;
  /** Classes over the item, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * One option. In a `list` group it is the ring and its dot, its label the FieldLabel of the horizontal Field around it. In a `cards` group it
 * is the whole card (the card is the radio, so its edge says it is chosen). On a pills group the phone draws the ring, with the words beside it.
 */
export function RadioGroupItem({ children, value, disabled = false, className, style, testID: own, ...rest }: RadioGroupItemProps) {
  const { t } = useTheme();
  const form = useFormField();
  const group = useContext(GroupContext);
  const press = usePress({ disabled });
  const chosen = group.value === value;
  const card = group.appearance === "cards";
  const listed = !card;
  const testID = own ?? group.testID;
  const { "radio-group-item": itemClass, "radio-group-indicator": dotClass } = radio({ appearance: card ? "cards" : "list" });
  // The row's words press the item: the field calls this.
  const register = form?.toggle;
  useEffect(() => {
    if (!register || !listed) return;
    register.current = press.disabled ? null : () => group.choose(value);
    return () => {
      register.current = null;
    };
  });
  const grow = useRef(new Animated.Value(chosen ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.timing(grow, { toValue: chosen ? 1 : 0, duration: t.motion.duration.quick, easing: bezier(t.motion.easing.out), useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [chosen, grow, t.motion.duration.quick, t.motion.easing.out]);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const ring = press.focused ? { boxShadow: t.elevation.shadow.focus } : undefined;
  if (card) {
    const label = wordsOf(children, RadioGroupCardLabel);
    const description = wordsOf(children, RadioGroupCardDescription);
    // The tags, then the description, are said after the name: "In use. Spaces and channels in a rail on the left."
    const hint = [...tagWords(children), description].filter(Boolean).join(". ");
    return (
      <CardContext.Provider value={{ testID }}>
        <RadioGroupPrimitive.Item
          testID={partId(testID, "radio-group", "card")}
          {...slotProps("radio-group-item")}
          value={value}
          disabled={disabled}
          accessibilityLabel={label || undefined}
          accessibilityHint={hint || undefined}
          {...press.handlers}
          {...rootProps(rest)}
          className={nativeClasses(phoneClasses(itemClass), chosen && radioGroupPhone.card, disabled && "opacity-disabled", className)}
          data-af-force={force}
          style={[chosen ? { boxShadow: `inset 0 0 0 ${t.border.width.hairline}px ${t.color.text.strong}` } : press.focused ? { boxShadow: t.elevation.shadow.focus } : undefined, style]}
        >
          {children}
        </RadioGroupPrimitive.Item>
      </CardContext.Provider>
    );
  }
  const item = (
    <RadioGroupPrimitive.Item
      testID={partId(testID, "radio-group", "option")}
      {...slotProps("radio-group-item")}
      value={value}
      disabled={disabled}
      accessibilityLabel={form?.label || undefined}
      accessibilityHint={form?.hint}
      hitSlop={hitSlopTo(t.size.target.min, t.choice.ringSize)}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(phoneClasses(itemClass), chosen && radioGroupPhone.ring, disabled && "opacity-disabled", className)}
      data-af-force={force}
      style={[ring, style]}
    >
      <RadioGroupPrimitive.Indicator forceMount asChild>
        <AnimatedView
          testID={partId(testID, "radio-group", "dot")}
          {...slotProps("radio-group-indicator")}
          className={nativeClasses(phoneClasses(dotClass))}
          style={{ opacity: grow, transform: [{ scale: grow }] }}
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
  // A pills group is drawn as the list on the phone: the ring, then the words.
  if (group.appearance === "pills" && children)
    return (
      <View className="flex-row items-start gap-choice-gap py-choice-padding">
        {item}
        <Text maxFontSizeMultiplier={fontScale.content} className="text-body font-sans text-foreground">
          {children}
        </Text>
      </View>
    );
  return item;
}

interface CardPartProps extends RootProps {
  children?: ReactNode;
  className?: string;
}

/** What a horizontal Field reads to lay out its row for this control, and to tell its label the item is chosen. */
RadioGroupItem.fieldChoice = "radio" as const;

export interface RadioGroupCardPreviewProps extends CardPartProps {
  /** The picture: a small drawing of a layout, a theme's colours. Decorative: the card's label names the option. */
  children?: ReactNode;
  /** Classes over this part, merged over its own. */
  className?: string;
}
export interface RadioGroupCardHeadProps extends CardPartProps {
  /** The `RadioGroupCardLabel` and its `RadioGroupCardTags`, on one wrapping row. */
  children?: ReactNode;
  /** Classes over this part, merged over its own. */
  className?: string;
}
export interface RadioGroupCardLabelProps extends CardPartProps {
  /** The option's name. */
  children?: ReactNode;
  /** Classes over this part, merged over its own. */
  className?: string;
}
export interface RadioGroupCardTagsProps extends CardPartProps {
  /** Tag chips ("In use", "Default", "Coming soon"). */
  children?: ReactNode;
  /** Classes over this part, merged over its own. */
  className?: string;
}
export interface RadioGroupCardDescriptionProps extends CardPartProps {
  /** A few words more. */
  children?: ReactNode;
  /** Classes over this part, merged over its own. */
  className?: string;
}

/** A card's picture, at its top. Hidden from assistive technology. */
export function RadioGroupCardPreview({ children, className, testID }: RadioGroupCardPreviewProps) {
  const card = useContext(CardContext);
  return (
    <View testID={partId(testID ?? card.testID, "radio-group", "cardPreview")} {...slotProps("radio-group-card-preview")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={nativeClasses(CARD_PREVIEW, className)}>
      {children}
    </View>
  );
}

/** The row of a card's label and its tags. */
export function RadioGroupCardHead({ children, className, testID }: RadioGroupCardHeadProps) {
  const card = useContext(CardContext);
  return (
    <View testID={partId(testID ?? card.testID, "radio-group", "cardHead")} {...slotProps("radio-group-card-head")} className={nativeClasses(CARD_HEAD, className)}>
      {children}
    </View>
  );
}

/** A card's name: what the card is called. */
export function RadioGroupCardLabel({ children, className, testID }: RadioGroupCardLabelProps) {
  const card = useContext(CardContext);
  return (
    <Text testID={partId(testID ?? card.testID, "radio-group", "cardLabel")} {...slotProps("radio-group-card-label")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(CARD_LABEL, className)}>
      {children}
    </Text>
  );
}

/** The chips after a card's label. They are read as part of its hint. */
export function RadioGroupCardTags({ children, className, testID }: RadioGroupCardTagsProps) {
  const card = useContext(CardContext);
  return (
    <View testID={partId(testID ?? card.testID, "radio-group", "cardTags")} {...slotProps("radio-group-card-tags")} className={nativeClasses(CARD_TAGS, className)}>
      {children}
    </View>
  );
}

/** A card's description, read after its name. */
export function RadioGroupCardDescription({ children, className, testID }: RadioGroupCardDescriptionProps) {
  const card = useContext(CardContext);
  return (
    <Text testID={partId(testID ?? card.testID, "radio-group", "cardDescription")} {...slotProps("radio-group-card-description")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(CARD_DESCRIPTION, className)}>
      {children}
    </Text>
  );
}
