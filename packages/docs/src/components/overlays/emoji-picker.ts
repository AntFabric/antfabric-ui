import { EMOJI, EMOJI_CATEGORIES } from "@antfabric/ui-core";
import { EMOJI_FULL, EMOJI_GROUPS } from "@antfabric/ui-core/emoji-data";
import { customEmojiCategory, customEmojiItems } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";

/*
 * Both kits draw EmojiPicker from its parts (docs schema v2). A new component that replaces the phone-only emoji
 * panel 1.2's ContextMenu drew under its reactions and 2.0's ContextMenu dropped: search, a bar of categories, and sections of emoji under headings.
 * The web puts it in a Popover, the phone in the host's bottom sheet (`open`); the panel is the same on both. The kit holds no recents: the app passes them.
 */

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `emoji-picker.${name}`, props, ...(children ? { children } : {}) });

/** The whole panel: the search, the bar, the list and the line a search that finds nothing says. */
const full: Scene[] = [part("search"), part("categories"), part("list"), part("empty")];
/** What 1.2's phone panel drew: a search pill and sections under their headings. */
const sections: Scene[] = [part("search"), part("list"), part("empty")];

/** The reactions people reach for in #platform-eng, most recent first: the app passes them as `recent`. */
const PLATFORM_ENG_RECENT = ["👍️", "🎉", "👀"];
/** What 1.2's panel listed under its first heading. */
const FREQUENT_1_2 = ["👍️", "❤️", "😂", "🎉", "👀", "✅️", "🙏", "🔥"];
/** The statuses a person sets: an app's own set, in one category. */
const STATUS = [
  { emoji: "🗓️", name: "in a meeting", category: "status", keywords: ["calendar"] },
  { emoji: "🚌", name: "commuting", category: "status", keywords: ["bus", "travel"] },
  { emoji: "🤒", name: "out sick", category: "status", keywords: ["ill"] },
  { emoji: "🌴", name: "on vacation", category: "status", keywords: ["holiday", "away"] },
  { emoji: "🏠️", name: "working remotely", category: "status", keywords: ["home"] },
];
const STATUS_CATEGORIES = [{ key: "status", label: "Set a status", icon: "clock" }];

/** The full set (`@antfabric/ui-core/emoji-data`), as an app passes it once loaded, with its nine groups. */
const FULL_SET = { emojis: EMOJI_FULL, categories: EMOJI_GROUPS };
/** The full set's panel: the search, the bar of nine groups, the list and a footer naming the emoji under the pointer. */
const fullPanel: Scene[] = [part("search"), part("categories"), part("list"), part("empty"), part("preview")];
/** Five faces from five Unicode emoji versions (13.0 to 16.0), each in the full set. */
const BY_VERSION = ["smiling face with tear", "melting face", "shaking face", "head shaking vertically", "face with bags under eyes"].map((name) => EMOJI_FULL.find((item) => item.name === name)!);

/** A workspace's own emoji (each a picture with a name) in their own section ahead of the built-in set's two. */
const CUSTOM_SET = { emojis: [...customEmojiItems, ...EMOJI], categories: [customEmojiCategory, ...EMOJI_CATEGORIES] };

const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "emoji-picker",
  name: "EmojiPicker",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "Pick an emoji: a reaction on a message, the emoji of a status. A search field narrows the list to the emoji whose name, keywords or shortcodes hold what is typed (:+1 finds thumbs up), a bar of categories jumps to a section, and the list is the sections under their headings in a grid. The kit ships a small set (about seventy faces, hands and marks, in two categories: Smileys & people and Symbols); the full Unicode set (about 1,900 emoji in nine groups, with skin tones and shortcodes) is the opt-in entry @antfabric/ui-core/emoji-data, passed whole or as a loader (emojis, categories), and an app can pass its own. A workspace's own emoji are items with a picture (image), drawn in the glyph's place. Recents come from the app (recent, listed first as Frequently used); the kit stores nothing, never closes itself and reports the glyph, in the person's skin tone (a custom emoji's :shortcode:), through onEmojiSelect. Skin tones work as phone keyboards do them: an emoji that comes in tones carries a small mark in its corner, and a long press on it (press and hold or right-click with a mouse, Shift+F10 or the context-menu key on the focused emoji) opens a strip of it in each of the six tones; the one picked is reported and becomes the tone of every emoji that takes one (onSkinToneChange). That is the recommended way; EmojiPickerSkinTone, a separate row of tones, stays for an app that wants one. Composed from EmojiPickerSearch, EmojiPickerCategories, EmojiPickerSkinTone, EmojiPickerList, EmojiPickerPreview, EmojiPickerLoading and EmojiPickerEmpty. On the web it is the panel an app puts in a Popover (bare); on the phone it is a panel too, or with open a bottom sheet in the host over a scrim. A ContextMenu's + (ContextMenuReactionMore) opens one.",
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
          description: "The parts, in the order the app wants them: EmojiPickerSearch, EmojiPickerCategories, EmojiPickerSkinTone, EmojiPickerList, EmojiPickerPreview, EmojiPickerLoading, EmojiPickerEmpty. Leave a part out and it is not drawn (1.2's panel had no category bar). Left out, the search, the loading line, the list and the empty line.",
        },
        onEmojiSelect: {
          type: "event",
          args: "emoji: string",
          description: "An emoji was picked (a press, Enter or Space on it): the glyph, in the picker's skin tone where the emoji takes one, or a custom emoji's :shortcode: (its emoji). The picker does not close itself, add it to a recents list or toggle a reaction: the app does.",
        },
        recent: {
          type: "array",
          sample: PLATFORM_ENG_RECENT,
          description: "The emoji to list first, under Frequently used: the app's recents, as glyphs (a custom emoji as its :shortcode:), most recent first. An emoji the set does not hold is listed with its glyph as its name. Left out or empty, there is no such section, and no bar button for it. Hidden while a search is typed.",
        },
        skinTone: {
          type: "enum",
          options: ["default", "light", "medium-light", "medium", "medium-dark", "dark"],
          default: "default",
          description: "The tone the emoji that take one (hands: thumbs up, clapping hands) are drawn in and reported with: one tone for all of them, as on a phone keyboard. Left out, the picker keeps its own, chosen in an emoji's tones (a long press on an emoji marked in its corner) or in EmojiPickerSkinTone (the default yellow to start); an app that remembers the person's choice passes it with onSkinToneChange.",
        },
        onSkinToneChange: {
          type: "event",
          args: "skinTone: EmojiSkinTone",
          changes: "skinTone",
          description: "The person chose a tone: picked one in an emoji's tones (called before onEmojiSelect reports that emoji in it), or chose one in EmojiPickerSkinTone. With skinTone the app holds the choice; with neither, the picker does.",
        },
        searchable: { type: "boolean", default: true, description: "Draws the search field. Off, EmojiPickerSearch draws nothing and the list is the panel." },
        emojis: {
          type: "array",
          description: "The emoji to pick from, as { emoji, name, category, keywords?, tones?, shortcodes?, version?, skins?, image? }: the name is what a screen reader reads and the search matches, with the keywords and shortcodes. A workspace's own emoji has image, its picture's URL, drawn in the glyph's place (the glyph's size, its alt the name), and its :shortcode: as emoji, which is what onEmojiSelect reports and a reaction stores; give it its name as a shortcode too, so the search and the footer show :shortcode:. Or a loader, () => import(\"@antfabric/ui-core/emoji-data\").then((m) => m.EMOJI_FULL), called once after the first render, with EmojiPickerLoading drawn until it settles (a server render draws the loading line). Left out, the built-in set.",
        },
        categories: {
          type: "array",
          description: "The sections in order, as { key, label?, icon? }: key is what each emoji's category names, label the heading and the bar button's name (the built-in two and the full set's nine, EMOJI_GROUPS, take theirs from strings), icon a lucide name. Left out, the built-in Smileys & people and Symbols.",
        },
        emojiVersion: {
          type: "number",
          description: "The newest Unicode emoji version to list (15.1): an emoji whose version is higher is left out, recents too, since an OS whose emoji font is older draws it as a box. The web leaves out nothing unless it is given. The phone, when it is not given, takes a conservative guess from the ThemeProvider's os and osVersion (osEmojiVersion in core: iOS 18 lists up to 15.1, iOS 26 up to 16.0, an unknown version up to 13.0), which an app that knows better overrides.",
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
        classNames: {
          type: "object",
          description:
            "Classes per part the picker draws inside its parts, merged over each one's own: an object keyed by slot (emoji-picker-group, emoji-picker-heading, emoji-picker-grid, emoji-picker-emoji, emoji-picker-emoji-image, emoji-picker-tone-mark, emoji-picker-tones, emoji-picker-tones-option). The parts the app places (search, categories, list…) take their own className. On the phone, through Uniwind.",
        },
        strings: { type: "object", description: "This picker's built-in text (the search's name, the headings, the empty and loading lines, the tone names, an emoji's tones and its name when it has them, how many matched) over the tree's and the English defaults." },
      },
    },
    search: {
      slot: "emoji-picker-search",
      element: "div",
      description: "The search field: a magnifier and a pill-shaped input. It narrows the list to the emoji whose name, keywords or shortcodes hold what is typed (case ignored, a leading or trailing : left off, so :+1: finds thumbs up), and says politely how many matched. On the web ArrowDown moves into the grid. Draws nothing when the picker is not searchable.",
      props: {
        placeholder: { type: "string", description: "What the empty field says and its accessible name. Default: the built-in \"Search emoji\"." },
        className: { type: "string", description: "Classes over the input, merged over its own." },
      },
    },
    categories: {
      slot: "emoji-picker-categories",
      element: "div",
      description: "The bar of one icon button per section (Frequently used, Smileys & people, Symbols; the full set's nine groups). A press scrolls the list to the section and lights the button; the button of the section on show is lit as the list scrolls. Each is named by its section's heading.",
      props: {
        className: { type: "string", description: "Classes over the bar, merged over its own." },
      },
    },
    list: {
      slot: "emoji-picker-list",
      element: "div",
      description: "The scrolling area: each section is a group named by its heading, over a grid of eight emoji to a row. Each emoji is a button named by its name (\"thumbs up\"). An emoji that comes in skin tones carries a small triangle in its bottom end corner (emoji-picker-tone-mark, hidden from screen readers) and says so in its name (\"thumbs up, has skin tones\"); a long press on it, a right-click, or Shift+F10 or the context-menu key opens its tones: a strip (emoji-picker-tones) above it, below where there is no room, inside the panel, of the emoji in the six tones (emoji-picker-tones-option), the current tone lit. Picking one reports it (onEmojiSelect) and makes its tone the picker's (onSkinToneChange); Esc, Tab, a press outside or scrolling the list closes it. A plain click, Enter or Space still picks the emoji in the current tone. On the web the grid is one tab stop with the arrow keys over it, and the first twelve rows are drawn at once: a section past them keeps its rows' height and draws its emoji when the list scrolls near it, a category jumps to it or the keys reach it. On the phone it is a virtualised list of headings and rows. Draws nothing while nothing matches the search.",
      props: {
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    skinTone: {
      slot: "emoji-picker-skin-tone",
      element: "div",
      description: "A separate tone chooser, for an app that wants one beside the grid's own (a long press on a marked emoji opens its tones, which is the recommended way): a radio group of six buttons, a raised hand in each tone (the default yellow, then light to dark), named by its tone. The chosen one is lit. On the web it is one tab stop and the arrow keys move and choose. Choosing sets the picker's skinTone and calls onSkinToneChange.",
      props: {
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    preview: {
      slot: "emoji-picker-preview",
      element: "div",
      description: "The footer that names the active emoji: the one under the pointer (on the phone, the one last pressed down on), else the grid's tab stop, the first to start. It draws the glyph in the picker's tone, the name and the first shortcode (:thumbsup:), over a hairline. Hidden from screen readers, which hear the name on each emoji. Draws nothing while nothing is listed.",
      props: {
        className: { type: "string", description: "Classes over the footer, merged over its own." },
      },
    },
    loading: {
      slot: "emoji-picker-loading",
      element: "div",
      description: "What the panel says while a lazy set (emojis as a loader) loads; the list, the bar and the empty line draw nothing meanwhile, and the panel is aria-busy. Draws nothing once the set is in, or when it was given whole.",
      props: {
        children: { type: "node", description: "What it says. Default: the built-in \"Loading emoji…\"." },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
    empty: {
      slot: "emoji-picker-empty",
      element: "div",
      description: "What the panel says while nothing matches the search. Draws nothing while something does, or while a lazy set loads.",
      props: {
        children: { type: "node", description: "What it says. Default: the built-in \"No emoji found\"." },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "The kit's own parts (no library): a labelled group holding a search input, a bar of buttons, a tone chooser, a scrolling list of sections whose emoji are buttons in a roving tab stop (the first twelve rows drawn at once, the rest as they come near) and a footer; an emoji's tones are the kit's Popover (bare, hung from the emoji, its collision boundary the panel) holding a menu of radio items, drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/emoji-picker.ts). The emoji set, the search, the sections and the grid's key steps are core's (packages/core/src/emoji.ts); the full set is core's opt-in entry (packages/core/src/emoji-data.ts, from emojibase-data)",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerSkinTone, EmojiPickerList, EmojiPickerPreview, EmojiPickerLoading, EmojiPickerEmpty } from \"@antfabric/ui-react\"",
      notes: [
        "Put the panel in a Popover with a bare PopoverContent (the panel is its own card): <PopoverContent bare><EmojiPicker onEmojiSelect={…} /></PopoverContent>. Radix moves focus to the search field when the panel opens; close the popover from onEmojiSelect.",
        "The kit stores nothing: pass recent (the glyphs the person used last) and add the picked emoji to it from onEmojiSelect.",
        "ContextMenuReactionMore (the + after a ContextMenu's quick reactions) opens the picker: the app handles its onSelect by opening a Popover that holds an EmojiPicker, and reacts through onEmojiSelect.",
        "The search matches an emoji's name, keywords and shortcodes, case ignored, with a leading or trailing : left off (:+1 and thumbs both find 👍️); the names are Unicode's short names (\"thumbs up\"), the full set's shortcodes iamcal's (Slack's). The count of matches is said once, politely, when the typing pauses.",
        "The full set: emojis={() => import(\"@antfabric/ui-core/emoji-data\").then((m) => m.EMOJI_FULL)} with categories={EMOJI_GROUPS}, imported from the root of @antfabric/ui-core (a static import of the data entry would bundle the data). The loader keeps the data (about 190 KB of source) out of the app's first bundle; EmojiPickerLoading shows until it is in. The data is bundled, never fetched: the kit makes no network request.",
        "Skin tone, as phone keyboards do it: an emoji that comes in tones (EmojiItem.tones or skins; never a custom emoji) is marked in its corner, and a long press on it (450 ms, with a finger or the mouse's main button), a right-click, or Shift+F10 or the context-menu key on the focused emoji opens a strip of it in each tone. With the mouse, holding and letting go over a tone picks it too. The pick is reported through onEmojiSelect in that tone, and the tone becomes the picker's for every emoji (onSkinToneChange first). The picker keeps the choice unless the app passes skinTone and onSkinToneChange to remember it. Each glyph is the data's own (emojibase's skins).",
        "EmojiPickerSkinTone, a row of six raised hands, is still there for an app that wants a separate chooser; it and the emoji's tones set the same skinTone.",
        "An emoji's tones open in the root's overlay host (a Popover, portalled, at the popover layer; in place under portal={false}), above the emoji or below it where the panel has no room above, and fade in as a popover does (none under reduced motion).",
        "emojiVersion leaves out emoji newer than a Unicode version. The web filters nothing unless it is given: a browser's emoji font is the system's, and only the app can judge it.",
      ],
      keyboard: [
        { keys: "ArrowDown (in the search field)", action: "Moves into the grid, onto its tab stop" },
        { keys: "ArrowLeft / ArrowRight", action: "Moves to the previous / next emoji (the other way in right-to-left), on into the next section" },
        { keys: "ArrowUp / ArrowDown", action: "Moves a row up / down, keeping the column, into the neighbouring section at its edge" },
        { keys: "Home / End", action: "The first / last emoji of the row" },
        { keys: "Ctrl+Home / Ctrl+End", action: "The first / last emoji of the grid" },
        { keys: "Enter / Space", action: "Picks the focused emoji" },
        { keys: "Shift+F10 / ContextMenu", action: "Opens the focused emoji's tones, when it comes in skin tones (marked in its corner); focus moves to the current tone" },
        { keys: "ArrowLeft / ArrowRight (in an emoji's tones)", action: "Moves to the previous / next tone (ArrowUp and ArrowDown too; Home and End the first and last)" },
        { keys: "Enter / Space (in an emoji's tones)", action: "Picks the emoji in that tone, makes it the picker's tone and closes the strip" },
        { keys: "Escape / Tab (in an emoji's tones)", action: "Closes the strip, focus back on the emoji" },
        { keys: "ArrowLeft / ArrowRight (in the tone chooser)", action: "Moves to and chooses the previous / next tone" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerSkinTone, EmojiPickerList, EmojiPickerPreview, EmojiPickerLoading, EmojiPickerEmpty } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "ready",
      base: "The kit's own parts, drawn with Uniwind from the same spec (packages/core/src/variants/overlays/emoji-picker.ts) and the sheet's classes (emojiPickerSheet): a 260pt panel (1.2's), a pill search field, and a virtualised list (FlatList) of headings and rows of eight Pressable emoji; with open, the host's bottom sheet over a scrim (ThemeProvider portalHost), in place when there is no host",
      import: "import { EmojiPicker, EmojiPickerSearch, EmojiPickerCategories, EmojiPickerSkinTone, EmojiPickerList, EmojiPickerPreview, EmojiPickerLoading, EmojiPickerEmpty } from \"@antfabric/ui-react-native\"",
      notes: [
        "With open the picker is a bottom sheet: Liquid Glass on iOS 26 as the context menu's was, a grabber, an optional title with a close button, and a search field that rises above the keyboard. A screen reader starts at the title (else the grabber).",
        "The scrim, the grabber, the close button, the screen reader's escape gesture and Android's back button dismiss the sheet (onOpenChange(false)); the app sets open. Without open the panel is drawn where the app puts it, as 1.2 drew it under the reactions.",
        "Each emoji is a button named by its name; the grid is eight to a row, each cell a 44pt tall touch target (1.2's were bare text), and the list scrolls inside the panel. The list is a FlatList of headings and rows, so the full set mounts only the rows near the view; a category scrolls to its heading's row.",
        "emojiVersion defaults to a conservative guess from the ThemeProvider's os and osVersion (osEmojiVersion: iOS 18 lists up to Emoji 15.1, iOS 26 up to 16.0, Android and an unknown version up to 13.0), so the full set shows no box for an emoji the OS cannot draw. Pass it to override.",
        "The glyph is the h1 type role (26 on the web and desktop, 28 here): 1.2 drew 26 on the phone and no role is 26 there.",
        "Skin tones: an emoji that comes in them is marked in its corner, and a long press on it (React Native's, 500 ms) opens a strip of it in each tone over the panel, above the emoji or below it where there is no room, popping in (none under Reduce Motion). A tap on a tone picks it; a tap outside the strip, Android's back and the screen reader's escape gesture close it. Screen readers get the long press as the emoji's \"Skin tone\" action, and move into the strip and back to the emoji. Holding and sliding onto a tone is not offered: the list scrolls under a moving finger, so a tone is picked with a second tap.",
        "A custom emoji's picture is an Image the glyph's size (28pt), contained; React Native draws PNG, JPEG, GIF and WebP pictures, not SVG.",
      ],
      gestures: [
        { gesture: "Tap an emoji", action: "Picks it (onEmojiSelect), in the current tone" },
        { gesture: "Long press an emoji marked in its corner", action: "Opens its tones: the emoji in each of the six tones" },
        { gesture: "Tap a tone in an emoji's tones", action: "Picks the emoji in that tone and makes it the picker's (onSkinToneChange, then onEmojiSelect)" },
        { gesture: "Tap outside an emoji's tones", action: "Closes them" },
        { gesture: "Tap a category", action: "Scrolls the list to its section" },
        { gesture: "Tap a tone", action: "Chooses it (onSkinToneChange)" },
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
      "An emoji that comes in skin tones is named for it (\"thumbs up, has skin tones\"); its corner mark is hidden. On the web its tones are a menu named \"Skin tones for thumbs up\" (aria-orientation horizontal) of six menuitemradio buttons named by tone, the current one checked: focus moves to it when the strip opens, the arrow keys move, Enter or Space picks, Escape and Tab close it and focus goes back to the emoji. On the phone the strip is a radio group with the same names, modal to VoiceOver (the escape gesture closes it), reached by the emoji's \"Skin tone\" action.",
      "The tone chooser is a radio group named \"Skin tone\", each option named by its tone (\"Medium skin tone\"); the footer (EmojiPickerPreview) is hidden from screen readers, which hear the same name on each emoji. While a lazy set loads the panel is aria-busy and says \"Loading emoji…\".",
      "The phone's sheet is modal to a screen reader (accessibilityViewIsModal), starts the reader at its title, and can be dismissed by the escape gesture, Back and the grabber, so it is never a trap.",
    ],
  },
  examples: [
    {
      name: "Reacting to a message",
      description: "Kenji's release-train message in #platform-eng: the picker an app opens from the + after its quick reactions. The person's three latest reactions (👍️ 🎉 👀) are the recents, listed first. The emoji that come in skin tones (👍️ and the hands) carry a small mark in their corner: a long press, a right-click or Shift+F10 on one opens it in each tone, and the tone picked becomes the picker's.",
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
      description: "The person picked medium-dark in an emoji's tones: the hands (👋 👍️ 👎️ 👏 🙌 🙏 💪) are drawn, marked and reported in it.",
      props: { skinTone: "medium-dark", recent: ["👍️", "🙏", "👏"] },
      width: 300,
    },
    {
      name: "Full set",
      description: "The full Unicode set (EMOJI_FULL, about 1,900 emoji) in its nine groups (EMOJI_GROUPS), with the person's recents first and a footer naming the emoji under the pointer. The list draws its first rows at once and each further group as it scrolls near.",
      props: { ...FULL_SET, children: fullPanel },
      width: 300,
    },
    {
      name: "Shortcode search",
      description: "The search reads shortcodes as well as names: :+1, +1 and thumbs all find 👍️, and :tada: finds 🎉 (a leading or trailing : is left off). The footer shows each emoji's first shortcode, here thumbs up's :+1:.",
      props: { ...FULL_SET, recent: ["👍️", "🎉"], children: [part("search", { placeholder: "Search, or type :tada:" }), part("list"), part("empty"), part("preview")] },
      width: 300,
    },
    {
      name: "Skin tone chooser",
      description: "EmojiPickerSkinTone under the search, for an app that wants a separate row of tones besides the grid's own: the person chose medium, and the hands (👋 👍️ 👏 🙏) are drawn and reported in it. The picker keeps the choice; an app that remembers it passes skinTone and onSkinToneChange.",
      props: { skinTone: "medium", recent: ["👍️", "🙏", "👏"], children: [part("search"), part("skinTone"), part("list"), part("empty")] },
      width: 300,
    },
    {
      name: "Custom emoji",
      description: "A workspace's own emoji, each a picture with a name, in a Custom section ahead of the built-in two: the app adds them to emojis with image and their :shortcode: as emoji, which is what a pick reports. :shipit: is the latest recent, and the footer names it.",
      props: { ...CUSTOM_SET, recent: [":shipit:", "👍️"], children: fullPanel },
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
        { name: "default", props: { skinTone: "default", recent: ["👍️", "🙏", "👏"] } },
        { name: "light", props: { skinTone: "light", recent: ["👍️", "🙏", "👏"] } },
        { name: "dark", props: { skinTone: "dark", recent: ["👍️", "🙏", "👏"] } },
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
      title: "Emoji newer than the OS",
      platforms: ["web", "desktop", "mobile"],
      handling: "An emoji whose version is above emojiVersion is left out of the list, the search and the recents, so no box is drawn for a glyph the OS's font lacks. The phone guesses the version from the OS when it is not given (conservatively: only the major version is known, so iOS 18 reads 15.1 although 18.4 draws 16.0); the web lists everything unless the app passes it. Here five faces from Emoji 13.0 to 16.0 with emojiVersion 14: two are listed.",
      example: { name: "emojiVersion 14", props: { emojis: BY_VERSION, categories: EMOJI_GROUPS.slice(0, 1), recent: [], emojiVersion: 14, children: sections }, width: 300 },
    },
    {
      title: "Lazy data",
      platforms: ["web", "desktop", "mobile"],
      handling: "emojis as a loader (() => import(\"@antfabric/ui-core/emoji-data\").then((m) => m.EMOJI_FULL)) is called once, after the first render: until it settles EmojiPickerLoading says \"Loading emoji…\", the panel is aria-busy, and the list, the bar and the empty line draw nothing. A server render draws that loading state. A loader that fails leaves the set empty, so the empty line shows. A new function on a later render (an inline arrow) is not called again.",
      example: {
        name: "Loading the full set",
        props: { emojis: () => import("@antfabric/ui-core/emoji-data").then((m) => m.EMOJI_FULL), categories: EMOJI_GROUPS, recent: [], children: [part("search"), part("categories"), part("loading"), part("list"), part("empty")] },
        width: 300,
      },
    },
    {
      title: "Skin tones on the emoji",
      platforms: ["web", "desktop", "mobile"],
      handling:
        "Only an emoji that comes in tones (EmojiItem.tones or skins) is marked and opens them; a long press, a right-click or Shift+F10 on any other does nothing of its own (the browser's menu stays for a right-click), and a custom emoji (image) never takes a tone. The release that ends a long press does not also pick the emoji. One tone holds for every emoji, as on a phone keyboard: picking a tone for one draws every emoji that takes one in it. A recent stored in a tone (👍🏽) is listed as the app passed it, unmarked.",
    },
    {
      title: "Tones inside a Popover",
      platforms: ["web", "desktop"],
      handling:
        "An emoji's tones are a popover of their own, over the picker's: Escape closes only the tones (the top layer first), and a press elsewhere in the picker closes the tones and leaves the picker open. They open above the emoji, inside the panel's bounds, and below it where the panel has no room above; scrolling the list closes them.",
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
  flows: [
    {
      id: "skin-tone-on-emoji",
      title: "Choosing a skin tone on the emoji",
      description: "As on a phone keyboard: a long press on a marked emoji opens it in each tone, and the tone picked is reported with the emoji and becomes the picker's.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        { kind: "data", title: "The app passes the person's tone and recents", code: "<EmojiPicker skinTone={tone} onSkinToneChange={setTone} recent={recent} onEmojiSelect={react} />" },
        { kind: "trigger", title: "Long press on 👍️, marked in its corner", detail: "Or press and hold or right-click with a mouse, or Shift+F10 on the focused emoji.", platforms: ["web", "desktop"] },
        { kind: "trigger", title: "Long press on 👍️, marked in its corner", detail: "Or the emoji's Skin tone action with a screen reader.", platforms: ["mobile"] },
        { kind: "motion", title: "Its tones open above it", detail: "The emoji in the six tones, the current one lit; focus moves to it.", enter: "fade", platforms: ["web", "desktop"] },
        { kind: "motion", title: "Its tones pop in above it", detail: "The emoji in the six tones, the current one lit.", enter: "pop", platforms: ["mobile"] },
        { kind: "trigger", title: "Picks medium" },
        { kind: "event", title: "The tone, then the emoji in it", code: 'onSkinToneChange("medium"); onEmojiSelect("👍🏽")' },
        { kind: "state", title: "The app keeps the tone and reacts", code: 'setTone("medium"); react("👍🏽")' },
        { kind: "result", title: "Every hand in the grid is drawn in medium" },
      ],
      replay: [
        { step: 0, props: { skinTone: "default", recent: ["👍️", "🙏", "👏"] }, hold: 1600 },
        { step: 8, props: { skinTone: "medium", recent: ["👍️", "🙏", "👏"] }, hold: 1600 },
      ],
      width: 300,
    },
  ],
};

export default docs;
