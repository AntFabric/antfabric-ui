import type { VariantSpec } from "../../variants";

/**
 * Resizable (new, web and desktop; a phone has no pointer to drag a line with, so it uses a sheet or a stack): panels side by side or stacked,
 * parted by handles that are dragged or moved with the arrow keys. The library (`react-resizable-panels` 3.0.6) writes each panel's size and the
 * handle's `separator` role, `aria-valuenow` and `data-panel-group-direction`; the classes here are the look. It reads only existing roles
 * (the border inks, the focus ring, the raised surface), no component token.
 *
 * - `resizable-panel-group`: the group, a box that fills what it is given (give it a height) with its panels in a row (`direction` horizontal)
 *   or a column (vertical).
 * - `resizable-panel`: one panel, a column that may shrink.
 * - `resizable-handle`: the line between two panels: a hairline (1px) in the border ink, which a hover turns to the strong border and a drag to
 *   the emphasis border, and a keyboard focus rings (`z-10`, so the neighbours do not paint over the ring). A vertical group draws it across.
 * - `resizable-grip`: the small grip on the line (`withHandle`), turned a quarter in a vertical group so it lies along the line.
 * - `resizable-grip-icon`: the dots on the grip, a small icon.
 */
export const resizableSpec = {
  slots: {
    "resizable-panel-group": "flex box-border min-w-0 min-h-0 w-full h-full",
    "resizable-panel": "flex flex-col box-border min-w-0 min-h-0",
    "resizable-handle":
      "relative z-0 flex shrink-0 items-center justify-center box-border w-px self-stretch bg-border outline-none transition-colors duration-fast ease-standard " +
      "hover:bg-border-strong data-[resize-handle-state=drag]:bg-border-emphasis focus-visible:z-10 focus-visible:shadow-focus " +
      "data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:self-auto",
    "resizable-grip":
      "z-10 flex shrink-0 items-center justify-center box-border h-4 w-3 rounded-control border border-solid border-border bg-raised text-muted-foreground " +
      "data-[panel-group-direction=vertical]:rotate-90",
    "resizable-grip-icon": "block shrink-0 size-2.5",
  },
  variants: {
    direction: {
      horizontal: { "resizable-panel-group": "flex-row" },
      vertical: { "resizable-panel-group": "flex-col" },
    },
  },
  defaultVariants: { direction: "horizontal" },
} as const satisfies VariantSpec;
