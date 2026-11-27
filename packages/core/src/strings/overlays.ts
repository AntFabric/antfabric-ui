import type { OnlyOn, StringGroups } from "./index";

/** Built-in text of the `overlays` components, keyed by component id. See `strings/index.ts`. */
export const overlays = {
  command: {
    /** The palette's accessible name (CommandDialog). */
    label: "Command palette",
    /** The input's placeholder, when the caller gives none. */
    placeholder: "Search",
    /** The results list's accessible name. */
    results: "Search results",
    /** What the list says when nothing matched (CommandEmpty without children). */
    empty: "No matches",
    /** The key cap in the field that closes the palette. Upper case on every platform, as the design has it. */
    escape: "ESC",
    /** Said politely when the typing pauses and there are results: how many (the empty state says its own words). */
    resultCount: { one: "{count} result", other: "{count} results" },
    /** What nothing matched says when `agentName` is set (CommandEmpty without children, and the announcement): Enter asks the agent. */
    emptyAsk: "No matches. Press Enter to ask {name}",
    /** Said politely when the palette opens offline, and when it goes offline while open (`offline`). */
    offline: "You’re offline. Showing what’s on this device.",
  },
  "context-menu": {
    /** The reaction row's group name. */
    quickReactions: "Quick reactions",
    /** A reaction button's accessible name. */
    react: "React with {emoji}",
    /** The accessible name of a reaction that is yours: pressing it takes it back. */
    unreact: "Remove your {emoji}",
    /** The + button's name and title: it asks the app for more emoji. */
    more: "React with another emoji",
    /** The panel's accessible name, when the caller gives no `aria-label`. */
    actions: "Actions",
  },
  // The phone's backdrop (`close`) is `common`'s word.
  "dropdown-menu": {},
  menubar: {},
  // The cancel button, the ✕ and the grabber (`cancel`, `close`, `dismiss`) are `common`'s words.
  dialog: {
    /** The word drawn on the grey block that stands in for the on-screen keyboard (phone). */
    keyboard: "Keyboard",
  },
  // The handle's (`dismiss`) and the close button's (`close`) names are `common`'s words.
  "alert-dialog": {
    /** The word drawn on the grey block that stands in for the on-screen keyboard (phone). */
    keyboard: "Keyboard",
  },
  drawer: {
    /** The word drawn on the grey block that stands in for the on-screen keyboard. */
    keyboard: "Keyboard",
  },
  // The phone's backdrop (`close`) is `common`'s word.
  popover: {},
  // The ✕ (`close`) is `common`'s word.
  sheet: {},
} as const satisfies StringGroups;

/**
 * Keys one kit alone reads (`pnpm check strings`): the phone's sheet draws the keyboard stand-in, the web's dialog does not.
 * (ContextMenu and Command have no phone-only text).
 */
export const overlaysOnly = {
  dialog: { keyboard: ["mobile"] },
  "alert-dialog": { keyboard: ["mobile"] },
} as const satisfies OnlyOn<typeof overlays>;
