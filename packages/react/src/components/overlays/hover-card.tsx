import { createContext, useContext, useRef, type ComponentProps, type FocusEvent, type MutableRefObject, type ReactNode } from "react";
import { defineVariants, hoverCardSpec, MOTION, useControllable } from "@antfabric/ui-core";
import { HoverCard as HoverCardPrimitive } from "../../primitives/hover-card";
import { inlinePortal } from "../../primitives/portal-mode";
import { usePicture } from "../../lib/picture";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { usePopperLayer } from "../../lib/layer";

export type HoverCardSide = "top" | "bottom" | "left" | "right";
export type HoverCardAlign = "start" | "center" | "end";

const hoverCard = defineVariants(hoverCardSpec, { merge: cn });

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(HoverCardPrimitive.Portal);

/** The rest before hover opens the card: the motion tokens' `drop`, 360 ms, so a tooltip (320 ms) on the same control arrives first. Focus opens it at once. */
const REST = MOTION.drop.duration;

/** What the root tells its parts: the trigger (for focus to return to) and whether focus is being given back, so that does not open the card again. */
interface Shell {
  trigger: MutableRefObject<HTMLElement | null>;
  returning: MutableRefObject<boolean>;
  /** Opens the card at once (keyboard focus), past the hover rest. */
  show: () => void;
}
const ShellContext = createContext<Shell | null>(null);

export interface HoverCardProps extends ComponentProps<typeof HoverCardPrimitive.Root> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, hover and keyboard focus decide. */
  open?: boolean;
  /** Where an uncontrolled card starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: hover, focus, Esc and leaving. */
  onOpenChange?: (open: boolean) => void;
  /** The rest before hover opens the card, in ms. */
  openDelay?: number;
  /** How long the card waits to close once the pointer has left the trigger and the card, in ms. */
  closeDelay?: number;
  /** The `HoverCardTrigger` and the `HoverCardContent`. */
  children?: ReactNode;
}

/**
 * Who or what something is, without leaving the page: rest the pointer on a name, an avatar or a link, or tab to it, and a card says more.
 * It closes on Esc, blur and leave, and the card is hoverable (the pointer can move into it). Compose it from its parts, and the card's
 * content from whatever it says (a person, a channel, a group):
 *
 *   <HoverCard>
 *     <HoverCardTrigger asChild><a href="/people/kenji">Kenji Watanabe</a></HoverCardTrigger>
 *     <HoverCardContent>…avatar, name, status, buttons…</HoverCardContent>
 *   </HoverCard>
 */
export function HoverCard({ open, defaultOpen, onOpenChange, openDelay = REST, closeDelay = 150, children, ...props }: HoverCardProps) {
  const trigger = useRef<HTMLElement | null>(null);
  const returning = useRef(false);
  // The root holds `open` so keyboard focus can open the card at once (Radix opens on hover and focus alike, after the rest).
  const [state, setOpen] = useControllable(open, onOpenChange);
  return (
    <ShellContext.Provider value={{ trigger, returning, show: () => setOpen(true) }}>
      <HoverCardPrimitive.Root open={state ?? defaultOpen ?? false} onOpenChange={setOpen} openDelay={openDelay} closeDelay={closeDelay} {...props}>
        {children}
      </HoverCardPrimitive.Root>
    </ShellContext.Provider>
  );
}

export interface HoverCardTriggerProps extends ComponentProps<typeof HoverCardPrimitive.Trigger> {
  /** Draws the trigger on its one child (a link, a button) instead of an `<a>` of its own. Pass a real link or button: it takes the keyboard focus that opens the card. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** What the card hangs from. Described by the card while it is open (`aria-describedby`), not marked `aria-haspopup`: it is a description, not a menu. */
export function HoverCardTrigger({ ref, onFocus, ...props }: HoverCardTriggerProps) {
  const shell = useContext(ShellContext);
  const focused = (e: FocusEvent<HTMLAnchorElement>) => {
    onFocus?.(e);
    // Only a keyboard focus opens the card (a click's does not), and none while focus is being given back to the trigger after Esc.
    let visible = true;
    try {
      visible = e.target.matches(":focus-visible");
    } catch {
      visible = true;
    }
    if (shell?.returning.current || !visible) return e.preventDefault();
    // Focus opens it at once; Radix's own handler would wait the hover rest.
    e.preventDefault();
    shell?.show();
  };
  return (
    <HoverCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      ref={(el: HTMLAnchorElement | null) => {
        if (shell) shell.trigger.current = el;
        setRef(ref, el);
      }}
      onFocus={focused}
      {...props}
    />
  );
}

export interface HoverCardPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the card to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `HoverCardContent` draws its own. */
export function HoverCardPortal({ children, container }: HoverCardPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface HoverCardContentProps extends ComponentProps<typeof HoverCardPrimitive.Content> {
  /** Which side of the trigger the card hangs on. It flips where there is no room. */
  side?: HoverCardSide;
  /** Which edge of the trigger the card lines up with. */
  align?: HoverCardAlign;
  /** The gap between the trigger and the card, in px. */
  sideOffset?: number;
  /** The card's accessible name (a labelled group). */
  "aria-label"?: string;
  /** What the card says. */
  children?: ReactNode;
  /** Classes over the card, merged over its own (260 wide, 12 of room). */
  className?: string;
}

/**
 * The card, in the portal. It is a labelled group, not role=tooltip: it may hold buttons, which ARIA does not allow inside a tooltip. Esc
 * closes it; with focus inside, focus goes back to the trigger.
 */
export function HoverCardContent({ side = "bottom", align = "start", sideOffset = 4, className, children, onEscapeKeyDown, ref, ...props }: HoverCardContentProps) {
  const layer = usePopperLayer();
  const shell = useContext(ShellContext);
  const card = useRef<HTMLDivElement | null>(null);
  const picture = usePicture();
  const { "hover-card-content": contentClass } = hoverCard();
  return (
    <Portal>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        ref={(el: HTMLDivElement | null) => {
          card.current = el;
          setRef(ref, el);
        }}
        role="group"
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={cn(contentClass, layer, className)}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (picture) return e.preventDefault();
          if (e.defaultPrevented || !shell) return;
          // Closed with focus inside the card (Esc on its Message button): give it back to the trigger rather than to the page.
          if (card.current?.contains(document.activeElement) && shell.trigger.current) {
            const back = shell.trigger.current;
            shell.returning.current = true;
            queueMicrotask(() => {
              back.focus({ preventScroll: true });
              shell.returning.current = false;
            });
          }
        }}
        {...props}
      >
        {children}
      </HoverCardPrimitive.Content>
    </Portal>
  );
}
