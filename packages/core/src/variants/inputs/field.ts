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
 * - `field-content`: a horizontal field's column of the label and the description, beside the control (a checkbox, a switch, a radio).
 * - `field-footer`: the row under a control that holds the description or the error and, at the end, the counter.
 * - `field-counter`: the characters typed against the limit, with tabular figures.
 * `mobile:` is the phone's one step larger type and gaps.
 *
 * `orientation` is how a field lays out its parts: `vertical` is the column above; `horizontal` is a row for a control that carries its words
 * beside it (a checkbox, a switch, a radio): the control, then a `FieldContent` of the label and the description (or the other way for a switch,
 * whose track is at the end). Its row is at least a target tall and a choice's gap apart, and its label is one step larger on the phone.
 *
 * `choice` is the control in a horizontal row, which the Field reads from its children (`fieldChoice` on Checkbox, Switch and RadioGroupItem): a
 * row of a radio has no minimum height, and its label is body-small and normal weight, semibold in the strong ink when its radio is chosen (the web
 * reads Radix's `data-state` through `group-has`; the phone, which has no `data-state`, is told with `chosen`); a checkbox's row has its target
 * minimum on the web and the desktop only.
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
    "field-content": "flex flex-col box-border min-w-0 relative grow shrink gap-0.5",
    "field-footer": "flex flex-row items-start box-border min-w-0 relative gap-2",
    "field-counter": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-caption mobile:font-normal text-foreground-faint tabular-nums ms-auto",
  },
  variants: {
    orientation: {
      vertical: {},
      horizontal: {
        field: "flex-row items-start gap-choice-gap mobile:gap-choice-gap py-choice-padding min-h-target-min",
        "field-label": "mobile:text-body",
      },
    },
  },
  defaultVariants: { orientation: "vertical" },
} as const satisfies VariantSpec;

/**
 * What a horizontal row adds for the control it is for: the Field reads the control from its children (`fieldChoice` on Checkbox, Switch and
 * RadioGroupItem) and merges these into its row and its label. Not parts, so nothing draws them as slots.
 *
 * - `choice-checkbox`: a checkbox's row has its target minimum on the web and the desktop only (the phone's box is reached by hit slop).
 * - `choice-radio`: a radio's row has no minimum height. On the web it also makes its label semibold in the strong ink when its radio is
 *   chosen, read from Radix's `data-state`.
 * - `choice-radio-label`: a radio's label is body-small and normal weight.
 * - `choice-radio-chosen`: the phone, which has no `data-state`, adds this to a chosen radio's label.
 */
export const fieldChoiceSheet = {
  slots: {
    "choice-checkbox": "mobile:min-h-0",
    "choice-radio": "min-h-0 has-[[data-state=checked]]:**:data-[slot=field-label]:font-semibold has-[[data-state=checked]]:**:data-[slot=field-label]:text-foreground-strong",
    "choice-radio-label": "text-body-sm font-normal",
    "choice-radio-chosen": "font-semibold text-foreground-strong",
  },
} as const satisfies VariantSpec;
