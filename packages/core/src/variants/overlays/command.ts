import type { VariantSpec } from "../../variants";

/**
 * Command: a search field over a list of results the keyboard moves through (`cmdk` on the web, behind `primitives/command.ts`; web and desktop only,
 * as 1.2's CommandPalette was). 1.2's palette, part by part, taken apart so an app composes its own groups, rows and strips; `CommandDialog` is the
 * palette: the Command in a window that drops from the top, so the field never moves as results change.
 *
 * - `command-dialog-overlay`: the scrim (blurred), parted from the top of the window (56px; 1.2's `space.5xl`). Drawn in place it is a box in the flow
 *   (a catalogue's picture); portalled, the kit adds `fixed inset-0 z-modal overflow-y-auto pointer-events-auto`.
 * - `command-dialog-content`: the panel, 540 wide (`w-135`, never wider than the window), over the card's edge, corner and modal shadow.
 * - `command`: the Command itself: a column. Used alone it is whatever the app puts it in (a Popover, a page).
 * - `command-input-field`: the field's row (the glyph, the input and what trails: the Esc keycap, a spinner), parted from the list by a hairline that
 *   darkens while the keyboard is in the input (WCAG 2.4.7). `command-input-icon` is the glyph; `command-input`: the input, which has no edge of its own.
 * - `command-list`: the scrolling column of results, 340px at most. `command-empty`: what it says when nothing matched.
 * - `command-group`: a group of rows (a hairline above every group after the first). `command-group-heading`: its heading (caption, bold, faint).
 * - `command-item`: a result row: a leading slot (30px: an `<Icon>` or an `<Avatar>`), the words, a status line inline after them, and what trails. The
 *   highlighted row (`data-selected`: the first result, the arrows, the pointer) is washed; a disabled row fades.
 *   `command-item-slot`, `command-item-icon`, `command-item-text`, `command-item-label`, `command-item-status`: its parts.
 * - `command-shortcut`: what trails a row: a `<Kbd variant="bare">` or a word (Channel, Open).
 * - `command-separator`: a hairline between two groups. `command-loading`: the line under the results while a search is running.
 * - `command-footer`: the strip along the foot (key hints, what Enter asks), on the recessed fill with a hairline above.
 */
const row =
  "flex flex-row items-center box-border min-w-0 relative gap-3 py-2.5 px-2.75 rounded-input bg-transparent text-foreground cursor-pointer transition-wash " +
  "hover:bg-accent data-[selected=true]:bg-accent data-[disabled=true]:opacity-disabled";

export const commandSpec = {
  slots: {
    "command-dialog-overlay": "flex flex-col box-border min-w-0 relative self-start items-center px-6 pt-14 pb-10 bg-scrim font-sans backdrop-blur-scrim animate-af-fade",
    "command-dialog-content": "flex flex-col box-border min-w-0 relative max-w-full w-135 overflow-hidden z-modal bg-card border border-border rounded-card shadow-modal animate-af-pop origin-center [outline:none]",
    command: "flex flex-col box-border min-w-0 relative w-full font-sans",
    "command-input-field": "flex flex-row items-center box-border min-w-0 relative gap-3 px-4.5 py-3.75 border-b border-b-border transition-frame focus-within:border-b-border-selected",
    "command-input-icon": "block shrink-0 size-icon-default text-muted-foreground",
    "command-input": "flex-1 min-w-0 box-border appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-style:inherit] leading-[inherit] text-body text-foreground-strong",
    "command-list": "flex flex-col box-border min-w-0 relative p-2 overflow-y-auto max-h-85",
    "command-empty": "flex flex-col box-border min-w-0 relative items-center gap-3 p-3 pt-5 text-center text-body-sm text-foreground-faint",
    "command-group": "flex flex-col box-border min-w-0 relative not-first:mt-2 not-first:border-t not-first:border-t-border",
    "command-group-heading": "block box-border m-0 min-w-0 pt-2 px-2.5 pb-1 text-size-micro font-bold text-foreground-faint",
    "command-item": row,
    "command-item-slot": "flex flex-col box-border shrink-0 items-center justify-center size-7.5 text-muted-foreground",
    "command-item-icon": "block shrink-0 size-icon-default",
    "command-item-text": "flex flex-row items-center box-border min-w-0 relative flex-1 gap-2",
    "command-item-label": "block box-border m-0 min-w-0 wrap-anywhere truncate shrink-0 max-w-full text-body-sm font-medium text-foreground",
    "command-item-status": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 text-size-caption text-foreground-faint",
    "command-shortcut": "block box-border m-0 min-w-0 whitespace-nowrap text-size-micro text-foreground-faint",
    "command-separator": "shrink-0 h-px my-2 bg-border",
    "command-loading": "flex flex-row items-center box-border min-w-0 relative gap-2 py-2.5 px-2.75 text-body-sm text-foreground-faint",
    "command-loading-icon": "block shrink-0 size-icon-md",
    "command-footer": "flex flex-row items-center box-border min-w-0 relative gap-4 px-4.5 py-2 bg-recessed border-t border-t-border",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;
