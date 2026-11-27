import type { ComponentDocs, Scene } from "../../types";

/*
 * Both kits draw EmojiPicker from its parts (docs schema v2). A new component (owner decision, 27 November 2026) that replaces the phone-only emoji
 * panel 1.2's ContextMenu drew under its reactions and 2.0's ContextMenu dropped: search, a bar of categories, and sections of emoji under headings.
 * The web puts it in a Popover, the phone in the host's bottom sheet (`open`); the panel is the same on both. The kit holds no recents: the app passes them.
 */

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `emoji-picker.${name}`, props, ...(children ? { children } : {}) });

/** The whole panel: the search, the bar, the list and the line a search that finds nothing says. */
const full: Scene[] = [part("search"), part("categories"), part("list"), part("empty")];
/** What 1.2's phone panel drew: a search pill and sections under their headings. */
const sections: Scene[] = [part("search"), part("list"), part("empty")];

/** The reactions people reach for in #platform-eng, most recent first: the app passes them as `recent`. */
const PLATFORM_ENG_RECENT = ["👍", "🎉", "👀"];
/** What 1.2's panel listed under its first heading. */
const FREQUENT_1_2 = ["👍", "❤️", "😂", "🎉", "👀", "✅", "🙏", "🔥"];
/** The statuses a person sets: an app's own set, in one category. */
const STATUS = [
  { emoji: "🗓️", name: "in a meeting", category: "status", keywords: ["calendar"] },
  { emoji: "🚌", name: "commuting", category: "status", keywords: ["bus", "travel"] },
  { emoji: "🤒", name: "out sick", category: "status", keywords: ["ill"] },
  { emoji: "🌴", name: "on vacation", category: "status", keywords: ["holiday", "away"] },
  { emoji: "🏠", name: "working remotely", category: "status", keywords: ["home"] },
];
const STATUS_CATEGORIES = [{ key: "status", label: "Set a status", icon: "clock" }];

const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "emoji-picker",
  name: "EmojiPicker",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "Pick an emoji: a reaction on a message, the emoji of a status. A search field narrows the list to the emoji whose name or keywords hold what is typed, a bar of categories jumps to a section, and the list is the sections under their headings in a grid. The kit ships a small set (about seventy faces, hands and marks, in two categories: Smileys & people and Symbols) and an app can pass its own (emojis, categories). Recents come from the app (recent, listed first as Frequently used); the kit stores nothing, never closes itself and reports the glyph, in the skin tone the app set, through onEmojiSelect. Composed from EmojiPickerSearch, EmojiPickerCategories, EmojiPickerList and EmojiPickerEmpty. On the web it is the panel an app puts in a Popover (bare); on the phone it is a panel too, or with open a bottom sheet in the host over a scrim. A ContextMenu's + (ContextMenuReactionMore) opens one.",
  props: {},
  parts: {
    root: {
      slot: "emoji-picker",
      element: "div",
      required: true,
      description: "The panel: a labelled group holding the parts. Every prop of a <div> passes through on the web (id, data-*); the phone's takes testID, nativeID and the accessibility label and hint. Left without children it draws the search, the list and the empty line.",
      props: {
        children: {
          type: "node",
          sample: full,
          description: "The parts, in the order the app wants them: EmojiPickerSearch, EmojiPickerCategories, EmojiPickerList, EmojiPickerEmpty. Leave a part out and it is not drawn (1.2's panel had no category bar).",
        },
        onEmojiSelect: {
          type: "event",
          args: "emoji: string",
          description: "An emoji was picked (a press, Enter or Space on it): the glyph, in the picker's skin tone where the emoji takes one. The picker does not close itself, add it to a recents list or toggle a reaction: the app does.",
        },
        recent: {
          type: "array",
          sample: PLATFORM_ENG_RECENT,
          description: "The emoji to list first, under Frequently used: the app's recents, as glyphs, most recent first. An emoji the set does not hold is listed with its glyph as its name. Left out or empty, there is no such section, and no bar button for it. Hidden while a search is typed.",
        },
        skinTone: {
          type: "enum",
          options: ["default", "light", "medium-light", "medium", "medium-dark", "dark"],
          default: "default",
          description: "The tone the emoji that take one (hands: thumbs up, clapping hands) are drawn in and reported with. The kit has no tone picker: the app holds the person's choice.",
        },
        searchable: { type: "boolean", default: true, description: "Draws the search field. Off, EmojiPickerSearch draws nothing and the list is the panel." },
        emojis: {
          type: "array",
          description: "The emoji to pick from, as { emoji, name, category, keywords?, tones? }: the name is what a screen reader reads and the search matches. Left out, the built-in set.",
        },
        categories: {
          type: "array",
          description: "The sections in order, as { key, label?, icon? }: key is what each emoji's category names, label the heading and the bar button's name (the built-in two take theirs from strings), icon a lucide name. Left out, the built-in Smileys & people and Symbols.",
        },
        "aria-label": { type: "string", platforms: web, description: "The panel's accessible name. Default: the built-in \"Emoji picker\"." },
        open: {
          type: "boolean",
          platforms: ["mobile"],
          description: "The phone's bottom sheet: true raises the picker in the app's overlay host over a scrim (in place, without the scrim, when no host is mounted); false draws nothing. Left out, the picker is the panel alone, drawn where it is (under a ContextMenu's reactions, in a screen). The web puts the panel in a Popover instead.",
        },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          platforms: ["mobile"],
          description: "The sheet was dismissed: a press on the scrim or the grabber, its close button, the screen reader's escape gesture or Android's back button. Called with false; the app sets open.",
        },
        title: { type: "string", platforms: ["mobile"], description: "The sheet's title, with a close button beside it. Empty draws no title row; the sheet is then named by the picker's label." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
        strings: { type: "object", description: "This picker's built-in text (the search's name, the headings, the empty line, how many matched) over the tree's and the English defaults." },
      },
    },
    search: {
      slot: "emoji-picker-search",
      element: "div",
      description: "The search field: a magnifier and a pill-shaped input. It narrows the list to the emoji whose name or keywords hold what is typed (case ignored), and says politely how many matched. On the web ArrowDown moves into the grid. Draws nothing when the picker is not searchable.",
      props: {
        placeholder: { type: "string", description: "What the empty field says and its accessible name. Default: the built-in \"Search emoji\"." },
        className: { type: "string", description: "Classes over the input, merged over its own." },
      },
    },
    categories: {
      slot: "emoji-picker-categories",
      element: "div",
      description: "The bar of one icon button per section (Frequently used, Smileys & people, Symbols). A press scrolls the list to the section and lights the button; the button of the section on show is lit as the list scrolls. Each is named by its section's heading.",
      props: {
        className: { type: "string", description: "Classes over the bar, merged over its own." },
      },
    },
    list: {
      slot: "emoji-picker-list",
      element: "div",
      description: "The scrolling area: each section is a group named by its heading, over a grid of eight emoji to a row. Each emoji is a button named by its name (\"thumbs up\"). On the web the grid is one tab stop with the arrow keys over it. Draws nothing while nothing matches the search.",
      props: {
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    empty: {
      slot: "emoji-picker-empty",
      element: "div",
      description: "What the panel says while nothing matches the search. Draws nothing while something does.",
      props: {
        children: { type: "node", description: "What it says. Default: the built-in \"No emoji found\"." },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "The kit's own parts (no library): a labelled group holding a search input, a bar of buttons and a scrolling list of sections whose emoji are buttons in a roving tab stop, drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/emoji-picker.ts). The emoji set, the search, the sections and the grid's key steps are core's (packages/core/src/emoji.ts)",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerList, EmojiPickerEmpty } from \"@antfabric/ui-react\"",
      notes: [
        "Put the panel in a Popover with a bare PopoverContent (the panel is its own card): <PopoverContent bare><EmojiPicker onEmojiSelect={…} /></PopoverContent>. Radix moves focus to the search field when the panel opens; close the popover from onEmojiSelect.",
        "The kit stores nothing: pass recent (the glyphs the person used last) and add the picked emoji to it from onEmojiSelect.",
        "ContextMenuReactionMore (the + after a ContextMenu's quick reactions) opens the picker: the app handles its onSelect by opening a Popover that holds an EmojiPicker, and reacts through onEmojiSelect.",
        "The search matches an emoji's name and keywords, case ignored; the built-in names are Unicode's short names (\"thumbs up\"). The count of matches is said once, politely, when the typing pauses.",
        "Skin tone is the app's: pass skinTone and the emoji that take one are drawn and reported in it.",
      ],
      keyboard: [
        { keys: "ArrowDown (in the search field)", action: "Moves into the grid, onto its tab stop" },
        { keys: "ArrowLeft / ArrowRight", action: "Moves to the previous / next emoji (the other way in right-to-left), on into the next section" },
        { keys: "ArrowUp / ArrowDown", action: "Moves a row up / down, keeping the column, into the neighbouring section at its edge" },
        { keys: "Home / End", action: "The first / last emoji of the row" },
        { keys: "Ctrl+Home / Ctrl+End", action: "The first / last emoji of the grid" },
        { keys: "Enter / Space", action: "Picks the focused emoji" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerList, EmojiPickerEmpty } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "ready",
      base: "The kit's own parts, drawn with Uniwind from the same spec (packages/core/src/variants/overlays/emoji-picker.ts) and the sheet's classes (emojiPickerSheet): a 260pt panel (1.2's), a pill search field, and a scrolling list of Pressable emoji; with open, the host's bottom sheet over a scrim (ThemeProvider portalHost), in place when there is no host",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerList, EmojiPickerEmpty } from \"@antfabric/ui-react-native\"",
      notes: [
        "With open the picker is a bottom sheet: Liquid Glass on iOS 26 as the context menu's was, a grabber, an optional title with a close button, and a search field that rises above the keyboard. A screen reader starts at the title (else the grabber).",
        "The scrim, the grabber, the close button, the screen reader's escape gesture and Android's back button dismiss the sheet (onOpenChange(false)); the app sets open. Without open the panel is drawn where the app puts it, as 1.2 drew it under the reactions.",
        "Each emoji is a button named by its name; the grid is eight to a row, each cell a 44pt tall touch target (1.2's were bare text), and the list scrolls inside the panel.",
        "The glyph is the h1 type role (26 on the web and desktop, 28 here): 1.2 drew 26 on the phone and no role is 26 there.",
      ],
      gestures: [
        { gesture: "Tap an emoji", action: "Picks it (onEmojiSelect)" },
        { gesture: "Tap a category", action: "Scrolls the list to its section" },
        { gesture: "Tap the scrim, or the grabber", action: "Dismisses the sheet" },
      ],
    },
  },
  a11y: {
    role: "group",
    label: "Emoji picker",
    notes: [
      "The panel is a labelled group; each section is a group named by its heading, and each emoji is a button named by its name (\"thumbs up\"), never by the glyph alone.",
      "The search field is a searchbox named \"Search emoji\"; how many emoji matched (or that none did) is said once, politely, through the page's announcer when the typing pauses.",
      "On the web the grid is one tab stop (roving tabindex): Tab goes search, bar, grid, and the arrow keys move inside the grid. The bar's buttons are named by their section's heading and the lit one is aria-current.",
      "The phone's sheet is modal to a screen reader (accessibilityViewIsModal), starts the reader at its title, and can be dismissed by the escape gesture, Back and the grabber, so it is never a trap.",
    ],
  },
  examples: [
    {
      name: "Reacting to a message",
      description: "Kenji's release-train message in #platform-eng: the picker an app opens from the + after its quick reactions. The person's three latest reactions (👍 🎉 👀) are the recents, listed first.",
      props: {},
      width: 300,
    },
    {
      name: "Status emoji",
      description: "Choosing the emoji of a status: the app's own set (emojis, categories) of five statuses, no search and no bar.",
      props: {
        emojis: STATUS,
        categories: STATUS_CATEGORIES,
        recent: [],
        searchable: false,
        children: [part("list"), part("empty")],
      },
      width: 300,
    },
    {
      name: "No recents",
      description: "A person who has reacted to nothing yet: no Frequently used section and no bar button for it.",
      props: { recent: [] },
      width: 300,
    },
    {
      name: "1.2's panel",
      description: "What the phone's panel drew under a context menu's reactions: a search pill, then Frequently used and Smileys & people. The app's recents are 1.2's eight.",
      props: { recent: FREQUENT_1_2, children: sections },
      width: 300,
    },
    {
      name: "Skin tone",
      description: "The person set a medium-dark tone: the hands (👋 👍 👎 👏 🙌 🙏 💪) are drawn and reported in it.",
      props: { skinTone: "medium-dark", recent: ["👍", "🙏", "👏"] },
      width: 300,
    },
    {
      name: "Bottom sheet",
      description: "The phone's sheet: open, with a title and its close button. In the app it rises over the screen on a scrim; here it is drawn in place.",
      props: { open: true, title: "React to message" },
      platforms: ["mobile"],
    },
  ],
  matrix: [
    {
      prop: "skinTone",
      cases: [
        { name: "default", props: { skinTone: "default", recent: ["👍", "🙏", "👏"] } },
        { name: "light", props: { skinTone: "light", recent: ["👍", "🙏", "👏"] } },
        { name: "dark", props: { skinTone: "dark", recent: ["👍", "🙏", "👏"] } },
      ],
      width: 300,
    },
  ],
  edgeCases: [
    {
      title: "Nothing matches the search",
      platforms: ["web", "desktop", "mobile"],
      handling: "The list and the bar draw nothing and the empty line says \"No emoji found\" (and the announcer says the same). Clearing the field brings the sections back; a search for the glyph itself matches it.",
      example: { name: "An empty set", props: { emojis: [], recent: [] }, width: 300 },
    },
    {
      title: "A recent the set does not hold",
      platforms: ["web", "desktop", "mobile"],
      handling: "The glyph is listed under Frequently used with the glyph as its name (an app that passes a custom emoji should pass it in emojis too, with a real name). Recents are listed once each, in the order the app gave them, and are left out while a search is typed.",
    },
    {
      title: "A custom set",
      platforms: ["web", "desktop", "mobile"],
      handling: "emojis and categories replace the built-in set whole. An emoji whose category no entry of categories names is not listed; a category with no emoji gets no heading and no bar button.",
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "The grid and the bar run right to left under AntFabricRoot dir=\"rtl\", and ArrowLeft moves to the next emoji. The search field's magnifier sits at the reading start.",
    },
    {
      title: "Inside a Popover",
      platforms: ["web", "desktop"],
      handling: "Radix moves focus to the first tabbable inside the panel, the search field, when the Popover opens, and Esc closes the Popover whatever is typed. The panel is its own card: use a bare PopoverContent.",
    },
    {
      title: "The keyboard is up",
      platforms: ["mobile"],
      handling: "In the sheet the search field rises above the keyboard (the sheet is lifted); tapping an emoji while the keyboard is up picks it without a first tap to put the keyboard away.",
    },
  ],
  related: ["popover", "context-menu", "reaction-pill", "command"],
};

export default docs;
