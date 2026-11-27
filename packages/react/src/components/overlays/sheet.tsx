import { useContext, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, sheetSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { inlinePortal } from "../../primitives/portal-mode";
import { CloseContext, ModalContentContext, ModalShellContext, Scrim, useFocusReturn, useModalShell, useModalState, wantsEscape, type DialogNaming } from "../../lib/modal";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

export type SheetSide = "top" | "right" | "bottom" | "left";

const sheet = defineVariants(sheetSpec, { merge: cn });
/** The parts whose classes no variant changes. */
const {
  "sheet-header": headerClass,
  "sheet-title": titleClass,
  "sheet-description": descriptionClass,
  "sheet-body": bodyClass,
  "sheet-footer": footerClass,
} = sheet();

/** Drawn in place (a catalogue's picture), the scrim is a small window the panel slides into. */
const WINDOW = "self-start w-160 h-105 overflow-hidden";

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(DialogPrimitive.Portal);

export interface SheetProps extends DialogNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the sheet holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled sheet starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, the close button, a `SheetClose`, Esc and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The page behind is inert and does not scroll, and focus stays inside. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This sheet's built-in text (the close button's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["sheet"]>;
}

/**
 * A panel that slides in from an edge of the window over a scrim: a record's details, a short form, a navigation drawer. Compose it
 * from its parts:
 *
 *   <Sheet open={open} onOpenChange={setOpen}>
 *     <SheetContent side="right">
 *       <SheetHeader><SheetTitle>Grace Hopper</SheetTitle><SheetDescription>grace@demo.test</SheetDescription></SheetHeader>
 *       <SheetBody>…</SheetBody>
 *       <SheetFooter><SheetClose asChild><Button variant="secondary">Close</Button></SheetClose></SheetFooter>
 *     </SheetContent>
 *   </Sheet>
 *
 * Always modal in an app; drawn in place (a picture) in the catalogue, where it slides into a small window.
 */
export function Sheet({ open, defaultOpen, onOpenChange, modal = true, children, strings, ...naming }: SheetProps) {
  const s = useStrings("sheet", strings);
  const shell = useModalState(open, defaultOpen, onOpenChange, modal, s("close"), naming);
  return (
    <DialogPrimitive.Root open={shell.open} onOpenChange={shell.setOpen} modal={shell.modal}>
      <ModalShellContext.Provider value={shell}>{children}</ModalShellContext.Provider>
    </DialogPrimitive.Root>
  );
}

export interface SheetTriggerProps extends ComponentProps<typeof DialogPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that opens the sheet; focus comes back to it when the sheet closes. */
export function SheetTrigger(props: SheetTriggerProps) {
  const shell = useModalShell("SheetTrigger");
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...(shell.naming.id ? { "aria-controls": shell.naming.id } : {})} {...props} />;
}

export interface SheetPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the overlay to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. */
export function SheetPortal({ children, container }: SheetPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface SheetOverlayProps extends ComponentProps<"div"> {
  /** The panel, at the scrim's edge. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** The edge the panel sits at. */
  side?: SheetSide;
}

/** The scrim. SheetContent draws its own; this is the part a theme restyles (`[data-slot="sheet-overlay"]`). */
export function SheetOverlay({ className, style, children, side = "right", ...props }: SheetOverlayProps) {
  const shell = useModalShell("SheetOverlay");
  const { "sheet-overlay": overlayClass } = sheet({ side });
  return (
    <Scrim slot="sheet-overlay" spec={overlayClass} className={cn(!shell.portalled && WINDOW, className)} style={style} {...props}>
      {children}
    </Scrim>
  );
}

export interface SheetContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** The edge it slides in from: right (the default) for details and forms, left for a navigation drawer, top and bottom for a tray. */
  side?: SheetSide;
  /** Draws the close button at the end of the SheetHeader. */
  showCloseButton?: boolean;
  /** Esc and a press on the scrim close it. Off while something must be finished first. */
  dismissible?: boolean;
  /** The panel's accessible name when it has no title. */
  "aria-label"?: string;
  /** The phone's sheet name; on the web the SheetTitle names the panel (or `aria-label`). */
  accessibilityLabel?: string;
  /** The header, the body and the footer. */
  children?: ReactNode;
  /** Classes over the panel, merged over its own: `w-sheet` is the default width, any other is the product's. */
  className?: string;
  style?: CSSProperties;
}

/** The panel, drawn on its scrim in the portal. Focus moves in when it opens, Tab stays inside, and focus goes back when it closes. */
export function SheetContent({ side = "right", showCloseButton = true, dismissible = true, accessibilityLabel: _phoneName, className, children, ref, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, onOpenAutoFocus, onCloseAutoFocus, ...props }: SheetContentProps) {
  const shell = useModalShell("SheetContent");
  const panel = useRef<HTMLDivElement | null>(null);
  const restore = useFocusReturn(panel, shell.open, shell.picture);
  const { "sheet-content": contentClass } = sheet({ side });
  return (
    <SheetPortal>
      <ModalContentContext.Provider value={{ dismissible }}>
        <CloseContext.Provider value={showCloseButton}>
          <SheetOverlay side={side}>
            <DialogPrimitive.Content
              data-slot="sheet-content"
              aria-modal={shell.modal || undefined}
              {...shell.naming}
              className={cn(contentClass, className)}
              ref={(el: HTMLDivElement | null) => {
                panel.current = el;
                setRef(ref, el);
              }}
              onEscapeKeyDown={(e) => {
                onEscapeKeyDown?.(e);
                if (!dismissible || shell.picture || wantsEscape(e)) e.preventDefault();
              }}
              // The scrim decides a press outside (down and up on it); a picture is never closed from the page around it.
              onPointerDownOutside={(e) => {
                onPointerDownOutside?.(e);
                e.preventDefault();
              }}
              onInteractOutside={(e) => {
                onInteractOutside?.(e);
                if (shell.picture || !dismissible) e.preventDefault();
              }}
              onOpenAutoFocus={(e) => {
                onOpenAutoFocus?.(e);
                if (!e.defaultPrevented && shell.picture) e.preventDefault();
              }}
              onCloseAutoFocus={(e) => {
                onCloseAutoFocus?.(e);
                if (!e.defaultPrevented) restore(e);
              }}
              {...props}
            >
              {children}
            </DialogPrimitive.Content>
          </SheetOverlay>
        </CloseContext.Provider>
      </ModalContentContext.Provider>
    </SheetPortal>
  );
}

export interface SheetHeaderProps extends ComponentProps<"div"> {
  /** The SheetTitle and the SheetDescription. */
  children?: ReactNode;
  className?: string;
}

/** The title strip, parted from the body by a hairline, with the close button at its end (SheetContent's `showCloseButton`). */
export function SheetHeader({ className, children, ...props }: SheetHeaderProps) {
  const shell = useModalShell("SheetHeader");
  const close = useContext(CloseContext);
  const { dismissible } = useContext(ModalContentContext);
  return (
    <div data-slot="sheet-header" className={cn(headerClass, className)} {...props}>
      <div className="flex flex-col box-border min-w-0 relative flex-1">{children}</div>
      {close ? <Button
        size="icon"
        variant="ghost"
        aria-label={shell.closeLabel}
        onClick={() => shell.setOpen(false)}
        data-slot="sheet-close"
        disabled={!dismissible}
      >
        <Icon name="x" />
      </Button> : null}
    </div>
  );
}

export interface SheetTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  /** The sheet's name, on one line. */
  children?: ReactNode;
  className?: string;
}

/** The sheet's name: its accessible name too. */
export function SheetTitle({ className, ...props }: SheetTitleProps) {
  return <DialogPrimitive.Title data-slot="sheet-title" className={cn(titleClass, className)} {...props} />;
}

export interface SheetDescriptionProps extends ComponentProps<typeof DialogPrimitive.Description> {
  /** A line under the title (1.2's subtitle). */
  children?: ReactNode;
  className?: string;
}

/** A line under the title; a screen reader reads it after the name. */
export function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return <DialogPrimitive.Description data-slot="sheet-description" className={cn(descriptionClass, className)} {...props} />;
}

export interface SheetBodyProps extends ComponentProps<"div"> {
  /** Whatever the sheet is for: fields, a record's details. */
  children?: ReactNode;
  className?: string;
}

/** What sits between the header and the footer; it scrolls when it is taller than the window, so the header and the footer stay. */
export function SheetBody({ className, ...props }: SheetBodyProps) {
  return <div data-slot="sheet-body" data-af-scroll className={cn(bodyClass, className)} {...props} />;
}

export interface SheetFooterProps extends ComponentProps<"div"> {
  /** The actions (Buttons), at the end of the row. */
  children?: ReactNode;
  className?: string;
}

/** The actions under the body, parted from it by a hairline. */
export function SheetFooter({ className, ...props }: SheetFooterProps) {
  return <div data-slot="sheet-footer" className={cn(footerClass, className)} {...props} />;
}

export interface SheetCloseProps extends ComponentProps<typeof DialogPrimitive.Close> {
  /** Draws on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Closes the sheet when pressed (`onOpenChange(false)`). */
export function SheetClose(props: SheetCloseProps) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />;
}
