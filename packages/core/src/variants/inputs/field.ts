import type { VariantSpec } from "../../variants";

/**
 * Field: the label, the description and the error around one control, and the wiring between them (1.2's FormField, and the text around a
 * TextField). Every part is its own element with its own slot; `Field` ties their ids to the control inside.
 *
 * - `field`: the column that holds the parts, one gap apart.
 * - `field-header`: the row of the label and its tag (`hideLabel` takes the whole row out of sight, not out of the screen reader's reach).
 * - `field-label`: a field label, in the body ink and caption type, semibold; faint beside a disabled control (`data-disabled`).
 * - `field-tag`: the pill beside the label: "Required", "Optional", "Beta".
 * - `field-description`: the helper line, in the faint ink.
 * - `field-error`, `field-error-icon`, `field-error-text`: what is wrong, in the danger ink, with its icon.
 * - `field-footer`: the row under a control that holds the description or the error and, at the end, the counter.
 * - `field-counter`: the characters typed against the limit, with tabular figures.
 * `mobile:` is the phone's one step larger type and gaps.
 */
export const fieldSpec = {
  slots: {
    field: "flex flex-col box-border min-w-0 relative self-stretch w-full gap-1.5 mobile:gap-2 font-sans",
    "field-header": "flex flex-row items-center box-border min-w-0 relative justify-between gap-2",
    "field-label": "block box-border m-0 min-w-0 wrap-anywhere text-caption mobile:text-body-sm font-semibold text-foreground data-[disabled=true]:text-foreground-faint disabled:text-foreground-faint",
    "field-tag":
      "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-size-caption font-semibold tracking-caps py-0.5 px-field-tag rounded-pill bg-primary-soft border border-solid border-primary-soft-hover text-primary-soft-foreground",
    "field-description": "block box-border m-0 min-w-0 wrap-anywhere text-caption mobile:text-body-sm mobile:font-normal text-foreground-faint",
    "field-error": "flex flex-row items-start box-border min-w-0 relative gap-1 text-destructive-text enter-fade",
    "field-error-icon": "block shrink-0 size-icon-sm mobile:size-icon-md mt-0.5",
    "field-error-text": "block box-border m-0 min-w-0 wrap-anywhere text-caption mobile:text-body-sm font-medium mobile:text-destructive-text",
    "field-footer": "flex flex-row items-start box-border min-w-0 relative gap-2",
    "field-counter": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-caption mobile:font-normal text-foreground-faint tabular-nums ms-auto",
  },
} as const satisfies VariantSpec;
