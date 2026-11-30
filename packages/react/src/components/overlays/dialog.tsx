import { useContext, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, dialogSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { inlinePortal } from "../../primitives/portal-mode";
import { CloseContext, ErrorLine, ModalContentContext, ModalShellContext, Scrim, useFocusReturn, useModalShell, useModalState, wantsEscape, type DialogNaming } from "../../lib/modal";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

export type DialogSize = "sm" | "md";

const dialog = defineVariants(dialogSpec, { merge: cn });
/** The parts whose classes no variant changes. */
const {
  "dialog-overlay": overlayClass,
  "dialog-header": headerClass,
  "dialog-title": titleClass,
  "dialog-description": descriptionClass,
  "dialog-body": bodyClass,
  "dialog-footer": footerClass,
  "dialog-error": errorClass,
  "dialog-error-icon": errorIconClass,
  "dialog-error-text": errorTextClass,
} = dialog();

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(DialogPrimitive.Portal);

export interface DialogProps extends DialogNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the dialog holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled dialog starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, the close button, a `DialogClose`, Esc and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The page behind is inert and does not scroll, and focus stays inside. Off, the page stays usable while the dialog is open. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This dialog's built-in text (the close button's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["dialog"]>;
}

/**
 * A window over the page for a short form or a choice that needs words. Compose it from its parts:
 *
 *   <Dialog open={open} onOpenChange={setOpen}>
 *     <DialogContent>
 *       <DialogHeader><DialogTitle>Edit channel</DialogTitle><DialogDescription>#release-train</DialogDescription></DialogHeader>
 *       <DialogBody>…fields…</DialogBody>
 *       <DialogFooter><DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose><Button>Save</Button></DialogFooter>
 *     </DialogContent>
 *   </Dialog>
 *
 * A question about something already chosen (delete, log out) is an AlertDialog. Two dialogs open at once stack: Esc and the scrim close
 * the top one only.
 */
export function Dialog({ open, defaultOpen, onOpenChange, modal = true, children, strings, ...naming }: DialogProps) {
  const s = useStrings("dialog", strings);
  const shell = useModalState(open, defaultOpen, onOpenChange, modal, s("close"), naming);
  return (
    <DialogPrimitive.Root open={shell.open} onOpenChange={shell.setOpen} modal={shell.modal}>
      <ModalShellContext.Provider value={shell}>{children}</ModalShellContext.Provider>
    </DialogPrimitive.Root>
  );
}

export interface DialogTriggerProps extends ComponentProps<typeof DialogPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that opens the dialog; focus comes back to it when the dialog closes. */
export function DialogTrigger(props: DialogTriggerProps) {
  const shell = useModalShell("DialogTrigger");
  // A dialog the app named with an `id` is still the one the trigger controls.
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...(shell.naming.id ? { "aria-controls": shell.naming.id } : {})} {...props} />;
}

export interface DialogPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the overlay to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. */
export function DialogPortal({ children, container }: DialogPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface DialogOverlayProps extends ComponentProps<"div"> {
  /** The panel, centred on the scrim (and scrolled with it when taller than the window). */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** The blurred scrim. DialogContent draws its own; this is the part a theme restyles (`[data-slot="dialog-overlay"]`). */
export function DialogOverlay({ className, style, children, ...props }: DialogOverlayProps) {
  return (
    <Scrim slot="dialog-overlay" spec={overlayClass} className={className} style={style} {...props}>
      {children}
    </Scrim>
  );
}

export interface DialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** The phone\'s sheet name; on the web the DialogTitle names the panel. */
  accessibilityLabel?: string;
  /** The panel's width: sm is 440, md the form width (540). Any other through `className` (`w-dialog-auth`). */
  size?: DialogSize;
  /** Draws the close button at the end of the DialogHeader. */
  showCloseButton?: boolean;
  /** Esc and a press on the scrim close it. Off for a step that must be answered with one of its buttons. */
  dismissible?: boolean;
  /** The header, the body, an error and the footer. */
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The panel, drawn on its scrim in the portal. Focus moves in when it opens (to its first field, else its first control), Tab stays inside,
 * and focus goes back where it was when it closes.
 */
export function DialogContent({ accessibilityLabel: _phoneName, size = "md", showCloseButton = true, dismissible = true, className, children, ref, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, onOpenAutoFocus, onCloseAutoFocus, ...props }: DialogContentProps) {
  const shell = useModalShell("DialogContent");
  const panel = useRef<HTMLDivElement | null>(null);
  const restore = useFocusReturn(panel, shell.open, shell.picture);
  const { "dialog-content": contentClass } = dialog({ size });
  return (
    <DialogPortal>
      <ModalContentContext.Provider value={{ dismissible }}>
        <CloseContext.Provider value={showCloseButton}>
          <Scrim slot="dialog-overlay" spec={overlayClass}>
            <DialogPrimitive.Content
              data-slot="dialog-content"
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
              // A form starts at its first field, as 1.2's did; with none, Radix's first control.
              onOpenAutoFocus={(e) => {
                onOpenAutoFocus?.(e);
                if (e.defaultPrevented) return;
                if (shell.picture) return e.preventDefault();
                const field = panel.current?.querySelector<HTMLElement>("input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled)");
                if (field) {
                  e.preventDefault();
                  field.focus({ preventScroll: true });
                }
              }}
              onCloseAutoFocus={(e) => {
                onCloseAutoFocus?.(e);
                if (!e.defaultPrevented) restore(e);
              }}
              {...props}
            >
              {children}
            </DialogPrimitive.Content>
          </Scrim>
        </CloseContext.Provider>
      </ModalContentContext.Provider>
    </DialogPortal>
  );
}

export interface DialogHeaderProps extends ComponentProps<"div"> {
  /** The DialogTitle and the DialogDescription. */
  children?: ReactNode;
  className?: string;
}

/** The title strip, parted from the body by a hairline, with the close button at its end (DialogContent's `showCloseButton`). */
export function DialogHeader({ className, children, ...props }: DialogHeaderProps) {
  const shell = useModalShell("DialogHeader");
  const close = useContext(CloseContext);
  return (
    <div data-slot="dialog-header" className={cn(headerClass, className)} {...props}>
      <div className="flex flex-col box-border min-w-0 relative flex-1">{children}</div>
      {close ? <Button size="icon" variant="ghost" aria-label={shell.closeLabel} onClick={() => shell.setOpen(false)} data-slot="dialog-close">
        <Icon name="x" />
      </Button> : null}
    </div>
  );
}

export interface DialogTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  /** The dialog's name, on one line. */
  children?: ReactNode;
  className?: string;
}

/** The dialog's name: its accessible name too. */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn(titleClass, className)} {...props} />;
}

export interface DialogDescriptionProps extends ComponentProps<typeof DialogPrimitive.Description> {
  /** A line under the title: what or where it is about. */
  children?: ReactNode;
  className?: string;
}

/** A line under the title; a screen reader reads it after the name. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn(descriptionClass, className)} {...props} />;
}

export interface DialogBodyProps extends ComponentProps<"div"> {
  /** Fields, a paragraph: what sits between the header and the footer. */
  children?: ReactNode;
  className?: string;
}

/** What sits between the header and the footer; it scrolls when it is taller than its cap, so the header and footer stay put. */
export function DialogBody({ className, ...props }: DialogBodyProps) {
  return <div data-slot="dialog-body" data-af-scroll className={cn(bodyClass, className)} {...props} />;
}

export interface DialogFooterProps extends ComponentProps<"div"> {
  /** The buttons: a DialogClose for Cancel, then the action. */
  children?: ReactNode;
  className?: string;
}

/** The action bar: its buttons at the end, each at least 112 wide. */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return <div data-slot="dialog-footer" className={cn(footerClass, className)} {...props} />;
}

export interface DialogCloseProps extends ComponentProps<typeof DialogPrimitive.Close> {
  /** Draws on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Closes the dialog when pressed (`onOpenChange(false)`): Cancel, Done. */
export function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export interface DialogErrorProps extends ComponentProps<"div"> {
  /** Why the last attempt failed, in words. Said aloud when it appears or changes. */
  children?: ReactNode;
  className?: string;
}

/** Why the last attempt failed, above the footer; the dialog stays open and the action retries. */
export function DialogError({ className, children, ...props }: DialogErrorProps) {
  return (
    <ErrorLine slots={["dialog-error", "dialog-error-icon", "dialog-error-text"]} classes={[errorClass, errorIconClass, errorTextClass]} className={className} {...props}>
      {children}
    </ErrorLine>
  );
}
