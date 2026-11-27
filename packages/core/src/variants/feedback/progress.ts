import type { VariantSpec } from "../../variants";

/**
 * Progress (replaces ProgressBar): a thin fill for work with a known size, an indeterminate segment when the size is not known, and, with a
 * `title`, an upload row.
 *
 * - `progress`: the root, a column of the row's header and the bar (a 6px gap, at least 120 wide, stretched across its parent).
 * - `progress-header`: the upload row's line: the file's name, how much has moved, and the control (Cancel while it moves, Retry once it
 *   failed). As tall as the small icon button, so a row with and without a control is the same height.
 * - `progress-title`, `progress-detail`: the name (body-small medium, one line, taking the room) and the progress in words (caption, tabular
 *   figures, faint; `danger` makes it danger ink and medium). The phone's `Text` inherits nothing, so each says its face (`mobile:font-sans`) and
 *   its weight.
 * - `progress-track`: the groove (muted, pill). 5 thick, 6 on the phone, which clips the fill to its radius.
 * - `progress-indicator`: the fill, in the `tone`'s ink. Known, it is as wide as the track and slides by transform (`transition-fill`; the kit
 *   writes the translation, a percentage no class can say); unknown, a third of the track sweeping across it (`animate-indeterminate`; the kit writes its 32% width, since `w-8/25` compiles to a `calc()`). The phone
 *   drives its width with Animated, so its kit drops the web's `transition-*` and `animate-*`.
 */
export const progressSpec = {
  slots: {
    progress: "flex flex-col box-border relative self-stretch min-w-30 gap-1.5 font-sans",
    "progress-header": "flex flex-row items-center box-border min-w-0 relative gap-2 min-h-control-icon-sm",
    "progress-title": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 mobile:min-w-0 text-size-body-sm font-medium text-foreground-strong mobile:font-sans",
    "progress-detail":
      "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums text-size-caption text-foreground-faint mobile:font-sans mobile:font-normal",
    "progress-track": "flex flex-row box-border min-w-0 relative overflow-hidden rounded-pill bg-muted h-1.25 mobile:h-1.5",
    "progress-indicator": "h-full rounded-pill",
  },
  variants: {
    tone: {
      brand: { "progress-indicator": "bg-primary" },
      neutral: { "progress-indicator": "bg-foreground-faint" },
      success: { "progress-indicator": "bg-success" },
      danger: { "progress-indicator": "bg-destructive-text", "progress-detail": "text-destructive-text font-medium mobile:font-medium" },
    },
    indeterminate: {
      true: { "progress-indicator": "animate-indeterminate" },
      false: { "progress-indicator": "w-full transition-fill" },
    },
  },
  defaultVariants: { tone: "brand", indeterminate: false },
} as const satisfies VariantSpec;
