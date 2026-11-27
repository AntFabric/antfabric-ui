import { createContext, useContext, useRef, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from "react";
import { alertDialogSpec, defineVariants, usePending } from "@antfabric/ui-core";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { ErrorLine, ModalContentContext, ModalShellContext, Scrim, useFocusReturn, useModalShell, useModalState, wantsEscape, type DialogNaming } from "../../lib/modal";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button, type ButtonSize, type ButtonVariant } from "../actions/button";
import { DialogPortal, DialogTrigger, type DialogPortalProps, type DialogTriggerProps } from "./dialog";

const {
  "alert-dialog-overlay": overlayClass,
  "alert-dialog-content": contentClass,
  "alert-dialog-header": headerClass,
  "alert-dialog-media": mediaClass,
  "alert-dialog-media-icon": mediaIconClass,
  "alert-dialog-title": titleClass,
  "alert-dialog-body": bodyClass,
  "alert-dialog-description": descriptionClass,
  "alert-dialog-footer": footerClass,
  "alert-dialog-error": errorClass,
  "alert-dialog-error-icon": errorIconClass,
  "alert-dialog-error-text": errorTextClass,
} = defineVariants(alertDialogSpec, { merge: cn })();

/** Cancel, for the panel to focus when it opens: a reflexive Enter never confirms. */
const CancelContext = createContext<RefObject<HTMLButtonElement | null> | null>(null);

export interface AlertDialogProps extends DialogNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the dialog holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled dialog starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, Cancel, the action once it is done, Esc and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The trigger and the content. */
  children?: ReactNode;
}

/**
 * A question about something already chosen: delete, log out, disconnect. Always modal. Compose it from its parts:
 *
 *   <AlertDialog open={open} onOpenChange={setOpen}>
 *     <AlertDialogContent>
 *       <AlertDialogHeader><AlertDialogMedia><Icon name="trash-2" /></AlertDialogMedia><AlertDialogTitle>Delete this task?</AlertDialogTitle></AlertDialogHeader>
 *       <AlertDialogBody><AlertDialogDescription>It goes with its subtasks and comments.</AlertDialogDescription></AlertDialogBody>
 *       <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={remove}>Delete task</AlertDialogAction></AlertDialogFooter>
 *     </AlertDialogContent>
 *   </AlertDialog>
 *
 * The app confirms first: an action whose `onClick` returns a promise spins until it settles, and the dialog closes only if it resolved to
 * something other than `false`.
 *
 * Built on Radix's Dialog with Radix AlertDialog's behaviour (role `alertdialog`, Cancel focused on open), so a picture drawn in place under
 * `autoFocus={false}` can be drawn non-modal, which Radix's AlertDialog never is.
 */
export function AlertDialog({ open, defaultOpen, onOpenChange, children, ...naming }: AlertDialogProps) {
  const shell = useModalState(open, defaultOpen, onOpenChange, true, "", naming);
  return (
    <DialogPrimitive.Root open={shell.open} onOpenChange={shell.setOpen} modal={shell.modal}>
      <ModalShellContext.Provider value={shell}>{children}</ModalShellContext.Provider>
    </DialogPrimitive.Root>
  );
}

export interface AlertDialogTriggerProps extends DialogTriggerProps {
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that opens the dialog; focus comes back to it when the dialog closes. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <DialogTrigger data-slot="alert-dialog-trigger" {...props} />;
}

export interface AlertDialogPortalProps extends DialogPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the overlay to the end of the document; drawn in place under `AntFabricRoot portal={false}`. */
export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <DialogPortal {...props} />;
}

export interface AlertDialogOverlayProps extends ComponentProps<"div"> {
  /** The card, centred on the scrim. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** The blurred scrim. AlertDialogContent draws its own; this is the part a theme restyles (`[data-slot="alert-dialog-overlay"]`). */
export function AlertDialogOverlay({ className, style, children, ...props }: AlertDialogOverlayProps) {
  return (
    <Scrim slot="alert-dialog-overlay" spec={overlayClass} className={className} style={style} {...props}>
      {children}
    </Scrim>
  );
}

export interface AlertDialogContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** The phone\'s sheet name; on the web the DialogTitle names the panel. */
  accessibilityLabel?: string;
  /** Esc and a press on the scrim close it. Off for a step that must be answered with one of its buttons. */
  dismissible?: boolean;
  /** The header, the body, an error and the footer. */
  children?: ReactNode;
  /** Classes over the card, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The card, drawn on its scrim in the portal. Cancel takes focus when it opens, Tab stays inside, and focus goes back where it was when it closes. */
export function AlertDialogContent({ accessibilityLabel: _phoneName, dismissible = true, className, children, ref, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, onOpenAutoFocus, onCloseAutoFocus, ...props }: AlertDialogContentProps) {
  const shell = useModalShell("AlertDialogContent");
  const panel = useRef<HTMLDivElement | null>(null);
  const cancel = useRef<HTMLButtonElement | null>(null);
  const restore = useFocusReturn(panel, shell.open, shell.picture);
  return (
    <DialogPortal>
      <ModalContentContext.Provider value={{ dismissible }}>
        <CancelContext.Provider value={cancel}>
          <Scrim slot="alert-dialog-overlay" spec={overlayClass}>
            <DialogPrimitive.Content
              role="alertdialog"
              data-slot="alert-dialog-content"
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
              // An alert dialog is never closed from the page around it; its scrim closes it (down and up on it), unless it must be answered.
              onPointerDownOutside={(e) => {
                onPointerDownOutside?.(e);
                e.preventDefault();
              }}
              onInteractOutside={(e) => {
                onInteractOutside?.(e);
                e.preventDefault();
              }}
              onOpenAutoFocus={(e) => {
                onOpenAutoFocus?.(e);
                if (e.defaultPrevented) return;
                e.preventDefault();
                if (!shell.picture) cancel.current?.focus({ preventScroll: true });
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
        </CancelContext.Provider>
      </ModalContentContext.Provider>
    </DialogPortal>
  );
}

export interface AlertDialogHeaderProps extends ComponentProps<"div"> {
  /** The AlertDialogMedia and the AlertDialogTitle. */
  children?: ReactNode;
  className?: string;
}

/** The media tile and the title, stacked; it adds no space of its own. */
export function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps) {
  return <div data-slot="alert-dialog-header" className={cn(headerClass, className)} {...props} />;
}

export interface AlertDialogMediaProps extends ComponentProps<"div"> {
  /** An `<Icon>`: trash-2 for a delete, log-out, unlink, list-x. */
  children?: ReactNode;
  className?: string;
}

/**
 * The glyph tile above the title (1.2's confirm `icon`). Named as the standard names the picture beside an item's words (`EmptyMedia`,
 * `ItemMedia`): the tile holds whatever stands for the thing asked about, an `<Icon>` here. Decorative: hidden from assistive tech.
 */
export function AlertDialogMedia({ className, children, ...props }: AlertDialogMediaProps) {
  return (
    <div aria-hidden data-slot="alert-dialog-media" className={cn(mediaClass, className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: "alert-dialog-media-icon", className: mediaIconClass } }}>{children}</PartClasses.Provider>
    </div>
  );
}

export interface AlertDialogTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  /** The question, up to two lines. */
  children?: ReactNode;
  className?: string;
}

/** The question: the dialog's accessible name. */
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <DialogPrimitive.Title data-slot="alert-dialog-title" className={cn(titleClass, className)} {...props} />;
}

export interface AlertDialogBodyProps extends ComponentProps<"div"> {
  /** The AlertDialogDescription, and anything else between the title and the buttons. */
  children?: ReactNode;
  className?: string;
}

/** Between the title and the buttons; it scrolls when taller than its cap, so the title and the buttons never leave the window. */
export function AlertDialogBody({ className, ...props }: AlertDialogBodyProps) {
  return <div data-slot="alert-dialog-body" data-af-scroll className={cn(bodyClass, className)} {...props} />;
}

export interface AlertDialogDescriptionProps extends ComponentProps<typeof DialogPrimitive.Description> {
  /** What will be lost, in specific words. */
  children?: ReactNode;
  className?: string;
}

/** What will be lost, in specific words; a screen reader reads it after the question. */
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <DialogPrimitive.Description data-slot="alert-dialog-description" className={cn(descriptionClass, className)} {...props} />;
}

export interface AlertDialogFooterProps extends ComponentProps<"div"> {
  /** AlertDialogCancel, then AlertDialogAction. */
  children?: ReactNode;
  className?: string;
}

/** Cancel and the action, at the end. */
export function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps) {
  return <div data-slot="alert-dialog-footer" className={cn(footerClass, className)} {...props} />;
}

export interface AlertDialogCancelProps extends Omit<ComponentProps<typeof Button>, "variant"> {
  /** The safe answer: Cancel, Keep editing. */
  children?: ReactNode;
  size?: ButtonSize;
  className?: string;
  /** Before the dialog closes; `preventDefault()` keeps it open. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** The safe answer: closes the dialog (`onOpenChange(false)`), and stays live while the action is in flight. Takes focus when the dialog opens. */
export function AlertDialogCancel({ size = "lg", ref, ...props }: AlertDialogCancelProps) {
  const cancel = useContext(CancelContext);
  return (
    <DialogPrimitive.Close asChild>
      <Button
        data-slot="alert-dialog-cancel"
        variant="secondary"
        size={size}
        ref={(el: HTMLButtonElement | null) => {
          if (cancel) cancel.current = el;
          setRef(ref, el);
        }}
        {...props}
      />
    </DialogPrimitive.Close>
  );
}

const isThenable = (v: unknown): v is PromiseLike<unknown> => !!v && typeof (v as PromiseLike<unknown>).then === "function";

export interface AlertDialogActionProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  /** A verb plus the object, never OK or Yes. */
  children?: ReactNode;
  /** destructive for anything that destroys; primary (the brand fill) for one that ends or disconnects but destroys nothing. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** The request is in flight: the button spins and cannot be pressed again. Cancel, Esc and the scrim still close. */
  loading?: boolean;
  /**
   * The press. Return nothing and the dialog closes; return `false` and it stays open; return a promise and the button spins until it
   * settles, then the dialog closes, unless it resolved to `false` or was refused (then the button is ready to retry).
   */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void | boolean | Promise<unknown>;
  className?: string;
}

/** The answer the dialog asks for. The app confirms first: a promise from `onClick` keeps it spinning, and only a done one closes it. */
export function AlertDialogAction({ variant = "primary", size = "lg", loading = false, onClick, ...props }: AlertDialogActionProps) {
  const shell = useModalShell("AlertDialogAction");
  // The wait ends when the promise settles (either way), or when `loading` changes.
  const { pending, run } = usePending([loading]);
  const press = (e: MouseEvent<HTMLButtonElement>) => {
    const out = onClick?.(e);
    if (e.defaultPrevented) return;
    // Refused: stay open, ready.
    if (out === false) return e.preventDefault();
    if (!isThenable(out)) return;
    e.preventDefault();
    run(() => Promise.resolve(out).then((done) => done !== false && shell.setOpen(false), () => undefined));
  };
  return (
    <DialogPrimitive.Close asChild onClick={press}>
      <Button data-slot="alert-dialog-action" variant={variant} size={size} loading={loading || pending} {...props} />
    </DialogPrimitive.Close>
  );
}

export interface AlertDialogErrorProps extends ComponentProps<"div"> {
  /** Why the last attempt failed, in words. Said aloud when it appears or changes. */
  children?: ReactNode;
  className?: string;
}

/** Why the last attempt failed, above the footer; the dialog stays open and the action retries. */
export function AlertDialogError({ className, children, ...props }: AlertDialogErrorProps) {
  return (
    <ErrorLine slots={["alert-dialog-error", "alert-dialog-error-icon", "alert-dialog-error-text"]} classes={[errorClass, errorIconClass, errorTextClass]} className={className} {...props}>
      {children}
    </ErrorLine>
  );
}
