import type { VariantSpec } from "../../variants";

/**
 * SessionState (2.0, a pattern): a card that says where a session stands (expired, waiting on the browser, locked, suspended, signed out) with the sign-in
 * actions under it, composed with the kit's Button. Its parts are its own `data-slot`s; drawn from 1.2's recipe, class for class.
 * `sessionStatePhone` is the phone's own geometry over the same slots.
 *
 * - `session-state`: the card, 380 wide (the phone's 361), a panel's corners (a sheet's on the phone), the raised fill with a hairline and the card shadow,
 *   24 either side (20 on the phone), centred, popping in (`animate-pop`).
 * - `session-state-tile`: the 56 circle (84 on the phone) holding the state's glyph (`session-state-tile-icon`, `size-icon-lg`; the phone's is 40): the soft brand
 *   by default, the warning's for `expired`, the muted one for `suspended` and, on the phone, the success one once `unlocked`.
 * - `session-state-title`: the card's heading (h3, tight tracking; the phone's is h2 with a two-percent tracking the kit writes). `session-state-body`: the prose,
 *   at most 320 wide (body-small; the phone's is body). `session-state-note`: why the last attempt failed, or that the backend is not answering.
 * - `session-state-wait`: the status while the browser has the person (`session-state-spinner` and `session-state-wait-text`). It takes focus when Sign in
 *   turns into it.
 * - `session-state-actions`: the buttons, full width, 4 apart.
 */
const text = "block box-border m-0 min-w-0 wrap-anywhere";

export const sessionStateSpec = {
  slots: {
    "session-state":
      "flex flex-col box-border min-w-0 relative max-w-full items-center pt-6 pb-5 text-center animate-pop w-95 mobile:w-90.25 gap-2 px-6 mobile:px-5 rounded-panel mobile:rounded-sheet bg-raised border border-solid border-border shadow-card font-sans",
    "session-state-tile": "flex flex-col box-border min-w-0 relative items-center justify-center shrink-0 mb-1.5 size-14 mobile:size-21 rounded-circle bg-primary-soft text-primary",
    "session-state-tile-icon": "block shrink-0 size-icon-lg mobile:size-10",
    "session-state-title": `${text} text-h3 mobile:text-h2 font-semibold tracking-tight text-foreground-strong`,
    "session-state-body": `${text} max-w-80 text-body-sm mobile:text-body mobile:font-normal text-muted-foreground`,
    "session-state-wait": "flex flex-row items-center box-border min-w-0 relative mt-1 [outline:none] gap-1.5 text-foreground-faint",
    "session-state-spinner": "inline-flex shrink-0 size-icon-md",
    "session-state-wait-text": `${text} text-size-caption mobile:text-caption mobile:font-normal`,
    "session-state-note": `${text} max-w-80 text-body-sm mobile:font-normal text-muted-foreground`,
    "session-state-actions": "flex flex-col box-border min-w-0 relative self-stretch mt-3 gap-1.5",
  },
  variants: {
    state: {
      expired: { "session-state-tile": "bg-warning-soft text-warning" },
      waiting: {},
      locked: {},
      suspended: { "session-state-tile": "bg-muted text-muted-foreground" },
      "signed-out": {},
    },
    unlocked: {
      true: { "session-state-tile": "bg-success-soft text-success" },
      false: {},
    },
  },
  defaultVariants: { state: "expired", unlocked: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: a view is a column that is already `flex` and `border-box`; every text carries its own type and its own centring (the phone's `Text`
 * inherits none).
 */
export const sessionStatePhone = {
  slots: {
    "session-state": "max-w-full items-center pt-6 pb-5 w-90.25 gap-2 px-5 rounded-sheet bg-raised border border-border",
    "session-state-tile": "items-center justify-center mb-1.5 size-21 rounded-circle bg-primary-soft",
    "session-state-tile-icon": "size-10 text-primary",
    "session-state-title": "text-center text-h2 font-semibold text-foreground-strong",
    "session-state-body": "text-center max-w-80 text-body font-normal text-muted-foreground",
    "session-state-wait": "flex-row items-center mt-1 gap-1.5",
    "session-state-spinner": "size-icon-md text-foreground-faint",
    "session-state-wait-text": "text-caption font-normal text-foreground-faint",
    "session-state-note": "text-center max-w-80 text-body-sm font-normal text-muted-foreground",
    "session-state-actions": "self-stretch mt-3 gap-1.5",
  },
  variants: {
    state: {
      expired: { "session-state-tile": "bg-warning-soft", "session-state-tile-icon": "text-warning" },
      waiting: {},
      locked: {},
      suspended: { "session-state-tile": "bg-muted", "session-state-tile-icon": "text-muted-foreground" },
      "signed-out": {},
    },
    unlocked: {
      true: { "session-state-tile": "bg-success-soft", "session-state-tile-icon": "text-success" },
      false: {},
    },
  },
  defaultVariants: { state: "expired", unlocked: false },
} as const satisfies VariantSpec;
