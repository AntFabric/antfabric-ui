/**
 * A rich-text editor's document and the markdown a message is stored in, both ways: `richTextToDoc` reads the markdown (`parseRichText`'s
 * subset, `./rich-text.ts`) into a document, `richTextFromDoc` writes a document back as that markdown. Pure TypeScript, no dependency.
 *
 * The document is plain JSON in the shape ProseMirror-based editors read and write (`{ type, attrs, content, text, marks }`), with these
 * names: `doc`, `paragraph`, `text`, `hardBreak`, `bulletList`, `orderedList` (`start`), `listItem`, `blockquote`, `codeBlock`
 * (`language`), `mention` and `channel` (`id`, `label`: atoms, drawn as a pill); marks `bold`, `italic`, `underline`, `strike`, `code` and
 * `link` (`href`).
 *
 * One paragraph of the document is one line of the message, as a chat box types them: two lines next to each other are one markdown
 * paragraph with a line break, and an empty paragraph between two lines is the blank line that splits markdown paragraphs. So markdown read
 * in and written out again gives the same tree (`parseRichText`), and a document written out and read in again gives the same lines,
 * except for what markdown cannot hold:
 *
 * - spaces and tabs at the start or end of a line, and more than one empty line in a row (markdown trims and folds them; RichText draws
 *   neither);
 * - a mark that starts or ends inside a word (`bo**ld**`): markdown opens emphasis only at the start of a word, so the mark is dropped and
 *   its words kept;
 * - a link around a mention or a channel (the mention stays, the link around it goes), and a mention whose id holds a space or a bracket
 *   (it is written as its words, `@Name`);
 * - tabs that indent a code block's lines (written as spaces, as the parser reads them).
 *
 * Words that would read as markup (`2*3*4` is fine, `*a* typed as text` is not) are escaped with `\`; the writer checks each block by
 * reading it back with `parseRichText`, and escapes more, then drops the marks, only when that block needs it.
 */
import { bareUrlAt, isPunct, isWord, parseRichText, parseRichTextInline, richTextHref, type RichTextBlock, type RichTextInline } from "./rich-text";

/** A mark on a run of text in the document: `bold`, `italic`, `underline`, `strike`, `code`, or `link` with `attrs.href`. */
export interface RichTextDocMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/** A node of the document, as JSON (see the top of this file for the names). */
export interface RichTextDocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextDocNode[];
  text?: string;
  marks?: RichTextDocMark[];
}

/* ---------- markdown → document ---------- */

const MARK_OF = { strong: "bold", emphasis: "italic", underline: "underline", strike: "strike" } as const;

const textNode = (text: string, marks: RichTextDocMark[]): RichTextDocNode => (marks.length ? { type: "text", text, marks } : { type: "text", text });
const withMark = (marks: RichTextDocMark[], mark: RichTextDocMark) => (marks.some((m) => m.type === mark.type) ? marks : [...marks, mark]);

function inlineToDoc(nodes: RichTextInline[], marks: RichTextDocMark[], out: RichTextDocNode[]): RichTextDocNode[] {
  for (const n of nodes) {
    switch (n.type) {
      case "text":
        if (n.text) out.push(textNode(n.text, marks));
        break;
      case "code":
        if (n.text) out.push(textNode(n.text, withMark(marks, { type: "code" })));
        break;
      case "break":
        out.push({ type: "hardBreak" });
        break;
      case "mention":
      case "channel": {
        // A link never holds a mention (the parser reads none inside one); the other marks may.
        const kept = marks.filter((m) => m.type !== "link");
        out.push({ type: n.type, attrs: { id: n.id, label: n.name }, ...(kept.length ? { marks: kept } : {}) });
        break;
      }
      case "link":
        inlineToDoc(n.children, withMark(marks, { type: "link", attrs: { href: n.href } }), out);
        break;
      default:
        inlineToDoc(n.children, withMark(marks, { type: MARK_OF[n.type] }), out);
    }
  }
  return out;
}

/** A paragraph's words as the document's lines: one paragraph per line, split at each line break. */
function paragraphLines(children: RichTextInline[]): RichTextDocNode[] {
  const lines: RichTextDocNode[][] = [[]];
  for (const n of inlineToDoc(children, [], [])) {
    if (n.type === "hardBreak") lines.push([]);
    else lines[lines.length - 1]!.push(n);
  }
  return lines.map((content) => (content.length ? { type: "paragraph", content } : { type: "paragraph" }));
}

function blocksToDoc(blocks: RichTextBlock[]): RichTextDocNode[] {
  const out: RichTextDocNode[] = [];
  let afterParagraph = false;
  for (const b of blocks) {
    if (b.type === "paragraph") {
      // The blank line between two paragraphs is an empty line of the document.
      if (afterParagraph) out.push({ type: "paragraph" });
      out.push(...paragraphLines(b.children));
      afterParagraph = true;
      continue;
    }
    afterParagraph = false;
    if (b.type === "codeBlock") out.push({ type: "codeBlock", attrs: { language: b.language || null }, ...(b.text ? { content: [{ type: "text", text: b.text }] } : {}) });
    else if (b.type === "quote") {
      const inner = blocksToDoc(b.children);
      out.push({ type: "blockquote", content: inner.length ? inner : [{ type: "paragraph" }] });
    } else
      out.push({
        type: b.ordered ? "orderedList" : "bulletList",
        ...(b.ordered ? { attrs: { start: b.start } } : {}),
        content: b.items.map((item) => {
          const inner = blocksToDoc(item);
          // An item starts with a line of words; one that starts with a list or a code block gets an empty one before it.
          return { type: "listItem", content: inner[0]?.type === "paragraph" ? inner : [{ type: "paragraph" }, ...inner] };
        }),
      });
  }
  return out;
}

/** The document of a message's markdown: never empty (an empty message is one empty paragraph). */
export function richTextToDoc(source: string): RichTextDocNode {
  const content = blocksToDoc(parseRichText(source));
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

/**
 * The document's inline nodes for one run of markdown, read as a paragraph's words are and with no space trimmed: what a picked suggestion's
 * `insert` (`@[Priya Raman](u1) `) or an app's inserted words put in the field. A line break is a `hardBreak`.
 */
export function richTextInlineToDoc(source: string): RichTextDocNode[] {
  return inlineToDoc(parseRichTextInline(source), [], []);
}

/* ---------- document → markdown ---------- */

type Mark = { type: "strong" | "emphasis" | "underline" | "strike" } | { type: "link"; href: string };
type Leaf = Extract<RichTextInline, { type: "text" | "code" | "mention" | "channel" }>;
type Container = Extract<RichTextInline, { children: RichTextInline[] }>;

const MARK_FROM: Record<string, "strong" | "emphasis" | "underline" | "strike"> = { bold: "strong", italic: "emphasis", underline: "underline", strike: "strike" };
/** Which mark opens first when several start together: emphasis outside a link, so a link that is its own address stays bare (`_https://…_`). */
const RANK = { strong: 0, emphasis: 1, underline: 2, strike: 3, link: 4 } as const;

const sameMark = (a: Mark, b: Mark) => a.type === b.type && (a.type !== "link" || a.href === (b as { href: string }).href);
const isContainer = (n: RichTextInline): n is Container => "children" in n;
const isEmphasis = (n: RichTextInline): n is Extract<RichTextInline, { type: "strong" | "emphasis" | "underline" | "strike" }> =>
  n.type === "strong" || n.type === "emphasis" || n.type === "underline" || n.type === "strike";

/** A mention's or a channel's markdown, when it can be written: a name with no bracket or backslash, an id with no space or parenthesis. */
function reference(type: "mention" | "channel", id: unknown, label: unknown): Leaf {
  const name = String(label ?? "").replace(/[[\]\\]/g, "").trim();
  const key = String(id ?? "");
  if (name && key && !/[\s()]/.test(key)) return { type, id: key, name };
  return { type: "text", text: `${type === "mention" ? "@" : "#"}${String(label ?? "")}` };
}

/** A link's address as `( … )` can hold it: parentheses that do not balance are written as `%28` and `%29`. */
function address(href: string): string {
  let depth = 0;
  for (const c of href) {
    if (c === "(") depth++;
    else if (c === ")" && --depth < 0) break;
  }
  return depth === 0 ? href : href.replace(/\(/g, "%28").replace(/\)/g, "%29");
}

/** One line's runs: each leaf with the marks it carries (a code mark makes the leaf code). */
function runs(nodes: RichTextDocNode[]): { leaf: Leaf; marks: Mark[] }[] {
  const out: { leaf: Leaf; marks: Mark[] }[] = [];
  for (const n of nodes) {
    const marks: Mark[] = [];
    let code = false;
    for (const m of n.marks ?? []) {
      if (m.type === "code") code = true;
      else if (m.type === "link") {
        // One link at a time (an editor's links exclude each other): a second is ignored.
        const href = richTextHref(String(m.attrs?.href ?? ""));
        if (href && !marks.some((x) => x.type === "link")) marks.push({ type: "link", href: address(href) });
      } else if (MARK_FROM[m.type]) marks.push({ type: MARK_FROM[m.type]! });
    }
    if (n.type === "mention" || n.type === "channel") out.push({ leaf: reference(n.type, n.attrs?.id, n.attrs?.label), marks: marks.filter((m) => m.type !== "link") });
    else if (typeof n.text === "string" && n.text) out.push({ leaf: code ? { type: "code", text: n.text } : { type: "text", text: n.text }, marks });
  }
  return out;
}

/** Adds a node, joining words to words, and code to code (two code spans side by side would read as one run of backticks). */
function pushInline(out: RichTextInline[], node: RichTextInline) {
  const last = out[out.length - 1];
  if ((node.type === "text" || node.type === "code") && last?.type === node.type) out[out.length - 1] = { type: node.type, text: last.text + node.text };
  else if ((node.type !== "text" && node.type !== "code") || node.text) out.push(node);
}

/** The flat runs as a tree: a mark still open stays open, the rest close, and the new ones open in `RANK` order. */
function nest(items: { leaf: Leaf; marks: Mark[] }[]): RichTextInline[] {
  const root: RichTextInline[] = [];
  const stack: { mark: Mark; children: RichTextInline[] }[] = [];
  for (const { leaf, marks } of items) {
    let keep = 0;
    while (keep < stack.length && marks.some((m) => sameMark(m, stack[keep]!.mark))) keep++;
    stack.length = keep;
    const opening = marks.filter((m) => !stack.some((s) => sameMark(s.mark, m))).sort((a, b) => RANK[a.type] - RANK[b.type]);
    for (const m of opening) {
      const node: Container = m.type === "link" ? { type: "link", href: m.href, children: [] } : { type: m.type, children: [] };
      (stack.length ? stack[stack.length - 1]!.children : root).push(node);
      stack.push({ mark: m, children: node.children });
    }
    pushInline(stack.length ? stack[stack.length - 1]!.children : root, leaf);
  }
  return root;
}

/** Adjacent words joined and empty ones dropped, at every depth; a mark left empty goes. */
function tidy(nodes: RichTextInline[]): RichTextInline[] {
  const out: RichTextInline[] = [];
  for (const n of nodes) {
    if (isContainer(n)) {
      const children = tidy(n.children);
      if (children.length) out.push({ ...n, children } as RichTextInline);
    } else pushInline(out, n.type === "text" ? { ...n } : n);
  }
  return out;
}

/** Spaces at the edges of emphasis move outside it (`** a**` would not open): markdown's emphasis starts and ends on a non-space. */
function hoist(nodes: RichTextInline[]): RichTextInline[] {
  const out: RichTextInline[] = [];
  for (const n of nodes) {
    if (!isContainer(n)) {
      pushInline(out, n.type === "text" ? { ...n } : n);
      continue;
    }
    let children = hoist(n.children);
    if (!isEmphasis(n)) {
      out.push({ ...n, children } as RichTextInline);
      continue;
    }
    let before = "";
    let after = "";
    const first = children[0];
    if (first?.type === "text") {
      before = /^\s*/.exec(first.text)![0];
      children = [{ type: "text", text: first.text.slice(before.length) }, ...children.slice(1)];
    }
    const last = children[children.length - 1];
    if (last?.type === "text") {
      after = /\s*$/.exec(last.text)![0];
      children = [...children.slice(0, -1), { type: "text", text: last.text.slice(0, last.text.length - after.length) }];
    }
    children = tidy(children);
    pushInline(out, { type: "text", text: before });
    if (children.length) out.push({ ...n, children });
    pushInline(out, { type: "text", text: after });
  }
  return tidy(out);
}

/** Emphasis whose edge falls inside a word (`bo**ld**`) cannot be written: it is taken off, its words kept. Repeated until none is left. */
function unwrapInWord(nodes: RichTextInline[]): RichTextInline[] {
  let list = nodes.map((n) => (isContainer(n) ? ({ ...n, children: unwrapInWord(n.children) } as RichTextInline) : n));
  for (let changed = true; changed; ) {
    changed = false;
    const out: RichTextInline[] = [];
    list.forEach((n, i) => {
      const prev = list[i - 1];
      const next = list[i + 1];
      const before = prev?.type === "text" ? prev.text.at(-1) : undefined;
      const after = next?.type === "text" ? next.text[0] : undefined;
      if (isEmphasis(n) && (isWord(before) || isWord(after))) {
        changed = true;
        for (const c of n.children) pushInline(out, c.type === "text" ? { ...c } : c);
      } else pushInline(out, n.type === "text" ? { ...n } : n);
    });
    list = tidy(out);
  }
  return list;
}

/** A bare address in words (outside a link and code) is a link, as the parser reads it: the tree the markdown will give back. */
function autolink(nodes: RichTextInline[]): RichTextInline[] {
  const out: RichTextInline[] = [];
  for (const n of nodes) {
    if (n.type === "text") {
      let from = 0;
      for (let i = 0; i < n.text.length; i++) {
        if (i > 0 && isWord(n.text[i - 1])) continue;
        const url = bareUrlAt(n.text, i);
        if (!url) continue;
        pushInline(out, { type: "text", text: n.text.slice(from, i) });
        out.push({ type: "link", href: address(richTextHref(url)!), children: [{ type: "text", text: url }] });
        i += url.length - 1;
        from = i + 1;
      }
      pushInline(out, { type: "text", text: n.text.slice(from) });
    } else if (isContainer(n) && n.type !== "link") out.push({ ...n, children: autolink(n.children) } as RichTextInline);
    else out.push(n);
  }
  return out;
}

/** A line's words as markdown will hold them: nested, spaces moved out of emphasis and off the line's ends, bare addresses linked. */
function lineTree(nodes: RichTextDocNode[]): RichTextInline[] {
  const tree = unwrapInWord(hoist(nest(runs(nodes))));
  const first = tree[0];
  if (first?.type === "text") first.text = first.text.replace(/^[ \t]+/, "");
  const last = tree[tree.length - 1];
  if (last?.type === "text") last.text = last.text.replace(/\s+$/, "");
  return tidy(autolink(tidy(tree)));
}

const isInline = (n: RichTextDocNode) => n.type === "text" || n.type === "hardBreak" || n.type === "mention" || n.type === "channel";
const textOf = (n: RichTextDocNode): string => (typeof n.text === "string" ? n.text : n.type === "hardBreak" ? "\n" : (n.content ?? []).map(textOf).join(""));

/** A container's blocks (the document, a list item, a quote) as the tree markdown will hold. */
function containerBlocks(nodes: RichTextDocNode[]): RichTextBlock[] {
  const out: RichTextBlock[] = [];
  let lines: RichTextInline[][] = [];
  const flush = () => {
    if (lines.length) out.push({ type: "paragraph", children: tidy(lines.flatMap((l, i) => (i ? [{ type: "break" } as RichTextInline, ...l] : l))) });
    lines = [];
  };
  for (const n of nodes) {
    const content = n.content ?? [];
    if (n.type === "paragraph" || (n.type !== "codeBlock" && content.length > 0 && content.every(isInline))) {
      let line: RichTextDocNode[] = [];
      const end = () => {
        const tree = lineTree(line);
        if (tree.length) lines.push(tree);
        else flush();
        line = [];
      };
      for (const c of content) {
        if (c.type === "hardBreak") end();
        else if (typeof c.text === "string" && c.text.includes("\n")) {
          c.text.split("\n").forEach((part, i) => {
            if (i) end();
            if (part) line.push({ ...c, text: part });
          });
        } else line.push(c);
      }
      end();
      continue;
    }
    flush();
    if (n.type === "codeBlock") {
      const language = String(n.attrs?.language ?? "").trim().split(/\s+/)[0] ?? "";
      out.push({ type: "codeBlock", language: language.includes("`") ? "" : language, text: content.map(textOf).join("") });
    } else if (n.type === "blockquote") {
      const children = containerBlocks(content);
      if (children.length) out.push({ type: "quote", children });
    } else if (n.type === "bulletList" || n.type === "orderedList") {
      const items = content.map((item) => containerBlocks(item.content ?? []));
      while (items.length && !items[items.length - 1]!.length) items.pop();
      const start = Math.max(0, Math.min(999999999, Math.trunc(Number(n.attrs?.start ?? 1)) || 0));
      if (items.length) out.push({ type: "list", ordered: n.type === "orderedList", start: n.type === "orderedList" ? start : 1, items });
    } else if (content.length) out.push(...containerBlocks(content));
  }
  flush();
  return out;
}

/* ---------- writing the tree ---------- */

/** `\` before a punctuation mark (or at a run's end, where markup may follow) is doubled; at `escapeAll`, every character markup uses is escaped. */
function escapeText(text: string, escapeAll: boolean, inLink: boolean): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === "\\") {
      out += i + 1 === text.length || isPunct(text[i + 1]) ? "\\\\" : "\\";
      continue;
    }
    if ((escapeAll && /[*_~+`[\]]/.test(c)) || (inLink && (c === "[" || c === "]"))) out += "\\";
    out += c;
  }
  return out;
}

/** Inline code: a run of backticks longer than any inside, and a space each side when the words start or end with a backtick or a space. */
function codeSpan(text: string): string {
  let longest = 0;
  for (const m of text.matchAll(/`+/g)) longest = Math.max(longest, m[0].length);
  const fence = "`".repeat(longest + 1);
  const pad = /^`|`$/.test(text) || (text.length > 2 && text.startsWith(" ") && text.endsWith(" ") && !!text.trim());
  return pad ? `${fence} ${text} ${fence}` : `${fence}${text}${fence}`;
}

const MARKERS = { strong: "**", emphasis: "_", underline: "++", strike: "~~" } as const;

function inlineMarkdown(nodes: RichTextInline[], escapeAll: boolean, inLink = false): string {
  return nodes
    .map((n, i) => {
      switch (n.type) {
        case "text": {
          const words = escapeText(n.text, escapeAll, inLink);
          // `@` or `#` right before a link's `[` would read as a mention or a channel.
          return nodes[i + 1]?.type === "link" && /[@#]$/.test(words) ? `${words.slice(0, -1)}\\${words.slice(-1)}` : words;
        }
        case "code":
          return codeSpan(n.text);
        case "break":
          return "\n";
        case "mention":
          return `@[${n.name}](${n.id})`;
        case "channel":
          return `#[${n.name}](${n.id})`;
        case "link": {
          const first = n.children[0];
          const only = n.children.length === 1 && first?.type === "text" ? first.text : "";
          // A link that is its own address is written bare, as typed; `escapeAll` writes every link in full.
          if (!escapeAll && only && bareUrlAt(only, 0) === only && richTextHref(only) === n.href) return only;
          return `[${inlineMarkdown(n.children, escapeAll, true)}](${n.href})`;
        }
        default: {
          const m = MARKERS[n.type];
          return `${m}${inlineMarkdown(n.children, escapeAll, inLink)}${m}`;
        }
      }
    })
    .join("");
}

/** A line of words that would start a block (`- `, `1. `, `>`, a fence) gets its first mark escaped. */
function lineStart(line: string): string {
  if (/^[-*+](?=[ \t]|$)/.test(line) || line.startsWith(">")) return `\\${line}`;
  const ordered = /^(\d{1,9})([.)])(?=[ \t]|$)/.exec(line);
  if (ordered) return `${ordered[1]}\\${line.slice(ordered[1]!.length)}`;
  const fence = /^(`{3,}|~{3,})(.*)$/.exec(line);
  if (fence && !(fence[1]![0] === "`" && fence[2]!.includes("`"))) return `\\${line}`;
  return line;
}

function blockLines(b: RichTextBlock, escapeAll: boolean, delimiter: string): string[] {
  switch (b.type) {
    case "paragraph":
      return inlineMarkdown(b.children, escapeAll).split("\n").map(lineStart);
    case "codeBlock": {
      const lines = b.text.split("\n");
      let n = 3;
      for (const l of lines) {
        const shut = /^[ \t]{0,3}(`{3,})\s*$/.exec(l);
        if (shut) n = Math.max(n, shut[1]!.length + 1);
      }
      const fence = "`".repeat(n);
      return b.text ? [`${fence}${b.language}`, ...lines, fence] : [`${fence}${b.language}`, fence];
    }
    case "quote":
      return joinBlocks(b.children, escapeAll).map((l) => (l ? `> ${l}` : ">"));
    case "list": {
      const out: string[] = [];
      b.items.forEach((item, i) => {
        const marker = b.ordered ? `${b.start + i}${delimiter}` : delimiter;
        const indent = " ".repeat(marker.length + 1);
        const body = joinBlocks(item, escapeAll);
        const lead = item[0]?.type === "paragraph";
        out.push(lead ? `${marker} ${body[0]}` : marker);
        // A line of only spaces (in a code block) is kept as it is: the parser takes a blank line inside an item without its indent.
        for (const l of lead ? body.slice(1) : body) out.push(l.trim() ? indent + l : l);
      });
      return out;
    }
  }
}

/** Whether a list's first line ends the paragraph before it (a bullet with words, or a 1 with words), so no blank line is needed. */
const breaksParagraph = (b: Extract<RichTextBlock, { type: "list" }>) => (!b.ordered || b.start === 1) && b.items[0]?.[0]?.type === "paragraph";

/**
 * Whether two blocks may sit on lines next to each other with no blank line between: after a code block (its fence has closed), after a quote
 * (unless a quote follows, which would join it), and after words when a quote, a fence or a list that ends a paragraph by itself follows. A
 * list is always followed by a blank line, or the next line would continue its last item.
 */
const tight = (prev: RichTextBlock, b: RichTextBlock) =>
  prev.type === "codeBlock" ||
  (prev.type === "quote" && b.type !== "quote") ||
  (prev.type === "paragraph" && (b.type === "quote" || b.type === "codeBlock" || (b.type === "list" && breaksParagraph(b))));

/** Blocks one after another, a blank line between them unless they may be `tight`. Two lists of the same kind side by side take different markers, or they would read as one. */
function joinBlocks(blocks: RichTextBlock[], escapeAll: boolean, write = blockLines): string[] {
  const out: string[] = [];
  let prev: RichTextBlock | undefined;
  let prevDelimiter = "";
  for (const b of blocks) {
    let delimiter = "";
    if (b.type === "list") {
      const base = b.ordered ? "." : "-";
      delimiter = prev?.type === "list" && prev.ordered === b.ordered && prevDelimiter === base ? (b.ordered ? ")" : "*") : base;
    }
    if (prev && !tight(prev, b)) out.push("");
    out.push(...write(b, escapeAll, delimiter));
    prev = b;
    prevDelimiter = delimiter;
  }
  return out;
}

/**
 * The marks taken off a block, and code inside a link made words (a bracket in it would end the link's words): its words, links, code and
 * mentions kept. The last resort for a block markdown cannot otherwise hold.
 */
function plainBlock(b: RichTextBlock): RichTextBlock {
  const strip = (nodes: RichTextInline[], inLink = false): RichTextInline[] =>
    tidy(
      nodes.flatMap((n): RichTextInline[] =>
        isEmphasis(n) ? strip(n.children, inLink)
        : isContainer(n) ? [{ ...n, children: strip(n.children, inLink || n.type === "link") } as RichTextInline]
        : inLink && n.type === "code" ? [{ type: "text", text: n.text }]
        : [n],
      ),
    );
  switch (b.type) {
    case "paragraph":
      return { type: "paragraph", children: strip(b.children) };
    case "quote":
      return { type: "quote", children: b.children.map(plainBlock) };
    case "list":
      return { ...b, items: b.items.map((item) => item.map(plainBlock)) };
    default:
      return b;
  }
}

const sameTree = (a: RichTextBlock[], b: RichTextBlock[]) => JSON.stringify(a) === JSON.stringify(b);

/**
 * A block's markdown, checked by reading it back: as typed (only `\` and line starts escaped, addresses bare), then with every markup
 * character escaped and every link in full, then without its marks. The first that reads back as the block wins; the block it was checked
 * against goes in `written`.
 */
function writeBlock(written: RichTextBlock[]) {
  return (b: RichTextBlock, _escapeAll: boolean, delimiter: string): string[] => {
    const plain = plainBlock(b);
    for (const [block, escapeAll] of [
      [b, false],
      [b, true],
      [plain, true],
    ] as const) {
      const lines = blockLines(block, escapeAll, delimiter);
      if (sameTree(parseRichText(lines.join("\n")), [block])) {
        written.push(block);
        return lines;
      }
    }
    written.push(plain);
    return blockLines(plain, true, delimiter);
  };
}

/**
 * The markdown of an editor's document, in `parseRichText`'s subset: `**bold**`, `_italic_`, `++underline++`, `~~strike~~`, `` `code` ``,
 * fenced code, `>` quotes, `- ` and `1. ` lists nested by indentation, `[words](https://…)` (or the address bare, when the words are the
 * address), `@[Name](id)` mentions and `#[name](id)` channels. Lines next to each other are kept as line breaks, an empty line as a blank line;
 * an empty document is `""`. What markdown cannot hold is listed at the top of this file.
 */
export function richTextFromDoc(doc: RichTextDocNode): string {
  const blocks = containerBlocks(doc.content ?? []);
  const written: RichTextBlock[] = [];
  const text = joinBlocks(blocks, false, writeBlock(written)).join("\n");
  if (sameTree(parseRichText(text), written)) return text;
  // Blocks that each read back but not together (not seen yet): every block plain and fully escaped.
  return joinBlocks(blocks.map(plainBlock), true).join("\n");
}
