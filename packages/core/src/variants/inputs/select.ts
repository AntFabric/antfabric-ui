import type { VariantSpec } from "../../variants";

/**
 * Select: the one spec the web and desktop kit reads (`defineVariants(selectSpec, { merge: cn })`); the phone keeps its 1.2 recipe until it is
 * converted. A slot is named by the `data-slot` it draws. The root (`Select`) draws no element of its own, so it has no slot here.
 *
 * - `select-trigger`: the field. The first line is the reset a `<button>` needs, the second the look 1.2's recipe gave it: a card-coloured box
 *   with the field edge (`border-input`, a role each theme sets), hover the wash and the strong ink while the list is closed, focus the selected
 *   edge with a 1px inset ring, invalid the danger edge. `size` sets the height (md is `h-field-md`, a role: AntFabric's control-lg, neutral's
 *   control-md), the padding and the type; `variant` comes after it and wins: chip is the ticket table's 26px recessed control, link has no box.
 * - `select-trigger-icon`: an `<Icon>` child of the trigger (the chosen row's icon), 14px, in the subtle ink unless the app gives it a colour.
 * - `select-caret`: the chevron the trigger draws last.
 * - `select-value`: the chosen row's words, or the placeholder in the faint ink while nothing is chosen (`data-placeholder` on the trigger).
 * - `select-content`: the list. It pops in from its top edge; it is the trigger's width (a link trigger's list is at least 200px), up to 320px
 *   tall, and scrolls.
 * - `select-item`: one row. The wash marks the row under the keyboard or the pointer (`data-highlighted`), never two at once; a disabled row fades.
 * - `select-item-icon`: an `<Icon>` child of a row, 16px, in the subtle ink unless the app gives it a colour.
 * - `select-item-text`: the row's words, on one line, truncated; also what the trigger shows when its value has no children of its own.
 * - `select-item-description`: supporting text, muted, on the same line after the words (a handle, a count, a status).
 * - `select-item-indicator`: the brand dot after the chosen row (a dot, not a tick: one of many).
 * - `select-group`, `select-label`, `select-separator`: a group of rows, its heading and the hairline between groups.
 */
export const selectSpec = {
  slots: {
    "select-trigger":
      "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 [font-style:inherit] leading-[inherit] no-underline cursor-pointer text-start " +
      "items-center w-full gap-2 py-0 font-sans font-semibold text-foreground bg-card border border-input shadow-hairline rounded-control transition-field " +
      "enabled:not-data-[state=open]:hover:bg-accent enabled:not-data-[state=open]:hover:text-foreground-strong " +
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:border-destructive-text disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed",
    "select-trigger-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "select-caret": "block shrink-0 text-foreground-faint",
    "select-value": "block box-border m-0 min-w-0 wrap-anywhere truncate grow in-data-placeholder:text-foreground-faint in-data-placeholder:font-medium",
    "select-content":
      "flex flex-col box-border min-w-0 relative w-full overflow-y-auto animate-pop p-1.25 rounded-card border border-border bg-raised shadow-menu max-h-80",
    "select-group": "flex flex-col",
    "select-label": "block box-border m-0 min-w-0 px-2.25 pt-2 pb-1 text-size-micro font-bold text-foreground-faint",
    "select-item":
      "flex flex-row box-border min-w-0 relative items-center gap-2.25 py-2 px-2.25 rounded-row bg-transparent cursor-pointer " +
      "data-highlighted:bg-accent data-disabled:opacity-disabled data-disabled:cursor-not-allowed",
    "select-item-icon": "block shrink-0 size-icon-default text-foreground-subtle",
    "select-item-text": "block box-border m-0 min-w-0 wrap-anywhere truncate grow text-size-body-sm font-semibold text-foreground-strong",
    "select-item-description": "text-foreground-faint font-medium ms-1.5",
    "select-item-indicator": "shrink-0 size-2 rounded-circle bg-primary me-0.75",
    "select-separator": "h-px my-1 bg-border",
  },
  variants: {
    size: {
      sm: { "select-trigger": "h-control-sm ps-2.75 pe-2 text-size-caption", "select-caret": "size-icon-md" },
      md: { "select-trigger": "h-field-md ps-3 pe-2.5 text-size-body-sm", "select-caret": "size-icon-default" },
      lg: { "select-trigger": "h-control-input ps-3.5 pe-3 text-size-body rounded-input", "select-caret": "size-icon-default" },
    },
    variant: {
      field: { "select-trigger": "focus-visible:border-border-selected focus-visible:shadow-hairline focus-visible:inset-ring focus-visible:inset-ring-border-selected aria-invalid:focus-visible:inset-ring-destructive-text" },
      chip: {
        "select-trigger": "h-6.5 gap-1.75 ps-2.25 pe-1.5 rounded-control bg-recessed shadow-none text-size-caption focus-visible:border-border-selected",
        "select-caret": "size-icon-md",
      },
      link: {
        "select-trigger": "w-auto self-start h-7 gap-1.75 px-1.25 rounded-control bg-transparent border-2 border-transparent shadow-none text-size-body-sm focus-visible:border-border-selected",
        "select-caret": "size-icon-md",
        "select-content": "w-auto self-start min-w-50",
      },
    },
  },
  defaultVariants: { size: "md", variant: "field" },
} as const satisfies VariantSpec;
