import type { VariantSpec } from "../../variants";

/**
 * FindBar: find in a conversation or a document. The kit's SearchField, where the match on show stands ("3 of 12", or "No results"), and
 * the previous, next and close icon Buttons, in a bar on the popover's surface (it floats over what it searches).
 *
 * - `find-bar`: the bar, a row on the popover surface with its edge and the menu's shadow, as wide as its parent gives it.
 * - `find-bar-field`: the SearchField, which takes the room the rest leaves.
 * - `find-bar-count`: "3 of 12" in tabular figures, on one line; "No results" (`data-empty`) in the danger ink, as a find that matched
 *   nothing says.
 * - `find-bar-previous`, `find-bar-next`, `find-bar-close`: the icon Buttons, which keep their size.
 */
export const findBarSpec = {
  slots: {
    "find-bar": "flex flex-row items-center box-border min-w-0 w-full gap-1 p-1.5 rounded-card bg-popover text-popover-foreground border border-solid border-border shadow-menu font-sans",
    "find-bar-field": "flex-1",
    "find-bar-count": "block shrink-0 box-border m-0 px-1.5 text-size-caption leading-4 font-medium text-muted-foreground tabular-nums whitespace-nowrap data-[empty=true]:text-destructive-text",
    "find-bar-previous": "shrink-0",
    "find-bar-next": "shrink-0",
    "find-bar-close": "shrink-0",
  },
} as const satisfies VariantSpec;
