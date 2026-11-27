import { type ReactNode } from "react";
import { type ViewStyle } from "react-native";
import { useStrings, type KitStrings } from "@antfabric/ui-core";
import { Close, RootProvider, Trigger } from "../../primitives/dialog";
import { SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetIdContext, SheetNamingContext, SheetTitle, SheetWordsContext, markDescription, markTitle, type SheetNaming } from "../../lib/modal";
import { slotProps } from "../../lib/part-classes";

export interface DrawerProps extends SheetNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the drawer holds its own, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close: the trigger, the close button, a DrawerClose, the handle, the backdrop, a drag down, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The web's modality; the phone's drawer is always a modal sheet. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This drawer's built-in text (the handle's and the close button's names, the keyboard stand-in) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["drawer"]>;
}

/** The bottom sheet: a panel that rises from the foot of the screen, with a handle it is dragged down by, composed from the same parts as the web's. */
export function Drawer({ open, defaultOpen, onOpenChange, modal: _modal, children, strings, nativeID, accessibilityLabel }: DrawerProps) {
  const s = useStrings("drawer", strings);
  return (
    <RootProvider open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <SheetIdContext.Provider value="drawer">
        <SheetWordsContext.Provider value={{ close: s("close"), dismiss: s("dismiss"), keyboard: s("keyboard") }}>
          <SheetNamingContext.Provider value={{ nativeID, accessibilityLabel }}>{children}</SheetNamingContext.Provider>
        </SheetWordsContext.Provider>
      </SheetIdContext.Provider>
    </RootProvider>
  );
}

export interface DrawerTriggerProps {
  /** Draws the trigger on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
}

/** The control that opens the drawer. */
export function DrawerTrigger({ onPress, ...props }: DrawerTriggerProps) {
  return <Trigger {...slotProps("drawer-trigger")} {...props} onPress={() => onPress?.()} />;
}

export interface DrawerContentProps {
  /** The handle, the backdrop, a drag down, Android's back and the screen reader's escape close it. Off for a sheet that must be answered from inside: there is no ✕, and the handle is only a picture. */
  dismissible?: boolean;
  /** The web's close button setting; the phone's header draws its ✕ while the drawer may be dismissed. */
  showCloseButton?: boolean;
  /** Full height, up to the screen's header row, so a list can grow and a footer action sits at the foot. */
  tall?: boolean;
  /** The 28pt title for a sheet that is a destination of its own (New message), not a question about the screen under it. */
  largeTitle?: boolean;
  /** The on-screen keyboard is up: the drawer sits on it (the catalogue draws a stand-in). */
  keyboard?: boolean;
  /** Mid-drag: the panel follows the finger and the scrim lightens with it. */
  dragging?: boolean;
  /** The sheet's accessible name; left out, its title's words. */
  accessibilityLabel?: string;
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The panel, rising above the keyboard; into the portal host when there is one, else in place in a phone-sized frame. */
export function DrawerContent({ dismissible = true, showCloseButton: _close, keyboard = false, tall = false, largeTitle = false, dragging = false, ...rest }: DrawerContentProps) {
  return <SheetContent role="dialog" lift dismissible={dismissible} keyboard={keyboard} tall={tall} largeTitle={largeTitle} dragging={dragging} {...rest} />;
}

export interface DrawerHeaderProps {
  children?: ReactNode;
  className?: string;
}
/** The title row, the close button at its end while the drawer may be dismissed; dragging it drags the drawer. */
export function DrawerHeader({ children }: DrawerHeaderProps) {
  return <SheetHeader>{children}</SheetHeader>;
}

export interface DrawerTitleProps {
  children?: ReactNode;
  className?: string;
}
/** The drawer's title; a screen reader starts here when it opens. */
export const DrawerTitle = markTitle(function DrawerTitle({ children }: DrawerTitleProps) {
  return <SheetTitle>{children}</SheetTitle>;
});

export interface DrawerDescriptionProps {
  children?: ReactNode;
  className?: string;
}
/** A line under the title row. */
export const DrawerDescription = markDescription(function DrawerDescription({ children }: DrawerDescriptionProps) {
  return <SheetDescription>{children}</SheetDescription>;
});

export interface DrawerBodyProps {
  children?: ReactNode;
  className?: string;
}
/** The scrolling area. Rows inside bleed to the gutter themselves. */
export function DrawerBody({ children }: DrawerBodyProps) {
  return <SheetBody>{children}</SheetBody>;
}

export interface DrawerFooterProps {
  children?: ReactNode;
  className?: string;
}
/** The action pinned at the foot: a full-width Button. */
export function DrawerFooter({ children }: DrawerFooterProps) {
  return <SheetFooter>{children}</SheetFooter>;
}

export interface DrawerCloseProps {
  /** Draws on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
}
/** Closes the drawer when pressed (`onOpenChange(false)`). */
export function DrawerClose({ onPress, ...props }: DrawerCloseProps) {
  return <Close {...slotProps("drawer-close")} {...props} onPress={() => onPress?.()} />;
}
