import { Fragment, useMemo, useState, type ReactNode } from "react";
import { Image, Linking, ScrollView, Text, View, type ViewStyle } from "react-native";
import { defineVariants, parseRichText, richTextEmoji, richTextMatches, richTextPhone, richTextPlain, type RichTextBlock, type RichTextInline } from "@antfabric/ui-core";
import { withClassNames } from "../../lib/class-names";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";

/** The part names a `classNames` entry is keyed by. */
export type RichTextSlot = keyof typeof richTextPhone.slots;

const richText = defineVariants(richTextPhone, { merge: nativeClasses });

export interface RichTextProps extends RootProps {
  /**
   * The words, as markdown: `**bold**`, `*italic*`, `++underline++`, `~~strike~~`, `` `code` ``, `[words](https://…)` and bare addresses,
   * `@[Name](id)` mentions, `#[name](id)` channels, lists, fenced code and quotes. HTML is drawn as the text it is.
   */
  children: string;
  /** The current reader's id: a mention of it is drawn on the brand's fill. */
  currentUserId?: string;
  /** A link was pressed. Given, the kit calls it instead of opening the link. Left out, the link opens in the system's browser. */
  onLinkPress?: (url: string) => void;
  /** A mention was pressed, with the mentioned id. Given, mentions are pressable. */
  onMentionPress?: (id: string) => void;
  /** A channel was pressed, with its id. Given, channels are pressable. */
  onChannelPress?: (id: string) => void;
  /** Words to mark, as a find found them: every match (case-insensitive) in the text of paragraphs, links and code, on the find role (`bg-find`; the current one on `bg-find-selected`), the warning's pale wash unless a theme sets it. */
  highlight?: string;
  /** Which of this text's matches is the current one, counted from 0 in the order they are drawn (-1: none). */
  highlightCurrent?: number;
  /**
   * A workspace's own emoji: each name, without its colons, to its picture's URL (`{ shipit: "https://…/shipit.png" }`). A `:shipit:` in the words
   * (never in code) is drawn as that picture, the body's size, inside the paragraph; a name the map does not hold stays words. A find does not
   * match inside one: pass the same map to `richTextMatchCount`.
   */
  emoji?: Readonly<Record<string, string>>;
  /** Classes per part (`rich-text-paragraph`, `rich-text-code-block`, `rich-text-mention`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<RichTextSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** A list's bullets by depth, as a phone has no list markers of its own. */
const BULLETS = ["•", "◦", "▪"] as const;

/**
 * The phone's RichText: the same markdown, parsed by `parseRichText` (core), drawn as `Text` (a paragraph, its marks nested in it) and `View`s
 * (lists, quotes, code). Never markup from the input. A link opens only `http:`, `https:` and `mailto:`, in the system's browser.
 */
export function RichText({ children, currentUserId = "", onLinkPress, onMentionPress, onChannelPress, highlight = "", highlightCurrent = -1, emoji, classNames, className, style, testID, ...rest }: RichTextProps) {
  const source = typeof children === "string" ? children : "";
  const blocks = useMemo(() => parseRichText(source), [source]);
  const c = withClassNames(richText(), classNames);
  // Pictures that failed to load: their `:name:` is drawn as words instead.
  const [broken, setBroken] = useState<ReadonlySet<string>>(() => new Set());

  // Every text leaf is drawn here, the one place a find's matches split the words: each match a nested Text, counted in drawing order.
  let matched = 0;
  const leaf = (text: string): ReactNode => {
    if (!highlight) return text;
    const pieces = richTextMatches(text, highlight);
    if (pieces.length === 1 && !pieces[0]!.match) return text;
    return pieces.map((p, k) => {
      if (!p.match) return p.text;
      const current = matched++ === highlightCurrent;
      return (
        <Text key={k} {...slotProps("rich-text-highlight")} className={current ? nativeClasses(c["rich-text-highlight"], c["rich-text-highlight-current"]) : c["rich-text-highlight"]}>
          {p.text}
        </Text>
      );
    });
  };

  // The words of paragraphs, marks and links (never code): a custom emoji the map names is its picture, the rest goes on to `leaf`. A device
  // reads a paragraph's words and skips a picture inside it, so a paragraph that draws one is labelled with its words (`pictures` counts them).
  let pictures = 0;
  const words = (text: string): ReactNode => {
    const pieces = richTextEmoji(text, emoji);
    if (pieces.length === 1 && !pieces[0]!.src) return leaf(text);
    return pieces.map((p, k) => {
      if (!p.src || broken.has(p.src)) return <Fragment key={k}>{leaf(p.text)}</Fragment>;
      pictures++;
      return (
        <Image
          key={k}
          {...slotProps("rich-text-emoji")}
          source={{ uri: p.src }}
          resizeMode="contain"
          accessibilityLabel={p.text}
          accessibilityIgnoresInvertColors
          onError={() => setBroken((was) => new Set(was).add(p.src!))}
          className={c["rich-text-emoji"]}
        />
      );
    });
  };

  const inline = (nodes: RichTextInline[]): ReactNode[] =>
    nodes.map((n, i) => {
      switch (n.type) {
        case "text":
          return words(n.text);
        case "break":
          return "\n";
        case "strong":
        case "emphasis":
        case "underline":
        case "strike": {
          const slot = n.type === "strong" ? "rich-text-strong" : n.type === "emphasis" ? "rich-text-emphasis" : n.type === "underline" ? "rich-text-underline" : "rich-text-strike";
          return (
            <Text key={i} {...slotProps(slot)} className={c[slot]}>
              {inline(n.children)}
            </Text>
          );
        }
        case "code":
          return (
            <Text key={i} {...slotProps("rich-text-code")} className={c["rich-text-code"]}>
              {leaf(n.text)}
            </Text>
          );
        case "link":
          return (
            <Text
              key={i}
              {...slotProps("rich-text-link")}
              accessibilityRole="link"
              onPress={() => {
                if (onLinkPress) onLinkPress(n.href);
                else void Linking.openURL(n.href);
              }}
              className={c["rich-text-link"]}
            >
              {inline(n.children)}
            </Text>
          );
        case "mention": {
          const self = !!currentUserId && n.id === currentUserId;
          return (
            <Text
              key={i}
              {...slotProps("rich-text-mention")}
              accessibilityRole={onMentionPress ? "button" : undefined}
              onPress={onMentionPress ? () => onMentionPress(n.id) : undefined}
              className={self ? nativeClasses(c["rich-text-mention"], c["rich-text-mention-self"]) : c["rich-text-mention"]}
            >
              {`@${n.name}`}
            </Text>
          );
        }
        case "channel":
          return (
            <Text key={i} {...slotProps("rich-text-channel")} accessibilityRole={onChannelPress ? "button" : undefined} onPress={onChannelPress ? () => onChannelPress(n.id) : undefined} className={c["rich-text-channel"]}>
              {`#${n.name}`}
            </Text>
          );
      }
    });

  const block = (b: RichTextBlock, i: number, quoted: boolean, depth: number): ReactNode => {
    switch (b.type) {
      case "paragraph": {
        const before = pictures;
        const drawn = inline(b.children);
        return (
          <Text
            key={i}
            testID={partId(testID, "rich-text", "paragraph")}
            {...slotProps("rich-text-paragraph")}
            accessibilityLabel={pictures > before ? richTextPlain([b]) : undefined}
            maxFontSizeMultiplier={fontScale.content}
            className={quoted ? nativeClasses(c["rich-text-paragraph"], c["rich-text-quote-text"]) : c["rich-text-paragraph"]}
          >
            {drawn}
          </Text>
        );
      }
      case "codeBlock":
        // It scrolls sideways rather than wrap.
        return (
          <ScrollView key={i} horizontal testID={partId(testID, "rich-text", "codeBlock")} {...slotProps("rich-text-code-block")} className={c["rich-text-code-block"]}>
            <Text maxFontSizeMultiplier={fontScale.content} {...slotProps("rich-text-code-block-text")} className={c["rich-text-code-block-text"]}>
              {leaf(b.text)}
            </Text>
          </ScrollView>
        );
      case "quote":
        return (
          <View key={i} testID={partId(testID, "rich-text", "quote")} {...slotProps("rich-text-quote")} className={c["rich-text-quote"]}>
            {b.children.map((x, k) => block(x, k, true, depth))}
          </View>
        );
      case "list":
        return (
          <View key={i} role="list" testID={partId(testID, "rich-text", "list")} {...slotProps("rich-text-list")} className={c["rich-text-list"]}>
            {b.items.map((item, k) => (
              <View key={k} role="listitem" {...slotProps("rich-text-list-item")} className={c["rich-text-list-item"]}>
                <Text aria-hidden={!b.ordered} maxFontSizeMultiplier={fontScale.content} {...slotProps("rich-text-list-marker")} className={quoted ? nativeClasses(c["rich-text-list-marker"], c["rich-text-quote-text"]) : c["rich-text-list-marker"]}>
                  {b.ordered ? `${b.start + k}.` : BULLETS[depth % BULLETS.length]}
                </Text>
                <View {...slotProps("rich-text-list-body")} className={c["rich-text-list-body"]}>
                  {item.map((x, j) => block(x, j, quoted, depth + 1))}
                </View>
              </View>
            ))}
          </View>
        );
    }
  };

  return (
    <View {...rootProps(rest)} testID={partId(testID, "rich-text", "root")} {...slotProps("rich-text")} className={nativeClasses(c["rich-text"], className)} style={style}>
      {blocks.map((b, i) => block(b, i, false, 0))}
    </View>
  );
}
