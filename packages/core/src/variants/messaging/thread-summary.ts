import type { VariantSpec } from "../../variants";

/**
 * ThreadSummary (2.0, a pattern): the line under a message that has replies. A button holding the repliers' avatars (`Avatar` xs), the unread
 * count, the reply count, the time of the last reply and, when followed, a bell and "Following". Its parts are its own `data-slot`s.
 *
 * - `thread-summary`: the button. On the web a row that is a transparent edge at rest, the card colour and the subtle edge under the pointer, the
 *   selected wash while pressed and the focus ring (`threadSummaryPhone` is the phone's: no edge or fill, wrapping, one hit target tall).
 * - `thread-summary-participants`: the avatars, 2 apart. `thread-summary-unread`: the dot and the count, 4 apart. `thread-summary-unread-dot` and
 *   `-unread-text`: the info ink. `thread-summary-replies`: the count of replies, in the link ink. `thread-summary-last-reply`: "Last reply 2h ago",
 *   one line that truncates first. `thread-summary-following`: the bell (`thread-summary-icon`, an `<Icon>` child) and the word (`-following-text`), fading in.
 */
export const threadSummarySpec = {
  slots: {
    "thread-summary":
      "flex flex-row items-center self-start box-border min-w-0 relative max-w-full appearance-none m-0 py-0.75 pe-2 ps-1.5 gap-1.5 min-h-control-xs rounded-row border border-solid border-transparent bg-transparent " +
      "[font-weight:inherit] [font-style:inherit] text-inherit [text-align:inherit] no-underline cursor-pointer font-sans text-caption transition-edge-wash " +
      "hover:bg-card hover:border-border active:bg-accent-active focus-visible:shadow-focus",
    "thread-summary-participants": "flex flex-row items-center box-border min-w-0 relative gap-0.5 shrink-0",
    "thread-summary-unread": "flex flex-row items-center box-border min-w-0 relative gap-1 shrink-0",
    "thread-summary-unread-dot": "shrink-0 size-dot-sm rounded-circle bg-info",
    "thread-summary-unread-text": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap shrink-0 font-semibold text-info",
    "thread-summary-replies": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap shrink-0 font-semibold text-link",
    "thread-summary-last-reply": "block box-border m-0 min-w-0 wrap-anywhere truncate shrink text-foreground-faint mobile:font-normal",
    "thread-summary-following": "flex flex-row items-center box-border min-w-0 relative gap-0.5 shrink-0 text-foreground-faint enter-fade",
    "thread-summary-following-text": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap mobile:font-normal",
    "thread-summary-icon": "block shrink-0 size-icon-sm",
  },
} as const satisfies VariantSpec;

/**
 * The phone's own: its button has no edge, fill, radius or side padding (it dims while pressed, `active:opacity-70`), wraps its parts, is one hit
 * target tall (`min-h-target-min`) and sets its type one step up (`text-body-sm`: a deliberate platform idiom). Its type reaches each `Text`
 * (`splitType`); the parts' own weights are theirs (`font-semibold` on the counts, `mobile:font-normal` on the rest).
 */
export const threadSummaryPhone = {
  slots: { "thread-summary": "flex-row flex-wrap items-center self-start max-w-full py-0.75 gap-1.5 gap-y-1 min-h-target-min font-sans text-body-sm active:opacity-70" },
} as const satisfies VariantSpec;
