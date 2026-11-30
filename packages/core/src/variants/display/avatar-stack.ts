import type { VariantSpec } from "../../variants";

/**
 * AvatarStack (2.0, a pattern): overlapping faces for the people in a channel, a thread or a meeting, with a +N chip for the ones that do not fit.
 * The faces are `Avatar`s; what the stack decides is the ring each wears, cut in the ground's colour, and the chip, which carries the same ring.
 *
 * - `avatar-stack`: the row. It is padded at its start by a third of a face, so the first face's overlap never leaves the box (`ps-stack-*`).
 *   When the stack takes `onClick` / `onPress` it is a button instead (`avatarStackPressable` adds the button's reset, the pointer and the focus ring).
 * - `avatar-stack-face`: the class each `Avatar` is handed (the kit draws it as that Avatar's `data-slot` on the web): a ring in the ground's colour
 *   (2px, 1.5 on `xs`) and an overlap of a third of the face. The face's size is the `Avatar`'s own.
 * - `avatar-stack-more`: the +N chip, as tall as a face, a pill in the muted fill with the same ring and a semibold count. The phone sets every size's
 *   count in caption type; the web's `md` does, and its two smaller sizes' 9 and 10 point type are `text-size-step-2.25` and `text-size-step-2.5`.
 *   `avatar-stack-count` is the digits, hidden from assistive tech (the chip is named in words).
 *
 * The overlap and the row's start padding are a third of the face (`ps-stack-*`, `ms-stack-*`: structural utilities, `theme.css`); the 1.5 ring is `border-choice`.
 */
export const avatarStackSpec = {
  slots: {
    "avatar-stack": "flex flex-row items-center self-start box-border",
    "avatar-stack-face": "border-solid",
    "avatar-stack-more":
      "flex flex-row items-center justify-center shrink-0 box-border relative z-1 px-1 rounded-pill bg-muted text-muted-foreground font-sans font-semibold border-solid mobile:text-size-caption",
    "avatar-stack-count": "block box-border m-0 min-w-0 wrap-anywhere leading-none tabular-nums whitespace-nowrap",
  },
  variants: {
    size: {
      xs: { "avatar-stack": "ps-stack-xs", "avatar-stack-face": "border-choice ms-stack-xs", "avatar-stack-more": "h-avatar-xs min-w-avatar-xs border-choice ms-stack-xs text-size-step-2.25" },
      sm: { "avatar-stack": "ps-stack-sm", "avatar-stack-face": "border-2 ms-stack-sm", "avatar-stack-more": "h-avatar-sm min-w-avatar-sm border-2 ms-stack-sm text-size-step-2.5" },
      md: { "avatar-stack": "ps-stack-md", "avatar-stack-face": "border-2 ms-stack-md", "avatar-stack-more": "h-avatar-md min-w-avatar-md border-2 ms-stack-md text-size-caption" },
    },
    ground: {
      default: { "avatar-stack-face": "border-card", "avatar-stack-more": "border-card" },
      sidebar: { "avatar-stack-face": "border-sidebar", "avatar-stack-more": "border-sidebar" },
      recessed: { "avatar-stack-face": "border-recessed", "avatar-stack-more": "border-recessed" },
      selected: { "avatar-stack-face": "border-accent-active", "avatar-stack-more": "border-accent-active" },
    },
  },
  defaultVariants: { size: "sm", ground: "default" },
} as const satisfies VariantSpec;

/**
 * A stack that opens something (its members) is a `<button>`: the reset a native button needs, a round focus ring around the faces, the pointer.
 * It is added over `avatar-stack`'s row, and a stack with no handler stays a plain group. On the phone it dims while pressed, as ThreadSummary does.
 */
export const avatarStackPressable = {
  slots: {
    "avatar-stack": "appearance-none border-0 border-transparent bg-transparent m-0 p-0 [font-style:inherit] text-inherit rounded-pill cursor-pointer focus-visible:shadow-focus no-underline mobile:active:opacity-70",
  },
} as const satisfies VariantSpec;
