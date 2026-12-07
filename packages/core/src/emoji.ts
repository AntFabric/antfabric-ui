/**
 * What an EmojiPicker draws and how it moves: a small built-in set of emoji with names and categories, the search over it, the sections the
 * picker lists, the skin tone and the arrow keys' step over a grid. Plain data and pure functions, no dependency (the loading of a lazy set is
 * `useEmojiSource`, in `emoji-source.ts`, so the data entry never reaches React): an app passes its own set (`emojis`, `categories`) and its own
 * recents (`recent`); the kit stores nothing. The full Unicode set, with shortcodes and skin-tone glyphs,
 * is the opt-in entry `@antfabric/ui-core/emoji-data` (`EMOJI_FULL`, `EMOJI_GROUPS`), from emojibase-data. Every glyph the kit ships is
 * emojibase's own string, U+FE0F included, so a reaction from the kit and one from any other emojibase app are the same string.
 */
import type { ComposerSuggestion } from "./chat-items";
import type { IconName } from "./items";

/** A skin tone applied to the emoji that take one (hands). `default` is the yellow, unmodified glyph. */
export type EmojiSkinTone = "default" | "light" | "medium-light" | "medium" | "medium-dark" | "dark";

/** The six tones, in the order a tone chooser lists them (lightest after the default). */
export const EMOJI_SKIN_TONES: readonly EmojiSkinTone[] = ["default", "light", "medium-light", "medium", "medium-dark", "dark"];

/** One emoji of a set. */
export interface EmojiItem {
  /** The glyph (`"👍️"`). It is what `onEmojiSelect` reports (with the skin tone applied where the emoji takes one). */
  emoji: string;
  /** Its name in plain words (`"thumbs up"`): the search matches it and a screen reader reads it. */
  name: string;
  /** The key of the `EmojiCategory` it is listed under. */
  category: string;
  /** More words the search matches (`["lgtm", "approve"]`), never shown. */
  keywords?: readonly string[];
  /** The emoji takes a skin tone (a hand or a person). */
  tones?: boolean;
  /** Its shortcodes without colons (`["+1", "thumbsup"]`): the search matches them, and the Composer's `:` list shows the first. */
  shortcodes?: readonly string[];
  /** The Unicode emoji version it arrived in (`13.1`): an OS whose emoji font is older draws it as a box, so a picker can leave it out. */
  version?: number;
  /** Its glyph in each skin tone, as the data spells it (`light: "👍🏻"`). An emoji with `tones` and no `skins` is toned by `toneEmoji`. */
  skins?: Readonly<Partial<Record<Exclude<EmojiSkinTone, "default">, string>>>;
  /**
   * A custom emoji's picture (a URL): a workspace's own emoji, drawn as an image in the glyph's place, named by `name`. Its `emoji` is then its
   * `:shortcode:` (`":shipit:"`), which is what the picker reports and what a reaction stores; it takes no skin tone.
   */
  image?: string;
}

/** A group of emoji in the list, with the button in the category bar that jumps to it. */
export interface EmojiCategory {
  /** What `EmojiItem.category` names, and the key of the section. */
  key: string;
  /** The section's heading and the bar button's name. A built-in category takes it from the picker's strings when it is left out. */
  label?: string;
  /** The bar button's glyph: a lucide name or the icon component. */
  icon?: IconName;
}

/** What a picker's `emojis` takes: a set, or a function that loads one (`() => import('@antfabric/ui-core/emoji-data').then((m) => m.EMOJI_FULL)`). */
export type EmojiSource = readonly EmojiItem[] | (() => Promise<readonly EmojiItem[]>);

/**
 * The newest Unicode emoji version an OS's own emoji font is known to draw, for a picker that leaves newer emoji out (they would draw as a
 * box). Deliberately conservative: only the major version is known here, so a point release that added emoji does not count (iOS 17.4 added
 * Emoji 15.1 and iOS 18.4 Emoji 16.0, so iOS 17 reads 15.0 and iOS 18 15.1). Below the table, or with no version (Android, where the font
 * also depends on the device maker and on Google Play's font updates), it reads 13.0. An app that knows better passes `emojiVersion`.
 */
export function osEmojiVersion(os: "ios" | "android", osVersion?: number): number {
  if (osVersion === undefined) return 13;
  const table: readonly (readonly [number, number])[] =
    os === "ios"
      ? [
          [26, 16],
          [18, 15.1],
          [17, 15],
          [16, 14],
          [15, 13.1],
          [14, 12.1],
        ]
      : [
          [16, 16],
          [15, 15.1],
          [14, 15],
          [13, 14],
          [12, 13.1],
        ];
  for (const [version, emoji] of table) if (osVersion >= version) return emoji;
  return os === "ios" ? 12 : 13;
}

/** The categories the built-in set uses, in order. The heading and the button's name are the picker's strings (`smileys`, `symbols`). */
export const EMOJI_CATEGORIES: readonly EmojiCategory[] = [
  { key: "smileys", icon: "smile" },
  { key: "symbols", icon: "sparkles" },
];

/**
 * The nine groups of the full set (`@antfabric/ui-core/emoji-data`'s `EMOJI_FULL`), in emojibase's order (its Component group left out), each with
 * its bar icon; each heading is the picker's string of the same key. In the root, beside the built-in set's, so an app that loads the full set
 * lazily (`emojis={() => import('@antfabric/ui-core/emoji-data').then((m) => m.EMOJI_FULL)}`) passes `categories={EMOJI_GROUPS}` without
 * importing the data; `./emoji-data` exports the same list.
 */
export const EMOJI_GROUPS: readonly EmojiCategory[] = [
  { key: "smileysEmotion", icon: "smile" },
  { key: "peopleBody", icon: "hand" },
  { key: "animalsNature", icon: "paw-print" },
  { key: "foodDrink", icon: "apple" },
  { key: "travelPlaces", icon: "plane" },
  { key: "activities", icon: "volleyball" },
  { key: "objects", icon: "lightbulb" },
  { key: "symbols", icon: "heart" },
  { key: "flags", icon: "flag" },
];

/** The key and icon of the section the app's `recent` emoji fill, ahead of the others. */
export const EMOJI_FREQUENT: EmojiCategory = { key: "frequent", icon: "clock" };

const e = (emoji: string, name: string, category: string, extra: Pick<EmojiItem, "keywords" | "tones"> = {}): EmojiItem => ({ emoji, name, category, ...extra });
const face = (emoji: string, name: string, keywords?: string[]) => e(emoji, name, "smileys", keywords ? { keywords } : {});
const hand = (emoji: string, name: string, keywords?: string[]) => e(emoji, name, "smileys", { tones: true, ...(keywords ? { keywords } : {}) });
const sym = (emoji: string, name: string, keywords?: string[]) => e(emoji, name, "symbols", keywords ? { keywords } : {});

/** A modest built-in set: the faces and hands a chat reaches for, and the marks that say done, hot, shipped or away. Names are Unicode's short names. */
export const EMOJI: readonly EmojiItem[] = [
  face("😀", "grinning face"),
  face("😃", "grinning face with big eyes"),
  face("😄", "grinning face with smiling eyes"),
  face("😁", "beaming face with smiling eyes"),
  face("😆", "grinning squinting face"),
  face("🥹", "face holding back tears", ["touched", "grateful"]),
  face("😅", "grinning face with sweat", ["relief", "phew"]),
  face("🤣", "rolling on the floor laughing", ["lol", "haha"]),
  face("😂", "face with tears of joy", ["lol", "haha"]),
  face("🙂", "slightly smiling face"),
  face("🙃", "upside-down face"),
  face("😉", "winking face"),
  face("😊", "smiling face with smiling eyes"),
  face("😇", "smiling face with halo"),
  face("🥰", "smiling face with hearts"),
  face("😍", "smiling face with heart-eyes"),
  face("🤩", "star-struck", ["wow"]),
  face("😘", "face blowing a kiss"),
  face("😋", "face savoring food", ["yum"]),
  face("😜", "winking face with tongue"),
  face("🤗", "smiling face with open hands", ["hug"]),
  face("🤔", "thinking face", ["hmm", "unsure"]),
  face("😐️", "neutral face"),
  face("🙄", "face with rolling eyes", ["eyeroll"]),
  face("😏", "smirking face"),
  face("😌", "relieved face"),
  face("😴", "sleeping face", ["tired", "zzz"]),
  face("😎", "smiling face with sunglasses", ["cool"]),
  face("🤓", "nerd face"),
  face("🥳", "partying face", ["celebrate", "birthday"]),
  face("😕", "confused face"),
  face("😮", "face with open mouth", ["surprised"]),
  face("🥺", "pleading face", ["please"]),
  face("😢", "crying face", ["sad"]),
  face("😭", "loudly crying face", ["sob"]),
  face("😤", "face with steam from nose"),
  face("😡", "enraged face", ["angry"]),
  face("🤯", "exploding head", ["mind blown"]),
  face("😳", "flushed face"),
  face("😱", "face screaming in fear", ["shock"]),
  face("🤒", "face with thermometer", ["sick", "ill"]),
  hand("👋", "waving hand", ["hello", "bye"]),
  hand("👍️", "thumbs up", ["lgtm", "yes", "approve"]),
  hand("👎️", "thumbs down", ["no", "disapprove"]),
  hand("👏", "clapping hands", ["applause", "bravo"]),
  hand("🙌", "raising hands", ["hooray", "praise"]),
  hand("🙏", "folded hands", ["thanks", "please", "pray"]),
  hand("💪", "flexed biceps", ["strong"]),
  sym("❤️", "red heart", ["love"]),
  sym("🧡", "orange heart"),
  sym("💛", "yellow heart"),
  sym("💚", "green heart"),
  sym("💙", "blue heart"),
  sym("💜", "purple heart"),
  sym("🔥", "fire", ["hot", "lit"]),
  sym("✨️", "sparkles", ["new", "shiny"]),
  sym("🎉", "party popper", ["celebrate", "congrats", "tada"]),
  sym("✅️", "check mark button", ["done", "complete", "yes"]),
  sym("❌️", "cross mark", ["no", "wrong"]),
  sym("⚠️", "warning", ["careful", "caution"]),
  sym("💯", "hundred points", ["perfect"]),
  sym("🚀", "rocket", ["ship", "launch"]),
  sym("👀", "eyes", ["looking", "seen", "watching"]),
  sym("💡", "light bulb", ["idea"]),
  sym("🐛", "bug", ["defect"]),
  sym("⭐️", "star"),
  sym("📌", "pushpin", ["pin"]),
  sym("🔒️", "locked", ["secure", "private"]),
  sym("☕️", "hot beverage", ["coffee", "tea", "break"]),
  sym("🗓️", "calendar", ["meeting", "schedule"]),
  sym("🎧️", "headphone", ["focus", "music"]),
  sym("🏠️", "house", ["home", "remote"]),
  sym("🌴", "palm tree", ["vacation", "holiday", "away"]),
  sym("🚌", "bus", ["commute", "travel"]),
];

/** The Unicode modifier (Fitzpatrick) for a tone, or nothing for `default`. */
const MODIFIER: Record<EmojiSkinTone, string> = {
  default: "",
  light: "\u{1F3FB}",
  "medium-light": "\u{1F3FC}",
  medium: "\u{1F3FD}",
  "medium-dark": "\u{1F3FE}",
  dark: "\u{1F3FF}",
};

/** The emoji in a skin tone: the modifier goes after its first character (before a variation selector). An emoji that takes no tone is returned as it is. */
export function toneEmoji(emoji: string, tone: EmojiSkinTone = "default", takesTone = true): string {
  const modifier = MODIFIER[tone];
  if (!modifier || !takesTone) return emoji;
  const [first = "", ...rest] = Array.from(emoji.replace(/️/g, ""));
  return first + modifier + rest.join("");
}

/** The emoji in a skin tone: the data's own toned glyph (`skins`) when it has one, else `toneEmoji`; `default` (or an emoji that takes none) as it is. */
export function emojiInTone(item: EmojiItem, tone: EmojiSkinTone = "default"): string {
  if (tone === "default") return item.emoji;
  return item.skins?.[tone] ?? (item.skins ? item.emoji : toneEmoji(item.emoji, tone, !!item.tones));
}

/**
 * Whether an emoji comes in skin tones (`tones`, or toned glyphs in `skins`): the picker marks it and opens its tones on a long press. A custom
 * emoji (`image`) never does.
 */
export function emojiTakesTone(item: EmojiItem): boolean {
  return !item.image && (item.tones === true || item.skins !== undefined);
}

/** The emoji a skin-tone chooser draws each tone with: raised hand, in emojibase's own glyphs. */
export const EMOJI_TONE_SAMPLE: EmojiItem = {
  emoji: "✋️",
  name: "raised hand",
  category: "peopleBody",
  tones: true,
  skins: { light: "✋🏻", "medium-light": "✋🏼", medium: "✋🏽", "medium-dark": "✋🏾", dark: "✋🏿" },
};

/** What a person typed, as the search reads it: lower case, the spaces at the ends and a `:` before or after it (`:thumbs`, `:+1:`) left off. */
const searchWords = (query: string) =>
  query
    .trim()
    .toLowerCase()
    .replace(/^:+|:+$/g, "");

/** Whether an emoji's name, keywords or shortcodes hold the words a person typed (case, spaces at the ends and a leading or trailing `:` ignored), or it is the glyph itself. */
export function matchEmoji(item: EmojiItem, query: string): boolean {
  const q = searchWords(query);
  if (!q) return true;
  return item.emoji === query.trim() || item.name.toLowerCase().includes(q) || (item.keywords ?? []).some((k) => k.toLowerCase().includes(q)) || (item.shortcodes ?? []).some((c) => c.includes(q));
}

/**
 * The emoji that match what was typed, best first: a shortcode that is the query, then a shortcode that starts with it, a name that starts
 * with it (or has a word that does), a name that holds it, then a keyword; the set's order within each. `limit` (default 8) caps the list.
 */
export function searchEmoji(query: string, emojis: readonly EmojiItem[], { limit = 8 }: { limit?: number } = {}): EmojiItem[] {
  const q = searchWords(query);
  if (!q) return [];
  const rank = (item: EmojiItem): number => {
    const codes = item.shortcodes ?? [];
    if (codes.includes(q)) return 0;
    if (codes.some((c) => c.startsWith(q))) return 1;
    const name = item.name.toLowerCase();
    if (name.startsWith(q) || name.split(/[\s:-]+/).some((w) => w.startsWith(q))) return 2;
    if (name.includes(q) || codes.some((c) => c.includes(q))) return 3;
    if ((item.keywords ?? []).some((k) => k.toLowerCase().includes(q))) return 4;
    return -1;
  };
  return emojis
    .map((item, i) => ({ item, i, r: rank(item) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.item);
}

/**
 * The Composer's `:` rows for emoji (`searchEmoji`'s result): the glyph (in `tone`), the name, and the first shortcode as the detail
 * (`:tada:`). Picking a row puts the glyph in the draft, never the shortcode.
 */
export function emojiSuggestions(emojis: readonly EmojiItem[], tone: EmojiSkinTone = "default"): ComposerSuggestion[] {
  return emojis.map((item) => {
    const code = item.shortcodes?.[0];
    const glyph = emojiInTone(item, tone);
    return { key: code ?? item.emoji, label: item.name, emoji: glyph, insert: glyph, ...(code ? { detail: `:${code}:` } : {}) };
  });
}

/** Each shortcode of a set, to its emoji (the first emoji to claim a code keeps it). */
export function emojiByShortcode(emojis: readonly EmojiItem[]): ReadonlyMap<string, EmojiItem> {
  const out = new Map<string, EmojiItem>();
  for (const item of emojis) for (const code of item.shortcodes ?? []) if (!out.has(code)) out.set(code, item);
  return out;
}

/** The shortcodes `replaceShortcodes` reads: a run of letters, digits, `_`, `+` and `-` between colons. */
const SHORTCODE = /:([a-z0-9_+-]+):/g;

/** The text with each complete `:shortcode:` the set knows turned into its glyph (in `tone`); one it does not know is left as it is. */
export function replaceShortcodes(text: string, emojis: readonly EmojiItem[] | ReadonlyMap<string, EmojiItem>, tone: EmojiSkinTone = "default"): string {
  const byCode = emojis instanceof Map ? emojis : emojiByShortcode(emojis as readonly EmojiItem[]);
  return text.replace(SHORTCODE, (all, code: string) => {
    const item = byCode.get(code);
    return item ? emojiInTone(item, tone) : all;
  });
}

/** One heading and the emoji under it, as the picker lists them. */
export interface EmojiSection {
  key: string;
  /** The category's own label; undefined for a built-in category (and the frequent one), whose heading is the picker's string. */
  label?: string;
  icon?: IconName;
  emojis: EmojiItem[];
}

export interface EmojiSectionsOptions {
  emojis: readonly EmojiItem[];
  categories: readonly EmojiCategory[];
  /** The emoji the app lists first (its recents), as glyphs. One the set does not hold is listed under its own glyph as its name. */
  recent?: readonly string[];
  /** What the search field holds: the sections keep the emoji that match, and the recents are left out (a search is over the set). */
  query?: string;
  /** The newest Unicode emoji version to list: an emoji whose `version` is higher is left out (a recent too). Left out, nothing is. */
  emojiVersion?: number;
}

/**
 * The sections the picker lists, in order: the recents (when the app has any and nothing is searched), then each category with its emoji in the
 * set's order. A section with nothing in it is left out, so no heading stands over an empty grid.
 */
export function emojiSections({ emojis, categories, recent = [], query = "", emojiVersion }: EmojiSectionsOptions): EmojiSection[] {
  const searching = query.trim() !== "";
  const fits = (item: EmojiItem) => emojiVersion === undefined || item.version === undefined || item.version <= emojiVersion;
  const out: EmojiSection[] = [];
  if (!searching && recent.length) {
    const byGlyph = new Map(emojis.map((item) => [item.emoji, item]));
    const seen = new Set<string>();
    const list: EmojiItem[] = [];
    for (const glyph of recent) {
      if (seen.has(glyph)) continue;
      seen.add(glyph);
      const item = byGlyph.get(glyph) ?? { emoji: glyph, name: glyph, category: EMOJI_FREQUENT.key };
      if (fits(item)) list.push(item);
    }
    if (list.length) out.push({ key: EMOJI_FREQUENT.key, icon: EMOJI_FREQUENT.icon, emojis: list });
  }
  for (const category of categories) {
    const list = emojis.filter((item) => item.category === category.key && fits(item) && matchEmoji(item, query));
    if (list.length) out.push({ key: category.key, label: category.label, icon: category.icon, emojis: list });
  }
  return out;
}

/** A key that moves the focus over the grid. */
export type EmojiGridKey = "left" | "right" | "up" | "down" | "rowStart" | "rowEnd" | "first" | "last";

/**
 * Where an arrow key (or Home, End) takes the focus. `sizes` is how many emoji each section holds and `columns` how many a row of its grid
 * has; `from` and the result are indexes over all sections in order. Left and right run on through a section's end into the next; up and
 * down keep the column, land on the last emoji of a short row, and cross into the neighbouring section; at the ends the focus stays.
 */
export function emojiGridMove(sizes: readonly number[], columns: number, from: number, key: EmojiGridKey): number {
  const total = sizes.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  const starts: number[] = [];
  sizes.reduce((at, size) => (starts.push(at), at + size), 0);
  const at = Math.min(Math.max(from, 0), total - 1);
  let section = starts.length - 1;
  while (section > 0 && starts[section]! > at) section--;
  const start = starts[section]!;
  const size = sizes[section]!;
  const offset = at - start;
  const row = Math.floor(offset / columns);
  const column = offset % columns;
  switch (key) {
    case "left":
      return Math.max(at - 1, 0);
    case "right":
      return Math.min(at + 1, total - 1);
    case "rowStart":
      return start + row * columns;
    case "rowEnd":
      return Math.min(start + row * columns + columns - 1, start + size - 1);
    case "first":
      return 0;
    case "last":
      return total - 1;
    case "down": {
      const next = (row + 1) * columns;
      if (next < size) return start + Math.min(next + column, size - 1);
      if (section + 1 < sizes.length) return starts[section + 1]! + Math.min(column, sizes[section + 1]! - 1);
      return at;
    }
    case "up": {
      if (row > 0) return at - columns;
      if (section > 0) {
        const previous = sizes[section - 1]!;
        return starts[section - 1]! + Math.min(Math.floor((previous - 1) / columns) * columns + column, previous - 1);
      }
      return at;
    }
  }
}
