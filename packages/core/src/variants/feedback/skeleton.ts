import type { VariantSpec } from "../../variants";

/**
 * Skeleton: a grey shape where data is about to appear, and the list-row preset.
 *
 * - `skeleton`: the root, a group named by its `label`. It is invisible (laid out, `opacity-clear transition-instant`) for its first 300 ms (`visible` false) and
 *   then fades in; the fade's own edge is `transition-reveal` (160ms, which an invisible one does not run). One shape sits at the start of
 *   its line (`self-start`); a `row` preset spans it (`self-stretch`).
 * - `skeleton-shape`: a single shape (`shape`): a fill with a band of sheen crossing it (`animate-sheen`, the semantic layer's utility: a
 *   120px band of `skeleton-sheen` over the `skeleton` fill, every 1.4s on the web, which reduced motion parks off the shape). Its size is
 *   the `width` and `height` the app passes. The phone draws the band as Animated slices, so its kit drops `animate-sheen` (every `animate-*`).
 * - `skeleton-row`, `skeleton-lead`, `skeleton-title`, `skeleton-subtitle`, `skeleton-bar`: the row preset. The row is a 10pt-by-4pt
 *   inset (the phone's is 12 all round, written under `mobile:`) and the gap one step up on the phone; the lead is a face or a tile
 *   (`lead`, sized by `lines` in the kit: 20 beside one line, 36 beside two); the title and subtitle boxes hold the line height of the
 *   real text, so nothing moves when the words land (the phone's type is one step up: body over body-small); the bar is the sheened pill.
 *
 * What is not here, and why: a bar's width (the `rows` the app passes, written as a style), a tile's radius (6 beside one line, 10 beside
 * two: 1.2's literals, which stay in the kit's allowance) and the lines' wrapper (a plain column that names no part).
 */
export const skeletonSpec = {
  slots: {
    skeleton: "flex flex-col box-border min-w-0 relative max-w-full self-start enter-fade",
    "skeleton-shape": "flex flex-col box-border min-w-0 relative max-w-full bg-skeleton animate-sheen",
    "skeleton-row": "flex flex-row items-center box-border min-w-0 relative px-2.5 py-1 gap-2 min-h-row-default mobile:px-3 mobile:py-3 mobile:gap-3",
    "skeleton-lead": "flex flex-col box-border min-w-0 relative shrink-0 bg-skeleton animate-sheen",
    "skeleton-title": "flex flex-col box-border min-w-0 relative justify-center h-4.5 mobile:h-5.5",
    "skeleton-subtitle": "flex flex-col box-border min-w-0 relative justify-center shrink-0 h-4 mobile:h-5",
    "skeleton-bar": "flex flex-col box-border min-w-0 relative max-w-full bg-skeleton animate-sheen rounded-pill",
  },
  variants: {
    shape: {
      line: { "skeleton-shape": "rounded-pill" },
      block: { "skeleton-shape": "rounded-control" },
      circle: { "skeleton-shape": "rounded-circle" },
      tag: { "skeleton-shape": "rounded-tag" },
      panel: { "skeleton-shape": "rounded-card" },
      row: { skeleton: "self-stretch" },
    },
    lead: {
      face: { "skeleton-lead": "rounded-circle" },
      tile: {},
      none: {},
    },
    visible: {
      true: { skeleton: "transition-reveal" },
      false: { skeleton: "opacity-clear transition-instant" },
    },
  },
  defaultVariants: { shape: "line", lead: "face", visible: true },
} as const satisfies VariantSpec;
