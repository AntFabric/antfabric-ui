import type { VariantSpec } from "../../variants";

/**
 * Textarea: the bare multi-line field, one `<textarea>` drawn as a box (Input's sibling; 1.2's TextArea without its label, helper, error and counter,
 * which are a Field's parts now: `FieldLabel`, `FieldDescription`, `FieldError`, `FieldCounter`).
 *
 * - `textarea`: the box. The edge, the fill, the corner and the states are Input's (hover moves the fill, focus draws the 2px edge as the 1px border and a
 *   1px inset ring, `aria-invalid` paints the edge red and wins over focus, a read-only field sits on the recessed fill, a disabled one on the muted fill).
 *   There is no fixed height: `rows` decides it, and the text sits 10px under the top edge and 14px in from the sides (1.2's input inset).
 * - `mono` sets the text in the monospace face at the regular weight, for code, JSON and templates.
 * - `resize` is the grip in the corner (`vertical`), or none. The phone's field grows with its text instead.
 */
export const textareaSpec = {
  slots: {
    textarea:
      "block w-full min-w-0 box-border appearance-none m-0 px-3.5 py-2.5 font-sans text-body font-medium text-foreground bg-card border border-solid border-input rounded-input transition-frame " +
      "hover:bg-accent focus-visible:bg-card focus-visible:border-border-selected focus-visible:inset-ring-1 focus-visible:inset-ring-border-selected " +
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:inset-ring-destructive-text " +
      "data-[invalid=true]:border-destructive-text data-[invalid=true]:focus-visible:inset-ring-destructive-text data-[readonly=true]:bg-recessed " +
      "read-only:bg-recessed disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed " +
      "mobile:px-3",
  },
  variants: {
    mono: {
      true: { textarea: "font-mono font-regular" },
      false: {},
    },
    resize: {
      vertical: { textarea: "resize-y" },
      none: { textarea: "resize-none" },
    },
  },
  defaultVariants: { mono: false, resize: "vertical" },
} as const satisfies VariantSpec;
