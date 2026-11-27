import type { VariantSpec } from "../../variants";

/**
 * Chip: a small labelled pill in three kinds, a pattern of two sibling buttons (the chip and its ✕, never nested) on its own spec. It is not Badge
 * (a count) or Toggle (a segment's control): a chip carries words, an optional count and a remove, and `object` is the one chip allowed the brand colour.
 *
 * - `chip`: the root, a row holding both targets, so it takes the hover and press of either (`:hover` and `:active` reach a row from what is inside it)
 *   and the keyboard focus of either (`has-focus-visible:`; a forced state is written on the row itself, `data-af-force`, which `focus-visible:` reads).
 *   `selected` is a chosen chip: it keeps its fill under the pointer and a press, so the wash is only under `selected: false`. The height is the
 *   platform's (`h-control-md`: 36 web, 34 desktop; on the phone 33, with a floor that outlives the fixed height: the kit drops `height` from the style so Dynamic Type can grow it) and the phone's type is one step larger
 *   (`mobile:text-size-body-sm`). `filter` is a plain card fill that goes ink when chosen; `suggestion` the search field's resting box (a hairline
 *   shadow, the control corner, never the brand colour); `object` the soft brand fill with a brand edge.
 * - `chip-main`: the label's button (`aria-pressed` on a filter) holding its icon, label and count, 8 apart, 13 either side (16 on the phone; 4 on
 *   the ✕'s side when it is `removable`).
 * - `chip-icon`: an `<Icon>` child. `chip-count`: the quiet number after the words (tabular figures, `opacity-hint`: faded in antfabric, full
 *   ink in neutral, never a brand badge).
 * - `chip-dot`: the colour marker (`color`, an identity colour), before the words; the words still say the meaning. New in 2.0 (MISSING_COMPONENTS:
 *   "a colour from the identity or label palette").
 * - `chip-remove`: the ✕, its own 24px target, faint at rest (`opacity-secondary`) and full on hover or focus; `chip-remove-icon` its glyph (one step
 *   larger on the phone).
 *
 * The phone has no hover and no `has-*:`: its press wash is `active:` (the kit writes `data-af-force="active"` on the row while either target is
 * pressed), its focus ring a style.
 */
export const chipSpec = {
  slots: {
    chip:
      "flex flex-row items-center self-start box-border min-w-0 relative max-w-60 h-control-md mobile:h-8.25 mobile:min-h-8.25 rounded-pill border border-solid border-border " +
      "bg-card text-foreground-faint font-sans text-size-caption font-medium mobile:text-size-body-sm transition-edge-press mobile:active:scale-96 focus-visible:shadow-focus has-focus-visible:shadow-focus",
    "chip-main":
      "flex flex-row box-border min-w-0 mobile:min-w-0 relative shrink appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 self-stretch items-center justify-center " +
      "gap-2 pl-3.25 pr-3.25 mobile:pl-4 mobile:pr-4 rounded-[inherit] text-inherit [font-family:inherit] text-[length:inherit] [font-weight:inherit] [font-style:inherit] " +
      "leading-[inherit] [text-align:inherit] no-underline whitespace-nowrap cursor-pointer",
    "chip-icon": "block shrink-0 size-icon-md",
    "chip-count": "block box-border m-0 min-w-0 wrap-anywhere font-semibold opacity-hint tabular-nums",
    "chip-dot": "block shrink-0 size-dot-sm rounded-circle",
    "chip-remove":
      "flex flex-col box-border min-w-0 relative shrink-0 appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 items-center justify-center size-6 mr-1.5 rounded-circle " +
      "text-inherit [font-family:inherit] text-[length:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline opacity-secondary cursor-pointer " +
      "enabled:hover:bg-muted hover:opacity-100 focus-visible:opacity-100 focus-visible:shadow-focus",
    "chip-remove-icon": "block shrink-0 size-icon-sm mobile:size-icon-md",
  },
  variants: {
    variant: {
      filter: {},
      suggestion: { chip: "rounded-control shadow-hairline text-muted-foreground" },
      object: { chip: "rounded-control bg-primary-soft border-primary-border text-primary-soft-foreground font-semibold" },
    },
    selected: {
      true: {},
      false: {},
    },
    removable: {
      true: { "chip-main": "pr-1 mobile:pr-1" },
      false: {},
    },
    disabled: {
      true: { chip: "opacity-disabled", "chip-main": "cursor-not-allowed", "chip-remove": "cursor-not-allowed" },
      false: {},
    },
    color: {
      ink: { "chip-dot": "bg-identity-ink" },
      indigo: { "chip-dot": "bg-identity-indigo" },
      green: { "chip-dot": "bg-identity-green" },
      ochre: { "chip-dot": "bg-identity-ochre" },
      red: { "chip-dot": "bg-identity-red" },
      agent: { "chip-dot": "bg-identity-agent" },
    },
  },
  compoundVariants: [
    // Chosen: it keeps its fill under the pointer and a press. The ✕ on an ink chip washes lighter, to stay visible on the dark fill.
    { when: { variant: "filter", selected: true }, class: { chip: "bg-inverse border-inverse text-inverse-foreground", "chip-remove": "enabled:hover:bg-inverse-hover" } },
    { when: { variant: "suggestion", selected: true }, class: { chip: "bg-accent text-foreground-strong" } },
    { when: { variant: "object", selected: true }, class: { chip: "bg-primary-soft-hover" } },
    // Not chosen, not disabled: a hover or a press washes it.
    { when: { variant: ["filter", "suggestion"], selected: false, disabled: false }, class: { chip: "hover:bg-accent hover:text-foreground-strong active:bg-accent" } },
    { when: { variant: "object", selected: false, disabled: false }, class: { chip: "hover:bg-primary-soft-hover active:bg-primary-soft-hover" } },
  ],
  defaultVariants: { variant: "filter", selected: false, removable: false, disabled: false },
} as const satisfies VariantSpec;
