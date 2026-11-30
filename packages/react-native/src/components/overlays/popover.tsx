import { createContext, Fragment, useContext, useEffect, useRef, type ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { defineVariants, popoverSheet, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { PortalHostContext, useTheme } from "../../theme";
import { Close, Content, Overlay, Portal, Root, Trigger, useRootContext } from "../../primitives/popover";
import { Slot } from "../../primitives/slot";
import { Enter as Entering } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps } from "../../lib/root-props";
import { nativeClasses, shadowStyle } from "../../lib/utils";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

/** The phone's panel, the root and the backdrop: `popoverSheet`, through the same spec path as every part. */
const { root: ROOT, content: CONTENT, "content-bare": CONTENT_BARE } = defineVariants(popoverSheet, { merge: nativeClasses })();

/** The entrance, with Uniwind reading its `className` (the panel is an Animated view). */
const Enter = withUniwind(Entering);

/** The root's `strings`, for the content's backdrop name. */
const StringsContext = createContext<Partial<KitStrings["popover"]> | undefined>(undefined);

export interface PopoverProps {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the popover holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled popover starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, a press on the backdrop, Android's back, a `PopoverClose`. */
  onOpenChange?: (open: boolean) => void;
  /** The screen behind is out of reach for a screen reader while it is open (the web's `modal` is also a focus trap). */
  modal?: boolean;
  /** The trigger or the anchor, and the content. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
  /** This popover's built-in text (the backdrop's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["popover"]>;
  /** The root view's `id` and `aria-*`. */
  id?: string;
  "aria-label"?: string;
}

/** The phone's popover: a panel that hangs from the control that opened it, drawn into the app's overlay host (`ThemeProvider portalHost`) over the screen, placed from the trigger's window position and flipped where there is no room. Without a host it is drawn in place, under its trigger. */
export function Popover({ open, defaultOpen, onOpenChange, modal = false, children, className, style, testID, strings, ...rest }: PopoverProps) {
  return (
    <StringsContext.Provider value={strings}>
      <Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal} testID={partId(testID, "popover", "root")} {...slotProps("popover")} {...rootProps(rest)} className={nativeClasses(ROOT, className)} style={style}>
        {children}
      </Root>
    </StringsContext.Provider>
  );
}

export interface PopoverTriggerProps {
  /** Draws the trigger on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  onPress?: () => void;
}

/** The control that toggles the panel; it says whether it is expanded. */
export function PopoverTrigger({ onPress, ...props }: PopoverTriggerProps) {
  return <Trigger {...slotProps("popover-trigger")} {...props} onPress={() => onPress?.()} />;
}

export interface PopoverAnchorProps {
  /** Draws the anchor on its one child instead of a `View` of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/**
 * Where the panel hangs from, when that is not its trigger: a view the popover does not draw (a message's actions bar). It is measured each
 * time the panel opens, so the panel is placed from it and not from the trigger.
 */
export function PopoverAnchor({ asChild = false, children, className, style }: PopoverAnchorProps) {
  const { open, setTriggerPosition } = useRootContext();
  const ref = useRef<View | null>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.measure((_x, _y, width, height, pageX, pageY) => setTriggerPosition({ width, height, pageX, pageY }));
  }, [open, setTriggerPosition]);
  const Comp = asChild ? Slot : View;
  return (
    <Comp ref={ref} {...slotProps("popover-anchor")} className={className} style={style}>
      {children}
    </Comp>
  );
}

export interface PopoverPortalProps {
  children?: ReactNode;
  /** Ignored on the phone: the host is the one `ThemeProvider portalHost` mounts. */
  container?: unknown;
}

/** Into the overlay host when a `ThemeProvider portalHost` is above; in place otherwise. `PopoverContent` draws its own. */
export function PopoverPortal({ children }: PopoverPortalProps) {
  const hosted = useContext(PortalHostContext);
  return hosted ? <Portal>{children}</Portal> : <Fragment>{children}</Fragment>;
}

export interface PopoverContentProps {
  /** Which side of the trigger the panel hangs on. Where that side has no room and the other has more, it flips. The phone places it above or below: `left` and `right` fall back to below. */
  side?: PopoverSide;
  /** Which edge of the trigger the panel lines up with along that side. */
  align?: PopoverAlign;
  /** The gap between the trigger and the panel, in points. */
  sideOffset?: number;
  /** No card: no fill, edge, corner, shadow or padding. For content that is already a card, such as a Menu. */
  bare?: boolean;
  /** The panel's accessible name, when its content does not name itself. */
  accessibilityLabel?: string;
  children?: ReactNode;
  /** Classes over the panel, merged over its own (`w-72`). */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * The panel, in the host over the screen (a transparent backdrop closes it) or, with no host, in place under its trigger. A hosted panel opens
 * under its trigger (a press measures it), or centred when `open` alone opens it.
 */
export function PopoverContent({ side = "bottom", align = "start", sideOffset = 6, bare = false, accessibilityLabel, className, style, testID, children }: PopoverContentProps) {
  const { t } = useTheme();
  const hosted = useContext(PortalHostContext);
  const { onOpenChange, open, triggerPosition } = useRootContext();
  // Opened by `open` alone, nothing was measured: the panel is centred in the host instead of waiting for a trigger.
  const unplaced = hosted && !triggerPosition;
  const strings = useContext(StringsContext);
  const str = useStrings("popover", strings);
  if (!open) return null;
  const panel = (
    <Content asChild side={side === "top" ? "top" : "bottom"} align={align} sideOffset={sideOffset} disablePositioningStyle={!hosted || unplaced}>
      <Enter
        testID={partId(testID, "popover", "panel")}
        {...slotProps("popover-content")}
        motion={bare ? null : "pop"}
        accessibilityLabel={!bare && accessibilityLabel ? accessibilityLabel : undefined}
        className={nativeClasses(bare ? CONTENT_BARE : CONTENT, className)}
        style={[!bare && shadowStyle(t, "menu"), style]}
      >
        {children}
      </Enter>
    </Content>
  );
  if (!hosted) return panel;
  return (
    <Portal>
      <Overlay accessibilityRole="button" accessibilityLabel={str("close")} accessible style={unplaced ? [StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }] : StyleSheet.absoluteFill} testID={partId(testID, "popover", "backdrop")}>
        {panel}
      </Overlay>
    </Portal>
  );
}

export interface PopoverCloseProps {
  /** Draws on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

/** Closes the popover when pressed (`onOpenChange(false)`). */
export function PopoverClose({ onPress, ...props }: PopoverCloseProps) {
  return <Close {...slotProps("popover-close")} {...props} onPress={() => onPress?.()} />;
}

