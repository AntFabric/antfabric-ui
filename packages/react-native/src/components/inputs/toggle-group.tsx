import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Animated, I18nManager, PanResponder, ScrollView, Text, View, type ViewStyle } from "react-native";
import { cap, defineVariants, toggleGroupPhone, toggleGroupSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { phoneClasses } from "../../lib/choice";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import * as ToggleGroupPrimitive from "../../primitives/toggle-group";

export type ToggleGroupType = "single" | "multiple";
export type ToggleGroupSize = "sm" | "md";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and the phone's own. The phone has one size. */
const toggleGroup = defineVariants(toggleGroupSpec, { merge: nativeClasses });
const phone = defineVariants(toggleGroupPhone, { merge: nativeClasses });

/** The label's line, one step over its size (1.2 drew `lineHeight: 1.2`); the digits' line is their size. Neither names a part. */
const LABEL = "leading-[1.2]";
const DIGITS = "leading-[1] tabular-nums";

/** What the items read from the group: how it is drawn, what is chosen, the words it says and its test id. */
const GroupContext = createContext<{ full: boolean; chosen: string | string[]; disabled: boolean; testID?: string; strings?: Partial<KitStrings["toggle-group"]>; label?: string; place: (value: string, slot: Slot | null) => void }>({ full: false, chosen: "", disabled: false, place: () => {} });

/** Where a segment is in its track: what iOS 26's selection lens is placed from. */
interface Slot { x: number; y: number; w: number; h: number }

/** What an item's count reads from its item: whether it is chosen, and where it tells the item its number. */
const ItemContext = createContext<{ on: boolean; register: (count: { count: number; more: boolean } | null) => void }>({ on: false, register: () => {} });

export interface ToggleGroupProps<T extends ToggleGroupType = "single"> extends RootProps {
  /** The `ToggleGroupItem`s. */
  children?: ReactNode;
  /** `single` keeps one chosen (pressing the chosen one changes nothing), a segmented control. `multiple` lets each be on or off, a row of filters. */
  type?: T;
  /** What is chosen: an item's `value` for `single` (`""` or a value no item has, chooses none), the list of them for `multiple`. Left out, the group holds its own (start it with `defaultValue`). */
  value?: T extends "multiple" ? string[] : string;
  /** What a group that holds its own starts with. */
  defaultValue?: T extends "multiple" ? string[] : string;
  /** The web's size: the phone has one. */
  size?: ToggleGroupSize;
  /** Stretch the track to its column. Segments share the SPARE width, so a long label keeps its words. */
  full?: boolean;
  /** The track scrolls sideways instead of squeezing, for labels that cannot fit (130% text). */
  scrollable?: boolean;
  /** The whole group, for a write in flight or a person who may read but not change it. */
  disabled?: boolean;
  /** Called with what the tap chose: the item's `value` (`single`) or the list of them (`multiple`). */
  onValueChange?: (value: T extends "multiple" ? string[] : string) => void;
  /** The group's accessibility label. VoiceOver and TalkBack never read a container's name, so each segment says it after its own, as its hint. */
  "aria-label"?: string;
  /** Classes over the track, merged over its own. */
  className?: string;
  style?: ViewStyle;
  /** The group's built-in text (a count's spoken and written forms) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toggle-group"]>;
}

/** The phone's ToggleGroup: the same parts and names as the web's, on the vendored rn-primitives ToggleGroup. */
export function ToggleGroup<T extends ToggleGroupType = "single">({ type, value, defaultValue, onValueChange, full = false, scrollable = false, disabled = false, className, style, strings, testID, children, "aria-label": ariaLabel, ...rest }: ToggleGroupProps<T>) {
  const { t, glass } = useTheme();
  const kind: ToggleGroupType = type ?? "single";
  const none: string | string[] = kind === "multiple" ? [] : "";
  const [chosen = defaultValue ?? none, setChosen] = useControllable<string | string[] | undefined>(value, onValueChange as ((next: string | string[] | undefined) => void) | undefined);

  // iOS 26's selection lens: dragging across the strip lifts the chosen segment into clear glass that follows the finger and settles on the
  // segment under it. A plain tap still lands on the segment. One chosen, a track that does not scroll, and a chosen segment to lift.
  const slots = useRef(new Map<string, Slot>());
  const lensX = useRef(new Animated.Value(0)).current;
  const [lens, setLens] = useState<{ y: number; w: number; h: number } | null>(null);
  const lensOn = glass && !scrollable && kind === "single" && typeof chosen === "string" && chosen !== "";
  // The responder is made once and reads the latest props from here: one rebuilt by a parent's re-render mid-drag would lose the gesture.
  const drag = useRef({ from: 0, chosen, lensOn, setChosen }).current;
  Object.assign(drag, { chosen, lensOn, setChosen });
  /** The segments by their place along the track. */
  const ordered = () => [...slots.current.entries()].map(([key, slot]) => ({ key, ...slot })).sort((a, b) => a.x - b.x);
  const responder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => drag.lensOn && Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: () => {
        const from = typeof drag.chosen === "string" ? slots.current.get(drag.chosen) : undefined;
        if (!from) return;
        drag.from = from.x;
        lensX.setValue(from.x);
        setLens({ y: from.y, w: from.w, h: from.h });
      },
      onPanResponderMove: (_, g) => {
        const all = ordered();
        const last = all[all.length - 1];
        const w = typeof drag.chosen === "string" ? (slots.current.get(drag.chosen)?.w ?? 0) : 0;
        if (last) lensX.setValue(Math.min(Math.max(drag.from + g.dx, all[0]!.x), last.x + last.w - w));
      },
      onPanResponderRelease: (_, g) => {
        const all = ordered();
        const w = typeof drag.chosen === "string" ? (slots.current.get(drag.chosen)?.w ?? 0) : 0;
        const centre = drag.from + g.dx + w / 2;
        const off = (s: { x: number; w: number }) => Math.abs(s.x + s.w / 2 - centre);
        let best = all.find((s) => s.key === drag.chosen);
        for (const s of all) if (!best || off(s) < off(best)) best = s;
        setLens(null);
        if (best) drag.setChosen(best.key);
      },
      onPanResponderTerminate: () => setLens(null),
    }),
  ).current;
  // The scrolling track is a ScrollView that is the group's root (its gap is its content container's, as the Tabs list's).
  const { "toggle-group": groupClass } = toggleGroup({ full, scrollable: false });
  const state = {
    type: kind,
    value: chosen,
    onValueChange: (next: string | string[] | undefined) => {
      // A single group keeps one chosen: pressing the chosen one (which the primitive reports as undefined) changes nothing.
      if (next === undefined || (typeof next === "string" && !next)) return;
      setChosen(next);
    },
    disabled,
  };
  const attrs = {
    testID: partId(testID, "toggle-group", "root"),
    accessibilityLabel: ariaLabel,
    ...rootProps(rest),
    ...slotProps("toggle-group"),
  };
  return (
    <GroupContext.Provider
      value={{
        full,
        chosen: chosen as string | string[],
        disabled,
        testID,
        strings,
        label: ariaLabel || (rest.accessibilityLabel as string | undefined),
        place: (key, slot) => {
          if (slot) slots.current.set(key, slot);
          else slots.current.delete(key);
        },
      }}
    >
      {scrollable ? (
        <ToggleGroupPrimitive.Root asChild {...(state as ComponentProps<typeof ToggleGroupPrimitive.Root>)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            {...attrs}
            className={nativeClasses(
              phoneClasses(groupClass)
                .split(" ")
                .filter((c) => !["flex-row", "items-center", "gap-1.5", "p-1"].includes(c))
                .join(" "),
              "self-stretch",
              className,
            )}
            contentContainerClassName={nativeClasses("flex-row items-center gap-1.5 p-1", full && "grow")}
            style={style}
          >
            {children}
          </ScrollView>
        </ToggleGroupPrimitive.Root>
      ) : (
        <ToggleGroupPrimitive.Root {...attrs} {...(lensOn ? responder.panHandlers : null)} {...(state as ComponentProps<typeof ToggleGroupPrimitive.Root>)} className={nativeClasses(phoneClasses(groupClass), className)} style={style}>
          {children}
          {lens ? (
            <Animated.View
              pointerEvents="none"
              {...slotProps("toggle-group-lens")}
              style={[{ position: "absolute", left: 0 }, I18nManager.isRTL ? { right: 0, left: undefined } : null, { top: lens.y, width: lens.w, height: lens.h, transform: [{ translateX: lensX }, { scale: 1.15 }] }]}
            >
              <GlassSurface clear style={{ flex: 1, borderRadius: t.radius.segment }} />
            </Animated.View>
          ) : null}
        </ToggleGroupPrimitive.Root>
      )}
    </GroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends RootProps {
  /** The segment's key: what the group's `value` holds and `onValueChange` reports. */
  value: string;
  /** What names the segment: its words, an `<Icon>` before them (or alone, with an `accessibilityLabel`), a `ToggleGroupCount` after. */
  children?: ReactNode;
  /** Dimmed and not pressable. It stays in the group so its place is seen. */
  disabled?: boolean;
  /** Classes over the segment, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The words of the item's text children: what its name starts from. */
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

/** One segment. Its name is its words and, when it has a `ToggleGroupCount`, "Mentions, 3" (or "Assets, more than 100" for a count that is a floor). */
export function ToggleGroupItem({ value, children, disabled: own = false, className, style, testID, ...rest }: ToggleGroupItemProps) {
  const { t } = useTheme();
  const { full, chosen, disabled: groupOff, strings, label: group, testID: rootId, place } = useContext(GroupContext);
  const str = useStrings("toggle-group", strings);
  const on = Array.isArray(chosen) ? chosen.includes(value) : chosen === value;
  const disabled = own || groupOff;
  const press = usePress({ disabled });
  const { "toggle-group-item": itemClass, "toggle-group-icon": iconClass } = toggleGroup({ full });
  const { "toggle-group-item": chosenItem } = phone({ on });
  const { view: viewClass, text: textClass } = splitType(nativeClasses(phoneClasses(itemClass), chosenItem));
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // A `ToggleGroupCount` inside tells its segment the number (through the context, so a wrapper around it still counts).
  const [counted, setCounted] = useState<{ count: number; more: boolean } | null>(null);
  const words = wordsOf(children);
  const label = counted && words ? (counted.more ? str("labelWithCountMore", { label: words, count: counted.count }) : str("labelWithCount", { label: words, count: counted.count })) : undefined;
  return (
    <ToggleGroupPrimitive.Item
      testID={testID ?? partId(rootId, "toggle-group", "item")}
      {...slotProps("toggle-group-item")}
      value={value}
      disabled={press.disabled}
      accessibilityLabel={label}
      accessibilityHint={group || undefined}
      hitSlop={hitSlopTo(t.size.target.min, t.segmentedControl.height)}
      onLayout={(e) => {
        const { x, y, width, height } = e.nativeEvent.layout;
        place(value, { x, y, w: width, h: height });
      }}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(viewClass, press.disabled && "opacity-disabled", className)}
      data-af-force={force}
      // The chosen segment's hairline and the focus ring are the token's shadows as styles (Uniwind 1.14 writes `px` inside `rgba()`).
      style={[press.focused ? { boxShadow: t.elevation.shadow.focus } : on ? shadowStyle(t, "hairline") : undefined, style]}
    >
      <ItemContext.Provider value={{ on, register: setCounted }}>
        <PartClasses.Provider value={{ icon: { slot: "toggle-group-icon", className: iconClass, colorClassName: textClass, force, testID: partId(testID ?? rootId, "toggle-group", "icon") } }}>
          {/* In a `full` group a label may shrink (a Text does not by default), so a long one ends in an ellipsis instead of running over its neighbour. */}
          {Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(textClass, LABEL, full && "shrink")} data-af-force={force}>
                {child}
              </Text>
            ) : (
              child
            ),
          )}
        </PartClasses.Provider>
      </ItemContext.Provider>
    </ToggleGroupPrimitive.Item>
  );
}

/** The selection lens has no props of its own: it is drawn while a finger is dragging, from the chosen segment's measured box. */
export interface ToggleGroupLensProps extends RootProps {}

export interface ToggleGroupCountProps extends RootProps {
  /** How many are in the segment, never how many need you: a quiet bordered chip, never the brand colour. 0 draws none; over 99 reads 99+. */
  count: number;
  /** The count is a floor (a capped read): drawn `100+` and said "more than 100". */
  more?: boolean;
  /** Classes over the chip, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The chip of a segment's count, hidden from assistive technology: the segment's name carries the number. */
export function ToggleGroupCount({ count, more = false, className, style, testID, ...rest }: ToggleGroupCountProps) {
  const { full, strings, testID: rootId } = useContext(GroupContext);
  const str = useStrings("toggle-group", strings);
  const { on, register } = useContext(ItemContext);
  const { "toggle-group-count": countClass } = toggleGroup({ full });
  const { "toggle-group-count": chosenCount } = phone({ on });
  const { view, text } = splitType(nativeClasses(phoneClasses(countClass), chosenCount));
  // The segment's name joins the number to its words.
  useEffect(() => {
    if (count <= 0) return;
    register({ count, more });
    return () => register(null);
  }, [count, more, register]);
  if (count <= 0) return null;
  return (
    <View
      testID={testID ?? partId(rootId, "toggle-group", "count")}
      {...slotProps("toggle-group-count")}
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
