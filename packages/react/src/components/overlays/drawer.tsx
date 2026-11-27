import { createContext, useContext, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, drawerSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { inlinePortal } from "../../primitives/portal-mode";
import { CloseContext, ModalContentContext, ModalShellContext, Scrim, useFocusReturn, useModalShell, useModalState, wantsEscape, type DialogNaming } from "../../lib/modal";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

const drawer = defineVariants(drawerSpec, { merge: cn });
/** The parts whose classes no variant changes. */
const {
  "drawer-header": headerClass,
  "drawer-description": descriptionClass,
  "drawer-footer": footerClass,
  "drawer-home": homeClass,
  "drawer-keyboard": keyboardClass,
  "drawer-keyboard-label": keyboardLabelClass,
} = drawer();

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(DialogPrimitive.Portal);

/** What the content tells its parts: the title's size, the body's growth and the words the handle says. */
interface DrawerState {
  largeTitle: boolean;
  tall: boolean;
  dismissLabel: string;
  keyboardLabel: string;
}
const DrawerStateContext = createContext<DrawerState>({ largeTitle: false, tall: false, dismissLabel: "Dismiss", keyboardLabel: "Keyboard" });

export interface DrawerProps extends DialogNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the drawer holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled drawer starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, the close button, the handle, a `DrawerClose`, Esc and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The page behind is inert and does not scroll, and focus stays inside. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  /** This drawer's built-in text (the handle's and the close button's names, the keyboard stand-in) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["drawer"]>;
}

/**
 * The bottom sheet: a panel that rises from the foot of the screen over a scrim, with a grab handle. Compose it from its parts:
 *
 *   <Drawer open={open} onOpenChange={setOpen}>
 *     <DrawerContent>
 *       <DrawerHeader><DrawerTitle>Add people</DrawerTitle></DrawerHeader>
 *       <DrawerBody>…rows…</DrawerBody>
 *       <DrawerFooter><Button size="lg">Add 2 people</Button></DrawerFooter>
 *     </DrawerContent>
 *   </Drawer>
 *
 * On the web it is the panel a phone-sized browser draws; the desktop app maps each use to a Dialog, a menu or a side Sheet.
 */
export function Drawer({ open, defaultOpen, onOpenChange, modal = true, children, strings, ...naming }: DrawerProps) {
  const s = useStrings("drawer", strings);
  const shell = useModalState(open, defaultOpen, onOpenChange, modal, s("close"), naming);
  return (
    <DialogPrimitive.Root open={shell.open} onOpenChange={shell.setOpen} modal={shell.modal}>
      <ModalShellContext.Provider value={shell}>
        <DrawerStateContext.Provider value={{ largeTitle: false, tall: false, dismissLabel: s("dismiss"), keyboardLabel: s("keyboard") }}>{children}</DrawerStateContext.Provider>
      </ModalShellContext.Provider>
    </DialogPrimitive.Root>
  );
}

export interface DrawerTriggerProps extends ComponentProps<typeof DialogPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that opens the drawer; focus comes back to it when the drawer closes. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  const shell = useModalShell("DrawerTrigger");
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" {...(shell.naming.id ? { "aria-controls": shell.naming.id } : {})} {...props} />;
}

export interface DrawerContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** Esc, the handle and a press on the scrim close it. Off for a sheet that must be answered from inside: the handle is only a picture of one. */
  dismissible?: boolean;
  /** Draws the close button at the end of the DrawerHeader. */
  showCloseButton?: boolean;
  /** Full height, so a list can grow and a footer action sits at the foot. */
  tall?: boolean;
  /** The 28 title for a sheet that is a destination of its own (New message), not a question about the screen under it. */
  largeTitle?: boolean;
  /** Draws the on-screen keyboard, to show the drawer sitting on it. */
  keyboard?: boolean;
  /** Mid-drag: the panel follows the finger and the scrim lightens with it (a picture; dragging itself is the phone's). */
  dragging?: boolean;
  /** The panel's accessible name when it has no title. */
  "aria-label"?: string;
  /** The phone's sheet name; on the web the DrawerTitle names the panel (or `aria-label`). */
  accessibilityLabel?: string;
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The panel, drawn on its scrim at the foot of the screen. Focus moves in when it opens, Tab stays inside, and focus goes back when it closes. */
export function DrawerContent({ dismissible = true, showCloseButton = true, tall = false, largeTitle = false, keyboard = false, dragging = false, accessibilityLabel: _phoneName, className, children, ref, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, onOpenAutoFocus, onCloseAutoFocus, ...props }: DrawerContentProps) {
  const shell = useModalShell("DrawerContent");
  const words = useContext(DrawerStateContext);
  const panel = useRef<HTMLDivElement | null>(null);
  const restore = useFocusReturn(panel, shell.open, shell.picture);
  const { "drawer-overlay": overlayClass, "drawer-content": contentClass, "drawer-handle": handleClass } = drawer({ dragging, tall, largeTitle });
  const handleHeight = t.sheet.grabberHeight;
  return (
    <Portal>
      <ModalContentContext.Provider value={{ dismissible }}>
        <CloseContext.Provider value={showCloseButton}>
          <DrawerStateContext.Provider value={{ ...words, largeTitle, tall }}>
            <Scrim slot="drawer-overlay" spec={overlayClass}>
              <DialogPrimitive.Content
                data-slot="drawer-content"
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
                <button
                  type="button"
                  data-slot="drawer-handle"
                  data-af-press
                  aria-label={words.dismissLabel}
                  // Not dismissible, the handle is only a picture of one.
                  disabled={!dismissible}
                  aria-hidden={!dismissible || undefined}
                  onClick={() => shell.setOpen(false)}
                  className={handleClass}
                >
                  {/* The handle is 5px tall: a transparent box centred on it reaches the target size without drawing more. */}
                  <span aria-hidden className="absolute inset-x-0" style={{ height: t.size.target.min, top: `calc((${handleHeight} - ${t.size.target.min}) / 2)` }} />
                </button>
                {children}
                {keyboard ? null : <div data-slot="drawer-home" className={homeClass} />}
              </DialogPrimitive.Content>
              {keyboard ? (
                <div aria-hidden data-slot="drawer-keyboard" className={keyboardClass}>
                  <span data-slot="drawer-keyboard-label" className={keyboardLabelClass}>
                    {words.keyboardLabel}
                  </span>
                </div>
              ) : null}
            </Scrim>
          </DrawerStateContext.Provider>
        </CloseContext.Provider>
      </ModalContentContext.Provider>
    </Portal>
  );
}

export interface DrawerHeaderProps extends ComponentProps<"div"> {
  /** The DrawerTitle. */
  children?: ReactNode;
  className?: string;
}

/** The title row, with the close button at its end (DrawerContent's `showCloseButton`). A drawer with no header has no ✕: it has its handle. */
export function DrawerHeader({ className, children, ...props }: DrawerHeaderProps) {
  const shell = useModalShell("DrawerHeader");
  const close = useContext(CloseContext);
  const { dismissible } = useContext(ModalContentContext);
  return (
    <div data-slot="drawer-header" className={cn(headerClass, className)} {...props}>
      {children}
      {close && dismissible ? <Button size="icon" variant="ghost" aria-label={shell.closeLabel} onClick={() => shell.setOpen(false)} data-slot="drawer-close">
        <Icon name="x" />
      </Button> : null}
    </div>
  );
}

export interface DrawerTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  children?: ReactNode;
  className?: string;
}

/** The drawer's name: its accessible name too. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  const { largeTitle } = useContext(DrawerStateContext);
  const { "drawer-title": titleClass } = drawer({ largeTitle });
  return <DialogPrimitive.Title data-slot="drawer-title" className={cn(titleClass, className)} {...props} />;
}

export interface DrawerDescriptionProps extends ComponentProps<typeof DialogPrimitive.Description> {
  /** A line under the title. */
  children?: ReactNode;
  className?: string;
}

/** A line under the title; a screen reader reads it after the name. */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return <DialogPrimitive.Description data-slot="drawer-description" className={cn(descriptionClass, className)} {...props} />;
}

export interface DrawerBodyProps extends ComponentProps<"div"> {
  /** What the drawer holds. Rows inside bleed to the gutter themselves. */
  children?: ReactNode;
  className?: string;
}

/** The scrolling area between the header and the footer. */
export function DrawerBody({ className, ...props }: DrawerBodyProps) {
  const { tall } = useContext(DrawerStateContext);
  const { "drawer-body": bodyClass } = drawer({ tall });
  return <div data-slot="drawer-body" data-af-scroll className={cn(bodyClass, className)} {...props} />;
}

export interface DrawerFooterProps extends ComponentProps<"div"> {
  /** The action pinned at the foot: a full-width Button (`className="self-stretch w-full"`). */
  children?: ReactNode;
  className?: string;
}

/** The action pinned at the foot. */
export function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return <div data-slot="drawer-footer" className={cn(footerClass, className)} {...props} />;
}

export interface DrawerCloseProps extends ComponentProps<typeof DialogPrimitive.Close> {
  /** Draws on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Closes the drawer when pressed (`onOpenChange(false)`). */
export function DrawerClose(props: DrawerCloseProps) {
  return <DialogPrimitive.Close data-slot="drawer-close" {...props} />;
}
