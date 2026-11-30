import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, findNodeHandle, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import {
  EMOJI,
  EMOJI_CATEGORIES,
  defineVariants,
  emojiPickerSheet,
  emojiPickerSpec,
  emojiSections,
  toneEmoji,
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

export type { EmojiCategory, EmojiItem, EmojiSkinTone } from "@antfabric/ui-core";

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
  "emoji-picker-group": groupClass,
  "emoji-picker-heading": headingClass,
  "emoji-picker-grid": gridClass,
  "emoji-picker-emoji": emojiClass,
  "emoji-picker-empty": emptyClass,
} = defineVariants(emojiPickerSpec, { merge: nativeClasses })();

/** The entrance, with Uniwind reading its `className` (the panel and the sheet are Animated views). */
const Enter = withUniwind(Entering);

interface PickerState {
  sections: EmojiSection[];
  query: string;
  setQuery: (query: string) => void;
  searchable: boolean;
  active: string;
  setActive: (key: string) => void;
  pick: (item: EmojiItem) => void;
  glyph: (item: EmojiItem) => string;
  heading: (section: EmojiSection) => string;
  strings?: Partial<KitStrings["emoji-picker"]>;
  /** Where each section starts in the list, from its layout: what a category button scrolls to and the scroll lights. */
  offsets: { current: Record<string, number> };
  scroller: { current: ScrollView | null };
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
 * rises above the keyboard; a screen reader starts at its title (else the grabber).
 */
export function EmojiPicker({
  children,
  onEmojiSelect,
  recent,
  skinTone = "default",
  searchable = true,
  emojis = EMOJI as EmojiItem[],
  categories = EMOJI_CATEGORIES as EmojiCategory[],
  open,
  onOpenChange,
  title = "",
  className,
  style,
  strings,
  testID,
  ...rest
}: EmojiPickerProps) {
  const { t, glass } = useTheme();
  const hosted = useContext(PortalHostContext);
  const s = useStrings("emoji-picker", strings);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const id = useId();
  const offsets = useRef<Record<string, number>>({});
  const scroller = useRef<ScrollView | null>(null);
  const recents = recent?.join("\u0000") ?? "";
  const sections = useMemo(() => emojiSections({ emojis, categories, recent: recents ? recents.split("\u0000") : [], query }), [emojis, categories, recents, query]);
  // A match count, said when the typing pauses (the empty line says its own words).
  const count = sections.reduce((n, section) => n + section.emojis.length, 0);
  useAnnounce(query.trim() ? (count ? s("resultCount", { count }) : s("empty")) : null);
  const headings: Record<string, string> = { frequent: s("frequent"), smileys: s("smileys"), symbols: s("symbols") };
  const heading = (section: EmojiSection) => section.label ?? headings[section.key] ?? section.key;
  const state: PickerState = {
    sections,
    query,
    setQuery,
    searchable,
    active: sections.some((section) => section.key === active) ? active : (sections[0]?.key ?? ""),
    setActive,
    pick: (item) => onEmojiSelect?.(toneEmoji(item.emoji, skinTone, !!item.tones)),
    glyph: (item) => toneEmoji(item.emoji, skinTone, !!item.tones),
    heading,
    strings,
    offsets,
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
      {...(open === undefined ? rootProps(rest) : null)}
      className={nativeClasses(rootClass, className)}
      style={style}
    >
      {children ?? (
        <>
          <EmojiPickerSearch />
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

/** The search pill: it narrows the list to the emoji whose name or keywords hold what is typed, and says how many matched. Draws nothing when the picker is not `searchable`. */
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
    <View testID={partId(picker.testID, "emoji-picker", "categories")} {...slotProps("emoji-picker-categories")} role="group" accessibilityLabel={s("categories")} className={nativeClasses(categoriesClass, className)}>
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
              picker.scroller.current?.scrollTo({ y: picker.offsets.current[section.key] ?? 0, animated: true });
            }}
            className={nativeClasses(own.view, lit && emojiPickerSheet.categoryOn)}
          >
            <PartClasses.Provider value={{ icon: { slot: "emoji-picker-category-icon", className: categoryIconClass, colorClassName: ink } }}>
              <Icon name={section.icon ?? "smile"} />
            </PartClasses.Provider>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface EmojiPickerListProps {
  className?: string;
}

/** The grid, in sections under their headings, scrolling in the panel. Draws nothing while nothing matches the search. */
export function EmojiPickerList({ className }: EmojiPickerListProps) {
  const picker = usePicker("EmojiPickerList");
  const emoji = splitType(emojiClass);
  if (!picker.sections.length) return null;
  const follow = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    let current = picker.sections[0]?.key ?? "";
    for (const section of picker.sections) if ((picker.offsets.current[section.key] ?? 0) <= y + 1) current = section.key;
    picker.setActive(current);
  };
  return (
    <ScrollView
      ref={picker.scroller}
      testID={partId(picker.testID, "emoji-picker", "list")}
      {...slotProps("emoji-picker-list")}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={64}
      onScroll={follow}
      className={nativeClasses(listClass, className)}
      contentContainerClassName="gap-2"
    >
      {picker.sections.map((section) => (
        <View
          key={section.key}
          testID={partId(picker.testID, "emoji-picker", "group")}
          {...slotProps("emoji-picker-group")}
          role="group"
          accessibilityLabel={picker.heading(section)}
          onLayout={(e: LayoutChangeEvent) => void (picker.offsets.current[section.key] = e.nativeEvent.layout.y)}
          className={groupClass}
        >
          <Text testID={partId(picker.testID, "emoji-picker", "heading")} {...slotProps("emoji-picker-heading")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={headingClass}>
            {picker.heading(section)}
          </Text>
          <View testID={partId(picker.testID, "emoji-picker", "grid")} {...slotProps("emoji-picker-grid")} className={gridClass}>
            {section.emojis.map((item) => (
              <Pressable
                key={item.emoji}
                testID={partId(picker.testID, "emoji-picker", "emoji")}
                {...slotProps("emoji-picker-emoji")}
                accessibilityRole="button"
                accessibilityLabel={item.name}
                onPress={() => picker.pick(item)}
                className={emoji.view}
              >
                <Text maxFontSizeMultiplier={fontScale.chrome} className={emoji.text}>
                  {picker.glyph(item)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export interface EmojiPickerEmptyProps {
  /** What it says. Default: the built-in "No emoji found". */
  children?: ReactNode;
  className?: string;
}

/** What the panel says while nothing matches the search. Draws nothing while something does. */
export function EmojiPickerEmpty({ children, className }: EmojiPickerEmptyProps) {
  const picker = usePicker("EmojiPickerEmpty");
  const { strings } = picker;
  const s = useStrings("emoji-picker", strings);
  if (picker.sections.length) return null;
  return (
    <Text testID={partId(picker.testID, "emoji-picker", "empty")} {...slotProps("emoji-picker-empty")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(emptyClass, className)}>
      {children ?? s("empty")}
    </Text>
  );
}
