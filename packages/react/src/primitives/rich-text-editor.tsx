import { createElement, Fragment, useEffect, useLayoutEffect, useMemo, useRef, type ComponentProps, type ReactNode } from "react";
import { Extension, markInputRule, mergeAttributes, Node, type JSONContent } from "@tiptap/core";
import { Code } from "@tiptap/extension-code";
import type { Node as DocNode } from "@tiptap/pm/model";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { richTextFromDoc, richTextHref, richTextInlineToDoc, richTextToDoc, type RichTextDocMark, type RichTextDocNode } from "@antfabric/ui-core";

/**
 * The kit's one seam over Tiptap (ProseMirror): a rich-text field that reads and writes the markdown messages are stored in (core's
 * `richTextToDoc` and `richTextFromDoc`), with marks shown as they are typed. A component reaches the editor only through what this file
 * exports (`useRichTextEditor`, `RichTextEditorContent`, `RichTextStatic`), never Tiptap's own types.
 *
 * The document holds paragraphs (one per line), bulleted and numbered lists, quotes, code blocks, bold, italic, underline, strikethrough, code
 * and links, and two atoms drawn as pills: a mention and a channel. Each node and mark draws the part (`data-slot` and classes) the component
 * hands in, so the field is styled by the component's spec like any other part. Tiptap's own stylesheet is not injected.
 */

/** The parts of the field a component styles: the editable element, each node and mark inside it, and the placeholder. */
export type RichTextPart = "editable" | "paragraph" | "strong" | "emphasis" | "underline" | "strike" | "code" | "codeBlock" | "quote" | "list" | "listItem" | "link" | "mention" | "channel" | "placeholder";
export type RichTextParts = Record<RichTextPart, { slot: string; className: string }>;
/** What the field formats: a mark, a block, or a link. */
export type RichTextFormat = "bold" | "italic" | "underline" | "strike" | "code" | "codeBlock" | "bulletList" | "orderedList" | "quote" | "link";

/** The words of the line the caret is in (a pill and anything else that is not a character counts as one), where the caret is in them, and where the line starts in the document. */
export interface RichTextContext {
  text: string;
  caret: number;
  base: number;
}

export interface RichTextRange {
  from: number;
  to: number;
}

export interface RichTextEditorOptions {
  /** The markdown the field opens with (read when the editor is made; later changes go through `setMarkdown`). */
  value: string;
  parts: RichTextParts;
  /** The editable element's attributes (its `class`, `data-slot`, name and ARIA), read after each render and on every update. */
  attributes: () => Record<string, string>;
  /** Drawn while the field is empty, read as `attributes` are. */
  placeholder: () => string;
  editable: boolean;
  /** The longest the markdown may grow: a change past it is refused (a change that shortens it never is). */
  maxLength?: number;
  /** The markdown after a change the person made (never after `setMarkdown`). */
  onChange: (markdown: string) => void;
  /** The document or the selection changed. */
  onState: (editor: RichTextEditor) => void;
  /** A key went down in the field: true when the component took it. */
  onKeyDown: (event: KeyboardEvent) => boolean;
  /** Text is about to be typed over `[from, to)`: true when the component put something else in its place. */
  onTextInput: (range: RichTextRange, text: string) => boolean;
}

/** The field, as a component drives it. */
export interface RichTextEditor {
  /** The editable element. */
  readonly dom: HTMLElement;
  /** The current document, compared by identity to know nothing changed since. */
  readonly doc: unknown;
  markdown(): string;
  /** Puts this markdown in the field, with the caret at its end; no `onChange`, not undoable, never refused for length. */
  setMarkdown(markdown: string): void;
  focus(position?: "start" | "end"): void;
  toggle(format: Exclude<RichTextFormat, "link">): void;
  isActive(format: RichTextFormat): boolean;
  /** Links the selection, the link at the caret or, with nothing selected, the address itself as words. False for an address that is not `http:`, `https:` or `mailto:`. */
  setLink(href: string): boolean;
  unsetLink(): void;
  /** Puts in markdown's inline words (a mention token becomes a pill) over `range`, or the selection. */
  insertMarkdown(markdown: string, range?: RichTextRange): void;
  /** Puts in plain words over `range`, or the selection. */
  insertText(text: string, range?: RichTextRange): void;
  selection(): RichTextRange & { text: string };
  setSelection(from: number, to?: number): void;
  /** The line around a caret with nothing selected (outside code), or null. */
  context(): RichTextContext | null;
  /** What Enter does in the field: a new line, the next list item, out of an empty one, a line in a code block. */
  newLine(): void;
}

/** Marks a change the component made, which `maxLength` never refuses. */
const SYNC = "antfabricSync";
/** What the name of a node that is not a character is in the words a context reads (one position each). */
const leafText = (leaf: DocNode) => (leaf.type.name === "hardBreak" ? "\n" : "￼");

const MARKDOWN = new WeakMap<DocNode, string>();
/** A document's markdown, once per document. */
function markdownOf(doc: DocNode): string {
  let md = MARKDOWN.get(doc);
  if (md === undefined) {
    md = richTextFromDoc(doc.toJSON() as RichTextDocNode);
    MARKDOWN.set(doc, md);
  }
  return md;
}

const COMMAND: Record<RichTextFormat, string> = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  strike: "strike",
  code: "code",
  codeBlock: "codeBlock",
  bulletList: "bulletList",
  orderedList: "orderedList",
  quote: "blockquote",
  link: "link",
};

/** A mention or a channel: an atom drawn as a pill, `@Name` or `#name`, with its id. */
function reference(name: "mention" | "channel", prefix: string, part: { slot: string; className: string }) {
  return Node.create({
    name,
    group: "inline",
    inline: true,
    atom: true,
    selectable: false,
    draggable: false,
    addAttributes() {
      return {
        id: { default: "", parseHTML: (el: HTMLElement) => el.getAttribute("data-id") ?? "", renderHTML: (a: Record<string, unknown>) => ({ "data-id": a.id }) },
        label: { default: "", parseHTML: (el: HTMLElement) => el.getAttribute("data-label") ?? "", renderHTML: (a: Record<string, unknown>) => ({ "data-label": a.label }) },
      };
    },
    parseHTML() {
      return [{ tag: `span[data-slot="${part.slot}"]` }];
    },
    renderHTML({ node, HTMLAttributes }) {
      return ["span", mergeAttributes(HTMLAttributes, { "data-slot": part.slot, class: part.className }), `${prefix}${String(node.attrs.label)}`];
    },
    renderText({ node }) {
      return `${prefix}${String(node.attrs.label)}`;
    },
  });
}

function extensions(parts: RichTextParts, options: { current: RichTextEditorOptions }) {
  const attrs = (p: RichTextPart) => ({ "data-slot": parts[p].slot, class: parts[p].className });
  return [
    StarterKit.configure({
      heading: false,
      horizontalRule: false,
      dropcursor: false,
      gapcursor: false,
      trailingNode: false,
      code: false,
      paragraph: { HTMLAttributes: attrs("paragraph") },
      bold: { HTMLAttributes: attrs("strong") },
      italic: { HTMLAttributes: attrs("emphasis") },
      underline: { HTMLAttributes: attrs("underline") },
      strike: { HTMLAttributes: attrs("strike") },
      codeBlock: { HTMLAttributes: attrs("codeBlock") },
      blockquote: { HTMLAttributes: attrs("quote") },
      bulletList: { HTMLAttributes: attrs("list") },
      orderedList: { HTMLAttributes: { ...attrs("list"), "data-ordered": "true" } },
      listItem: { HTMLAttributes: attrs("listItem") },
      link: {
        HTMLAttributes: { ...attrs("link"), target: null, rel: null },
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        markdownLinks: true,
        defaultProtocol: "https",
        isAllowedUri: (url: string) => richTextHref(url) !== null,
      },
    }),
    // Markdown holds bold or a link around code (`**\`x\`**`), so code here sits with the other marks instead of excluding them.
    Code.extend({ excludes: "" }).configure({ HTMLAttributes: attrs("code") }),
    reference("mention", "@", parts.mention),
    reference("channel", "#", parts.channel),
    Extension.create({
      name: "markdownField",
      addInputRules() {
        const underline = this.editor.schema.marks.underline;
        // `++words++` underlines, as `**words**` bolds.
        return underline ? [markInputRule({ find: /(?:^|\s)(\+\+(?!\s+\+\+)((?:[^+]+))\+\+(?!\s+\+\+))$/, type: underline })] : [];
      },
      addProseMirrorPlugins() {
        return [
          new Plugin({
            key: new PluginKey("markdownFieldPlaceholder"),
            props: {
              decorations(state) {
                const { doc } = state;
                const placeholder = options.current.placeholder();
                const first = doc.firstChild;
                if (!placeholder || doc.childCount !== 1 || first?.type.name !== "paragraph" || first.content.size) return null;
                const part = options.current.parts.placeholder;
                const draw = () => {
                  const el = document.createElement("span");
                  el.setAttribute("data-slot", part.slot);
                  el.setAttribute("aria-hidden", "true");
                  el.className = part.className;
                  el.textContent = placeholder;
                  return el;
                };
                return DecorationSet.create(doc, [Decoration.widget(1, draw, { key: `${part.className}\n${placeholder}`, side: -1, ignoreSelection: true })]);
              },
            },
          }),
          new Plugin({
            key: new PluginKey("markdownFieldLength"),
            filterTransaction(tr, state) {
              const max = options.current.maxLength;
              if (max === undefined || !tr.docChanged || tr.getMeta(SYNC)) return true;
              const next = markdownOf(tr.doc).length;
              return next <= max || next <= markdownOf(state.doc).length;
            },
          }),
        ];
      },
    }),
  ];
}

/** Each field's Tiptap editor, for `RichTextEditorContent` (the component never holds it). */
const EDITORS = new WeakMap<RichTextEditor, Editor>();

function wrap(editor: Editor, enter: { current: boolean }): RichTextEditor {
  const range = (r?: RichTextRange) => r ?? { from: editor.state.selection.from, to: editor.state.selection.to };
  return {
    get dom() {
      return editor.view.dom;
    },
    get doc() {
      return editor.state.doc;
    },
    markdown: () => markdownOf(editor.state.doc),
    setMarkdown(markdown) {
      let doc: DocNode;
      try {
        doc = editor.schema.nodeFromJSON(richTextToDoc(markdown));
      } catch {
        doc = editor.schema.nodeFromJSON({ type: "doc", content: [{ type: "paragraph", content: markdown ? [{ type: "text", text: markdown }] : [] }] });
      }
      const tr = editor.state.tr.replaceWith(0, editor.state.doc.content.size, doc.content);
      tr.setSelection(TextSelection.atEnd(tr.doc)).setMeta(SYNC, true).setMeta("preventUpdate", true).setMeta("addToHistory", false);
      editor.view.dispatch(tr);
    },
    focus(position) {
      editor.commands.focus(position ?? null, { scrollIntoView: true });
    },
    toggle(format) {
      const c = editor.chain().focus();
      if (format === "bold") c.toggleBold();
      else if (format === "italic") c.toggleItalic();
      else if (format === "underline") c.toggleUnderline();
      else if (format === "strike") c.toggleStrike();
      else if (format === "code") c.toggleCode();
      else if (format === "codeBlock") c.toggleCodeBlock();
      else if (format === "bulletList") c.toggleBulletList();
      else if (format === "orderedList") c.toggleOrderedList();
      else c.toggleBlockquote();
      c.run();
    },
    isActive: (format) => editor.isActive(COMMAND[format]),
    setLink(href) {
      const to = richTextHref(href);
      if (!to) return false;
      if (editor.state.selection.empty && !editor.isActive("link")) {
        return editor.chain().focus().insertContent({ type: "text", text: href.trim(), marks: [{ type: "link", attrs: { href: to } }] }).run();
      }
      return editor.chain().focus().extendMarkRange("link").setLink({ href: to }).run();
    },
    unsetLink() {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    },
    insertMarkdown(markdown, at) {
      editor.chain().focus().insertContentAt(range(at), richTextInlineToDoc(markdown) as JSONContent[], { updateSelection: true }).run();
    },
    insertText(text, at) {
      const content: JSONContent[] = text.split("\n").flatMap((part, i) => [...(i ? [{ type: "hardBreak" }] : []), ...(part ? [{ type: "text", text: part }] : [])]);
      editor.chain().focus().insertContentAt(range(at), content, { updateSelection: true }).run();
    },
    selection() {
      const { from, to } = editor.state.selection;
      return { from, to, text: editor.state.doc.textBetween(from, to, "\n", leafText) };
    },
    setSelection(from, to) {
      editor.chain().focus().setTextSelection({ from, to: to ?? from }).run();
    },
    context() {
      const { selection } = editor.state;
      if (!selection.empty) return null;
      const { $from } = selection;
      const block = $from.parent;
      if (!block.isTextblock || block.type.spec.code || $from.marks().some((m) => m.type.name === "code")) return null;
      return { text: block.textBetween(0, block.content.size, "\n", leafText), caret: $from.parentOffset, base: $from.start() };
    },
    newLine() {
      // Enter's own commands (the list's, the code block's, the paragraph's), with the component's Enter handling stepped past.
      enter.current = true;
      try {
        editor.view.someProp("handleKeyDown", (f) => f(editor.view, new KeyboardEvent("keydown", { key: "Enter", code: "Enter" })));
      } finally {
        enter.current = false;
      }
    },
  };
}

/** The field: null until it is made on the client (`immediatelyRender: false`), so a server render draws `RichTextStatic` in its place. */
export function useRichTextEditor(options: RichTextEditorOptions): RichTextEditor | null {
  const current = useRef(options);
  current.current = options;
  const enter = useRef(false);
  const { parts } = options;
  // Nodes and marks draw their parts' classes as they are made, so new classes make a new editor (the editable element and the placeholder read theirs on every update).
  const key = JSON.stringify(Object.entries(parts).filter(([p]) => p !== "editable" && p !== "placeholder"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const exts = useMemo(() => extensions(parts, current), [key]);
  const editorProps = useMemo(
    () => ({
      attributes: () => current.current.attributes(),
      handleKeyDown: (_view: unknown, event: KeyboardEvent) => !enter.current && current.current.onKeyDown(event),
      handleTextInput: (_view: unknown, from: number, to: number, text: string) => current.current.onTextInput({ from, to }, text),
    }),
    [],
  );
  // The field as the component drives it, once the editor is made (read by the editor's own events).
  const api = useRef<RichTextEditor | null>(null);
  // The value a new editor opens with (the latest, when new classes make one).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const content = useMemo(() => richTextToDoc(options.value) as JSONContent, [key]);
  const editor = useEditor(
    {
      immediatelyRender: false,
      shouldRerenderOnTransaction: false,
      injectCSS: false,
      editable: options.editable,
      extensions: exts,
      content,
      editorProps,
      onUpdate: ({ editor: e }) => current.current.onChange(markdownOf(e.state.doc)),
      onTransaction: () => {
        if (api.current) current.current.onState(api.current);
      },
    },
    [key],
  );
  const wrapped = useMemo(() => {
    if (!editor) return null;
    const w = wrap(editor, enter);
    EDITORS.set(w, editor);
    return w;
  }, [editor]);
  api.current = wrapped;
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    // The caret starts at the end of the draft, where a reply goes on (and where a draft's last word is the one being typed).
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.atEnd(editor.state.doc)).setMeta("addToHistory", false));
    if (wrapped) current.current.onState(wrapped);
  }, [editor, wrapped]);
  useEffect(() => {
    if (editor && !editor.isDestroyed && editor.isEditable !== options.editable) editor.setEditable(options.editable, false);
  }, [editor, options.editable]);
  // The editable element's attributes and the placeholder are read on every update, and after each render: a change to either redraws them.
  const last = useRef("");
  useLayoutEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const drawn = JSON.stringify([current.current.attributes(), current.current.placeholder(), current.current.parts.placeholder.className]);
    if (last.current === drawn) return;
    last.current = drawn;
    editor.view.updateState(editor.view.state);
  });
  return wrapped;
}

/** The field's element, once the editor is made: `props` go on the element that holds the editable one. */
export function RichTextEditorContent({ editor, ...props }: Omit<ComponentProps<"div">, "ref" | "children"> & { editor: RichTextEditor }) {
  return <EditorContent editor={EDITORS.get(editor) ?? null} {...props} />;
}

/* ---------- the server's drawing ---------- */

const TAGS: Record<string, { tag: string; part: RichTextPart }> = {
  bold: { tag: "strong", part: "strong" },
  italic: { tag: "em", part: "emphasis" },
  underline: { tag: "u", part: "underline" },
  strike: { tag: "s", part: "strike" },
  code: { tag: "code", part: "code" },
  link: { tag: "a", part: "link" },
};
/** The order marks nest in, as the editor's schema draws them. */
const MARK_ORDER = ["link", "bold", "italic", "strike", "underline", "code"];

function staticInline(nodes: RichTextDocNode[], parts: RichTextParts): ReactNode[] {
  return nodes.map((n, i) => {
    if (n.type === "hardBreak") return <br key={i} />;
    let node: ReactNode;
    if (n.type === "mention" || n.type === "channel") {
      const part = parts[n.type];
      node = (
        <span data-slot={part.slot} data-id={String(n.attrs?.id ?? "")} data-label={String(n.attrs?.label ?? "")} className={part.className}>
          {`${n.type === "mention" ? "@" : "#"}${String(n.attrs?.label ?? "")}`}
        </span>
      );
    } else node = n.text ?? "";
    const marks = [...(n.marks ?? [])].sort((a: RichTextDocMark, b: RichTextDocMark) => MARK_ORDER.indexOf(b.type) - MARK_ORDER.indexOf(a.type));
    for (const m of marks) {
      const t = TAGS[m.type];
      if (!t) continue;
      const part = parts[t.part];
      node = createElement(t.tag, { "data-slot": part.slot, className: part.className, ...(m.type === "link" ? { href: String(m.attrs?.href ?? "") } : {}) }, node);
    }
    return <Fragment key={i}>{node}</Fragment>;
  });
}

function staticBlock(n: RichTextDocNode, i: number, parts: RichTextParts, placeholder: ReactNode): ReactNode {
  const content = n.content ?? [];
  const part = (p: RichTextPart) => ({ "data-slot": parts[p].slot, className: parts[p].className });
  switch (n.type) {
    case "paragraph":
      return (
        <p key={i} {...part("paragraph")}>
          {content.length ? staticInline(content, parts) : [placeholder, <br key="br" />]}
        </p>
      );
    case "codeBlock":
      return (
        <pre key={i} {...part("codeBlock")}>
          <code>{content.map((c) => c.text ?? "").join("")}</code>
        </pre>
      );
    case "blockquote":
      return (
        <blockquote key={i} {...part("quote")}>
          {content.map((c, k) => staticBlock(c, k, parts, null))}
        </blockquote>
      );
    case "bulletList":
    case "orderedList": {
      const items = content.map((item, k) => (
        <li key={k} {...part("listItem")}>
          {(item.content ?? []).map((c, j) => staticBlock(c, j, parts, null))}
        </li>
      ));
      const start = Number(n.attrs?.start ?? 1);
      return n.type === "orderedList" ? (
        <ol key={i} {...part("list")} data-ordered="true" start={start === 1 ? undefined : start}>
          {items}
        </ol>
      ) : (
        <ul key={i} {...part("list")}>
          {items}
        </ul>
      );
    }
    default:
      return null;
  }
}

/**
 * The field as the editor draws it, before the editor is made (on the server, and in the first client render, so hydration matches): the same
 * element around the same editable element, the value's blocks and marks in their parts, and the placeholder while it is empty.
 */
export function RichTextStatic({
  value,
  parts,
  attributes,
  placeholder,
  ...props
}: Omit<ComponentProps<"div">, "children"> & { value: string; parts: RichTextParts; attributes: Record<string, string>; placeholder: string }) {
  const doc = useMemo(() => richTextToDoc(value), [value]);
  const blocks = doc.content ?? [];
  const empty = blocks.length === 1 && blocks[0]!.type === "paragraph" && !blocks[0]!.content?.length;
  const hint =
    empty && placeholder ? (
      <span key="placeholder" data-slot={parts.placeholder.slot} aria-hidden className={parts.placeholder.className}>
        {placeholder}
      </span>
    ) : null;
  const { class: className, ...rest } = attributes;
  return (
    <div {...props}>
      <div role="textbox" {...rest} className={className}>
        {blocks.map((b, i) => staticBlock(b, i, parts, i === 0 ? hint : null))}
      </div>
    </div>
  );
}
