import type { VariantSpec } from "../../variants";

/**
 * Sheet: a panel that slides in from an edge of the window over a scrim: a record's details, a short form, a navigation drawer. 1.2's
 * panel, part by part; "box" is 1.2's layout box (a flex column that may shrink, `position: relative`), written out because 1.2 wrote
 * every one of them. The panel is the scrim's child, as in Dialog.
 *
 * - `sheet-overlay`: the scrim, which puts the panel at its `side`. Drawn in place it is a box in the flow (the kit adds the catalogue's
 *   640 by 420 window, `w-160 h-105`); portalled, the kit adds `fixed inset-0 z-modal pointer-events-auto`.
 * - `sheet-content`: the panel. `side` picks its edge, its motion and whether its width or its height is the free one. Its width is the
 *   semantic `w-sheet` (480); any other through `className`.
 * - `sheet-header`: the title strip, parted from the body by a hairline; the close button sits at its end. `sheet-title` and
 *   `sheet-description` (1.2's subtitle) are one line each, truncated.
 * - `sheet-body`: what sits between the strip and the footer; it scrolls, so the strip and the footer stay put.
 * - `sheet-footer`: the actions, hairline above, at the end of the row.
 */
export const sheetSpec = {
  slots: {
    "sheet-overlay": "flex box-border min-w-0 relative items-stretch bg-scrim font-sans animate-af-fade",
    "sheet-content": "flex flex-col box-border min-w-0 relative max-w-full [outline:none] bg-card text-foreground shadow-modal",
    "sheet-header": "flex flex-row items-center box-border min-w-0 relative gap-3 shrink-0 px-4 py-3 border-b border-b-border",
    "sheet-title": "block box-border m-0 min-w-0 wrap-anywhere truncate font-heading text-lead font-bold tracking-tight text-foreground-strong",
    "sheet-description": "block box-border m-0 min-w-0 wrap-anywhere truncate text-size-caption text-foreground-subtle",
    "sheet-body": "flex flex-col box-border min-w-0 relative flex-1 min-h-0 overflow-y-auto gap-3 p-4",
    "sheet-footer": "flex flex-row items-center box-border min-w-0 relative justify-end shrink-0 gap-2 px-4 py-3.5 border-t border-t-border",
  },
  variants: {
    side: {
      right: { "sheet-overlay": "flex-row justify-end", "sheet-content": "w-sheet h-full animate-af-slide-left" },
      left: { "sheet-overlay": "flex-row justify-start", "sheet-content": "w-sheet h-full animate-af-slide-right" },
      top: { "sheet-overlay": "flex-col justify-start", "sheet-content": "w-full max-h-full animate-af-slide-down" },
      bottom: { "sheet-overlay": "flex-col justify-end", "sheet-content": "w-full max-h-full animate-af-slide-up" },
    },
  },
  defaultVariants: { side: "right" },
} as const satisfies VariantSpec;

/**
 * The phone's Sheet at `side="left"` or `side="right"`: a panel the screen's height that slides in from that edge over the scrim (a
 * navigation drawer from the left). The bottom sheet's parts (`drawerSheet`) draw inside it; what is its own is here. What stays a style
 * there: the panel's slide and drag (`translateX`) and the picture's frame.
 *
 * - `root`: the scrim, a row with the panel at its start (`rootRight` puts it at the end); `backdrop`: the tap-away area beside the panel.
 * - `sheet`: the panel, 320 wide and never more than five sixths of the screen, so the backdrop keeps room for a thumb; another width through
 *   `className`.
 * - `top`: the status bar's inset above the content; `home`: the home inset under it.
 */
export const sheetSide = {
  slots: {
    root: "flex-row bg-scrim",
    rootRight: "flex-row-reverse",
    backdrop: "flex-1",
    sheet: "w-80 max-w-5/6 bg-card px-gutter-pane pb-5",
    top: "h-status-bar",
    home: "h-home-indicator",
  },
} as const satisfies VariantSpec;
