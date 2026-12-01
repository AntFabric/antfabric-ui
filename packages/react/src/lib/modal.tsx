/**
 * What Dialog and AlertDialog share on top of Radix's Dialog: who holds `open`, whether the window is modal, the scrim press, Escape, and
 * where focus goes. Internal to the kit (the components export their parts, not this).
 *
 * - **State.** The root holds `open` through `useControllable` and always drives Radix controlled, so a part (the scrim, a settled action)
 *   can close it and the app's `onOpenChange(false)` is the one report, whoever asked.
 * - **A picture.** Drawn in place (`AntFabricRoot portal={false}`) under `autoFocus={false}`, as a catalogue page draws many open dialogs side
 *   by side, a dialog is a picture: not modal (no inert page, no scroll lock, no trap), it moves no focus, and neither Escape nor a press
 *   elsewhere on the page closes it. Everywhere else (an app, `pnpm check`) it is the modal Radix draws.
 * - **The scrim.** It closes only when the primary button goes down and comes up on the scrim itself (not on its scrollbar, not a drag that
 *   ends in the panel, never a right-click), as 1.2's did (L15). Radix's own outside press is turned off so this is the only one.
 * - **Escape** closes the top dialog, unless it must be answered (`dismissible={false}`) or a control inside wants it first: an open
 *   1.2 Select or menu button (`aria-expanded="true"`), which closes itself instead.
 * - **Focus** goes back where it was when the dialog closes: the control that had it, else the trigger, if still on the page.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ComponentProps, type PointerEvent, type RefObject } from "react";
import { useControllable } from "@antfabric/ui-core";
import { useAutoFocus } from "../platform";
import { Dialog as DialogPrimitive } from "../primitives/dialog";
import { usePortalMode } from "../primitives/portal-mode";
import { useAnnounce } from "./announce";
import { Icon } from "./icon";
import { ModalLayerContext } from "./layer";
import { PartClasses } from "./part-classes";
import { cn } from "./utils";

/** What names the dialog, passed to its root and drawn on the panel (the dialog element): `id` and the `aria-*` that name or describe it. */
export interface DialogNaming {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export interface ModalShell {
  open: boolean;
  setOpen: (next: boolean) => void;
  /** Radix's `modal`: the page behind is inert and its scroll locked, and focus is trapped. */
  modal: boolean;
  /** Drawn in place under `autoFocus={false}`: a picture (see above). */
  picture: boolean;
  /** Portalled to the document (an app): the scrim is fixed over the window. */
  portalled: boolean;
  /** The close button's accessible name (Dialog's strings). */
  closeLabel: string;
  /** The root's `id` and `aria-*`, for the panel. */
  naming: DialogNaming;
}

export const ModalShellContext = createContext<ModalShell | null>(null);

export function useModalShell(part: string): ModalShell {
  const shell = useContext(ModalShellContext);
  if (!shell) throw new Error(`${part} must be inside its Dialog or AlertDialog root`);
  return shell;
}

/** The root's state: controlled when the app passes `open` with `onOpenChange`, else its own from `defaultOpen`. */
export function useModalState(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined, modal: boolean, closeLabel: string, naming: DialogNaming = {}): ModalShell {
  const [state, setOpen] = useControllable(open, onOpenChange);
  const allowed = useAutoFocus();
  const portalled = usePortalMode();
  const picture = !portalled && !allowed;
  return { open: state ?? defaultOpen ?? false, setOpen, modal: modal && !picture, picture, portalled, closeLabel, naming };
}

/** What the content part tells the scrim it is drawn in. */
export interface ModalContent {
  dismissible: boolean;
}
export const ModalContentContext = createContext<ModalContent>({ dismissible: true });

/**
 * The classes a portalled scrim adds over its spec: fixed over the window, above the page, scrolling a tall panel, taking presses.
 * `self-stretch` replaces the spec's `self-start` (which places the picture drawn in place): browsers apply `align-self` to a fixed
 * box too, so without it the scrim shrank to the panel's height at the top of the window.
 */
export const PORTALLED_SCRIM = "fixed inset-0 self-stretch z-modal overflow-y-auto pointer-events-auto";

/** The press landed on the target's own scrollbar: past its client box, inside its border box. */
function onScrollbar(e: PointerEvent<HTMLElement>): boolean {
  const el = e.currentTarget;
  if (!el.clientWidth || (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)) return false;
  const box = el.getBoundingClientRect();
  const x = e.clientX - box.left - el.clientLeft;
  const y = e.clientY - box.top - el.clientTop;
  return x < 0 || y < 0 || x > el.clientWidth || y > el.clientHeight;
}

/** The scrim's handlers: a primary press that goes down and comes up on the scrim itself closes, when the dialog may be dismissed. */
export function useScrimPress(enabled: boolean, close: () => void) {
  const began = useRef(false);
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      began.current = enabled && e.button === 0 && e.target === e.currentTarget && !onScrollbar(e);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const was = began.current;
      began.current = false;
      if (was && e.button === 0 && e.target === e.currentTarget) close();
    },
    onPointerCancel: () => {
      began.current = false;
    },
  };
}

/** Escape that a control inside wants first: an expanded control (an open 1.2 Select, a menu button), which closes itself. */
export function wantsEscape(e: KeyboardEvent): boolean {
  const target = e.target as Element | null;
  return !!target?.closest?.('[aria-expanded="true"]');
}

/**
 * Where focus goes back to when the dialog closes: what had it when the panel opened (read before Radix moves focus in), else the
 * trigger (`aria-controls` names the panel), if either is still on the page. Read in a layout effect, before Radix's focus scope (a
 * passive effect below) moves focus in; given back in the passive effects of the commit that closes the panel (or unmounts it), after the
 * scope has let go of the page and before the browser paints, so it never falls to the page in between. Radix's own return, a timer
 * later, is turned off by the handler this returns for `onCloseAutoFocus`.
 */
export function useFocusReturn(panel: RefObject<HTMLElement | null>, open: boolean, picture: boolean) {
  const back = useRef<{ opener: HTMLElement | null; id: string } | null>(null);
  useLayoutEffect(() => {
    if (!open || picture || typeof document === "undefined") return;
    const at = document.activeElement;
    back.current = { opener: at instanceof HTMLElement && at !== document.body && !panel.current?.contains(at) ? at : null, id: panel.current?.id ?? "" };
  }, [open, picture]);
  useEffect(() => {
    if (!open || picture) return;
    return () => {
      const to = back.current;
      back.current = null;
      if (!to || typeof document === "undefined") return;
      const was = to.opener?.isConnected ? to.opener : null;
      const trigger = to.id ? Array.from(document.querySelectorAll<HTMLElement>("[aria-controls]")).find((el) => el.getAttribute("aria-controls") === to.id) : undefined;
      (was ?? trigger)?.focus({ preventScroll: true });
    };
  }, [open, picture]);
  return (e: Event) => e.preventDefault();
}

/** Whether DialogContent draws the close button, for the DialogHeader it is drawn in. */
export const CloseContext = createContext(false);

/** The scrim both dialogs draw: Radix's overlay while modal (it locks the page's scroll), a plain box when not, closing on a press on itself. */
export function Scrim({ slot, spec, className, style, children, ...props }: ComponentProps<"div"> & { slot: string; spec: string }) {
  const shell = useModalShell("The overlay");
  const { dismissible } = useContext(ModalContentContext);
  const press = useScrimPress(dismissible, () => shell.setOpen(false));
  const classes = cn(spec, shell.portalled && PORTALLED_SCRIM, className);
  if (!shell.modal) {
    if (!shell.open) return null;
    return (
      <div data-slot={slot} data-state="open" className={classes} style={style} {...press} {...props}>
        <ModalLayerContext.Provider value>{children}</ModalLayerContext.Provider>
      </div>
    );
  }
  // Radix writes `pointer-events: auto` inline (the page under a modal takes none); drawn in place there is no page to take them from, and
  // portalled the class above says it.
  return (
    <DialogPrimitive.Overlay data-slot={slot} className={classes} style={{ pointerEvents: undefined, ...style }} {...press} {...props}>
      <ModalLayerContext.Provider value>{children}</ModalLayerContext.Provider>
    </DialogPrimitive.Overlay>
  );
}

/** The error line both dialogs draw: an alert icon and the words, said at once through the page's announcer (no live region mounted with it). */
export function ErrorLine({ slots, classes, className, children, ...props }: ComponentProps<"div"> & { slots: [string, string, string]; classes: [string, string, string] }) {
  useAnnounce(typeof children === "string" ? children : "", "assertive", { initial: true });
  return (
    <div data-slot={slots[0]} className={cn(classes[0], className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: slots[1], className: classes[1] } }}>
        <Icon name="circle-alert" />
      </PartClasses.Provider>
      <span data-slot={slots[2]} className={classes[2]}>
        {children}
      </span>
    </div>
  );
}
