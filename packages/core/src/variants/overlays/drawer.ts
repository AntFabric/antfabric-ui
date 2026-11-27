import type { VariantSpec } from "../../variants";

/**
 * Drawer: the bottom sheet, 1.2's BottomSheet part by part. A panel that rises from the foot of the screen over a scrim, with a grab handle,
 * a title row with a close button and whatever the screen needs to ask. "box" is 1.2's layout box (a flex column that may shrink,
 * `position: relative`), written out because 1.2 wrote every one of them.
 *
 * - `drawer-overlay`: the scrim. It fills what it is given (the viewport, the host's layer) and the panel sits at its foot; `dragging` lightens it.
 *   Portalled, the kit adds `fixed inset-0 z-modal pointer-events-auto`.
 * - `drawer-content`: the panel, with its top corners; `tall` takes the room above it. `drawer-handle`: the grabber, a button (its touch area is
 *   a transparent box the kit centres on it). `drawer-header`, `drawer-title` (`largeTitle` is the 28 title of a screen of its own),
 *   `drawer-description`: the title row and what is said under it.
 * - `drawer-body`: the scrolling area; `drawer-footer`: the action pinned at the foot; `drawer-home`: the home inset; `drawer-keyboard`,
 *   `drawer-keyboard-label`: the stand-in for the on-screen keyboard the catalogue draws.
 */
export const drawerSpec = {
  slots: {
    "drawer-overlay": "flex flex-col box-border min-w-0 relative grow self-stretch justify-end overflow-hidden bg-scrim font-sans",
    "drawer-content":
      "flex flex-col box-border min-w-0 relative max-w-full [outline:none] px-gutter-pane pt-3 pb-5 bg-card rounded-t-sheet transition-transform duration-slow ease-out",
    "drawer-handle": "self-center shrink-0 p-0 border-0 cursor-pointer relative mb-4 w-9 h-1.25 rounded-pill bg-border-muted focus-visible:shadow-focus",
    "drawer-header": "flex flex-row items-center box-border min-w-0 relative justify-between gap-2 mb-4",
    "drawer-title": "block box-border m-0 min-w-0 wrap-anywhere shrink font-sans text-lead font-semibold text-foreground-strong",
    "drawer-description": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-body-sm font-normal text-muted-foreground mb-4",
    "drawer-body": "flex flex-col box-border min-w-0 relative shrink gap-0.5 overflow-y-auto min-h-30",
    "drawer-footer": "flex flex-col box-border min-w-0 relative gap-2 pt-3",
    "drawer-home": "shrink-0 h-home-indicator",
    "drawer-keyboard": "flex flex-col box-border min-w-0 relative shrink-0 h-72.75 items-center justify-center bg-muted border-t border-t-border",
    "drawer-keyboard-label": "block box-border m-0 min-w-0 text-size-caption font-normal text-foreground-faint",
  },
  variants: {
    dragging: {
      true: { "drawer-overlay": "bg-scrim-soft", "drawer-content": "translate-y-18 transition-none", "drawer-handle": "bg-foreground-faint" },
      false: { "drawer-content": "animate-af-slide-up data-[state=closed]:animate-slide-away" },
    },
    tall: {
      true: { "drawer-content": "grow basis-0", "drawer-body": "grow basis-0" },
      false: {},
    },
    largeTitle: {
      true: { "drawer-title": "truncate text-size-large-title" },
      false: {},
    },
  },
  defaultVariants: { dragging: false, tall: false, largeTitle: false },
} as const satisfies VariantSpec;

/**
 * The phone's drawer: 1.2's BottomSheet through the hosted sheet (`lib/modal.tsx`), each part a class. What stays a style there: the
 * panel's drag (`translateY`), the 291 keyboard stand-in, and the picture's frame.
 *
 * - `root`: the scrim (`rootDragging` lightens it); `backdrop`: the tap-away area; `sheet`: the panel with its top corners (`sheetTall` fills the
 *   room above it); `handle`: the grabber; `home`: the home inset; `header`, `title` (`titleLarge`), `body` (the description) and `content`
 *   (the scrolling column); `actions`: the pinned footer.
 */
export const drawerSheet = {
  slots: {
    root: "bg-scrim",
    rootDragging: "bg-scrim-soft",
    backdrop: "flex-1",
    sheet: "bg-card px-gutter-pane pt-3 pb-5 rounded-t-sheet",
    sheetTall: "flex-1",
    handle: "self-center w-9 h-1.25 mb-4 rounded-pill bg-border-muted",
    handleDragging: "bg-foreground-faint",
    home: "h-home-indicator",
    header: "flex-row items-center justify-between gap-2 mb-4",
    title: "shrink font-sans text-lead leading-6 font-semibold text-foreground-strong",
    titleLarge: "text-size-large-title leading-control-icon",
    body: "font-sans text-body-sm font-normal text-muted-foreground mb-4",
    content: "gap-0.5 min-h-30",
    actions: "gap-2 pt-3",
    error: "flex-row items-start gap-1.5 mb-3 p-2 rounded-control bg-destructive-soft",
    errorIcon: "size-icon-md",
    errorIconInk: "text-destructive-text",
    errorText: "flex-1 text-body-sm font-medium text-destructive-text",
    keyboard: "items-center justify-center bg-muted border-t border-t-border",
    keyboardLabel: "text-size-caption font-normal text-foreground-faint",
  },
} as const satisfies VariantSpec;
