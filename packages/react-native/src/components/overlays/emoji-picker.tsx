import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, findNodeHandle, type LayoutChangeEvent, type ViewStyle, type ViewToken } from "react-native";
import { useResolveClassNames, withUniwind } from "uniwind";
import {
  EMOJI,
  EMOJI_CATEGORIES,
  EMOJI_SKIN_TONES,
  EMOJI_TONE_SAMPLE,
  defineVariants,
  emojiPickerSheet,
  emojiPickerSpec,
  emojiSections,
  emojiInTone,
  osEmojiVersion,
  useControllable,
  useEmojiSource,
  useStrings,
  type EmojiCategory,
  type EmojiItem,
  type EmojiSection,
  type EmojiSkinTone,
  type KitStrings,
} from "@antfabric/ui-core";
import { PortalHostContext, useTheme } from "../../theme";
import { hitSlopTo, useAnnounce, useBackHandler } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { Icon } from "../../lib/icon";
import { HostedScrim } from "../../lib/modal";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";
import { Portal } from "../../primitives/portal";
import { Button } from "../actions/button";

export type { EmojiCategory, EmojiItem, EmojiSkinTone, EmojiSource } from "@antfabric/ui-core";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const {
  "emoji-picker": rootClass,
  "emoji-picker-search": searchClass,
  "emoji-picker-search-icon": searchIconClass,
  "emoji-picker-search-input": searchInputClass,
  "emoji-picker-categories": categoriesClass,
  "emoji-picker-category": categoryClass,
  "emoji-picker-category-icon": categoryIconClass,
  "emoji-picker-list": listClass,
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
} = defineVariants(emojiPickerSpec, { merge: nativeClasses })();

/** The entrance, with Uniwind reading its `className` (the panel and the sheet are Animated views). */
const Enter = withUniwind(Entering);

/** Emoji to a row of the grid: the spec's `w-1/8`. */
const COLUMNS = 8;
/** Rows (headings count as rows) the list draws before it is scrolled: more than the 260pt panel or the sheet shows, and the built-in set whole. */
const FIRST_ROWS = 16;

/** One row of the virtualised list: a section's heading, or up to eight of its emoji. */
type ListRow = { kind: "heading"; key: string; section: EmojiSection } | { kind: "emoji"; key: string; section: EmojiSection; items: EmojiItem[]; sectionEnd: boolean };

interface PickerState {
  sections: EmojiSection[];
  /** The list's rows, headings and rows of eight, and the row each section's heading is. */
  rows: ListRow[];
  headingRow: Record<string, number>;
  loading: boolean;
  query: string;
  setQuery: (query: string) => void;
  searchable: boolean;
  active: string;
  setActive: (key: string) => void;
  pick: (item: EmojiItem) => void;
  tone: EmojiSkinTone;
  setTone: (tone: EmojiSkinTone) => void;
  /** The emoji the preview names: the one last pressed down on, else the first listed. */
  preview: EmojiItem | undefined;
  setPressed: (item: EmojiItem) => void;
  heading: (section: EmojiSection) => string;
  strings?: Partial<KitStrings["emoji-picker"]>;
  scroller: { current: FlatList<ListRow> | null };
  testID?: string;
}
const PickerContext = createContext<PickerState | null>(null);

function usePicker(part: string): PickerState {
  const state = useContext(PickerContext);
  if (!state) throw new Error(`${part} is drawn inside an EmojiPicker`);
  return state;
}

export interface EmojiPickerProps extends RootProps {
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
  /**
   * The newest Unicode emoji version to list: an emoji whose `version` is higher is left out, as the OS's font would draw it as a box. Left out,
   * a conservative guess from the ThemeProvider's `os` and `osVersion` (`osEmojiVersion`).
   */
  emojiVersion?: number;
  /** The phone's bottom sheet: open, the picker rises in the host over a scrim (in place when no host is mounted). Left out, the picker is the panel alone, drawn where it is (under a ContextMenu's reactions, in a screen). */
  open?: boolean;
  /** The sheet was dismissed: a press on the scrim or the grabber, its close button, the screen reader's escape gesture or Android's back. The app sets `open` to false. */
  onOpenChange?: (open: boolean) => void;
  /** The sheet's title, with a close button beside it. Empty draws no title row; the sheet is then named by `accessibilityLabel`. */
  title?: string;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: ViewStyle;
  /** This picker's built-in text (the search's name, the headings, the empty line) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["emoji-picker"]>;
}

/**
 * The phone's EmojiPicker: the web's parts and names. Left alone it is the panel (1.2's: a search pill, then sections under their headings, in a
 * 260pt frame with a hairline edge), drawn where the app puts it. With `open` it is a bottom sheet in the app's overlay host over a scrim, or in
 * place when there is no host. Android's back, the grabber, the scrim and the screen reader's escape gesture dismiss the sheet; its search field
 * rises above the keyboard; a screen reader starts at its title (else the grabber). The list is virtualised (a FlatList of headings and rows of
 * eight), so the full set (`@antfabric/ui-core/emoji-data`) scrolls without mounting every emoji.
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
  open,
  onOpenChange,
  title = "",
  className,
  style,
  strings,
  testID,
  ...rest
}: EmojiPickerProps) {
  const { t, glass, os, osVersion } = useTheme();
  const hosted = useContext(PortalHostContext);
  const s = useStrings("emoji-picker", strings);
  const source = useEmojiSource(emojis ?? EMOJI);
  const [tone = "default", setTone] = useControllable(skinTone, onSkinToneChange);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [pressed, setPressed] = useState<EmojiItem | null>(null);
  const id = useId();
  const scroller = useRef<FlatList<ListRow> | null>(null);
  const recents = recent?.join("\u0000") ?? "";
  const version = emojiVersion ?? osEmojiVersion(os, osVersion);
  const sections = useMemo(
    () => emojiSections({ emojis: source.emojis, categories, recent: recents ? recents.split("\u0000") : [], query, emojiVersion: version }),
    [source.emojis, categories, recents, query, version],
  );
  const { rows, headingRow } = useMemo(() => {
    const out: ListRow[] = [];
    const at: Record<string, number> = {};
    sections.forEach((section, i) => {
      at[section.key] = out.length;
      out.push({ kind: "heading", key: `${section.key}:heading`, section });
      const last = Math.ceil(section.emojis.length / COLUMNS) - 1;
      for (let r = 0; r <= last; r++) out.push({ kind: "emoji", key: `${section.key}:${r}`, section, items: section.emojis.slice(r * COLUMNS, (r + 1) * COLUMNS), sectionEnd: r === last && i < sections.length - 1 });
    });
    return { rows: out, headingRow: at };
  }, [sections]);
  // A match count, said when the typing pauses (the empty line says its own words).
  const count = sections.reduce((n, section) => n + section.emojis.length, 0);
  useAnnounce(query.trim() && !source.loading ? (count ? s("resultCount", { count }) : s("empty")) : null);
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
  const state: PickerState = {
    sections,
    rows,
    headingRow,
    loading: source.loading,
    query,
    setQuery,
    searchable,
    active: sections.some((section) => section.key === active) ? active : (sections[0]?.key ?? ""),
    setActive,
    pick: (item) => onEmojiSelect?.(emojiInTone(item, tone)),
    tone,
    setTone,
    preview: pressed ?? sections[0]?.emojis[0],
    setPressed,
    heading,
    strings,
    scroller,
    testID,
  };
  // Android's back button closes the sheet; a screen reader starts at the title (else the grabber) when it opens.
  useBackHandler(() => onOpenChange?.(false), open === true);
  const titleRef = useRef<Text>(null);
  const grabber = useRef<View>(null);
  useEffect(() => {
    if (!open || Platform.OS === "web") return;
    const target = title ? titleRef.current : grabber.current;
    const node = target ? findNodeHandle(target) : null;
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, [open, title]);

  const panel = (
    <Enter
      testID={partId(testID, "emoji-picker", "root")}
      {...slotProps("emoji-picker")}
      role="group"
      motion="fade"
      accessibilityLabel={s("label")}
      accessibilityState={source.loading ? { busy: true } : undefined}
      {...(open === undefined ? rootProps(rest) : null)}
      className={nativeClasses(rootClass, className)}
      style={style}
    >
      {children ?? (
        <>
          <EmojiPickerSearch />
          <EmojiPickerLoading />
          <EmojiPickerList />
          <EmojiPickerEmpty />
        </>
      )}
    </Enter>
  );
  if (open === undefined) return <PickerContext.Provider value={state}>{panel}</PickerContext.Provider>;
  if (!open) return null;

  const close = () => onOpenChange?.(false);
  const inside = (
    <>
      <Pressable
        ref={grabber}
        testID={partId(testID, "emoji-picker", "handle")}
        accessibilityRole="button"
        accessibilityLabel={s("dismiss")}
        hitSlop={hitSlopTo(t.size.target.min, t.sheet.grabberHeight, t.sheet.grabberWidth)}
        onPress={close}
        className={emojiPickerSheet.handle}
      />
      {title ? (
        <View className={emojiPickerSheet.header}>
          <Text ref={titleRef} testID={partId(testID, "emoji-picker", "title")} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={emojiPickerSheet.title}>
            {title}
          </Text>
          <Button size="icon" variant="ghost" accessibilityLabel={s("close")} onPress={close}>
            <Icon name="x" />
          </Button>
        </View>
      ) : null}
      {panel}
      <View testID={partId(testID, "emoji-picker", "home")} className={emojiPickerSheet.home} />
    </>
  );
  const sheet = (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Enter
        testID={partId(testID, "emoji-picker", "sheet")}
        motion="slide-up"
        role="dialog"
        aria-modal
        accessibilityViewIsModal
        accessibilityLabel={title || s("label")}
        onAccessibilityEscape={close}
        {...rootProps(rest)}
        className={glass ? "self-stretch" : cn(emojiPickerSheet.sheet)}
      >
        {glass ? (
          // iOS 26's Liquid Glass (1.2's sheet): the card floats in from the edges as a glass surface; the Enter keeps the slide and the naming.
          <GlassSurface
            testID={partId(testID, "emoji-picker", "glass")}
            style={{ paddingHorizontal: t.space.gutter.pane, paddingTop: t.space.md, gap: t.space.xs }}
            glassStyle={{ marginHorizontal: t.space.sm, marginBottom: t.space.sm, borderRadius: t.sheet.glassRadius, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet }}
          >
            {inside}
          </GlassSurface>
        ) : (
          inside
        )}
      </Enter>
    </KeyboardAvoidingView>
  );
  // With a host (`ThemeProvider portalHost`) the sheet rises over the screen on a scrim whose backdrop closes it; the host renders it away from the
  // picker, so the parts' state is provided again. Without one it is drawn in place, as the check and the catalogue draw it.
  if (!hosted) return <PickerContext.Provider value={state}>{sheet}</PickerContext.Provider>;
  return (
    <Portal name={`${id}_emoji-picker`}>
      <PickerContext.Provider value={state}>
        <HostedScrim testID={testID} onBackdropPress={close}>
          {sheet}
        </HostedScrim>
      </PickerContext.Provider>
    </Portal>
  );
}

export interface EmojiPickerSearchProps {
  /** What the empty field says and its accessibility label. Default: the built-in "Search emoji". */
  placeholder?: string;
  className?: string;
  testID?: string;
}

/**
 * The search pill: it narrows the list to the emoji whose name, keywords or shortcodes hold what is typed (a leading `:` is ignored), and says how
 * many matched. Draws nothing when the picker is not `searchable`.
 */
export function EmojiPickerSearch({ placeholder, className, testID }: EmojiPickerSearchProps) {
  const { t } = useTheme();
  const picker = usePicker("EmojiPickerSearch");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (!picker.searchable) return null;
  const icon = searchIconClass;
  const name = placeholder ?? s("searchEmoji");
  return (
    <View testID={partId(picker.testID ?? testID, "emoji-picker", "search")} {...slotProps("emoji-picker-search")} className={searchClass}>
      <PartClasses.Provider value={{ icon: { slot: "emoji-picker-search-icon", className: icon, colorClassName: icon, testID: partId(picker.testID, "emoji-picker", "searchIcon") } }}>
        <Icon name="search" />
      </PartClasses.Provider>
      <TextInput
        testID={partId(picker.testID, "emoji-picker", "input")}
        {...slotProps("emoji-picker-search-input")}
        value={picker.query}
        onChangeText={picker.setQuery}
        placeholder={name}
        accessibilityLabel={name}
        placeholderTextColor={t.color.text.placeholder}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        maxFontSizeMultiplier={fontScale.control}
        className={nativeClasses(searchInputClass, className)}
      />
    </View>
  );
}

export interface EmojiPickerCategoriesProps {
  className?: string;
}

/** The bar of one button per section: a press scrolls the list to it and lights the button; the section on show is lit as the list scrolls. */
export function EmojiPickerCategories({ className }: EmojiPickerCategoriesProps) {
  const picker = usePicker("EmojiPickerCategories");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (!picker.sections.length) return null;
  const category = categoryClass;
  const own = splitType(category);
  return (
    // The bar scrolls sideways when its buttons are wider than the panel (the full set's ten), and spreads them when they are not.
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      testID={partId(picker.testID, "emoji-picker", "categories")}
      {...slotProps("emoji-picker-categories")}
      role="group"
      accessibilityLabel={s("categories")}
      className={emojiPickerSheet.categoriesScroll}
      contentContainerClassName={nativeClasses(categoriesClass, emojiPickerSheet.categoriesFill, className)}
    >
      {picker.sections.map((section) => {
        const lit = section.key === picker.active;
        const ink = nativeClasses(own.text, lit && emojiPickerSheet.categoryOnInk);
        return (
          <Pressable
            key={section.key}
            testID={partId(picker.testID, "emoji-picker", "category")}
            {...slotProps("emoji-picker-category")}
            accessibilityRole="button"
            accessibilityLabel={picker.heading(section)}
            accessibilityState={{ selected: lit }}
            onPress={() => {
              picker.setActive(section.key);
              picker.scroller.current?.scrollToIndex({ index: picker.headingRow[section.key] ?? 0, animated: true, viewPosition: 0 });
            }}
            className={nativeClasses(own.view, lit && emojiPickerSheet.categoryOn)}
          >
            <PartClasses.Provider value={{ icon: { slot: "emoji-picker-category-icon", className: categoryIconClass, colorClassName: ink } }}>
              <Icon name={section.icon ?? "smile"} />
            </PartClasses.Provider>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export interface EmojiPickerSkinToneProps {
  className?: string;
}

/** The tone chooser: six buttons, a raised hand in each tone, one of them chosen (a radio group). The choice is the picker's `skinTone`, reported through `onSkinToneChange`. */
export function EmojiPickerSkinTone({ className }: EmojiPickerSkinToneProps) {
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
  const option = splitType(skinToneOptionClass);
  return (
    <View testID={partId(picker.testID, "emoji-picker", "skinTone")} {...slotProps("emoji-picker-skin-tone")} accessibilityRole="radiogroup" accessibilityLabel={s("skinTone")} className={nativeClasses(skinToneClass, className)}>
      {EMOJI_SKIN_TONES.map((tone) => {
        const on = tone === picker.tone;
        return (
          <Pressable
            key={tone}
            testID={partId(picker.testID, "emoji-picker", "skinToneOption")}
            {...slotProps("emoji-picker-skin-tone-option")}
            accessibilityRole="radio"
            accessibilityLabel={names[tone]}
            accessibilityState={{ checked: on }}
            onPress={() => picker.setTone(tone)}
            className={nativeClasses(option.view, on && emojiPickerSheet.categoryOn)}
          >
            <Text maxFontSizeMultiplier={fontScale.chrome} className={option.text}>
              {emojiInTone(EMOJI_TONE_SAMPLE, tone)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface EmojiPickerListProps {
  className?: string;
}

/**
 * The grid, in sections under their headings, scrolling in the panel: a virtualised list (FlatList) of headings and rows of eight, so only the rows
 * near the view are mounted. Draws nothing while nothing matches the search.
 */
export function EmojiPickerList({ className }: EmojiPickerListProps) {
  const { t } = useTheme();
  const picker = usePicker("EmojiPickerList");
  const emoji = splitType(emojiClass);
  // Every row is placed without measuring it (so a category's jump lands on a row not drawn yet): a row of emoji is the emoji's height, and the
  // medium step more at a section's end; a heading is one height, read from the first heading drawn (it grows with the text size).
  const rowHeight = Number(useResolveClassNames(emoji.view).height) || t.size.target.min;
  const sectionGap = Number(useResolveClassNames(emojiPickerSheet.sectionEnd).paddingBottom) || 0;
  const [headingHeight, setHeadingHeight] = useState(0);
  const layout = useMemo(() => {
    const offsets: number[] = [];
    const lengths: number[] = [];
    let y = 0;
    for (const row of picker.rows) {
      const length = row.kind === "heading" ? headingHeight : rowHeight + (row.sectionEnd ? sectionGap : 0);
      offsets.push(y);
      lengths.push(length);
      y += length;
    }
    return { offsets, lengths };
  }, [picker.rows, rowHeight, sectionGap, headingHeight]);
  // The bar lights the section of the first row on show. FlatList takes one handler for its life, so it reads the latest picker through a ref.
  const latest = useRef(picker);
  latest.current = picker;
  const follow = useRef(({ viewableItems }: { viewableItems: ViewToken<ListRow>[] }) => {
    const first = viewableItems.find((v) => v.isViewable)?.item;
    if (first) latest.current.setActive(first.section.key);
  });
  if (!picker.sections.length) return null;
  const row = ({ item }: { item: ListRow }) =>
    item.kind === "heading" ? (
      <Text
        testID={partId(picker.testID, "emoji-picker", "heading")}
        {...slotProps("emoji-picker-heading")}
        accessibilityRole="header"
        maxFontSizeMultiplier={fontScale.content}
        onLayout={(e: LayoutChangeEvent) => {
          const height = e.nativeEvent.layout.height;
          if (Math.abs(height - headingHeight) > 0.5) setHeadingHeight(height);
        }}
        className={nativeClasses(headingClass, emojiPickerSheet.headingCell)}
      >
        {picker.heading(item.section)}
      </Text>
    ) : (
      <View testID={partId(picker.testID, "emoji-picker", "grid")} {...slotProps("emoji-picker-grid")} className={nativeClasses(gridClass, item.sectionEnd && emojiPickerSheet.sectionEnd)}>
        {item.items.map((one) => (
          <Pressable
            key={one.emoji}
            testID={partId(picker.testID, "emoji-picker", "emoji")}
            {...slotProps("emoji-picker-emoji")}
            accessibilityRole="button"
            accessibilityLabel={one.name}
            onPressIn={() => picker.setPressed(one)}
            onPress={() => picker.pick(one)}
            className={emoji.view}
          >
            {one.image ? (
              <Image {...slotProps("emoji-picker-emoji-image")} source={{ uri: one.image }} resizeMode="contain" accessibilityIgnoresInvertColors className={emojiImageClass} />
            ) : (
              <Text maxFontSizeMultiplier={fontScale.chrome} className={emoji.text}>
                {emojiInTone(one, picker.tone)}
              </Text>
            )}
          </Pressable>
        ))}
      </View>
    );
  return (
    <FlatList
      ref={picker.scroller}
      testID={partId(picker.testID, "emoji-picker", "list")}
      {...slotProps("emoji-picker-list")}
      data={picker.rows}
      extraData={picker.tone}
      keyExtractor={(item) => item.key}
      renderItem={row}
      getItemLayout={(_, index) => ({ length: layout.lengths[index] ?? 0, offset: layout.offsets[index] ?? 0, index })}
      initialNumToRender={FIRST_ROWS}
      maxToRenderPerBatch={FIRST_ROWS}
      windowSize={5}
      keyboardShouldPersistTaps="handled"
      onViewableItemsChanged={follow.current}
      className={nativeClasses(listClass, className)}
    />
  );
}

export interface EmojiPickerPreviewProps {
  className?: string;
}

/**
 * The footer that names the active emoji: the one last pressed down on, else the first listed: its glyph in the picker's tone, its name and its
 * first shortcode (`:thumbsup:`). Hidden from VoiceOver and TalkBack, which read each emoji's name on the emoji itself. Draws nothing while nothing
 * is listed.
 */
export function EmojiPickerPreview({ className }: EmojiPickerPreviewProps) {
  const picker = usePicker("EmojiPickerPreview");
  const item = picker.preview;
  if (!item) return null;
  const code = item.shortcodes?.[0];
  return (
    <View
      testID={partId(picker.testID, "emoji-picker", "preview")}
      {...slotProps("emoji-picker-preview")}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={nativeClasses(previewClass, className)}
    >
      {item.image ? (
        <Image {...slotProps("emoji-picker-emoji-image")} source={{ uri: item.image }} resizeMode="contain" accessibilityIgnoresInvertColors className={emojiImageClass} />
      ) : (
        <Text {...slotProps("emoji-picker-preview-emoji")} maxFontSizeMultiplier={fontScale.chrome} className={previewEmojiClass}>
          {emojiInTone(item, picker.tone)}
        </Text>
      )}
      <View {...slotProps("emoji-picker-preview-text")} className={previewTextClass}>
        <Text {...slotProps("emoji-picker-preview-name")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={previewNameClass}>
          {item.name}
        </Text>
        {code ? (
          <Text {...slotProps("emoji-picker-preview-shortcode")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={previewShortcodeClass}>
            {`:${code}:`}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export interface EmojiPickerLoadingProps {
  /** What it says. Default: the built-in "Loading emoji…". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while a lazy set (`emojis` as a loader) loads. Draws nothing once it has, or when the set was given whole. */
export function EmojiPickerLoading({ children, className }: EmojiPickerLoadingProps) {
  const picker = usePicker("EmojiPickerLoading");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (!picker.loading) return null;
  return (
    <Text testID={partId(picker.testID, "emoji-picker", "loading")} {...slotProps("emoji-picker-loading")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(loadingClass, className)}>
      {children ?? s("loading")}
    </Text>
  );
}

export interface EmojiPickerEmptyProps {
  /** What it says. Default: the built-in "No emoji found". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while nothing matches the search. Draws nothing while something does, or while a lazy set loads. */
export function EmojiPickerEmpty({ children, className }: EmojiPickerEmptyProps) {
  const picker = usePicker("EmojiPickerEmpty");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (picker.sections.length || picker.loading) return null;
  return (
    <Text testID={partId(picker.testID, "emoji-picker", "empty")} {...slotProps("emoji-picker-empty")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(emptyClass, className)}>
      {children ?? s("empty")}
    </Text>
  );
}
