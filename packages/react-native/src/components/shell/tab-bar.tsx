import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutRectangle,
  type PanResponderGestureState,
  type ViewStyle,
} from "react-native";
import { useResolveClassNames, withUniwind } from "uniwind";
import { defineVariants, tabBarPhone, tabBarSpec, useControllable, useStrings, type ActionItem, type KitStrings, type NavItem } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { GlassSurface, type GlassSurfaceProps } from "../../lib/glass";
import { Icon, type IconName } from "../../lib/icon";
import { Enter, useReducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { fontScale } from "../../lib/type";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { usePress } from "../../lib/press";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { Badge } from "../display/badge";
import { bezier } from "../../lib/motion";

const tabBar = defineVariants(tabBarSpec, { merge: nativeClasses });
const phone = defineVariants(tabBarPhone, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type TabBarSlot = keyof typeof tabBarSpec.slots;
type Classes = Record<TabBarSlot, string>;

export interface TabBarProps extends RootProps {
  /** Left to right, five at most: a sixth leaves each tab under the 44pt touch size, so a bar holds five (more belong behind a "More" tab, which is the app's). A badge prints up to the tab's `max` (9), then `max+`. */
  tabs?: NavItem[];
  /** The key of the open tab. A key no tab has (a pushed screen is on top) draws no capsule: the tabs share the width evenly. */
  active?: string;
  /** The tabs are shown. Left (false) is the bar squeezed by scrolling down: a 42pt circle with the current tab's icon (a chevron when no tab is open). */
  expanded?: boolean;
  /** The bar is not drawn while the keyboard is up. */
  keyboardUp?: boolean;
  /** Draws a picture of the home indicator (iOS) or gesture handle (Android) beneath, to show the bar sits above the safe area. A real app has the system's own: leave it off. */
  safeArea?: boolean;
  /** The floating button beside the bar. Leave it out for none. */
  action?: ActionItem;
  onActiveChange?: (active: string) => void;
  onExpandedChange?: (expanded: boolean) => void;
  onAction?: (action: ActionItem) => void;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<TabBarSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["tab-bar"]>;
  style?: ViewStyle;
}

/** An Animated view and an animated Pressable that Uniwind reads `className` on, and the glass surface with a class for the style it keeps over the material. */
const AnimatedPressable = withUniwind(Animated.createAnimatedComponent(Pressable));
const AnimatedView = withUniwind(Animated.View);
/** A glass surface drawn from classes: what it keeps over the material (`glass`) and its own look (`classes`), resolved by Uniwind. */
function Glass({ classes, glass, style, ...rest }: Omit<GlassSurfaceProps, "glassStyle"> & { classes: string; glass: string }) {
  const own = useResolveClassNames(classes);
  const over = useResolveClassNames(glass);
  return <GlassSurface {...rest} style={[own, style]} glassStyle={over} />;
}

/** How much bigger the lens is than the capsule it lifts out of. */
const LENS_SCALE = 1.22;
/** Points of sideways travel before a touch becomes a drag. */
const DRAG = 4;

/** The selection lens is not a part (it exists only while a finger is on the bar, so no render draws it): its place is Animated and its shape the pill's. */
const lensStyles = StyleSheet.create({
  lens: { position: "absolute", left: 0, top: 0, pointerEvents: "none" },
  lensGlass: { ...StyleSheet.absoluteFillObject },
});

/** An icon drawn as one of the bar's parts: its size and ink are read from the part's classes. */
function Glyph({ name, slot, part, p, ink = p[slot], testID }: { name: IconName; slot: TabBarSlot; part: string; p: Classes; ink?: string; testID?: string }) {
  return (
    <PartClasses.Provider value={{ icon: { slot, className: p[slot], colorClassName: ink, testID: partId(testID, "tab-bar", part) } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );
}

interface TabProps {
  tab: NavItem;
  p: Classes;
  strings?: Partial<KitStrings["tab-bar"]>;
  classNames?: Partial<Record<TabBarSlot, string>>;
  on: boolean;
  /** The lens is over it: the icon swells. */
  under: boolean;
  /** Every tab shows its label, not only the open one (large text, where an icon alone is not enough). */
  labelled: boolean;
  testID?: string;
  onPress: () => void;
  onPressIn: () => void;
  onPressOut: () => void;
  onLayout: (layout: LayoutRectangle) => void;
}

function Tab({ tab, on, under, labelled, testID, onPress, onPressIn, onPressOut, onLayout, p, classNames, strings }: TabProps) {
  const { t } = useTheme();
  const str = useStrings("tab-bar", strings);
  const press = usePress();
  const reduceMotion = useReducedMotion();
  // The open tab's ink, over the part's own and under the product's.
  const ink = phone({ on });
  const icon = nativeClasses(p["tab-bar-icon"], ink["tab-bar-icon"], classNames?.["tab-bar-icon"]);
  const label = nativeClasses(p["tab-bar-label"], ink["tab-bar-label"], classNames?.["tab-bar-label"]);
  // The capsule grows toward the new tab while the old one shrinks. flexGrow is layout, so this is on the JS driver.
  const sel = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) {
      sel.setValue(on ? 1 : 0);
      return;
    }
    const run = Animated.timing(sel, { toValue: on ? 1 : 0, duration: t.motion.duration.slow, easing: bezier(t.motion.easing.out), useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [on, sel, t.motion.duration, t.motion.easing, reduceMotion]);
  const badge = tab.badge ?? 0;
  // What the badge counts: the tab's own word, else "new".
  const counted = tab.badgeLabel ?? str("new");
  const flexGrow = sel.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] });
  return (
    <AnimatedPressable
      testID={partId(testID, "tab-bar", "tab")}
      {...slotProps("tab-bar-tab")}
      accessibilityRole="tab"
      accessibilityLabel={badge > 0 ? str("tab", { label: tab.label, count: badge, what: counted }) : tab.label}
      accessibilityState={{ selected: on }}
      onPress={() => onPress()}
      onPressIn={() => {
        press.handlers.onPressIn();
        onPressIn();
      }}
      onPressOut={() => {
        press.handlers.onPressOut();
        onPressOut();
      }}
      onFocus={press.handlers.onFocus}
      onBlur={press.handlers.onBlur}
      onLayout={(e) => onLayout(e.nativeEvent.layout)}
      className={p["tab-bar-tab"]}
      data-af-force={press.pressed ? "active" : undefined}
      style={[{ flexGrow }, press.focused ? shadowStyle(t, "focus") : undefined]}
    >
      <AnimatedView testID={partId(testID, "tab-bar", "capsule")} {...slotProps("tab-bar-capsule")} className={p["tab-bar-capsule"]} style={{ opacity: sel }} />
      <View>
        <View style={under ? { transform: [{ scale: 1.16 }] } : null}>
          <PartClasses.Provider value={{ icon: { slot: "tab-bar-icon", className: icon, colorClassName: icon, testID: partId(testID, "tab-bar", "icon") } }}>
            <Icon name={tab.icon} />
          </PartClasses.Provider>
        </View>
        {badge > 0 ? <Badge count={badge} max={tab.max ?? 9} label={counted} className="absolute -top-1.5 left-3.5 border-2 border-card" /> : null}
      </View>
      {on || labelled ? (
        <Enter motion={on ? "fade" : false}>
          <Text testID={partId(testID, "tab-bar", "label")} {...slotProps("tab-bar-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={label}>
            {tab.label}
          </Text>
        </Enter>
      ) : null}
    </AnimatedPressable>
  );
}

/** The squeezed bar's disc: the open tab's icon, or with no tab open (a pushed screen is on top), a chevron that brings the tabs back all the same. */
function Squeezed({ tab, testID, onPress, p, glass, strings }: { tab?: NavItem; testID?: string; onPress: () => void; p: Classes; glass: string; strings?: Partial<KitStrings["tab-bar"]> }) {
  const { t } = useTheme();
  const str = useStrings("tab-bar", strings);
  const press = usePress();
  // The drawn side is the spec's (`size-10.5`), read from the resolved class.
  const drawn = useResolveClassNames(p["tab-bar-squeezed"]).width;
  const side = typeof drawn === "number" ? drawn : t.size.target.min;
  return (
    <Pressable
      testID={partId(testID, "tab-bar", "squeezed")}
      {...slotProps("tab-bar-squeezed")}
      accessibilityRole="button"
      accessibilityLabel={tab ? str("showTabs", { label: tab.label }) : str("show")}
      // The disc is drawn under the 44pt touch size: its touch area grows to it.
      hitSlop={hitSlopTo(t.size.target.min, side, side)}
      onPress={() => onPress()}
      {...press.handlers}
      className={p["tab-bar-squeezed"]}
      data-af-force={press.pressed ? "active" : undefined}
      style={press.focused ? shadowStyle(t, "focus") : undefined}
    >
      <Glass testID={partId(testID, "tab-bar", "squeezedSurface")} slot="tab-bar-squeezed-surface" classes={p["tab-bar-squeezed-surface"]} glass={glass} style={shadowStyle(t, "float")}>
        <View testID={partId(testID, "tab-bar", "disc")} {...slotProps("tab-bar-disc")} className={p["tab-bar-disc"]}>
          <Glyph name={tab?.icon ?? "chevron-up"} slot="tab-bar-disc-icon" part="discIcon" p={p} testID={testID} />
        </View>
      </Glass>
    </Pressable>
  );
}

function Action({ action, testID, onPress, p, strings }: { action: ActionItem; testID?: string; onPress: () => void; p: Classes; strings?: Partial<KitStrings["tab-bar"]> }) {
  const { t } = useTheme();
  const str = useStrings("tab-bar", strings);
  const press = usePress({ disabled: action.disabled });
  const badge = action.badge ?? 0;
  const force = press.disabled ? "disabled" : press.pressed ? "active" : undefined;
  return (
    <Pressable
      testID={partId(testID, "tab-bar", "action")}
      {...slotProps("tab-bar-action")}
      accessibilityRole="button"
      // A count on the button is read with its name, as a tab's is.
      accessibilityLabel={badge > 0 ? str("tab", { label: action.label, count: badge, what: str("new") }) : action.label}
      accessibilityState={press.disabled ? { disabled: true } : undefined}
      disabled={press.disabled}
      onPress={() => onPress()}
      {...press.handlers}
      className={p["tab-bar-action"]}
      data-af-force={force}
      style={shadowStyle(t, press.focused ? "focus" : "float")}
    >
      {action.icon ? <Glyph name={action.icon} slot="tab-bar-action-icon" part="actionIcon" p={p} testID={testID} /> : null}
      {badge > 0 ? <Badge count={badge} label={str("new")} className="absolute -top-1 -right-1 border-2 border-card" /> : null}
    </Pressable>
  );
}

/**
 * iOS 26's selection lens. Touching the bar lifts the selection into a larger clear-glass lens;
 * a drag moves it under the finger, stretching with speed and swelling the icon beneath; letting go
 * settles it into that tab and selects it. A tap does the same in one motion, through the tab's own
 * press. Width and position are layout, so the lens runs on the JS driver.
 */
function useLens(glass: boolean, select: (key: string) => void, current: string, reduceMotion: boolean) {
  const layouts = useRef<Partial<Record<string, LayoutRectangle>>>({});
  const track = useRef<View>(null);
  const frame = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const g = useRef({ lifted: false, dragging: false, width: 0, start: current, over: null as string | null });
  // The selection as of now, ahead of the re-render a press asks for.
  const live = useRef(current);
  useEffect(() => {
    live.current = current;
  }, [current]);
  const [box, setBox] = useState<{ y: number; height: number } | null>(null);
  const [under, setUnder] = useState<string | null>(null);
  const a = useRef({ x: new Animated.Value(0), w: new Animated.Value(0), scale: new Animated.Value(1), stretch: new Animated.Value(1), opacity: new Animated.Value(0) }).current;
  const spring = (bounciness: number) => ({ speed: 14, bounciness: reduceMotion ? 0 : bounciness, useNativeDriver: false });

  const nearest = (x: number): string | null => {
    let best: string | null = null;
    let dist = Infinity;
    for (const [key, l] of Object.entries(layouts.current) as [string, LayoutRectangle][]) {
      const d = Math.abs(l.x + l.width / 2 - x);
      if (d < dist) [best, dist] = [key, d];
    }
    return best;
  };

  const hover = (key: string | null) => {
    if (g.current.over === key) return;
    g.current.over = key;
    setUnder(key);
  };

  const lift = (pressed: string) => {
    if (!glass) return;
    const l = layouts.current[live.current] ?? layouts.current[pressed];
    if (!l) return;
    g.current = { ...g.current, lifted: true, dragging: false, width: l.width, start: pressed };
    a.x.setValue(l.x);
    a.w.setValue(l.width);
    a.stretch.setValue(1);
    a.opacity.setValue(1);
    a.scale.setValue(1);
    setBox({ y: l.y, height: l.height });
    hover(layouts.current[live.current] ? live.current : pressed);
    Animated.spring(a.scale, { toValue: LENS_SCALE, ...spring(10) }).start();
    track.current?.measure((_x, _y, w, h, pageX, pageY) => (frame.current = { x: pageX, y: pageY, w, h }));
  };

  const settle = (key: string) => {
    g.current.lifted = false;
    const l = layouts.current[key];
    Animated.parallel([
      ...(l ? [Animated.spring(a.x, { toValue: l.x, ...spring(6) }), Animated.spring(a.w, { toValue: l.width, ...spring(6) })] : []),
      Animated.spring(a.scale, { toValue: 1, ...spring(6) }),
      Animated.timing(a.stretch, { toValue: 1, duration: 120, useNativeDriver: false }),
      // It glides in first, then fades over the tint that now marks the tab.
      Animated.sequence([Animated.delay(170), Animated.timing(a.opacity, { toValue: 0, duration: 160, useNativeDriver: false })]),
    ]).start(({ finished }) => {
      if (!finished) return;
      setBox(null);
      hover(null);
    });
  };

  /** The finger's x inside the bar: measured on lift, or from where the drag began until the measure lands. */
  const localX = (gs: PanResponderGestureState) => {
    if (frame.current) return gs.moveX - frame.current.x;
    const s = layouts.current[g.current.start];
    return (s ? s.x + s.width / 2 : 0) + gs.dx;
  };

  const follow = (gs: PanResponderGestureState) => {
    const x = localX(gs);
    const total = frame.current?.w ?? Math.max(0, ...(Object.values(layouts.current) as LayoutRectangle[]).map((l) => l.x + l.width));
    const w = g.current.width;
    a.x.setValue(Math.max(0, Math.min(total - w, x - w / 2)));
    a.stretch.setValue(reduceMotion ? 1 : Math.min(1.25, 1 + Math.abs(gs.vx) * 0.18));
    const key = nearest(x);
    const l = key ? layouts.current[key] : undefined;
    if (!key || !l || key === g.current.over) return;
    hover(key);
    // Morphs between tab widths as it passes over them.
    g.current.width = l.width;
    Animated.timing(a.w, { toValue: l.width, duration: 200, useNativeDriver: false }).start();
  };

  const release = (gs: PanResponderGestureState, ended: boolean) => {
    g.current.dragging = false;
    const f = frame.current;
    // Letting go away from the bar cancels: the lens goes home to the current tab.
    const inside = ended && (!f || (gs.moveX >= f.x && gs.moveX <= f.x + f.w && gs.moveY >= f.y - 24 && gs.moveY <= f.y + f.h + 24));
    const target = inside ? nearest(localX(gs)) : null;
    settle(target ?? live.current);
    if (target && target !== live.current) {
      live.current = target;
      select(target);
    }
  };

  const latest = useRef({ follow, release });
  useEffect(() => {
    latest.current = { follow, release };
  });

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, gs) => g.current.lifted && Math.abs(gs.dx) > DRAG && Math.abs(gs.dx) > Math.abs(gs.dy),
        onPanResponderGrant: () => {
          g.current.dragging = true;
        },
        onPanResponderMove: (_, gs) => latest.current.follow(gs),
        onPanResponderRelease: (_, gs) => latest.current.release(gs, true),
        onPanResponderTerminate: (_, gs) => latest.current.release(gs, false),
        onPanResponderTerminationRequest: () => false,
      }),
    [],
  );

  return {
    track,
    handlers: glass ? pan.panHandlers : null,
    under,
    box,
    anim: a,
    measure: (key: string, l: LayoutRectangle) => (layouts.current[key] = l),
    pressIn: lift,
    pressOut: () => {
      // A drag that took the touch over reports here first; its release settles the lens instead.
      setTimeout(() => {
        if (g.current.lifted && !g.current.dragging) settle(live.current);
      }, 0);
    },
    tapped: (key: string) => (live.current = key),
  };
}

export function TabBar({ tabs = [], active, expanded, keyboardUp = false, safeArea = false, action, onActiveChange, onExpandedChange, onAction, className, classNames, strings, style, testID, ...rest }: TabBarProps) {
  const { glass, t } = useTheme();
  const str = useStrings("tab-bar", strings);
  const c = tabBar({});
  const g = phone({}) ;
  /** Each part's classes with the product's over them. */
  const p = Object.fromEntries((Object.keys(c) as TabBarSlot[]).map((slot) => [slot, nativeClasses(c[slot], classNames?.[slot])])) as Classes;
  /** What each glass surface keeps over the material: no hairline, and the product's own. */
  const glassPill = nativeClasses(g["tab-bar-glass"], classNames?.["tab-bar-pill"]);
  const glassSqueezed = nativeClasses(g["tab-bar-glass"], classNames?.["tab-bar-squeezed-surface"]);
  const [current = "", setCurrent] = useControllable(active, onActiveChange);
  const [shown = true, setExpanded] = useControllable(expanded, onExpandedChange);
  const squeezed = !shown;
  const reduceMotion = useReducedMotion();
  const lens = useLens(glass, setCurrent, current, reduceMotion);
  // At large text an icon alone is not enough: every tab says what it is.
  const { fontScale: scale } = useWindowDimensions();
  const labelled = scale >= 1.3;
  useEffect(() => {
    if (typeof __DEV__ !== "undefined" && __DEV__ && tabs.length > 5) console.warn(`TabBar: ${tabs.length} tabs; a bar holds five, or each tab is narrower than the 44pt touch size. Put the rest behind a "More" tab.`);
  }, [tabs.length]);
  const open = tabs.find((tab) => tab.key === current);
  return (
    <View testID={testID} {...slotProps("tab-bar")} {...rootProps(rest)} className={nativeClasses(p["tab-bar"], className)} style={style}>
      {keyboardUp ? null : (
        <View testID={partId(testID, "tab-bar", "bar")} {...slotProps("tab-bar-bar")} className={p["tab-bar-bar"]}>
          {squeezed ? null : (
            <View ref={lens.track} {...slotProps("tab-bar-track")} accessibilityRole="tablist" accessibilityLabel={str("main")} className={p["tab-bar-track"]} {...lens.handlers}>
              <Glass testID={partId(testID, "tab-bar", "pill")} slot="tab-bar-pill" classes={p["tab-bar-pill"]} glass={glassPill} style={shadowStyle(t, "float")}>
                {tabs.map((tab) => (
                  <Tab
                    key={tab.key}
                    tab={tab}
                    on={tab.key === current}
                    under={lens.under === tab.key}
                    labelled={labelled}
                    testID={testID}
                    onPress={() => {
                      lens.tapped(tab.key);
                      setCurrent(tab.key);
                    }}
                    onPressIn={() => lens.pressIn(tab.key)}
                    onPressOut={lens.pressOut}
                    onLayout={(l) => lens.measure(tab.key, l)}
                    p={p}
                    classNames={classNames}
                    strings={strings}
                  />
                ))}
                {lens.box ? (
                  <Animated.View
                    style={[
                      lensStyles.lens,
                      {
                        borderRadius: t.radius.pill,
                        top: lens.box.y,
                        height: lens.box.height,
                        width: lens.anim.w,
                        opacity: lens.anim.opacity,
                        transform: [{ translateX: lens.anim.x }, { scale: lens.anim.scale }, { scaleX: lens.anim.stretch }],
                      },
                    ]}
                  >
                    <GlassSurface clear style={[lensStyles.lensGlass, { borderRadius: t.radius.pill }]} />
                  </Animated.View>
                ) : null}
              </Glass>
            </View>
          )}
          {squeezed ? <Squeezed tab={open} testID={testID} onPress={() => setExpanded(true)} p={p} glass={glassSqueezed} strings={strings} /> : null}
          {squeezed ? <View className="flex-1" /> : null}
          {squeezed || !action ? null : <Action action={action} testID={testID} onPress={() => onAction?.(action)} p={p} strings={strings} />}
        </View>
      )}
      {safeArea ? (
        <View testID={partId(testID, "tab-bar", "safeArea")} {...slotProps("tab-bar-safe-area")} aria-hidden className={p["tab-bar-safe-area"]}>
          <View testID={partId(testID, "tab-bar", "home")} {...slotProps("tab-bar-home")} className={p["tab-bar-home"]} />
        </View>
      ) : null}
    </View>
  );
}
