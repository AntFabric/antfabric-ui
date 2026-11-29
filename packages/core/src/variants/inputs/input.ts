import type { VariantSpec } from "../../variants";

/**
 * Input: the bare text field, one `<input>` drawn as a box (1.2's TextField without its label, helper and furniture). Inside an `InputGroup` the
 * box is the group's and the input is `InputGroupInput`; this one is the field when there is nothing around it.
 *
 * - `input`: the box. The edge, the fill, the type and the height are a field's in 1.2 (`size.control.input`, `radius.input`, `color.border.input`):
 *   hover moves the fill, focus draws a 2px edge (the 1px border and a 1px inset ring, so nothing shifts), `aria-invalid` paints the edge red
 *   (and wins over focus), a read-only field sits on the recessed fill, a disabled one on the muted fill.
 * - `md` is the 34px field of Button md and Select md, with the Select trigger's padding, radius and type. `sm` is the 32px toolbar field. `mobile:` is the phone's 48pt minimum height.
 */
export const inputSpec = {
  slots: {
    input:
      "block w-full min-w-0 box-border appearance-none m-0 font-sans text-size-body font-medium text-foreground bg-card border border-solid border-input rounded-input h-control-input px-3.5 transition-frame " +
      "hover:bg-accent focus-visible:bg-card focus-visible:border-border-selected focus-visible:inset-ring-1 focus-visible:inset-ring-border-selected " +
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:inset-ring-destructive-text " +
      "data-[invalid=true]:border-destructive-text data-[invalid=true]:focus-visible:inset-ring-destructive-text data-[readonly=true]:bg-recessed " +
      "read-only:bg-recessed disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed " +
      "mobile:min-h-control-input",
  },
  variants: {
    size: {
      lg: {},
      md: { input: "h-control-md ps-3 pe-2.5 rounded-control text-size-body-sm" },
      sm: { input: "h-control-sm px-3 rounded-control text-size-caption" },
    },
  },
  defaultVariants: { size: "lg" },
} as const satisfies VariantSpec;
