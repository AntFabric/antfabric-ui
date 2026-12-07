/**
 * RichText's parser: the markdown a chat message or a comment is written in, as a typed tree both kits draw. Pure TypeScript, no dependency,
 * and only this subset:
 *
 * - Blocks: paragraphs (a blank line between them; a single line break is kept, as chat keeps it, not joined as CommonMark's soft break),
 *   bulleted (`-`, `*`, `+`) and numbered (`1.`, `1)`) lists nested by indentation, fenced code (three or more backticks or tildes; an
 *   unclosed fence runs to the end) and quotes (`>`).
 * - Inline: `**bold**` and `__bold__`, `*italic*` and `_italic_`, `++underline++`, `~~strike~~`, `` `code` ``, `[text](url)` and bare
 *   `https://…`, `http://…` and `www.…` addresses, `@[Name](id)` mentions and `#[name](id)` channels, and `\` escapes.
 *
 * Emphasis opens only at the start of a word and closes only at its end (CommonMark's rule for `_`, here for every marker), so
 * `snake_case_name`, `2*3*4` and `C++` stay as written. Headings, tables, images, indented code and HTML are not in the subset: they stay
 * text, and HTML is never markup. A link's address must be `http:`, `https:` or `mailto:` (`www.` becomes `https://`); any other is drawn
 * as the text it was written as.
 */

export type RichTextInline =
  | { type: "text"; text: string }
  | { type: "break" }
  | { type: "strong" | "emphasis" | "underline" | "strike"; children: RichTextInline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: RichTextInline[] }
  | { type: "mention"; id: string; name: string }
  | { type: "channel"; id: string; name: string };

export type RichTextBlock =
  | { type: "paragraph"; children: RichTextInline[] }
  | { type: "list"; ordered: boolean; start: number; items: RichTextBlock[][] }
  | { type: "codeBlock"; language: string; text: string }
  | { type: "quote"; children: RichTextBlock[] };

/** How deep quotes and lists nest, and emphasis inside emphasis, before the rest is text: a bound on the work a hostile input can ask for. */
const MAX_BLOCK_DEPTH = 12;
const MAX_INLINE_DEPTH = 24;
/** The longest a link's or a mention's words and its address may be: a bracket that never closes is not looked for to the end of a long message from every `[`. */
const MAX_BRACKET = 1000;
const MAX_ADDRESS = 2048;

const SAFE_SCHEMES = new Set(["http", "https", "mailto"]);

/**
 * The address a link may open, or `null`: `http:`, `https:` and `mailto:` only (`www.example.com` is `https://www.example.com`). Control
 * characters and spaces hidden in a scheme (`java\tscript:`) do not get one past, and an address with no scheme is refused too.
 */
export function richTextHref(url: string): string | null {
  const href = url.trim();
  if (!href || /[\s<>"]/.test(href)) return null;
  if (/^www\./i.test(href)) return `https://${href}`;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href.replace(/[\u0000-\u001F\u007F]/g, ""));
  if (!scheme || !SAFE_SCHEMES.has(scheme[1]!.toLowerCase())) return null;
  if (/[\u0000-\u001F\u007F]/.test(href)) return null;
  // `http:` and `https:` need a host.
  if (/^https?:/i.test(href) && !/^https?:\/\/[^/?#]/i.test(href)) return null;
  return href;
}

/* ---------- inline ---------- */

const WORD = /[\p{L}\p{N}]/u;
const SPACE = /\s/;
const PUNCT = /[!-/:-@[-`{-~]/;
/** A letter or a digit: emphasis opens only after a character that is not one, and closes only before one. */
export const isWord = (c: string | undefined) => c !== undefined && WORD.test(c);
/** An ASCII punctuation mark: what a `\` before it makes plain text. */
export const isPunct = (c: string | undefined) => c !== undefined && PUNCT.test(c);
const isSpace = (c: string | undefined) => c === undefined || SPACE.test(c);

/** The markers emphasis is written with, and what each draws. */
const MARKS: Record<string, { lengths: number[]; type: (n: number) => "strong" | "emphasis" | "underline" | "strike" }> = {
  "*": { lengths: [2, 1], type: (n) => (n === 2 ? "strong" : "emphasis") },
  _: { lengths: [2, 1], type: (n) => (n === 2 ? "strong" : "emphasis") },
  "~": { lengths: [2], type: () => "strike" },
  "+": { lengths: [2], type: () => "underline" },
};

/** A bare address: the scheme or `www.`, then anything up to a space or `<`, with trailing punctuation handed back to the sentence. */
const BARE_URL = /^(?:https?:\/\/|www\.)[^\s<>]+/i;

/**
 * The bare address that starts at `at` in `text`, as the parser reads one (the words it takes, after the trailing punctuation is handed back),
 * or `""`. Whether a word starts there is the caller's to say. Shared with the editor's serializer (`rich-text-doc.ts`), so both read an address
 * the same way.
 */
export function bareUrlAt(text: string, at: number): string {
  const c = text[at];
  if (c !== "h" && c !== "H" && c !== "w" && c !== "W") return "";
  const m = BARE_URL.exec(text.slice(at));
  const url = m ? trimUrl(m[0]) : "";
  return url.length > 4 && richTextHref(url) ? url : "";
}

function trimUrl(url: string): string {
  let u = url;
  for (;;) {
    const last = u.at(-1);
    if (last && /[.,;:!?'"*_~+]/.test(last)) u = u.slice(0, -1);
    else if (last === ")" && (u.match(/\)/g)?.length ?? 0) > (u.match(/\(/g)?.length ?? 0)) u = u.slice(0, -1);
    else if (last === "]") u = u.slice(0, -1);
    else return u;
  }
}

interface InlineContext {
  /** Inside a link's words: no link, address, mention or channel of its own (nothing pressable inside something pressable). */
  plain: boolean;
  depth: number;
  /** Closer searches already known to fail: `marker → [from, end]`, so a run of unclosed markers costs one pass, not one per marker. */
  dead: Map<string, [number, number]>;
}

function pushText(out: RichTextInline[], text: string) {
  if (!text) return;
  const last = out.at(-1);
  if (last?.type === "text") last.text += text;
  else out.push({ type: "text", text });
}

/** Where a backtick run of `n` starting at `from` closes (the start of the closing run), or -1. */
function codeClose(s: string, from: number, end: number, n: number): number {
  let j = from;
  while (j < end) {
    if (s[j] !== "`") {
      j++;
      continue;
    }
    let k = j;
    while (k < end && s[k] === "`") k++;
    if (k - j === n) return j;
    j = k;
  }
  return -1;
}

/** `[ … ]` from `open` (the `[`), brackets balanced, on one line: the index of its `]`, or -1. */
function bracketClose(s: string, open: number, end: number): number {
  let depth = 0;
  for (let j = open; j < Math.min(end, open + MAX_BRACKET); j++) {
    const c = s[j];
    if (c === "\\") j++;
    else if (c === "\n") return -1;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) return j;
  }
  return -1;
}

/** `( … )` from `open` (the `(`), no spaces, parentheses balanced: the index of its `)`, or -1. */
function parenClose(s: string, open: number, end: number): number {
  let depth = 0;
  for (let j = open; j < Math.min(end, open + MAX_ADDRESS); j++) {
    const c = s[j]!;
    if (SPACE.test(c)) return -1;
    if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return j;
  }
  return -1;
}

/** Where emphasis written with `mark` (its length `n`) and opened before `from` closes, or -1. Code spans and escapes are stepped over. */
function emphasisClose(s: string, from: number, end: number, mark: string, n: number, ctx: InlineContext): number {
  const key = mark.repeat(n);
  const dead = ctx.dead.get(key);
  if (dead && from >= dead[0] && end <= dead[1]) return -1;
  let j = from;
  while (j < end) {
    const c = s[j]!;
    if (c === "\\") {
      j += 2;
      continue;
    }
    if (c === "`") {
      let k = j;
      while (k < end && s[k] === "`") k++;
      const close = codeClose(s, k, end, k - j);
      j = close === -1 ? k : close + (k - j);
      continue;
    }
    if (c !== mark) {
      j++;
      continue;
    }
    let k = j;
    while (k < end && s[k] === mark) k++;
    const run = k - j;
    // A run closes this marker when it is as long, or three or more (its last `n` close: `***both***`).
    const at = k - n;
    if ((run === n || run >= 3) && at > from - 1 && !isSpace(s[at - 1]) && !isWord(s[k])) return at;
    j = k;
  }
  ctx.dead.set(key, [from, end]);
  return -1;
}

function parseInline(s: string, start: number, end: number, ctx: InlineContext): RichTextInline[] {
  const out: RichTextInline[] = [];
  let i = start;
  let text = "";
  const flush = () => {
    pushText(out, text);
    text = "";
  };
  while (i < end) {
    const c = s[i]!;
    // An escaped punctuation mark is itself.
    if (c === "\\" && i + 1 < end && PUNCT.test(s[i + 1]!)) {
      text += s[i + 1];
      i += 2;
      continue;
    }
    if (c === "\n") {
      flush();
      out.push({ type: "break" });
      i++;
      continue;
    }
    // Code: a backtick run to the next run as long; its words are taken as they are.
    if (c === "`") {
      let k = i;
      while (k < end && s[k] === "`") k++;
      const n = k - i;
      const close = codeClose(s, k, end, n);
      if (close === -1) {
        text += s.slice(i, k);
        i = k;
        continue;
      }
      let code = s.slice(k, close).replace(/\n/g, " ");
      if (code.length > 2 && code.startsWith(" ") && code.endsWith(" ") && code.trim()) code = code.slice(1, -1);
      flush();
      out.push({ type: "code", text: code });
      i = close + n;
      continue;
    }
    // A mention, @[Name](id), or a channel, #[name](id).
    if ((c === "@" || c === "#") && s[i + 1] === "[" && !ctx.plain) {
      const close = bracketClose(s, i + 1, end);
      const name = close === -1 ? "" : s.slice(i + 2, close);
      const paren = close !== -1 && s[close + 1] === "(" ? parenClose(s, close + 1, end) : -1;
      const id = paren === -1 ? "" : s.slice(close + 2, paren);
      if (name.trim() && !/[[\]]/.test(name) && id && !/[()]/.test(id)) {
        flush();
        out.push({ type: c === "@" ? "mention" : "channel", id, name: name.trim() });
        i = paren + 1;
        continue;
      }
    }
    // A link, [words](address).
    if (c === "[" && !ctx.plain) {
      const close = bracketClose(s, i, end);
      const paren = close !== -1 && s[close + 1] === "(" ? parenClose(s, close + 1, end) : -1;
      if (paren !== -1 && close > i + 1) {
        const href = richTextHref(s.slice(close + 2, paren));
        if (href) {
          flush();
          out.push({ type: "link", href, children: parseInline(s, i + 1, close, { ...ctx, plain: true, depth: ctx.depth + 1 }) });
        } else text += s.slice(i, paren + 1);
        i = paren + 1;
        continue;
      }
    }
    // A bare address, at the start of a word.
    if ((c === "h" || c === "H" || c === "w" || c === "W") && !ctx.plain && !isWord(s[i - 1])) {
      const m = BARE_URL.exec(s.slice(i, end));
      const url = m ? trimUrl(m[0]) : "";
      const href = url ? richTextHref(url) : null;
      if (href && url.length > 4) {
        flush();
        out.push({ type: "link", href, children: [{ type: "text", text: url }] });
        i += url.length;
        continue;
      }
    }
    // Emphasis: a marker at the start of a word, closed at the end of one.
    const mark = MARKS[c];
    if (mark && ctx.depth < MAX_INLINE_DEPTH) {
      let k = i;
      while (k < end && s[k] === c) k++;
      const run = k - i;
      let done = false;
      if (!isWord(s[i - 1])) {
        for (const n of mark.lengths) {
          // A run opens as long a marker, or, three or more, the longer then the shorter (`***both***`).
          if (!(run === n || run >= 3) || isSpace(s[i + n])) continue;
          // The closer is looked for after the opening run, never inside it: a code span the words open with is stepped over whole
          // (`**\`a\`** and \`b\``), where starting a character in would meet its closing backtick as an opening one.
          const close = emphasisClose(s, k, end, c, n, ctx);
          if (close === -1) continue;
          flush();
          out.push({ type: mark.type(n), children: parseInline(s, i + n, close, { ...ctx, depth: ctx.depth + 1 }) });
          i = close + n;
          done = true;
          break;
        }
      }
      if (!done) {
        // Not emphasis: the whole run is text, so its markers are not tried again one by one.
        text += s.slice(i, k);
        i = k;
      }
      continue;
    }
    text += c;
    i++;
  }
  flush();
  return out;
}

/* ---------- blocks ---------- */

interface Line {
  /** Columns of leading space (a tab is 4). */
  indent: number;
  /** The line after its leading space. */
  text: string;
}

const toLine = (raw: string): Line => {
  let indent = 0;
  let at = 0;
  while (at < raw.length && (raw[at] === " " || raw[at] === "\t")) {
    indent += raw[at] === "\t" ? 4 - (indent % 4) : 1;
    at++;
  }
  return { indent, text: raw.slice(at) };
};

/** The line with `n` columns of its indent taken off. */
const dedent = (l: Line, n: number): Line => ({ indent: Math.max(0, l.indent - n), text: l.text });
const raw = (l: Line) => " ".repeat(l.indent) + l.text;
const blank = (l: Line) => !l.text.trim();

const FENCE = /^(`{3,}|~{3,})(.*)$/;
const QUOTE = /^>/;
const ITEM = /^(?:([-*+])|(\d{1,9})([.)]))(?:([ \t]+)(.*)|$)/;

interface Marker {
  ordered: boolean;
  /** `-`, `*`, `+`, `.` or `)`: a different one starts a new list. */
  delimiter: string;
  start: number;
  /** The marker's own width and the spaces after it: where the item's words begin, from the marker's column. */
  width: number;
  rest: string;
}

function marker(l: Line): Marker | null {
  if (l.indent > 3) return null;
  // A marker is followed by a space or the end of the line: `**bold**`, `***` and `---` are not items.
  const m = ITEM.exec(l.text);
  if (!m) return null;
  const width = (m[1] ?? `${m[2]}${m[3]}`).length;
  const spaces = m[4]?.length ?? 1;
  return { ordered: !m[1], delimiter: m[1] ?? m[3]!, start: m[2] ? Number(m[2]) : 1, width: width + (spaces > 4 ? 1 : spaces), rest: m[5] ?? "" };
}

const startsBlock = (l: Line, inParagraph: boolean): boolean => {
  if (l.indent > 3) return false;
  if (FENCE.test(l.text) || QUOTE.test(l.text)) return true;
  const m = marker(l);
  // A numbered item breaks into a paragraph only when it is a 1 with words (so "2024. A good year" in a sentence stays words).
  return !!m && (!inParagraph || ((!m.ordered || m.start === 1) && !!m.rest.trim()));
};

function parseBlocks(lines: Line[], depth: number): RichTextBlock[] {
  const out: RichTextBlock[] = [];
  // The next line with words at or after each line (or -1), so a run of blank lines inside a list is read once.
  const filled: number[] = new Array(lines.length + 1).fill(-1);
  for (let k = lines.length - 1; k >= 0; k--) filled[k] = blank(lines[k]!) ? filled[k + 1]! : k;
  let para: string[] = [];
  const flush = () => {
    if (para.length) {
      const src = para.join("\n");
      out.push({ type: "paragraph", children: parseInline(src, 0, src.length, { plain: false, depth: 0, dead: new Map() }) });
    }
    para = [];
  };
  let i = 0;
  while (i < lines.length) {
    const l = lines[i]!;
    if (blank(l)) {
      flush();
      i++;
      continue;
    }
    const nested = depth < MAX_BLOCK_DEPTH;
    // Fenced code: to the closing fence of the same kind and at least as long, or to the end.
    const fence = l.indent <= 3 ? FENCE.exec(l.text) : null;
    if (fence && !(fence[1]![0] === "`" && fence[2]!.includes("`"))) {
      flush();
      const open = fence[1]!;
      const body: string[] = [];
      let j = i + 1;
      for (; j < lines.length; j++) {
        const x = lines[j]!;
        const shut = x.indent <= 3 ? FENCE.exec(x.text) : null;
        if (shut && shut[1]![0] === open[0] && shut[1]!.length >= open.length && !shut[2]!.trim()) break;
        body.push(raw(dedent(x, l.indent)));
      }
      out.push({ type: "codeBlock", language: fence[2]!.trim().split(/\s+/)[0] ?? "", text: body.join("\n") });
      i = j + 1;
      continue;
    }
    // A quote: its run of `>` lines, read again as blocks.
    if (l.indent <= 3 && QUOTE.test(l.text) && nested) {
      flush();
      const inner: Line[] = [];
      let j = i;
      while (j < lines.length && lines[j]!.indent <= 3 && QUOTE.test(lines[j]!.text)) {
        inner.push(toLine(lines[j]!.text.replace(/^> ?/, "")));
        j++;
      }
      out.push({ type: "quote", children: parseBlocks(inner, depth + 1) });
      i = j;
      continue;
    }
    // A list: items of the same kind, each item's lines read again as blocks (a nested list among them).
    const first = marker(l);
    if (first && nested && (!para.length || startsBlock(l, true))) {
      flush();
      const base = l.indent;
      const items: RichTextBlock[][] = [];
      let j = i;
      while (j < lines.length) {
        const head = lines[j]!;
        const m = marker(head);
        if (!m || head.indent < base || head.indent > base + 3 || m.ordered !== first.ordered || m.delimiter !== first.delimiter) break;
        // Where the item's words begin; a line belongs to it when indented that far, or at least two past the marker's column.
        const content = head.indent + m.width;
        const belongs = Math.min(content, head.indent + 2);
        const body: Line[] = [toLine(m.rest)];
        let k = j + 1;
        let lazy = !!m.rest.trim();
        for (; k < lines.length; k++) {
          const x = lines[k]!;
          if (blank(x)) {
            // A blank line ends the item unless what follows is indented into it.
            const at = filled[k + 1]!;
            if (at === -1 || lines[at]!.indent < belongs) break;
            body.push(x);
            lazy = false;
            continue;
          }
          if (x.indent >= belongs) {
            body.push(dedent(x, Math.min(x.indent, content)));
            lazy = !startsBlock(dedent(x, Math.min(x.indent, content)), false);
            continue;
          }
          // A line that is not indented continues the item's paragraph, unless it starts a block of its own or is the next item.
          if (lazy && !marker(x) && !startsBlock(x, true)) {
            body.push(x);
            continue;
          }
          break;
        }
        while (body.length && blank(body.at(-1)!)) body.pop();
        items.push(parseBlocks(body, depth + 1));
        j = k;
        // A blank line between items keeps the list; anything else after it ends it.
        while (j < lines.length && blank(lines[j]!)) {
          const next = lines[j + 1];
          if (next && !blank(next) && marker(next) && next.indent >= base && next.indent <= base + 3) j++;
          else break;
        }
      }
      out.push({ type: "list", ordered: first.ordered, start: first.start, items });
      i = j;
      continue;
    }
    para.push(l.text.trimEnd());
    i++;
  }
  flush();
  return out;
}

/**
 * The inline tree of one run of words, as a paragraph's are read (marks, code, links, addresses, mentions, channels and escapes; a line break is a
 * `break`), with no block read and no space trimmed: what a picked suggestion's `insert` or an editor's inserted words become.
 */
export function parseRichTextInline(source: string): RichTextInline[] {
  if (!source) return [];
  const src = source.replace(/\r\n?/g, "\n").replace(/\u0000/g, "\uFFFD");
  return parseInline(src, 0, src.length, { plain: false, depth: 0, dead: new Map() });
}

/**
 * The tree of a message's or a comment's markdown (the subset at the top of this file). Never throws, and never produces markup from the
 * input: anything it does not read as the subset is text.
 */
export function parseRichText(source: string): RichTextBlock[] {
  if (!source) return [];
  const lines = source.replace(/\r\n?/g, "\n").replace(/\u0000/g, "�").split("\n").map(toLine);
  return parseBlocks(lines, 0);
}

/** The words of a tree, without its marks: what a screen reader or a notification reads (a mention is `@Name`, a channel `#name`). */
export function richTextPlain(blocks: RichTextBlock[]): string {
  const inline = (nodes: RichTextInline[]): string =>
    nodes
      .map((n) =>
        n.type === "text" || n.type === "code" ? n.text
        : n.type === "break" ? "\n"
        : n.type === "mention" ? `@${n.name}`
        : n.type === "channel" ? `#${n.name}`
        : inline(n.children),
      )
      .join("");
  const block = (b: RichTextBlock): string =>
    b.type === "paragraph" ? inline(b.children)
    : b.type === "codeBlock" ? b.text
    : b.type === "quote" ? b.children.map(block).join("\n")
    : b.items.map((item) => item.map(block).join("\n")).join("\n");
  return blocks.map(block).join("\n");
}

/** One piece of a leaf of text, as `richTextMatches` splits it: words a find matched, or words between them. */
export interface RichTextPiece {
  text: string;
  match: boolean;
}

/**
 * Splits one run of text into the pieces a find matched and the pieces between them: `query` matched case-insensitively, without overlap,
 * left to right. An empty query gives the text whole. RichText draws every leaf through this, so a match is found within one run of words
 * (a match across a mark's edge, as in `bo**ld**`, is not one).
 */
export function richTextMatches(text: string, query: string): RichTextPiece[] {
  const q = query.toLowerCase();
  if (!q || !text) return [{ text, match: false }];
  const low = text.toLowerCase();
  const out: RichTextPiece[] = [];
  let from = 0;
  for (let at = low.indexOf(q); at !== -1; at = low.indexOf(q, from)) {
    if (at > from) out.push({ text: text.slice(from, at), match: false });
    out.push({ text: text.slice(at, at + q.length), match: true });
    from = at + q.length;
  }
  if (from < text.length) out.push({ text: text.slice(from), match: false });
  return out;
}

/** One piece of a run of text, as `richTextEmoji` splits it: words, or a custom emoji (`text` its `:name:`, `src` its picture). */
export interface RichTextEmojiPiece {
  text: string;
  src?: string;
}

/** A custom emoji's name between colons: letters, digits, `_`, `+` and `-`, as a shortcode is written. */
const EMOJI_NAME = /:([\w+-]+):/;

/**
 * Splits one run of text into words and the custom emoji `emoji` names (a name without its colons, to its picture's URL): `:shipit:` is a piece
 * with `src` when `shipit` is in the map, and stays words when it is not. A colon that ends an unknown name may open the next (`10:30:shipit:`).
 * RichText draws the text of paragraphs, marks and links through this; code is never split.
 */
export function richTextEmoji(text: string, emoji: Readonly<Record<string, string>> | undefined): RichTextEmojiPiece[] {
  if (!emoji || !text.includes(":")) return [{ text }];
  const out: RichTextEmojiPiece[] = [];
  const re = new RegExp(EMOJI_NAME.source, "g");
  let from = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const src = Object.prototype.hasOwnProperty.call(emoji, m[1]!) ? emoji[m[1]!] : undefined;
    if (typeof src !== "string" || !src) {
      // Not a known name: its closing colon may open the next one.
      re.lastIndex = m.index + m[0].length - 1;
      continue;
    }
    if (m.index > from) out.push({ text: text.slice(from, m.index) });
    out.push({ text: m[0], src });
    from = m.index + m[0].length;
  }
  if (!out.length) return [{ text }];
  if (from < text.length) out.push({ text: text.slice(from) });
  return out;
}

/**
 * How many matches of `query` RichText marks in these words, in the order it draws them (the index `highlightCurrent` counts in): the text of
 * paragraphs, links, inline code and code blocks, never a mention's or a channel's name, nor a custom emoji drawn as its picture (pass the same
 * `emoji` map RichText draws with). For a find across a conversation, add this up over its messages to give FindBar its `total`.
 */
export function richTextMatchCount(source: string, query: string, emoji?: Readonly<Record<string, string>>): number {
  if (!query) return 0;
  const leaf = (text: string) => richTextMatches(text, query).filter((p) => p.match).length;
  const words = (text: string) => richTextEmoji(text, emoji).reduce((n, p) => n + (p.src ? 0 : leaf(p.text)), 0);
  const inline = (nodes: RichTextInline[]): number =>
    nodes.reduce((n, node) => n + (node.type === "text" ? words(node.text) : node.type === "code" ? leaf(node.text) : node.type === "break" || node.type === "mention" || node.type === "channel" ? 0 : inline(node.children)), 0);
  const block = (b: RichTextBlock): number =>
    b.type === "paragraph" ? inline(b.children)
    : b.type === "codeBlock" ? leaf(b.text)
    : b.type === "quote" ? b.children.reduce((n, c) => n + block(c), 0)
    : b.items.reduce((n, item) => n + item.reduce((m, c) => m + block(c), 0), 0);
  return parseRichText(source).reduce((n, b) => n + block(b), 0);
}
