import { type ReactNode } from "react";
import { type ViewStyle } from "react-native";
import { usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { RootProvider } from "../../primitives/dialog";
import { markDescription, markTitle, SheetBody, SheetContent, SheetDescription, SheetError, SheetFooter, SheetHeader, SheetIdContext, SheetTitle, SheetWordsContext, SheetNamingContext, type SheetNaming, useSheetClose } from "../../lib/modal";
import { Button, type ButtonSize, type ButtonVariant } from "../actions/button";
import { DialogOverlay, DialogPortal, DialogTrigger, type DialogOverlayProps, type DialogPortalProps, type DialogTriggerProps } from "./dialog";

export interface AlertDialogProps extends SheetNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the dialog holds its own, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close: the trigger, Cancel, the action once it is done, the handle, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This dialog's built-in text (the handle's and close button's names, the keyboard stand-in) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["alert-dialog"]>;
}

/** The phone's AlertDialog: a question about something already chosen, as a bottom sheet with the buttons stacked full width. */
export function AlertDialog({ open, defaultOpen, onOpenChange, children, strings, nativeID, accessibilityLabel }: AlertDialogProps) {
  const s = useStrings("alert-dialog", strings);
  return (
    <RootProvider open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <SheetIdContext.Provider value="alert-dialog">
        <SheetWordsContext.Provider value={{ close: s("close"), dismiss: s("dismiss"), keyboard: s("keyboard") }}><SheetNamingContext.Provider value={{ nativeID, accessibilityLabel }}>{children}</SheetNamingContext.Provider></SheetWordsContext.Provider>
      </SheetIdContext.Provider>
    </RootProvider>
  );
}

export interface AlertDialogTriggerProps extends DialogTriggerProps {
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
}
/** The control that opens the dialog. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <DialogTrigger {...props} />;
}

export interface AlertDialogPortalProps extends DialogPortalProps {
  children?: ReactNode;
  container?: unknown;
}
/** Into the vendored PortalHost when a `ThemeProvider portalHost` is above; in place otherwise. */
export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <DialogPortal {...props} />;
}

export interface AlertDialogOverlayProps extends DialogOverlayProps {
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}
/** The scrim. AlertDialogContent draws its own. */
export function AlertDialogOverlay(props: AlertDialogOverlayProps) {
  return <DialogOverlay {...props} />;
}

export interface AlertDialogContentProps {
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
/** The bottom sheet, role alertdialog. */
export function AlertDialogContent({ dismissible = true, keyboard = false, ...rest }: AlertDialogContentProps) {
  return <SheetContent role="alertdialog" lift={false} dismissible={dismissible} keyboard={keyboard} {...rest} />;
}

export interface AlertDialogHeaderProps {
  children?: ReactNode;
  className?: string;
}
/** The title row, the close button at its end. */
export function AlertDialogHeader({ children }: AlertDialogHeaderProps) {
  return <SheetHeader>{children}</SheetHeader>;
}

export interface AlertDialogMediaProps {
  children?: ReactNode;
  className?: string;
}
/** The web's glyph tile. The phone draws none: the title carries the question. */
export function AlertDialogMedia(_props: AlertDialogMediaProps) {
  return null;
}

export interface AlertDialogTitleProps {
  children?: ReactNode;
  className?: string;
}
/** The question, two lines at most; the sheet's accessible name. */
export const AlertDialogTitle = markTitle(function AlertDialogTitle({ children }: AlertDialogTitleProps) {
  return <SheetTitle>{children}</SheetTitle>;
});

export interface AlertDialogBodyProps {
  children?: ReactNode;
  className?: string;
}
/** The description, then anything else (a field) in one column. */
export function AlertDialogBody({ children }: AlertDialogBodyProps) {
  return <SheetBody>{children}</SheetBody>;
}

export interface AlertDialogDescriptionProps {
  children?: ReactNode;
  className?: string;
}
/** What will be lost, in specific words. */
export const AlertDialogDescription = markDescription(function AlertDialogDescription({ children }: AlertDialogDescriptionProps) {
  return <SheetDescription>{children}</SheetDescription>;
});

export interface AlertDialogFooterProps {
  children?: ReactNode;
  className?: string;
}
/** The action first and Cancel under it, where the thumb rests, each full width. */
export function AlertDialogFooter({ children }: AlertDialogFooterProps) {
  return <SheetFooter>{children}</SheetFooter>;
}

export interface AlertDialogCancelProps {
  children?: ReactNode;
  size?: ButtonSize;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
}
/** The safe answer: closes the sheet, and stays live while the action is in flight. */
export function AlertDialogCancel({ size = "lg", onPress, children, style, className }: AlertDialogCancelProps) {
  const close = useSheetClose();
  return (
    <Button variant="secondary" size={size} className={className} style={style} onPress={() => (onPress?.(), close())}>
      {children}
    </Button>
  );
}

const isThenable = (v: unknown): v is PromiseLike<unknown> => !!v && typeof (v as PromiseLike<unknown>).then === "function";

export interface AlertDialogActionProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** The request is in flight: the button spins and cannot be pressed again. Cancel, the handle and back still close. */
  loading?: boolean;
  /** The press. Return nothing and the sheet closes; `false` and it stays; a promise and the button spins until it settles, then the sheet closes unless it resolved to `false` or was refused. */
  onPress?: () => void | boolean | Promise<unknown>;
  className?: string;
  style?: ViewStyle;
}
/** The answer the dialog asks for. The app confirms first: a promise from `onPress` keeps it spinning, and only a done one closes it. */
export function AlertDialogAction({ variant = "primary", size = "lg", loading = false, onPress, children, style, className }: AlertDialogActionProps) {
  const close = useSheetClose();
  const { pending, run } = usePending([loading]);
  const press = () => {
    const out = onPress?.();
    if (out === false) return;
    if (!isThenable(out)) return close();
    run(() => Promise.resolve(out).then((done) => done !== false && close(), () => undefined));
  };
  return (
    <Button variant={variant} size={size} loading={loading || pending} className={className} style={style} onPress={press}>
      {children}
    </Button>
  );
}

export interface AlertDialogErrorProps {
  children?: ReactNode;
  className?: string;
}
/** Why the last attempt failed, above the buttons; said when it appears. */
export function AlertDialogError({ children }: AlertDialogErrorProps) {
  return <SheetError>{children}</SheetError>;
}
