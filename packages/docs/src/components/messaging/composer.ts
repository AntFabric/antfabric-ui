import { emojiSuggestions, searchEmoji } from "@antfabric/ui-core";
import { EMOJI_FULL } from "@antfabric/ui-core/emoji-data";
import { toastProps } from "../../samples";
import type { ComponentDocs } from "../../types";

/** The rows an app answers `onSuggestionQueryChange(":", "smi")` with: core's search over the full set, as `:` suggestions. */
const EMOJI_ROWS = emojiSuggestions(searchEmoji("smi", EMOJI_FULL, { limit: 5 }));
/** The rows for `:tada`, which hold the `:tada:` row the closing `:` turns into its glyph. */
const TADA_ROWS = emojiSuggestions(searchEmoji("tada", EMOJI_FULL, { limit: 5 }));

const docs: ComponentDocs = {
  id: "composer",
  name: "Composer",
  category: "messaging",
  level: "organism",
  status: "beta",
  description: "Where a message is written. On web and desktop it is a rich-text field that shows bold, italic, lists, code, links and mention pills as they are typed, over the same markdown a message is stored in, with a formatting toolbar, attach, emoji, @mention and send; on the phone it is the ComposerBar that rides the keyboard, with a plain text field. It knows when it cannot send — empty, uploading, a staged file that failed, too long, offline, read-only, archived — and says why.",
  kind: "pattern",
  props: {},
  parts: {
    root: {
      slot: "composer",
      element: "div",
      required: true,
      description: "The composer: a <div> with the editing and offline lines over a card (the toolbar, the staged files, the field, the tool row (Attach, then the other tools in one group, composer-tool-group) and Send, and the footer a product adds) and the line under it (\"Also send to\", the upload wait, the key hint); a notice in place of the card when the channel is read-only or archived. Drawn from the kit's parts (icon Button for every tool, Badge, AttachmentCard) in a card of its own: an InputGroup is 44px on a card fill with an inset ring and a Textarea draws its own edge, so every class of them would be overridden. On web and desktop the field (composer-input) holds a rich-text editor (composer-editable, a contenteditable textbox, on Tiptap) whose lines, marks, lists, quotes, code and mention pills draw parts of their own (composer-paragraph, composer-strong, composer-code-block, composer-mention…) in RichText's look. Its parts are named by data-slot (composer-card, composer-input, composer-actions, composer-toolbar…) and styled through classNames.",
      props: {
        placeholder: {
          type: "string",
          default: "",
          sample: "Message #platform-eng",
          description: "\"Message #<channel>\", \"Message <person>\" in a DM, \"Reply…\" in a thread, \"Edit message\" while editing.",
        },
        value: {
          type: "string",
          default: "",
          description: "The draft, as markdown in RichText's subset (parseRichText): **bold**, _italic_, ++underline++, ~~strike~~, `code`, fenced code, > quotes, - and 1. lists, [words](https://…) and bare addresses, @[Name](id) mentions and #[name](id) channels. Web and desktop draw it formatted in the field and write each change back as markdown (richTextFromDoc), so a store or a server sees the same string as before; the phone shows it as typed. Kept per conversation, across channel switches and restarts.",
        },
        mode: {
          type: "enum",
          options: ["default", "editing", "thread", "offline", "readonly", "archived"],
          default: "default",
          description: "editing: changing one of your messages. thread: the reply box, with \"Also send to #channel\". offline: sends refused, draft kept. readonly / archived: no box at all, a notice instead.",
        },
        size: {
          type: "enum",
          options: ["default", "hero"],
          default: "default",
          description: "default: the chat box. hero: a home screen's big ask box: the card corner, a taller field and more room around it, with a `footer` for its suggestion chips.",
        },
        inline: {
          type: "boolean",
          default: false,
          description: "One row: the tools, the field and Send side by side instead of the field over its tools. For a single-line ask box.",
        },
        streaming: {
          type: "boolean",
          default: false,
          description: "An answer is being written: Send becomes Stop (onStop), enabled whatever the draft says, and Enter sends nothing until the answer ends. Focus the Stop button had goes to the field when it goes.",
        },
        sendKey: {
          type: "enum",
          options: ["enter", "mod-enter"],
          default: "enter",
          platforms: ["web", "desktop"],
          description: "Preferences → Messages: Enter sends and Shift+Enter is a new line (default), or Mod+Enter sends and Enter is a new line. Mod+Enter always sends in both.",
        },
        attachmentsLoading: {
          type: "boolean",
          default: false,
          description: "A staged file is still uploading. Send waits for it.",
        },
        attachments: {
          type: "array",
          default: [],
          description: "Staged files, links and voice notes, as Attachment { key, kind, name, fileType, badge, badgeIcon, typeLabel, size, status, progress, error, retryable, src, title, domain, description, url, duration }, drawn as attachment cards above the text: every field reaches the card, as Message passes it. While one has status failed, Send holds as it does for an upload (the line under the box says to remove or retry it) until the app retries it or takes it out. `error` is a failed upload's own reason, shown on its chip in place of \"Didn't upload\"; `retryable: false` (retrying cannot help, such as a file type the server refuses) draws no Retry on its chip, even with onAttachmentRetry.",
        },
        lengthHint: {
          type: "string",
          default: "",
          description: "Silent until the draft is within 1,000 of the 16,000-character limit: \"1,000 left\", then \"240 over\".",
        },
        tooLong: {
          type: "boolean",
          default: false,
          description: "Past the limit: the hint turns red and Send is disabled.",
        },
        alsoSend: {
          type: "boolean",
          default: false,
          description: "Thread only: also post this reply to the channel.",
        },
        alsoSendTo: {
          type: "string",
          default: "",
          sample: "#platform-eng",
          description: "The conversation the reply would also go to.",
        },
        formatting: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Web and desktop: the formatting toolbar above the text (can be hidden from Preferences; the shortcuts still work). Phone: the Formatting button beside Attach.",
        },
        formats: {
          type: "array",
          default: ["bold", "italic", "underline", "strikethrough", "separator", "link", "separator", "ordered-list", "bulleted-list", "separator", "code", "code-block"],
          platforms: ["web", "desktop"],
          description: "The formatting toolbar's buttons, in order: ComposerFormat names (bold, italic, underline, strikethrough, link, ordered-list, bulleted-list, code, code-block, and quote, which the default leaves out), with \"separator\" for a hairline between two groups. A format left out has no button; one listed twice is drawn once; a separator at either end or beside another is not drawn. Each button shows whether its format is on at the caret (aria-pressed). The shortcuts (Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X, Mod+Shift+K) format the selection and call onFormat whether or not its button is shown, and whether or not `formatting` draws the toolbar.",
        },
        formatIcons: {
          type: "object",
          platforms: ["web", "desktop"],
          description: "An icon per format over the kit's own, as { [format]: IconName } (a lucide name or the icon component): { \"code-block\": \"file-code\" }. A format left out keeps the kit's icon; the button's name stays the kit's (strings).",
        },
        attach: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The Attach button; disabled offline.",
        },
        emoji: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The Emoji button.",
        },
        mention: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The Mention someone button.",
        },
        commands: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The slash-command button. Hidden while editing.",
        },
        record: {
          type: "boolean",
          default: false,
          sample: true,
          platforms: ["mobile"],
          description: "The mic beside Send. Hidden while editing, disabled offline.",
        },
        keyHint: {
          type: "boolean",
          default: true,
          platforms: ["web", "desktop"],
          description: "\"⇧↵ for a new line\" (or \"⌘↵ to send · ↵ for a new line\") under the field once something is typed; \"always\" shows it before anything is typed too. Off, only the upload wait (or a failed file's) and \"Also send to\" use that line. Never while editing, offline, waiting for an upload or held by a failed file.",
        },
        keyHintPlacement: {
          type: "enum",
          options: ["below", "actions"],
          default: "below",
          platforms: ["web", "desktop"],
          description: "Where the key hint is drawn. below: the line under the card, as it always was (strings newLine, or modSend with sendKey=\"mod-enter\"). actions: in the action row, before the counter and Send, in the same muted small type (composer-key-hint), always in full: \"↵ to send · ⇧↵ for a new line\" (strings enterSend), or \"⌘↵ to send · ↵ for a new line\" with sendKey=\"mod-enter\" (modSend). The phone draws no key hint in either place (Return is a new line there and only Send sends), so both keyHint and this are web and desktop only: \"actions\" falls back to what \"below\" draws on the phone, which is nothing.",
        },
        tools: {
          type: "array",
          default: [],
          description: "The product's own tools: IconActionItem { key, label, icon, badge?, disabled? }, drawn as icon buttons after the built-in ones and before Send. The icon is required: a product's tool cannot draw a blank button.",
        },
        footer: {
          type: "node",
          description: "Whatever the product puts at the bottom of the card, under the tools: a hero box's suggestion chips. Nothing is drawn when it is left out.",
        },
        focused: {
          type: "boolean",
          default: false,
          description: "Draws the focused edge (the catalogue cannot focus).",
        },
        disabled: {
          type: "boolean",
          default: false,
          description: "The composer takes no input: the field and every tool are disabled, and Send waits.",
        },
        maxLength: {
          type: "number",
          description: "The most characters the draft may hold. Web and desktop count the markdown `value` (what is stored and sent, its markers included, so bold words count four more) and refuse a change that would take it past, whole (a paste is not cut to fit); the phone's text field counts its characters. Pair it with lengthHint to show how many are left.",
        },
        autoFocus: {
          type: "boolean",
          default: false,
          description: "Focuses the field when the composer mounts (after Reply or Edit opens it). Not under a host that draws overlays as pictures.",
        },
        fieldRef: {
          type: "object",
          description: "A ref to the text field (ref is the root). Web and desktop: the field's editable element, an HTMLElement (a contenteditable with role=\"textbox\"), set once the editor is made on the client, for focusing and measuring; it was the HTMLTextAreaElement before the field took formatting, so code that read selectionStart or called setSelectionRange moves to editorRef (getSelection, setSelection, insertText). The phone: its TextInput, as before. The composer's own focus and autofocus keep working.",
        },
        editorRef: {
          type: "object",
          platforms: ["web", "desktop"],
          description: "The field's commands, as ComposerEditor, for an app's own shortcuts, buttons and pickers: focus(position?), toggleBold(), toggleItalic(), toggleUnderline(), toggleStrikethrough(), toggleCode(), toggleCodeBlock(), toggleBulletedList(), toggleOrderedList(), toggleQuote(), toggle(format), setLink(href) (http, https and mailto only; false when refused), unsetLink(), isActive(format), insertText(text) (an emoji picker's glyph), insertMarkdown(markdown) (@[Name](id) goes in as a pill), getSelection() and setSelection(start, end?). Each acts on the selection and focuses the field. Set once the editor is made on the client.",
        },
        avoidKeyboard: {
          type: "boolean",
          default: false,
          platforms: ["mobile"],
          description: "Lifts the composer above the keyboard (a KeyboardAvoidingView, padding on iOS). Off by default: a screen that already resizes for the keyboard must not do it twice. Home-indicator spacing is the screen's (SafeAreaView or safe-area insets around the composer).",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "The draft as it is typed, and \"\" when Send clears it. Given `value` too, the box is controlled (the app keeps the draft per conversation); otherwise it keeps its own.",
        },
        onAlsoSendChange: {
          type: "event",
          args: "alsoSend: boolean",
          changes: "alsoSend",
          description: "Thread only: called with `alsoSend` as a press on \"Also send to\" leaves it.",
        },
        onStop: {
          type: "event",
          description: "Stop was pressed while `streaming`: the app ends the answer.",
        },
        onSend: {
          type: "event",
          args: "text: string",
          description: "Enter (per sendKey), Mod+Enter, or Send, with words or at least one staged file: the words as typed, \"\" when only files are staged (the app sends its `attachments` with them). The box clears in the same tick. Save while editing, where words are needed.",
        },
        onEmptySave: {
          type: "event",
          description: "Editing only: Enter (per sendKey), Mod+Enter or Save with the draft emptied of its words. Given, the press is not refused and Save stays enabled: the composer calls this instead of onSend and keeps the box as it is, so the app can offer to delete the message. Left out, an emptied edit is refused and Save is disabled, as in every other mode.",
        },
        onCancelEdit: {
          type: "event",
        },
        onAttach: {
          type: "event",
          args: "anchor: HTMLElement",
          description: "The Attach button was pressed. Web and desktop call it with the button, as onEmoji and onMention do: the app opens its file picker (multiple), or its own menu beside the button (a callback that ignores the argument is unaffected). The phone calls it with nothing: the \"Add to your message\" sheet — Upload File, Upload Image, Take Photo.",
        },
        onRecord: {
          type: "event",
          platforms: ["mobile"],
          description: "The mic is pressed: the app's recorder takes over (hold to record, slide to cancel).",
        },
        onEmoji: {
          type: "event",
          args: "anchor: HTMLElement",
          description: "The Emoji button was pressed. Web and desktop call it with the button: the app opens its picker beside it. The phone calls it with nothing: its picker is a sheet.",
        },
        onMention: {
          type: "event",
          args: "anchor: HTMLElement",
          description: "The Mention someone button was pressed. Web and desktop call it with the button: the app opens its list beside it. The phone calls it with nothing.",
        },
        onCommands: {
          type: "event",
          args: "anchor: HTMLElement",
          description: "The slash-command button was pressed. Web and desktop call it with the button, as onEmoji and onMention do: the app opens its command list beside it (a callback that ignores the argument is unaffected). The phone calls it with nothing.",
        },
        suggestions: {
          type: "array",
          default: [],
          description: "The rows for what is typed after @ or / at the start of a word, or after : once two characters follow it with no space (so :) and :D stay text, and 10:30 or https://x never open it), as ComposerSuggestion { key, label, detail, args, tag, icon, emoji, person, insert, group }: people for a mention, commands for a slash command, emoji for :, filtered and ordered by the app. The composer holds no emoji data: an app answers onSuggestionQueryChange(\":\", query) with emojiSuggestions(searchEmoji(query, EMOJI_FULL)) from @antfabric/ui-core (EMOJI_FULL from @antfabric/ui-core/emoji-data, or its own set), which gives each row the glyph (`emoji` and `insert`), the name (`label`) and the :shortcode: (`detail`). A row with `person` (the kit's Person: name, identity, src, agent, presence) draws that person's face before its label, an extra-small decorative Avatar with their presence (composer-suggestion-avatar), in place of `icon`; a row with `emoji` draws its glyph there (composer-suggestion-emoji, decorative: the label names it). While there are rows and the word is being typed, the list is drawn over what is above the card on web and desktop (↑ and ↓ move, Enter or Tab picks, Escape closes it for that word; focus stays in the field) and above the bar on the phone (a tap picks; Android's back closes it). A closed list opens again once that word is gone (a new @, / or : typed in its place) or when the Mention or Commands button is pressed. Picking replaces the trigger and the typed words with the row's `insert`, or the trigger, its label and a space; an emoji row's glyph goes in with no space after it.",
        },
        suggestionHeading: {
          type: "boolean",
          default: false,
          description: "The suggestions list opens with a heading (composer-suggestions-heading): \"People\" for @, \"Commands\" for /, \"Emoji\" for : (strings mentionSuggestions, commandSuggestions and emojiSuggestions, which also name the list). It is drawn only (aria-hidden, hidden from VoiceOver and TalkBack), since the list already carries that name. When any row carries `group`, this heading is not drawn: each run of consecutive rows with the same group has its own heading instead, in the same part, and the run is a listbox group (web and desktop) or menu (phone) named by it.",
        },
        replaceShortcodes: {
          type: "boolean",
          default: true,
          description: "Typing the : that closes a complete :code: (:tada:) puts the emoji in its place, when the app's current : rows hold a row whose `detail` is exactly that :code: (as emojiSuggestions writes it) and the list was not closed with Escape; the row's `insert` goes in and onSuggestionSelect is called with it. A code no row holds stays as typed, since the composer holds no emoji data. On web and desktop one Backspace, or Mod+Z, right after puts the :code: back; an IME composition never triggers it. false leaves every :code: as typed.",
        },
        onSuggestionQueryChange: {
          type: "event",
          args: "trigger: \"@\" | \"/\" | \":\" | null, query: string",
          description: "The word at the caret changed: its trigger and what follows it (\"@\", \"ai\"; \":\", \"smi\"), or null and \"\" when no such word is being typed. A : word is reported only once two characters follow the : with no space in them. Find the rows and pass them in `suggestions`.",
        },
        onSuggestionSelect: {
          type: "event",
          args: "item: ComposerSuggestion, trigger: \"@\" | \"/\" | \":\"",
          description: "A row was picked, after the draft took its words: note the mention, run the command, or count the emoji as recently used. Also called when the closing : of a :code: put that row's emoji in (replaceShortcodes).",
        },
        onFormat: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "format: ComposerFormat, selection: ComposerSelection",
          description: "A formatting button or shortcut was pressed (bold, italic, underline, strikethrough, link, ordered-list, bulleted-list, code, code-block, quote), after the field applied it, with the selection it acted on ({ start, end, text }: the editor's positions, which setSelection takes back, and the words). The app no longer wraps the selection or changes `value` itself: the field does, and onValueChange reports the markdown. A link needs an address: the field takes a link off, or links selected words that are an address; otherwise the app asks for one and calls editorRef's setLink(href).",
        },
        onFormatting: {
          type: "event",
          platforms: ["mobile"],
          args: "selection: ComposerSelection",
          description: "The Formatting button was pressed, with the field's selection ({ start, end, text }: offsets into `value`, which on the phone holds the markdown itself, and the words between; start equals end for a caret). The app wraps those words in the markdown it wants, sets `value`, and may put the selection back through fieldRef (setSelection). A handler that takes no argument still works.",
        },
        onAction: {
          type: "event",
          args: "action: IconActionItem",
          description: "A product tool was pressed. Called with the whole item, so the product switches on `action.key`.",
        },
        onAttachmentOpen: {
          type: "event",
          args: "attachment: Attachment",
          description: "A staged attachment's card was pressed: the app opens its preview.",
        },
        onAttachmentCancel: {
          type: "event",
          args: "attachment: Attachment",
          description: "A staged attachment's remove (or cancel, while it uploads) was pressed: the app takes it out of `attachments`.",
        },
        onAttachmentRetry: {
          type: "event",
          args: "attachment: Attachment",
          description: "A failed attachment's Retry was pressed: the app starts its upload again. Given this, a failed staged file offers Retry (not one that is `retryable: false`) and the card is controlled by the attachment's own `status`. Left out, no chip draws Retry: a failed file can only be removed.",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over the composer's own: `max-w-none` lifts the width cap (a fluid reading column, 680px growing to 880px). On the phone, through Uniwind.",
        },
        style: {
          type: "object",
          description: "Inline style over the root's classes (room above the card for the suggestions, in a picture with nothing above it).",
        },
        classNames: {
          type: "object",
          description: "Classes per part, by data-slot, merged over each part's own: { composer-card, composer-toolbar, composer-toolbar-button, composer-staged, composer-input, composer-editable, composer-placeholder, composer-paragraph, composer-strong, composer-code, composer-code-block, composer-quote, composer-list, composer-link, composer-mention, composer-channel, composer-actions, composer-action, composer-tool-group, composer-counter, composer-key-hint, composer-send, composer-footer, composer-below, composer-hint, composer-suggestions, composer-suggestions-heading, composer-suggestion, composer-suggestion-avatar, composer-suggestion-emoji, composer-edit-banner, composer-offline, composer-locked … }. `className` is the root. composer-tool-group wraps the tools after Attach (emoji, mention, commands and `tools`; the phone's Formatting button too) and draws nothing of its own, so { \"composer-tool-group\": \"rounded-action bg-muted p-0.5\" } draws them as one pill with Attach outside it.",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "partial",
      base: "A rich-text field on Tiptap 3 (ProseMirror), reached through the kit's primitives/rich-text-editor: the draft's markdown is read into the editor's document (richTextToDoc, @antfabric/ui-core) and every change written back (richTextFromDoc), so formatting shows as it is typed and `value` stays the stored markdown. Each node and mark draws a part of the shared spec (packages/core/src/variants/messaging/composer.ts), in a card drawn with Tailwind classes; a server render draws the same parts from the value, and the editor takes over on the client. The toolbar and footer are the kit's icon Button, a count on a tool is the kit's Badge, staged files the kit's AttachmentCard (compact). Enter / Shift+Enter / Mod+Enter / Escape in the field, IME-safe. The @, / and : suggestions are the kit's list over the rows the app passes (suggestions); a picked mention token goes in as a pill, and a closing : turns a :code: the rows know into its emoji (replaceShortcodes). The emoji panel and the # picker are the app's: onEmoji and onMention hand it the button, editorRef the commands to put the pick in.",
      import: "import { Composer } from \"@antfabric/ui-react/chat\"",
      notes: [
        "Centred at clamp(680px, 34vw, 880px) — the desktop's --content-w-composer — so a 2560px window does not stretch a line of text across the screen.",
        "Drafts are saved to IndexedDB per workspace and conversation on every pause in typing, so a reload or a crashed tab keeps them. Two tabs on one channel share the draft (BroadcastChannel); the last edit wins.",
        "Closing the tab with an unsent draft does not warn (it is saved); closing it mid-upload does (beforeunload).",
        "Shortcuts the browser owns are never used: link is Mod+Shift+K because Mod+K is the quick switcher, and nothing here uses ⌘W / ⌘T / ⌘N / ⌘L.",
        "Paste of an image or file stages it; dropping files anywhere on the conversation shows \"Drop files to attach to #platform-eng\".",
        "Formatting shows as it is typed: Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X and the toolbar format the selection, and markdown typed in the field becomes its format (**bold**, _italic_, ++underline++, ~~strike~~, `code`, - or 1. and a space for a list, > and a space for a quote, ``` for a code block, [words](https://…) for a link). The field handles these keys itself, with or without the toolbar and with or without onFormat, and calls onFormat after; an app that also binds them to editorRef formats twice and the change cancels out. Tiptap's own shortcuts work too (Mod+Shift+7 and 8 for lists, Mod+Shift+B for a quote, Mod+Alt+C for a code block), without onFormat.",
        "The value is markdown both ways, losslessly for RichText's subset: one line of the field is one line of the message, an empty line the blank line between paragraphs. What markdown cannot hold is dropped, not drawn wrong: spaces at a line's ends, more than one empty line in a row, a mark that starts or ends inside a word (bo**ld**), a link around a mention. Words that would read as markup (*a* typed as words) are escaped with \\.",
        "Paste is sanitized to the field's formats: HTML keeps its bold, italic, underline, strikethrough, code, links, lists, quotes and code blocks; anything else (headings, tables, images, styles) comes in as words. A pasted address is linked; a link to anything but http, https or mailto is dropped. Files are the app's (onPaste on the root).",
        "Mentions and channels are pills: atoms that move and delete as one character, written back as @[Name](id) and #[name](id), in RichText's mention look.",
        "Not in the kit yet: the emoji panel and the # picker, ↑ to edit your last message (↑ only moves through the suggestions), a field for a link's address (onFormat(\"link\") hands it to the app), paste and drop staging, and the Aa collapse under 420px.",
      ],
      keyboard: [
        {
          keys: "Enter",
          action: "Sends (Enter-sends setting); picks the highlighted person when the @ picker is open",
        },
        {
          keys: "Shift+Enter",
          action: "New line; inside a list, the next item — an empty item leaves the list; inside a code block, a line of code",
        },
        {
          keys: "Mod+Enter",
          action: "Always sends",
        },
        {
          keys: "Mod+B / Mod+I / Mod+U",
          action: "Bold / italic / underline",
        },
        {
          keys: "Tab / Shift+Tab",
          action: "Inside a list: nests the item under the one above, or takes it out a level",
        },
        {
          keys: "Mod+Shift+X",
          action: "Strikethrough",
        },
        {
          keys: "Mod+E",
          action: "Inline code",
        },
        {
          keys: "Mod+Shift+K",
          action: "Add a link",
        },
        {
          keys: "Backspace / Mod+Z",
          action: "Right after a :code: became its emoji: puts the :code: back",
        },
        {
          keys: "Escape",
          action: "Closes a picker; while editing, cancels the edit",
        },
      ],
    },
    desktop: {
      status: "partial",
      base: "The same file as web (one component): the rich-text field grows 22–220px, then scrolls; icon Button footer; ⌘ glyphs in the hints from usePlatform().os. The EmojiPanel and MentionPicker are the app's (editorRef puts their pick in).",
      import: "import { Composer } from \"@antfabric/ui-react/chat\"",
      notes: [
        "Footer: + Attach files, Insert emoji, Mention someone, Slash command, the silent-until-needed LengthCounter, and a Send that turns into a coral circle once there is something to send.",
        "Offline: Enter is refused with \"You're offline. Your message wasn't sent. It's still here for when you're back.\" and the draft stays. The typing slot above says the app is offline for as long as it is.",
        "Drafts are the app's to keep, per conversation, so they survive quitting the app.",
        "Uploads go up on pick, not on send, so a large file never makes Enter feel broken; Send waits (\"Waiting for the upload to finish\").",
        "In the catalogue, Send clears `value` when the draft is sendable (the coral circle goes back to a faint glyph), and the thread's 'Also send to' row toggles `alsoSend`. The editing and offline lines rise in above the box.",
      ],
      keyboard: [
        {
          keys: "Enter",
          action: "Sends (or picks in an open picker)",
        },
        {
          keys: "Shift+Enter",
          action: "New line, list-aware",
        },
        {
          keys: "Mod+Enter",
          action: "Always sends",
        },
        {
          keys: "Mod+B / Mod+I / Mod+U / Mod+E",
          action: "Bold / italic / underline / code",
        },
        {
          keys: "Mod+Shift+X",
          action: "Strikethrough",
        },
        {
          keys: "Mod+Shift+K",
          action: "Add a link",
        },
        {
          keys: "Escape",
          action: "Closes a picker, then cancels an edit",
        },
      ],
    },
    mobile: {
      status: "partial",
      base: "A multiline TextInput (34–112pt, then it scrolls) in a View (radius 20) + the bar of the kit's icon Buttons at 36pt with no gaps; Uniwind classes from the same spec (and the phone's sheet, composerSheet); staged files are the kit's AttachmentCard (compact). Keyboard avoidance and haptics are the screen's.",
      import: "import { Composer } from \"@antfabric/ui-react-native/chat\"",
      notes: [
        "Keyboard-aware: the composer rides the keyboard (useKeyboardInset), sits on the home-indicator inset when it is down, and tapping the timeline dismisses the keyboard without losing the draft.",
        "Grows from one line to 112pt, then scrolls inside.",
        "Return inserts a new line; only the Send button sends. With a hardware keyboard on iPad, Enter sends and Shift+Enter is a new line, as on desktop.",
        "The bar: + opens \"Add to your message\" (Upload File, Upload Image, Take Photo); Aa swaps the bar to the formatting face (B I U S, lists, link) with a 180 ms slide; ☺ emoji; @ mention; / commands; the mic records a voice note (new — the app has no voice notes yet).",
        "Idle Send is a bare faint glyph; only a sendable draft lights the coral circle. Editing swaps it for a check labelled Save.",
        "Offline the phone refuses the send (\"You're offline, so this hasn't been sent. It's still here.\") and keeps the text; the line above the composer says AntFabric is offline, after a 5 s grace so a blip never flashes.",
        "Typing : and two characters lists the emoji the app passes (suggestions) above the bar, and the closing : of a :code: the rows know puts its emoji in (replaceShortcodes). React Native reports no IME composition and no Backspace undo for it, so a :code: that should stay text is typed with replaceShortcodes off.",
        "Rich formatting is web and desktop only: the phone keeps its plain text field, which holds the same markdown `value` as it is written (**bold**, a picked mention as @[Name](id)), and messages draw it formatted through RichText. The alternative to live marks is the Formatting button (onFormatting), where the app opens its formatting face and wraps the selection it is given in the markers itself; editorRef is web and desktop only.",
        "Not in the kit yet: the Aa formatting face, Enter-sends on an iPad hardware keyboard, and the mic's hold-to-record gesture (a tap calls onRecord; the recorder is the app's).",
      ],
      gestures: [
        {
          gesture: "Tap Send",
          action: "Sends; light haptic. Disabled (no response) when there is nothing sendable",
        },
        {
          gesture: "Press and hold the mic",
          action: "Records a voice note; slide left to cancel, release to stage it",
        },
        {
          gesture: "Swipe down on the timeline",
          action: "Dismisses the keyboard interactively",
        },
      ],
    },
  },
  a11y: {
    notes: [
      "The text box is labelled by its purpose (\"Message\", \"Thread reply\", \"Edit message\"); on the phone the placeholder is its hint, so the channel name is heard too.",
      "Send exposes its disabled state. Pressing Send or Enter while a file uploads announces \"Waiting for the upload to finish\"; the hint under the box says the same. While a staged file has failed it announces \"Remove or retry the file that couldn't upload\" (\"Remove the file that couldn't upload\" when no failed file offers Retry), and the hint says the same.",
      "The length counter is drawn, not read on every keystroke: it is announced when the draft crosses 100, 50 and 10 characters left, and when it goes over.",
      "The formatting toolbar is one group: arrow keys, Home and End move between its buttons (web and desktop).",
      "Going offline (and the channel locking) is announced when it happens, so a screen-reader user hears why the send will not go; the line itself is plain text.",
      "Read-only and archived notices replace the box entirely, so there is no field to land in that cannot be used.",
      "`disabled` disables the field and every tool. On the phone the toolbar buttons are 36pt drawn with a touch area that stops short of 44pt until icon Button grows its hit area from the drawn size.",
    ],
  },
  examples: [
    {
      name: "Empty",
      props: {},
      width: 640,
    },
    {
      name: "Typing",
      props: {
        value: "Cutting the release branch at 4. Anything still open on PLAT-2291?",
        focused: true,
      },
      width: 640,
    },
    {
      name: "Mod+Enter sends",
      props: {
        value: "Notes from today's crit:\n1. Tighten the empty states",
        sendKey: "mod-enter",
        focused: true,
      },
      platforms: ["web", "desktop"],
      width: 640,
    },
    {
      name: "Formatting as it is typed",
      description: "The draft is markdown; the field draws it formatted (bold, italic, underline, strikethrough, a link, inline code, a list, a quote and a code block), and the toolbar shows which formats are on at the caret. Every change goes back to `value` as markdown (onValueChange), the same string RichText draws in the message.",
      props: {
        value: "**Release notes** for _4.12_: ++staging++ is ~~red~~ green, see [the changelog](https://example.com/changelog).\n- Merged `fix-sync`\n- Bumped the Android SDK\n> Ship it once CI is green.\n```\npnpm release --tag 4.12\n```",
        formats: ["bold", "italic", "underline", "strikethrough", "separator", "link", "separator", "ordered-list", "bulleted-list", "quote", "separator", "code", "code-block"],
        focused: true,
      },
      platforms: ["web", "desktop"],
      width: 640,
    },
    {
      name: "Mentions as pills",
      description: "A picked person (a row whose `insert` is \"@[Aisha Bello](u-aisha) \") and a channel are pills in the field, in RichText's mention look, moved and deleted as one character and written back as @[Name](id) and #[name](id).",
      props: {
        value: "Thanks @[Aisha Bello](u-aisha), the fix is in #[platform-eng](c-platform-eng) now.",
        focused: true,
      },
      platforms: ["web", "desktop"],
      width: 640,
    },
    {
      name: "Editing a message",
      props: {
        mode: "editing",
        placeholder: "Edit message",
        value: "Staging is green again. I'll cut the release branch at 4:30 instead.",
        focused: true,
      },
      width: 640,
    },
    {
      name: "Replying in a thread",
      props: {
        mode: "thread",
        placeholder: "Reply…",
        value: "Fixed in #4127 — merging after CI.",
        alsoSendTo: "#release-train",
        alsoSend: true,
      },
      width: 420,
    },
    {
      name: "Offline",
      props: {
        mode: "offline",
        value: "Will check the Android build when I land.",
      },
      width: 640,
    },
    {
      name: "Uploading attachments",
      props: {
        value: "Recording from the design crit, and the deck.",
        attachmentsLoading: true,
        attachments: [
          {
            kind: "file",
            name: "design-crit-2026-10-29.mp4",
            fileType: "video",
            badge: "MP4",
            size: "184 MB",
            status: "uploading",
            progress: 46,
          },
          {
            kind: "file",
            name: "onboarding-v4.key",
            fileType: "deck",
            badge: "KEY",
            size: "22 MB",
            status: "ready",
          },
        ],
      },
      width: 640,
    },
    {
      name: "Mention suggestions",
      description: "Typing @ at the start of a word lists the people the app found for what follows it; the highlighted row is picked by Enter or Tab.",
      props: {
        value: "Thanks @ai",
        suggestions: [
          { key: "u-aisha", label: "Aisha Bello", detail: "Product design" },
          { key: "u-aiden", label: "Aiden Park", detail: "Platform engineering", tag: "Not in channel" },
          { key: "a-fabric", label: "Fabric", detail: "AI agent", icon: "sparkles" },
        ],
        style: { paddingTop: 156 },
      },
      width: 640,
    },
    {
      name: "Slash commands",
      description: "Typing / lists the commands, each with its arguments and what it does.",
      props: {
        value: "/re",
        suggestions: [
          { key: "remind", label: "remind", args: "[who] [what] [when]", detail: "Set a reminder" },
          { key: "rename", label: "rename", args: "[new name]", detail: "Rename this channel" },
          { key: "recap", label: "recap", detail: "Summarise what you missed", icon: "sparkles" },
        ],
        style: { paddingTop: 156 },
      },
      width: 640,
    },
    {
      name: "Mention suggestions with faces",
      description: "Rows with a person draw their face (an extra-small Avatar with presence) in place of an icon, and suggestionHeading opens the list with \"People\".",
      props: {
        value: "Thanks @ai",
        suggestionHeading: true,
        suggestions: [
          { key: "u-aisha", label: "Aisha Bello", detail: "Product design", person: { name: "Aisha Bello", identity: "ochre", presence: "active" } },
          { key: "u-aiden", label: "Aiden Park", detail: "Platform engineering", tag: "Not in channel", person: { name: "Aiden Park", identity: "green", presence: "away" } },
          { key: "a-fabric", label: "Fabric", detail: "AI agent", person: { name: "Fabric", identity: "agent", agent: true } },
        ],
        style: { paddingTop: 180 },
      },
      width: 640,
    },
    {
      name: "Mention suggestions in groups",
      description: "Rows that carry `group` are drawn in runs: consecutive rows with the same group share one heading, drawn before the first (here \"Groups\" above \"People\"), and each run is a listbox group for assistive tech. The list's own heading is not drawn then. ↑ and ↓ still move across every row, and Enter or Tab picks.",
      props: {
        value: "Thanks @",
        suggestions: [
          { key: "g-everyone", label: "everyone", detail: "Notify everyone in the channel", icon: "users", group: "Groups" },
          { key: "g-here", label: "here", detail: "Notify people who are active", icon: "users", group: "Groups" },
          { key: "g-design", label: "design-team", detail: "6 people", icon: "users", group: "Groups" },
          { key: "u-aisha", label: "Aisha Bello", detail: "Product design", person: { name: "Aisha Bello", identity: "ochre", presence: "active" }, group: "People" },
          { key: "u-aiden", label: "Aiden Park", detail: "Platform engineering", person: { name: "Aiden Park", identity: "green", presence: "away" }, group: "People" },
        ],
        style: { paddingTop: 260 },
      },
      width: 640,
    },
    {
      name: "Slash commands under a heading",
      description: "suggestionHeading opens the command list with \"Commands\"; the list's accessible name says the same, so the heading is drawn only.",
      props: {
        value: "/re",
        suggestionHeading: true,
        suggestions: [
          { key: "remind", label: "remind", args: "[who] [what] [when]", detail: "Set a reminder" },
          { key: "rename", label: "rename", args: "[new name]", detail: "Rename this channel" },
          { key: "recap", label: "recap", detail: "Summarise what you missed", icon: "sparkles" },
        ],
        style: { paddingTop: 180 },
      },
      width: 640,
    },
    {
      name: "Emoji suggestions",
      description: "Typing : and two characters lists the emoji the app found (emojiSuggestions(searchEmoji(\"smi\", EMOJI_FULL)) from @antfabric/ui-core): each row is the glyph, its name and its :shortcode:, under the \"Emoji\" heading. Picking one puts the glyph in place of :smi, with no space after it.",
      props: {
        value: "Shipped it :smi",
        suggestionHeading: true,
        suggestions: EMOJI_ROWS,
        style: { paddingTop: 220 },
      },
      width: 640,
    },
    {
      name: "Read-only channel",
      props: {
        mode: "readonly",
      },
      width: 640,
    },
    {
      name: "Archived channel",
      props: {
        mode: "archived",
      },
      width: 640,
    },
    {
      name: "Near the limit",
      props: {
        value: "Full incident timeline below (pasted from the postmortem doc)…",
        lengthHint: "1,000 left",
      },
      width: 640,
    },
    {
      name: "Over the limit",
      props: {
        value: "Full incident timeline below (pasted from the postmortem doc)…",
        lengthHint: "240 over",
        tooLong: true,
      },
      width: 640,
    },
    {
      name: "Grouped tools with the key hint in the action row",
      description: "The tools after Attach in one pill (classNames on composer-tool-group), the key hint before Send from the start (keyHint \"always\", keyHintPlacement \"actions\"), and a toolbar reordered with two of its icons swapped (formats, formatIcons).",
      props: {
        keyHint: "always",
        keyHintPlacement: "actions",
        formats: ["bold", "italic", "strikethrough", "separator", "code", "code-block", "separator", "link", "bulleted-list", "ordered-list"],
        formatIcons: { "code-block": "file-code", link: "link-2" },
        tools: [{ key: "ask-fabric", label: "Ask Fabric", icon: "sparkles" }],
        classNames: { "composer-tool-group": "rounded-action bg-muted p-0.5" },
      },
      platforms: ["web", "desktop"],
      width: 640,
    },
  ],
  matrix: [
    {
      prop: "mode",
    },
  ],
  edgeCases: [
    {
      title: "Pressing Enter while composing in an IME",
      platforms: ["web", "desktop"],
      handling: "Enter that commits a Japanese, Chinese or Korean composition (isComposing / keyCode 229) never sends. Only an Enter after composition ends does.",
    },
    {
      title: "A picker is open",
      platforms: ["web", "desktop", "mobile"],
      handling: "While the @, #, : or / picker has candidates, Enter and Tab choose the highlighted one and Escape closes it; nothing sends. On mobile the pickers are sheets above the keyboard and the bar's buttons open them directly.",
    },
    {
      title: "A : in a time, a link or an emoticon",
      platforms: ["web", "desktop", "mobile"],
      handling: "A : opens the emoji suggestions only at the start of the draft or after a space, and only once two characters follow it with no space in them: 10:30, https://x, a:b, a lone : and the emoticons :) and :D never ask the app for rows. A :code: whose closing : is typed is replaced only when the app's current rows hold that :code: (replaceShortcodes), so text with colons in it is left as typed.",
      example: {
        name: "Colons that stay text",
        props: { value: "Standup moved to 10:30, notes at https://example.com :)", suggestions: EMOJI_ROWS },
      },
    },
    {
      title: "The suggestions were closed, then asked for again",
      platforms: ["web", "desktop", "mobile"],
      handling: "Escape (Android's back on the phone) closes the list for the word being typed, and only for as long as that word is there: once no @ or / word starts at that place (it was deleted), a new trigger typed there opens the list again. The Mention and Commands buttons ask for it outright, so a press opens the list even for the word that was closed.",
    },
    {
      title: "Double press on Send",
      platforms: ["web", "desktop", "mobile"],
      handling: "The box is cleared and Send disabled in the same tick as the press, before the request; the message carries a client id so a network retry cannot post it twice.",
    },
    {
      title: "Send pressed while a file is still uploading",
      platforms: ["web", "desktop", "mobile"],
      handling: "Send stays reachable (aria-disabled on the web, not disabled), drawn quiet: a press, or Enter, sends nothing and says \"Waiting for the upload to finish\", the same words as the line under the box. Once the upload is done Send lights up.",
      example: {
        name: "Waiting for the upload",
        props: { value: "Here's the deck for Thursday", attachmentsLoading: true, attachments: [{ key: "deck", name: "q3-roadmap.key", fileType: "deck", badge: "KEY", size: "18 MB", status: "uploading", progress: 64 }] },
      },
    },
    {
      title: "Send pressed while a staged file has failed",
      platforms: ["web", "desktop", "mobile"],
      handling: "A staged attachment with status failed holds Send as an upload does, so a message never goes without a file the person staged. Send stays reachable (aria-disabled on the web, not disabled), drawn quiet: a press, or Enter, sends nothing, keeps the draft and says \"Remove or retry the file that couldn't upload\", the same words as the line under the box, or \"Remove the file that couldn't upload\" when no failed file offers Retry (no onAttachmentRetry, or every failed file is `retryable: false`). A failed file outranks one still uploading beside it: its words are the ones shown. The chip keeps its × (onAttachmentCancel); once the app takes the file out of `attachments`, or retries it until it is ready, Send lights up.",
      example: {
        name: "A staged file that failed",
        props: { value: "Here's the deck for Thursday", onAttachmentRetry: true, attachments: [{ key: "deck", name: "q3-roadmap.key", fileType: "deck", badge: "KEY", size: "18 MB", status: "failed", progress: 41 }] },
      },
    },
    {
      title: "A staged file the server refuses",
      platforms: ["web", "desktop", "mobile"],
      handling: "When trying again cannot help (a file type or size the server refuses), the app marks the attachment `retryable: false` and gives its reason in `error`. Its chip shows that reason in place of \"Didn't upload\" (clamped to two lines, the whole of it in the line's tooltip or, on the phone, its label) and draws no Retry, even with onAttachmentRetry, only its ×; Send holds and the line under the box says \"Remove the file that couldn't upload\". Another failed file that can be retried brings back \"Remove or retry the file that couldn't upload\".",
      example: {
        name: "A file that can't be retried",
        props: {
          value: "Build for the beta testers",
          onAttachmentRetry: true,
          attachments: [{ key: "apk", name: "android-release-4.12.apk", fileType: "archive", badge: "APK", size: "86 MB", status: "failed", error: "This file type can't be shared here. Send a link to it instead.", retryable: false }],
        },
      },
    },
    {
      title: "Files with no text",
      platforms: ["web", "desktop", "mobile"],
      handling: "A staged file is enough to send: with at least one attachment and nothing typed, Send lights up and Enter sends, and onSend gets \"\" so the app posts the files alone. It still waits while a file uploads or a staged file has failed, and is refused offline, disabled, streaming or too long. Editing still needs words (an emptied edit goes to onEmptySave).",
      example: {
        name: "Files ready, nothing typed",
        props: {
          attachments: [
            { key: "deck", name: "q3-roadmap.key", fileType: "deck", badge: "KEY", size: "18 MB", status: "ready" },
            { key: "notes", name: "crit-notes.pdf", fileType: "pdf", badge: "PDF", size: "240 KB", status: "ready" },
          ],
        },
      },
    },
    {
      title: "Editing with Mod+Enter to send",
      platforms: ["web", "desktop"],
      handling: "The edit banner names the key that saves: ⌘↩ (Ctrl+Enter on Windows and Linux) with sendKey mod-enter, Enter otherwise, since plain Enter is a new line there.",
      example: {
        name: "Editing, Mod+Enter",
        props: { mode: "editing", sendKey: "mod-enter", value: "Moving the release train to Thursday" },
      },
    },
    {
      title: "Offline, then back",
      platforms: ["web", "desktop", "mobile"],
      handling: "Typing is never blocked offline. Send is refused with the plain sentence and the draft stays exactly as typed; when the connection returns the notice goes and Send lights up again. Nothing is sent automatically from the composer — a message you could not see leave should not leave on its own.",
    },
    {
      title: "Edit that empties the message",
      platforms: ["web", "desktop", "mobile"],
      handling: "With `onEmptySave`, Enter or Save on an emptied edit calls it instead of onSend (never an empty edit) and leaves the box as it is: the app asks \"Delete this message?\" and, if the answer is no, the person keeps editing. Without it, the emptied edit is refused and Save is disabled. Esc (or Cancel on mobile) restores the original and leaves the draft that was in the box before editing untouched.",
    },
    {
      title: "Session expired or removed from the channel",
      platforms: ["web", "desktop", "mobile"],
      handling: "A 401 refuses the send with \"Your session expired. Sign in again.\" and keeps the draft for after sign-in. Removed from a private channel mid-draft: the box is replaced by \"You are not in this channel.\" and the draft is kept locally for a day.",
    },
    {
      title: "Microphone denied",
      platforms: ["mobile"],
      handling: "Holding the mic with permission denied shows \"AntFabric can't use the microphone. Allow it in Settings.\" with Open Settings; it never re-prompts in a loop. The mic stays visible so the reason is discoverable.",
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "The 112pt cap holds, so fewer lines show and the field scrolls inside; the bar's 36pt targets do not shrink and the formatting face scrolls horizontally rather than pushing Send off the card.",
    },
    {
      title: "Narrow pane",
      platforms: ["web", "desktop"],
      handling: "Under 420px the formatting toolbar collapses behind an Aa button (as on mobile) and the hint below is dropped; Send and the counter never move.",
      example: {
        name: "Narrow thread reply",
        props: {
          mode: "thread",
          placeholder: "Reply…",
          formatting: false,
          alsoSendTo: "#design-crit",
        },
        width: 320,
      },
    },
    {
      title: "An answer is streaming",
      platforms: ["web", "desktop", "mobile"],
      handling: "With `streaming`, Send is Stop: a circle with a square, named \"Stop generating\", enabled whatever the draft says, calling onStop. Enter sends nothing until the answer ends and `streaming` goes false; the draft can still be typed. If the Stop button had focus when it goes, focus moves to the field.",
    },
    {
      title: "A home screen's ask box",
      platforms: ["web", "desktop", "mobile"],
      handling: "size=\"hero\" draws the card corner, a taller field and more room, and `footer` holds what the product puts at the bottom of the card (its suggestion chips: nothing of the kit's). With `inline` the tools, the field and Send are one row; `max-w-none` on `className` lifts the width cap; `keyHint={false}` hides the new-line hint.",
    },
    {
      title: "Opening a picker beside its button",
      platforms: ["web", "desktop"],
      handling: "onAttach, onEmoji, onMention and onCommands are called with the button that was pressed, and onFormat with the selection ({ start, end, text }) the format acted on, so the app can anchor a Popover on it. A button that opens a picker takes focus from the field, which keeps its selection: once the pick is made the app puts it in through editorRef (insertText for an emoji, insertMarkdown(\"@[Name](id) \") for a person, setLink(href) for a link's address), which focuses the field again. The phone's pickers are sheets, so its callbacks take nothing.",
    },
    {
      title: "Words that look like markup",
      platforms: ["web", "desktop"],
      handling: "Typed in the field, *a*, [a](b) and @[a](b) stay words: the markdown escapes them (\\*a\\*), and a line that starts with - or 1. is a list only when the field made one. A mark that starts or ends inside a word (bo**ld**) cannot be written in markdown, so it is dropped when the draft is written back, and its words kept; spaces at either end of a line, and empty lines after the first, go too.",
      example: {
        name: "Escaped markers",
        props: { value: "Pass \\*args and \\*\\*kwargs through, then run 1\\. again" },
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "The box takes dir=auto from its first strong character, so an Arabic message is typed right-to-left in an English workspace; the toolbar and Send mirror with the UI direction, and the send glyph flips.",
    },
  ],
  related: ["message", "typing-indicator", "attachment-card", "emoji-picker", "mention-picker"],
  flows: [
    {
      id: "send-a-message",
      title: "Send a message",
      description: "The composer only hands the words over. The screen decides whether they can go, clears the box in the same tick, and the timeline shows the message. If the send fails, the words come back.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        {
          kind: "data",
          title: "The draft lives in the workspace store",
          detail: "chInput is the open conversation's draft, and drafts[key] keeps every other one across channel switches. Every keystroke goes through setChInput, which also re-arms your typing signal. Send is disabled only while a file uploads or the draft is too long.",
          code: "disabled={uploading || tooLong}  // uploading = (s.chUploading ?? 0) > 0",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The screen owns the send, the composer owns the text",
          detail: "ChannelComposer keeps the draft. The channel screen gives it onSend, the attachment tray (files upload on pick) and whether the phone is offline.",
          code: "const offline = useIsOffline()  ·  const send = useSendMessageMutation(channelId)",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "The route holds the draft and a send mutation",
          detail: "The draft is saved to IndexedDB per conversation. The channel route owns a TanStack Query mutation whose onMutate draws the message as sending, the way the phone does.",
          code: "const send = useMutation({ mutationFn: postMessage, onMutate: echo, onError: restoreDraft })",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "Enter, or Send, is pressed",
          detail: "Enter sends with the default setting, and Mod+Enter always does. An Enter that commits an IME composition never sends. On the phone Return is a new line and only the Send button sends.",
        },
        {
          kind: "event",
          title: "onSend(text) fires",
          detail: "The composer passes the draft as it will be stored. The phone turns #Name into a channel token first, so onSend always gets the wire text.",
          code: "onSend?.(value)",
        },
        {
          kind: "state",
          title: "The store checks the draft, then clears the box",
          detail: "The app's send handler refuses in order: offline, a /command (run instead of posted), an upload still going, too long, a suspended DM, people who aren't in the channel. It then stops your typing signal and clears the draft and its files before the request, so a second Enter has nothing to send.",
          code: "stopTypingHere(); set((s) => ({ chInput: '', drafts: { ...s.drafts, [key]: '' }, chFiles: { ...s.chFiles, [key]: [] } }))",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "The screen takes it, and the composer clears",
          detail: "onSend refuses an offline or too-long draft by answering false, and the text stays. Otherwise it answers with the send's promise: the composer clears now and puts the words back only if that promise answers false.",
          code: "settleSend(onSend(wire), () => setValue(''), () => setDraft((current) => (current === '' ? text : current)))",
          platforms: ["mobile"],
        },
        {
          kind: "effect",
          title: "The message is posted",
          detail: "The phone has already drawn the message as sending, and posts it with its local id as client_message_id.",
          code: "backend.channels.postMessage(channelId, text, mentions, files)  ·  send.mutateAsync({ text, mentions, authorId, localId: newLocalId(), attachmentIds })",
        },
        {
          kind: "motion",
          title: "Send goes quiet, and the message settles",
          detail: "With the box empty, the coral circle cross-fades back to the faint glyph. The message's dim lifts in place once the server confirms it; nothing slides (see Message).",
        },
        {
          kind: "result",
          title: "The box is ready for the next message",
          detail: "If the request fails instead, the desktop puts the words and the files back with \"Your message did not send. Try again.\", and the phone puts the draft back if the box is still empty.",
          code: "set((s) => ({ chInput: s.chInput || text, … })); showToast(plainFailure(error, 'Your message did not send. Try again.'), 'error')",
        },
      ],
      replay: [
        {
          step: 3,
          press: "Send message",
          hold: 900,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  value: "On it — running the Android smoke suite now.",
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 3,
          press: "Send message",
          hold: 900,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  value: "On it — running the Android smoke suite now.",
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1400,
          platforms: ["web"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Aisha Bello",
                      identity: "ochre",
                      time: "10:44 AM",
                      body: "On it — running the Android smoke suite now.",
                      status: "sending",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1400,
          platforms: ["desktop"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 6,
          hold: 1400,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Aisha Bello",
                      identity: "ochre",
                      time: "10:44 AM",
                      body: "On it — running the Android smoke suite now.",
                      status: "sending",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 7,
          hold: 1500,
          platforms: ["desktop"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Aisha Bello",
                      identity: "ochre",
                      time: "10:44 AM",
                      body: "On it — running the Android smoke suite now.",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 8,
          hold: 1800,
          platforms: ["web", "mobile"],
          scene: {
            el: "view",
            style: {
              width: 640,
              gap: "$space.xs",
            },
            children: [
              {
                el: "view",
                children: [
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Marcus Chen",
                      identity: "green",
                      time: "10:41 AM",
                      body: "Android 4.12.0 is green on staging. Can someone smoke-test the composer before Priya cuts the branch?",
                      reactions: [],
                    },
                  },
                  {
                    el: "component",
                    use: "message",
                    props: {
                      author: "Aisha Bello",
                      identity: "ochre",
                      time: "10:44 AM",
                      body: "On it — running the Android smoke suite now.",
                      reactions: [],
                    },
                  },
                ],
              },
              {
                el: "component",
                use: "composer",
                props: {
                  focused: true,
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: "offline-keeps-the-draft",
      title: "Offline: the send is refused and the draft stays",
      description: "Typing is never blocked. While the connection is down a send is refused with a plain sentence and the words stay exactly as typed; nothing goes out by itself when the connection returns.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        {
          kind: "trigger",
          title: "The connection drops",
          lane: "system",
          detail: "Both apps wait out a 5 s grace before calling it offline, so a blip never flashes the notice. A reply to #platform-eng is half written.",
        },
        {
          kind: "state",
          title: "The store declares the app offline",
          detail: "When the grace runs out, connectivity flips and the sticky offline toast shows once.",
          code: "declareOffline: set({ connectivity: 'offline' }); dismissOffline = showStickyToast(OFFLINE_TOAST)",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "The socket reports it, and the store decides",
          detail: "The chat socket's status is the only writer of the connectivity store, which holds the grace and the verdict. Screens read the verdict with useIsOffline.",
          code: "socket.onStatus((status, detail) => useConnectivity.getState().applyStatus(status, detail))",
          platforms: ["mobile"],
        },
        {
          kind: "state",
          title: "The composer turns offline",
          detail: "mode becomes offline: the box goes recessed, Attach and Send dim, and typing carries on. On the desktop the line above the composer that shows who is typing says AntFabric is offline instead, for as long as it is.",
          code: "{s.connectivity === 'offline' && !s.chSearchOpen ? <div role=\"status\">{OFFLINE_NOTICE}</div> : typingNote}",
        },
        {
          kind: "motion",
          title: "The offline line rises in above the box",
          detail: "A polite live region, so a screen reader hears why Send went quiet.",
          enter: "rise",
        },
        {
          kind: "trigger",
          title: "The person tries to send anyway",
          detail: "Enter on web and desktop. On the phone a tap on Send, and Enter on an iPad keyboard, get the same answer: Send dims.",
        },
        {
          kind: "state",
          title: "The send handler refuses, and says so",
          detail: "The guard runs before anything is cleared, so the box is untouched.",
          code: "if ((get().connectivity ?? 'online') === 'offline') { showToast(OFFLINE_SEND_REFUSED, 'error'); return }",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "onSend answers false, and the text stays",
          detail: "false means refused before anything went out, so the composer keeps the draft. The sentence shows in a box above the composer.",
          code: "if (offline) { setWriteError(OFFLINE_SEND_REFUSED); return false; }",
          platforms: ["mobile"],
        },
        {
          kind: "result",
          title: "Nothing is sent, and nothing is lost",
          detail: "Desktop: \"You're offline. Your message wasn't sent. It's still here for when you're back.\" Phone: \"You're offline, so this hasn't been sent. It's still here.\"",
        },
        {
          kind: "trigger",
          title: "The connection comes back",
          lane: "system",
          detail: "The offline line goes and Send lights up again. Nothing sends by itself: a message you didn't see leave shouldn't leave on its own.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 640,
              minHeight: 280,
              justify: "flex-end",
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Will check the Android build when I land.",
                },
              },
            ],
          },
        },
        {
          step: 3,
          hold: 1700,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 640,
              minHeight: 280,
              justify: "flex-end",
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  mode: "offline",
                  value: "Will check the Android build when I land.",
                },
              },
            ],
          },
        },
        {
          step: 6,
          hold: 1900,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 640,
              minHeight: 280,
              justify: "flex-end",
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  mode: "offline",
                  value: "Will check the Android build when I land.",
                },
              },
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  top: 16,
                  alignSelf: "center",
                },
                props: toastProps({
                  message: "You're offline. Your message wasn't sent. It's still here for when you're back.",
                  tone: "danger",
                  dismissible: false,
                }),
              },
            ],
          },
        },
        {
          step: 7,
          hold: 1900,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 640,
              minHeight: 280,
              justify: "flex-end",
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  mode: "offline",
                  value: "Will check the Android build when I land.",
                },
              },
              {
                el: "view",
                enter: "rise",
                style: {
                  position: "absolute",
                  top: 16,
                  left: 12,
                  right: 12,
                  paddingY: "$space.sm",
                  paddingX: "$space.md",
                  radius: 12,
                  border: "1px solid $color.border.default",
                  bg: "$color.background.recessed",
                },
                children: [
                  {
                    el: "text",
                    text: "You're offline, so this hasn't been sent. It's still here.",
                    style: {
                      fontSize: "$font.size.bodySm",
                      lineHeight: "$font.lineHeight.bodySm",
                      color: "$color.text.danger",
                    },
                  },
                ],
              },
            ],
          },
        },
        {
          step: 9,
          hold: 1700,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 640,
              minHeight: 280,
              justify: "flex-end",
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Will check the Android build when I land.",
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: "format-from-the-app",
      title: "Format from the app's own controls",
      description: "The field formats as it is typed, from its toolbar and from its own shortcuts (Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X, Mod+Shift+K). An app with its own buttons or pickers drives the same field through editorRef: each command acts on the selection and focuses the field, and the change comes back as markdown.",
      platforms: ["web", "desktop"],
      steps: [
        {
          kind: "data",
          title: "The app holds the field's commands",
          detail: "editorRef is set once the editor is made on the client (a server render has none). value stays the draft's markdown.",
          code: "const editor = useRef<ComposerEditor>(null)  ·  <Composer editorRef={editor} value={draft} onValueChange={setDraft} />",
        },
        {
          kind: "trigger",
          title: "The app's own Bold is pressed, with \"Ship it\" selected",
          detail: "Or a pick in its emoji or people picker, or a key of its own. The field already handles Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X and Mod+Shift+K and calls onFormat after, so the app binds only other keys, or skips events where event.defaultPrevented is true; binding Mod+B to toggleBold too would format twice and nothing would change.",
        },
        {
          kind: "event",
          title: "The app calls a command",
          detail: "toggleBold, toggleItalic, toggleCodeBlock, toggleQuote and the rest; setLink and unsetLink; insertText for an emoji; insertMarkdown for a mention pill.",
          code: "editor.current?.toggleBold()  ·  editor.current?.insertText(\"🎉\")  ·  editor.current?.insertMarkdown(\"@[Aisha Bello](u-aisha) \")",
        },
        {
          kind: "state",
          title: "The field formats the selection and reports the markdown",
          detail: "The app keeps the draft as before; it never wraps the selection in markers itself.",
          code: "onValueChange(\"**Ship it** after CI\")",
        },
        {
          kind: "result",
          title: "The words are bold in the field",
          detail: "isActive(\"bold\") is true for the app's own button, and the toolbar's Bold shows pressed.",
        },
      ],
      replay: [
        { step: 1, hold: 1300, props: { value: "Ship it after CI", focused: true } },
        { step: 3, hold: 1700, props: { value: "**Ship it** after CI", focused: true } },
      ],
    },
    {
      id: "typing-colon-to-insert-an-emoji",
      title: "Typing `:` to insert an emoji",
      description: "The composer holds no emoji data. It reports the word after a : and draws the rows the app answers with, from core's helpers over the full set; picking a row, or typing the closing : of a code the rows know, puts the glyph in the draft, never the :shortcode:.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        {
          kind: "data",
          title: "The app answers : from core's helpers",
          detail: "The full set is core's opt-in entry, loaded once (or the app's own set). The same callback answers @ with people and / with commands.",
          code: "onSuggestionQueryChange={(trigger, query) => setRows(trigger === ':' ? emojiSuggestions(searchEmoji(query, EMOJI_FULL)) : …)}",
        },
        {
          kind: "trigger",
          title: ":smi is typed",
          detail: "A : at the start of the draft or after a space, then two characters with no space: :) and :D stay text, and 10:30 or https://x never ask.",
        },
        {
          kind: "event",
          title: "onSuggestionQueryChange(\":\", \"smi\") fires",
          detail: "Once per change of the word at the caret, and with null and \"\" when the caret leaves it.",
          code: "onSuggestionQueryChange?.(':', 'smi')",
        },
        {
          kind: "state",
          title: "The app passes the rows",
          detail: "Each row is the glyph in the person's skin tone (emoji and insert), the emoji's name (label) and its :shortcode: (detail), best match first.",
          code: "<Composer suggestions={rows} suggestionHeading />",
        },
        {
          kind: "motion",
          title: "The list fades in above the box",
          detail: "Named \"Emoji\" (strings emojiSuggestions); the count of rows is announced. On web and desktop focus stays in the field.",
          enter: "fade",
        },
        {
          kind: "trigger",
          title: "Enter or Tab picks the highlighted row, or a tap picks one",
          detail: "↑ and ↓ move the highlight on web and desktop; Escape closes the list for that word, and Android's back does on the phone.",
        },
        {
          kind: "event",
          title: "onSuggestionSelect(item, \":\") fires",
          detail: "After the draft took the glyph, so the app can count it as recently used.",
          code: "onSuggestionSelect?.(item, ':')",
        },
        {
          kind: "result",
          title: "The glyph replaces :smi, with no space after it",
          detail: "Unlike a mention, an emoji goes in alone, and the caret sits after it.",
        },
        {
          kind: "trigger",
          title: "Or :tada: is typed to its closing :",
          detail: "With replaceShortcodes (on by default), the closing : of a code the app's current rows hold (a row whose detail is :tada:) puts the row's glyph in its place. An IME composition never does, and a code no row holds stays as typed.",
        },
        {
          kind: "result",
          title: "The emoji takes the code's place",
          detail: "One Backspace, or Mod+Z, right after puts :tada: back.",
          platforms: ["web", "desktop"],
        },
        {
          kind: "result",
          title: "The emoji takes the code's place",
          detail: "React Native reports no IME composition and no undo for it: an app whose people type such codes as text turns replaceShortcodes off.",
          platforms: ["mobile"],
        },
      ],
      replay: [
        { step: 1, hold: 1100, props: { value: "Shipped it :smi", focused: true, style: { paddingTop: 220 } } },
        { step: 3, hold: 1800, props: { value: "Shipped it :smi", focused: true, suggestionHeading: true, suggestions: EMOJI_ROWS, style: { paddingTop: 220 } } },
        { step: 7, hold: 1400, props: { value: `Shipped it ${EMOJI_ROWS[0]!.insert}`, focused: true, style: { paddingTop: 220 } } },
        { step: 8, hold: 1500, props: { value: `Shipped it ${EMOJI_ROWS[0]!.insert} :tada`, focused: true, suggestionHeading: true, suggestions: TADA_ROWS, style: { paddingTop: 220 } } },
        { step: 9, hold: 1800, platforms: ["web", "desktop"], props: { value: `Shipped it ${EMOJI_ROWS[0]!.insert} ${TADA_ROWS[0]!.insert}`, focused: true, style: { paddingTop: 220 } } },
        { step: 10, hold: 1800, platforms: ["mobile"], props: { value: `Shipped it ${EMOJI_ROWS[0]!.insert} ${TADA_ROWS[0]!.insert}`, focused: true, style: { paddingTop: 220 } } },
      ],
    },
  ],
};

export default docs;
