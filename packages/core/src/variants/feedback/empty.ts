import type { VariantSpec } from "../../variants";

/**
 * Empty (replaces EmptyState): what a surface shows when there is nothing in it, or nothing it can show you. The look is 1.2's.
 *
 * - `empty`: the root, a column that centres its parts in the room it is given (`flex-1 self-stretch`) with 48 above and below and 24 at the sides
 *   (`compact` for the ~248px rails: 28 and 18). It fades in when it appears (`enter-fade`; the phone's is `Enter`). The phone's inset is its own
 *   (`mobile:`: 16 by 56) and it spaces its parts by 12.
 * - `empty-header`: the media over the title over the description. It names nothing in 1.2 (the root held them); the phone's 12pt gap is its own.
 * - `empty-media`: the picture. `variant` default is the 160 by 116 canvas the art is drawn on (`art`, or the app's own children); `icon` is a 64 disc
 *   of the muted fill holding one glyph in the faint ink. Both are decoration, hidden from assistive technology.
 * - `empty-media-icon`: the glyph in the disc, a large icon.
 * - `empty-title`: what is not here, a bold heading in strong ink one step up from body (body-small when `compact`), 14 below the media. The phone's is
 *   `lead` and gets its space from the header's gap.
 * - `empty-description`: what will be here and how it gets here, a muted caption at a 19px line (1.6 of its 12px, on the scale's nearest step), 5 below the title and at most 320 wide (214 when `compact`).
 *   The phone's is body-small, normal weight, the whole width, and `text-center` is the phone's (a `Text` inherits no alignment).
 * - `empty-content`: the one offered action (or a few, in a row), 16 below.
 *
 * The drawings, one slot per part of `art.ts`: how each is painted is here (the near-white fill and hairline edge of an object, the faint accent), and
 * where it sits (`left`, `top`, `width`, `height`, a radius and a rotation: the canvas's own numbers) is the kit's, as styles from `ART`. The phone's
 * shadows are the kit's, through `shadowStyle`.
 */
export const emptySpec = {
  slots: {
    empty: "flex flex-col items-center justify-center self-stretch flex-1 mobile:shrink-0 box-border min-w-0 relative px-6 py-12 text-center font-sans enter-fade mobile:gap-3 mobile:px-4 mobile:py-14",
    "empty-header": "flex flex-col items-center box-border min-w-0 mobile:gap-3",
    "empty-media": "flex flex-col box-border min-w-0 relative shrink-0",
    "empty-media-icon": "block shrink-0 size-icon-lg",
    "empty-title": "block box-border m-0 mt-3.5 min-w-0 wrap-anywhere text-body font-bold tracking-tight text-foreground-strong mobile:mt-0 mobile:font-sans mobile:text-center mobile:text-lead",
    "empty-description":
      "block box-border m-0 mt-1.25 min-w-0 max-w-80 wrap-anywhere text-pretty text-size-caption leading-4.75 text-muted-foreground mobile:mt-0 mobile:max-w-full mobile:font-sans mobile:text-center mobile:text-size-body-sm mobile:leading-5 mobile:font-normal",
    "empty-content": "flex flex-row flex-wrap items-center justify-center box-border min-w-0 mt-4 gap-2 mobile:mt-1",
    "empty-art-frame": "absolute box-border bg-card border border-solid border-border shadow-card",
    "empty-art-card": "absolute box-border bg-card border border-solid border-border shadow-card",
    "empty-art-inset": "absolute box-border bg-recessed",
    "empty-art-dot": "absolute box-border rounded-circle bg-border-muted",
    "empty-art-bar": "absolute box-border bg-border",
    "empty-art-bar-strong": "absolute box-border bg-border-muted",
    "empty-art-bar-on-accent": "absolute box-border bg-card",
    "empty-art-face": "absolute box-border rounded-circle bg-recessed border border-solid border-border",
    "empty-art-bubble": "absolute box-border bg-foreground-faint shadow-card",
    "empty-art-tick": "absolute box-border bg-foreground-faint",
    "empty-art-box": "absolute box-border bg-card border border-solid border-border-muted",
    "empty-art-accent-dot": "absolute box-border rounded-circle bg-foreground-faint",
    "empty-art-line-dot": "absolute box-border rounded-circle bg-border-muted",
    "empty-art-rule": "absolute box-border bg-border",
    "empty-art-edge": "absolute box-border bg-foreground-faint",
    "empty-art-fold": "absolute box-border bg-foreground-faint mobile:bg-transparent",
    "empty-art-tag": "absolute box-border bg-foreground-faint",
  },
  variants: {
    compact: {
      true: { empty: "px-4.5 py-7", "empty-title": "text-body-sm", "empty-description": "max-w-53.5" },
      false: {},
    },
    variant: {
      default: { "empty-media": "w-40 h-29" },
      icon: { "empty-media": "items-center justify-center size-16 rounded-circle bg-muted text-foreground-faint" },
    },
  },
  defaultVariants: { compact: false, variant: "default" },
} as const satisfies VariantSpec;
