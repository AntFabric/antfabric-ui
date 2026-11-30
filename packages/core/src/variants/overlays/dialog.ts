import type { VariantSpec } from "../../variants";

/**
 * Dialog: a modal window over a blurred scrim, for a short form or a question that needs words. 1.2's `kind="form"` look, part by part; a
 * question about something already chosen is an AlertDialog (`alert-dialog.ts`). The words "box" below are 1.2's layout box (a flex column
 * that may shrink, `position: relative`), written out because 1.2 wrote every one of them.
 *
 * - `dialog-overlay`: the scrim, which also centres the panel and scrolls it when it is taller than the window (the panel is its child, as
 *   in Radix's scrollable overlay). Drawn in place it is a box in the flow (a catalogue's picture); portalled, the kit adds
 *   `fixed inset-0 z-modal overflow-y-auto pointer-events-auto` over it.
 * - `dialog-content`: the panel at a semantic dialog width (`size`: `w-dialog-sm` 440, `w-dialog-md` 540), clipped to its corners.
 * - `dialog-header`: the title strip, parted from the body by a hairline; the close button sits at its end.
 * - `dialog-title`, `dialog-description`: one line each, truncated (the description is 1.2's subtitle).
 * - `dialog-body`: what sits between the strip and the footer: fields, a paragraph. It scrolls past `max-h-70` (280), so the strip and the
 *   footer stay put.
 * - `dialog-footer`: the action bar, hairline above, its buttons at the end at least `min-w-28` (112) wide each.
 * - `dialog-error`, `dialog-error-icon`, `dialog-error-text`: why the last attempt failed, above the footer.
 */
export const dialogSpec = {
  slots: {
    "dialog-overlay": "flex flex-col box-border min-w-0 relative self-start items-center justify-center p-6 bg-scrim font-sans backdrop-blur-scrim animate-af-fade",
    "dialog-content":
      "flex flex-col box-border min-w-0 relative max-w-full p-0 [outline:none] animate-af-pop origin-center z-modal overflow-hidden " +
      "bg-card border border-border rounded-card shadow-modal",
    "dialog-header": "flex flex-row items-center box-border min-w-0 relative gap-3 px-4 py-4.5 border-b border-b-border",
    "dialog-title": "block box-border m-0 min-w-0 wrap-anywhere truncate font-heading text-lead font-bold tracking-tight text-foreground-strong",
    "dialog-description": "block box-border m-0 mt-px min-w-0 wrap-anywhere truncate text-size-caption text-foreground-subtle",
    "dialog-body": "flex flex-col box-border min-w-0 relative gap-3 overflow-y-auto max-h-70 p-4",
    "dialog-footer": "flex flex-row items-center box-border min-w-0 relative justify-end gap-2 mt-0 px-4 py-3.5 border-t border-t-border *:min-w-28",
    "dialog-error": "flex flex-row box-border min-w-0 relative items-start gap-1.5 mt-0 mx-4 mb-2 p-2 rounded-control bg-destructive-soft text-destructive-text",
    "dialog-error-icon": "block shrink-0 mt-0.5 size-icon-md",
    "dialog-error-text": "block box-border m-0 min-w-0 wrap-anywhere flex-1 text-body-sm font-medium",
  },
  variants: {
    size: {
      sm: { "dialog-content": "w-dialog-sm" },
      md: { "dialog-content": "w-dialog-md" },
    },
  },
  defaultVariants: { size: "md" },
} as const satisfies VariantSpec;

/**
 * The phone's sheet: a bottom sheet for the Dialog and the AlertDialog (the web's panel is a centred window, so the parts are drawn apart from
 * `dialogSpec`; the same file, so an app's `@source` on core finds these classes too). Each is 1.2's phone recipe in the 2.0 vocabulary. What
 * stays a plain style in `lib/modal.tsx`: the picture frame (375 wide, 160 above), the keyboard stand-in's 291pt height (a demo stage) the title's tracking and the
 * error glyph's 2pt top nudge; the sheet draws no shadow (Uniwind 1.14 cannot parse an rgba() shadow, so devices draw none either way).
 *
 * - `root`: the scrim (`dialog-overlay`). `sheet`: the sheet (`dialog-content`) with its top corners; `handle`: the grabber; `home`: the home inset.
 * - `header`, `title`, `body`: the title row, the title (24pt line) and the description under it; `content`: the fields' column; `actions`: the buttons.
 * - `error`, `errorIcon`, `errorIconInk`, `errorText`: why the last attempt failed (the glyph's size, and the classes its ink is read from). The title's tracking is a style (`t.font.letterSpacing.tight`: Uniwind writes the token in em, 1.2 drew points).
 * - `backdrop`: the tap-away area of a hosted sheet. `keyboard`, `keyboardLabel`: the stand-in for the on-screen keyboard.
 */
export const dialogSheet = {
  slots: {
    root: "bg-scrim",
    backdrop: "flex-1",
    sheet: "bg-card px-gutter-pane pt-3 pb-5 rounded-t-sheet",
    handle: "self-center w-9 h-1.25 mb-4 rounded-pill bg-border-muted",
    home: "h-home-indicator",
    header: "flex-row items-center justify-between gap-2 mb-4",
    title: "shrink font-heading text-lead leading-6 font-bold text-foreground-strong",
    body: "font-sans text-body-sm font-normal text-muted-foreground mb-7",
    content: "gap-3 mb-7",
    actions: "gap-2",
    error: "flex-row items-start gap-1.5 mb-3 p-2 rounded-control bg-destructive-soft",
    errorIcon: "size-icon-md",
    errorIconInk: "text-destructive-text",
    errorText: "flex-1 text-body-sm font-medium text-destructive-text",
    keyboard: "items-center justify-center bg-muted border-t border-t-border",
    keyboardLabel: "text-size-caption font-normal text-foreground-faint",
  },
} as const satisfies VariantSpec;
