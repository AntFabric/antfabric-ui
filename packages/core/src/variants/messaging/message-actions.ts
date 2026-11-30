import type { VariantSpec } from "../../variants";

/**
 * MessageActions: the small toolbar that floats at the top end of a message on hover or keyboard focus (web and desktop; the phone has the long-press
 * sheet). Drawn from 1.2's recipe, class for class. The icon buttons beside the quick reactions are Buttons (`size="icon"`, ghost), the ⋯ menu is a
 * DropdownMenu: neither draws a slot of this spec.
 *
 * - `message-actions`: the bar, a raised hairline box 2px around its buttons, on the layer above the row, arriving as a fade. Its 10px corner has no
 *   radius role, so the kit writes it inline (flagged for the owner).
 * - `message-actions-quick`: a one-press reaction, a control-icon square that rises under the pointer and dips while pressed.
 * - `message-actions-emoji`: its glyph, one line at the lead size.
 * - `message-actions-rule`: the hairline between the quick reactions and the buttons.
 */
const reset =
  "appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";

export const messageActionsSpec = {
  slots: {
    "message-actions": "flex flex-row items-center box-border min-w-0 relative self-start gap-0.5 p-0.5 z-2 animate-af-fade border border-solid border-border rounded-tile bg-raised shadow-raise",
    "message-actions-quick": `${reset} flex flex-col box-border min-w-0 relative items-center justify-center shrink-0 transition-lift size-control-icon rounded-control hover:bg-accent hover:scale-lift active:bg-accent-active active:scale-dip focus-visible:shadow-focus`,
    "message-actions-emoji": "block box-border m-0 min-w-0 wrap-anywhere text-size-lead leading-none",
    "message-actions-rule": "shrink-0 h-4.5 mx-0.5 w-px bg-border",
  },
} as const satisfies VariantSpec;
