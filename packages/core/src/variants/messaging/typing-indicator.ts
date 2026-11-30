import type { VariantSpec } from "../../variants";

/**
 * TypingIndicator (2.0, a pattern): the line between the timeline and the composer that says who is writing. Its parts are its own `data-slot`s.
 *
 * - `typing-indicator`: the row. Italic faint caption type (the phone's is one step larger and regular weight, a deliberate platform idiom), the
 *   pane's side padding (`px-4.5`; the phone's is the pane gutter), and a floor that holds the line's height so the timeline never jumps (26 on the
 *   web, 28 on the phone).
 * - `typing-indicator-dots`: the three dots, 3 apart. `typing-indicator-dot`: one dot, the soft brand ink, bouncing on `animate-typing`
 *   (`af-bounce`: 1.2s, up 3 and to full opacity at 30%); the kit hands each dot its delay (`--typing-delay`, 160ms apart) and its resting opacity (.35, .65, 1,
 *   which is what holds under reduced motion). The phone's bounce is `Animated`, not this class.
 * - `typing-indicator-who`: the names, one line, pulled 4 towards the verb. `typing-indicator-verb`: "is typing…", never wrapped.
 */
export const typingIndicatorSpec = {
  slots: {
    "typing-indicator":
      "flex flex-row items-center box-border min-w-0 relative w-full min-h-6.5 mobile:min-h-7 pt-1 pb-1.5 gap-2 px-4.5 mobile:px-3 italic font-sans text-caption mobile:text-body-sm mobile:font-normal text-foreground-faint",
    "typing-indicator-dots": "flex flex-row items-center box-border min-w-0 relative gap-0.75 shrink-0",
    "typing-indicator-dot": "size-dot-sm rounded-circle bg-primary-soft-foreground animate-typing",
    "typing-indicator-who": "block box-border m-0 min-w-0 wrap-anywhere truncate shrink -me-1",
    "typing-indicator-verb": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap shrink-0",
  },
} as const satisfies VariantSpec;
