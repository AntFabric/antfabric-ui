import { createContext, memo, useContext, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import {
  EMOJI,
  EMOJI_CATEGORIES,
  EMOJI_SKIN_TONES,
  EMOJI_TONE_SAMPLE,
  defineVariants,
  emojiGridMove,
  emojiPickerSpec,
  emojiSections,
  emojiInTone,
  useControllable,
  useDirection,
  useEmojiSource,
  useStrings,
  type EmojiCategory,
  type EmojiGridKey,
  type EmojiItem,
  type EmojiSection,
  type EmojiSkinTone,
  type KitStrings,
} from "@antfabric/ui-core";
import { useAnnounce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";

export type { EmojiCategory, EmojiItem, EmojiSkinTone, EmojiSource } from "@antfabric/ui-core";

const {
  "emoji-picker": rootClass,
  "emoji-picker-search": searchClass,
  "emoji-picker-search-icon": searchIconClass,
  "emoji-picker-search-input": searchInputClass,
  "emoji-picker-categories": categoriesClass,
  "emoji-picker-category": categoryClass,
  "emoji-picker-category-icon": categoryIconClass,
  "emoji-picker-list": listClass,
  "emoji-picker-group": groupClass,
  "emoji-picker-heading": headingClass,
  "emoji-picker-grid": gridClass,
  "emoji-picker-emoji": emojiClass,
  "emoji-picker-emoji-image": emojiImageClass,
  "emoji-picker-empty": emptyClass,
  "emoji-picker-loading": loadingClass,
  "emoji-picker-skin-tone": skinToneClass,
  "emoji-picker-skin-tone-option": skinToneOptionClass,
  "emoji-picker-preview": previewClass,
  "emoji-picker-preview-emoji": previewEmojiClass,
  "emoji-picker-preview-text": previewTextClass,
  "emoji-picker-preview-name": previewNameClass,
  "emoji-picker-preview-shortcode": previewShortcodeClass,
} = defineVariants(emojiPickerSpec, { merge: cn })();

/** Emoji to a row of the grid: the spec's `w-1/8`, which the arrow keys step by. */
const COLUMNS = 8;
/**
 * How many emoji the list draws before it is scrolled: twelve rows, more than the panel shows. A section past them draws its heading over a box
 * of its rows' height and its emoji once the list scrolls near it, a category jumps to it or the arrow keys reach it, so the full set (about
 * 1,900) does not mount 1,900 buttons at once. The built-in set fits in it whole.
 */
const FIRST_DRAWN = 12 * COLUMNS;

/** What an emoji button does, held in a ref so the memoised groups do not draw again when only a handler changes. */
interface EmojiActions {
  pick: (item: EmojiItem) => void;
  focus: (index: number) => void;
  hover: (item: EmojiItem | null) => void;
}

interface PickerState {
  sections: EmojiSection[];
  /** How many emoji of each section are drawn (the rest wait under a box of their height). */
  drawn: number[];
  /** Where each section starts, as an index over every section. */
  starts: number[];
  /** Draw these sections whole. */
  reveal: (keys: string[]) => void;
  /** The list is waiting for a lazy set (`emojis` as a loader). */
  loading: boolean;
  query: string;
  setQuery: (query: string) => void;
  searchable: boolean;
  /** The section whose bar button is lit: the one last jumped to or scrolled to. */
  active: string;
  setActive: (key: string) => void;
  /** The index (over every section) of the emoji that is the grid's one tab stop. */
  stop: number;
  setStop: (index: number) => void;
  tone: EmojiSkinTone;
  setTone: (tone: EmojiSkinTone) => void;
  /** The emoji the preview names: the one under the pointer, else the grid's tab stop. */
  preview: EmojiItem | undefined;
  actions: { current: EmojiActions };
  heading: (section: EmojiSection) => string;
  strings?: Partial<KitStrings["emoji-picker"]>;
  listId: string;
  /** The id the section's heading carries. */
  headingId: (section: EmojiSection) => string;
  listRef: { current: HTMLDivElement | null };
  searchRef: { current: HTMLInputElement | null };
  /** An emoji the arrow keys moved to before its section was drawn: focused once it is. */
  focusNext: { current: number | null };
}
const PickerContext = createContext<PickerState | null>(null);

function usePicker(part: string): PickerState {
  const state = useContext(PickerContext);
  if (!state) throw new Error(`${part} is drawn inside an EmojiPicker`);
  return state;
}

export interface EmojiPickerProps extends Omit<ComponentProps<"div">, "onSelect" | "children"> {
  /** The search, categories, list and empty line, in the order the app wants them. Left out, the panel draws the search, the list and the empty line. */
  children?: ReactNode;
  /** An emoji was picked: the glyph, with the skin tone applied where the emoji takes one (a custom emoji's `:shortcode:`). The picker never closes itself or stores anything: the app does both. */
  onEmojiSelect?: (emoji: string) => void;
  /** The emoji to list first, under "Frequently used": the app's own recents, as glyphs (a custom emoji as its `:shortcode:`), most recent first. Left out or empty, there is no such section. */
  recent?: string[];
  /** The tone the emoji that take one (hands) are drawn in and reported with. Left out, the picker keeps its own (the default yellow to start). */
  skinTone?: EmojiSkinTone;
  /** The person chose a tone in `EmojiPickerSkinTone`. */
  onSkinToneChange?: (skinTone: EmojiSkinTone) => void;
  /** Draws the search field. Off, `EmojiPickerSearch` draws nothing and the list is the whole panel. */
  searchable?: boolean;
  /**
   * The emoji to pick from, or a function that loads them (`() => import("@antfabric/ui-core/emoji-data").then((m) => m.EMOJI_FULL)`), called
   * once after the first render; `EmojiPickerLoading` shows until it settles. Left out, the built-in set (about seventy faces, hands and marks).
   * A workspace's own emoji are items with an `image` (a URL), drawn in the glyph's place, and their `:shortcode:` as `emoji`.
   */
  emojis?: EmojiItem[] | (() => Promise<readonly EmojiItem[]>);
  /** The sections, in order, and the bar's buttons. Left out, the built-in two (Smileys & people, Symbols). Each `EmojiItem.category` names one. */
  categories?: EmojiCategory[];
  /** The newest Unicode emoji version to list: an emoji whose `version` is higher is left out. Left out, nothing is (a browser's emoji font is the app's to judge). */
  emojiVersion?: number;
  /** The panel's accessible name. Default: the built-in "Emoji picker". */
  "aria-label"?: string;
  /** Classes over the panel, merged over its own. */
  className?: string;
  /** This picker's built-in text (the search's name, the headings, the empty line) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["emoji-picker"]>;
}

/**
 * Search, a bar of categories and a grid of emoji to pick one from. It is the panel only: on the web an app puts it in a Popover (`bare`, since
 * the panel is its own card) and closes that from `onEmojiSelect`; the kit keeps no recents, the app passes them.
 *
 *   <Popover>
 *     <PopoverTrigger asChild><Button size="icon" variant="ghost" aria-label="Add reaction"><Icon name="smile-plus" /></Button></PopoverTrigger>
 *     <PopoverContent bare>
 *       <EmojiPicker recent={recent} onEmojiSelect={(emoji) => { react(emoji); setOpen(false); }}>
 *         <EmojiPickerSearch /><EmojiPickerCategories /><EmojiPickerList /><EmojiPickerEmpty />
 *       </EmojiPicker>
 *     </PopoverContent>
 *   </Popover>
 *
 * The full set is opt-in: `emojis={() => import("@antfabric/ui-core/emoji-data").then((m) => m.EMOJI_FULL)}` with `categories={EMOJI_GROUPS}`.
 * The grid is one tab stop with the arrow keys over it (Home and End a row's ends, Ctrl with them the grid's); each emoji is a button named by its
 * name ("thumbs up").
 */
export function EmojiPicker({
  children,
  onEmojiSelect,
  recent,
  skinTone,
  onSkinToneChange,
  searchable = true,
  emojis = EMOJI as EmojiItem[],
  categories = EMOJI_CATEGORIES as EmojiCategory[],
  emojiVersion,
  className,
  strings,
  ...props
}: EmojiPickerProps) {
  const s = useStrings("emoji-picker", strings);
  const source = useEmojiSource(emojis ?? EMOJI);
  const [tone = "default", setTone] = useControllable(skinTone, onSkinToneChange);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [stop, setStop] = useState(0);
  const [hovered, setHovered] = useState<EmojiItem | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const id = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const focusNext = useRef<number | null>(null);
  const recents = recent?.join("\u0000") ?? "";
  const sections = useMemo(
    () => emojiSections({ emojis: source.emojis, categories, recent: recents ? recents.split("\u0000") : [], query, emojiVersion }),
    [source.emojis, categories, recents, query, emojiVersion],
  );
  const count = sections.reduce((n, section) => n + section.emojis.length, 0);
  const searching = query.trim() !== "";
  // A match count, said when the typing pauses (the empty line says its own words).
  useAnnounce(searching && !source.loading ? (count ? s("resultCount", { count }) : s("empty")) : null);
  // The first rows are drawn at once; a section past them waits (whole rows, so Home and End stay on drawn emoji) until it is revealed.
  let budget = FIRST_DRAWN;
  const drawn = sections.map((section) => {
    if (revealed.has(section.key)) return section.emojis.length;
    const n = Math.min(section.emojis.length, Math.max(0, Math.ceil(budget / COLUMNS) * COLUMNS));
    budget -= n;
    return n;
  });
  const starts: number[] = [];
  sections.reduce((at, section) => (starts.push(at), at + section.emojis.length), 0);
  const headings: Record<string, string> = {
    frequent: s("frequent"),
    smileys: s("smileys"),
    symbols: s("symbols"),
    smileysEmotion: s("smileysEmotion"),
    peopleBody: s("peopleBody"),
    animalsNature: s("animalsNature"),
    foodDrink: s("foodDrink"),
    travelPlaces: s("travelPlaces"),
    activities: s("activities"),
    objects: s("objects"),
    flags: s("flags"),
  };
  const heading = (section: EmojiSection) => section.label ?? headings[section.key] ?? section.key;
  const at = Math.min(stop, Math.max(count - 1, 0));
  const stopItem = (() => {
    let i = sections.length - 1;
    while (i > 0 && starts[i]! > at) i--;
    return sections[i]?.emojis[at - (starts[i] ?? 0)];
  })();
  const actions = useRef<EmojiActions>({ pick: () => {}, focus: () => {}, hover: () => {} });
  actions.current = { pick: (item) => onEmojiSelect?.(emojiInTone(item, tone)), focus: setStop, hover: setHovered };
  const state: PickerState = {
    sections,
    drawn,
    starts,
    reveal: (keys) => {
      if (keys.every((key) => revealed.has(key))) return;
      setRevealed((was) => new Set([...was, ...keys]));
    },
    loading: source.loading,
    query,
    setQuery: (next) => {
      setQuery(next);
      setStop(0);
    },
    searchable,
    active: sections.some((section) => section.key === active) ? active : (sections[0]?.key ?? ""),
    setActive,
    stop: at,
    setStop,
    tone,
    setTone,
    preview: hovered ?? stopItem,
    actions,
    heading,
    strings,
    listId: `${id}-list`,
    headingId: (section) => `${id}-${section.key}`,
    listRef,
    searchRef,
    focusNext,
  };
  return (
    <PickerContext.Provider value={state}>
      <div data-slot="emoji-picker" role="group" aria-label={s("label")} aria-busy={source.loading || undefined} {...props} className={cn(rootClass, className)}>
        {children ?? (
          <>
            <EmojiPickerSearch />
            <EmojiPickerLoading />
            <EmojiPickerList />
            <EmojiPickerEmpty />
          </>
        )}
      </div>
    </PickerContext.Provider>
  );
}

export interface EmojiPickerSearchProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "type"> {
  /** What the empty field says and its accessible name. Default: the built-in "Search emoji". */
  placeholder?: string;
  className?: string;
}

/**
 * The search field: it narrows the list to the emoji whose name, keywords or shortcodes hold what is typed (a leading `:` is ignored, so `:+1`
 * finds thumbs up), and says how many matched. ArrowDown moves into the grid. Draws nothing when the picker is not `searchable`.
 */
export function EmojiPickerSearch({ placeholder, className, onKeyDown, ...props }: EmojiPickerSearchProps) {
  const picker = usePicker("EmojiPickerSearch");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (!picker.searchable) return null;
  const into = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.key !== "ArrowDown") return;
    const target = picker.listRef.current?.querySelector<HTMLElement>(`[data-index="${picker.stop}"]`);
    if (target) {
      e.preventDefault();
      target.focus();
    }
  };
  return (
    <div data-slot="emoji-picker-search" className={searchClass}>
      <PartClasses.Provider value={{ icon: { slot: "emoji-picker-search-icon", className: searchIconClass } }}>
        <Icon name="search" />
      </PartClasses.Provider>
      <input
        ref={picker.searchRef}
        data-slot="emoji-picker-search-input"
        data-af-input=""
        type="text"
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        aria-label={placeholder ?? s("searchEmoji")}
        aria-controls={picker.listId}
        placeholder={placeholder ?? s("searchEmoji")}
        {...props}
        value={picker.query}
        onChange={(e) => picker.setQuery(e.target.value)}
        onKeyDown={into}
        className={cn(searchInputClass, className)}
      />
    </div>
  );
}

export interface EmojiPickerCategoriesProps extends ComponentProps<"div"> {
  className?: string;
}

/** The bar of one button per section: a press scrolls the list to it and lights the button; the section on show is lit as the list scrolls. */
export function EmojiPickerCategories({ className, ...props }: EmojiPickerCategoriesProps) {
  const picker = usePicker("EmojiPickerCategories");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  const jump = (section: EmojiSection) => {
    picker.setActive(section.key);
    picker.reveal([section.key]);
    document.getElementById(picker.headingId(section))?.parentElement?.scrollIntoView?.({ block: "start" });
  };
  if (!picker.sections.length) return null;
  return (
    <div data-slot="emoji-picker-categories" role="group" aria-label={s("categories")} {...props} className={cn(categoriesClass, className)}>
      {picker.sections.map((section) => {
        const lit = section.key === picker.active;
        return (
          <button
            key={section.key}
            type="button"
            data-slot="emoji-picker-category"
            data-active={lit ? "" : undefined}
            aria-label={picker.heading(section)}
            aria-current={lit ? "true" : undefined}
            className={categoryClass}
            onClick={() => jump(section)}
          >
            <PartClasses.Provider value={{ icon: { slot: "emoji-picker-category-icon", className: categoryIconClass } }}>
              <Icon name={section.icon ?? "smile"} />
            </PartClasses.Provider>
          </button>
        );
      })}
    </div>
  );
}

export interface EmojiPickerSkinToneProps extends Omit<ComponentProps<"div">, "children" | "ref"> {
  className?: string;
}

/**
 * The tone chooser: six buttons, a raised hand in each tone, one of them chosen. A radio group: one tab stop, the arrow keys move and choose. The
 * choice is the picker's `skinTone`, reported through `onSkinToneChange`.
 */
export function EmojiPickerSkinTone({ className, onKeyDown, ...props }: EmojiPickerSkinToneProps) {
  const picker = usePicker("EmojiPickerSkinTone");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  const names: Record<EmojiSkinTone, string> = {
    default: s("skinToneDefault"),
    light: s("skinToneLight"),
    "medium-light": s("skinToneMediumLight"),
    medium: s("skinToneMedium"),
    "medium-dark": s("skinToneMediumDark"),
    dark: s("skinToneDark"),
  };
  const keys = useRovingKeys<HTMLDivElement>({ items: '[role="radio"]', orientation: "horizontal", onMove: (_item, index) => picker.setTone(EMOJI_SKIN_TONES[index] ?? "default") });
  return (
    <div
      ref={keys.ref}
      data-slot="emoji-picker-skin-tone"
      role="radiogroup"
      aria-label={s("skinTone")}
      {...props}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented) keys.onKeyDown(e);
      }}
      className={cn(skinToneClass, className)}
    >
      {EMOJI_SKIN_TONES.map((tone) => {
        const on = tone === picker.tone;
        return (
          <button
            key={tone}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={names[tone]}
            data-slot="emoji-picker-skin-tone-option"
            data-active={on ? "" : undefined}
            tabIndex={on ? 0 : -1}
            className={skinToneOptionClass}
            onClick={() => picker.setTone(tone)}
          >
            {emojiInTone(EMOJI_TONE_SAMPLE, tone)}
          </button>
        );
      })}
    </div>
  );
}

export interface EmojiPickerListProps extends Omit<ComponentProps<"div">, "children"> {
  className?: string;
}

interface GroupProps {
  section: EmojiSection;
  heading: string;
  headingId: string;
  /** The index of the section's first emoji over every section. */
  start: number;
  drawn: number;
  /** The tab stop's index, when it is in this section; else -1. */
  stop: number;
  tone: EmojiSkinTone;
  actions: { current: EmojiActions };
}

/** One section: its heading and grid, drawn again only when what it shows changes (not when the pointer moves to another section's emoji). */
const EmojiGroup = memo(function EmojiGroup({ section, heading, headingId, start, drawn, stop, tone, actions }: GroupProps) {
  const rows = Math.ceil(section.emojis.length / COLUMNS);
  // A section not yet drawn whole keeps its rows' height (the spec's `h-8` a row: 2rem on the 4px scale), so the scroll and a category's jump land
  // where they will; its drawn rows stay packed at the top of that box.
  const waiting = drawn < section.emojis.length ? { minHeight: `${2 * rows}rem`, alignContent: "flex-start" } : undefined;
  return (
    <div data-slot="emoji-picker-group" role="group" aria-labelledby={headingId} className={groupClass}>
      <div id={headingId} data-slot="emoji-picker-heading" className={headingClass}>
        {heading}
      </div>
      <div data-slot="emoji-picker-grid" className={gridClass} style={waiting}>
        {section.emojis.slice(0, drawn).map((item, i) => {
          const at = start + i;
          return (
            <button
              key={item.emoji}
              type="button"
              data-slot="emoji-picker-emoji"
              data-index={at}
              tabIndex={at === stop ? 0 : -1}
              aria-label={item.name}
              className={emojiClass}
              onFocus={() => actions.current.focus(at)}
              onPointerEnter={() => actions.current.hover(item)}
              onClick={() => actions.current.pick(item)}
            >
              {item.image ? <img data-slot="emoji-picker-emoji-image" src={item.image} alt={item.name} draggable={false} loading="lazy" className={emojiImageClass} /> : emojiInTone(item, tone)}
            </button>
          );
        })}
      </div>
    </div>
  );
});

/**
 * The grid, in sections under their headings, scrolling in the panel. One emoji is the tab stop; ArrowLeft and ArrowRight move one (on into the
 * next section), ArrowUp and ArrowDown a row, Home and End a row's ends, Ctrl+Home and Ctrl+End the first and last. Draws nothing while nothing
 * matches the search.
 */
export function EmojiPickerList({ className, onKeyDown, onScroll, onPointerLeave, ...props }: EmojiPickerListProps) {
  const picker = usePicker("EmojiPickerList");
  const rtl = useDirection() === "rtl";
  const sizes = picker.sections.map((section) => section.emojis.length);
  // An emoji the keys moved to in a section that was not drawn yet: focused once the section is.
  useLayoutEffect(() => {
    const next = picker.focusNext.current;
    if (next === null) return;
    const target = picker.listRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`);
    if (!target) return;
    picker.focusNext.current = null;
    target.focus();
    target.scrollIntoView?.({ block: "nearest" });
  });
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const from = Number((e.target as HTMLElement).dataset.index);
    if (e.defaultPrevented || Number.isNaN(from)) return;
    const keys: Record<string, EmojiGridKey> = {
      ArrowLeft: rtl ? "right" : "left",
      ArrowRight: rtl ? "left" : "right",
      ArrowUp: "up",
      ArrowDown: "down",
      Home: e.ctrlKey ? "first" : "rowStart",
      End: e.ctrlKey ? "last" : "rowEnd",
    };
    const key = keys[e.key];
    if (!key) return;
    e.preventDefault();
    const next = emojiGridMove(sizes, COLUMNS, from, key);
    picker.setStop(next);
    const target = e.currentTarget.querySelector<HTMLElement>(`[data-index="${next}"]`);
    if (target) {
      target.focus();
      target.scrollIntoView?.({ block: "nearest" });
      return;
    }
    // Its section is still waiting: draw it, then focus it.
    let section = picker.starts.length - 1;
    while (section > 0 && picker.starts[section]! > next) section--;
    picker.focusNext.current = next;
    picker.reveal([picker.sections[section]?.key ?? ""]);
  };
  // The bar lights the last section whose top the list has scrolled past; a waiting section within a screen of the view is drawn.
  const follow = (e: React.UIEvent<HTMLDivElement>) => {
    onScroll?.(e);
    const list = e.currentTarget;
    let current = picker.sections[0]?.key ?? "";
    const near: string[] = [];
    picker.sections.forEach((section, i) => {
      const head = document.getElementById(picker.headingId(section))?.parentElement;
      if (!head) return;
      const top = head.offsetTop - list.offsetTop;
      if (top <= list.scrollTop + 1) current = section.key;
      if (picker.drawn[i]! < section.emojis.length && top < list.scrollTop + 2 * list.clientHeight && top + head.offsetHeight > list.scrollTop - list.clientHeight) near.push(section.key);
    });
    picker.setActive(current);
    if (near.length) picker.reveal(near);
  };
  if (!picker.sections.length) return null;
  return (
    <div
      ref={picker.listRef}
      id={picker.listId}
      data-slot="emoji-picker-list"
      {...props}
      onKeyDown={move}
      onScroll={follow}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        picker.actions.current.hover(null);
      }}
      className={cn(listClass, className)}
    >
      {picker.sections.map((section, i) => (
        <EmojiGroup
          key={section.key}
          section={section}
          heading={picker.heading(section)}
          headingId={picker.headingId(section)}
          start={picker.starts[i]!}
          drawn={picker.drawn[i]!}
          stop={picker.stop >= picker.starts[i]! && picker.stop < picker.starts[i]! + section.emojis.length ? picker.stop : -1}
          tone={picker.tone}
          actions={picker.actions}
        />
      ))}
    </div>
  );
}

export interface EmojiPickerPreviewProps extends Omit<ComponentProps<"div">, "children"> {
  className?: string;
}

/**
 * The footer that names the active emoji: the one under the pointer, else the grid's tab stop (the focused one, the first to start): its glyph in
 * the picker's tone, its name and its first shortcode (`:thumbsup:`). Hidden from screen readers, which hear each emoji's name on the emoji
 * itself. Draws nothing while nothing is listed.
 */
export function EmojiPickerPreview({ className, ...props }: EmojiPickerPreviewProps) {
  const picker = usePicker("EmojiPickerPreview");
  const item = picker.preview;
  if (!item) return null;
  const code = item.shortcodes?.[0];
  return (
    <div data-slot="emoji-picker-preview" aria-hidden {...props} className={cn(previewClass, className)}>
      {item.image ? (
        <img data-slot="emoji-picker-emoji-image" src={item.image} alt="" draggable={false} className={emojiImageClass} />
      ) : (
        <span data-slot="emoji-picker-preview-emoji" className={previewEmojiClass}>
          {emojiInTone(item, picker.tone)}
        </span>
      )}
      <span data-slot="emoji-picker-preview-text" className={previewTextClass}>
        <span data-slot="emoji-picker-preview-name" className={previewNameClass}>
          {item.name}
        </span>
        {code ? (
          <span data-slot="emoji-picker-preview-shortcode" className={previewShortcodeClass}>
            {`:${code}:`}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export interface EmojiPickerLoadingProps extends ComponentProps<"div"> {
  /** What it says. Default: the built-in "Loading emoji…". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while a lazy set (`emojis` as a loader) loads. Draws nothing once it has, or when the set was given whole. */
export function EmojiPickerLoading({ children, className, ...props }: EmojiPickerLoadingProps) {
  const picker = usePicker("EmojiPickerLoading");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (!picker.loading) return null;
  return (
    <div data-slot="emoji-picker-loading" {...props} className={cn(loadingClass, className)}>
      {children ?? s("loading")}
    </div>
  );
}

export interface EmojiPickerEmptyProps extends ComponentProps<"div"> {
  /** What it says. Default: the built-in "No emoji found". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while nothing matches the search. Draws nothing while something does, or while a lazy set loads. */
export function EmojiPickerEmpty({ children, className, ...props }: EmojiPickerEmptyProps) {
  const picker = usePicker("EmojiPickerEmpty");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (picker.sections.length || picker.loading) return null;
  return (
    <div data-slot="emoji-picker-empty" {...props} className={cn(emptyClass, className)}>
      {children ?? s("empty")}
    </div>
  );
}
