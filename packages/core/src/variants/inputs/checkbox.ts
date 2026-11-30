import type { VariantSpec } from "../../variants";

/**
 * Checkbox: the box alone (Radix Checkbox on the web, the vendored rn-primitives Checkbox on the phone). Its label and description are a Field
 * around it (`<Field orientation="horizontal">`, `FieldContent`, `FieldLabel`, `FieldDescription`), as 1.2's `label` and `description` were.
 * One size on purpose: a bigger target grows the row, never the box.
 *
 * - `checkbox`: the box. A 2px edge in the strong neutral, a clear inside; ticked or mixed it fills with the brand (`data-state`), and hover
 *   darkens the edge of an empty box and deepens the brand of a filled one. Focus draws the ring. The phone scales it while pressed. The phone
 *   has no `data-state` and no hover: its filled look is `checkboxPhone`.
 * - `checkbox-indicator`: what Radix draws inside a filled box, a tick or a dash.
 * - `checkbox-icon`: the `<Icon>` inside it, in the ink on the brand, popping in.
 */
export const checkboxSpec = {
  slots: {
    checkbox:
      "flex flex-row box-border min-w-0 relative shrink-0 appearance-none m-0 p-0 items-center justify-center size-3.75 mobile:size-5 border-2 border-solid border-border-emphasis rounded-checkbox bg-transparent text-primary-foreground cursor-pointer transition-choice " +
      "hover:border-foreground-faint " +
      "data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:border-primary " +
      "data-[state=checked]:hover:bg-primary-hover data-[state=checked]:hover:border-primary-hover data-[state=indeterminate]:hover:bg-primary-hover data-[state=indeterminate]:hover:border-primary-hover " +
      "focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed mobile:active:scale-92",
    "checkbox-indicator": "flex flex-row box-border min-w-0 items-center justify-center",
    "checkbox-icon": "block shrink-0 size-2.25 mobile:size-3 animate-pop",
  },
} as const satisfies VariantSpec;

/** The box beside its words sits half a pixel (a whole point on the phone) lower than their first line, as 1.2's did; alone it does not. */
export const checkboxBesideWords = { slots: { "checkbox-beside-words": "mt-choice-nudge mobile:mt-px" } } as const satisfies VariantSpec;

/** The box as the phone draws it when it is ticked or mixed (the phone has no `data-state`), added to `checkboxSpec`'s `checkbox` slot. */
export const checkboxPhone = { filled: "bg-primary border-primary" } as const;
