/**
 * What an EmojiPicker draws and how it moves: a small built-in set of emoji with names and categories, the search over it, the sections the
 * picker lists, the skin tone and the arrow keys' step over a grid. Plain data and pure functions, no dependency: an app passes its own set
 * (`emojis`, `categories`) and its own recents (`recent`); the kit stores nothing.
 */
import type { IconName } from "./items";

/** A skin tone applied to the emoji that take one (hands). `default` is the yellow, unmodified glyph. */
export type EmojiSkinTone = "default" | "light" | "medium-light" | "medium" | "medium-dark" | "dark";

/** One emoji of a set. */
export interface EmojiItem {
  /** The glyph (`"👍"`). It is what `onEmojiSelect` reports (with the skin tone applied where the emoji takes one). */
  emoji: string;
  /** Its name in plain words (`"thumbs up"`): the search matches it and a screen reader reads it. */
  name: string;
  /** The key of the `EmojiCategory` it is listed under. */
  category: string;
  /** More words the search matches (`["lgtm", "approve"]`), never shown. */
  keywords?: readonly string[];
  /** The emoji takes a skin tone (a hand or a person). */
  tones?: boolean;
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

/** The categories the built-in set uses, in order. The heading and the button's name are the picker's strings (`smileys`, `symbols`). */
export const EMOJI_CATEGORIES: readonly EmojiCategory[] = [
  { key: "smileys", icon: "smile" },
  { key: "symbols", icon: "sparkles" },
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
  face("😐", "neutral face"),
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
  hand("👍", "thumbs up", ["lgtm", "yes", "approve"]),
  hand("👎", "thumbs down", ["no", "disapprove"]),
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
  sym("✨", "sparkles", ["new", "shiny"]),
  sym("🎉", "party popper", ["celebrate", "congrats", "tada"]),
  sym("✅", "check mark button", ["done", "complete", "yes"]),
  sym("❌", "cross mark", ["no", "wrong"]),
  sym("⚠️", "warning", ["careful", "caution"]),
  sym("💯", "hundred points", ["perfect"]),
  sym("🚀", "rocket", ["ship", "launch"]),
  sym("👀", "eyes", ["looking", "seen", "watching"]),
  sym("💡", "light bulb", ["idea"]),
  sym("🐛", "bug", ["defect"]),
  sym("⭐", "star"),
  sym("📌", "pushpin", ["pin"]),
  sym("🔒", "locked", ["secure", "private"]),
  sym("☕", "hot beverage", ["coffee", "tea", "break"]),
  sym("🗓️", "calendar", ["meeting", "schedule"]),
  sym("🎧", "headphone", ["focus", "music"]),
  sym("🏠", "house", ["home", "remote"]),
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

/** Whether an emoji's name or keywords hold the words a person typed (case and spaces at the ends ignored), or it is the glyph itself. */
export function matchEmoji(item: EmojiItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return item.emoji === q || item.name.toLowerCase().includes(q) || (item.keywords ?? []).some((k) => k.toLowerCase().includes(q));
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
}

/**
 * The sections the picker lists, in order: the recents (when the app has any and nothing is searched), then each category with its emoji in the
 * set's order. A section with nothing in it is left out, so no heading stands over an empty grid.
 */
export function emojiSections({ emojis, categories, recent = [], query = "" }: EmojiSectionsOptions): EmojiSection[] {
  const searching = query.trim() !== "";
  const out: EmojiSection[] = [];
  if (!searching && recent.length) {
    const byGlyph = new Map(emojis.map((item) => [item.emoji, item]));
    const seen = new Set<string>();
    const list: EmojiItem[] = [];
    for (const glyph of recent) {
      if (seen.has(glyph)) continue;
      seen.add(glyph);
      list.push(byGlyph.get(glyph) ?? { emoji: glyph, name: glyph, category: EMOJI_FREQUENT.key });
    }
    out.push({ key: EMOJI_FREQUENT.key, icon: EMOJI_FREQUENT.icon, emojis: list });
  }
  for (const category of categories) {
    const list = emojis.filter((item) => item.category === category.key && matchEmoji(item, query));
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
