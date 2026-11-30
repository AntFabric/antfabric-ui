import type { VariantSpec } from "../../variants";

/**
 * Select: the one spec both kits read (`defineVariants(selectSpec, { merge: cn })` on the web, `{ merge: nativeClasses }` on the phone). A slot is
 * named by the `data-slot` it draws. The root (`Select`) draws no element of its own on the web, so it has no slot here. The phone draws the
 * trigger, its value, icon and caret from these slots (its looks under `mobile:`, which never match on the web); its list is a bottom sheet,
 * not a dropdown, drawn from `selectSheet` below.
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
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:border-destructive-text disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed " +
      // The phone has one trigger, the text field's 48pt box (any height is a floor there, so Dynamic Type can grow it), washed while pressed.
      "mobile:gap-3 mobile:min-h-control-input mobile:ps-3 mobile:pe-3 mobile:rounded-input mobile:text-size-body mobile:active:bg-accent",
    "select-trigger-icon": "block shrink-0 size-icon-md text-foreground-subtle mobile:size-icon-default",
    "select-caret": "block shrink-0 text-foreground-faint",
    "select-value": "block box-border m-0 min-w-0 wrap-anywhere truncate grow in-data-placeholder:text-foreground-faint in-data-placeholder:font-medium mobile:shrink",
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

/**
 * The phone's list: a bottom sheet of 52pt rows (a dropdown anchored to a field is too small to tap and lands under the keyboard), so its parts
 * are drawn apart from the web's list. The same file as the spec, so an app's `@source` on core finds these classes too. Each is 1.2's phone
 * recipe in the 2.0 vocabulary:
 *
 * - `root`: the Select's own view, the label above the trigger and the sheet under it.
 * - `content`: the sheet (`select-content`): the raised card with the sheet's top corners (its shadow is the token's, as a style: Uniwind
 *   1.14 cannot parse an rgba() shadow), clear of the home indicator, 12pt under
 *   the trigger (the root's 8 and 4 of its own).
 * - `grabber`, `title`: the sheet's handle and its centred title (`select-grabber`, `select-title`).
 * - `search`, `empty`: the phone's filter row (`SelectSearch`) and its "nothing" line (`SelectEmpty`), until Combobox has a phone part.
 * - `item`: a row (`select-item`): 52pt, washed while pressed, faded when disabled; `itemBody` holds its words and supporting text, one line each.
 * - `itemText`, `itemDescription`, `itemIndicator`, `itemIcon`: the words, the second line, the brand dot and a row's icon.
 */
export const selectSheet = {
  root: "w-full gap-2",
  content: "w-full mt-1 bg-raised rounded-t-sheet pb-home-indicator",
  grabber: "self-center w-9 h-1.25 mt-1.5 rounded-pill bg-border-muted",
  title: "px-gutter-pane py-3 font-sans text-title font-semibold text-foreground-strong text-center",
  search: "px-gutter-pane pb-2",
  empty: "py-2.5 px-gutter-pane font-sans text-size-body-sm font-normal text-foreground-faint",
  item: "flex-row items-center gap-3 min-h-row-default px-gutter-pane py-1.5 active:bg-accent disabled:opacity-disabled",
  itemBody: "grow shrink min-w-0",
  itemText: "font-sans text-body font-semibold text-foreground-strong",
  itemDescription: "font-sans text-body-sm font-medium text-foreground-faint",
  itemIndicator: "size-2.5 rounded-circle bg-primary",
  itemIcon: "size-icon-default text-foreground-subtle",
} as const;
