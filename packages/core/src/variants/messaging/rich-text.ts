import type { VariantSpec } from "../../variants";

/**
 * RichText: a message's or a comment's words, drawn from the markdown they were written in (`parseRichText`, `../../rich-text.ts`).
 *
 * - `rich-text`: the column of blocks, in the body type.
 * - `rich-text-paragraph`: a paragraph; a line break inside it is kept.
 * - `rich-text-strong`, `rich-text-emphasis`, `rich-text-underline`, `rich-text-strike`: the marks.
 * - `rich-text-code`: code in a line, in the mono face on the muted fill; `rich-text-code-block`: a fenced block, which scrolls sideways
 *   rather than wrap or overflow, and takes focus so a keyboard can scroll it.
 * - `rich-text-quote`: a quote, a rule down its leading side and its words muted.
 * - `rich-text-list` and `rich-text-list-item`: a bulleted or numbered list, nested by indentation. Its marker is set here, never left to the
 *   browser: an app's Tailwind preflight sets `list-style: none` on every `ul` and `ol`. Disc at every depth (a circle or a square would be an
 *   arbitrary value) and decimal for a numbered list (`data-ordered`), in the muted ink the phone's markers have.
 * - `rich-text-link`: a link, as Message's `message-link`.
 * - `rich-text-mention`: `@Name` on the brand's soft fill; the current reader's own (`data-self`) on the brand's fill. A button when the app
 *   handles `onMentionPress`. `rich-text-channel`: `#name` in the link's ink, a button when the app handles `onChannelPress`.
 * - `rich-text-emoji`: a custom emoji (`emoji`), its picture inline, one line tall (`h-lh`, square, its picture contained) and on the line's
 *   bottom, so the line keeps its height.
 * - `rich-text-highlight`: words a find matched (`highlight`), a `<mark>` on the find role (`bg-find`, `color.background.find.default`: the
 *   warning's pale wash unless a theme sets it) in the words' own ink (a browser's yellow and black are reset); the current match
 *   (`data-current`) on the current-match role (`bg-find-selected`, `color.background.find.selected`: the warning tag's amber unless a theme
 *   sets it) with the warning tag's tuned ink and the warning's edge.
 *
 * Every other default an app's preflight resets is set here too: margins (`m-0`), the mono face and size of code, a link's ink and underline,
 * the weight of bold, and a button's fill, ink, corners and padding.
 *
 * The phone draws its own classes over the same slots (`richTextPhone`): a paragraph is a `Text` with its marks nested in it, so the type is
 * on each `Text`, and a list draws its own markers.
 */

/** A `<button>` that reads as the words around it (a mention or a channel the app handles). */
const inline = "appearance-none border-0 border-solid border-transparent m-0 py-0 [font-family:inherit] text-size-inherit leading-[inherit] [text-align:inherit]";

export const richTextSpec = {
  slots: {
    "rich-text": "flex flex-col box-border min-w-0 max-w-full gap-2 font-sans text-body text-foreground wrap-anywhere",
    "rich-text-paragraph": "block box-border m-0 min-w-0 whitespace-pre-wrap",
    "rich-text-strong": "font-bold",
    "rich-text-emphasis": "italic",
    "rich-text-underline": "underline underline-offset-2",
    "rich-text-strike": "line-through",
    "rich-text-code": "px-1 py-px rounded-tag bg-muted font-mono text-size-body-sm text-foreground-strong box-decoration-clone",
    "rich-text-code-block":
      "block box-border m-0 min-w-0 max-w-full overflow-x-auto px-3 py-2 rounded-control border border-solid border-border bg-muted font-mono text-size-body-sm leading-5 text-foreground-strong whitespace-pre wrap-normal [outline:none] focus-visible:shadow-focus",
    "rich-text-quote": "flex flex-col box-border min-w-0 m-0 gap-2 ps-3 border-0 border-s-2 border-solid border-border-strong text-muted-foreground",
    "rich-text-list": "block box-border min-w-0 m-0 ps-6 space-y-1 list-disc data-[ordered=true]:list-decimal marker:text-muted-foreground",
    "rich-text-list-item": "box-border min-w-0 ps-0.5 space-y-1",
    "rich-text-link": "text-link underline underline-offset-2 hover:text-primary-text focus-visible:shadow-focus rounded-tag",
    "rich-text-mention": `${inline} px-0.5 rounded-tag bg-primary-soft text-primary-soft-foreground font-medium box-decoration-clone data-[pressable=true]:cursor-pointer data-[pressable=true]:hover:underline focus-visible:shadow-focus data-[self=true]:bg-primary data-[self=true]:text-primary-foreground`,
    "rich-text-channel": `${inline} px-0 rounded-tag bg-transparent text-link font-medium data-[pressable=true]:cursor-pointer data-[pressable=true]:hover:underline focus-visible:shadow-focus`,
    "rich-text-highlight":
      "rounded-tag bg-find text-inherit box-decoration-clone data-[current=true]:bg-find-selected data-[current=true]:text-tag-warning-foreground data-[current=true]:outline data-[current=true]:outline-1 data-[current=true]:outline-warning-border",
    "rich-text-emoji": "inline-block h-lh aspect-square align-bottom object-contain",
  },
} as const satisfies VariantSpec;

/**
 * What the phone draws (`defineVariants(richTextPhone, { merge: nativeClasses })`), over the same slots. A paragraph is one `Text` and every mark
 * a `Text` inside it, so a mark carries only what it changes (a nested `Text` draws no padding or corners on a device: a mention and inline code
 * are their fill alone). The phone's own: `rich-text-list-marker` (a bullet or a number, drawn by the list, as a phone has no markers),
 * `rich-text-list-body`, `rich-text-code-block-text` (the block's words inside its horizontal scroller), `rich-text-quote-text` (the muted ink
 * a quote's paragraphs take, since a `View` passes no colour down), `rich-text-mention-self` (the current reader's mention, over
 * `rich-text-mention`) and `rich-text-highlight-current` (the current match, over `rich-text-highlight`: a nested `Text` draws no edge). A custom
 * emoji (`rich-text-emoji`) is an `Image` inside the paragraph's `Text`, which a device sets on the text's baseline: it is the body's size, 16,
 * not its 22 line, so it does not rise into the line above.
 */
export const richTextPhone = {
  slots: {
    "rich-text": "mobile:min-w-0 max-w-full gap-2",
    "rich-text-paragraph": "font-sans font-normal text-body text-foreground",
    "rich-text-strong": "font-sans font-bold",
    "rich-text-emphasis": "italic",
    "rich-text-underline": "underline",
    "rich-text-strike": "line-through",
    "rich-text-code": "font-mono text-size-body-sm bg-muted text-foreground-strong",
    "rich-text-code-block": "max-w-full rounded-control border border-border bg-muted",
    "rich-text-code-block-text": "px-3 py-2 font-mono text-size-body-sm leading-5 text-foreground-strong",
    "rich-text-quote": "mobile:min-w-0 gap-2 ps-3 border-s-2 border-border-strong",
    "rich-text-quote-text": "text-muted-foreground",
    "rich-text-list": "mobile:min-w-0 gap-1",
    "rich-text-list-item": "flex-row mobile:min-w-0 gap-1.5",
    "rich-text-list-marker": "min-w-4 font-sans font-normal text-body text-muted-foreground text-right",
    "rich-text-list-body": "flex-1 mobile:min-w-0 gap-1",
    "rich-text-link": "underline text-link",
    "rich-text-mention": "font-sans font-medium bg-primary-soft text-primary-soft-foreground",
    "rich-text-mention-self": "bg-primary text-primary-foreground",
    "rich-text-channel": "font-sans font-medium text-link",
    "rich-text-highlight": "bg-find",
    "rich-text-highlight-current": "bg-find-selected text-tag-warning-foreground",
    "rich-text-emoji": "size-4",
  },
} as const satisfies VariantSpec;
