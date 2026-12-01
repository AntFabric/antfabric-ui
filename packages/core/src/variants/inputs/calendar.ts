import type { VariantSpec } from "../../variants";

/**
 * Calendar: a month of days to pick one (or a range) from. The web is `react-day-picker` (its grid, focus and keys) drawn from this spec; the phone is
 * the kit's own month grid of Pressables, drawn from `calendarSheet` below. A new component (no 1.2), so it reads only roles that exist: Select's
 * wash and edge for hover and focus, the brand fill for a picked day, the soft brand for the days between a range's ends. A slot is the `data-slot`
 * it draws.
 *
 * - `calendar`: the root, as wide as its grid, holding the months.
 * - `calendar-months`: the box the nav buttons are positioned over (the caption's row).
 * - `calendar-month`: one month: its caption, then its grid.
 * - `calendar-nav`: the row of the two month buttons, over the caption's row; it lets a press through to the caption (there is none to catch).
 * - `calendar-nav-button`, `calendar-nav-icon`: a button that moves a month, and the chevron it draws (the icon mirrors in right-to-left).
 * - `calendar-caption`: the month and year, centred.
 * - `calendar-grid`: the table of days, in auto layout (a `table-fixed` table at `w-full` has no natural width and measures about 500000px in a container that sizes to its content); `calendar-weekday` a column's short name; `calendar-day` a cell.
 * - `calendar-day-button`: the day itself, a 36px square. Its state is its data attributes: `data-selected`, `data-range-start|middle|end`, `data-today`,
 *   `data-outside` (a day of the month either side), `data-marked` (the app's `modifiers.marked`), and `disabled`.
 * - `calendar-day-marker`: the dot under the number of a marked day.
 */
export const calendarSpec = {
  slots: {
    calendar: "flex flex-col box-border relative w-max max-w-full gap-2 font-sans text-foreground select-none",
    "calendar-months": "flex flex-col box-border relative",
    "calendar-month": "flex flex-col box-border gap-2",
    "calendar-nav": "flex flex-row box-border items-center justify-between absolute inset-x-0 top-0 h-8 pointer-events-none",
    "calendar-nav-button":
      "flex flex-row box-border items-center justify-center appearance-none m-0 p-0 border-0 size-8 rounded-control bg-transparent cursor-pointer pointer-events-auto " +
      "text-foreground-subtle transition-field hover:bg-accent hover:text-foreground focus-visible:inset-ring focus-visible:inset-ring-border-selected " +
      "aria-disabled:opacity-disabled aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent",
    "calendar-nav-icon": "block shrink-0 size-icon-md",
    "calendar-caption": "flex flex-row box-border items-center justify-center h-8 font-sans text-size-body-sm font-semibold text-foreground-strong",
    "calendar-grid": "border-collapse w-full",
    "calendar-weekday": "box-border size-9 p-0 pb-1 text-center font-sans text-size-micro font-semibold text-foreground-faint",
    "calendar-day": "box-border p-0.5 text-center",
    "calendar-day-button":
      "flex flex-col box-border relative items-center justify-center appearance-none m-0 p-0 border-0 size-9 mx-auto rounded-control bg-transparent cursor-pointer " +
      "font-sans text-size-body-sm font-medium text-foreground transition-field hover:bg-accent hover:text-foreground-strong " +
      "focus-visible:inset-ring focus-visible:inset-ring-border-selected " +
      "data-[today=true]:font-bold data-[today=true]:text-primary-text data-[today=true]:inset-ring data-[today=true]:inset-ring-border-strong data-[outside=true]:text-foreground-faint " +
      "data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-primary-soft data-[range-middle=true]:text-primary-soft-foreground data-[range-middle=true]:hover:bg-primary-soft-hover " +
      "data-[range-start=true]:rounded-e-none data-[range-end=true]:rounded-s-none " +
      "data-[selected=true]:inset-ring-0 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:hover:bg-primary-hover data-[selected=true]:data-[today=true]:text-primary-foreground " +
      "data-[range-middle=true]:data-[selected=true]:bg-primary-soft data-[range-middle=true]:data-[selected=true]:text-primary-soft-foreground " +
      "disabled:text-foreground-faint disabled:opacity-disabled disabled:cursor-not-allowed disabled:bg-transparent disabled:hover:bg-transparent",
    "calendar-day-marker": "absolute bottom-1 size-1 rounded-circle bg-primary in-data-[selected=true]:bg-primary-foreground",
  },
} as const satisfies VariantSpec;

/**
 * The phone's month: the same parts as Pressables in a grid, 44pt a day. A day's state is the kit's, passed as classes (`day` and then one of the
 * state rows), since Uniwind reads no `data-*` attribute. The shadow-less look is the web's: the picked day is the brand fill, a range's middle the
 * soft brand with square corners, the current day the brand ink.
 *
 * - `root`, `header`, `caption`: the column, the row holding the two month buttons and the month's name, and that name.
 * - `navButton`, `navIcon`: the month buttons (44pt) and their chevrons.
 * - `weekdays`, `weekday`: the row of short names and one name.
 * - `week`, `cell`: a row of seven and the box one day sits in (it grows, so the grid fills its width).
 * - `day`, `dayText`: the Pressable (44pt tall) and its number; `daySelected`, `dayRangeMiddle`, `dayRangeStart`, `dayRangeEnd`, `dayToday`, `dayOutside`,
 *   `dayDisabled` add to them for a state, and `*Text` is the number's ink for it.
 * - `marker`: the dot under a marked day.
 */
export const calendarSheet = {
  slots: {
    root: "w-full gap-2",
    header: "flex-row items-center justify-between h-11",
    caption: "grow text-center font-sans text-body font-semibold text-foreground-strong",
    navButton: "items-center justify-center size-11 rounded-control active:bg-accent",
    navIcon: "size-icon-default text-foreground-subtle",
    weekdays: "flex-row",
    weekday: "grow basis-0 text-center pb-1 font-sans text-size-micro font-semibold text-foreground-faint",
    week: "flex-row",
    cell: "grow basis-0 items-center p-0.5",
    day: "items-center justify-center w-full h-11 rounded-control active:bg-accent",
    dayText: "font-sans text-body-sm font-medium text-foreground",
    daySelected: "bg-primary active:bg-primary-hover",
    daySelectedText: "text-primary-foreground",
    dayRangeMiddle: "rounded-none bg-primary-soft active:bg-primary-soft-hover",
    dayRangeMiddleText: "text-primary-soft-foreground",
    dayRangeStart: "rounded-e-none",
    dayRangeEnd: "rounded-s-none",
    dayTodayText: "font-bold text-primary-text",
    dayOutsideText: "text-foreground-faint",
    dayDisabled: "opacity-disabled",
    dayDisabledText: "text-foreground-faint",
    marker: "absolute bottom-1.5 size-1 rounded-circle bg-primary",
    markerSelected: "bg-primary-foreground",
  },
} as const satisfies VariantSpec;
