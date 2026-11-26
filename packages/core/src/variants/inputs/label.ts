import type { VariantSpec } from "../../variants";

/**
 * Label: the name of a field, drawn above or beside it. The type is a field label's in 1.2 (TextField's): caption, semibold, body ink, one
 * step larger on the phone. A label beside a disabled control (`peer-disabled:`) or inside a disabled group (`data-[disabled=true]`) fades
 * to the faint ink and stops taking presses. The phone has neither `peer-` nor `group-`: its Label is told it is disabled (`data-af-force`,
 * `mobile:disabled:`), and draws its row explicitly (`mobile:flex-row`, a view being a column).
 */
export const labelSpec = {
  slots: {
    label:
      "flex mobile:flex-row items-center gap-2 select-none font-sans text-caption mobile:text-body-sm font-semibold text-foreground " +
      "peer-disabled:cursor-not-allowed peer-disabled:text-foreground-faint group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-foreground-faint mobile:disabled:text-foreground-faint",
  },
} as const satisfies VariantSpec;
