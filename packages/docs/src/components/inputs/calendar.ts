import type { ComponentDocs } from "../../types";

/*
 * Both kits draw Calendar (docs schema v2). The web is react-day-picker (its grid, focus and keys) drawn from the shared spec; the phone is the kit's
 * own month grid of Pressables. One root takes every prop; the other parts are the elements it draws, listed so the catalogue and the checks know
 * them. The stage pins today at 27 November 2026 (`STAGE_TODAY`), so every picture below is the same on every day it is drawn.
 */

const web = ["web", "desktop"] as ("web" | "desktop")[];
/** Days that have messages in a channel, as the day-jump menu marks them. */
const MESSAGE_DAYS = ["2026-11-03", "2026-11-05", "2026-11-12", "2026-11-13", "2026-11-19", "2026-11-24", "2026-11-26"];

const docs: ComponentDocs = {
  id: "calendar",
  name: "Calendar",
  category: "inputs",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "A month of days to pick one, or a range, from: a task's due date, the days of a meeting series, the month grid under a chat's day pill. Days are ISO date strings at the API (\"2026-11-27\"), never Date objects, so a day means the same in every time zone and an app stores it as text. The month name, the weekday names and each day's full spoken date are in the tree's locale, the week starts where the locale's does, and the grid mirrors in right-to-left. min, max and disabled rule days out; modifiers marks the days that have something in them with a dot. On web and desktop it is react-day-picker's grid and keyboard model drawn from the kit's spec; on the phone it is the kit's own month grid with 44pt days and a button each way to change month.",
  props: {},
  parts: {
    root: {
      slot: "calendar",
      element: "div",
      primitive: "react-day-picker#DayPicker",
      required: true,
      description: "The calendar: the month buttons, the month's name and its grid of days. Every prop of a <div> passes through on the web (id, aria-label, data-*); the phone's takes testID, nativeID and the accessibility label and hint.",
      props: {
        mode: { type: "enum", options: ["single", "range"], default: "single", description: "Pick one day, or a range of days: the first tap starts it, the second ends it (the earlier of the two is its start), a third starts a new one." },
        selected: {
          type: "string",
          sample: "2026-12-04",
          description: "The picked day as an ISO date, or with mode=\"range\" an object { from, to } of them (to is left out until the second day is picked). Left out, the calendar holds its own.",
        },
        month: { type: "string", sample: "2026-11", description: "The month on show, as an ISO date or a month (\"2026-11\"). Left out, the calendar holds its own, starting at the picked day's month (else today's)." },
        min: { type: "string", description: "The earliest day that can be picked, as an ISO date. Earlier days are drawn disabled and the month buttons stop at its month." },
        max: { type: "string", description: "The latest day that can be picked, as an ISO date." },
        disabled: {
          type: "array",
          description: "Days that cannot be picked: a list of ISO dates, or in code a function asked about each day (day: string) => boolean, for a rule such as weekends. A disabled day is faded and skipped by the keys; a press does nothing.",
        },
        weekStartsOn: { type: "number", options: [0, 1, 2, 3, 4, 5, 6], description: "The first day of the week, 0 (Sunday) to 6. Default: the locale's (Sunday for en-US, Monday for en-GB, Saturday for ar-EG)." },
        modifiers: {
          type: "object",
          description: "Named sets of days, each a list of ISO dates or a function. marked draws a dot under the day's number and says so in its name (\"…, has messages\", from strings); any other name adds modifiersClassNames[name] to the day.",
        },
        modifiersClassNames: { type: "object", description: "Classes added to a day while it is in the named modifier." },
        strings: { type: "object", description: "This calendar's built-in text (Previous month, Next month, the words added to a day's name: today, selected, marked) over the tree's and the English defaults." },
        className: { type: "string", description: "Classes over the root, merged over its own." },
        onSelectedChange: {
          type: "event",
          args: "selected: string | { from?: string; to?: string }",
          changes: "selected",
          description: "A day was picked: its ISO date, or with mode=\"range\" the range as it is now (one end only after the first tap).",
        },
        onMonthChange: {
          type: "event",
          args: "month: string",
          changes: "month",
          description: "The month on show changed (a month button, Page Up or Page Down): the first day of it, as an ISO date.",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "react-day-picker 9 (packages/react/src/primitives/calendar.ts is the one seam over it) drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/calendar.ts): a table role=grid of day buttons",
      import: "import { Calendar } from \"@antfabric/ui-react\"",
      notes: [
        "Days are ISO date strings: <Calendar selected={due} onSelectedChange={setDue} />. The calendar never hands you a Date, and never reads the machine's time zone for anything but today.",
        "The month, the weekday names and the day labels come from Intl in the tree's locale (AntFabricRoot locale), so no locale data is bundled. The first day of the week comes from Intl's week data, with a region table where an engine has none; weekStartsOn overrides it.",
        "react-day-picker's keyboard model runs the grid (below). One day is in the tab order (the picked day, else today, else the first of the month); Tab leaves the grid.",
        "A month change by a month button or Page Up / Page Down is said once to screen readers; the month's name is not a live region, so a calendar that mounts already open says nothing.",
        "Mark the days that have content with modifiers={{ marked: days }} (the chat's day-jump grid: the days that have messages) and put what the mark means in strings.marked (\"{date}, has messages\").",
      ],
      keyboard: [
        { keys: "ArrowLeft / ArrowRight", action: "Moves to the previous / next day (the other way in right-to-left), into the next month when it leaves this one" },
        { keys: "ArrowUp / ArrowDown", action: "Moves a week back / forward" },
        { keys: "Home / End", action: "The first / last day of the week" },
        { keys: "PageUp / PageDown", action: "The same day in the previous / next month" },
        { keys: "Shift+PageUp / Shift+PageDown", action: "The same day in the previous / next year" },
        { keys: "Enter / Space", action: "Picks the focused day" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same grid as the web, with the desktop profile's type; the pointer and keyboard are the primary inputs",
      import: "import { Calendar } from \"@antfabric/ui-react\"",
      notes: ["A day is 36px; the arrow keys, Page Up and Page Down and Home and End work as on the web."],
      keyboard: [
        { keys: "ArrowLeft / ArrowRight / ArrowUp / ArrowDown", action: "Moves the focused day" },
        { keys: "Enter / Space", action: "Picks the focused day" },
      ],
    },
    mobile: {
      status: "ready",
      base: "The kit's own month grid of Pressables, drawn with Uniwind from `calendarSheet` (packages/core/src/variants/inputs/calendar.ts): no calendar library, nothing native to link",
      import: "import { Calendar } from \"@antfabric/ui-react-native\"",
      notes: [
        "The grid fills its container's width, and each day is a 44pt tall button: tap it to pick.",
        "Each day is a button named by its full date, with selected and disabled in its accessibility state; VoiceOver and TalkBack read \"Friday, November 27, 2026, selected\". The weekday row is hidden from them (each day says its weekday).",
        "The two month buttons are the way to move on: there are no arrow keys on a touch screen. A month change is said once (iOS has no live regions).",
      ],
      gestures: [
        { gesture: "Tap a day", action: "Picks it (a range: starts, then ends it)" },
        { gesture: "Tap a month button", action: "Shows the month before or after" },
      ],
    },
  },
  a11y: {
    role: "grid",
    label: "{month name and year}",
    notes: [
      "The grid is named by its month; each day is a button named by its full date, with \"Today, \" and \", selected\" added from strings. A marked day adds the strings' own words (\"has messages\"): a dot is never the only signal.",
      "Roving tab stop: one day is in the tab order, the arrow keys move it, and the focus ring is the inset edge Select uses. Disabled days are skipped by the keys.",
      "The month buttons are named \"Previous month\" / \"Next month\"; at the limit they stay in the focus order with aria-disabled.",
      "The picked day is not told by colour alone: it is also aria-selected and named \"selected\". Days of the months either side are faint but readable (4.5:1 on the card).",
    ],
  },
  examples: [
    { name: "Task due date", description: "A task is due on 4 December: today (27 November) is outlined in the brand ink, and the picked day has the brand fill.", props: {}, width: 300 },
    { name: "Nothing picked", props: { selected: "" }, width: 300 },
    {
      name: "Not before today",
      description: "min is today: earlier days are faded and the previous-month button is disabled.",
      props: { selected: "2026-12-02", min: "2026-11-27", month: "2026-11" },
      width: 300,
    },
    { name: "Date range", description: "A sprint from 30 November to 11 December: the ends are the brand fill, the days between the soft brand.", props: { mode: "range", selected: { from: "2026-11-30", to: "2026-12-11" }, month: "2026-12" }, width: 300 },
    {
      name: "Days with messages",
      description: "The chat's day-jump grid: the days that have messages carry a dot, and a screen reader hears what the dot means.",
      props: { selected: "2026-11-24", modifiers: { marked: MESSAGE_DAYS }, strings: { marked: "{date}, has messages" } },
      width: 300,
    },
    { name: "Week starts on Monday", props: { weekStartsOn: 1, selected: "2026-11-30" }, width: 300 },
    {
      name: "Some days not available",
      description: "A meeting room is booked on 1 and 2 December: those days are disabled, the rest of the month can be picked.",
      props: { selected: "2026-12-03", month: "2026-12", disabled: ["2026-12-01", "2026-12-02"] },
      width: 300,
    },
  ],
  matrix: [
    {
      prop: "mode",
      cases: [
        { name: "single", props: { mode: "single", selected: "2026-11-30" } },
        { name: "range", props: { mode: "range", selected: { from: "2026-11-24", to: "2026-12-02" } } },
      ],
      width: 300,
    },
  ],
  edgeCases: [
    {
      title: "A month with six weeks",
      platforms: ["web", "desktop", "mobile"],
      handling: "The grid has as many rows as the month needs (four to six): the calendar grows by a row and shifts nothing else on the web. A popover holding it sizes to the tallest month, so give it a fixed height only if the page below must not move.",
      example: { name: "Six weeks", props: { month: "2027-05", selected: "2027-05-14" }, width: 300 },
    },
    {
      title: "A range with one end",
      platforms: ["web", "desktop", "mobile"],
      handling: "After the first tap the range is { from } only: that day has the brand fill and nothing is between. The second tap ends it, and if it is the earlier day the two swap so from is never after to.",
      example: { name: "First tap", props: { mode: "range", selected: { from: "2026-12-07" }, month: "2026-12" }, width: 300 },
    },
    {
      title: "In a popover that sizes to its content",
      platforms: ["web", "desktop"],
      handling: "The calendar keeps its natural width (seven 40px columns, 280px) in a container with no width of its own: a PopoverContent given none, or a w-max box, as the DatePicker's popover. Its grid is an auto-layout table: a fixed-layout table at full width has no natural width and measures about 500000px there. Give the container a width and the columns share it equally.",
      example: { name: "Sized to its content", props: { selected: "2026-12-04", month: "2026-12" } },
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "Under AntFabricRoot dir=\"rtl\" the week runs right to left, the month buttons swap sides and their chevrons turn, and ArrowLeft moves to the next day. The digits and month names come from the locale (ar-EG draws Arabic-Indic digits).",
    },
    {
      title: "min and max in different months",
      platforms: ["web", "desktop", "mobile"],
      handling: "The month buttons stop at the months min and max fall in (aria-disabled, so a screen reader finds why); a controlled month outside them is shown as given, with every day disabled.",
    },
    {
      title: "An invalid or missing ISO date",
      platforms: ["web", "desktop", "mobile"],
      handling: "A selected, min or max that is not a real ISO day (\"2026-02-31\", \"tomorrow\") picks nothing, limits nothing and is not an error; the calendar opens on today's month. Pass a day the app has validated.",
    },
    {
      title: "Today changes while it is open",
      platforms: ["web", "desktop", "mobile"],
      handling: "Today is read when the calendar draws, so a calendar left open past midnight moves its outline on the next draw. The catalogue pins it (27 November 2026) so a picture does not move with the clock.",
    },
  ],
  related: ["date-picker", "popover", "toggle-group", "select"],
};

export default docs;
