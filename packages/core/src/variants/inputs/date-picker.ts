import type { VariantSpec } from "../../variants";

/**
 * DatePicker: a field that shows a day and opens a Calendar. The web is Popover (2.0) around the Calendar; the phone is Select's hosted bottom sheet
 * with the Calendar in it. A new component (no 1.2): its trigger is Select's and Combobox's `field` look, so the three read as one family, and its
 * panel is Popover's card. The root draws no element of its own, so it has no slot here.
 *
 * - `date-picker-field`: the box that holds the trigger and, when the value can be cleared, the clear button over its end.
 * - `date-picker-trigger`: the field that opens the calendar (`size` sets the height, the padding and the type), a `<button>` that says it opens a dialog.
 * - `date-picker-trigger-icon`: the calendar glyph at the trigger's start, in the subtle ink.
 * - `date-picker-value`: the picked day as words ("27 Nov 2026"), or the placeholder in the faint ink while none is picked (`data-placeholder` on the trigger).
 * - `date-picker-clear`, `date-picker-clear-icon`: the ✕ over the trigger's end that clears the day (`clearable`), and its glyph. A sibling of the trigger, never inside it.
 * - `date-picker-content`: the panel: Popover's card, with a gap between the presets and the calendar.
 * - `date-picker-presets`: the row of preset buttons ("Tomorrow", "Next week") above the calendar, closed off from it by a hairline.
 */
export const datePickerSpec = {
  slots: {
    "date-picker-field": "flex flex-row box-border min-w-0 relative items-center w-full",
    "date-picker-trigger":
      "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 [font-style:inherit] leading-[inherit] no-underline cursor-pointer text-start " +
      "items-center w-full gap-2 py-0 font-sans font-semibold text-foreground bg-card border border-input shadow-hairline rounded-control transition-field " +
      "enabled:data-[state=closed]:hover:bg-accent enabled:data-[state=closed]:hover:text-foreground-strong " +
      "focus-visible:border-border-selected focus-visible:shadow-hairline focus-visible:inset-ring focus-visible:inset-ring-border-selected " +
      "aria-invalid:border-destructive-text aria-invalid:focus-visible:border-destructive-text aria-invalid:focus-visible:inset-ring-destructive-text " +
      "disabled:bg-muted disabled:text-foreground-faint disabled:cursor-not-allowed " +
      "mobile:gap-3 mobile:min-h-control-input mobile:ps-3 mobile:pe-3 mobile:rounded-input mobile:text-size-body mobile:active:bg-accent",
    "date-picker-trigger-icon": "block shrink-0 size-icon-md text-foreground-subtle mobile:size-icon-default",
    "date-picker-value": "block box-border m-0 min-w-0 wrap-anywhere truncate grow in-data-placeholder:text-foreground-faint in-data-placeholder:font-medium mobile:shrink",
    "date-picker-clear":
      "flex flex-row box-border items-center justify-center appearance-none m-0 p-0 border-0 absolute end-2 size-6 rounded-circle bg-transparent cursor-pointer " +
      "text-foreground-faint transition-field hover:bg-accent hover:text-foreground focus-visible:inset-ring focus-visible:inset-ring-border-selected",
    "date-picker-clear-icon": "block shrink-0 size-icon-sm",
    "date-picker-content": "gap-2",
    "date-picker-presets": "flex flex-row box-border flex-wrap gap-1.5 pb-2 border-b border-border",
  },
  variants: {
    size: {
      sm: { "date-picker-trigger": "h-control-sm ps-2.75 pe-2 text-size-caption" },
      md: { "date-picker-trigger": "h-field-md ps-3 pe-2.5 text-size-body-sm" },
      lg: { "date-picker-trigger": "h-control-input ps-3.5 pe-3 text-size-body rounded-input" },
    },
    clearable: {
      true: { "date-picker-trigger": "pe-9" },
      false: {},
    },
  },
  defaultVariants: { size: "md", clearable: false },
} as const satisfies VariantSpec;

/**
 * The phone's sheet: Select's and Combobox's hosted bottom sheet, with the calendar under an optional row of presets. Its trigger is `datePickerSpec`'s.
 *
 * - `root`: the DatePicker's own view, the trigger and, in place, the sheet under it.
 * - `field`: the box holding the trigger and the clear button laid over its end.
 * - `content`: the sheet (`date-picker-content`), the raised card with the sheet's top corners, clear of the home indicator.
 * - `grabber`, `title`: the sheet's handle and its centred title.
 * - `presets`: the row of preset buttons above the calendar.
 * - `body`: the room round the calendar.
 */
export const datePickerSheet = {
  slots: {
    root: "w-full gap-2",
    field: "w-full justify-center",
    content: "w-full mt-1 bg-raised rounded-t-sheet pb-home-indicator",
    grabber: "self-center w-9 h-1.25 mt-1.5 rounded-pill bg-border-muted",
    title: "px-gutter-pane py-3 font-sans text-title font-semibold text-foreground-strong text-center",
    presets: "flex-row flex-wrap gap-2 px-gutter-pane pb-3",
    body: "px-gutter-pane pb-3",
  },
} as const satisfies VariantSpec;
