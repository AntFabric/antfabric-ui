import { type ComponentProps, type ReactNode } from "react";
import { defineVariants, popoverSpec } from "@antfabric/ui-core";
import { Popover as PopoverPrimitive } from "../../primitives/popover";
import { inlinePortal, usePortalMode } from "../../primitives/portal-mode";
import { usePicture } from "../../lib/picture";
import { cn } from "../../lib/utils";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

const popover = defineVariants(popoverSpec, { merge: cn });

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(PopoverPrimitive.Portal);

export interface PopoverProps extends ComponentProps<typeof PopoverPrimitive.Root> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the popover holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled popover starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: the trigger, Esc, a press outside and a `PopoverClose`. */
  onOpenChange?: (open: boolean) => void;
  /** Tab stays inside the panel and the rest of the page is inert until it closes. Most popovers are not modal. */
  modal?: boolean;
  /** The trigger or the anchor, and the content. */
  children?: ReactNode;
}

/**
 * A panel that hangs from the control (or any element) that opened it: a short form, a list, a Menu, a card of anything. It floats above the
 * page whatever its overflow, flips to the other side where there is no room, follows its anchor as the page scrolls, and closes on Esc and a
 * press outside, giving focus back to the trigger. Compose it from its parts:
 *
 *   <Popover>
 *     <PopoverTrigger asChild><Button variant="secondary">Filters</Button></PopoverTrigger>
 *     <PopoverContent aria-label="Filters" className="w-60">…</PopoverContent>
 *   </Popover>
 *
 * An app that anchors the panel to something the popover does not draw (a message's actions bar, a point under the pointer) puts a
 * `PopoverAnchor` there, or hands it a `virtualRef`, and opens the panel itself with `open`.
 */
export function Popover(props: PopoverProps) {
  return <PopoverPrimitive.Root {...props} />;
}

export interface PopoverTriggerProps extends ComponentProps<typeof PopoverPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that toggles the panel. It says it opens a dialog (`aria-haspopup`), whether it is open and which panel (`aria-controls`). */
export function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

/** What `virtualRef` takes: anything that can say where it is. */
export interface PopoverMeasurable {
  getBoundingClientRect(): DOMRect;
}

export interface PopoverAnchorProps extends ComponentProps<typeof PopoverPrimitive.Anchor> {
  /** Draws the anchor on its one child instead of a `<div>` of its own. */
  asChild?: boolean;
  /** Anchors to a point or a rect with no element of its own: a ref to anything with `getBoundingClientRect()` (a context menu's pointer). */
  virtualRef?: { current: PopoverMeasurable | null };
  children?: ReactNode;
  className?: string;
}

/**
 * Where the panel hangs from, when that is not its trigger: an element the popover does not draw (a message's actions bar, a row, a field) or
 * a virtual rect. The panel is placed from the anchor, and focus still goes back to the trigger if there is one.
 */
export function PopoverAnchor(props: PopoverAnchorProps) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export interface PopoverPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the panel to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `PopoverContent` draws its own. */
export function PopoverPortal({ children, container }: PopoverPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface PopoverContentProps extends ComponentProps<typeof PopoverPrimitive.Content> {
  /** Which side of the trigger (or anchor) the panel hangs on. Where that side has no room and the other has more, it flips. */
  side?: PopoverSide;
  /** Which edge of the trigger the panel lines up with along that side (start is the reading start). `end` suits a trigger at the window's right edge. */
  align?: PopoverAlign;
  /** The gap between the trigger and the panel, in px. */
  sideOffset?: number;
  /** No card: no fill, edge, corner, shadow or padding. For content that is already a card, such as a Menu. */
  bare?: boolean;
  /** The panel's name, when its content does not name itself (a Menu names itself). */
  "aria-label"?: string;
  /** The phone's panel name; on the web it is `aria-label`. */
  accessibilityLabel?: string;
  children?: ReactNode;
  /** Classes over the panel, merged over its own: a width (`w-72`), or `w-(--radix-popover-trigger-width)` to match the trigger. */
  className?: string;
}

/**
 * The panel. Focus moves in when it opens and back to the trigger when it closes; Tab goes through it (it stays inside with `modal` on the
 * root); Esc and a press outside close it, the top layer first.
 */
export function PopoverContent({ side = "bottom", align = "start", sideOffset = 6, bare = false, className, children, accessibilityLabel: _phoneName, onOpenAutoFocus, onEscapeKeyDown, onInteractOutside, ...props }: PopoverContentProps) {
  const portalled = usePortalMode();
  const picture = usePicture();
  const { "popover-content": contentClass } = popover({ bare });
  return (
    <Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        role={bare ? undefined : "dialog"}
        className={cn(contentClass, portalled && "z-popover", className)}
        // A picture moves no focus and is closed by neither the page around it nor Escape.
        onOpenAutoFocus={(e) => {
          onOpenAutoFocus?.(e);
          if (picture) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (picture) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          onInteractOutside?.(e);
          if (picture) e.preventDefault();
        }}
        {...props}
      >
        {children}
      </PopoverPrimitive.Content>
    </Portal>
  );
}

export interface PopoverCloseProps extends ComponentProps<typeof PopoverPrimitive.Close> {
  /** Draws on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** Closes the popover when pressed (`onOpenChange(false)`): Done, Cancel. */
export function PopoverClose(props: PopoverCloseProps) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}
