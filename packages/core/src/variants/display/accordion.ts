import type { VariantSpec } from "../../variants";

/**
 * Accordion: a stack of items, each a heading that opens its own region (`type` single keeps one open, multiple lets several stay open).
 *
 * - `accordion`: the root, a full-width column.
 * - `accordion-item`: one heading over its region, parted from the next by a hairline.
 * - `accordion-header`: the heading wrapper (an `h3` on the web) that holds the trigger; it adds nothing but the row.
 * - `accordion-trigger`: the control that opens its item. It takes the room (`flex-1`), puts the words at the start and the chevron at the end,
 *   in body-small medium (body on the phone, a touch target tall: 16 of padding), the page ink, and rings on focus. A disabled item is dimmed.
 * - `accordion-icon`: the chevron after the words, muted, a medium icon; the trigger's `aria-expanded` turns it half a turn (`transition-indicator`). The phone swaps the glyph instead (a glyph takes a size and an ink from its classes, not a turn).
 * - `accordion-content`: the opened region: body-small muted words under the trigger, with 16 below them. Drawn only while its item is open.
 */
export const accordionSpec = {
  slots: {
    accordion: "flex flex-col box-border min-w-0 w-full",
    "accordion-item": "flex flex-col box-border min-w-0 border-b border-solid border-border",
    "accordion-header": "flex flex-row box-border min-w-0 m-0 p-0",
    "accordion-trigger":
      "group flex flex-row flex-1 items-center justify-between box-border min-w-0 gap-4 appearance-none border-0 border-solid border-transparent bg-transparent m-0 px-0 py-3.5 rounded-control font-sans text-body-sm font-medium text-start text-foreground cursor-pointer focus-visible:shadow-focus disabled:opacity-disabled mobile:py-4 mobile:text-body",
    "accordion-icon": "block shrink-0 size-icon-md text-muted-foreground transition-indicator group-aria-expanded:rotate-180",
    "accordion-content": "flex flex-col box-border min-w-0 pb-4 font-sans text-body-sm text-muted-foreground mobile:text-body",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;
