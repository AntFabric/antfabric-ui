/**
 * What the phone's Dialog and AlertDialog share: the bottom sheet 1.2's Dialog drew, cut into its parts. Internal to the kit.
 *
 * - The root is the vendored primitive's state without a View (`RootProvider`); the words the sheet owns (the handle's and the close
 *   button's names, the keyboard stand-in) come from the component's strings through `SheetWords`.
 * - The content draws the scrim, the lift (a form's sheet rises above the keyboard), the sheet with its handle, the home inset and the
 *   keyboard stand-in, as 1.2 did. Into the vendored `PortalHost` when a `ThemeProvider portalHost` is above, full screen with a backdrop
 *   that closes it; else in place in a phone-sized frame (a picture, the catalogue, the check).
 * - Android's back, the screen reader's escape gesture, the handle and the backdrop close it (`onOpenChange(false)`), unless it must be
 *   answered (`dismissible={false}`). The footer draws the action first and Cancel under it, where the thumb rests, each full width.
 */
import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Dimensions, Easing, I18nManager, KeyboardAvoidingView, PanResponder, Platform, Pressable, ScrollView, Text, View, findNodeHandle, StyleSheet, type GestureResponderHandlers, type ViewStyle } from "react-native";
import { alertDialogSheet, defineVariants, dialogSheet, drawerSheet, sheetSide, type NativeTokens } from "@antfabric/ui-core";
import { PortalHostContext, useTheme } from "../theme";
import { Portal, useRootContext } from "../primitives/dialog";
import { announce, useBackHandler } from "./a11y";
import { Icon } from "./icon";
import { withUniwind } from "uniwind";
import { Enter as Entering, reducedMotion } from "./motion";

/** The entrance, with Uniwind reading its `className` (the scrim and the sheet are Animated views). */
const Enter = withUniwind(Entering);
/** The side panel, with Uniwind reading its `className`: its slide is the finger's, so it is an Animated view of its own. */
const Slide = withUniwind(Animated.View);
import { PartClasses, slotProps } from "./part-classes";
import { partId } from "./root-props";
import { stretch } from "./layout";
import { GlassSurface } from "./glass";
import { cn, nativeClasses } from "./utils";
import { Button } from "../components/actions/button";

export interface SheetWords {
  close: string;
  dismiss: string;
  keyboard: string;
}
export const SheetWordsContext = createContext<SheetWords>({ close: "Close", dismiss: "Dismiss", keyboard: "Keyboard" });

/** What names the dialog, passed to its root and drawn on the sheet (the dialog element): `nativeID` and the accessibility label. */
export interface SheetNaming {
  nativeID?: string;
  accessibilityLabel?: string;
}
export const SheetNamingContext = createContext<SheetNaming>({});

/** The component the parts belong to (`dialog`, `alert-dialog`, `sheet`, `drawer`): their testIDs and slots. */
export type SheetId = "dialog" | "alert-dialog" | "sheet" | "drawer";
export const SheetIdContext = createContext<SheetId>("dialog");
/** What a drawer's content tells its parts: the 28pt title, the body's growth and the drag a header and the handle share. */
export const DrawerFlagsContext = createContext<{ largeTitle: boolean; tall: boolean; pan?: GestureResponderHandlers }>({ largeTitle: false, tall: false });
/** A drawer or a sheet is dragged down to dismiss, and has its own title row and footer. */
const isDrawer = (id: SheetId) => id === "drawer" || id === "sheet";
/** Whether the content may be dismissed, for the parts that close it. */
const DismissContext = createContext(true);
/** What closes the content from inside (a drawer slides off-screen first, as 1.2's sheet did); the parts that close it call this. */
const CloseContext = createContext<(() => void) | undefined>(undefined);

const IS_TITLE = Symbol.for("antfabric.sheet.title");
const IS_DESCRIPTION = Symbol.for("antfabric.sheet.description");
export const markTitle = <T extends object>(c: T): T => Object.assign(c, { [IS_TITLE]: true });
export const markDescription = <T extends object>(c: T): T => Object.assign(c, { [IS_DESCRIPTION]: true });
const isPart = (el: unknown, mark: symbol): el is ReactElement<{ children?: ReactNode }> => isValidElement(el) && typeof el.type !== "string" && !!(el.type as unknown as Record<symbol, boolean>)[mark];

/** The title's words, found in the content's tree: the sheet's accessible name, as 1.2 named it. */
function titleOf(children: ReactNode): string | undefined {
  for (const c of Children.toArray(children)) {
    if (isPart(c, IS_TITLE)) return Children.toArray(c.props.children).filter((x) => typeof x === "string" || typeof x === "number").join("");
    if (isValidElement<{ children?: ReactNode }>(c)) {
      const found = titleOf(c.props.children);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

/** The sheet's classes, by the component the parts belong to. */
const sheets = { dialog: defineVariants(dialogSheet, { merge: nativeClasses })(), "alert-dialog": defineVariants(alertDialogSheet, { merge: nativeClasses })(), drawer: defineVariants(drawerSheet, { merge: nativeClasses })() };
const sheetOf = (id: SheetId) => sheets[id === "sheet" ? "drawer" : id];

/** How far a drag must go, or how fast, before letting go dismisses instead of springing back; and the scrim's mid-drag picture. */
const DISMISS_AT = 120;
const FLING = 1;
const DRAG_PREVIEW = 72;

/** What no class says: the picture's frame, a hosted sheet's screen and the keyboard stand-in's height. */
const frame = StyleSheet.create({
  scrim: { alignSelf: "flex-start", width: 375, maxWidth: "100%", justifyContent: "flex-end", paddingTop: 160 }, /* structural: stage: a 375pt phone frame and room above the dialog */
  screen: { alignSelf: "stretch", width: "100%", flex: 1, paddingTop: 0 },
  keyboard: { height: 291 }, /* structural: stage: the height of the iPhone keyboard the demo stands in for */
  drawer: { alignSelf: "flex-start", width: 375, maxWidth: "100%", justifyContent: "flex-end", paddingTop: 96 }, /* structural: stage: a 375pt phone frame and room above the drawer */
  drawerTall: { height: 740, paddingTop: 119 }, /* structural: stage: a tall drawer stops under the screen's header row (y 119 on an 852pt iPhone) */
  side: { alignSelf: "flex-start", width: 375, maxWidth: "100%", height: 740 }, /* structural: stage: a 375pt phone frame the height of a screen, for a panel that takes an edge */
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
});

/**
 * The glass panel's own layout, as 1.2's BottomSheet drew it: its padding and top corners (the sheet radius, which the glass radius's
 * shorthand does not override: 1.2's top corners stayed 20 over glass), and the margins and radius that float it off the screen's edges.
 */
const glassPanel = (t: NativeTokens): ViewStyle => ({
  paddingHorizontal: t.space.gutter.pane,
  paddingTop: t.space.md,
  paddingBottom: t.space.xl,
  borderTopLeftRadius: t.radius.sheet,
  borderTopRightRadius: t.radius.sheet,
});
const glassFloat = (t: NativeTokens): ViewStyle => ({ marginHorizontal: t.space.sm, marginBottom: t.space.sm, borderRadius: t.sheet.glassRadius });

export interface SheetContentOptions {
  role: "dialog" | "alertdialog";
  /** A form's sheet rises above the keyboard (KeyboardAvoidingView). */
  lift: boolean;
  dismissible: boolean;
  keyboard: boolean;
  /** A drawer: full height up to the screen's header row. */
  tall?: boolean;
  /** A drawer: mid-drag, the panel low and the scrim light (a picture). */
  dragging?: boolean;
  /** A drawer: the 28pt title. */
  largeTitle?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: ViewStyle;
  className?: string;
  children?: ReactNode;
}

/**
 * A hosted sheet's screen: the scrim over the whole screen, with a backdrop that runs `onBackdropPress` (the sheet is its child, at the
 * bottom). The Select's sheet draws into the host with it; the Dialog's `SheetContent` draws the same pieces itself.
 */
export function HostedScrim({ testID, onBackdropPress, children }: { testID?: string; onBackdropPress: () => void; children?: ReactNode }) {
  // The fade is on a sibling that only paints the scrim: a view whose opacity animates draws nothing of an iOS 26 GlassView below it, so
  // the sheet (children) must never be inside one.
  return (
    <View testID={partId(testID, "dialog", "root")} style={[frame.scrim, frame.screen]}>
      <Enter testID={partId(testID, "dialog", "scrim")} motion="fade" pointerEvents="none" className={sheets.dialog.root} style={StyleSheet.absoluteFill} />
      <Pressable testID={partId(testID, "dialog", "backdrop")} accessible={false} className={sheets.dialog.backdrop} onPress={onBackdropPress} />
      {children}
    </View>
  );
}

/** The sheet: scrim, lift, sheet, handle, the parts, the home inset; in the host when there is one, else in place. */
export function SheetContent({ role, lift, dismissible, keyboard, tall = false, dragging = false, largeTitle = false, accessibilityLabel, testID, style, className, children }: SheetContentOptions) {
  const id = useContext(SheetIdContext);
  const words = useContext(SheetWordsContext);
  const naming = useContext(SheetNamingContext);
  const hosted = useContext(PortalHostContext);
  const { t, glass } = useTheme();
  const { open, onOpenChange } = useRootContext();
  const c = sheetOf(id);
  const d = isDrawer(id);
  // A drawer's panel travels below its resting place; a drag on its handle and header sets it from the finger, and letting go far or fast
  // enough dismisses. JS-driven, because the finger sets it.
  const drop = useRef(new Animated.Value(dragging ? DRAG_PREVIEW : 0)).current;
  const leaving = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;
  // Drag, the close button, the handle and Back slide the panel off-screen, then dismiss (1.2's BottomSheet); reduced motion just closes.
  const close = () => {
    if (!d || reducedMotion() || leaving.current) {
      onOpenChange(false);
      return;
    }
    leaving.current = true;
    drop.stopAnimation();
    Animated.timing(drop, { toValue: Dimensions.get("window").height + 16, duration: t.motion.duration.slow, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: false }).start(() => {
      leaving.current = false;
      onOpenChange(false);
      // An app that kept it open (a controlled `open` it did not change) gets the panel back.
      requestAnimationFrame(() => {
        if (openRef.current) spring();
      });
    });
  };
  // Android's back closes it, while it may be dismissed.
  useBackHandler(open && dismissible ? close : undefined);

  const [held, setHeld] = useState(false);
  const closeRef = useRef(close);
  closeRef.current = close;
  const dismissibleRef = useRef(dismissible);
  dismissibleRef.current = dismissible;
  const spring = () => Animated.spring(drop, { toValue: 0, useNativeDriver: false, bounciness: 0 }).start();
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => dismissibleRef.current && g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => setHeld(true),
      onPanResponderMove: (_, g) => drop.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        setHeld(false);
        if (g.dy > DISMISS_AT || g.vy > FLING) closeRef.current();
        else spring();
      },
      onPanResponderTerminate: () => {
        setHeld(false);
        spring();
      },
    }),
  ).current;
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    Animated.timing(drop, { toValue: dragging ? DRAG_PREVIEW : 0, duration: t.motion.duration.slow, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: false }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  // Opened again after sliding away, the panel starts at its resting place.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) drop.setValue(dragging ? DRAG_PREVIEW : 0);
    wasOpen.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (!open) return null;
  // On a screen (the host), a drawer or sheet taller than it shrinks to what is left under the screen's top padding, and its body scrolls; the header and the footer stay. A picture drawn in place has no screen to fit.
  const shrinks = d && !tall && !!hosted;
  const Lift = lift ? KeyboardAvoidingView : View;
  const lifted = d && (dragging || held);
  // iOS 26's Liquid Glass (1.2's BottomSheet): the drawer's panel floats in from the edges as a glass surface with all four corners rounded.
  // The Enter keeps the slide, the naming and the dismiss gesture; the panel is the GlassSurface inside it, so the spec's fill and corners go.
  const glassed = glass && id === "drawer";
  const sheetClass = glassed ? cn(tall && sheets.drawer.sheetTall, className) : cn(c.sheet, d && tall && sheets.drawer.sheetTall, className);
  const handleClass = cn(c.handle, lifted && sheets.drawer.handleDragging);
  const handle = (
    <Pressable testID={partId(testID, id, "handle")} {...slotProps(`${id}-handle`)} accessibilityRole="button" accessibilityLabel={words.dismiss} accessible={dismissible} disabled={!dismissible} hitSlop={12} onPress={() => dismissible && close()} className={handleClass} />
  );
  const inside = (
    <>
      {d ? <View {...pan.panHandlers}>{handle}</View> : handle}
      <DismissContext.Provider value={dismissible}>
        <CloseContext.Provider value={close}>
          <DrawerFlagsContext.Provider value={{ largeTitle, tall, pan: d ? pan.panHandlers : undefined }}>{children}</DrawerFlagsContext.Provider>
        </CloseContext.Provider>
      </DismissContext.Provider>
      {keyboard ? null : <View testID={partId(testID, id, "home")} {...slotProps(`${id}-home`)} className={c.home} />}
    </>
  );
  const sheet = (
    <Enter
      testID={partId(testID, id, "sheet")}
      {...(glassed ? null : slotProps(`${id}-content`))}
      motion={lifted ? null : "slide-up"}
      role={role}
      aria-modal
      accessibilityViewIsModal
      nativeID={naming.nativeID}
      accessibilityLabel={naming.accessibilityLabel ?? accessibilityLabel ?? titleOf(children)}
      onAccessibilityEscape={() => dismissible && close()}
      className={sheetClass}
      style={shrinks ? [frame.shrink, style] : style}
    >
      {glassed ? (
        <GlassSurface testID={partId(testID, id, "panel")} slot={`${id}-content`} style={[glassPanel(t), tall && frame.fill]} glassStyle={glassFloat(t)}>
          {inside}
        </GlassSurface>
      ) : (
        inside
      )}
    </Enter>
  );
  const drawn = (
    <Enter testID={partId(testID, id, "root")} {...slotProps(`${id}-overlay`)} motion="fade" className={cn(c.root, lifted && sheets.drawer.rootDragging)} style={[d ? [frame.drawer, tall && frame.drawerTall] : frame.scrim, hosted && frame.screen]}>
      {hosted ? <Pressable testID={partId(testID, id, "backdrop")} accessible={false} className={c.backdrop} onPress={() => dismissible && close()} /> : null}
      <Lift {...(lift ? { behavior: Platform.OS === "ios" ? ("padding" as const) : undefined } : null)} style={d ? (tall ? frame.fill : shrinks ? frame.shrink : undefined) : undefined}>
        {d ? <Animated.View style={[tall ? frame.fill : shrinks && frame.shrink, { transform: [{ translateY: drop }] }]}>{sheet}</Animated.View> : sheet}
      </Lift>
      {keyboard ? (
        <View testID={partId(testID, id, "keyboard")} {...slotProps(`${id}-keyboard`)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={c.keyboard} style={frame.keyboard}>
          <Text testID={partId(testID, id, "keyboardLabel")} {...slotProps(`${id}-keyboard-label`)} className={c.keyboardLabel}>{words.keyboard}</Text>
        </View>
      ) : null}
    </Enter>
  );
  return hosted ? <Portal>{drawn}</Portal> : drawn;
}

export interface SideSheetContentOptions {
  /** The edge the panel takes. Under a right-to-left layout (`I18nManager`) the row mirrors, and the slide with it. */
  side: "left" | "right";
  dismissible: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: ViewStyle;
  className?: string;
  children?: ReactNode;
}

const edge = defineVariants(sheetSide, { merge: nativeClasses })();

/**
 * The Sheet at a side: a panel the screen's height that slides in from the left or the right edge over the scrim (a navigation drawer).
 * The backdrop beside it, a drag towards its edge, Android's back and the screen reader's escape close it; the ✕ is the SheetHeader's.
 * It has no handle (that is the bottom sheet's), and its body takes the height the header and the footer leave. Into the host when there
 * is one, else in place in a phone-sized frame.
 */
export function SideSheetContent({ side, dismissible, accessibilityLabel, testID, style, className, children }: SideSheetContentOptions) {
  const id = useContext(SheetIdContext);
  const words = useContext(SheetWordsContext);
  const naming = useContext(SheetNamingContext);
  const hosted = useContext(PortalHostContext);
  const { t } = useTheme();
  const { open, onOpenChange } = useRootContext();
  // Which way is off-screen: left is negative, and a mirrored row (RTL) swaps the edges.
  const sign = (side === "left" ? -1 : 1) * (I18nManager.isRTL ? -1 : 1);
  const away = () => sign * Dimensions.get("window").width;
  const slide = useRef(new Animated.Value(open && !reducedMotion() ? away() : 0)).current;
  const curve = Easing.bezier(0.16, 1, 0.3, 1);
  const arrive = () => Animated.timing(slide, { toValue: 0, duration: t.motion.duration.slow, easing: curve, useNativeDriver: false }).start();
  const spring = () => Animated.spring(slide, { toValue: 0, useNativeDriver: false, bounciness: 0 }).start();
  const leaving = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;
  // The ✕, the backdrop, a drag and Back slide the panel off its edge, then dismiss; reduced motion just closes.
  const close = () => {
    if (reducedMotion() || leaving.current) {
      onOpenChange(false);
      return;
    }
    leaving.current = true;
    slide.stopAnimation();
    Animated.timing(slide, { toValue: away(), duration: t.motion.duration.slow, easing: curve, useNativeDriver: false }).start(() => {
      leaving.current = false;
      onOpenChange(false);
      // An app that kept it open (a controlled `open` it did not change) gets the panel back.
      requestAnimationFrame(() => {
        if (openRef.current) spring();
      });
    });
  };
  useBackHandler(open && dismissible ? close : undefined);

  const closeRef = useRef(close);
  closeRef.current = close;
  const dismissibleRef = useRef(dismissible);
  dismissibleRef.current = dismissible;
  const signRef = useRef(sign);
  signRef.current = sign;
  // A drag towards the panel's edge moves it with the finger; a drag up or down is the body's scroll.
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => dismissibleRef.current && g.dx * signRef.current > 4 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => slide.setValue(signRef.current * Math.max(0, g.dx * signRef.current)),
      onPanResponderRelease: (_, g) => {
        if (g.dx * signRef.current > DISMISS_AT || g.vx * signRef.current > FLING) closeRef.current();
        else spring();
      },
      onPanResponderTerminate: () => spring(),
    }),
  ).current;

  // It slides in each time it opens, from off its edge.
  useEffect(() => {
    if (!open || reducedMotion()) return;
    slide.setValue(away());
    arrive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (!open) return null;
  const drawn = (
    <Enter testID={partId(testID, id, "root")} {...slotProps(`${id}-overlay`)} motion="fade" className={cn(edge.root, side === "right" && edge.rootRight)} style={[frame.side, hosted && frame.screen]}>
      <Slide
        testID={partId(testID, id, "sheet")}
        {...slotProps(`${id}-content`)}
        role="dialog"
        aria-modal
        accessibilityViewIsModal
        nativeID={naming.nativeID}
        accessibilityLabel={naming.accessibilityLabel ?? accessibilityLabel ?? titleOf(children)}
        onAccessibilityEscape={() => dismissible && close()}
        className={cn(edge.sheet, className)}
        style={[style, { transform: [{ translateX: slide }] }]}
        {...pan.panHandlers}
      >
        <View testID={partId(testID, id, "top")} {...slotProps(`${id}-top`)} className={edge.top} />
        {/* The host draws this outside the Sheet's own tree, so what its parts read (whose parts they are, the words) is given again here. */}
        <SheetIdContext.Provider value={id}>
          <SheetWordsContext.Provider value={words}>
            <DismissContext.Provider value={dismissible}>
              <CloseContext.Provider value={close}>
                <DrawerFlagsContext.Provider value={{ largeTitle: false, tall: true }}>{children}</DrawerFlagsContext.Provider>
              </CloseContext.Provider>
            </DismissContext.Provider>
          </SheetWordsContext.Provider>
        </SheetIdContext.Provider>
        <View testID={partId(testID, id, "home")} {...slotProps(`${id}-home`)} className={edge.home} />
      </Slide>
      {hosted ? <Pressable testID={partId(testID, id, "backdrop")} accessible={false} className={edge.backdrop} onPress={() => dismissible && close()} /> : null}
    </Enter>
  );
  return hosted ? <Portal>{drawn}</Portal> : drawn;
}

/** The header: the title, and the close button at its end (the phone's sheet always has one). */
export function SheetHeader({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const words = useContext(SheetWordsContext);
  const dismissible = useContext(DismissContext);
  const { pan } = useContext(DrawerFlagsContext);
  const close = useSheetClose();
  const drawer = isDrawer(id);
  // A description placed in the header is drawn under the title row, as 1.2's sheet subtitle was (the row holds the title and the close button).
  const list = Children.toArray(children);
  const said = list.filter((c) => isPart(c, IS_DESCRIPTION));
  const rest = list.filter((c) => !isPart(c, IS_DESCRIPTION));
  return (
    <>
      <View {...slotProps(`${id}-header`)} testID={testID} className={sheetOf(id).header} {...pan}>
        {rest}
        {drawer && !dismissible ? null : <Button size="icon" variant="ghost" accessibilityLabel={words.close} onPress={close}>
          <Icon name="x" />
        </Button>}
      </View>
      {said}
    </>
  );
}

/** The title: two lines, then truncated; a screen reader starts here when the sheet opens. */
export function SheetTitle({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const { largeTitle } = useContext(DrawerFlagsContext);
  const { t } = useTheme();
  const heading = useRef<Text>(null);
  useEffect(() => {
    const node = Platform.OS === "web" || !heading.current ? null : findNodeHandle(heading.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, []);
  return (
    <Text
      ref={heading}
      testID={partId(testID, id, "title")}
      {...slotProps(`${id}-title`)}
      accessibilityRole="header"
      numberOfLines={isDrawer(id) ? (largeTitle ? 1 : undefined) : 2}
      className={cn(sheetOf(id).title, largeTitle && sheets.drawer.titleLarge)}
      style={isDrawer(id) ? undefined : { letterSpacing: t.font.size.lead * parseFloat(t.font.letterSpacing.tight) }}
    >
      {children}
    </Text>
  );
}

/** What will be lost, in words; in a header it is drawn under the title row (SheetHeader). */
export function SheetDescription({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  return (
    <Text testID={partId(testID, id, "body")} {...slotProps(`${id}-description`)} className={sheetOf(id).body}>
      {children}
    </Text>
  );
}

/** Between the title and the buttons: the description as it is, then the rest (fields) in one column. */
export function SheetBody({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const { tall } = useContext(DrawerFlagsContext);
  // A drawer's body scrolls, the words it is given are drawn as body text (React Native has no bare text in a View), and a tall one grows.
  if (isDrawer(id)) {
    return (
      <ScrollView className="shrink" style={tall ? frame.fill : undefined} contentContainerClassName="gap-0.5" keyboardShouldPersistTaps="handled">
        <View testID={testID} {...slotProps(`${id}-body`)} className={sheetOf(id).content}>
          {children}
        </View>
      </ScrollView>
    );
  }
  const list = Children.toArray(children);
  const said = list.filter((c) => isPart(c, IS_DESCRIPTION));
  const rest = list.filter((c) => !isPart(c, IS_DESCRIPTION));
  return (
    <>
      {said}
      {rest.length ? (
        <View testID={testID} {...slotProps(`${id}-body`)} className={sheetOf(id).content}>
          {rest}
        </View>
      ) : null}
    </>
  );
}

/** Why the last attempt failed: said when it appears or changes (iOS has no live regions). */
export function SheetError({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const c = sheetOf(id);
  const { t } = useTheme();
  const words = typeof children === "string" ? children : "";
  useEffect(() => {
    if (words) announce(words);
  }, [words]);
  return (
    <View testID={partId(testID, id, "error")} {...slotProps(`${id}-error`)} className={c.error}>
      <PartClasses.Provider value={{ icon: { slot: `${id}-error-icon`, className: c.errorIcon, colorClassName: c.errorIconInk, testID: partId(testID, id, "errorIcon"), style: { marginTop: t.space["3xs"] } } }}>
        <Icon name="circle-alert" />
      </PartClasses.Provider>
      <Text testID={partId(testID, id, "errorText")} className={c.errorText}>
        {children}
      </Text>
    </View>
  );
}

/** The buttons: the action first and Cancel under it (the order the app writes them is the web's), each full width. */
export function SheetFooter({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  // A drawer's footer is the action pinned at the foot, as the app wrote it; a dialog's draws the action first and Cancel under it.
  if (isDrawer(id)) {
    return (
      <View testID={testID} {...slotProps(`${id}-footer`)} className={sheetOf(id).actions}>
        {children}
      </View>
    );
  }
  const list = Children.toArray(children).reverse();
  return (
    <View testID={testID} {...slotProps(`${id}-footer`)} className={sheetOf(id).actions}>
      {list.map((c) => (isValidElement<{ style?: unknown }>(c) ? cloneElement(c, { style: c.props.style ?? stretch }) : c))}
    </View>
  );
}

/** Closes the sheet, unless it must be answered (a part that closes it from inside: Cancel, the action once done). */
export function useSheetClose(): () => void {
  const { onOpenChange } = useRootContext();
  const close = useContext(CloseContext);
  return close ?? (() => onOpenChange(false));
}
export function useSheetDismissible(): boolean {
  return useContext(DismissContext);
}
