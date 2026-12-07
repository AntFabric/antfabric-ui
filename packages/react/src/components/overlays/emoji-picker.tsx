import {
  createContext,
  memo,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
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
  emojiTakesTone,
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
import { withClassNames } from "../../lib/class-names";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";
import { Popover, PopoverAnchor, PopoverContent } from "./popover";

export type { EmojiCategory, EmojiItem, EmojiSkinTone, EmojiSource } from "@antfabric/ui-core";

const classes = defineVariants(emojiPickerSpec, { merge: cn })();
const {
  "emoji-picker": rootClass,
  "emoji-picker-search": searchClass,
  "emoji-picker-search-icon": searchIconClass,
  "emoji-picker-search-input": searchInputClass,
  "emoji-picker-categories": categoriesClass,
  "emoji-picker-category": categoryClass,
  "emoji-picker-category-icon": categoryIconClass,
  "emoji-picker-list": listClass,
  "emoji-picker-empty": emptyClass,
  "emoji-picker-loading": loadingClass,
  "emoji-picker-skin-tone": skinToneClass,
  "emoji-picker-skin-tone-option": skinToneOptionClass,
  "emoji-picker-preview": previewClass,
  "emoji-picker-preview-emoji": previewEmojiClass,
  "emoji-picker-preview-text": previewTextClass,
  "emoji-picker-preview-name": previewNameClass,
  "emoji-picker-preview-shortcode": previewShortcodeClass,
} = classes;

/** The slots `classNames` takes: what the picker draws inside its parts (the grid, its emoji and their tone mark, an emoji's tones). */
export type EmojiPickerSlot =
  | "emoji-picker-group"
  | "emoji-picker-heading"
  | "emoji-picker-grid"
  | "emoji-picker-emoji"
  | "emoji-picker-emoji-image"
  | "emoji-picker-tone-mark"
  | "emoji-picker-tones"
  | "emoji-picker-tones-option";
type InnerClasses = Record<EmojiPickerSlot, string>;
const INNER: InnerClasses = {
  "emoji-picker-group": classes["emoji-picker-group"],
  "emoji-picker-heading": classes["emoji-picker-heading"],
  "emoji-picker-grid": classes["emoji-picker-grid"],
  "emoji-picker-emoji": classes["emoji-picker-emoji"],
  "emoji-picker-emoji-image": classes["emoji-picker-emoji-image"],
  "emoji-picker-tone-mark": classes["emoji-picker-tone-mark"],
  "emoji-picker-tones": classes["emoji-picker-tones"],
  "emoji-picker-tones-option": classes["emoji-picker-tones-option"],
};

/** Emoji to a row of the grid: the spec's `w-1/8`, which the arrow keys step by. */
const COLUMNS = 8;
/** How long a press rests on an emoji that comes in skin tones before its tones open: the platform's long press (as Message's). */
const HOLD = 450;
/** Stands for the emoji's name in the `hasSkinTones` template the memoised grid is handed, so a group draws again only when the words change. */
const NAME = "\u0000";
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
  /** A press starts on an emoji (any: a new press ends what the last long press left): held long enough, one that comes in skin tones opens its tones. */
  press: (e: PointerEvent<HTMLButtonElement>, item: EmojiItem, index: number) => void;
  /** The press ended or left the emoji before it was long enough. */
  lift: () => void;
  /** A right-click (or the context-menu key's event) on an emoji: one that comes in skin tones opens its tones. */
  menu: (e: MouseEvent<HTMLButtonElement>, item: EmojiItem, index: number) => void;
}

/** The emoji whose tones are open, and where in the grid it is. */
interface OpenTones {
  item: EmojiItem;
  index: number;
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
  /** The emoji whose tones are open (a long press, a right-click or Shift+F10 on it), or null. */
  tones: OpenTones | null;
  /** Opens an emoji's tones, hung from its button. */
  openTones: (item: EmojiItem, index: number, button: HTMLElement) => void;
  closeTones: () => void;
  /** A tone picked in an emoji's tones: the emoji in it is reported and the tone becomes the picker's. */
  pickTone: (item: EmojiItem, tone: EmojiSkinTone) => void;
  /** The button the open tones hang from. */
  toneAnchor: { current: HTMLElement | null };
  /** The classes of the parts drawn inside the parts, with the app's `classNames` over them. */
  inner: InnerClasses;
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
  /** The person chose a tone: in an emoji's tones (a long press, a right-click or Shift+F10 on an emoji that comes in them), or in `EmojiPickerSkinTone`. */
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
  /** Classes per part the picker draws inside its parts, keyed by slot (`emoji-picker-emoji`, `emoji-picker-tone-mark`, `emoji-picker-tones`…), merged over each one's own. */
  classNames?: Partial<Record<EmojiPickerSlot, string>>;
  /** This picker's built-in text (the search's name, the headings, the empty line) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["emoji-picker"]>;
}

/**
 * Search, a bar of categories and a grid of emoji to pick one from. It is the panel only: on the web an app puts it in a Popover (`bare`, since
 * the panel is its own card) and closes that from `onEmojiSelect`; the kit keeps no recents, the app passes them.
 *
 * Skin tones as phone keyboards do them: an emoji that comes in tones carries a small mark in its corner, and a long press on it (press and hold
 * with a mouse, a right-click, or Shift+F10 and the context-menu key on the focused emoji) opens a strip of it in each tone. Picking one reports
 * that emoji and makes its tone the picker's (`onSkinToneChange`), so every emoji that takes one is drawn in it. A plain click still picks the
 * emoji in the current tone.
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
  classNames,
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
  const [tones, setTones] = useState<OpenTones | null>(null);
  const id = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const focusNext = useRef<number | null>(null);
  const toneAnchor = useRef<HTMLElement | null>(null);
  // A long press in progress: its timer; `swallow` is set once it opened the tones, so the click its release makes does not also pick the emoji;
  // `up` is the release a mouse may make over a tone (press, hold, slide, let go: the tone under the pointer is picked).
  const hold = useRef<{ timer?: ReturnType<typeof setTimeout>; swallow: boolean; up?: (e: globalThis.PointerEvent) => void }>({ swallow: false });
  const unlisten = () => {
    const up = hold.current.up;
    hold.current.up = undefined;
    if (up) {
      document.removeEventListener("pointerup", up, true);
      document.removeEventListener("pointercancel", up, true);
    }
  };
  useEffect(
    () => () => {
      clearTimeout(hold.current.timer);
      unlisten();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  // The app's classes over the inner parts, kept as one object while they do not change, so the memoised groups keep theirs.
  const ownClasses = classNames ? Object.entries(classNames).join("\u0000") : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const inner = useMemo(() => withClassNames(INNER, classNames), [ownClasses]);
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
  const openTones = (item: EmojiItem, index: number, button: HTMLElement) => {
    toneAnchor.current = button;
    setTones((was) => (was && was.item === item && was.index === index ? was : { item, index }));
  };
  const closeTones = () => {
    hold.current.swallow = false;
    unlisten();
    setTones(null);
  };
  const actions = useRef<EmojiActions>({ pick: () => {}, focus: () => {}, hover: () => {}, press: () => {}, lift: () => {}, menu: () => {} });
  actions.current = {
    pick: (item) => {
      // The click a long press's release makes: the press opened the tones, it does not also pick.
      if (hold.current.swallow) {
        hold.current.swallow = false;
        return;
      }
      onEmojiSelect?.(emojiInTone(item, tone));
    },
    focus: setStop,
    hover: setHovered,
    press: (e, item, index) => {
      hold.current.swallow = false;
      clearTimeout(hold.current.timer);
      if (e.button !== 0 || !emojiTakesTone(item)) return;
      const button = e.currentTarget;
      const mouse = e.pointerType === "mouse";
      hold.current.timer = setTimeout(() => {
        hold.current.swallow = true;
        openTones(item, index, button);
        if (!mouse) return;
        // Still held: letting go over a tone picks it (the click goes to neither, as the press began on the emoji).
        unlisten();
        const up = (ev: globalThis.PointerEvent) => {
          unlisten();
          if (ev.type !== "pointerup") return;
          const under = document.elementFromPoint?.(ev.clientX, ev.clientY)?.closest<HTMLElement>('[data-slot="emoji-picker-tones-option"]');
          under?.click();
        };
        hold.current.up = up;
        document.addEventListener("pointerup", up, true);
        document.addEventListener("pointercancel", up, true);
      }, HOLD);
    },
    lift: () => clearTimeout(hold.current.timer),
    menu: (e, item, index) => {
      if (!emojiTakesTone(item)) return;
      e.preventDefault();
      clearTimeout(hold.current.timer);
      openTones(item, index, e.currentTarget);
    },
  };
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
    tones,
    openTones,
    closeTones,
    pickTone: (item, next) => {
      closeTones();
      setTone(next);
      onEmojiSelect?.(emojiInTone(item, next));
    },
    toneAnchor,
    inner,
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
  /** The name of an emoji that comes in skin tones (`hasSkinTones`), with `NAME` where its name goes. */
  hint: string;
  classes: InnerClasses;
  actions: { current: EmojiActions };
}

/** One section: its heading and grid, drawn again only when what it shows changes (not when the pointer moves to another section's emoji). */
const EmojiGroup = memo(function EmojiGroup({ section, heading, headingId, start, drawn, stop, tone, hint, classes: c, actions }: GroupProps) {
  const rows = Math.ceil(section.emojis.length / COLUMNS);
  // A section not yet drawn whole keeps its rows' height (the spec's `h-8` a row: 2rem on the 4px scale), so the scroll and a category's jump land
  // where they will; its drawn rows stay packed at the top of that box.
  const waiting = drawn < section.emojis.length ? { minHeight: `${2 * rows}rem`, alignContent: "flex-start" } : undefined;
  return (
    <div data-slot="emoji-picker-group" role="group" aria-labelledby={headingId} className={c["emoji-picker-group"]}>
      <div id={headingId} data-slot="emoji-picker-heading" className={c["emoji-picker-heading"]}>
        {heading}
      </div>
      <div data-slot="emoji-picker-grid" className={c["emoji-picker-grid"]} style={waiting}>
        {section.emojis.slice(0, drawn).map((item, i) => {
          const at = start + i;
          const toned = emojiTakesTone(item);
          return (
            <button
              key={item.emoji}
              type="button"
              data-slot="emoji-picker-emoji"
              data-index={at}
              tabIndex={at === stop ? 0 : -1}
              aria-label={toned ? hint.split(NAME).join(item.name) : item.name}
              className={c["emoji-picker-emoji"]}
              onFocus={() => actions.current.focus(at)}
              onPointerEnter={() => actions.current.hover(item)}
              onPointerDown={(e) => actions.current.press(e, item, at)}
              onPointerUp={toned ? () => actions.current.lift() : undefined}
              onPointerLeave={toned ? () => actions.current.lift() : undefined}
              onPointerCancel={toned ? () => actions.current.lift() : undefined}
              onContextMenu={toned ? (e) => actions.current.menu(e, item, at) : undefined}
              onClick={() => actions.current.pick(item)}
            >
              {item.image ? <img data-slot="emoji-picker-emoji-image" src={item.image} alt={item.name} draggable={false} loading="lazy" className={c["emoji-picker-emoji-image"]} /> : emojiInTone(item, tone)}
              {toned ? <span data-slot="emoji-picker-tone-mark" aria-hidden className={c["emoji-picker-tone-mark"]} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
});

/**
 * An emoji's tones: the strip a long press, a right-click or Shift+F10 opens on an emoji that comes in skin tones, hung above it (below where there
 * is no room) inside the panel. A menu of six radio items, the emoji in each tone, the picker's tone checked: focus moves to it, the arrow keys
 * move, Enter, Space or a click picks, Esc or Tab closes it with focus back on the emoji, and a press outside closes it.
 */
function EmojiTones({ picker }: { picker: PickerState }) {
  // The last emoji opened, so the strip still has its words in the render it closes in.
  const last = useRef(picker.tones);
  if (picker.tones) last.current = picker.tones;
  const outside = useRef(false);
  const open = picker.tones !== null;
  const panel = open ? (picker.listRef.current?.closest<HTMLElement>('[data-slot="emoji-picker"]') ?? undefined) : undefined;
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) picker.closeTones();
      }}
    >
      <PopoverAnchor virtualRef={picker.toneAnchor} />
      <PopoverContent
        bare
        side="top"
        align="center"
        collisionBoundary={panel}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          outside.current = false;
          const strip = e.currentTarget instanceof HTMLElement ? e.currentTarget : null;
          strip?.querySelector<HTMLElement>('[data-slot="emoji-picker-tones-option"][aria-checked="true"]')?.focus({ preventScroll: true });
        }}
        onInteractOutside={() => {
          outside.current = true;
        }}
        onCloseAutoFocus={(e) => {
          // Back to the emoji, unless the person went elsewhere (a press outside keeps focus where it went).
          e.preventDefault();
          const emoji = picker.toneAnchor.current;
          if (!outside.current && emoji?.isConnected) emoji.focus({ preventScroll: true });
          outside.current = false;
        }}
      >
        {last.current ? <EmojiToneOptions picker={picker} item={last.current.item} /> : null}
      </PopoverContent>
    </Popover>
  );
}

function EmojiToneOptions({ picker, item }: { picker: PickerState; item: EmojiItem }) {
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
  const keys = useRovingKeys<HTMLDivElement>({ items: '[role="menuitemradio"]', orientation: "both" });
  return (
    <div
      ref={keys.ref}
      data-slot="emoji-picker-tones"
      role="menu"
      aria-orientation="horizontal"
      aria-label={s("skinTonesFor", { name: item.name })}
      className={picker.inner["emoji-picker-tones"]}
      onKeyDown={(e) => {
        if (keys.onKeyDown(e)) return;
        // Tab leaves a menu: the strip closes and focus goes back to the emoji.
        if (e.key === "Tab") {
          e.preventDefault();
          picker.closeTones();
        }
      }}
    >
      {EMOJI_SKIN_TONES.map((tone) => {
        const on = tone === picker.tone;
        return (
          <button
            key={tone}
            type="button"
            role="menuitemradio"
            aria-checked={on}
            aria-label={names[tone]}
            data-slot="emoji-picker-tones-option"
            data-active={on ? "" : undefined}
            tabIndex={on ? 0 : -1}
            className={picker.inner["emoji-picker-tones-option"]}
            onClick={() => picker.pickTone(item, tone)}
          >
            {emojiInTone(item, tone)}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The grid, in sections under their headings, scrolling in the panel. One emoji is the tab stop; ArrowLeft and ArrowRight move one (on into the
 * next section), ArrowUp and ArrowDown a row, Home and End a row's ends, Ctrl+Home and Ctrl+End the first and last. Shift+F10 or the context-menu
 * key on an emoji that comes in skin tones (marked in its corner) opens its tones, as a long press or a right-click does. Draws nothing while
 * nothing matches the search.
 */
export function EmojiPickerList({ className, onKeyDown, onScroll, onPointerLeave, ...props }: EmojiPickerListProps) {
  const picker = usePicker("EmojiPickerList");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  const hint = s("hasSkinTones", { name: NAME });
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
    // The context-menu key or Shift+F10: an emoji that comes in skin tones opens them.
    if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
      let section = picker.starts.length - 1;
      while (section > 0 && picker.starts[section]! > from) section--;
      const item = picker.sections[section]?.emojis[from - (picker.starts[section] ?? 0)];
      if (!item || !emojiTakesTone(item)) return;
      e.preventDefault();
      picker.openTones(item, from, e.target as HTMLElement);
      return;
    }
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
    // An emoji's tones hang from it: scrolling it away puts them away.
    if (picker.tones) picker.closeTones();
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
          hint={hint}
          classes={picker.inner}
          actions={picker.actions}
        />
      ))}
      <EmojiTones picker={picker} />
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
        <img data-slot="emoji-picker-emoji-image" src={item.image} alt="" draggable={false} className={picker.inner["emoji-picker-emoji-image"]} />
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
