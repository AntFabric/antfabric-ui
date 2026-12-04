import { customEmoji } from "../../samples";
import type { ComponentDocs } from "../../types";

/** The catalogue's message: every part RichText draws, in one plain update. */
const SAMPLE = [
  "**Release notes** are ready for review, @[Aisha Bello](u-aisha). Two things before Thursday:",
  "",
  "1. Read the ~~old~~ *new* migration steps in #[platform-eng](c-platform-eng)",
  "2. Run `npm test` on the branch, on ++both++ targets:",
  "   - web and desktop",
  "   - phone",
  "",
  "> Ship it once the checklist is green.",
  "",
  "```sh",
  "git checkout release/2.4 && npm test",
  "```",
  "",
  "The full list is at https://example.com/docs/release_notes_v2.",
].join("\n");

const docs: ComponentDocs = {
  id: "rich-text",
  name: "Rich text",
  category: "messaging",
  level: "molecule",
  status: "draft",
  description:
    "A message's or a comment's words, drawn from the markdown they were written in: bold, italic, underline, strike, code, links, @mentions and #channels, lists, quotes and code blocks. HTML in the words is drawn as text, never as markup, and a link opens only http, https and mailto.",
  kind: "pattern",
  props: {},
  parts: {
    root: {
      slot: "rich-text",
      element: "div",
      description: "The column of blocks the words parse into: paragraphs, lists, quotes and code blocks, in the body type.",
      required: true,
      props: {
        children: {
          type: "string",
          required: true,
          sample: SAMPLE,
          description:
            "The words, as markdown. Inline: **bold** (or __bold__), *italic* (or _italic_), ++underline++, ~~strike~~, `code`, [words](https://…), bare https://, http:// and www. addresses, @[Name](id) mentions and #[name](id) channels, and \\ escapes. Blocks: paragraphs (a blank line between them; a single line break is kept), - * + bulleted and 1. 1) numbered lists nested by indentation, ``` or ~~~ fenced code, and > quotes. A marker opens only at the start of a word and closes only at its end, so snake_case_name, 2*3*4 and C++ stay as written. Headings, tables, images and HTML are not in the subset: they are drawn as the text they are.",
        },
        currentUserId: {
          type: "string",
          default: "",
          description: "The current reader's id: a mention of it is drawn on the brand's fill instead of its soft wash, and on web and desktop heard as \"@Name, you\".",
        },
        highlight: {
          type: "string",
          default: "",
          description: "Words to mark, as a find in the conversation found them (FindBar): every match, case-insensitive, in the text of paragraphs, links, inline code and code blocks is drawn on the find colour (`color.background.find.default`, `bg-find`: the warning's pale wash unless the theme sets it). A mention's or a channel's name is not searched, nor a custom emoji drawn as its picture, and a match is found within one run of words (not across a mark's edge). `richTextMatchCount(children, highlight, emoji)` from ui-core counts the matches in the same order, for FindBar's `total`.",
        },
        highlightCurrent: {
          type: "number",
          default: -1,
          description: "Which of this text's matches is the current one, counted from 0 in the order they are drawn (-1: none): the current-match colour (`color.background.find.selected`, `bg-find-selected`: the warning tag's amber unless the theme sets it) in the warning tag's ink, with the warning's edge on web and desktop, and `aria-current`.",
        },
        emoji: {
          type: "object",
          description:
            "A workspace's own emoji: each name, without its colons, to its picture's URL ({ shipit: \"https://…/shipit.png\" }). A :shipit: in the words (in paragraphs, marks, links and quotes) is drawn as its picture: on web and desktop one line tall and square, on the line's bottom so the line keeps its height, with :shipit: as its accessible name; on the phone an Image the body's size inside the paragraph. A name the map does not hold stays words, code is never touched, and a picture that fails to load is drawn as its :name:.",
        },
        onLinkPress: {
          type: "event",
          args: "url: string",
          description:
            "A link was pressed, with its address (a bare www. address as https://). Given, the kit calls it instead of opening the link, so the app can route its own addresses or ask first; on web and desktop a modified click (a new tab, a new window) still opens it. Left out, a link opens in a new tab (target=\"_blank\", rel=\"noopener noreferrer\") on web and desktop, and in the system's browser on the phone.",
        },
        onMentionPress: {
          type: "event",
          args: "id: string, anchor?: HTMLElement",
          description: "A mention was pressed, with the id from @[Name](id). On web and desktop it is also called with `anchor`, the mention's button, for a person's card to hang from. Given, mentions are buttons; left out, they are words.",
        },
        onChannelPress: {
          type: "event",
          args: "id: string, anchor?: HTMLElement",
          description: "A channel was pressed, with the id from #[name](id) (and, on web and desktop, `anchor`, its button). Given, channels are buttons; left out, they are words.",
        },
        className: { type: "string", description: "Classes over the root, merged over its own. On the phone, through Uniwind." },
        classNames: {
          type: "object",
          description:
            "Classes per part, merged over each part's own: an object keyed by the part's slot (rich-text-paragraph, rich-text-strong, rich-text-code, rich-text-code-block, rich-text-quote, rich-text-list, rich-text-list-item, rich-text-link, rich-text-mention, rich-text-channel, rich-text-emoji, …).",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Elements drawn from core's `parseRichText` (a typed tree, no dependency, no innerHTML): <p>, <strong>, <em>, <u>, <s>, <code>, <a>, <ul>/<ol>/<li>, <blockquote> and <pre>, each with its slot's classes from the shared spec (packages/core/src/variants/messaging/rich-text.ts). A mention or a channel is a <button> when the app handles it.",
      import: "import { RichText } from \"@antfabric/ui-react/chat\"",
      notes: [
        "Give Message its words as children, `<Message author=… time=…><RichText>{text}</RichText></Message>`, and leave `body` empty: `body` stays the plain-text shortcut.",
        "The mention and channel syntax is the app's to write: a composer that picks a person writes @[Name](id), so the name is the one the person had when it was sent and the id is what `onMentionPress` reports. An app that stores mentions apart from the text writes them into it before drawing.",
        "Underline is ++words++, not CommonMark's __words__ (which stays bold, so markdown pasted from elsewhere means what it meant there); a CommonMark reader shows ++words++ as written.",
        "Find matches read two colour roles a theme sets: `color.background.find.default` (`bg-find`, every match) and `color.background.find.selected` (`bg-find-selected`, the current one), per scheme in `defineTheme({ tokens: { schemes: { light: { color: { background: { find: { default, selected } } } } } } })`. Left alone they are the warning's pale wash and the warning tag's amber, which is what RichText drew before the roles existed. The current match keeps the warning tag's ink and the warning's edge, so a theme that moves it far from amber checks that ink against it.",
      ],
      keyboard: [
        { keys: "Tab", action: "Moves to each link, each handled mention or channel, and each code block (which scrolls sideways with the arrows)" },
        { keys: "Enter", action: "Opens the link, or presses the mention or channel" },
        { keys: "Space", action: "Presses the mention or channel" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same file as web, at the desktop's body size.",
      import: "import { RichText } from \"@antfabric/ui-react/chat\"",
      notes: ["A desktop webview may not open target=\"_blank\" by itself: an app whose shell does not passes `onLinkPress` and opens the address in the system's browser."],
      keyboard: [
        { keys: "Tab", action: "Moves to each link, each handled mention or channel, and each code block" },
        { keys: "Enter", action: "Opens the link, or presses the mention or channel" },
      ],
    },
    mobile: {
      status: "ready",
      base: "The same tree drawn as React Native views (richTextPhone over the same slots): a paragraph is one Text with its marks nested in it, a list draws its own bullets and numbers, and a code block is a horizontal ScrollView.",
      import: "import { RichText } from \"@antfabric/ui-react-native/chat\"",
      notes: [
        "A nested Text draws no padding or corners on a device, so a mention and inline code are their fill alone.",
        "A link opens with Linking.openURL unless the app passes `onLinkPress`.",
        "Inside Message, the words are one screen-reader stop (its accessible View): links and mentions in it are reached through the rotor's Links on iOS, not as stops of their own.",
        "A custom emoji is an Image inside the paragraph's Text: a device sets it on the text's baseline, so it is the body's size (16), not its 22 line, and a paragraph that draws one is labelled with its words (:shipit: included), as a screen reader skips a picture inside a Text. React Native draws PNG, JPEG, GIF and WebP pictures, not SVG.",
        "Find matches read the same two roles as web and desktop, `bg-find` and `bg-find-selected` (through Uniwind, from the theme's tokens); the current match has no edge on a device, as a nested Text draws none.",
      ],
      gestures: [
        { gesture: "Tap a link", action: "Opens it (or calls `onLinkPress`)" },
        { gesture: "Tap a mention or channel", action: "Calls `onMentionPress` or `onChannelPress`, when the app passes one" },
        { gesture: "Swipe a code block sideways", action: "Scrolls a long line" },
      ],
    },
  },
  a11y: {
    notes: [
      "Lists are lists: <ul>, <ol> (with its start number) and <li> on web and desktop, role list and listitem on the phone, where a numbered item's number is read and a bullet is not.",
      "A link is an <a href> (a link on the phone); a mention or a channel the app handles is a button, reached by Tab and pressed with Enter or Space. One it does not handle is words.",
      "A code block takes focus on web and desktop, so a long line can be scrolled from the keyboard, and draws the focus ring when it has it.",
      "A mention of the current reader is never only its colour: on web and desktop it is heard as \"@Name, you\".",
      "Each paragraph is dir=\"auto\", so a right-to-left sentence among left-to-right ones reads in its own direction; a code block is always left to right.",
      "A custom emoji's picture is named by its :name: (alt on web and desktop), so it is read as it was written.",
    ],
  },
  examples: [
    { name: "A message", props: {}, width: 520 },
    {
      name: "Marks",
      props: { children: "**Bold**, *italic*, ++underlined++, ~~struck~~ and `inline code`, and ***bold italic*** together." },
      width: 520,
    },
    {
      name: "Mentions and channels",
      props: { children: "@[Marcus Chen](u-marcus) and @[Aisha Bello](u-aisha), can you take the rota question to #[design-crit](c-design-crit)?", currentUserId: "u-aisha" },
      width: 520,
    },
    {
      name: "Links",
      props: { children: "The [handbook](https://example.com/handbook) has the steps; the raw notes are at www.example.com/notes. Questions to [the team](mailto:team@example.com)." },
      width: 520,
    },
    {
      name: "Nested lists",
      props: { children: "Before the freeze:\n\n- Web\n  - Update the changelog\n  - Tag the release\n    1. Draft\n    2. Publish\n- Phone\n  - Bump the build number" },
      width: 520,
    },
    {
      name: "Quote and code",
      props: { children: "> Can we keep the old flag for one more release?\n\nYes, behind a check:\n\n```ts\nif (flags.legacyExport) exportV1(rows);\n```" },
      width: 520,
    },
    {
      name: "Custom emoji",
      description: "A workspace's own emoji (emoji, a name to its picture): each :name: the map holds is drawn as its picture, one line tall.",
      props: { children: "Release 2.4 is out :shipit: thanks for the reviews :lgtm: :party-parrot:\n\n- **Web** :shipit:\n- Phone, next week", emoji: customEmoji },
      width: 520,
    },
    {
      name: "Find matches",
      description: "A find for \"release\" (FindBar): every match on the find colour (`bg-find`), the second the current one (`bg-find-selected`).",
      props: { highlight: "release", highlightCurrent: 1 },
      width: 520,
    },
  ],
  edgeCases: [
    {
      title: "Markers that never close",
      platforms: ["web", "desktop", "mobile"],
      handling: "A marker with no closer at the end of a word is drawn as the text it is; nothing after it is swallowed into bold or italic.",
      example: { name: "Unclosed markers", props: { children: "**Bold that never ends, *italic too, and ~~a strike" }, width: 520 },
    },
    {
      title: "Emphasis inside emphasis",
      platforms: ["web", "desktop", "mobile"],
      handling: "Marks nest: italic inside bold, bold inside italic, and a run of three (***both***) is both.",
      example: { name: "Nested emphasis", props: { children: "**Bold with *italic* inside**, *italic with **bold** inside*, and ***both at once***." }, width: 520 },
    },
    {
      title: "Markers inside words",
      platforms: ["web", "desktop", "mobile"],
      handling: "A marker opens only at the start of a word and closes only at its end, so identifiers, sums and language names stay as written.",
      example: { name: "Markers inside words", props: { children: "Rename snake_case_name to camelCase, 2*3*4 is 24, and C++ is not C." }, width: 520 },
    },
    {
      title: "Addresses with underscores and brackets",
      platforms: ["web", "desktop", "mobile"],
      handling: "A bare address is read before any mark, so its underscores are its own, a closing bracket it opened stays in it, and the full stop after it goes back to the sentence.",
      example: { name: "URLs with underscores", props: { children: "See https://example.com/wiki/Release_notes_(2024) and _www.example.com/a_b_c_." }, width: 520 },
    },
    {
      title: "Code that looks like markdown",
      platforms: ["web", "desktop", "mobile"],
      handling: "Code, in a line or a block, is drawn exactly as written: no marks, links or mentions inside it, and an unclosed fence runs to the end.",
      example: { name: "Markdown in code", props: { children: "Write `**not bold**` and `@[Name](id)` as they are:\n\n```md\n# Not a heading\n- **not** a list item\n```" }, width: 520 },
    },
    {
      title: "Custom emoji in code, and names the map does not hold",
      platforms: ["web", "desktop", "mobile"],
      handling: "Only a :name: the emoji map holds is drawn as a picture: one it does not hold, and every :name: in code, stays as written. A colon that closes an unknown name may open the next, so 10:30:shipit: draws the picture after 10:30.",
      example: { name: "Emoji, code and unknown names", props: { children: "Ship at 10:30:shipit: but `:shipit:` in code stays words, and so does :not-an-emoji:.", emoji: customEmoji }, width: 520 },
    },
    {
      title: "HTML and unsafe links",
      platforms: ["web", "desktop", "mobile"],
      handling: "HTML is drawn as the text it is. A link to anything but http, https or mailto (javascript:, data:, a relative path) is drawn as the text it was written as, never as a link.",
      example: { name: "HTML as text", props: { children: "<b>not bold</b> <img src=x onerror=alert(1)> and [a trap](javascript:alert(1)) stay words." }, width: 520 },
    },
    {
      title: "A long line of code",
      platforms: ["web", "desktop", "mobile"],
      handling: "A code block never wraps or overflows its message: it scrolls sideways, and on web and desktop it takes focus so the arrows scroll it.",
      example: { name: "Long code line", props: { children: "```\ncurl -X POST https://api.example.com/v2/channels/platform-eng/messages -H 'Content-Type: application/json' -d '{\"text\":\"hello\"}'\n```" }, width: 360 },
    },
    {
      title: "Nothing to draw",
      platforms: ["web", "desktop", "mobile"],
      handling: "Empty words, or only blank lines, draw an empty root and no paragraph.",
      example: { name: "Empty", props: { children: "" }, width: 520 },
    },
    {
      title: "A number at the start of a sentence",
      platforms: ["web", "desktop", "mobile"],
      handling: "As in CommonMark, a message that starts \"2024. \" is a numbered list from 2024; inside a paragraph only \"1. \" starts a list, so a number mid-message stays words. Write 2024\\. to keep it a sentence.",
      example: { name: "Numbered start", props: { children: "We shipped it.\n2024. A good year.\n\n2024\\. Still a sentence." }, width: 520 },
    },
    {
      title: "An app with Tailwind's preflight",
      platforms: ["web", "desktop"],
      handling: "Preflight takes every list's markers, margins and padding away, sets code in the default mono face at 1em, and gives links and buttons the surrounding ink. RichText sets each of these on its own parts (disc bullets at every depth, decimal numbers, in the muted ink), so it draws the same with preflight or without; `pnpm check rich-text` holds the spec to it.",
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "Each paragraph takes its own direction from its words, a quote's rule and a list's indent sit on the inline-start side, and a code block stays left to right.",
    },
  ],
  related: ["message", "composer"],
};

export default docs;
