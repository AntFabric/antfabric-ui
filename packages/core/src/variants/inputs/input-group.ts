import type { VariantSpec } from "../../variants";

/**
 * InputGroup: a field box that holds an input and the furniture around it, as 1.2's TextField drew it: a leading icon, a prefix, the input,
 * and a trailing control. The group is the box (the edge, the fill, the ring); the input inside it is borderless.
 *
 * - `input-group`: the box. It reads the state of what is inside it: `focus-within` draws the 2px edge (a forced focus lights it too), a
 *   read-only input (`data-readonly`, which `InputGroupInput` sets) the recessed fill, a disabled one the muted fill, and `aria-invalid="true"` on it paints the edge red,
 *   which wins over focus. Hover moves the fill only.
 * - `input-group-input`: the borderless input that grows to fill the box.
 * - `input-group-icon`: an `<Icon>` child, field furniture in the faint ink (never tinted on focus).
 * - `input-group-text`: text before the value that is not part of it (the # of a channel name), pulled onto the input's edge.
 * - `input-group-addon`: the end of the box: a control that sits on its inner edge (a Copy, a Show).
 * - `input-group-button`: a Button drawn in an addon.
 * - `sm` is the 32px toolbar field; `mobile:` is the phone's gap, inset and 48pt minimum.
 */
export const inputGroupSpec = {
  slots: {
    "input-group":
      "flex flex-row items-center box-border min-w-0 relative gap-2 h-control-input px-3.5 rounded-input bg-card border border-solid border-input transition-frame " +
      "hover:bg-accent focus-within:bg-card focus-within:border-border-selected focus-within:inset-ring-1 focus-within:inset-ring-border-selected " +
      "has-[input[aria-invalid=true]]:border-destructive-text has-[input[aria-invalid=true]]:focus-within:inset-ring-destructive-text " +
      "has-[input[data-readonly=true]]:bg-recessed has-[input[disabled]]:bg-muted has-[input[disabled]]:cursor-not-allowed disabled:bg-muted disabled:cursor-not-allowed " +
      "data-[invalid=true]:border-destructive-text data-[invalid=true]:focus-within:inset-ring-destructive-text data-[readonly=true]:bg-recessed data-[readonly=true]:focus-within:bg-recessed " +
      "data-[disabled=true]:bg-muted data-[disabled=true]:cursor-not-allowed " +
      "mobile:gap-3 mobile:px-3 mobile:min-h-control-input",
    "input-group-input":
      "self-stretch grow mobile:shrink mobile:p-0 appearance-none bg-transparent border-0 border-transparent border-solid box-border m-0 p-0 min-w-0 resize-none " +
      "font-sans text-size-body font-medium text-foreground [font-style:inherit] leading-[inherit] disabled:text-foreground-faint disabled:cursor-not-allowed",
    "input-group-icon": "block shrink-0 size-icon-md mobile:size-icon-default text-foreground-faint",
    "input-group-text": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-size-body font-medium text-foreground-faint me-field-prefix",
    "input-group-addon": "flex flex-row items-center box-border min-w-0 relative shrink-0 me-field-trailing",
    "input-group-button": "shrink-0",
  },
  variants: {
    size: {
      lg: {},
      sm: { "input-group": "h-control-sm px-3 rounded-control", "input-group-input": "text-size-caption", "input-group-text": "text-size-caption" },
    },
  },
  defaultVariants: { size: "lg" },
} as const satisfies VariantSpec;
