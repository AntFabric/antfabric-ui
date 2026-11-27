import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { defineVariants, MOTION, tooltipSpec } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Tooltip as TooltipPrimitive } from "../../primitives/tooltip";
import { inlinePortal } from "../../primitives/portal-mode";
import { usePicture } from "../../lib/picture";
import { cn } from "../../lib/utils";
import { Kbd, ariaShortcut } from "../display/kbd";

export type TooltipSide = "top" | "bottom" | "left" | "right";

const tooltip = defineVariants(tooltipSpec, { merge: cn });

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(TooltipPrimitive.Portal);

/** The rest before hover opens a bubble: the motion tokens' `rise`, 320 ms. Keyboard focus opens it at once. */
const REST = MOTION.rise.duration;

/** Whether a `TooltipProvider` is above, so a lone `Tooltip` draws its own and a grouped one keeps the group's delay. */
const InProvider = createContext(false);

/** What a `Tooltip` tells its parts: the shortcut written once, for the trigger's `aria-keyshortcuts` and the bubble's key cap. */
const ShortcutContext = createContext("");

export interface TooltipProviderProps extends ComponentProps<typeof TooltipPrimitive.Provider> {
  /** How long the pointer rests on a control before its bubble opens, in ms. Keyboard focus opens it at once. */
  delayDuration?: number;
  /** Once one bubble is open, how long after it closed another opens at once (moving along a toolbar), in ms. */
  skipDelayDuration?: number;
  children: ReactNode;
}

/** Groups the tooltips below it: once one is open, moving to the next control opens its bubble at once. Optional: a lone `Tooltip` brings its own. */
export function TooltipProvider({ delayDuration = REST, skipDelayDuration = 300, children, ...props }: TooltipProviderProps) {
  return (
    <InProvider.Provider value>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props}>
        {children}
      </TooltipPrimitive.Provider>
    </InProvider.Provider>
  );
}

export interface TooltipProps extends ComponentProps<typeof TooltipPrimitive.Root> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, hover and keyboard focus decide. */
  open?: boolean;
  /** Where an uncontrolled tooltip starts. */
  defaultOpen?: boolean;
  /** Reports every open and close: hover, focus, Esc and leaving. */
  onOpenChange?: (open: boolean) => void;
  /** The rest before hover opens this bubble, in ms (the group's, or 320). */
  delayDuration?: number;
  /** A shortcut written once, `Mod+Shift+M`: the trigger gets it as `aria-keyshortcuts` and a `TooltipShortcut` draws it in each OS's glyphs. */
  shortcut?: string;
  /** The `TooltipTrigger` and the `TooltipContent`. */
  children?: ReactNode;
}

/**
 * The name of a control, in a small ink bubble, after a short rest on hover and at once on keyboard focus (WCAG 1.4.13: dismissible with Esc,
 * hoverable, persistent until the pointer or focus leaves). Compose it from its parts:
 *
 *   <Tooltip shortcut="Mod+Shift+M">
 *     <TooltipTrigger asChild><IconButton icon="bell-off" label="Mute notifications" /></TooltipTrigger>
 *     <TooltipContent>Mute notifications<TooltipShortcut /></TooltipContent>
 *   </Tooltip>
 */
export function Tooltip({ shortcut = "", children, ...props }: TooltipProps) {
  const grouped = useContext(InProvider);
  const root = (
    <ShortcutContext.Provider value={shortcut}>
      <TooltipPrimitive.Root {...props}>{children}</TooltipPrimitive.Root>
    </ShortcutContext.Provider>
  );
  return grouped ? root : <TooltipProvider>{root}</TooltipProvider>;
}

export interface TooltipTriggerProps extends ComponentProps<typeof TooltipPrimitive.Trigger> {
  /** Draws the trigger on its one child (an IconButton) instead of a button of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control the bubble belongs to: described by it while it is open (`aria-describedby`), and naming its shortcut (`aria-keyshortcuts`). A disabled one should use `aria-disabled`, so it still gets the pointer. */
export function TooltipTrigger({ ...props }: TooltipTriggerProps) {
  const { shortcutOs } = usePlatform();
  const shortcut = useContext(ShortcutContext);
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...(shortcut ? { "aria-keyshortcuts": ariaShortcut(shortcut, shortcutOs) } : {})} {...props} />;
}

export interface TooltipPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the bubble to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `TooltipContent` draws its own. */
export function TooltipPortal({ children, container }: TooltipPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface TooltipContentProps extends ComponentProps<typeof TooltipPrimitive.Content> {
  /** Which side of its control the bubble hangs on. It flips at the window's edge. */
  side?: TooltipSide;
  /** The gap between the control and the bubble, in px. */
  sideOffset?: number;
  /** Replaces the words a screen reader reads as the description (the bubble's own words are read otherwise): set it when the control's name already says them. */
  "aria-label"?: string;
  /** The words, and a `TooltipShortcut` after them. */
  children?: ReactNode;
  className?: string;
}

/** The bubble, in the portal (in place under `portal={false}`). It is role=tooltip, and the control is aria-describedby it. */
export function TooltipContent({ side = "bottom", sideOffset = 4, className, children, onEscapeKeyDown, ...props }: TooltipContentProps) {
  const picture = usePicture();
  const { "tooltip-content": contentClass } = tooltip();
  return (
    <Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        side={side}
        sideOffset={sideOffset}
        className={cn(contentClass, className)}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (picture) e.preventDefault();
        }}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </Portal>
  );
}

export interface TooltipShortcutProps {
  /** The shortcut, `Mod+Shift+M`. Left out, the `Tooltip`'s `shortcut`. */
  keys?: string;
  className?: string;
}

/** The key cap after the bubble's words, on the inverse ink: 16px tall in 10px type. */
export function TooltipShortcut({ keys, className }: TooltipShortcutProps) {
  const shortcut = useContext(ShortcutContext);
  const written = keys ?? shortcut;
  if (!written) return null;
  return <Kbd data-slot="tooltip-shortcut" className={className} keys={written} variant="inverse" style={{ height: t.tooltip.kbdHeight, paddingInline: t.space["2xs"], fontSize: t.tooltip.kbdFontSize, flexShrink: 0 }} />;
}
