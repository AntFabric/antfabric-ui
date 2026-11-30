import type { VariantSpec } from "../../variants";

/**
 * SwipeRow (2.0, a pattern, the phone only): a list row that swipes left to reveal its actions. The gesture, its thresholds, the accessibility actions
 * and the Animated travel are the kit's; this is how it looks. Its parts are its own `data-slot`s.
 *
 * - `swipe-row`: the clip the row slides in (`overflow-hidden`), its rule the bottom edge. A tinted row (an unread notification that is not `dense`)
 *   is the unread colour behind everything.
 * - `swipe-row-row`: the row itself, the width of the root, which the swipe moves. `swipe-row-tint`: a notification's body (a 88pt floor, the pane gutter
 *   either side); `swipe-row-tile` and `swipe-row-tile-icon`: the glyph's tile (the brand tint and ink while unread); `swipe-row-text`,
 *   `swipe-row-title-line`, `swipe-row-title` (semibold while unread), `swipe-row-time` and `swipe-row-body` (two lines).
 * - `swipe-row-history` and `swipe-row-history-title`: the `dense` row, one 44pt line.
 * - `swipe-row-actions`: the tray on the trailing edge (the kit swaps its side in right-to-left); `swipe-row-action` and `swipe-row-action-label` a button
 *   and its words, `swipe-row-danger-action` and `swipe-row-danger-label` the destructive one. A button is 88 wide and one touch target tall; its corner is
 *   12 and its words' line is 1.2 times their size, which the kit writes inline.
 */
export const swipeRowSpec = {
  slots: {
    "swipe-row": "flex-row mobile:relative w-full overflow-hidden border-b border-b-border bg-app",
    "swipe-row-row": "w-full shrink-0 bg-app",
    "swipe-row-tint": "flex-row items-start min-h-22 gap-3 px-gutter-pane py-3",
    "swipe-row-tile": "size-8 items-center justify-center rounded-control bg-muted",
    "swipe-row-tile-icon": "size-icon-md text-muted-foreground",
    "swipe-row-text": "flex-1 mobile:min-w-0 gap-0.5",
    "swipe-row-title-line": "flex-row items-baseline gap-2",
    "swipe-row-title": "flex-1 mobile:min-w-0 text-body font-medium text-foreground-strong",
    "swipe-row-time": "shrink-0 text-caption font-normal text-foreground-faint",
    "swipe-row-body": "text-body-sm font-normal text-muted-foreground",
    "swipe-row-history": "h-11 justify-center px-gutter-pane",
    "swipe-row-history-title": "text-body font-normal text-foreground",
    "swipe-row-actions": "absolute inset-y-0 right-0 flex-row items-center pl-2 pr-gutter-pane gap-2",
    "swipe-row-action": "w-22 h-target-min items-center justify-center bg-muted active:opacity-85",
    "swipe-row-action-label": "text-center text-size-body font-medium text-foreground",
    "swipe-row-danger-action": "w-22 h-target-min items-center justify-center bg-destructive-text active:opacity-85",
    "swipe-row-danger-label": "text-center text-size-body font-medium text-destructive-foreground",
  },
  variants: {
    unread: {
      true: {},
      false: {},
    },
    dense: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    // Tinted: unread and not dense.
    {
      when: { unread: true, dense: false },
      class: { "swipe-row": "bg-unread", "swipe-row-tint": "bg-unread", "swipe-row-tile": "bg-primary-tint", "swipe-row-tile-icon": "text-primary", "swipe-row-title": "font-semibold" },
    },
  ],
  defaultVariants: { unread: false, dense: false },
} as const satisfies VariantSpec;
