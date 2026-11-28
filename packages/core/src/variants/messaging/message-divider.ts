import type { VariantSpec } from "../../variants";

/**
 * MessageDivider: a rule across the timeline. Either a day ("Today", "Monday, 27 October") in a pill between two rules, or the coral "New messages"
 * line; while scrolling, the current day rides at the top as a sticky pill. Drawn from 1.2's recipe, class for class.
 *
 * - `message-divider`: the row (`kind`, `sticky`). A day row has 10px over and 6px under; the New row is 2 either side; the sticky band is 4 either
 *   side, centred, and takes no pointer events itself (the messages scroll under it; only its pill does).
 * - `message-divider-rule`: a hairline that takes the room; the New line's is the brand's, at half strength.
 * - `message-divider-pill`: the day's label in a pill (web and desktop; the phone draws the bare label).
 * - `message-divider-sticky-pill`: the floating day, a button (the jump-to-day menu).
 * - `message-divider-label` and `message-divider-new-label`: the words; `message-divider-icon` is the sticky pill's chevron.
 *
 * The phone draws none of the web's geometry: its row, rule, band and labels are `messageDividerPhone`, over the same slots.
 */
const reset =
  "appearance-none border-solid m-0 p-0 [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer";

export const messageDividerSpec = {
  slots: {
    "message-divider": "flex flex-row items-center box-border min-w-0 relative w-full gap-3 px-4.5 pt-2.5 pb-1.5 font-sans",
    "message-divider-rule": "min-w-0 flex-1 h-px bg-border opacity-100",
    "message-divider-pill": "px-3 py-0.75 rounded-pill border border-solid border-border bg-card",
    "message-divider-sticky-pill": `${reset} flex flex-row items-center box-border min-w-0 relative gap-1.25 h-6.5 px-3 pointer-events-auto rounded-pill border border-border bg-card shadow-raise text-muted-foreground transition-wash hover:bg-accent active:bg-accent-active focus-visible:shadow-focus`,
    "message-divider-label": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap text-caption font-bold text-muted-foreground",
    "message-divider-icon": "block shrink-0 size-icon-sm",
    "message-divider-new-label": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap text-size-micro leading-4 font-bold tracking-wide text-link",
  },
  variants: {
    kind: {
      date: {},
      new: { "message-divider": "gap-2.5 py-0.5", "message-divider-rule": "bg-primary opacity-50" },
    },
    sticky: {
      true: { "message-divider": "justify-center py-1 sticky top-0 pointer-events-none z-sticky" },
      false: {},
    },
  },
  defaultVariants: { kind: "date", sticky: false },
} as const satisfies VariantSpec;

/**
 * What the phone draws (`defineVariants(messageDividerPhone, { merge: nativeClasses })`), over the same slots: a row the pane gutter wide and 8 tall on
 * each side, a rule with no opacity of its own, the sticky day as a translucent band (the overlay colour; the card's shadow and the blur are styles),
 * and labels that never shrink, "New messages" one step larger than the web's.
 */
export const messageDividerPhone = {
  slots: {
    "message-divider": "flex-row items-center w-full gap-3 px-3 py-2",
    "message-divider-rule": "flex-1 h-px bg-border",
    "message-divider-sticky-pill": "flex-row items-center h-7 px-3 rounded-pill border border-border bg-overlay",
    "message-divider-label": "shrink-0 text-caption font-bold text-muted-foreground",
    "message-divider-new-label": "shrink-0 text-caption font-bold text-link",
  },
  variants: {
    kind: {
      date: {},
      new: { "message-divider": "gap-2.5", "message-divider-rule": "bg-primary" },
    },
    sticky: {
      true: { "message-divider": "justify-center" },
      false: {},
    },
  },
  defaultVariants: { kind: "date", sticky: false },
} as const satisfies VariantSpec;
