/**
 * RichText's parser proved on a table (`parseRichText`, `richTextHref`, `richTextPlain` in `@antfabric/ui-core`): each case an input and the
 * tree it must give, so a change to what the subset reads shows as a line here. `pnpm check docs` and `pnpm check rich-text` run it. The kits'
 * drawing of the same inputs is held by the docs examples and edge cases (`packages/docs/src/components/messaging/rich-text.ts`), which the
 * renders check draws on every OS.
 *
 * The same run proves the editor's two directions (`richTextToDoc`, `richTextFromDoc`, `richTextInlineToDoc`): markdown read into a document
 * and written back comes back as written (or as its one canonical spelling), documents typed by hand are written as the markdown they must be
 * (escapes, lossy cases), and a few hundred random documents keep every word and come back the same a second time.
 */
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { parseRichText, richTextEmoji, richTextFromDoc, richTextHref, richTextInlineToDoc, richTextMatchCount, richTextMatches, richTextPlain, richTextSpec, richTextToDoc, type RichTextBlock, type RichTextDocNode, type RichTextInline } from "@antfabric/ui-core";
import { RichText } from "@antfabric/ui-react/chat";

const t = (text: string): RichTextInline => ({ type: "text", text });
const p = (...children: RichTextInline[]): RichTextBlock => ({ type: "paragraph", children });
const br: RichTextInline = { type: "break" };
const mark = (type: "strong" | "emphasis" | "underline" | "strike", ...children: RichTextInline[]): RichTextInline => ({ type, children });
const code = (text: string): RichTextInline => ({ type: "code", text });
const link = (href: string, text = href): RichTextInline => ({ type: "link", href, children: [t(text)] });
const list = (ordered: boolean, start: number, ...items: RichTextBlock[][]): RichTextBlock => ({ type: "list", ordered, start, items });

const PARSE: [what: string, input: string, want: RichTextBlock[]][] = [
  ["empty", "", []],
  ["only blank lines", "\n  \n\n", []],
  ["one paragraph", "Hello", [p(t("Hello"))]],
  ["a line break is kept", "one\ntwo", [p(t("one"), br, t("two"))]],
  ["a blank line splits paragraphs", "one\n\ntwo", [p(t("one")), p(t("two"))]],
  ["windows line ends", "one\r\ntwo", [p(t("one"), br, t("two"))]],
  ["bold, both ways", "**a** __b__", [p(mark("strong", t("a")), t(" "), mark("strong", t("b")))]],
  ["italic, both ways", "*a* _b_", [p(mark("emphasis", t("a")), t(" "), mark("emphasis", t("b")))]],
  ["underline and strike", "++a++ ~~b~~", [p(mark("underline", t("a")), t(" "), mark("strike", t("b")))]],
  ["bold italic", "***a***", [p(mark("strong", mark("emphasis", t("a"))))]],
  ["italic inside bold", "**a *b* c**", [p(mark("strong", t("a "), mark("emphasis", t("b")), t(" c")))]],
  ["bold inside italic", "*a **b** c*", [p(mark("emphasis", t("a "), mark("strong", t("b")), t(" c")))]],
  ["unclosed markers stay text", "**a *b ~~c", [p(t("**a *b ~~c"))]],
  ["a marker before a space does not open", "a * b * c", [p(t("a * b * c"))]],
  ["markers inside words stay text", "snake_case_name 2*3*4 C++ and C++", [p(t("snake_case_name 2*3*4 C++ and C++"))]],
  ["an escape", "\\*a\\* \\_b\\_", [p(t("*a* _b_"))]],
  ["inline code is taken as written", "`**a** @[N](x)`", [p(code("**a** @[N](x)"))]],
  ["a longer code fence holds a backtick", "``a ` b``", [p(code("a ` b"))]],
  ["an unclosed backtick is text", "`a", [p(t("`a"))]],
  ["html is text", "<b>a</b> <script>x</script>", [p(t("<b>a</b> <script>x</script>"))]],
  ["a link", "[docs](https://example.com/a_b)", [p(link("https://example.com/a_b", "docs"))]],
  ["a link's words take marks", "[**a**](https://e.com)", [p({ type: "link", href: "https://e.com", children: [mark("strong", t("a"))] })]],
  ["a mailto link", "[us](mailto:a@example.com)", [p(link("mailto:a@example.com", "us"))]],
  ["a javascript link is text", "[x](javascript:alert(1))", [p(t("[x](javascript:alert(1))"))]],
  ["a hidden scheme is text", "[x](java\tscript:alert(1))", [p(t("[x](java\tscript:alert(1))"))]],
  ["a data link is text", "[x](data:text/html,hi)", [p(t("[x](data:text/html,hi)"))]],
  ["a relative link is text", "[x](/help)", [p(t("[x](/help)"))]],
  ["a bare address keeps its underscores", "see https://example.com/a_b_c.", [p(t("see "), link("https://example.com/a_b_c"), t("."))]],
  ["a bare address keeps a bracket it opened", "https://e.com/w/A_(b)", [p(link("https://e.com/w/A_(b)"))]],
  ["a bare address gives back a bracket it did not", "(https://e.com/a)", [p(t("("), link("https://e.com/a"), t(")"))]],
  ["www becomes https", "www.example.com/x", [p(link("https://www.example.com/x", "www.example.com/x"))]],
  ["an address in italic", "_https://e.com/a_b_", [p(mark("emphasis", link("https://e.com/a_b")))]],
  ["a scheme alone is text", "http:// and https://", [p(t("http:// and https://"))]],
  ["a mention and a channel", "@[Priya Raman](u1) in #[platform-eng](c9)", [p({ type: "mention", id: "u1", name: "Priya Raman" }, t(" in "), { type: "channel", id: "c9", name: "platform-eng" })]],
  ["a plain @ and # are text", "@Priya #1", [p(t("@Priya #1"))]],
  ["a mention with no id is text", "@[Priya]() @[Priya]", [p(t("@[Priya]() @[Priya]"))]],
  ["no mention inside a link's words", "[@[A](u1)](https://e.com)", [p({ type: "link", href: "https://e.com", children: [t("@[A](u1)")] })]],
  ["a bulleted list", "- a\n* b\n+ c", [list(false, 1, [p(t("a"))]), list(false, 1, [p(t("b"))]), list(false, 1, [p(t("c"))])]],
  ["a list of three", "- a\n- b\n- c", [list(false, 1, [p(t("a"))], [p(t("b"))], [p(t("c"))])]],
  ["a numbered list keeps its start", "3. a\n4. b", [list(true, 3, [p(t("a"))], [p(t("b"))])]],
  ["two levels and three", "- a\n  - b\n    - c\n- d", [list(false, 1, [p(t("a")), list(false, 1, [p(t("b")), list(false, 1, [p(t("c"))])])], [p(t("d"))])]],
  ["a bullet list under a numbered item", "1. a\n   - b\n2. c", [list(true, 1, [p(t("a")), list(false, 1, [p(t("b"))])], [p(t("c"))])]],
  ["a two-space nest under a number", "1. a\n  - b", [list(true, 1, [p(t("a")), list(false, 1, [p(t("b"))])])]],
  ["a line that is not indented continues the item", "- a\nb", [list(false, 1, [p(t("a"), br, t("b"))])]],
  ["a bullet breaks a paragraph", "a\n- b", [p(t("a")), list(false, 1, [p(t("b"))])]],
  ["only 1. breaks a paragraph", "a\n2. b\n1. c", [p(t("a"), br, t("2. b")), list(true, 1, [p(t("c"))])]],
  ["**bold** at a line's start is not an item", "**a** b", [p(mark("strong", t("a")), t(" b"))]],
  ["a quote", "> a\n> b", [{ type: "quote", children: [p(t("a"), br, t("b"))] }]],
  ["a quote in a quote", "> a\n>> b", [{ type: "quote", children: [p(t("a")), { type: "quote", children: [p(t("b"))] }] }]],
  ["a fence", "```ts\nconst a = **b**;\n<div>\n```", [{ type: "codeBlock", language: "ts", text: "const a = **b**;\n<div>" }]],
  ["a tilde fence", "~~~\n- x\n~~~\nafter", [{ type: "codeBlock", language: "", text: "- x" }, p(t("after"))]],
  ["an unclosed fence runs to the end", "```\na\n\nb", [{ type: "codeBlock", language: "", text: "a\n\nb" }]],
  ["backticks on one line are code", "```a```", [p(code("a"))]],
  ["bold code, then code", "**`a`** and `b`", [p(mark("strong", code("a")), t(" and "), code("b"))]],
  ["four markers are text", "****", [p(t("****"))]],
  ["headings are text", "# Title", [p(t("# Title"))]],
];

const HREF: [string, string | null][] = [
  ["https://example.com", "https://example.com"],
  ["HTTP://EXAMPLE.COM", "HTTP://EXAMPLE.COM"],
  ["mailto:a@example.com", "mailto:a@example.com"],
  ["www.example.com", "https://www.example.com"],
  ["javascript:alert(1)", null],
  ["JaVaScRiPt:alert(1)", null],
  [" javascript:alert(1)", null],
  ["java\u0000script:alert(1)", null],
  ["vbscript:x", null],
  ["data:text/html,x", null],
  ["file:///etc/passwd", null],
  ["/relative", null],
  ["//example.com", null],
  ["https:", null],
  ["https://exa mple.com", null],
];

/** Markdown that comes back from the editor as it was written: read into a document, then written out. */
const ROUND_TRIP: string[] = [
  "",
  "Hello",
  "one\ntwo",
  "one\n\ntwo",
  "**a** _b_ ++c++ ~~d~~ `e`",
  "**a _b_ c**",
  "_a **b** c_",
  "**`npm i`** and `x`",
  "snake_case_name 2*3*4 C++",
  "\\*a\\* is not italic",
  "``a ` b``",
  "[docs](https://example.com/a_b)",
  "see https://example.com/a_b_c.",
  "www.example.com/x",
  "_https://example.com/a_b_",
  "@[Priya Raman](u1) in #[platform-eng](c9)",
  "Notes from today's crit:\n1. Tighten the empty states\n2. Ship it",
  "- a\n- b\n- c",
  "3. a\n4. b",
  "- a\n  - b\n    - c\n- d",
  "1. a\n   - b\n2. c",
  "- a\n\n* b",
  "- a\n\nafter",
  "a\n\n2. b",
  "> a\n> b",
  "> a\n> > b",
  "```ts\nconst a = **b**;\n<div>\n```",
  "```\n- x\n```\nafter",
  "````md\n```\nx\n```\n````",
  "1\\. not a list\n\\- nor this\n\\> nor a quote",
  "C:\\Users\\x",
];

/** Markdown with more than one spelling, and the one the editor writes. */
const CANONICAL: [input: string, written: string][] = [
  ["__a__ *b*", "**a** _b_"],
  ["***a***", "**_a_**"],
  ["[**a**](https://e.com)", "**[a](https://e.com)**"],
  ["> a\n>> b", "> a\n> > b"],
  ["~~~\n- x\n~~~\nafter", "```\n- x\n```\nafter"],
  ["* a\n+ b", "- a\n\n* b"],
  ["Trailing spaces   \nand a line", "Trailing spaces\nand a line"],
  ["one\n\n\n\ntwo", "one\n\ntwo"],
];

const tx = (text: string, ...marks: string[]): RichTextDocNode => ({
  type: "text",
  text,
  ...(marks.length ? { marks: marks.map((m) => (m.startsWith("link:") ? { type: "link", attrs: { href: m.slice(5) } } : { type: m })) } : {}),
});
const para = (...content: RichTextDocNode[]): RichTextDocNode => (content.length ? { type: "paragraph", content } : { type: "paragraph" });
const docOf = (...content: RichTextDocNode[]): RichTextDocNode => ({ type: "doc", content });
const item = (...content: RichTextDocNode[]): RichTextDocNode => ({ type: "listItem", content });

/** Documents as an editor holds them, and the markdown they must be written as: escapes, line starts, pills, and what markdown cannot hold. */
const WRITE: [what: string, doc: RichTextDocNode, markdown: string][] = [
  ["lines and an empty line", docOf(para(tx("a")), para(tx("b")), para(), para(tx("c"))), "a\nb\n\nc"],
  ["markers typed as words are escaped", docOf(para(tx("*a* and **b** typed"))), "\\*a\\* and \\*\\*b\\*\\* typed"],
  ["a line that would start a block is escaped", docOf(para(tx("- not a list")), para(tx("1. nor this")), para(tx("> nor a quote"))), "\\- not a list\n1\\. nor this\n\\> nor a quote"],
  ["a year at a line's start is not a list", docOf(para(tx("2024. A good year"))), "2024\\. A good year"],
  ["spaces move out of a mark", docOf(para(tx("a"), tx(" b ", "bold"), tx("c"))), "a **b** c"],
  ["a mark inside a word is dropped, its words kept", docOf(para(tx("bo"), tx("ld", "bold"), tx(" x"))), "bold x"],
  ["marks side by side take different markers", docOf(para(tx("a", "italic"), tx("b", "bold"))), "_a_**b**"],
  ["a link with words", docOf(para(tx("see "), tx("the docs", "link:https://e.com/x"), tx("."))), "see [the docs](https://e.com/x)."],
  ["a link that is its address stays bare", docOf(para(tx("go "), tx("https://e.com/x", "link:https://e.com/x"), tx(" now"))), "go https://e.com/x now"],
  ["an address glued to a mark is written in full", docOf(para(tx("https://e.com/x", "link:https://e.com/x"), tx("z", "bold"))), "[https://e.com/x](https://e.com/x)**z**"],
  ["a link to javascript: is dropped", docOf(para(tx("x", "link:javascript:alert(1)"))), "x"],
  ["mention syntax typed as words is escaped", docOf(para(tx("@[x](y)"))), "@\\[x\\](y)"],
  ["a pill", docOf(para(tx("hi "), { type: "mention", attrs: { id: "u1", label: "Priya Raman" } }, tx(" in "), { type: "channel", attrs: { id: "c9", label: "platform-eng" } })), "hi @[Priya Raman](u1) in #[platform-eng](c9)"],
  ["a pill whose id holds a space is its words", docOf(para({ type: "mention", attrs: { id: "u 1", label: "Priya" } })), "@Priya"],
  ["code that holds backticks", docOf(para(tx("a`b", "code"), tx(" "), tx("`x", "code"))), "``a`b`` `` `x ``"],
  ["bold code", docOf(para(tx("x", "bold", "code"))), "**`x`**"],
  ["two code spans side by side are one", docOf(para(tx("a", "code"), tx("b", "code", "underline")), para(tx("c"))), "`a`++`b`++\nc"],
  ["two bullet lists", docOf({ type: "bulletList", content: [item(para(tx("a")))] }, { type: "bulletList", content: [item(para(tx("b")))] }), "- a\n\n* b"],
  ["a code block that holds a fence", docOf({ type: "codeBlock", attrs: { language: "md" }, content: [tx("```\nx\n```")] }), "````md\n```\nx\n```\n````"],
  ["a code block in a list", docOf({ type: "orderedList", attrs: { start: 1 }, content: [item(para(tx("a")), { type: "codeBlock", content: [tx("  x\n\ny")] }), item(para(tx("b")))] }), "1. a\n   ```\n     x\n\n   y\n   ```\n2. b"],
  ["an empty last item goes", docOf({ type: "bulletList", content: [item(para(tx("a"))), item(para())] }), "- a"],
  ["an empty quote goes", docOf({ type: "blockquote", content: [para()] }), ""],
  ["a backslash before markup", docOf(para(tx("ends with \\"), tx("b", "bold"))), "ends with \\\\**b**"],
  ["hard breaks are lines", docOf(para(tx("a"), { type: "hardBreak" }, tx("b"), { type: "hardBreak" }, { type: "hardBreak" }, tx("c"))), "a\nb\n\nc"],
];

/** A document of random words, marks, pills and blocks, from a seed: for the property checks below. */
function randomDoc(seed: number): RichTextDocNode {
  let n = seed;
  const rnd = () => (n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]!;
  const BITS = ["a", "b", " ", "*", "_", "~", "+", "`", "[", "]", "(", ")", "@", "#", "\\", "-", "1", ".", ">", "https://e.com/a_b", "www.x.io", ":"];
  const MARKS = ["bold", "italic", "underline", "strike", "code"];
  const LINKS = ["link:https://e.com/x", "link:https://e.com/(a)", "link:mailto:a@b.c"];
  const words = () => Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => pick(BITS)).join("");
  const line = () =>
    para(...Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => (rnd() < 0.1 ? { type: "mention", attrs: { id: `u${Math.floor(rnd() * 9)}`, label: "Ana B" } } : tx(words(), ...MARKS.filter(() => rnd() < 0.2), ...(rnd() < 0.2 ? [pick(LINKS)] : [])))));
  const block = (depth: number): RichTextDocNode => {
    const r = rnd();
    if (depth < 2 && r < 0.15) return { type: pick(["bulletList", "orderedList"]), attrs: { start: pick([1, 1, 3]) }, content: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => item(line(), ...(rnd() < 0.3 ? [block(depth + 1)] : []))) };
    if (depth < 2 && r < 0.22) return { type: "blockquote", content: [line(), ...(rnd() < 0.3 ? [block(depth + 1)] : [])] };
    if (r < 0.28) return { type: "codeBlock", attrs: { language: pick([null, "ts"]) }, content: [tx(`${words()}\n${words()}`)] };
    if (r < 0.35) return para();
    return line();
  };
  return docOf(...Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => block(0)));
}

/** Each failure as a line: the case, what it gave and what it should have. */
export function richTextProofs(): { cases: number; failures: string[] } {
  const failures: string[] = [];
  let cases = 0;
  const same = (what: string, got: unknown, want: unknown) => {
    cases++;
    if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  };
  for (const [what, input, want] of PARSE) same(`parseRichText, ${what} (${JSON.stringify(input)})`, parseRichText(input), want);
  for (const [input, want] of HREF) same(`richTextHref(${JSON.stringify(input)})`, richTextHref(input), want);
  same("richTextPlain", richTextPlain(parseRichText("**Hi** @[A](u) in #[b](c)\n\n- x\n- `y`")), "Hi @A in #b\nx\ny");
  // A find's matches (`highlight`): case-insensitive, without overlap, left to right, within one run of words; the count in drawing order.
  same("richTextMatches, none", richTextMatches("Release notes", ""), [{ text: "Release notes", match: false }]);
  same("richTextMatches, case and edges", richTextMatches("Release the release", "release"), [{ text: "Release", match: true }, { text: " the ", match: false }, { text: "release", match: true }]);
  same("richTextMatches, no overlap", richTextMatches("aaa", "aa"), [{ text: "aa", match: true }, { text: "a", match: false }]);
  same("richTextMatchCount, paragraphs, links and code, never a mention", richTextMatchCount("Ship @[Ship](u) [ship it](https://x.y) `ship`\n\n```\nship\n```", "ship"), 4);
  same("richTextMatchCount, not across a mark's edge", richTextMatchCount("bo**ld**", "bold"), 0);
  // A workspace's own emoji: a `:name:` the map holds is a picture, any other stays words; a colon closing an unknown name may open the next.
  const pics = { shipit: "https://x.y/shipit.png", "party-parrot": "https://x.y/pp.gif" };
  same("richTextEmoji, no map", richTextEmoji("ship :shipit:", undefined), [{ text: "ship :shipit:" }]);
  same("richTextEmoji, known and unknown", richTextEmoji("go :shipit: :nope: :party-parrot:!", pics), [{ text: "go " }, { text: ":shipit:", src: pics.shipit }, { text: " :nope: " }, { text: ":party-parrot:", src: pics["party-parrot"] }, { text: "!" }]);
  same("richTextEmoji, an unknown name's colon opens the next", richTextEmoji("at 10:30:shipit:", pics), [{ text: "at 10:30" }, { text: ":shipit:", src: pics.shipit }]);
  same("richTextEmoji, adjacent", richTextEmoji(":shipit::shipit:", pics), [{ text: ":shipit:", src: pics.shipit }, { text: ":shipit:", src: pics.shipit }]);
  same("richTextEmoji, never the object's own keys", richTextEmoji(":constructor: :toString: :__proto__:", pics), [{ text: ":constructor: :toString: :__proto__:" }]);
  same("richTextMatchCount, not inside a picture but in code", richTextMatchCount("shipit :shipit: `:shipit:`", "shipit", pics), 2);
  const emojiHtml = renderToString(createElement(RichText, { children: "ok :shipit: `:shipit:` :nope:", emoji: pics }));
  same("RichText draws a known :name: as its picture, named by it, and leaves code and unknown names as words", [(emojiHtml.match(/data-slot="rich-text-emoji"/g) ?? []).length, /<img[^>]*alt=":shipit:"/.test(emojiHtml), emojiHtml.includes(">:shipit:</code>"), emojiHtml.includes(":nope:")], [1, true, true, true]);
  // The editor's two directions.
  const back = (md: string) => richTextFromDoc(richTextToDoc(md));
  for (const md of ROUND_TRIP) same(`richTextFromDoc(richTextToDoc(${JSON.stringify(md)}))`, back(md), md);
  for (const [input, written] of CANONICAL) same(`richTextFromDoc(richTextToDoc(${JSON.stringify(input)}))`, back(input), written);
  for (const [what, doc, markdown] of WRITE) same(`richTextFromDoc, ${what}`, richTextFromDoc(doc), markdown);
  same("richTextToDoc, an empty message is one empty line", richTextToDoc(""), { type: "doc", content: [{ type: "paragraph" }] });
  same("richTextToDoc, a blank line is an empty line", richTextToDoc("a\n\nb"), docOf(para(tx("a")), para(), para(tx("b"))));
  same("richTextToDoc, a mention is a pill", richTextToDoc("@[A](u)").content?.[0]?.content, [{ type: "mention", attrs: { id: "u", label: "A" } }]);
  same("richTextInlineToDoc keeps the space after a mention", richTextInlineToDoc("@[Priya Raman](u1) "), [{ type: "mention", attrs: { id: "u1", label: "Priya Raman" } }, { type: "text", text: " " }]);
  // Random documents: every word kept (spaces aside), and written the same once read back.
  const docWords = (node: RichTextDocNode): string => (node.type === "text" ? (node.text ?? "") : node.type === "mention" ? `@${String(node.attrs?.label)}` : (node.content ?? []).map(docWords).join(""));
  const squash = (text: string) => text.replace(/\s+/g, "");
  let kept = 0;
  let stable = 0;
  const RANDOM = 400;
  for (let seed = 1; seed <= RANDOM; seed++) {
    const doc = randomDoc(seed);
    const md = richTextFromDoc(doc);
    if (squash(richTextPlain(parseRichText(md))) === squash(docWords(doc))) kept++;
    else failures.push(`richTextFromDoc, random document ${seed}: lost words (${JSON.stringify(md)})`);
    // Once read back, a document is written the same again.
    if (back(md) === back(back(md))) stable++;
    else failures.push(`richTextFromDoc, random document ${seed}: written differently a second time (${JSON.stringify(back(md))})`);
  }
  cases += kept + stable;
  // A hostile input is read in bounded time and depth: a long run of unclosed markers, a deep quote, a deep list, an open bracket per character.
  const started = performance.now();
  for (const hostile of ["*a _b ~~c ++d ".repeat(4000), ">".repeat(4000) + " x", Array.from({ length: 300 }, (_, i) => `${" ".repeat(i * 2)}- x`).join("\n"), "[".repeat(20000), "`".repeat(20000), "**".repeat(10000)]) {
    try {
      parseRichText(hostile);
    } catch (e) {
      failures.push(`parseRichText threw on a hostile input: ${e instanceof Error ? e.message : String(e)}`);
    }
    cases++;
  }
  const ms = performance.now() - started;
  // What an app's Tailwind preflight resets, the spec must set itself: the catalogue and the cascade run without preflight, so a part that leans
  // on a browser default (a list's markers, a quote's margin, code's face, a link's ink) looks right here and wrong in an app. The list's
  // marker is drawn on the real element too: `<ul>` takes the disc, `<ol>` (data-ordered) the number.
  const slots = richTextSpec.slots as Record<string, string>;
  const sets: [slot: string, classes: string[], why: string][] = [
    ["rich-text-list", ["list-disc", "data-[ordered=true]:list-decimal", "m-0", "ps-6"], "preflight sets ol, ul { list-style: none; margin: 0; padding: 0 }"],
    ["rich-text-quote", ["m-0", "border-s-2", "border-solid"], "a blockquote's margin is the browser's, its border preflight's"],
    ["rich-text-paragraph", ["m-0"], "a p's margin is the browser's"],
    ["rich-text-code", ["font-mono", "text-size-body-sm"], "preflight sets code { font-family: the default mono; font-size: 1em }"],
    ["rich-text-code-block", ["font-mono", "text-size-body-sm", "m-0"], "preflight sets pre { font-family: the default mono; font-size: 1em }"],
    ["rich-text-link", ["text-link", "underline"], "preflight sets a { color: inherit; text-decoration: inherit }"],
    ["rich-text-strong", ["font-bold"], "preflight sets b, strong { font-weight: bolder }"],
    ["rich-text-mention", ["bg-primary-soft", "text-primary-soft-foreground", "rounded-tag", "px-0.5"], "preflight sets button { background: transparent; color: inherit; border-radius: 0 }"],
    ["rich-text-channel", ["text-link"], "preflight sets button { color: inherit }"],
  ];
  for (const [slot, want, why] of sets) {
    const has = (slots[slot] ?? "").split(/\s+/);
    const missing = want.filter((x) => !has.includes(x));
    same(`richTextSpec ${slot} sets what preflight resets (${why})`, missing, []);
  }
  const html = renderToString(createElement(RichText, { children: "1. one\n\n- two" }));
  const ol = /<ol[^>]*>/.exec(html)?.[0] ?? "";
  const ul = /<ul[^>]*>/.exec(html)?.[0] ?? "";
  same("the web's <ol> is marked data-ordered and carries the number", [ol.includes('data-ordered="true"'), ol.includes("list-decimal")], [true, true]);
  same("the web's <ul> is not marked ordered and carries the disc", [ul.includes("data-ordered"), ul.includes("list-disc")], [false, true]);
  if (ms > 2000) failures.push(`the hostile inputs took ${ms.toFixed(0)} ms (a pass should take well under a second)`);
  return { cases, failures };
}
