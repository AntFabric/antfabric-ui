import type { VariantSpec } from "../../variants";

/**
 * QuestionPanel (2.0, a pattern): the one panel every question an agent asks is answered in, docked above the composer. Its parts are its own `data-slot`s,
 * composed with the kit's Button (the caret and Submit); drawn from 1.2's recipe, class for class. `questionPanelPhone` is the phone's own geometry over
 * the same slots.
 *
 * - `question-panel`: the card, at most 680 wide, 12 between its rows. Folded (`expanded` false) the same root is the bar: a row, the caret close to the end,
 *   the whole bar pressable. `question-panel-bar-label`: what the bar says; `question-panel-tool` also shows there (MISSING_COMPONENTS row 255), so a folded
 *   gated call still names its tool.
 * - `question-panel-header`: the title (`question-panel-title`) and the caret. `question-panel-body`: the tool chip, the details and the arguments, 6 apart.
 *   `question-panel-tool`: the tool's own name in the mono face. `question-panel-details`: what will happen, a scroll area (a tab stop with a ring while
 *   focused). `question-panel-args` (a two-column grid of `question-panel-arg-name` and `question-panel-arg-value`): the call's arguments, scrolling.
 * - `question-panel-rows`: the radiogroup. `question-panel-row`: one answer, 36 tall (7 over and under, the hairline inside: MISSING_COMPONENTS row 240), the
 *   chosen one (`aria-checked`) on the soft brand fill and edge. `question-panel-row-text`, `-row-label`, `-row-detail`: its words; `question-panel-key`: the
 *   number key beside it (web and desktop; the phone draws none).
 * - `question-panel-field`: the typed answer. `question-panel-confirm`: type-to-confirm, hung off the guarded row by `question-panel-elbow`, with its
 *   `-confirm-body`, `-confirm-caption`, `-confirm-field` (mono, 28 tall) and `-hint`.
 * - `question-panel-footer`: `question-panel-status` (the paused line, `offline` one step darker) beside Submit.
 */
const reset = "appearance-none border-solid m-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit no-underline";
const text = "block box-border m-0 min-w-0 wrap-anywhere";
const field =
  "appearance-none border border-solid border-border-entry m-0 min-w-0 box-border w-full [font-family:inherit] [font-style:inherit] leading-[inherit] resize-none py-0 bg-card rounded-input text-foreground-strong font-normal " +
  "placeholder:text-foreground-faint focus-visible:shadow-focus disabled:bg-muted";

export const questionPanelSpec = {
  slots: {
    "question-panel": "flex flex-col box-border min-w-0 relative w-full max-w-170 gap-3 p-4 rounded-card border border-solid border-border bg-card shadow-raise font-sans",
    "question-panel-bar-label": `${text} flex-1 text-body-sm font-semibold text-foreground-strong`,
    "question-panel-header": "flex flex-row items-center box-border min-w-0 relative gap-1",
    "question-panel-title": `${text} flex-1 text-body font-semibold text-foreground-strong`,
    "question-panel-body": "flex flex-col items-start box-border min-w-0 relative gap-1.5",
    "question-panel-tool": `${text} max-w-full truncate px-1.5 py-0.5 rounded-tag bg-muted font-mono text-caption text-foreground font-normal`,
    "question-panel-details": `${text} w-full overflow-y-auto whitespace-pre-wrap max-h-45 text-caption text-foreground font-normal focus-visible:inset-ring-2 focus-visible:inset-ring-ring`,
    "question-panel-args": "grid grid-cols-args gap-y-1.5 gap-x-3 w-full m-0 overflow-y-auto max-h-60 mobile:max-h-55 focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
    "question-panel-arg-name": `${text} min-w-21 mobile:min-w-22 text-caption text-muted-foreground font-normal`,
    "question-panel-arg-value": `${text} whitespace-pre-wrap text-caption text-foreground font-normal`,
    "question-panel-rows": "flex flex-col box-border min-w-0 relative gap-1.5",
    "question-panel-row":
      `flex flex-row items-center box-border min-w-0 relative ${reset} border border-transparent w-full text-left rtl:text-right gap-3 px-3 py-1.75 rounded-control bg-muted cursor-pointer disabled:cursor-not-allowed ` +
      "transition-edge-wash focus-visible:shadow-focus aria-checked:bg-primary-soft aria-checked:border-primary-border",
    "question-panel-row-text": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5",
    "question-panel-row-label": `${text} text-body-sm font-medium text-foreground-strong`,
    "question-panel-row-detail": `${text} text-caption text-muted-foreground font-normal`,
    "question-panel-key":
      "flex flex-row items-center justify-center box-border relative flex-none min-w-5 h-5 px-1 rounded-tag border border-solid border-border-emphasis text-size-caption font-medium text-muted-foreground " +
      "in-aria-checked:border-primary-border in-aria-checked:text-primary-soft-foreground",
    "question-panel-field": `${field} h-control-md px-3 text-size-body-sm mobile:h-control-input mobile:text-size-body`,
    "question-panel-confirm": "flex flex-row items-start box-border min-w-0 relative -mt-1.5 gap-2 pl-4.75",
    "question-panel-elbow": "flex-none w-3 h-5.5 border-solid border-t-0 border-r-0 border-l border-b border-l-primary-border border-b-primary-border rounded-bl-step-1.5",
    "question-panel-confirm-body": "flex flex-col box-border min-w-0 relative flex-1 gap-1 pt-1.5",
    "question-panel-confirm-caption": `${text} text-caption text-muted-foreground font-normal`,
    "question-panel-confirm-field": `${field} h-control-sm px-2.5 font-mono text-size-caption mobile:h-control-md mobile:text-size-body-sm`,
    "question-panel-hint": `${text} text-caption text-foreground-subtle font-normal`,
    "question-panel-footer": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "question-panel-status": `${text} flex-1 text-caption text-foreground-faint font-normal`,
  },
  variants: {
    expanded: {
      true: {},
      false: { "question-panel": "flex-row items-center gap-2 p-0 py-2.5 pr-2.5 pl-4 cursor-pointer" },
    },
    offline: {
      true: { "question-panel-status": "text-muted-foreground" },
      false: {},
    },
  },
  defaultVariants: { expanded: true, offline: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: a view is a column that is already `flex` and `border-box`, its rows say only what 1.2's phone parts said (no key beside a row, a 44pt row
 * floor, the scroll views for the details and the arguments, a field with its own height), and its texts carry their own type.
 */
export const questionPanelPhone = {
  slots: {
    "question-panel": "self-stretch w-full max-w-170 gap-3 p-4 rounded-card border border-border bg-card",
    "question-panel-bar": "flex-1 mobile:min-w-0",
    "question-panel-bar-label": "text-body-sm font-semibold text-foreground-strong",
    "question-panel-header": "flex-row items-center gap-1",
    "question-panel-title": "flex-1 mobile:min-w-0 text-body font-semibold text-foreground-strong",
    "question-panel-body": "items-start gap-1.5",
    "question-panel-tool": "max-w-full px-1.5 py-0.5 rounded-tag bg-muted font-mono text-caption text-foreground font-normal",
    "question-panel-details": "self-stretch grow-0 max-h-45 text-caption text-foreground font-normal",
    "question-panel-args": "self-stretch grow-0 max-h-55",
    "question-panel-args-content": "gap-1.5",
    "question-panel-arg": "flex-row gap-3",
    "question-panel-arg-name": "min-w-22 text-caption text-muted-foreground font-normal",
    "question-panel-arg-value": "flex-1 mobile:min-w-0 text-caption text-foreground font-normal",
    "question-panel-rows": "gap-1.5",
    "question-panel-row": "flex-row items-center gap-3 px-3 py-2 rounded-control border border-transparent bg-muted min-h-control-md",
    "question-panel-row-text": "flex-1 mobile:min-w-0 gap-0.5",
    "question-panel-row-label": "text-body-sm font-medium text-foreground-strong",
    "question-panel-row-detail": "text-caption text-muted-foreground font-normal",
    "question-panel-field": "self-stretch h-control-input px-3 rounded-input border border-border-entry bg-card text-size-body font-normal text-foreground-strong",
    "question-panel-confirm": "flex-row items-start -mt-1.5 gap-2 pl-4.75",
    "question-panel-elbow": "w-3 h-5.5 border-l border-b border-l-primary-border border-b-primary-border rounded-bl-step-1.5",
    "question-panel-confirm-body": "flex-1 mobile:min-w-0 gap-1 pt-1.5",
    "question-panel-confirm-caption": "text-caption text-muted-foreground font-normal",
    "question-panel-confirm-field": "self-stretch h-control-md px-2.5 rounded-input border border-border-entry bg-card font-mono text-size-body-sm text-foreground-strong font-normal",
    "question-panel-hint": "text-caption text-foreground-subtle font-normal",
    "question-panel-footer": "flex-row items-center gap-2",
    "question-panel-status": "flex-1 mobile:min-w-0 text-caption text-foreground-faint font-normal",
  },
  variants: {
    expanded: {
      true: {},
      false: { "question-panel": "flex-row items-center gap-2 p-0 py-2.5 pr-2.5 pl-4" },
    },
    offline: {
      true: { "question-panel-status": "text-muted-foreground" },
      false: {},
    },
    chosen: {
      true: { "question-panel-row": "bg-primary-soft border-primary-border" },
      false: {},
    },
  },
  defaultVariants: { expanded: true, offline: false, chosen: false },
} as const satisfies VariantSpec;
