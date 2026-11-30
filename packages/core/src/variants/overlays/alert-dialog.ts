import type { VariantSpec } from "../../variants";
import { dialogSheet } from "./dialog";

/**
 * AlertDialog: a question about something already chosen (delete, log out, disconnect), which must be answered with one of its buttons. 1.2's
 * `kind="confirm"` card, part by part: 440 wide, a glyph tile, no header strip. "Box" is 1.2's layout box (a flex column that may shrink,
 * `position: relative`), written out because 1.2 wrote every one of them.
 *
 * - `alert-dialog-overlay`: the scrim, as Dialog's (it centres and scrolls the card; portalled, the kit fixes it over the window).
 * - `alert-dialog-content`: the card, `w-dialog-sm` (440) with the sheet's corners and 24 / 20 / 20 padding.
 * - `alert-dialog-header`: the media tile and the title, stacked; it adds no space of its own.
 * - `alert-dialog-media`: the glyph tile (42, the brand's soft wash, the brand's ink); `alert-dialog-media-icon` is its `<Icon>` child.
 * - `alert-dialog-title`: up to two lines, then truncated.
 * - `alert-dialog-body`, `alert-dialog-description`: what will be lost, in words; the body scrolls past `max-h-70` (280) so the title and
 *   the buttons never leave the window.
 * - `alert-dialog-footer`: Cancel and the action at the end, each at least `min-w-28` (112).
 * - `alert-dialog-error`, `alert-dialog-error-icon`, `alert-dialog-error-text`: why the last attempt failed, above the footer.
 */
export const alertDialogSpec = {
  slots: {
    "alert-dialog-overlay": "flex flex-col box-border min-w-0 relative self-start items-center justify-center p-6 bg-scrim font-sans backdrop-blur-scrim animate-af-fade",
    "alert-dialog-content":
      "flex flex-col box-border min-w-0 relative max-w-full pt-6 px-5 pb-5 [outline:none] animate-af-pop origin-center z-modal w-dialog-sm " +
      "bg-card border border-border rounded-sheet shadow-modal",
    "alert-dialog-header": "flex flex-col box-border min-w-0 relative",
    "alert-dialog-media": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center mb-4 size-10.5 rounded-control bg-primary-soft text-primary",
    "alert-dialog-media-icon": "block shrink-0 size-icon-lg",
    "alert-dialog-title": "box-border m-0 mb-1.5 min-w-0 wrap-anywhere line-clamp-2 font-heading text-lead font-bold tracking-tight text-foreground-strong",
    "alert-dialog-body": "flex flex-col box-border min-w-0 relative gap-3 overflow-y-auto max-h-70",
    "alert-dialog-description": "block box-border m-0 min-w-0 wrap-anywhere leading-relaxed text-size-body-sm text-muted-foreground",
    "alert-dialog-footer": "flex flex-row items-center box-border min-w-0 relative justify-end gap-2 mt-5 *:min-w-28",
    "alert-dialog-error": "flex flex-row box-border min-w-0 relative items-start gap-1.5 mt-3 p-2 rounded-control bg-destructive-soft text-destructive-text",
    "alert-dialog-error-icon": "block shrink-0 mt-0.5 size-icon-md",
    "alert-dialog-error-text": "block box-border m-0 min-w-0 wrap-anywhere flex-1 text-body-sm font-medium",
  },
} as const satisfies VariantSpec;

/** The phone's sheet for the AlertDialog: the Dialog's, part for part (`dialogSheet` says what each is), but its body has no form to part from the buttons. */
export const alertDialogSheet = { slots: { ...dialogSheet.slots, content: "gap-3" } } as const satisfies VariantSpec;
