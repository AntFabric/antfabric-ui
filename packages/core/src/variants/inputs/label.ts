import type { VariantSpec } from "../../variants";

/**
 * Label: the name of a field, drawn above or beside it. The type is a field label's in 1.2 (TextField's): caption, semibold, body ink, one
 * step larger on the phone. A label beside a disabled control (`peer-disabled:`) or inside a disabled group (`data-[disabled=true]`) fades
 * to the faint ink and stops taking presses.
 */
export const labelSpec = {
  slots: {
    label:
      "flex items-center gap-2 select-none font-sans text-caption mobile:text-body-sm font-semibold text-foreground " +
      "peer-disabled:cursor-not-allowed peer-disabled:text-foreground-faint group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-foreground-faint",
  },
} as const satisfies VariantSpec;
