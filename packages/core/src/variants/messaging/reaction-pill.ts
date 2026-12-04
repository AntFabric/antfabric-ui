import type { VariantSpec } from "../../variants";

/**
 * ReactionPill: one emoji reaction under a message, or the add pill that opens the emoji picker. Drawn from 1.2's recipe, class for class.
 *
 * - `reaction-pill`: the box that holds the pill and, above it, the who-reacted card.
 * - `reaction-pill-pill`: the press. A 28 tall control-radius pill with a hairline edge, caption type; the emoji and the count in it. `mine` (you are
 *   one of the reactors) is the soft coral fill and edge, deeper under the pointer and while pressed; a pill that is not yours greys under the pointer
 *   and deeper while pressed. `variant="add"` is the smile-plus pill: a quiet ink that turns strong under the pointer. A pill that cannot be pressed
 *   (`disabled`: the message has no server id yet) dims.
 * - `reaction-pill-emoji` and `reaction-pill-count`: the glyph and the number, one line (the count's digits tabular). `reaction-pill-icon` is the add
 *   pill's smile-plus. `reaction-pill-image` is a custom emoji's picture (`image`), 16 square in the glyph's place.
 * - `reaction-pill-card` and `reaction-pill-card-emoji`: the who-reacted card, an ink bubble with the emoji big over the sentence. `showReactors` draws
 *   it open in flow, above the pill; otherwise it is the hover card, floating over the row above the pill, on the tooltip layer.
 *   `reaction-pill-card-image` is a custom emoji's picture there, the big glyph's 26.
 *
 * The card's line is `leading-readable` (1.45 of its size, a structural utility only this card reads). The phone has no card (its long
 * press opens a Reactions sheet) and draws its own pill (`reactionPillPhone`): a 32pt floor, a full pill, one step larger type.
 */
export const reactionPillSpec = {
  slots: {
    "reaction-pill": "flex flex-col box-border min-w-0 relative self-start items-start gap-1.5",
    "reaction-pill-card": "flex flex-col box-border min-w-0 relative w-60 items-center gap-1.5 pt-2.5 pb-2.5 pl-3.5 pr-3.5 text-center rounded-card bg-inverse text-inverse-foreground shadow-tooltip font-sans text-size-caption leading-readable font-semibold animate-af-fade",
    "reaction-pill-card-emoji": "block box-border m-0 min-w-0 wrap-anywhere",
    "reaction-pill-pill":
      "appearance-none m-0 p-0 [font-style:inherit] [text-align:inherit] no-underline cursor-pointer flex flex-row items-center box-border min-w-0 relative gap-1 h-control-xxs px-1.75 leading-none " +
      "rounded-control border border-solid border-border bg-card text-muted-foreground font-sans text-size-caption font-semibold transition-edge-wash-eased " +
      "hover:bg-accent hover:border-border-muted active:bg-accent-active focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed",
    "reaction-pill-emoji": "block box-border m-0 min-w-0 wrap-anywhere text-size-body-sm leading-none",
    "reaction-pill-count": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums leading-none",
    "reaction-pill-icon": "block shrink-0 size-icon-md",
    "reaction-pill-image": "block shrink-0 size-4 object-contain",
    "reaction-pill-card-image": "block shrink-0 size-6.5 object-contain",
  },
  variants: {
    variant: {
      reaction: {},
      add: { "reaction-pill-pill": "px-1.5 text-foreground-faint hover:text-foreground-strong" },
    },
    mine: {
      true: {
        "reaction-pill-pill": "bg-primary-soft border-primary-border text-primary-soft-foreground hover:bg-primary-soft-hover hover:border-primary-border active:bg-primary-soft-hover",
      },
      false: {},
    },
    showReactors: {
      true: {},
      false: { "reaction-pill-card": "absolute float-above-center z-tooltip" },
    },
  },
  defaultVariants: { variant: "reaction", mine: false, showReactors: false },
} as const satisfies VariantSpec;

/**
 * What the phone draws of a reaction (`defineVariants(reactionPillPhone, { merge: nativeClasses })`), over the same slots: the pill is a 32pt floor (so
 * Dynamic Type grows it) with a full radius and side padding, its words one step larger; pressed it dims. The type is on the `Text`s (`splitType`).
 */
export const reactionPillPhone = {
  slots: {
    "reaction-pill": "self-start items-start gap-1.5",
    "reaction-pill-pill":
      "flex-row items-center min-h-control-icon-sm gap-1 px-2 rounded-pill border border-border bg-card font-sans text-size-body-sm leading-3.5 font-semibold text-muted-foreground " +
      "active:bg-accent-active active:opacity-85 disabled:opacity-disabled",
    "reaction-pill-emoji": "",
    "reaction-pill-count": "",
    "reaction-pill-icon": "size-icon-md",
    "reaction-pill-image": "size-4",
  },
  variants: {
    variant: {
      reaction: {},
      add: { "reaction-pill-pill": "px-1.5 text-foreground-faint" },
    },
    mine: {
      true: { "reaction-pill-pill": "bg-primary-soft border-primary-border text-primary-soft-foreground active:bg-primary-soft-hover" },
      false: {},
    },
  },
  defaultVariants: { variant: "reaction", mine: false },
} as const satisfies VariantSpec;
