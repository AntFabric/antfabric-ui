import { Fragment, useMemo, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { defineVariants, parseRichText, richTextEmoji, richTextMatches, richTextSpec, useStrings, type KitStrings, type RichTextBlock, type RichTextInline } from "@antfabric/ui-core";
import { withClassNames } from "../../lib/class-names";
import { visuallyHidden } from "../../lib/style";
import { cn } from "../../lib/utils";

/** The part names a `classNames` entry is keyed by. */
export type RichTextSlot = keyof typeof richTextSpec.slots;

const richText = defineVariants(richTextSpec, { merge: cn });

export interface RichTextProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * The words, as markdown: `**bold**`, `*italic*`, `++underline++`, `~~strike~~`, `` `code` ``, `[words](https://…)` and bare addresses,
   * `@[Name](id)` mentions, `#[name](id)` channels, lists, fenced code and quotes. HTML is drawn as the text it is.
   */
  children: string;
  /** The current reader's id: a mention of it is drawn on the brand's fill, and heard as "…, you". */
  currentUserId?: string;
  /** A link was clicked. Given, the kit calls it instead of opening the link (a modified click still opens it). Left out, the link opens in a new tab. */
  onLinkPress?: (url: string) => void;
  /** A mention was clicked, with the mentioned id and its button as `anchor` (a person's card hangs from it). Given, mentions are buttons. */
  onMentionPress?: (id: string, anchor: HTMLElement) => void;
  /** A channel was clicked, with its id and its button as `anchor`. Given, channels are buttons. */
  onChannelPress?: (id: string, anchor: HTMLElement) => void;
  /**
   * Words to mark, as a find in the conversation found them: every match (case-insensitive) in the text of paragraphs, links and code is drawn
   * on the find role (`bg-find`, `color.background.find.default`; the current one on `bg-find-selected`), the warning's pale wash unless a
   * theme sets it. `richTextMatchCount(children, highlight)` (core) counts them in the same order.
   */
  highlight?: string;
  /** Which of this text's matches is the current one, counted from 0 in the order they are drawn (-1: none). It is marked `aria-current`. */
  highlightCurrent?: number;
  /**
   * A workspace's own emoji: each name, without its colons, to its picture's URL (`{ shipit: "https://…/shipit.png" }`). A `:shipit:` in the words
   * (never in code) is drawn as that picture, one line tall, named `:shipit:`; a name the map does not hold stays words. A find does not match
   * inside one: pass the same map to `richTextMatchCount`.
   */
  emoji?: Readonly<Record<string, string>>;
  /** This instance's built-in text (what a screen reader hears after a mention of you). */
  strings?: Partial<KitStrings["rich-text"]>;
  /** Classes per part (`rich-text-paragraph`, `rich-text-code-block`, `rich-text-mention`, …), merged over each part's own. */
  classNames?: Partial<Record<RichTextSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A click the browser should keep: a new tab, a new window, a download, or not the main button. */
const modified = (e: MouseEvent) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/**
 * A message's or a comment's words, drawn from the markdown they were written in: the marks, code, links, mentions and channels, lists and
 * quotes. Never markup from the input: the words are parsed by `parseRichText` (core) and drawn as elements, and HTML stays text. A link opens
 * only `http:`, `https:` and `mailto:`.
 */
export function RichText({ children, currentUserId = "", onLinkPress, onMentionPress, onChannelPress, highlight = "", highlightCurrent = -1, emoji, strings, classNames, className, style, ...props }: RichTextProps) {
  const str = useStrings("rich-text", strings);
  const source = typeof children === "string" ? children : "";
  const blocks = useMemo(() => parseRichText(source), [source]);
  const c = withClassNames(richText(), classNames);
  // Pictures that failed to load: their `:name:` is drawn as words instead.
  const [broken, setBroken] = useState<ReadonlySet<string>>(() => new Set());

  // Every text leaf is drawn here, the one place a find's matches split the words: each match a <mark>, counted in drawing order.
  let matched = 0;
  const leaf = (text: string): ReactNode => {
    if (!highlight) return text;
    const pieces = richTextMatches(text, highlight);
    if (pieces.length === 1 && !pieces[0]!.match) return text;
    return pieces.map((p, k) => {
      if (!p.match) return p.text;
      const current = matched++ === highlightCurrent;
      return (
        <mark key={k} data-slot="rich-text-highlight" data-current={current || undefined} aria-current={current || undefined} className={c["rich-text-highlight"]}>
          {p.text}
        </mark>
      );
    });
  };

  // The words of paragraphs, marks and links (never code): a custom emoji the map names is its picture, the rest goes on to `leaf`.
  const words = (text: string): ReactNode => {
    const pieces = richTextEmoji(text, emoji);
    if (pieces.length === 1 && !pieces[0]!.src) return leaf(text);
    return pieces.map((p, k) =>
      p.src && !broken.has(p.src) ? (
        <img
          key={k}
          data-slot="rich-text-emoji"
          src={p.src}
          alt={p.text}
          draggable={false}
          onError={() => setBroken((was) => new Set(was).add(p.src!))}
          className={c["rich-text-emoji"]}
        />
      ) : (
        <Fragment key={k}>{leaf(p.text)}</Fragment>
      ),
    );
  };

  const inline = (nodes: RichTextInline[]): ReactNode[] =>
    nodes.map((n, i) => {
      switch (n.type) {
        case "text":
          return words(n.text);
        case "break":
          return <br key={i} />;
        case "strong":
          return (
            <strong key={i} data-slot="rich-text-strong" className={c["rich-text-strong"]}>
              {inline(n.children)}
            </strong>
          );
        case "emphasis":
          return (
            <em key={i} data-slot="rich-text-emphasis" className={c["rich-text-emphasis"]}>
              {inline(n.children)}
            </em>
          );
        case "underline":
          return (
            <u key={i} data-slot="rich-text-underline" className={c["rich-text-underline"]}>
              {inline(n.children)}
            </u>
          );
        case "strike":
          return (
            <s key={i} data-slot="rich-text-strike" className={c["rich-text-strike"]}>
              {inline(n.children)}
            </s>
          );
        case "code":
          return (
            <code key={i} data-slot="rich-text-code" className={c["rich-text-code"]}>
              {leaf(n.text)}
            </code>
          );
        case "link":
          return (
            <a
              key={i}
              data-slot="rich-text-link"
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                if (!onLinkPress || modified(e)) return;
                e.preventDefault();
                onLinkPress(n.href);
              }}
              className={c["rich-text-link"]}
            >
              {inline(n.children)}
            </a>
          );
        case "mention": {
          const self = !!currentUserId && n.id === currentUserId;
          const words = (
            <>
              {`@${n.name}`}
              {self ? <span style={visuallyHidden}>{str("saidYou")}</span> : null}
            </>
          );
          return onMentionPress ? (
            <button key={i} type="button" data-slot="rich-text-mention" data-pressable="true" data-self={self || undefined} onClick={(e: MouseEvent<HTMLButtonElement>) => onMentionPress(n.id, e.currentTarget)} className={c["rich-text-mention"]}>
              {words}
            </button>
          ) : (
            <span key={i} data-slot="rich-text-mention" data-self={self || undefined} className={c["rich-text-mention"]}>
              {words}
            </span>
          );
        }
        case "channel":
          return onChannelPress ? (
            <button key={i} type="button" data-slot="rich-text-channel" data-pressable="true" onClick={(e: MouseEvent<HTMLButtonElement>) => onChannelPress(n.id, e.currentTarget)} className={c["rich-text-channel"]}>
              {`#${n.name}`}
            </button>
          ) : (
            <span key={i} data-slot="rich-text-channel" className={c["rich-text-channel"]}>
              {`#${n.name}`}
            </span>
          );
      }
    });

  const block = (b: RichTextBlock, i: number): ReactNode => {
    switch (b.type) {
      case "paragraph":
        return (
          <p key={i} dir="auto" data-slot="rich-text-paragraph" className={c["rich-text-paragraph"]}>
            {inline(b.children)}
          </p>
        );
      case "codeBlock":
        // It scrolls sideways rather than wrap, so it is a tab stop: a keyboard can scroll it.
        return (
          <pre key={i} tabIndex={0} dir="ltr" data-slot="rich-text-code-block" data-language={b.language || undefined} className={c["rich-text-code-block"]}>
            {leaf(b.text)}
          </pre>
        );
      case "quote":
        return (
          <blockquote key={i} data-slot="rich-text-quote" className={c["rich-text-quote"]}>
            {b.children.map(block)}
          </blockquote>
        );
      case "list": {
        const items = b.items.map((item, k) => (
          <li key={k} data-slot="rich-text-list-item" className={c["rich-text-list-item"]}>
            {item.map(block)}
          </li>
        ));
        return b.ordered ? (
          <ol key={i} start={b.start === 1 ? undefined : b.start} data-slot="rich-text-list" data-ordered="true" className={c["rich-text-list"]}>
            {items}
          </ol>
        ) : (
          <ul key={i} data-slot="rich-text-list" className={c["rich-text-list"]}>
            {items}
          </ul>
        );
      }
    }
  };

  return (
    <div data-slot="rich-text" {...props} className={cn(c["rich-text"], className)} style={style}>
      {blocks.map(block)}
    </div>
  );
}
