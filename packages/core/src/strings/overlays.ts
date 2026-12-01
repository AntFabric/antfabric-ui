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
  // The phone sheet's grabber and close button (`dismiss`, `close`) are `common`'s words.
  "emoji-picker": {
    /** The picker's accessible name. */
    label: "Emoji picker",
    /** The search field's name and placeholder. */
    searchEmoji: "Search emoji",
    /** The category bar's accessible name. */
    categories: "Emoji categories",
    /** The first section's heading and its bar button's name: the emoji the app lists as its recents. */
    frequent: "Frequently used",
    /** The built-in set's first section's heading and its bar button's name. */
    smileys: "Smileys & people",
    /** The built-in set's second section's heading and its bar button's name. */
    symbols: "Symbols",
    /** What the list says when no emoji matches the search (EmojiPickerEmpty without children), and the announcement. */
    empty: "No emoji found",
    /** Said politely when the typing pauses and there are matches: how many (the empty state says its own words). */
    resultCount: "{count} emoji found",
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
  // The ✕ (`close`) is `common`'s word.
  "file-viewer": {
    /** The words of the download button on the no-preview panel. */
    download: "Download",
    /** The accessible name of the header's download button. */
    downloadFile: "Download {name}",
    /** The no-preview panel's title, for a file that cannot be shown (or an image that failed to load). */
    noPreview: "No preview",
    /** Under it. */
    noPreviewDetail: "This file can’t be shown here. Download it to open it.",
    /** Between the parts of the line under the name (the type, the size, who shared it). */
    separator: " · ",
    /** Who shared the file, in the line under its name. */
    sharedBy: "Shared by {name}",
    /** Who shared the file and when (the app's own words for when: "yesterday at 4:12 PM"). */
    sharedByAt: "Shared by {name}, {when}",
  },
} as const satisfies StringGroups;

/**
 * Keys one kit alone reads (`pnpm check strings`): the phone's sheet draws the keyboard stand-in, the web's dialog does not.
 * (ContextMenu and Command have no phone-only text).
 */
export const overlaysOnly = {
  dialog: { keyboard: ["mobile"] },
  "alert-dialog": { keyboard: ["mobile"] },
} as const satisfies OnlyOn<typeof overlays>;
