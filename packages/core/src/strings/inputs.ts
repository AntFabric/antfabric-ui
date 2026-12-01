import type { OnlyOn, StringGroups } from "./index";

/** Built-in text of the `inputs` components, keyed by component id. See `strings/index.ts`. */
export const inputs = {
  chip: {
    /** The label a screen reader reads for a chip with a count: the label, then how many. */
    labelWithCount: "{label}, {count}",
    /** The accessible name of a removable chip's ✕. */
    remove: "Remove {label}",
    /** The tooltip on a removable chip's ✕ (web and desktop; the phone has no tooltip). */
    removeTitle: "Remove",
  },
  calendar: {
    /** The accessible name of the button that shows the month before. */
    previousMonth: "Previous month",
    /** The accessible name of the button that shows the month after. */
    nextMonth: "Next month",
    /** A day button's name for the current day: the full date after it. */
    today: "Today, {date}",
    /** A day button's name for a picked day (an end of a range included): the full date, then this. */
    selected: "{date}, selected",
    /** A day button's name for a day the app marked (`modifiers.marked`): the full date, then this. Say what the mark means ("{date}, has messages"). */
    marked: "{date}, marked",
    /** Said once when the month on show changes: the month and year. */
    monthShown: "{month}",
  },
  "date-picker": {
    /** What the trigger says while no day is picked, when it has no `placeholder` of its own. */
    placeholder: "Pick a date",
    /** The accessible name of the ✕ that clears a picked day. */
    clear: "Clear date",
    /** The accessible name of the phone sheet's close button. */
    close: "Close",
  },
  combobox: {
    /** What the search box at the top of the open list says while it is empty, when the content has no `placeholder` of its own. */
    searchPlaceholder: "Search",
    /** In the open list when a search matched no row. */
    emptyFiltered: "Nothing matches “{filter}”.",
    /** In the open list when there are no rows and nothing is typed. */
    empty: "Nothing to choose from.",
    /** What the trigger says of a multiple list that holds more than one choice, when its value has no words of its own. */
    selectedCount: { one: "{count} selected", other: "{count} selected" },
    /** The accessible name of the phone sheet's close button. */
    close: "Close",
    /** The phone sheet's button that closes a multiple list. */
    done: "Done",
  },
  field: {
    /** The pill a FieldTag with no words draws, beside the label of a required field. */
    required: "Required",
    /** The counter under a field with a limit. */
    characterCount: "{current}/{max}",
    /** Said once typing pauses near the limit of a field with a limit. */
    charactersLeft: { one: "{count} character left", other: "{count} characters left" },
    /** Said when typing reaches the limit. */
    limitReached: "Character limit reached",
  },
  "input-group": {
    /** What a screen reader hears after an InputGroupButton's `copied` was set: the app's Copy worked. */
    copied: "Copied",
  },
  "find-bar": {
    /** What the field says while empty, when the bar has no `placeholder` of its own. */
    placeholder: "Find",
    /** Where the match on show stands, drawn and said as it changes. */
    position: "{current} of {total}",
    /** Drawn and said when the words match nothing. */
    noResults: "No results",
    /** The accessible name of the button that shows the match before. */
    previous: "Previous match",
    /** The accessible name of the button that shows the match after. */
    next: "Next match",
    /** The accessible name of the ✕ that closes the bar. */
    close: "Close find",
  },
  "inline-edit": {
    /** The accessible name of the words at rest, when the edit has a `label`: what they are, then what they say ("Channel topic: Ship 2.1 this week"). */
    named: "{label}: {value}",
    /** What the accessible name says in place of the words while there are none and no placeholder. */
    empty: "Empty",
  },
  "search-field": {
    /** The accessible name of the ✕ that appears while the field holds text. */
    clearSearch: "Clear search",
    /** The name of the spinner that stands in for the glass while a search is in flight. */
    loading: "Loading",
  },
  select: {
    /** What the filter box at the top of the open list says while it is empty, when the select has no `searchPlaceholder` of its own. */
    searchPlaceholder: "Search",
    /** Under the filter box when the typed text matches no row. */
    emptyFiltered: "Nothing matches “{filter}”.",
    /** In the open list when there are no rows and nothing is typed. */
    empty: "Nothing to choose from.",
    /** The accessible name of the phone sheet's close button. */
    close: "Close",
  },
  "toggle-group": {
    /** A segment's accessible name when it shows a count chip: its label, then the count. */
    labelWithCount: "{label}, {count}",
    /** A count that is a floor (a capped read) as it is said: "Assets, more than 100". */
    labelWithCountMore: "{label}, more than {count}",
    /** A count that is a floor as it is drawn: `100+`. */
    countMore: "{count}+",
  },
} as const satisfies StringGroups;

/** Keys one kit alone reads (`pnpm check strings`): the web's tooltip on a chip's ✕ has no phone counterpart (the ✕'s name is its label there), the phone sheet's close button has no web counterpart (the list closes on Escape and a press outside), and the filter and its empty messages are the phone sheet's (a web list to type into is a Combobox). */
export const inputsOnly = { "date-picker": { close: ["mobile"] }, chip: { removeTitle: ["web"] }, combobox: { close: ["mobile"], done: ["mobile"] }, select: { searchPlaceholder: ["mobile"], emptyFiltered: ["mobile"], empty: ["mobile"], close: ["mobile"] } } as const satisfies OnlyOn<typeof inputs>;
