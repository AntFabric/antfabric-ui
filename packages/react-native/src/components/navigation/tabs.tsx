import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Animated, Easing, Platform, ScrollView, Text, View, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { cap, defineVariants, tabsPhone, tabsSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, setRef, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import * as TabsPrimitive from "../../primitives/tabs";

export type TabsOrientation = "horizontal" | "vertical";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and the phone's own. */
const tabs = defineVariants(tabsSpec, { merge: nativeClasses });
const phone = defineVariants(tabsPhone, { merge: nativeClasses });

/** The bar scales in and fades as its tab is chosen: Animated styles over the spec's classes. */
const AnimatedView = withUniwind(Animated.View);

/** The label's line, one step over its size (1.2 drew `lineHeight: 1.2`); the digits' line is their size. Neither names a part. */
const LABEL = "leading-[1.2]";
const DIGITS = "leading-[1] tabular-nums";

/** What the list and its triggers read from the root, and where a trigger tells the list where it sits (to scroll the chosen one into view). */
const TabsContext = createContext<{ orientation: TabsOrientation; rule: boolean; full: boolean; testID?: string; strings?: Partial<KitStrings["tabs"]>; spots: MutableRefObject<Record<string, { x: number; width: number }>> }>({
  orientation: "horizontal",
  rule: true,
  full: false,
  spots: { current: {} },
});

/** What a trigger's parts read from their trigger: whether it is the chosen one, its text classes and the state it is in. */
const TriggerContext = createContext<{ active: boolean; register: (count: { count: number; more: boolean } | null) => void }>({ active: false, register: () => {} });

export interface TabsProps extends RootProps {
  /** The `TabsList` and a `TabsContent` for each tab. */
  children?: ReactNode;
  /** The chosen tab's `value`. Empty, or a value no tab has, chooses none: no bar under any tab. Left out, the tabs hold their own (start it with `defaultValue`). */
  value?: string;
  /** The starting tab of tabs that hold their own. */
  defaultValue?: string;
  /** A horizontal list scrolls sideways; a vertical one is a column beside its panel. */
  orientation?: TabsOrientation;
  /** The tabs share the width between them, labels centred. */
  full?: boolean;
  /** The hairline along the list. */
  rule?: boolean;
  /** Called with the `value` of the tab the tap chose. */
  onValueChange?: (value: string) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
  /** The tabs' built-in text (a count's spoken and written forms) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["tabs"]>;
}

/** The phone's Tabs: the same parts and names as the web's, on the vendored rn-primitives Tabs. */
export function Tabs({ value, defaultValue, onValueChange, orientation = "horizontal", full = false, rule = true, className, style, strings, testID, children, ...rest }: TabsProps) {
  const [chosen = defaultValue ?? "", setChosen] = useControllable(value, onValueChange);
  const spots = useRef<Record<string, { x: number; width: number }>>({});
  const { tabs: rootClass } = tabs({ orientation, rule, full });
  return (
    <TabsContext.Provider value={{ orientation, rule, full, testID, strings, spots }}>
      <TabsPrimitive.Root
        testID={partId(testID, "tabs", "root")}
        {...slotProps("tabs")}
        value={chosen}
        onValueChange={setChosen}
        orientation={orientation}
        {...rootProps(rest)}
        className={nativeClasses(orientation === "vertical" ? `${rootClass} mobile:flex-row` : `${rootClass} mobile:flex-col`, className)}
        style={style}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends RootProps {
  /** The `TabsTrigger`s. */
  children?: ReactNode;
  /** The list's accessibility label. */
  "aria-label"?: string;
  /** Classes over the list, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The strip of triggers: a horizontal list scrolls sideways when they do not fit, and the chosen one is scrolled to the middle when it changes. */
export function TabsList({ children, className, style, testID, "aria-label": ariaLabel, ...rest }: TabsListProps) {
  const { orientation, rule, full, spots, testID: rootId } = useContext(TabsContext);
  const { value: chosen } = TabsPrimitive.useRootContext();
  const { "tabs-list": listClass } = tabs({ orientation, rule, full });
  const { "tabs-list-content": contentClass } = phone({ full });
  const scroll = useRef<ScrollView>(null);
  const view = useRef(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const spot = spots.current[chosen];
    if (spot) scroll.current?.scrollTo({ x: Math.max(0, spot.x - (view.current - spot.width) / 2), animated: true });
  }, [chosen, spots]);
  if (orientation === "vertical")
    return (
      <TabsPrimitive.List testID={testID ?? partId(rootId, "tabs", "list")} {...slotProps("tabs-list")} accessibilityLabel={ariaLabel} {...rootProps(rest)} className={nativeClasses(listClass, "mobile:flex-col", className)} style={style}>
        {children}
      </TabsPrimitive.List>
    );
  return (
    <TabsPrimitive.List asChild>
      <ScrollView
        ref={(el) => {
          scroll.current = el;
          setRef(rest.ref as never, el);
        }}
        onLayout={(e) => {
          view.current = e.nativeEvent.layout.width;
        }}
        horizontal
        showsHorizontalScrollIndicator={false}
        testID={testID ?? partId(rootId, "tabs", "list")}
        {...slotProps("tabs-list")}
        accessibilityLabel={ariaLabel}
        {...rootProps({ ...rest, ref: undefined })}
        className={nativeClasses(listClass, className)}
        contentContainerClassName={contentClass}
        style={style}
      >
        {children}
      </ScrollView>
    </TabsPrimitive.List>
  );
}

export interface TabsTriggerProps extends RootProps {
  /** The tab's key: the `value` of the `TabsContent` it opens, and what `onValueChange` reports. */
  value: string;
  /** What names the tab: its words, an `<Icon>` before them, a `TabsCount` after. Anything else after the words is a trailing slot. */
  children?: ReactNode;
  /** Dimmed and not pressable. It stays in the list so its place is seen. */
  disabled?: boolean;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The words of the trigger's text children: what its name starts from. */
function wordsOf(children: ReactNode): string {
  let words = "";
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (typeof child === "string" || typeof child === "number") words += (words ? " " : "") + child;
      else if (isValidElement(child)) walk((child.props as { children?: ReactNode }).children);
    });
  walk(children);
  return words;
}

/** One tab. Its name is its words and, when it has a `TabsCount`, "Files, 12" (or "Assets, more than 100" for a count that is a floor). */
export function TabsTrigger({ value, children, disabled = false, className, style, testID, ...rest }: TabsTriggerProps) {
  const { t } = useTheme();
  const { orientation, rule, full, spots, strings, testID: rootId } = useContext(TabsContext);
  const str = useStrings("tabs", strings);
  const { value: chosen } = TabsPrimitive.useRootContext();
  const on = chosen === value;
  const press = usePress({ disabled });
  const classes = tabs({ orientation, rule, full });
  const { "tabs-trigger": triggerClass, "tabs-indicator": indicatorClass, "tabs-icon": iconClass } = classes;
  const { "tabs-trigger": chosenTrigger } = phone({ active: on, full });
  const { view: viewClass, text: textClass } = splitType(nativeClasses(triggerClass, chosenTrigger));
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // A `TabsCount` inside tells its trigger the number (through the context, so a wrapper around it still counts).
  const [counted, setCounted] = useState<{ count: number; more: boolean } | null>(null);
  const words = wordsOf(children);
  const label = counted && words ? (counted.more ? str("labelWithCountMore", { label: words, count: counted.count }) : str("labelWithCount", { label: words, count: counted.count })) : undefined;
  // The bar grows in under the chosen tab and fades from the one it left.
  const bar = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.timing(bar, { toValue: on ? 1 : 0, duration: t.motion.duration.base, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [on, bar, t.motion.duration.base]);
  return (
    <TabsPrimitive.Trigger
      testID={testID ?? partId(rootId, "tabs", "trigger")}
      {...slotProps("tabs-trigger")}
      value={value}
      disabled={press.disabled}
      accessibilityLabel={label}
      onLayout={(e) => {
        spots.current[value] = { x: e.nativeEvent.layout.x, width: e.nativeEvent.layout.width };
      }}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(viewClass, className)}
      data-af-force={force}
      style={style}
    >
      <TriggerContext.Provider value={{ active: on, register: setCounted }}>
        <PartClasses.Provider value={{ icon: { slot: "tabs-icon", className: iconClass, colorClassName: textClass, force, testID: partId(testID ?? rootId, "tabs", "icon") } }}>
          {Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(textClass, LABEL)} data-af-force={force}>
                {child}
              </Text>
            ) : (
              child
            ),
          )}
        </PartClasses.Provider>
      </TriggerContext.Provider>
      <AnimatedView
        testID={partId(testID ?? rootId, "tabs", "indicator")}
        {...slotProps("tabs-indicator")}
        pointerEvents="none"
        className={nativeClasses(indicatorClass)}
        style={{ opacity: bar, transform: [orientation === "vertical" ? { scaleY: bar } : { scaleX: bar }] }}
      />
    </TabsPrimitive.Trigger>
  );
}

export interface TabsCountProps extends RootProps {
  /** How many are in the tab, never how many need you: a quiet bordered chip, never the brand colour. 0 draws none; over 99 reads 99+. */
  count: number;
  /** The count is a floor (a capped read): drawn `100+` and said "more than 100". */
  more?: boolean;
  /** Classes over the chip, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The chip of a tab's count, hidden from assistive technology: the trigger's name carries the number. */
export function TabsCount({ count, more = false, className, style, testID, ...rest }: TabsCountProps) {
  const { orientation, rule, full, strings, testID: rootId } = useContext(TabsContext);
  const str = useStrings("tabs", strings);
  const { active, register } = useContext(TriggerContext);
  const { "tabs-count": countClass } = tabs({ orientation, rule, full });
  const { "tabs-count": chosenCount } = phone({ active });
  const { view, text } = splitType(nativeClasses(countClass, chosenCount));
  // The trigger's name joins the number to its words.
  useEffect(() => {
    if (count <= 0) return;
    register({ count, more });
    return () => register(null);
  }, [count, more, register]);
  if (count <= 0) return null;
  return (
    <View
      testID={testID ?? partId(rootId, "tabs", "count")}
      {...slotProps("tabs-count")}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rootProps(rest)}
      className={nativeClasses(view, className)}
      style={style}
    >
      <Text maxFontSizeMultiplier={fontScale.chrome} className={nativeClasses(text, DIGITS)}>
        {more ? str("countMore", { count }) : cap(count, 99)}
      </Text>
    </View>
  );
}

export interface TabsContentProps extends RootProps {
  /** The `value` of the tab that opens this panel. */
  value: string;
  /** What the tab shows. */
  children?: ReactNode;
  /** Keeps the panel drawn (hidden) while another tab is chosen. */
  forceMount?: true;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The panel a tab opens: drawn only while its tab is chosen. Swiping the content does not change tab. */
export function TabsContent({ value, children, forceMount, className, style, testID, ...rest }: TabsContentProps) {
  const { orientation, rule, full, testID: rootId } = useContext(TabsContext);
  const { "tabs-content": contentClass } = tabs({ orientation, rule, full });
  return (
    <TabsPrimitive.Content testID={testID ?? partId(rootId, "tabs", "content")} {...slotProps("tabs-content")} value={value} forceMount={forceMount} {...rootProps(rest)} className={nativeClasses(contentClass, className)} style={style}>
      {children}
    </TabsPrimitive.Content>
  );
}
