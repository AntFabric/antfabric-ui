import { Fragment, type ReactNode } from "react";
import { type ViewStyle } from "react-native";
import { useStrings, type KitStrings } from "@antfabric/ui-core";
import { PortalHostContext } from "../../theme";
import { useContext } from "react";
import { Close, Portal, RootProvider, Trigger, useRootContext } from "../../primitives/dialog";
import { markDescription, markTitle, SheetBody, SheetContent, SheetDescription, SheetError, SheetFooter, SheetHeader, SheetIdContext, SheetTitle, SheetWordsContext, SheetNamingContext, type SheetNaming } from "../../lib/modal";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";

export type DialogSize = "sm" | "md";

export interface DialogProps extends SheetNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the dialog holds its own, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close: the trigger, the close button, a DialogClose, the handle, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This dialog's built-in text (the handle's and close button's names, the keyboard stand-in) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["dialog"]>;
}

/** The phone's Dialog: a bottom sheet for a short form, composed from the same parts as the web's. A confirm is an AlertDialog. */
export function Dialog({ open, defaultOpen, onOpenChange, children, strings, nativeID, accessibilityLabel }: DialogProps) {
  const s = useStrings("dialog", strings);
  return (
    <RootProvider open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <SheetIdContext.Provider value="dialog">
        <SheetWordsContext.Provider value={{ close: s("close"), dismiss: s("dismiss"), keyboard: s("keyboard") }}><SheetNamingContext.Provider value={{ nativeID, accessibilityLabel }}>{children}</SheetNamingContext.Provider></SheetWordsContext.Provider>
      </SheetIdContext.Provider>
    </RootProvider>
  );
}

export interface DialogTriggerProps {
  /** Draws the trigger on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
}

/** The control that opens the dialog. */
export function DialogTrigger({ onPress, ...props }: DialogTriggerProps) {
  return <Trigger {...slotProps("dialog-trigger")} {...props} onPress={() => onPress?.()} />;
}

export interface DialogPortalProps {
  children?: ReactNode;
  /** Ignored on the phone: the host is the one `ThemeProvider portalHost` mounts. */
  container?: unknown;
}

/** Into the vendored PortalHost when a `ThemeProvider portalHost` is above; in place otherwise. DialogContent draws its own. */
export function DialogPortal({ children }: DialogPortalProps) {
  const hosted = useContext(PortalHostContext);
  const { nativeID } = useRootContext();
  return hosted ? <Portal>{children}</Portal> : <Fragment>{children}</Fragment>;
}

export interface DialogOverlayProps {
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** The scrim, fading in. DialogContent draws its own; this one is for a composition of the app's. */
export function DialogOverlay({ children, style }: DialogOverlayProps) {
  return (
    <Enter {...slotProps("dialog-overlay")} motion="fade" style={style}>
      {children}
    </Enter>
  );
}

export interface DialogContentProps {
  /** The web's width; the phone's sheet is the screen's. */
  size?: DialogSize;
  /** The web's close button setting; the phone's sheet always has its close button and handle. */
  showCloseButton?: boolean;
  /** The handle, the backdrop, Android's back and the screen reader's escape close it. Off for a step that must be answered with a button. */
  dismissible?: boolean;
  /** The on-screen keyboard is up: the sheet sits on it (the catalogue draws a stand-in). */
  keyboard?: boolean;
  /** The sheet's accessible name; left out, its title's words. */
  accessibilityLabel?: string;
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The bottom sheet, rising above the keyboard. */
export function DialogContent({ dismissible = true, keyboard = false, size: _size, showCloseButton: _close, ...rest }: DialogContentProps) {
  return <SheetContent role="dialog" lift dismissible={dismissible} keyboard={keyboard} {...rest} />;
}

export interface DialogHeaderProps {
  children?: ReactNode;
  className?: string;
}
/** The title row, the close button at its end. */
export function DialogHeader({ children }: DialogHeaderProps) {
  return <SheetHeader>{children}</SheetHeader>;
}

export interface DialogTitleProps {
  children?: ReactNode;
  className?: string;
}
/** The sheet's title, two lines at most; its accessible name. */
export const DialogTitle = markTitle(function DialogTitle({ children }: DialogTitleProps) {
  return <SheetTitle>{children}</SheetTitle>;
});

export interface DialogDescriptionProps {
  children?: ReactNode;
  className?: string;
}
/** A paragraph; in the header (the web's subtitle) the phone's title stands alone. */
export const DialogDescription = markDescription(function DialogDescription({ children }: DialogDescriptionProps) {
  return <SheetDescription>{children}</SheetDescription>;
});

export interface DialogBodyProps {
  children?: ReactNode;
  className?: string;
}
/** Fields between the title and the buttons. */
export function DialogBody({ children }: DialogBodyProps) {
  return <SheetBody>{children}</SheetBody>;
}

export interface DialogErrorProps {
  children?: ReactNode;
  className?: string;
}
/** Why the last attempt failed, above the buttons; said when it appears. */
export function DialogError({ children }: DialogErrorProps) {
  return <SheetError>{children}</SheetError>;
}

export interface DialogFooterProps {
  children?: ReactNode;
  className?: string;
}
/** The buttons, full width: the action first and Cancel under it. */
export function DialogFooter({ children }: DialogFooterProps) {
  return <SheetFooter>{children}</SheetFooter>;
}

export interface DialogCloseProps {
  /** Draws on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
}
/** Closes the dialog when pressed (`onOpenChange(false)`). */
export function DialogClose({ onPress, ...props }: DialogCloseProps) {
  return <Close {...slotProps("dialog-close")} {...props} onPress={() => onPress?.()} />;
}
