import type { VariantSpec } from "../../variants";

/**
 * ThinkingIndicator (2.0, a pattern): an agent's turn in flight, where its answer will appear. Its parts are its own `data-slot`s; drawn from 1.2's
 * recipe, class for class. `thinkingIndicatorPhone` is the phone's own geometry over the same slots.
 *
 * - `thinking-indicator`: the column (head over steps), at most 480 wide, aligned to the start.
 * - `thinking-indicator-head`: the row (while there is no step to fold), `thinking-indicator-toggle`: the same row as a bare button once there is one (the
 *   row radius and the focus ring, named by its word and what it does). Both 8 apart.
 * - `thinking-indicator-mark`: the avatar's column less the head gap (32 wide, so the answer's avatar lands where the mark was; the phone's is 30).
 *   `thinking-indicator-lattice`: the three-by-three grid of `thinking-indicator-cell`s, 6 squares 2 apart, as 1.2 drew them (owner decision, 28 November 2026: row 240 moves the row padding only), rippling out from the centre on
 *   `animate-ripple` (each cell's ring hands it `--ripple-delay`); `state="done"` (and the kit, under reduced motion) holds them at 60%.
 * - `thinking-indicator-word`: the rotating word (small body, medium weight), clipped to a moving gradient on the web; `state="done"` steps it back to muted.
 *   `thinking-indicator-clock`: how long, tabular figures, faint.
 * - `thinking-indicator-chevron`: the caret that folds the steps (turns over with `transition-turn`). `thinking-indicator-trace`: the steps' column, inset to
 *   sit under the word (the mark's width and the head gap).
 */
export const thinkingIndicatorSpec = {
  slots: {
    "thinking-indicator": "flex flex-col box-border min-w-0 relative items-start self-start max-w-120 font-sans",
    "thinking-indicator-head": "inline-flex flex-row items-center box-border min-w-0 relative gap-2",
    "thinking-indicator-toggle":
      "inline-flex flex-row items-center box-border min-w-0 relative appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left rtl:text-right no-underline whitespace-nowrap cursor-pointer gap-2 rounded-row focus-visible:shadow-focus",
    "thinking-indicator-mark": "flex flex-row items-center justify-center box-border min-w-0 relative flex-none w-8 mobile:w-7.5",
    "thinking-indicator-lattice": "grid grid-cols-lattice gap-0.5",
    "thinking-indicator-cell": "size-1.5 rounded-nub bg-primary",
    "thinking-indicator-word": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap text-body-sm font-medium text-foreground",
    "thinking-indicator-clock": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums text-caption font-normal text-foreground-faint",
    "thinking-indicator-chevron": "block shrink-0 size-icon-default text-foreground-faint transform-none transition-turn in-data-[state=open]:transform-flipped",
    "thinking-indicator-trace": "flex flex-col box-border min-w-0 relative pt-2 pb-0.5 ps-10",
  },
  variants: {
    state: {
      thinking: { "thinking-indicator-cell": "opacity-15 animate-ripple" },
      done: { "thinking-indicator-word": "text-muted-foreground", "thinking-indicator-cell": "opacity-60" },
    },
  },
  defaultVariants: { state: "thinking" },
} as const satisfies VariantSpec;

/**
 * What the phone draws its own way, over the same slots (the phone's 1.2 parts wrote none of the web's reset): a row and a lattice as views, a 30pt
 * mark, the word one step up (its token), the steps inset to the mark's 30 and the 8 gap, a caret one size larger.
 */
export const thinkingIndicatorPhone = {
  slots: {
    "thinking-indicator": "self-start max-w-120",
    "thinking-indicator-head": "flex-row items-center self-start gap-2",
    "thinking-indicator-toggle": "flex-row items-center self-start gap-2 rounded-row",
    "thinking-indicator-mark": "items-center justify-center shrink-0 w-7.5",
    "thinking-indicator-lattice": "flex-row flex-wrap gap-0.5 w-5.5",
    "thinking-indicator-cell": "size-1.5 rounded-nub bg-primary",
    "thinking-indicator-word": "text-body-sm font-medium text-foreground",
    "thinking-indicator-clock": "tabular-nums text-caption font-normal text-foreground-faint",
    "thinking-indicator-chevron": "size-icon-md text-foreground-faint",
    "thinking-indicator-trace": "pt-2 pl-9.5",
  },
  variants: {
    state: {
      thinking: { "thinking-indicator-cell": "opacity-15" },
      done: { "thinking-indicator-word": "text-muted-foreground", "thinking-indicator-cell": "opacity-60" },
    },
  },
  defaultVariants: { state: "thinking" },
} as const satisfies VariantSpec;
