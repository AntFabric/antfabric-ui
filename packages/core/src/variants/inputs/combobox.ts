import type { VariantSpec } from "../../variants";

/**
 * Combobox: pick a value from a list you can search. The web is Popover (2.0) around a `cmdk` command list; the phone is the hosted bottom sheet
 * of Select with a search field. A new component (no 1.2): it reads only roles that exist, and its trigger, rows and list are Select's, so the
 * two look like one family. A slot is named by the `data-slot` it draws. The root draws no element of its own, so it has no slot here.
 *
 * - `combobox-trigger`: the field that opens the list, Select's `field` look (`size` sets the height, the padding and the type), a `<button
 *   role="combobox">`. The first line is the reset a button needs.
 * - `combobox-trigger-icon`: an `<Icon>` child of the trigger (the chosen row's icon), 14px, in the subtle ink unless the app gives it a colour.
 * - `combobox-value`: the chosen words, or the placeholder in the faint ink while nothing is chosen (`data-placeholder` on the trigger).
 * - `combobox-caret`: the chevron the trigger draws last.
 * - `combobox-content`: the panel, as wide as the trigger (never under 220px), with the menu's surface, edge, corner and shadow; it holds the
 *   search field and the list, so it has no padding of its own.
 * - `combobox-search`: the row holding the glass and the input, closed off from the list by a hairline.
 * - `combobox-search-icon`: the glass, an `<Icon>` the input row draws.
 * - `combobox-input`: the search field itself, bare (the row is the box).
 * - `combobox-list`: the scrolling list of rows, up to 288px tall.
 * - `combobox-empty`: the line shown when no row matches.
 * - `combobox-group`, `combobox-label`, `combobox-separator`: rows under one heading, the heading, and the hairline between groups.
 * - `combobox-item`: one row. The wash marks the row under the keyboard or the pointer (`aria-selected` is cmdk's mark for it), never two at once.
 * - `combobox-item-icon`, `combobox-item-text`, `combobox-item-description`: an `<Icon>` child of a row, its words and its supporting text.
 * - `combobox-item-indicator`: what marks a chosen row: the brand dot after the words (one of many), a tick in a multiple list (many of many).
 */
export const comboboxSpec = {
  slots: {
    "combobox-trigger":
      "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 [font-style:inherit] leading-[inherit] no-underline cursor-pointer text-start " +
      "items-center w-full gap-2 py-0 font-sans font-semibold text-foreground bg-card border border-input shadow-hairline rounded-control transition-field " +
      "enabled:not-data-[state=open]:hover:bg-accent enabled:not-data-[state=open]:hover:text-foreground-strong " +
      "focus-visible:border-border-selected focus-visible:shadow-hairline focus-visible:inset-ring focus-visible:inset-ring-border-selected " +
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:border-destructive-text aria-invalid:focus-visible:inset-ring-destructive-text " +
      "disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed " +
      "mobile:gap-3 mobile:min-h-control-input mobile:ps-3 mobile:pe-3 mobile:rounded-input mobile:text-size-body mobile:active:bg-accent",
    "combobox-trigger-icon": "block shrink-0 size-icon-md text-foreground-subtle mobile:size-icon-default",
    "combobox-value": "block box-border m-0 min-w-0 wrap-anywhere truncate grow in-data-placeholder:text-foreground-faint in-data-placeholder:font-medium mobile:shrink",
    "combobox-caret": "block shrink-0 text-foreground-faint",
    "combobox-content": "flex flex-col box-border min-w-55 relative p-0 overflow-hidden rounded-card border border-border bg-raised shadow-menu text-foreground",
    "combobox-search": "flex flex-row box-border items-center gap-2 h-10 px-3 border-b border-border transition-field focus-within:border-border-selected",
    "combobox-search-icon": "block shrink-0 size-icon-md text-foreground-faint",
    "combobox-input":
      "block flex-1 min-w-0 h-full m-0 p-0 box-border appearance-none bg-transparent border-0 [outline:none] font-sans text-size-body-sm font-medium text-foreground " +
      "placeholder:text-foreground-faint disabled:cursor-not-allowed disabled:opacity-disabled",
    "combobox-list": "flex flex-col box-border min-w-0 p-1.25 overflow-y-auto overflow-x-hidden max-h-72",
    "combobox-empty": "block box-border m-0 py-6 px-2.25 text-center font-sans text-size-body-sm font-normal text-foreground-faint",
    "combobox-group": "flex flex-col",
    "combobox-label": "block box-border m-0 min-w-0 px-2.25 pt-2 pb-1 text-size-micro font-bold text-foreground-faint",
    "combobox-separator": "h-px my-1 bg-border",
    "combobox-item":
      "flex flex-row box-border min-w-0 relative items-center gap-2.25 py-2 px-2.25 rounded-row bg-transparent cursor-pointer " +
      "aria-selected:bg-accent aria-disabled:opacity-disabled aria-disabled:cursor-not-allowed",
    "combobox-item-icon": "block shrink-0 size-icon-default text-foreground-subtle",
    "combobox-item-text": "block box-border m-0 min-w-0 wrap-anywhere truncate grow text-size-body-sm font-semibold text-foreground-strong",
    "combobox-item-description": "text-foreground-faint font-medium ms-1.5",
    "combobox-item-indicator": "shrink-0 size-2 rounded-circle bg-primary me-0.75",
  },
  variants: {
    size: {
      sm: { "combobox-trigger": "h-control-sm ps-2.75 pe-2 text-size-caption", "combobox-caret": "size-icon-md" },
      md: { "combobox-trigger": "h-field-md ps-3 pe-2.5 text-size-body-sm", "combobox-caret": "size-icon-default" },
      lg: { "combobox-trigger": "h-control-input ps-3.5 pe-3 text-size-body rounded-input", "combobox-caret": "size-icon-default" },
    },
    multiple: {
      true: { "combobox-item-indicator": "size-icon-default rounded-none bg-transparent text-primary me-0" },
      false: {},
    },
  },
  defaultVariants: { size: "md", multiple: false },
} as const satisfies VariantSpec;

/**
 * The phone's sheet: the hosted bottom sheet of Select with a search row, so its parts are drawn apart from the web's list. Each is Select's, in
 * the 2.0 vocabulary (the sheet's shadow is the token's, a style: Uniwind 1.14 cannot parse an rgba() shadow).
 *
 * - `root`: the Combobox's own view, the trigger and, in place, the sheet under it.
 * - `content`: the sheet (`combobox-content`), the raised card with the sheet's top corners, clear of the home indicator.
 * - `grabber`, `title`: the sheet's handle and its centred title.
 * - `search`: the row at the top of the sheet (a `SearchField`'s frame is the box, so only the row's padding is here).
 * - `empty`: the line when no row matches.
 * - `label`: a group's heading.
 * - `item`: a row (`combobox-item`): 52pt, washed while pressed, faded when disabled; `itemBody` holds its words and supporting text.
 * - `itemText`, `itemDescription`, `itemIndicator`, `itemIcon`, `itemCheck`: the words, the second line, the brand dot (single), a row's icon and the
 *   tick (multiple).
 * - `done`: the footer of a multiple list that closes the sheet.
 */
export const comboboxSheet = {
  slots: {
    root: "w-full gap-2",
    content: "w-full mt-1 bg-raised rounded-t-sheet pb-home-indicator",
    grabber: "self-center w-9 h-1.25 mt-1.5 rounded-pill bg-border-muted",
    title: "px-gutter-pane py-3 font-sans text-title font-semibold text-foreground-strong text-center",
    search: "px-gutter-pane pb-2",
    empty: "py-2.5 px-gutter-pane font-sans text-size-body-sm font-normal text-foreground-faint",
    label: "px-gutter-pane pt-2 pb-1 font-sans text-size-micro font-bold text-foreground-faint",
    item: "flex-row items-center gap-3 min-h-row-default px-gutter-pane py-1.5 active:bg-accent disabled:opacity-disabled",
    itemBody: "grow shrink min-w-0",
    itemText: "font-sans text-body font-semibold text-foreground-strong",
    itemDescription: "font-sans text-body-sm font-medium text-foreground-faint",
    itemIndicator: "size-2.5 rounded-circle bg-primary",
    itemIcon: "size-icon-default text-foreground-subtle",
    itemCheck: "size-icon-default text-primary",
    done: "px-gutter-pane pt-2",
  },
} as const satisfies VariantSpec;
