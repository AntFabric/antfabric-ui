import { Fragment, useContext, type ReactNode } from "react";
import { type ViewStyle } from "react-native";
import { useStrings, type KitStrings } from "@antfabric/ui-core";
import { PortalHostContext } from "../../theme";
import { Close, Portal, RootProvider, Trigger } from "../../primitives/dialog";
import { Enter } from "../../lib/motion";
import {
  SheetBody as BodyPart,
  SheetContent as ContentPart,
  SideSheetContent as SidePart,
  SheetDescription as DescriptionPart,
  SheetFooter as FooterPart,
  SheetHeader as HeaderPart,
  SheetIdContext,
  SheetNamingContext,
  SheetTitle as TitlePart,
  SheetWordsContext,
  markDescription,
  markTitle,
  type SheetNaming,
} from "../../lib/modal";
import { slotProps } from "../../lib/part-classes";

export type SheetSide = "top" | "right" | "bottom" | "left";

export interface SheetProps extends SheetNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the sheet holds its own, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close: the trigger, the close button, a SheetClose, the handle, a drag down, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The web's modality; the phone's sheet is always a modal sheet. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This sheet's built-in text (the close button's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["sheet"]>;
}

/**
 * The phone's Sheet is the bottom sheet: the same job (a record's details, a short form) in the phone's idiom, rising from the bottom
 * and dragged down to dismiss. A SheetContent at `side="left"` or `"right"` is a panel from that edge instead (a navigation drawer). The app presents it (a `ThemeProvider portalHost`) or it is drawn where it is mounted.
 */
export function Sheet({ open, defaultOpen, onOpenChange, modal: _modal, children, strings, nativeID, accessibilityLabel }: SheetProps) {
  const s = useStrings("sheet", strings);
  return (
    <RootProvider open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <SheetIdContext.Provider value="sheet">
        <SheetWordsContext.Provider value={{ close: s("close"), dismiss: s("dismiss"), keyboard: "" }}>
          <SheetNamingContext.Provider value={{ nativeID, accessibilityLabel }}>{children}</SheetNamingContext.Provider>
        </SheetWordsContext.Provider>
      </SheetIdContext.Provider>
    </RootProvider>
  );
}

export interface SheetTriggerProps {
  /** Draws the trigger on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
}

/** The control that opens the sheet. */
export function SheetTrigger({ onPress, ...props }: SheetTriggerProps) {
  return <Trigger {...slotProps("sheet-trigger")} {...props} onPress={() => onPress?.()} />;
}

export interface SheetPortalProps {
  children?: ReactNode;
  /** Ignored on the phone: the host is the one `ThemeProvider portalHost` mounts. */
  container?: unknown;
}

/** Into the vendored PortalHost when a `ThemeProvider portalHost` is above; in place otherwise. SheetContent draws its own. */
export function SheetPortal({ children }: SheetPortalProps) {
  const hosted = useContext(PortalHostContext);
  return hosted ? <Portal>{children}</Portal> : <Fragment>{children}</Fragment>;
}

export interface SheetOverlayProps {
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  /** The web's edge; the phone's sheet always rises from the bottom. */
  side?: SheetSide;
}

/** The scrim, fading in. SheetContent draws its own; this one is for a composition of the app's. */
export function SheetOverlay({ children, style }: SheetOverlayProps) {
  return (
    <Enter {...slotProps("sheet-overlay")} motion="fade" style={style}>
      {children}
    </Enter>
  );
}

export interface SheetContentProps {
  /**
   * The edge it comes from. Left out, `bottom` or `top`: the bottom sheet. `left` or `right`: a panel the screen's height that slides in from
   * that edge (left for a navigation drawer), closed by its backdrop, a drag towards its edge, Android's back and the ✕ in its SheetHeader.
   */
  side?: SheetSide;
  /** The handle, the backdrop, a drag down, Android's back and the screen reader's escape close it. Off while something must be finished first. */
  dismissible?: boolean;
  /** The web's close button setting; the phone's header draws its ✕ while the sheet may be dismissed. */
  showCloseButton?: boolean;
  /** The sheet's accessible name; left out, its title's words. */
  accessibilityLabel?: string;
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The bottom sheet, rising above the keyboard; at `side="left"` or `"right"`, the panel that slides in from that edge. */
export function SheetContent({ side, dismissible = true, showCloseButton: _close, ...rest }: SheetContentProps) {
  if (side === "left" || side === "right") return <SidePart side={side} dismissible={dismissible} {...rest} />;
  return <ContentPart role="dialog" lift dismissible={dismissible} keyboard={false} {...rest} />;
}

export interface SheetHeaderProps {
  children?: ReactNode;
  className?: string;
}
/** The title row, the close button at its end while the sheet may be dismissed; dragging it drags the sheet. */
export function SheetHeader({ children }: SheetHeaderProps) {
  return <HeaderPart>{children}</HeaderPart>;
}

export interface SheetTitleProps {
  children?: ReactNode;
  className?: string;
}
/** The sheet's title; a screen reader starts here when it opens. */
export const SheetTitle = markTitle(function SheetTitle({ children }: SheetTitleProps) {
  return <TitlePart>{children}</TitlePart>;
});

export interface SheetDescriptionProps {
  children?: ReactNode;
  className?: string;
}
/** A line under the title row (1.2's subtitle). */
export const SheetDescription = markDescription(function SheetDescription({ children }: SheetDescriptionProps) {
  return <DescriptionPart>{children}</DescriptionPart>;
});

export interface SheetBodyProps {
  children?: ReactNode;
  className?: string;
}
/** The scrolling area between the title and the actions. */
export function SheetBody({ children }: SheetBodyProps) {
  return <BodyPart>{children}</BodyPart>;
}

export interface SheetFooterProps {
  children?: ReactNode;
  className?: string;
}
/** The actions under the body. */
export function SheetFooter({ children }: SheetFooterProps) {
  return <FooterPart>{children}</FooterPart>;
}

export interface SheetCloseProps {
  /** Draws on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  onPress?: () => void;
  style?: ViewStyle;
}
/** Closes the sheet when pressed (`onOpenChange(false)`). */
export function SheetClose({ onPress, ...props }: SheetCloseProps) {
  return <Close {...slotProps("sheet-close")} {...props} onPress={() => onPress?.()} />;
}
