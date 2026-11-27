import { createContext, useContext, useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import {
  EMOJI,
  EMOJI_CATEGORIES,
  defineVariants,
  emojiGridMove,
  emojiPickerSpec,
  emojiSections,
  toneEmoji,
  useDirection,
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
import { cn } from "../../lib/utils";

export type { EmojiCategory, EmojiItem, EmojiSkinTone } from "@antfabric/ui-core";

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
  "emoji-picker-empty": emptyClass,
} = defineVariants(emojiPickerSpec, { merge: cn })();

/** Emoji to a row of the grid: the spec's `w-1/8`, which the arrow keys step by. */
const COLUMNS = 8;
interface PickerState {
  sections: EmojiSection[];
  query: string;
  setQuery: (query: string) => void;
  searchable: boolean;
  /** The section whose bar button is lit: the one last jumped to or scrolled to. */
  active: string;
  setActive: (key: string) => void;
  /** The index (over every section) of the emoji that is the grid's one tab stop. */
  stop: number;
  setStop: (index: number) => void;
  pick: (item: EmojiItem) => void;
  /** The glyph an emoji is drawn as, in the picker's skin tone. */
  glyph: (item: EmojiItem) => string;
  heading: (section: EmojiSection) => string;
  strings?: Partial<KitStrings["emoji-picker"]>;
  listId: string;
  /** The id the section's heading carries. */
  headingId: (section: EmojiSection) => string;
  listRef: { current: HTMLDivElement | null };
  searchRef: { current: HTMLInputElement | null };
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
  /** An emoji was picked: the glyph, with the skin tone applied where the emoji takes one. The picker never closes itself or stores anything: the app does both. */
  onEmojiSelect?: (emoji: string) => void;
  /** The emoji to list first, under "Frequently used": the app's own recents, as glyphs, most recent first. Left out or empty, there is no such section. */
  recent?: string[];
  /** The tone the emoji that take one (hands) are drawn in and reported with. */
  skinTone?: EmojiSkinTone;
  /** Draws the search field. Off, `EmojiPickerSearch` draws nothing and the list is the whole panel. */
  searchable?: boolean;
  /** The emoji to pick from. Left out, the built-in set (about seventy faces, hands and marks). */
  emojis?: EmojiItem[];
  /** The sections, in order, and the bar's buttons. Left out, the built-in two (Smileys & people, Symbols). Each `EmojiItem.category` names one. */
  categories?: EmojiCategory[];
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
 * The grid is one tab stop with the arrow keys over it (Home and End a row's ends, Ctrl with them the grid's); each emoji is a button named by its
 * name ("thumbs up").
 */
export function EmojiPicker({
  children,
  onEmojiSelect,
  recent,
  skinTone = "default",
  searchable = true,
  emojis = EMOJI as EmojiItem[],
  categories = EMOJI_CATEGORIES as EmojiCategory[],
  className,
  strings,
  ...props
}: EmojiPickerProps) {
  const s = useStrings("emoji-picker", strings);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [stop, setStop] = useState(0);
  const id = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const recents = recent?.join("\u0000") ?? "";
  const sections = useMemo(() => emojiSections({ emojis, categories, recent: recents ? recents.split("\u0000") : [], query }), [emojis, categories, recents, query]);
  const count = sections.reduce((n, section) => n + section.emojis.length, 0);
  const searching = query.trim() !== "";
  // A match count, said when the typing pauses (the empty line says its own words).
  useAnnounce(searching ? (count ? s("resultCount", { count }) : s("empty")) : null);
  const headings: Record<string, string> = { frequent: s("frequent"), smileys: s("smileys"), symbols: s("symbols") };
  const heading = (section: EmojiSection) => section.label ?? headings[section.key] ?? section.key;
  const state: PickerState = {
    sections,
    query,
    setQuery: (next) => {
      setQuery(next);
      setStop(0);
    },
    searchable,
    active: sections.some((section) => section.key === active) ? active : (sections[0]?.key ?? ""),
    setActive,
    stop: Math.min(stop, Math.max(count - 1, 0)),
    setStop,
    pick: (item) => onEmojiSelect?.(toneEmoji(item.emoji, skinTone, !!item.tones)),
    glyph: (item) => toneEmoji(item.emoji, skinTone, !!item.tones),
    heading,
    strings,
    listId: `${id}-list`,
    headingId: (section) => `${id}-${section.key}`,
    listRef,
    searchRef,
  };
  return (
    <PickerContext.Provider value={state}>
      <div data-slot="emoji-picker" role="group" aria-label={s("label")} {...props} className={cn(rootClass, className)}>
        {children ?? (
          <>
            <EmojiPickerSearch />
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
 * The search field: it narrows the list to the emoji whose name or keywords hold what is typed, and says how many matched. ArrowDown moves into the
 * grid. Draws nothing when the picker is not `searchable`.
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

export interface EmojiPickerListProps extends Omit<ComponentProps<"div">, "children"> {
  className?: string;
}

/**
 * The grid, in sections under their headings, scrolling in the panel. One emoji is the tab stop; ArrowLeft and ArrowRight move one (on into the
 * next section), ArrowUp and ArrowDown a row, Home and End a row's ends, Ctrl+Home and Ctrl+End the first and last. Draws nothing while nothing
 * matches the search.
 */
export function EmojiPickerList({ className, onKeyDown, onScroll, ...props }: EmojiPickerListProps) {
  const picker = usePicker("EmojiPickerList");
  const rtl = useDirection() === "rtl";
  const sizes = picker.sections.map((section) => section.emojis.length);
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
    target?.focus();
    target?.scrollIntoView?.({ block: "nearest" });
  };
  // The bar lights the last section whose top the list has scrolled past.
  const follow = (e: React.UIEvent<HTMLDivElement>) => {
    onScroll?.(e);
    const list = e.currentTarget;
    let current = picker.sections[0]?.key ?? "";
    for (const section of picker.sections) {
      const head = document.getElementById(picker.headingId(section))?.parentElement;
      if (head && head.offsetTop - list.offsetTop <= list.scrollTop + 1) current = section.key;
    }
    picker.setActive(current);
  };
  if (!picker.sections.length) return null;
  let index = 0;
  return (
    <div
      ref={picker.listRef}
      id={picker.listId}
      data-slot="emoji-picker-list"
      {...props}
      onKeyDown={move}
      onScroll={follow}
      className={cn(listClass, className)}
    >
      {picker.sections.map((section) => (
        <div key={section.key} data-slot="emoji-picker-group" role="group" aria-labelledby={picker.headingId(section)} className={groupClass}>
          <div id={picker.headingId(section)} data-slot="emoji-picker-heading" className={headingClass}>
            {picker.heading(section)}
          </div>
          <div data-slot="emoji-picker-grid" className={gridClass}>
            {section.emojis.map((item) => {
              const at = index++;
              return (
                <button
                  key={item.emoji}
                  type="button"
                  data-slot="emoji-picker-emoji"
                  data-index={at}
                  tabIndex={at === picker.stop ? 0 : -1}
                  aria-label={item.name}
                  className={emojiClass}
                  onFocus={() => picker.setStop(at)}
                  onClick={() => picker.pick(item)}
                >
                  {picker.glyph(item)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface EmojiPickerEmptyProps extends ComponentProps<"div"> {
  /** What it says. Default: the built-in "No emoji found". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while nothing matches the search. Draws nothing while something does. */
export function EmojiPickerEmpty({ children, className, ...props }: EmojiPickerEmptyProps) {
  const picker = usePicker("EmojiPickerEmpty");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (picker.sections.length) return null;
  return (
    <div data-slot="emoji-picker-empty" {...props} className={cn(emptyClass, className)}>
      {children ?? s("empty")}
    </div>
  );
}

