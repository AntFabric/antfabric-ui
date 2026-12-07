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
    /** The built-in set's second section's heading and its bar button's name, and the full set's eighth group's (`EMOJI_GROUPS`, `symbols`). */
    symbols: "Symbols",
    /** The full set's groups (`@antfabric/ui-core/emoji-data`'s `EMOJI_GROUPS`): each heading and its bar button's name, by the group's key. */
    smileysEmotion: "Smileys & emotion",
    peopleBody: "People & body",
    animalsNature: "Animals & nature",
    foodDrink: "Food & drink",
    travelPlaces: "Travel & places",
    activities: "Activities",
    objects: "Objects",
    flags: "Flags",
    /** What EmojiPickerLoading says (without children) while a lazy set loads. */
    loading: "Loading emoji…",
    /** The skin-tone chooser's accessible name (EmojiPickerSkinTone), and the phone's accessibility action that opens an emoji's tones. */
    skinTone: "Skin tone",
    /** Each tone by name: the options of the skin-tone chooser and of an emoji's tones. */
    skinToneDefault: "Default skin tone",
    skinToneLight: "Light skin tone",
    skinToneMediumLight: "Medium-light skin tone",
    skinToneMedium: "Medium skin tone",
    skinToneMediumDark: "Medium-dark skin tone",
    skinToneDark: "Dark skin tone",
    /** An emoji's accessible name when it comes in skin tones: the grid marks it, and a long press, a right-click or Shift+F10 opens its tones. */
    hasSkinTones: "{name}, has skin tones",
    /** The name of the strip an emoji that comes in skin tones opens: the emoji in each tone. */
    skinTonesFor: "Skin tones for {name}",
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
} as const satisfies StringGroups;

/**
 * Keys one kit alone reads (`pnpm check strings`): the phone's sheet draws the keyboard stand-in, the web's dialog does not.
 * (ContextMenu and Command have no phone-only text).
 */
export const overlaysOnly = {
  dialog: { keyboard: ["mobile"] },
  "alert-dialog": { keyboard: ["mobile"] },
} as const satisfies OnlyOn<typeof overlays>;
