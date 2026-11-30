import type { VariantSpec } from "../../variants";

/**
 * RadioGroup: one choice among a few (Radix RadioGroup on the web, the vendored rn-primitives RadioGroup on the phone). Each option is a
 * `RadioGroupItem`; its label and description are a Field around it (`<Field orientation="horizontal">`), except in the two appearances where the
 * item is the whole control: a pill, and a card whose parts are `RadioGroupCard*`. The group's own name is a FieldLabel above it.
 *
 * `appearance` sets the group's layout and what an item draws, as 1.2's did:
 * - `list` is a ring and a dot per row, the rows 2px apart.
 * - `pills` is a wrapping row of short answers, each a pill (the phone draws the list).
 * - `cards` is a card per option in as many columns of at least 220px as fit; each card is the radio, so its edge says it is chosen
 *   (the strong ink at 2px: a hairline border and an inset ring of the same colour) and it draws no ring.
 *
 * - `radio-group`: the options' container.
 * - `radio-group-item`: one option, a ring (a pill, a card in those appearances). Ticked it takes the brand edge; hover darkens an empty ring.
 * - `radio-group-indicator`: the dot Radix draws in a ring (kept drawn, so it grows in and shrinks away).
 * - `radio-group-card-preview`: a card's picture, decorative. `-card-head`: its label and tags on one wrapping row. `-card-label`, `-card-tags`
 *   and `-card-description`: its words.
 * The phone has no `data-state` and no hover: its chosen look is `radioGroupPhone`.
 */
export const radioGroupSpec = {
  slots: {
    "radio-group": "flex flex-col box-border min-w-0 relative self-stretch gap-0.5 font-sans",
    "radio-group-item":
      "flex flex-row box-border min-w-0 relative shrink-0 appearance-none m-0 p-0 items-center justify-center size-4 mobile:size-5 mt-px border-choice border-solid border-border-emphasis rounded-circle bg-transparent cursor-pointer transition-choice " +
      "hover:border-foreground-faint data-[state=checked]:border-primary data-[state=checked]:hover:border-primary-hover " +
      "focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed mobile:active:scale-90",
    "radio-group-indicator": "block shrink-0 size-2 mobile:size-2.5 rounded-circle bg-primary transition-thumb scale-0 opacity-0 data-[state=checked]:scale-100 data-[state=checked]:opacity-100",
    "radio-group-card-preview": "flex flex-col box-border min-w-0 relative overflow-hidden rounded-control",
    "radio-group-card-head": "flex flex-row box-border min-w-0 relative flex-wrap items-center gap-1.5",
    "radio-group-card-label": "block box-border m-0 min-w-0 wrap-anywhere text-body-sm mobile:text-body font-semibold text-foreground-strong",
    "radio-group-card-tags": "flex flex-row box-border min-w-0 relative flex-wrap items-center gap-1",
    "radio-group-card-description": "block box-border m-0 min-w-0 wrap-anywhere text-caption mobile:text-body-sm mobile:font-normal text-muted-foreground",
  },
  variants: {
    appearance: {
      list: {},
      pills: {
        "radio-group": "flex-row flex-wrap items-center gap-1.75 min-h-control-input",
        "radio-group-item":
          "size-auto mobile:size-auto mt-0 font-sans h-control-input px-3.5 rounded-pill border border-border bg-card text-muted-foreground text-size-caption font-semibold whitespace-nowrap transition-field " +
          "hover:not-data-[state=checked]:bg-accent data-[state=checked]:border-border-selected data-[state=checked]:bg-inverse data-[state=checked]:text-inverse-foreground " +
          "data-[state=checked]:hover:border-border-selected",
      },
      cards: {
        "radio-group": "grid grid-cols-choice-cards gap-2 mobile:flex mobile:flex-col",
        "radio-group-item":
          "size-auto mobile:size-auto mt-0 font-sans flex-col items-stretch justify-start text-start gap-2 p-3 rounded-card border border-border bg-card transition-frame " +
          "hover:border-border-emphasis data-[state=checked]:border-foreground-strong data-[state=checked]:inset-ring-1 data-[state=checked]:inset-ring-foreground-strong data-[state=checked]:hover:border-foreground-strong",
      },
    },
  },
  defaultVariants: { appearance: "list" },
} as const satisfies VariantSpec;

/** The ring as the phone draws it when it is chosen, and a card's edge when it is chosen (the phone has no `data-state`). */
export const radioGroupPhone = { ring: "border-primary", card: "border-foreground-strong inset-ring-1 inset-ring-foreground-strong", dot: "scale-100 opacity-100" } as const;
