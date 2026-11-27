import type { VariantSpec } from "../../variants";

/**
 * Tooltip: the name of a control, in a small ink bubble. The phone has no hover, so no kit draws it there. 1.2's bubble, part by part; "box" is
 * 1.2's layout box, written out because 1.2 wrote every one of them.
 *
 * - `tooltip-content`: the bubble, on the inverse ink (`bg-inverse`, `text-inverse-foreground`), up to `max-w-tooltip-max` (260) wide, 5px by 9px
 *   of room, 11px semibold type at 1.35 (`leading-snug`), the tooltip's own shadow. A shortcut sits inside it after the label, 6px away. It
 *   fades in. It sits at `z-tooltip`, the top of the stack.
 *
 * The trigger draws no classes of its own: it is the app's control. The shortcut's key cap is a `Kbd` (its tooltip height and type are the
 * kit's, from the tooltip's component tokens). Unlike 1.2's picture the bubble is hoverable (WCAG 1.4.13), so it takes pointer events; 1.2's
 * catalogue picture set `pointer-events: none` on it.
 */
export const tooltipSpec = {
  slots: {
    "tooltip-content":
      "flex flex-row items-center box-border min-w-0 relative gap-1.5 px-2.25 py-1.25 max-w-tooltip-max rounded-control bg-inverse text-inverse-foreground " +
      "font-sans text-size-micro font-semibold tracking-tight leading-snug shadow-tooltip animate-af-fade z-tooltip",
  },
} as const satisfies VariantSpec;
