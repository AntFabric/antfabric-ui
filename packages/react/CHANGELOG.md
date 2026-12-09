# @antfabric/ui-react

## 2.12.0

No change to the web and desktop kit: released with the phone kit's 2.12.0 (a menu button in `MobileHeader` and a `Sheet` from the left or the right on the phone).

## 2.11.0

A minor release: the Composer's field is a rich-text editor on web and desktop (formatting shows as it is typed, mentions are pills, and an editor handle gives the app every format as a command), suggestion lists in groups with a heading each, a workspace's own emoji as pictures in the EmojiPicker, reaction pills and RichText, FileViewer plays video and zooms images, a file's own picture on AttachmentCard, skin tones chosen on the emoji itself in the EmojiPicker, and a row header for Table. A staged file that failed to upload now holds Send. The value is still the same Markdown string, so nothing an app stores changes. A few Composer changes may need a line in an app (below).

### Changed (types and meaning)

- **`Composer` `fieldRef` is now `Ref<HTMLElement>`**, the editable element, not `Ref<HTMLTextAreaElement>`. Code that read `selectionStart` or called `setSelectionRange` on it moves to the new `editorRef` (`getSelection`, `setSelection`, `insertText`).
- **`ComposerSelection`** keeps its shape, but `start` and `end` are the editor's positions, not offsets into `value`: don't slice `value` with them.
- **`onFormat`** is now an event fired after the field applies the format. An app that wrapped the selection in Markdown itself on `onFormat` must stop, or the words are formatted twice. For `link`, the field unlinks a link the caret is in and links selected words that are an address; otherwise it applies nothing, and the app asks for the address and calls `editorRef.setLink(href)`.
- **The formatting shortcuts always act**: Mod+B, Mod+I, Mod+U, Mod+E (code), Mod+Shift+X (strikethrough) and Mod+Shift+K (link) format in the field whether or not the toolbar is shown, then call `onFormat`; in 2.10 they acted only when `onFormat` was passed. An app that binds the same keys to `editorRef` must skip events where `event.defaultPrevented` is true, or the format is applied twice and nothing changes.
- **The field is no longer a `<textarea>`**: styles or tests that select the textarea or read its value move to the `composer-editable` part, or to `value` and `onValueChange`. `fieldRef` and `editorRef` are set once the field has mounted in the browser. A change that would pass `maxLength`, a paste included, is refused whole instead of being cut to fit.

### Added

- **The Composer's rich-text field** (web and desktop, on Tiptap behind `primitives/`): bold, italic, underline, strikethrough, inline code, code blocks, bulleted and numbered lists, quotes and links show as they are typed, and the Markdown shortcuts (`**`, `_`, `++`, `~~`, backticks, `- `, `1. `, `> `, three backticks, `[words](url)`) turn into their format. Mentions (`@[Name](id)`) and channel references (`#[name](id)`) are pills. `value`, `onValueChange` and `onSend` keep the Markdown RichText reads; the round trip is checked by `pnpm check rich-text`. `maxLength` counts that Markdown. New parts: `composer-editable`, `composer-placeholder`, `composer-paragraph`, and one per mark or block (`composer-strong` … `composer-channel`).
- **`Composer` `editorRef`** (`ComposerEditor`): `focus`, `toggle(format)` and one command per format (`toggleBold`, `toggleItalic`, `toggleUnderline`, `toggleStrikethrough`, `toggleCode`, `toggleCodeBlock`, `toggleBulletedList`, `toggleOrderedList`, `toggleQuote`), `setLink`, `unsetLink`, `isActive`, `insertText`, `insertMarkdown`, `getSelection`, `setSelection`. **`ComposerFormat`** gains `quote` (not in the default toolbar); toolbar buttons carry `aria-pressed`.
- **`ComposerSuggestion.group`**: consecutive rows with the same `group` share one heading (the `composer-suggestions-heading` part), each run a labelled group; with any `group`, the single `suggestionHeading` heading is not drawn. Without it, lists draw as before.
- **Custom emoji pictures**: `EmojiItem.image` draws in the EmojiPicker's grid and preview (`emoji-picker-emoji-image`); a reaction's `image` in `ReactionPill` and its who-reacted card (`reaction-pill-image`, `reaction-pill-card-image`), passed through by `Message`; `RichText` `emoji` (a name → picture map) draws a known `:name:` as its picture (`rich-text-emoji`), never in code. A picture that fails to load falls back to its `:name:`.
- **`FileViewer` plays video**: a `video/*` file draws a `<video>` with the browser's own controls in the stage (`file-viewer-video`), fitted as an image is, with `FileViewerFile.poster` as its still. Its URL goes through `fileUrlFor(url, "media")`, so only a relative, `http`, `https`, `blob` or `data:video/…` URL plays. A video that will not load (or that the browser cannot decode) turns to the no-preview state; stepping to another file, or closing, stops it; while focus is in its controls, ← and → are the video's. Before, a video showed the no-preview state with Download.
- **`FileViewer` `zoomable`** (default `false`, which draws exactly what it drew): an image zooms from 25% to 400% of its fitted size. The header gains, before Download, Zoom out, the level and Zoom in, then Fit (`file-viewer-zoom`, `file-viewer-zoom-level`, and the ghost icon Buttons' `classNames` keys `file-viewer-zoom-out`, `-zoom-in` and `-fit`); a button at its limit is `aria-disabled`, Fit is `aria-pressed` while the image is fitted, and the level is announced once it rests. `+` / `=`, `-` and `0` zoom and fit; ⌘ or Ctrl with the wheel, a trackpad pinch (Safari's gesture events too) and a two-finger pinch on a touch screen zoom about the pointer; zoomed, a drag (the grab hand), the wheel or the arrow keys pan, and ← → step between files only while the image is fitted. Another file, or closing, starts at fit. A PDF or a video shows no zoom controls. **`FileViewerSlot`** gains the three button keys.
- **`AttachmentCard` `thumbnail`** (default `""`, which draws exactly what it drew): a ready file's own picture, such as a PDF's first page, drawn in the image card's frame (its `attachment-card-image-card`, `attachment-card-image-open` and `attachment-card-image` parts, so the classes that size an image card size it too), with the file's badge on the picture's top corner (`attachment-card-thumbnail-badge`) and the name, type and size under it (`attachment-card-thumbnail-caption`). The whole card is one press that calls `onOpen`, named with the existing `preview` string. With `fileType="video"` the picture is a poster: a round play disc on a scrim in the middle (`attachment-card-poster-scrim`, `attachment-card-poster-play`, `attachment-card-poster-play-icon`) and `duration` on its bottom corner (`attachment-card-poster-duration`), and the press is named with the new `playName` string, `duration` added as a detail: "Play design-crit-recording.mp4, 12:40". `downloadable` lays the image card's Download on the picture's corner. A file still uploading, paused or failed, a picture that will not load, and the staged chip (`compact`) draw as before. **`Message`** forwards `Attachment.thumbnail`.
- **Skin tones on the emoji, as phone keyboards do them** (`EmojiPicker`): an emoji that comes in tones carries a small corner mark (`emoji-picker-tone-mark`, hidden from screen readers) and is named for it (the `hasSkinTones` string, "thumbs up, has skin tones"). A long press (a finger, or the mouse held down: letting go over a tone picks it), a right-click, or Shift+F10 or the context-menu key on the focused emoji opens its tones: a bare `Popover` above the emoji (below it where the panel has no room) holding a menu of six radio items, the emoji in each tone, the current one checked (`emoji-picker-tones`, `emoji-picker-tones-option`, named by `skinTonesFor` and the tone names). Focus moves to the current tone; the arrows move, Enter, Space or a click picks, Escape, Tab, a press outside or a scroll of the list closes it, focus back on the emoji. A pick calls `onSkinToneChange` with the tone, then `onEmojiSelect` with the emoji in it, and the whole grid redraws in that tone. A plain click or Enter still picks the emoji in the current tone; `EmojiPickerSkinTone` is unchanged, now the optional way.
- **`EmojiPicker` `classNames`** (with the type **`EmojiPickerSlot`**): classes for the parts the picker draws inside its parts (`emoji-picker-group`, `-heading`, `-grid`, `-emoji`, `-emoji-image`, `-tone-mark`, `-tones`, `-tones-option`).
- **`TableHead` `scope`** (`"col" | "row" | "colgroup" | "rowgroup"`, default `"col"`, the type **`TableHeadScope`**): `scope="row"` is a row header, the label that starts a row of a comparison or spec table: a `<th scope="row">` drawn as a body cell (not sticky, no fill, the body's type, the row's hover and selected fills, `dense` as a cell), never sortable (`sort` is ignored). The other values draw the column header as before, with their `scope` on the `<th>`.
- **`Attachment.error` and `Attachment.retryable`**: the Composer and `Message` pass a file's own reason to its card (the staged chip shows it in place of "Didn't upload"), and offer Retry only when the app retries and the file is not `retryable: false`.

### Changed (look)

- **`EmojiPicker`**: each emoji that comes in skin tones now draws its corner mark, so a picker listing hands draws differently; every emoji cell is `position: relative` with no text selection. Nothing else moves.

### Deprecated

- **`t.<key>`** for each theme key nothing reads since 2.0 (core's 2.11.0 notes) is `@deprecated`, naming what replaces it.

### Fixed

- **`FileViewer`**: its Buttons now centre on the cross axis. The labelled Download in the `detailed` header sat at the top of the row (and the icon Download, Close, stepper and zoom buttons took the same fault), and the no-preview Download sat at the start instead of under the centred words.
- **`NotificationItem`**: Clear is drawn in the row's actions only when `onClear` is passed (it was always drawn, and did nothing without a handler), and the actions bar is drawn only when it holds an action, so a read row with no `onClear` draws none. Mark as read is unchanged.
- **`Composer`**: a staged file with `status: "failed"` holds Send, as an upload does: Send stays pressable but quiet (`aria-disabled`), a press or Enter sends nothing, keeps the draft and says why, and the line under the box reads "Remove or retry the file that couldn't upload" ("Remove the file that couldn't upload" when none can be retried). Before, the message went without the file.
- **`AttachmentCard`**: Retry is drawn only with a handler (`onRetry` or `onStatusChange`), on the file card, the failed image and the staged chip; it was drawn on every failed card and did nothing without one.

## 2.10.0

A minor release: the full emoji set in the EmojiPicker and the Composer's `:` suggestions, named spacing classes and gaps, and options on FileViewer, AttachmentCard and Avatar, and overlays that keep the kit's look when they portal out of the root. One type change may need a line in an app: `ComposerTrigger` gains `":"` (below).

### Changed (types)

- **`ComposerTrigger` is now `"@" | "/" | ":"`**, so `onSuggestionQueryChange` and `onSuggestionSelect` can be called with `":"`. A handler typed for the old union no longer type-checks: `(trigger: "@" | "/" | null, query: string) => …` and `(item, trigger: "@" | "/") => …` are TypeScript errors against the new props. Type the parameter as `ComposerTrigger` (exported from this package) and handle or ignore `":"`. At run time `onSuggestionQueryChange` is now also called with `":"` while someone types a word such as `:smi`, so a handler that treats every trigger other than `"@"` as `"/"` should check for `":"`; an app that passes no rows for it opens no list, and `replaceShortcodes` replaces nothing without rows. This is the only change in 2.10.0 an app may have to make.

### Added

- **`FileViewer` `detailed`** (default `false`, which draws exactly what it drew): an icon tile before the file's name (`file-viewer-icon`, holding the family's icon in `file-viewer-icon-glyph`), Download as a labelled secondary Button (still the `file-viewer-download` key) followed by a divider (`file-viewer-divider`) before Close, and a hint (`file-viewer-empty-hint`, the `noPreviewHint` string) under the no-preview text when a Download is drawn. **`FileViewerFile.fileType`** names the family; left out, it is read from `type`.
- **`Avatar`**: the presence dot (`avatar-presence`) carries `data-presence`, its state by name (`active`, `away`, `dnd` or `offline`), so a product can style one state apart from the others, for example `[&_[data-presence=away]]:bg-background`. Nothing the kit draws changes, and no name is added.
- **`AttachmentCard` `downloadable`** (default `false`): a ready image card draws a Download button (`secondary`, `icon-sm`) on its top corner. On a mouse it fades in when the card is hovered or the button has focus; on a touch screen it is always shown. Pressing it calls `onDownload` and does not open the picture. The button keeps its own `data-slot="button"` and takes the new `classNames` key `attachment-card-image-download`. Its name is the existing `download` string. **`Message`** forwards `Attachment.downloadable`, so `onAttachmentDownload` fires for images too. The staged chip never draws it. Every card without it draws as before.
- **Named spacing classes** (`gap-sm`, `px-md`, `p-2xs`), from core's `theme.css`. The kit merges them with its own classes, so a product's `className="px-md"` on a part replaces the part's own padding instead of sitting beside it.
- **`Stack`, `Row` and `Grid` take named gaps**: `gap="sm"` (any step `"3xs"` … `"5xl"`, with `"sm-md"`, `"md-lg"` and `"lg-xl"`, from `space.*`, so a theme moves it), beside the 4px steps `"0"` … `"8"`. `StackGap` widens; every gap an app passes today draws as before.
- **`EmojiPicker` `emojis` takes a loader**: `emojis={() => import("@antfabric/ui-core/emoji-data").then((m) => m.EMOJI_FULL)}` with `categories={EMOJI_GROUPS}` lists the full set (about 1,900 emoji in nine groups), called once after the first render. **`EmojiPickerLoading`** (new part, `emoji-picker-loading`) says "Loading emoji…" until it settles, and the panel is `aria-busy`.
- **`EmojiPickerSkinTone`** (new part): a radio group of six tones, one tab stop with the arrow keys. `skinTone` is now controllable: left out, the picker keeps the person's choice; with **`onSkinToneChange`** the app can hold it.
- **`EmojiPickerPreview`** (new part): a footer naming the emoji under the pointer (else the grid's tab stop): its glyph, name and first `:shortcode:`. Hidden from screen readers.
- **`emojiVersion`**: emoji newer than this Unicode version are left out. Not given, nothing is.
- **Search** matches shortcodes and ignores a leading or trailing `:` (`:+1`, `:tada:`).
- **`Composer` takes `:` as a suggestion trigger** (`ComposerTrigger` is `"@" | "/" | ":"`): `:` at the start of the draft or after a space, then two characters with no space, reports `onSuggestionQueryChange(":", query)`; `10:30`, `https://x`, `:)` and `:D` never do. The Composer holds no emoji data: answer with `emojiSuggestions(searchEmoji(query, EMOJI_FULL))` from core. A row with `emoji` draws its glyph (new part `composer-suggestion-emoji`, decorative) and its `:shortcode:` as the detail; picking it puts the glyph in with no space after it. The list is named "Emoji" (string `emojiSuggestions`).
- **`Composer` `replaceShortcodes`** (default `true`): the closing `:` of a `:code:` the current `:` rows hold (a row whose `detail` is that `:code:`) puts the row's glyph in its place and calls `onSuggestionSelect`; never mid-IME composition. One Backspace or Mod+Z right after puts the `:code:` back. Every default draws as before.
- The list draws its first twelve rows at once; a section past them keeps its height and draws its emoji when the list scrolls near it, a category jumps to it or the arrow keys reach it, so the full set does not mount 1,900 buttons. Home, End and Ctrl+Home / Ctrl+End still reach every emoji.

### Fixed

- **Overlays keep the kit's look when they portal out of the root.** Since 2.0 a menu, dialog, popover, tooltip, select, hover card, context menu, menubar, sheet, drawer or command palette portalled to `<body>`, outside `AntFabricRoot`'s element, where the token variables are not set: it drew with square corners, no shadow, the browser's text size and font, and no layer (`z-index: auto`), so a sticky table header could draw over an open dialog. Each `AntFabricRoot` now keeps a host element at the end of `<body>` carrying its attributes (`data-af-platform`, the scheme, the OS, the theme id) and its font, and overlays portal into it. Nothing to change in an app; a `container` passed to a `*Portal` part still wins, and `portal={false}` still draws overlays in place. Apps using `rootAttrs` without a root should put the attributes on `<html>`, not an inner container.

## 2.9.0

### Added

- **`ScrollArea` `scrollbar="native"`** (default `"drawn"`, the kit's bars as before): draws the same `scroll-area` and `scroll-area-viewport` parts as plain elements that scroll along `axis`, with no Radix bars or thumb and nothing hiding the platform's own scrollbars. `viewportRef`, `onScroll` (on the viewport), the focusable region and its `aria-label`, `className` and `classNames` work as before. **`PaneBody`** takes and forwards it. Not applicable on the phone, whose ScrollView draws the system's bars.

### Fixed

- **`NavRail`** no longer logs React's controlled / uncontrolled warning when the rail expands or collapses: the collapsed-only tooltip is controlled throughout. Nothing a user sees changes.

## 2.8.0

A minor release: options for the Message's add-reaction pill, the AttachmentCard's badge and the Composer's suggestions, and a fix to closing the suggestions. Nothing an app wrote stops working; every default draws as before.

### Added

- **`Message` `addReaction="always"`** (the type is `MessageAddReaction`: `boolean | "always"`): the add pill follows the reactions whenever the message has reactions and is sent, without hover. `true` still draws it only while the row is hot; the actions bar's add-reaction button is unchanged.
- **`Composer` suggestion faces**: a row of `suggestions` with `person` draws that person's face (an extra-small decorative `Avatar`, with their presence) in a new `composer-suggestion-avatar` part, in place of `icon`.
- **`Composer` `suggestionHeading`**: the suggestions list opens with a heading, "People" or "Commands" (the list's accessible name, drawn only), in a new `composer-suggestions-heading` part. Both new parts take `classNames`.
- **`AttachmentCard` `badgeIcon`**: the badge draws the file family's icon (`attachmentGlyph` from core) in the `attachment-card-badge-icon` part instead of the letters, in the same family colours, on the file card and the staged chip. `Attachment.badgeIcon` passes it through wherever `Message` and `Composer` draw attachments from data. The letters stay the default.
- **`Composer` `onAttach(anchor)`**: called with the Attach button, as `onEmoji`, `onMention` and `onCommands` are, so the app can open a menu beside it. A handler that takes no argument keeps working.

### Fixed

- **`Composer` suggestions after Escape**: Escape closed the list for the word at that place for good, so the Mention and Commands buttons could not open it again, and a new `@` or `/` typed at the same place later never opened it. The buttons now open it again, and the dismissal ends once the closed word is gone.

## 2.7.0

A minor release: options for products to lay out the Composer, and two colour roles a theme can set. Nothing an app wrote stops working; every default draws as before.

### Added

- **`Composer` tool group**: the inline tools after Attach (emoji, mention, commands and a product's `tools`) are wrapped in a `composer-tool-group` part, so a product can style them as one group through `classNames`. The wrapper draws nothing of its own (measured: no button moves).
- **`Composer` `keyHint="always"` and `keyHintPlacement`** (`"below"`, the default, or `"actions"`): the hint can show before anything is typed, and in the action row before Send, in its full form ("Enter to send · Shift + Enter for a new line", or the Mod+Enter wording with `sendKey="mod-enter"`).
- **`Composer` `formats`** (`(ComposerFormat | "separator")[]`: which formatting buttons show, in what order, with separators) and **`formatIcons`** (an icon per format). The default is the previous set and order.
- **Formatting shortcuts**: Mod+B, Mod+I, Mod+U, Mod+E, Mod+Shift+X and Mod+Shift+K call `onFormat`, whatever the toolbar shows; with no `onFormat` they are left to the browser. The docs listed the first three before; they now work.
- **Find and avatar colours** follow the new core roles (see `@antfabric/ui-core` 2.7.0).

## 2.6.0

A minor release: one component added and two fixes, nothing an app wrote stops working.

### Added

- **`FileTrigger`**: wraps a pressable (a `Button`, through Slot) and the kit's own hidden file input, so an app opens the system file picker without writing an input. `accept`, `multiple`, `directory`, `disabled`, `onSelect(files)`. The input is hidden from assistive technology and the tab order and is emptied after each choice, so the same file can be picked again.

### Fixed

- **`Composer` sends staged files with no text**: outside editing, Send and Enter are available when there is text or at least one staged attachment (still not while uploading, offline, disabled, streaming or over the limit); `onSend` receives `""` when only files are staged.
- **Lists inside a dialog draw above it**: a Popover (so Combobox and DatePicker), DropdownMenu, ContextMenu, Menubar, HoverCard or Select opened inside a Dialog, AlertDialog or Sheet takes the modal's layer and draws above it, instead of under its scrim. On the page they keep the popover layer; toasts and tooltips stay on top. `Select` now has a layer on the page too.

### Changed

- The 2.5.0 notes and the accepted snapshot reasons no longer name the app that reported the gaps.

## 2.5.0

Components a chat app found missing and 2.4.0 did not already add, built generically. A minor release: everything is added, nothing an app wrote stops working.

### Added

- **`FindBar`** (web and desktop): find in a conversation or a document. The kit's SearchField, "3 of 12" (or "No results"), previous, next and close. `value` / `onValueChange`, `total`, `current` / `onCurrentChange` (wraps round), `expanded` / `onExpandedChange`, `placeholder`, `loading`. Enter and Shift+Enter step through the matches; Escape closes it and gives focus back to what opened it.
- **`InlineEdit`** (web, desktop and phone): words that become a field when pressed. `value` / `onValueChange` (on save, trimmed), `editing` / `onEditingChange`, `placeholder`, `label`, `maxLength`, `multiline`, `disabled`. Enter or leaving the field saves, Escape puts the words back.
- **`Composer` suggestions**: typing `@` or `/` at the start of a word opens a list above the box. New props `suggestions` (`ComposerSuggestion { key, label, detail, args, tag, icon, insert }`), `onSuggestionQueryChange(trigger, query)` and `onSuggestionSelect(item, trigger)`. ↑ and ↓ move (focus stays in the field), Enter or Tab picks, Escape closes it for that word. Nothing changes for a Composer given no suggestions.
- **`RichText` `highlight` and `highlightCurrent`**: the matches of a find, marked on the warning's pale wash, the current one stronger and `aria-current`.
- **`Badge variant="danger"`**: the status red, for red unread counts (`SidebarMenuBadge` passes it through).
- **`SidebarMenuItem framed`**: a card round a row and its nested rows (the project that holds the open conversation).

### Changed

- **`Sidebar` trees draw the open row's branch darker**: the elbow of every row that holds the open one (`aria-current`) takes the selected edge, and once the page is up the guide line is darker from its top down to that elbow.
- **`Button`**'s icon sizes take their font size from `text-size-inherit` instead of an arbitrary `[font-size:inherit]`, so a product's `text-*` class on an icon Button wins; nothing it draws moves.

## 2.4.0

A minor release: two components and one Composer event added, nothing an app wrote stops working.

### Added

- **`SidePanel`** (`./shell`): a panel beside the content that docks when there is room and overlays (as the kit's `Sheet`, with scrim and focus trap) when there is not. `mode` `"auto"` (default), `"docked"` or `"overlay"`; `dockAt` sets the width at which `auto` docks (960 by default, measured with a ResizeObserver). `title`, `description`, `onBack` (a ‹ step back), `footer` (pinned under the scrolling body, for a reply box or actions), `open` / `onOpenChange`. Docked it is a labelled `complementary` region (Esc closes, focus returns); overlaid it is a dialog. Switching between the two while open remounts the body.
- **`FileViewer`** (`./chat`): previews an image or a PDF in a dialog, with Download and Close, and a "No preview for this file" state for other types or a failed load. `items` with `index` / `onIndexChange` steps between files (← →, buttons, "{n} of {m}"). Without `onDownload`, Download is a plain link download.
- **`Composer` `onEmptySave()`**: in `mode="editing"`, submitting an emptied draft calls it instead of being refused, so an app can offer to delete the message. Without it, behaviour is unchanged.

### Changed

- **Message's docs** no longer say its reactions, Forward and ⋯ have no events: `onReact`, `onAddReaction`, `onForward`, `onAction`, `onMenuSelect` and `onMenuOpenChange` are wired.

## 2.3.1

### Fixed

- **`Dialog`, `AlertDialog` and `CommandDialog`**: a portalled scrim now covers the whole window. Browsers apply `align-self` to a fixed box, and the spec's `self-start` (which places the picture drawn in place) stayed beside `fixed inset-0`, so the scrim shrank to the panel's height and the panel sat at the top of the window. The portalled scrim adds `self-stretch`. The catalogue's in-place pictures are unchanged.

## 2.3.0

A minor release: three props added and one fix, nothing an app wrote stops working.

### Added

- **`Composer` `fieldRef`**: a ref to the text field, merged with the Composer's own, so an app can read or restore the selection (after a format button, say).
- **`Composer` `onCommands(anchor)`**: the slash-command button now passes itself, as `onMention` does, so a command list can be anchored to it. Callers that ignore the argument are unaffected.
- **`ScrollArea` `viewportRef`**: a ref to the element that scrolls, for scrolling to the end or to an item from code. `ref` stays on the root.
- **`MessageDivider` jump from a day divider**: a date divider given `onJump` draws its day as the jump pill (the sticky pill's look, chevron and `aria-expanded` from `expanded`), so any day can open the jump-to-day menu. Without `onJump` it draws as before.

### Fixed

- **`Calendar`** keeps its natural width inside a popover or any container that sizes to its content.

## 2.2.0

A minor release: one component added and one fix, nothing an app wrote stops working.

### Added

- **`RichText`** (`./chat`): renders a message's or a comment's text from a markdown string. Bold, italic, `++underline++`, strike, inline code, links (written or bare), mentions `@[Name](id)` and channel references `#[name](id)`; paragraphs, line breaks, nested lists, fenced code blocks and quotes. Props `children`, `currentUserId` (that person's mentions are emphasised), `onLinkPress`, `onMentionPress`, `onChannelPress`, `className` and `classNames`. Raw HTML is never rendered. Message's docs show it as a message body.

### Fixed

- **`ScrollArea`**: vertical scrolling (`axis="y"`, the default) no longer lets its content grow to the widest row, so truncating rows keep their trailing parts in view.

## 2.1.0

The app-shell design, built from the kit's own parts. A minor release: everything is added, nothing an app wrote stops working.

### Added

- **`AppShell`, `AppShellInset`, `AppShellTrigger` and `useAppShell()`** (`./shell`, web and desktop): the app's frame. The navigation sits on the canvas and the module in an inset panel; the shell owns whether the navigation is expanded (`navExpanded`, `defaultNavExpanded`, `onNavExpandedChange`) and never touches storage.
- **`@antfabric/ui-react/templates`**, with **`WorkspaceShell`**: AppShell, NavRail, an inset panel whose header holds the trigger, the page's name and its buttons, the module's sidebar and its body, in one import.
- **`NavRail`**: a destination may carry `href` (a real link; with `onActiveChange` a plain click is the app's to route) and `group` (labelled groups, a short line while collapsed), typed `NavRailItem`. New props `userDetail`, `profileMenu` and `onProfileMenuSelect` (the rail opens the profile's DropdownMenu itself). Inside an AppShell it draws the shell's width.
- **`SidebarHeader` and `SidebarFooter`**, and **`SidebarMenu tree`**: rows that hang off a guide line with a rounded elbow into each, as a `SidebarMenuSub`'s now do.

### Changed

- **`NavRail` looks like the app-shell design**: 68px collapsed and 260px open, 36px rows whose icon keeps one x, the current row a white card with a primary bar at its start (it holds 3:1 on the chrome), a bordered search field and a profile card. Its rows nest `SidebarMenuButton`, collapsed names are `Tooltip`s, and ↑ and ↓ move between rows.
- **`Sidebar` on web and desktop**: the group heading is a small muted label with its chevron at the end; rows rest in the subtle ink with a muted wash on hover; nested rows are as tall as top-level ones. The phone is unchanged.

## 2.0.0

**A major release: one break, made once.** Every component is rebuilt on standard parts with the standard names: Radix on the web and the desktop, vendored rn-primitives on the phone, styled by one spec of Tailwind v4 classes per component (Uniwind 1.14 on the phone) over the same tokens, so AntFabric's look and `neutral` draw what 1.2 drew. There is no compatibility layer: **[`MIGRATION-2.0.md`](../../MIGRATION-2.0.md) lists every break and what to write instead**, with a checklist.

In this package: compound parts (`Dialog`, `DialogContent`…) that take `className` and their element's own props; patterns take `classNames` by `data-slot` in place of `styles`; a press on the web and the desktop is `onClick(event)`; `IconButton`, `InlineBanner`, `ProgressBar`, `EmptyState`, `TextField`, `Menu`, `Divider` and the rest become `Button size="icon"`, `Alert`, `Progress`, `Empty`, `Input`, `DropdownMenu`, `Separator`; `useRecipe`, `PartStyles` and the old token keys on `t` are removed. The app's Tailwind v4 build compiles the kit's classes (`@import "@antfabric/ui-core/theme.css"` and `@source` the packages).

The sections below are the record of each change, in the order it landed.

- `Button` and `AlertDialogAction` `variant="danger"` is `"destructive"`; `Chip` takes `onClick(event)` where it took `onPress()`.

### Changed (web events)

- **A web press is a DOM event.** `SidebarItem` `onPress()` is `onClick(event)`, `DataTable` `onRowPress(key, row)` is `onRowClick(key, row, event)` and `Message` `onAuthorPress(anchor)` is `onAuthorClick(event)` (`event.currentTarget` is the anchor). `SidebarSection` rows take `onClick` where they were `Omit`ted `onPress`. The phone keeps `onPress()`.
- The shell's internal `MenuButton` takes `onClick(event)`. `SidebarSection`'s `footer.onPress` is unchanged (the item shape is shared with the phone).

### Added

- **`Text` takes `caps`**: capitals with the caps role's letter spacing (`uppercase tracking-caps`), for a section label. The words stay as written, so a screen reader reads them as words.
- **`Input` takes `size="md"`**: the 34px field (`h-control-md`) of Button md and Select md, with Select's padding, radius and type. `lg` stays the default.

### Changed (vocabulary renames)

- **`ApprovalItem` `deciding` is `loading`.**
- **`QuestionPanel` `sending` is `loading`.**
- **`Composer` `uploading` is `attachmentsLoading`.**
- **`ProgressRing`, `Sparkline` and `SparkBars` `tone="negative"` is `"danger"`.** (`Toast`'s `variant` is already `"danger"`, no `"error"`.)
- **`TrayMenu` `tone` is `status`** (idle, live, paused, busy; the per-row `tone: "danger"` stays).
### Removed (the 1.1 and 1.2 token names)
- **`t` has no renamed token names any more** (`t.fg.muted` is `t.color.text.muted`, and the rest of `@antfabric/ui-core/renames.json`). Run `npx af-tokens-codemod <dir>` to rewrite an app.
### Removed (the 1.2 recipe engine)
- **`useRecipe`, `PartStyles` and `partStyle` are gone**, with `lib/recipe.ts`, the `RecipeId` type and the `styles` prop they served (and core's `defineTheme({ recipes })`, `ThemeRecipes`, `recipes` and `defineRecipe`). A theme restyles through its semantic roles and tokens, a product per part through `className` / `classNames`. `TEMPLATE.tsx` (a 1.2 recipe component) is removed: start from Button and `AUTHORING.md`.

### Changed (wave 3: Fab, AvatarStack, NavRail, ThinkingIndicator, AgentSteps)

- **Fab's event is `onClick(event)`** on the web and desktop (1.2: `onPress()`), as every web press is; the phone's stays `onPress()`.
- **AvatarStack takes `onClick(event)`** (the phone: `onPress()`): the stack becomes one button named by the count. Left out, it is a plain group.
- **NavRail takes `onExpandedChange(expanded)`** (the rail draws its own chevron while it is passed) and **`bareLogo`** (the mark without its brand tile).
- **ThinkingIndicator takes `state="done"` and `elapsed`**: a finished turn rests the lattice, says "Used N tools", holds the time it took and starts folded. **AgentSteps takes `summary`**: the list folds behind "Used N tools" (`expanded` / `onExpandedChange`).
- The `web:` variant is removed (nothing read it). Utility renames, all hash-neutral, are in core's CHANGELOG. `reports/2.0/p4-wave3-api.md` is the ledger for MIGRATION-2.0.

### Changed (P4 notifications: OsNotification)

- **OsNotification** (from `./shell`) is a pattern drawn from its spec through `data-slot` (`os-notification-*`): `styles` is `classNames` (by slot), `className` is the root. Its look is unchanged.
- **OsNotification takes `os`** (`"mac" | "windows" | "linux" | "browser"`; left out, the platform's own; an iOS or Android platform draws the browser's): the OS's banner is a variant of the spec, so a product's `className` for a part wins over the OS's values.

### Changed (P4 KPI composites)

- **KpiCard, StatTile, GaugeChart, GoalRings, MetricTabs and PeriodCompare** are 2.0 patterns on specs (`variants/data`): `styles` is `classNames` (by slot, e.g. `kpi-card-trend`, `gauge-chart-ring`), `className` and native props are on the root, which is the Card (KpiCard and StatTile are the labelled group; a passed `id` and `aria-label` name it). The four charts are `ChartChrome` compositions (`bare`, `error`, `headingLevel`); MetricTabs' tabs are Radix Tabs.
- **Sizes are steps of the scale**: GaugeChart `size` ("70" is 280), GoalRings `size` (new, "47" is 188), PeriodCompare and MetricTabs `height` ("50" is 200, "55" is 220). Sparkline and SparkBars take `width="full"` (the box they sit in, measured) and the steps 6.5, 8.5, 9.5, 21 and 23.
- **`SparklineAt` and `SparkBarsAt` are gone**: KpiCard and StatTile draw their trends with the leaves, and DataTable's trend cell is a `Sparkline` (`width="21" height="6.5"`).

### Changed (P4 notifications: AppBadge, PermissionPrompt, NotificationSchedule)

- **AppBadge** (from `./shell`), **PermissionPrompt** and **NotificationSchedule** are patterns drawn from specs through `data-slot` (`app-badge-*`, `permission-prompt-*`, `notification-schedule-*`): `styles` is `classNames` (by slot), `className` is the root. Their look is unchanged.
- **AppBadge takes `os`** (`"mac" | "windows" | "linux" | "browser"`; left out, the platform's own): the OS's picture is a variant of the spec, so a product's `className` for a part wins over the OS's values.
- **Notifications (review)**: AppBadge, InAppBanner, NotificationItem, NotificationSchedule, OsNotification, PermissionPrompt and TrayMenu take the root element's native props (`...rest` on the root; `RootProps` is gone) and draw every box as a slot `classNames` reaches (the wrappers that were inline layout: `in-app-banner-content`, `-head`, `-actions`, `-reply`; `notification-item-face`, `-approval`; `os-notification-header`, `-face`, `-content`, `-reply`, `-status`, `-stack`; `tray-menu-group`, `-glyph-box`, `-item-label`; and so on). AppBadge's vector mark takes its colour from the part (`fill="currentColor"`, `text-primary` on `app-badge-mark`), so a product's colour on that slot recolours it. TrayMenu and OsNotification apply Liquid Glass to a Mac picture only (an `os="windows"` picture on a glass Mac stays flat). PermissionPrompt keeps reading the browser chrome's `--af-os-browser-*` for the blocked-tab picture only (three slots, named in the checks), not as a shell picture as a whole. The classes `ps-avatar-text-*`, `backdrop-blur-step-*` and `font-heavy` are new structural utilities (core).

### Changed (P4 notifications: InAppBanner, NotificationItem, TrayMenu)

- **InAppBanner**, **NotificationItem** and **TrayMenu** (from `./shell`) are patterns drawn from specs through `data-slot` (`in-app-banner-*`, `notification-item-*`, `tray-menu-*`): `styles` is `classNames` (by slot), `className` is the root. Their look is unchanged.
- **TrayMenu takes `os`** (`"mac" | "windows" | "linux"`; left out, the platform's own, the web's Windows): the OS's menu is a variant of the spec, so a product's `className` for a part wins over the OS's values.
- **NotificationSchedule `onPause(key, custom?)`**: the Custom picker's Pause passes `{ date, time }`, what its two fields held, so the app need not track them through `onCustomDateChange` and `onCustomTimeChange`. The other choices call it with the key alone, as before.

### Changed (P4 ComboChart, RadarChart, Breakdown, Pagination)

- **ComboChart, RadarChart and Breakdown** are Card compositions on the chart vocabulary (`ChartChrome` around a `Chart`), as BarChart and LineChart are: `styles` is `classNames` (by slot, e.g. `combo-chart-plot`), `className` is the Card; `height` is a step of the 4px scale (`"65"`, not `260`; a new `"75"` step), and `bare`, `error` and `config` (not Breakdown) are new. Breakdown's list is a key like DonutChart's (`breakdown-part`, `-swatch`, `-label`, `-value`, `-share`).
- **Pagination** is a pattern: `styles` is `classNames` (`pagination-summary`, `-pages`, `-gap`, `-item`, `-choice`), `className` is the root.

### Changed (P4 Composer)

- **Composer `onAttachmentDownload` is removed** (it never fired: a staged file has no download; deprecated in 1.x, gone at 2.0).
- **Composer** is a pattern drawn from the 2.0 parts through `data-slot`: `styles` is `classNames` (by slot, e.g. `composer-toolbar`), `className` is the root and `max-w-none` lifts the width cap; native props spread onto the root. New: `streaming` and `onStop` (Send becomes Stop), `size="hero"` with a `footer`, `inline` (one row), `keyHint` (hide the new-line hint). `onEmoji` and `onMention` are called with the pressed button, and `onFormat` with `{ start, end, text }` of the draft. Same look as 1.2.

### Added (P4 data: the chart vocabulary)

- **Chart** (new, from `./data`), after shadcn's chart API: `Chart` (also `ChartContainer`; `config`, `height` a step of the 4px scale, `label`, `loading`, `empty`, `error`, `emptyTitle`, `emptyLine`, `errorLine`, children as a function of the measured size), `ChartTooltip` (recharts' Tooltip with the kit's glide, crosshair and card), `ChartTooltipContent` (`tip`, or recharts' `payload` through the config), `ChartLegend` and `ChartLegendContent` (the series toggles, from `series` or the config), and `useChart()`. The config's colours are `--color-<key>` on the figure.

### Changed (P4 KPI figures)

- **MetricValue, Delta, Sparkline, SparkBars, Meter and ProgressRing** are drawn from specs (`metric-value`, `metric-value-unit`, `delta`, `-icon`, `-value`, `sparkline`, `spark-bars`, `meter`, `-head`, `-label`, `-value`, `-track`, `-fill`, `-icon`, `progress-ring`, `-center` slots) with the same look and the same markup, names and spoken text. `styles` is `classNames` (by slot); `className` is the root. Sizes are steps of the 4px scale, not px: Sparkline and SparkBars `width` and `height` (`"30"` is 120, `"8"` is 32; SparkBars `"24"` and `"9"`), ProgressRing `size` (`"14"` is 56; left out it is the kit's 56, or 48 on the phone). A card or tile that measures a trend itself (KpiCard, StatTile, DataTable) draws it in pixels through `SparklineAt` and `SparkBarsAt`, which stay internal until those components are converted.

### Changed (P4 data)

- **BarChart, LineChart, DonutChart** are drawn from the vocabulary and a Card composition, from specs (`bar-chart-*`, `line-chart-*`, `donut-chart-*` slots). DonutChart's `size` is a step of the 4px scale (`"50"` is 200), not px. `height` is a step of the 4px scale (`"60"` is 240), not px. New: `bare` (no Card frame, a smaller title: a chart in a message), `error` (the error state in place of the plot), `classNames` and `className`. `styles` is gone.
- **Removed from `./data`:** `ChartFrame`, `Legend` and the card `ChartTooltip` (now `ChartContainer`, `ChartLegendContent` and `ChartTooltipContent`; `ChartTooltip` is the recharts Tooltip).
### Changed (P4 IconButton and SearchField)
- **`IconButton` is removed: it is `Button` with `size="icon"`** (`icon`: 32px on the web, 28 on the desktop; `icon-sm`: 24; `icon-lg`, new: the large button's height as a square). 1.2's `md` is `icon` and its `sm` is `icon-sm`, the same boxes. `<IconButton icon="x" label="Close" onPress={…} />` is `<Button size="icon" variant="ghost" aria-label="Close" onClick={…}><Icon name="x" /></Button>`; `aria-label` is also the tooltip. `solid` is `variant="primary"`, `outline` is `secondary`, `soft` is `ghost` with `className="bg-muted text-foreground"`, `shape="square"` is `className="rounded-control"`, `active` / `toggle` is `aria-pressed` (the coral wash; `aria-expanded` lights it too), `badge` / `dot` is a `<Badge>` child and `avatar` is an `<Avatar decorative className="size-full">` child. The coarse-pointer box is `pointer-coarse:` in the spec, so nothing calls `matchMedia`. Token `iconButton.badgeOffsetY` and `iconButton.badgeOffsetX`, the `icon-button` strings and the `useCoarsePointer` hook are gone. An icon size does not set `align-self: flex-start` (1.2's IconButton never did); a words size still does. Composer, MessageActions, TitleBar and WebTopBar name an action with a count "{label}, {count} unread" (`labelWithUnread`).
- **SearchField is a pattern drawn from the 2.0 parts** (Icon, Spinner, Button, Kbd) in a box of its own, with the same look. `busy` is `loading`, the launcher's `onPress` is `onClick`, and `styles` is `classNames` by `data-slot` (`className` is the box).

### Added (P3 layout and display)

- **Resizable** (new, web and desktop): `ResizablePanelGroup` (`direction`, `onLayout`, `autoSaveId`; also exported as `Resizable`), `ResizablePanel` (`defaultSize`, `minSize`, `maxSize`, `collapsible`) and `ResizableHandle` (`withHandle`, `disabled`), on `react-resizable-panels` 3.0.6 (a dependency, behind `primitives/resizable`). The handle is a focusable separator moved by the arrow keys, Home and End, with the kit's focus ring.
- **Carousel** (new): `Carousel` (`orientation`, `opts`, `onSlideChange`), `CarouselContent`, `CarouselItem`, `CarouselPrevious` and `CarouselNext`, on `embla-carousel-react` 8.6.0 (a dependency, behind `primitives/carousel`). Arrow keys move the slide while focus is inside, each change is said through `announce()` ("Slide 2 of 4"), and reduced motion jumps instead of gliding.
### Added (EmojiPicker)
- **EmojiPicker** (new, web and desktop; owner decision, 27 November 2026): `EmojiPicker` (`onEmojiSelect(emoji)`, `recent`, `skinTone`, `searchable`, `emojis`, `categories`), `EmojiPickerSearch`, `EmojiPickerCategories`, `EmojiPickerList` (the grid: one tab stop, arrow keys, Home and End, Ctrl for the grid's ends; each emoji is a button named by its name) and `EmojiPickerEmpty`. It is the panel an app puts in a `Popover` (`bare`); the kit holds no recents and never closes itself. It replaces the emoji panel 1.2's phone ContextMenu drew and 2.0's dropped; `ContextMenuReactionMore` is where an app opens it.
### Changed (P4 shell: Sidebar parts)
- **Sidebar parts** (`@antfabric/ui-react/shell`), replacing 1.2's SidebarItem and SidebarSection internals: `Sidebar`, `SidebarGroup` (`label`, `divided`, `expanded` / `onExpandedChange`), `SidebarGroupHeader`, `SidebarGroupLabel` (`icon`, `unread`; ← and → fold it, the chevron turns), `SidebarGroupAction` (`showOnHover`), `SidebarGroupContent` (`peek`), `SidebarGroupEmpty`, `SidebarMenu` (↑ ↓ Home End move between the buttons), `SidebarMenuItem` (`onMenu`: right click, Shift+F10), `SidebarMenuButton` (`glyph`, `icon`, `isActive`, `unread`, `muted`, `hasAction`, `asChild`), `SidebarMenuLabel`, `SidebarMenuTyping`, `SidebarMenuAction` (`showOnHover`), `SidebarMenuBadge`, `SidebarMenuSub`, `SidebarMenuSubItem` and `SidebarMenuSubButton` (a project's nested channels under a connector line). One spec, `sidebarSpec`, for both kits.
- **`SidebarItem` and `SidebarSection` stay as patterns** built from the parts, with every 1.2 prop and behaviour. They lose `styles` for `classNames`. New: a section's `footer` row ("Add channels"), nested `items` under a row, a row's own `onMenu` and `actionsVisible` inside a section, and a row's `mark` and `children`.
### Changed (P3 data: Table)
- **Table is the standard parts, and 1.2's data-driven Table is `DataTable`** (both from `@antfabric/ui-react/data`). `Table` (a scroll region and the `<table>` in it: `label`, `dense`, `maxHeight`, `className`, `containerClassName`), `TableHeader`, `TableBody`, `TableFooter`, `TableCaption`, `TableRow` (`selected`, `last`), `TableHead` (`align`, `check`, and a `sort` / `onSortChange` / `firstDirection` that make it a sort button with `aria-sort`) and `TableCell` (`align`, `check`, `wrap`) are drawn from one spec (`tableSpec`). `DataTable` takes what `Table` took (`columns`, `rows`, `sort`, `selectable`, `pageSize`, `total`, `renderCell`, `renderActions`, `onRowPress`, `narrow`, `dense`, `maxHeight`, `loading`, `empty`, …) and draws it from the parts, with `classNames` (by slot) in place of `styles`; it also exports `DataTableContent`. The strings key `table` is `data-table`. The grid, the cards, the sort bar, the memoised rows, the announcements and every string are kept. `TableNarrow` is `DataTableNarrow`.
- **DataTable groups its rows** (`groupBy`, `renderGroup`; Core adds `groupRows` and the string `groupCount`.
- **A row press ignores clicks inside any control**: `[role=button]`, `[role=switch]` and `[role=combobox]` join the buttons, links, inputs, labels, selects and checkboxes `onRowPress` already skipped.
- In neutral, a table's row rule is `border-border` (`#e4e4e7` light, `#27272a` dark), where neutral's own `table.dividerColor` was `#e7e7e7` / `#2c2c2f`. AntFabric's look is unchanged.

### Changed (P3 overlays 3)

- **ContextMenu is parts, on Radix ContextMenu**: `ContextMenu`, `ContextMenuTrigger`, `ContextMenuPortal`, `ContextMenuContent`, `ContextMenuGroup`, `ContextMenuLabel`, `ContextMenuItem`, `ContextMenuItemDescription`, `ContextMenuShortcut`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuSeparator`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent` (DropdownMenu's rows), and the quick reactions: `ContextMenuReactions`, `ContextMenuReaction` (`emoji`, `picked`, `onSelect`) and `ContextMenuReactionMore` (a real `onSelect`). `open` / `defaultOpen` hang the menu from its trigger instead of the pointer. The `items`, `quickReactions`, `picked`, `showTarget`, `author`, `time`, `body`, `onReact`, `onMoreReactions` and `onClose` props, the `ContextMenuItem` type and `MenuRows` are gone. A disabled row is now skipped by the arrow keys (Radix).
- **CommandPalette is `Command`, on cmdk** (behind `primitives/command`; `cmdk` 1.1.1 is a dependency): `Command`, `CommandDialog` (backdrop press closes, `modal`, `overlayClassName` for the top offset, Esc clears the field first), `CommandInput` (the ESC key cap reads ESC on every platform), `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandItemStatus`, `CommandShortcut`, `CommandSeparator`, `CommandLoading`, `CommandFooter`. The first result is highlighted. `CommandPalette`, `CommandPaletteItem` and `CommandPaletteGroup` are gone.
- **Menubar** (new, web and desktop): `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarPortal`, `MenubarContent` and DropdownMenu's row parts, on Radix Menubar.

### Added (P1)

- `clsx` 2.1.1 and `tailwind-merge` 3.7.0 as dependencies, for `cn()` in `src/lib/utils.ts` (tailwind-merge extended with core's `twMergeConfig`). Internal for now: no component uses it and it is not exported.

### Changed (P3 display 3b: Toast and Toaster)

- **Toast is parts, built in-house on `announce()`** (Radix's Toast draws a live region of its own, which the live-region rule forbids): `Toast` (`variant`: `success | danger | info`, where 1.2's `tone` was `success | error | info`; `dismissed`, `dismissible`, `duration`, `onDismiss`, `onPauseChange`), `ToastTitle` (1.2's `message`), `ToastDescription` (new), `ToastAction` (`onClick`; 1.2's `actionLabel` and `onAction`), `ToastClose`. The stack, the clock that stops on hover and focus, the focus hand-off and the announcement are kept. The pill is 12px for 13px and capped at 520px by a class (`max-w-none` lifts it).
- **`ToastRegion` is `Toaster`** (`side`, `align`, `max`); its landmark name is the `toaster` string.
### Added (P3 forms 3b: Calendar and DatePicker)
- **Calendar** (new): `mode` (`single` | `range`), `selected` / `onSelectedChange` (ISO date strings, or `{ from, to }`), `month` / `onMonthChange`, `min`, `max`, `disabled` (a list of days or a function), `weekStartsOn` (from the locale by default), `modifiers` (`marked` draws a dot; any other name adds `modifiersClassNames[name]`). `react-day-picker` 9.14.0 behind `src/primitives/calendar.ts`: its grid, roving focus and keys (arrows, Home and End, Page Up and Page Down); the month, weekday names and day labels come from `Intl` in the tree's locale, so no locale data is bundled; the month buttons and chevrons mirror in right-to-left.
- **DatePicker** (new, parts): `DatePicker` (`value` / `onValueChange` as an ISO date, `open` / `onOpenChange`, `min`, `max`, `clearable`, `name`, `disabled`), `DatePickerTrigger`, `DatePickerContent` and `DatePickerPresets` (`{ key, label, value }`). A Popover around a Calendar; focus opens on the picked day and returns to the trigger. `mode="datetime"` is not part of this version.

### Added (P3 forms 3a: Combobox and InputOTP)

- **Combobox** (new, parts): `Combobox` (`value` / `onValueChange`, `open` / `onOpenChange`, `inputValue` / `onInputValueChange`, `multiple`, `shouldFilter`, `name`, `disabled`), `ComboboxTrigger`, `ComboboxValue`, `ComboboxContent`, `ComboboxInput`, `ComboboxList`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxSeparator`, `ComboboxItem`, `ComboboxItemDescription`. A Popover around `cmdk`'s command list (`cmdk` 1.1.1, behind `src/primitives/command.ts`): the search box keeps focus while the arrow keys move the highlight. `multiple` takes `value: string[]`, toggles rows and stays open; chips in the field with free-typed tokens are not part of this version. Brings back the search the 2.0 Select lost.
- **InputOTP** (new, parts): `InputOTP` (`maxLength`, `value` / `onValueChange`, `onComplete`, `pattern`, `inputMode`, `invalid`), `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`, on the `input-otp` library (1.4.2, behind `src/primitives/input-otp.ts`): one real input holds the code.
- **Pagination**: a `jump` past twelve pages is a Combobox, so a page number can be typed.

### Changed (pilot: Dialog and AlertDialog, web and desktop)

- **Dialog is parts, on Radix Dialog**: `Dialog` (`open` / `defaultOpen` / `onOpenChange`, `modal`), `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent` (`size: "sm" | "md"` on the semantic dialog widths, `showCloseButton`, `dismissible`), `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogError`, `DialogFooter`, `DialogClose`. Every part draws `data-slot` and takes `className`; the root's `id` and `aria-*` name the panel.
- **`kind="confirm"` is `AlertDialog`**: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent` (`dismissible`), `AlertDialogHeader`, `AlertDialogMedia` (the glyph tile), `AlertDialogTitle`, `AlertDialogBody`, `AlertDialogDescription`, `AlertDialogError`, `AlertDialogFooter`, `AlertDialogCancel`, `AlertDialogAction`.
- **The app confirms first, without the latch**: `AlertDialogAction`'s `onClick` may return a promise (it spins, `aria-busy`, announced, until it settles; then the dialog closes unless it resolved to `false`) or `false` (stays open). A refused promise returns it to idle. Cancel stays live.
- **Esc and the scrim only close** (`onOpenChange(false)`); Cancel is its own button. `dismissible={false}` on the content turns both off.
- Removed: `kind`, `title`, `subtitle`, `body`, `icon`, `tone`, `confirmLabel`, `cancelLabel`, `loading`, `error`, `onConfirm`, `onCancel`, `stacked`, `behindTitle` (compose the parts; two modal dialogs stack on their own), and the `DialogKind` / `DialogTone` types. The phone's `Dialog` keeps the 1.2 props until its parts land.

### Changed (overlays: Popover, Tooltip, HoverCard)

- **Popover is parts, on Radix Popover**: `Popover` (`open` / `defaultOpen` / `onOpenChange`, `modal`), `PopoverTrigger`, `PopoverAnchor`, `PopoverPortal`, `PopoverContent` (`side`, `align`, `sideOffset`, `bare`), `PopoverClose`. **`PopoverAnchor` anchors the popover to an element the caller does not render**: wrap an element the popover does not draw (a message's actions bar), or pass `virtualRef` (anything with `getBoundingClientRect()`), and open the panel with `open`. Removed: `content` (the `PopoverContent`'s children), `label` (`aria-label` on the content), `width` (`className="w-72"`), `matchTrigger` (`className="w-(--radix-popover-trigger-width)"`), `showTrigger`, `triggerLabel` (your own `PopoverTrigger` and Button).
- **Tooltip is parts, on Radix Tooltip**, and now a behaviour: it opens on hover (after 320 ms) and keyboard focus, closes on Esc, blur and a press, and the bubble is hoverable. `TooltipProvider` (optional group delay), `Tooltip` (`shortcut`, `delayDuration`), `TooltipTrigger`, `TooltipPortal`, `TooltipContent` (`side`, `sideOffset`), `TooltipShortcut`. Removed: `label` (the content's words), `showTrigger`, `triggerIcon`, `side` on the root.
- **HoverCard is parts, on Radix HoverCard**: `HoverCard` (`openDelay`, `closeDelay`), `HoverCardTrigger`, `HoverCardPortal`, `HoverCardContent` (`side`, `align`, `sideOffset`). The person card is a composition in the content (the catalogue shows it), as a channel's or a group's would be: removed `name`, `src`, `identity`, `title`, `presence`, `localTime`, `statusEmoji`, `statusText`, `statusUntil`, `agent`, `guest`, `self`, `deleted`, `placement` (`side="top"`), `showTrigger`, `onMessage`, `onViewProfile`, `onClose`, the `HoverCardPresence` and `HoverCardPlacement` types and the `hover-card` strings.

### Changed (overlays: DropdownMenu)

- **Menu is `DropdownMenu`, parts on Radix DropdownMenu**: `DropdownMenu` (`open` / `defaultOpen` / `onOpenChange`, `modal`), `DropdownMenuTrigger` (`asChild` on an IconButton or a Button: the menu button), `DropdownMenuPortal`, `DropdownMenuContent` (`side`, `align`, `sideOffset`, `onOpenAutoFocus`: `preventDefault()` leaves focus where it was), `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem` (`variant="destructive"`, `inset`, `disabled`, `onSelect`), `DropdownMenuItemDescription`, `DropdownMenuShortcut`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem` (a trailing check, filled while on), `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`. Avatar rows are an item's children; submenus, a trailing check and a menu-button composition are new. Rows keep 1.2's 32px height.
- **The panel is placed by Radix**: it flips where there is no room, scrolls inside the room measured, grows its pop from the trigger's side, and gives focus back to the trigger. Opened from a pointer, focus is on the panel; from the keyboard, on the first row. A disabled row is skipped by the arrows (Radix's choice): say why in its description.
- Removed: `Menu`, `MenuProps`, `MenuPlacement`, `MenuRowItem`, and the `items`, `label`, `width`, `showTrigger`, `triggerIcon`, `triggerLabel`, `placement`, `bare`, `toggled`, `onClose` and `autoFocus` props (the rows are parts, `label` is `aria-label`, `width` is `className="w-48"`, `placement` is `side="top"`, `onClose` is `onOpenChange(false)`, `autoFocus={false}` is `onOpenAutoFocus`). The `menu` strings (the ⋮'s name) are the app's own trigger's.
- `ContextMenu` keeps its own rows (no longer through `Menu`) until it converts; its recipe holds their parts (`rows`, `row`, `rowDanger`, …).

## 1.2.0

### Changed

- **`t` uses the category-first token names**: `t.color.text.muted`, `t.size.control.md`, `t.font.size.body` (see `@antfabric/ui-core`'s changelog and `MIGRATION.md`, "1.1 → 1.2"). The old keys (`t.fg.muted`) are still there, marked `@deprecated`, until 2.0; `npx af-tokens-codemod <dir>` rewrites them. Nothing a component draws changed.

## 1.1.0

1.1.0 fixes the 1.0 component review (`reports/audit/2026-11-23-component-review.md`). It removes nothing, but several components change behaviour (see "Changed" below, and MIGRATION.md, "1.0 → 1.1"). Token changes (`fg.onBrand`, chart colours, `os.onFill`) are in `@antfabric/ui-core`'s changelog.

### Changed (behaviour)

**Controlled state**

- **A control given only its change handler keeps its own state:** `<Switch onCheckedChange={save} />` turns on, `<TextField onValueChange={save} />` keeps what is typed, `<Select onOpenChange={log} />` opens, `<Tabs onValueChange={log} />` moves. Before, the prop's default held it there forever. Fixed in every component with a changeable prop (Switch, Checkbox, RadioGroup, Select, TextField, SearchField, Chip, SegmentedControl, IconButton, Tabs, Breadcrumbs, ListItem, Popover, Sheet, Tooltip, HoverCard, CommandPalette, Composer, Message, MessageActions, AttachmentCard, ReactionPill, ThreadSummary, ApprovalItem, QuestionPanel, ThinkingIndicator, UpdateBanner, NotificationSchedule, TrayMenu, Pagination's `pageSize`, TitleBar, WebTopBar, AppMenuBar, NavRail, SidebarSection, WorkspaceSwitcher). Passing the value with its handler is controlled, as before.
- An array or plain-object value passed without its handler (ContextMenu `picked`, Table `sort` or `selected`) is compared by its items, so re-rendering the parent with an equal inline value no longer undoes the person's change.

**The app drives the state** (S2, owner decision). A component never shows the result of a request before the app confirms it. A press shows a pending state on the pressed control (a spinner, `aria-busy`, no second press) and reports the request through its event; the outcome comes only from the props the app passes. Pending ends when the app passes a new value of the props named below, or when the promise the handler returns settles, so a request that fails and leaves the props as they were comes back on its own. Every such event may now return `void | Promise<unknown>`. MIGRATION.md, "1.0 → 1.1: the app drives the state".

- **Dialog:** the CTA spins until the app answers with a new `error` or `loading`, or by closing, or until `onConfirm`'s promise settles; a failure with the same `error` text as before needs the promise. Cancel, Close, Esc and the scrim stay live while it spins, and under `loading` (they were dead, and stayed dead forever when the error text did not change).
- **SessionState:** Sign in spins until the app passes `state` (waiting), `error` or `offline`, or `onSignIn`'s promise settles. The card no longer turns to waiting by itself: pass `state="waiting"` when the platform layer says so.
- **UpdateBanner:** Install and Retry spin on the card (or the collapsed rail icon) until the app passes the next `stage`, `error` or `progress`, or `onApply`'s promise settles. The banner no longer moves `stage` itself, so a check or retry that fails the same way again comes back. `onStageChange` keeps its name and still reports the stage asked for, but `stage` is no longer declared as changed by the banner (`changes: "stage"` is gone from the docs): pass the updater's `stage`.
- **PermissionPrompt:** Turn on spins until the app passes the OS's answer as `permission`, or `onAllow`'s promise settles; the on state, and its announcement, come only from `permission`. A dismissed OS prompt returns to asking.
- **NotificationItem:** Approve or Decline spins on the pressed button, and the other locks, until the app passes `approval` (approving, approved, declined, expired) or the handler's promise settles. The outcome line and its announcement come only from `approval`. `read` and `revealed` are still the row's own.
- **Message and AttachmentCard:** Retry goes busy until the app passes the new `status` (and for an attachment `error` or `progress`), or `onRetry`'s promise settles; a retry that fails again keeps Retry and Delete. Neither moves `status` itself any more, so `onStatusChange` reports the request and `changes: "status"` is gone from both docs: pass the server's `status`.
- **ReactionPill:** given `mine` and `onMineChange`, a press reports the request and the pill is busy (`aria-busy`), still showing the app's `mine` and `count`, until the app passes new ones or the promise settles; a rejected reaction stays as it was. Message's pills are passed this way (they report through `onReact`). Given only the handler, the pill still flips itself.
- **InAppBanner:** a dismissal puts that notification away, not the banner: a new `title`, `context`, `body` or `time` shows again, back at the `dismissed` the app passes.
- **SidebarItem and SidebarSection:** a row never makes itself current. A lone SidebarItem draws `active` as the app passes it; in a section, `selected` decides, and when it returns to `""` the items' own `active` decide again (before, every row pressed kept itself current, so several were current at once).
- **QuestionPanel:** Submit reads Sending… until the app passes `sending` or `offline`, or `onSubmit`'s promise settles, so a failed send comes back to Submit with the answer still chosen (before, it stayed Sending… unless the app pulsed `sending`).
- **ListItem:** only a selection row (role `option` or `checkbox`) toggles `selected` on a press. A link, button or menu row never marks itself current (`aria-current="page"`); pass `selected` (H7).
- **ThreadSummary:** opening a thread no longer flips Following; `following` is always the app's. `onFollowingChange` is deprecated and never called (its `changes` declaration is gone); it stays accepted through 1.x (M24).
- **Toast:** pressing the action now fires `onDismiss` after `onAction`, so an app that unmounts on `onDismiss` frees the slot (M27).

**Other components that behave differently**

- **Chip** (L3, L4): only a `filter` chip toggles `selected`; a `suggestion` or `object` chip no longer latches into its selected look after one press. The ✕ and Backspace / Delete only report `onRemove`: the chip stays until your app drops it from its list (or sets `removed`), and then focus goes to the next chip, else the previous one, else the row. A held key reports once, so it no longer removes a run of chips. If you relied on the chip hiding itself, drop it from your list in `onRemove`.
- **ProgressBar** (L32): `value` left out is indeterminate, as a NaN was; it no longer draws and announces 40% for an upload with no value yet. The docs default (40) is now only the catalogue's sample.
- **Tabs** (M23, owner decision): a `value` no tab has (or none) chooses no tab and draws no bar, as the docs said; the kit selected the first tab, even a disabled one. The first enabled tab is then the strip's tab stop. Pass the key of the tab you want chosen.
- **Composer** (M26): `onAttachmentDownload` can never fire (a staged file has no download): it is documented and marked deprecated, kept for 1.x. A ready staged chip's thumbnail or badge and name are one button that calls `onOpen`, so Composer's `onAttachmentOpen` fires.
- **ToastRegion** (H6): each toast is held by its own React `key`, not its place. Give each Toast a `key` (the notification's id).
- **SidebarSection** (L37): + is drawn only with `onAdd` and ⋯ only with `onMenu`. Pass them to keep the buttons.
- **ContextMenu** (M14): the + of the quick reactions calls the new event `onMoreReactions`, where the app opens its own emoji picker; it did nothing before.
- **LineChart** (M46): `marks` left out is on for two or more series and off for one (was off), so series are told apart by dash and marker as well as hue. Pass `marks={false}` for plain lines.
- **Meter** (M45): `showState` defaults to `true` (was `false`): the caution and critical states draw their icon. Pass `showState={false}` for the old look.
- **GaugeChart:** with the default `percent` format, the value, the target, the two ends, the summary and "View as table" print as a share of `max`, as Meter does: `value={58} max={100}` is 58%, not 5,800%. A gauge with `max` 1 (the docs' examples) draws as before.
- **Charts, Table and KPIs:** the core format fixes (`@antfabric/ui-core`) reach every value they print: a chart whose `x` is an ISO date string no longer crashes, a `date` cell holding `"2026-03-01"` shows Mar 1 in every zone, `{ type: "currency", digits: 2 }` prints cents, and a cell whose text is not a number shows the dash instead of `NaN`. A Table row without its `rowKey` field is named by its index in `rows`.
- **BottomSheet** (M20, H17): fills what it is given: the 375px frame and the room above the panel were the catalogue's demo stage, and now are the catalogue's. A tall sheet reaches the top of its box. A press on the scrim above the panel closes it, and the new `dismissible` (default `true`) turns off the ×, the handle, the scrim and Esc together.
- **Nested roots** (M4): a nested `AntFabricProvider` (the way to scope `strings`) or `AntFabricRoot` keeps the parent's `platform`, `os`, `osVersion` and `scheme` when it is not given them. Before, it reset them to web, browser and light, so a chart under it drew light on a dark page. A root nested in another root also writes the parent's `data-af-theme` and `data-af-os`.
- **Theme stylesheets** (M55, L70): a theme's stylesheet leaves `<head>` when the last root drawing that theme unmounts (before, every distinct theme stayed for the life of the page). Once mounted, the root holds the sheet itself (`<style data-href="antfabric-ui-<id>" data-af-held>`), counted by theme id; the server render is unchanged. The kit's own sheet is named with the package version (`<style href="antfabric-ui@1.1.0">`), so a host and a plugin on two versions each keep their own.
- **Message actions** (M25, L31): MessageActions' ⋯ is a menu button (`aria-haspopup="menu"`, `aria-expanded`) instead of a toggle (`aria-pressed`); it still draws pressed while the menu is open. Message keeps its actions bar mounted while its ⋯ menu is open, and keeps `menuOpen` itself when the app passes only `onMenuOpenChange`.
- **Fields draw no inline `outline: none`** (H15): TextField, TextArea, SearchField, Composer, CommandPalette and the others built on the `input` style; `kitCss` takes the outline off instead, so in Windows High Contrast a focused field shows the forced-colours outline, not only its caret.
- **24px targets** (M10, M50, L53): a label-less Checkbox is 24 × 24 (was 15 × 23), a Chip's ✕ 24 (was 20), IconButton `sm` 24 on the desktop (was 20), NotificationItem's row actions at least 24 tall, and DonutChart's swatch toggle 24 × 24 centred on the swatch (was 14 × 16).
- **AntFabric's primary buttons now draw dark ink on coral** (`fg.onBrand` by contrast, see core; H14). Brand fills under a dark tenant brand stay white. The macOS menu highlight, the Windows close button, the tray menu's hovered row and the app badge's OS fills read the new `os.onFill` and stay white.

**Pass-through props** (M5, M19, M37). MIGRATION.md, "1.0 → 1.1: pass-through props".

- **A field's `id`, `aria-*` and `ref` now reach the control, not its wrapper.** `className`, `data-*` and `style` stay on the root wrapper. A `<label htmlFor>` of your own, a form's jump to its first invalid field (`ref.current.focus()`) and your `aria-label` now name the control. `ref` gives:
  - TextField: the `<input>` (`HTMLInputElement`; was the wrapper `<div>`).
  - TextArea: the `<textarea>` (`HTMLTextAreaElement`).
  - SearchField: the `<input>`, or the launcher `<button>` with `launcher` (`HTMLInputElement | HTMLButtonElement`).
  - Select: the trigger `<button role="combobox">`, or the native `<select>` in a phone browser (`HTMLButtonElement | HTMLSelectElement`).
  - Chip: the chip's `<button>` (`HTMLButtonElement`; the ✕ is a button of its own).
  - SegmentedControl: the `<div role="tablist">`.
  - Checkbox, Switch and RadioGroup: unchanged, their root is already the control.
- A passed `id` on TextField, TextArea and Select replaces the one the kit generates, so the kit's own `<label for>`, `aria-describedby` and the Select's listbox ids follow it. Inside a FormField the FormField's id still wins, since its label points at it. Your `aria-describedby` is read after the kit's helper, error and counter, not instead of them.
- **Dialog, Sheet, BottomSheet and CommandPalette give `id`, `aria-*` and `ref` to the element with `role="dialog"`**, not the backdrop. A sheet with no title is named by your `aria-label`. `ref` is the panel (it was the scrim). Dialog joins your `aria-describedby` after its body.
- **Your `aria-label` wins over the kit's:** ListItem, MessageDivider (and its sticky pill), Message, ThreadSummary, Skeleton, SessionState, ProgressRing, SparkBars and Sparkline wrote their own name after the pass-through, so a product's was dropped.
- Pagination: a passed `ref` no longer replaces the kit's own (see Fixed).
- CONSUMING.md: `id`, `className`, `ref`, `data-*` and `aria-*` pass through to a component's root (L71).

**Escape, Tab and IME** (S3, S4, S5, H3, H4, H5)

- Escape goes to the innermost thing that uses it. An open Select, Menu, ContextMenu, Tooltip or HoverCard inside a Dialog, Sheet or Popover closes itself and leaves the overlay open; the next Escape closes the overlay. Before, the overlay took every Escape first, so Esc on an open Select in a form dialog cancelled the dialog. **The rule for your own controls: a handler that uses Escape calls `e.preventDefault()`.** The overlay stack then reads only an Escape nothing inside used, in the bubble phase on the document, and gives it to the top overlay.
- Popover (M13): a click inside a layer opened from the panel (an inner Dialog or Popover) no longer closes it; only a press on the trigger toggles it. Dialog, Sheet, Popover (L15): a press outside (the scrim) closes only when the primary button goes down and comes up outside; a right-click, a middle-click, a press on the scrim's scrollbar or a drag that ends in the panel leave it open.

**Status messages are announced, not live regions** (M3, M28, M31, M40, L1)

- No live regions are mounted with their text: a status is plain text and an announcement. Markup loses `role="status"`, `role="alert"` and `aria-live` on these parts. Composer's offline and read-only lines and Message's sending, failed and queued lines (failed and queued are said when they happen); InAppBanner's root is a labelled group and an arriving banner is said; Badge `live` says a change of its count and is always `role="img"`; CommandPalette's offline, searching and no-results lines (no results is said after typing pauses, with the count); Select says "No matches for …" once when the filter empties the list; Dialog's error (said assertively); ConnectionBanner's pill is `role="img"` and says its new name; Pagination's summary (and Table's) is said when it changes; NotificationSchedule's pill is a labelled group and a resume is said too; QuestionPanel's offline line. A test that looks for `getByRole("status")` or `"alert"` on these fails.

**Icons** (H13)

- Icons no longer pull in all of lucide. The kit registers only the 88 lucide icons it draws, imported one by one, so `import { Button }` bundles to 398 KB minified (94 KB gzip) instead of 1,205 KB (284 KB gzip). **A name the kit does not draw draws an empty box and warns once in development:** register it with the new `registerIcons({ GitBranch })`, or pass the component, which `Icon` and every icon prop now take (`IconName` is `string | IconComponent`; `IconComponent` is exported). MIGRATION.md, "1.0 → 1.1: icons".

**Other**

- Select (M8, M9): Enter on the filter's clear button clears the filter and chooses nothing. Opening, closing or typing a filter puts the cursor back on the chosen row; when the filter leaves that row out, the cursor moves to the first row left, so Enter never takes a hidden or stale row.
- TextField (L9): the password reveal button no longer says its state twice ("Hide password, pressed"). Its name follows the word it shows and `aria-pressed` is gone.
- Skeleton (L30): while `visible` is false it is hidden from screen readers too (`aria-hidden`), not only from sight.
- UpdateBanner and ConnectionBanner (L18, WCAG 2.5.3): UpdateBanner's card is named by its title and detail, what it shows; the action ("Install the update, version …") is its description and tooltip. ConnectionBanner's Try now is named by its words, "Try reconnecting now" its description and tooltip.
- Avatar is named "{name}, AI agent" when it wears the agent sparkle; SidebarItem's row name adds its face's agent or presence; NavRail's profile button adds its presence (M36).
- AppMenuBar (M35): an entry with `checked` true or false is a `menuitemcheckbox` with `aria-checked`.
- CommandPalette (M17): after filtering, the first row is highlighted, as Enter takes it.

### Added

- `usePending` (re-exported from core), see core's changelog.
- `registerIcons(icons)`, and the `IconComponent` type: `Icon` and every icon prop take a lucide name or the component (H13).
- `onPlayingChange(playing)` on AttachmentCard, for the voice note (`changes: "playing"`): Play and Pause report it, so the app can start and stop the audio. Given `playing` too, the button is controlled; on its own it flips itself (H20).
- `onMoreReactions` on ContextMenu (web and desktop), called by the quick reactions' + (M14).
- `onItemMenu(key)` on SidebarSection (web and desktop): each row gets SidebarItem's ⋮, context menu and Shift+F10, as `onItemLongPress` does on the phone (M38).
- `dismissible` (default `true`) on BottomSheet.
- `headingLevel` (1 to 6, default 2) on EmptyState, so the title can keep the page's heading order (L35).
- `panel` on SegmentedControl: points the chosen tab at the panel it shows (`aria-controls`), so the panel can take `aria-labelledby`. Each tab has an id, the strip's `id` (or a generated one) and its key (L10).
- `usePlatform().shortcutOs`: the OS whose shortcut glyphs to draw. It is `os`, except on the web, where it is the visitor's once mounted (`mac` on a Mac or an iPad, so `⌘K`); the server render and the hydration say `browser` (Ctrl) (L73).
- `useAnnounce(text, politeness?, { initial? })` in `lib/announce.ts`: says a status each time its text changes (not on first draw unless `initial`).
- `focusNear(from)` and `focusDropped()` in `lib/focus.ts`; `useOverlayFocus({ open })` for an overlay that stays drawn while it closes. `useFocusHandoff` also hands off when focus sits on a removed, disabled, inert or hidden element.
- Strings and recipe parts from core: `avatar.labelAgent`, the `sidebar-item` and `nav-rail` presence words, `workspace-switcher.newMessages`, the `chipOpen` part of AttachmentCard, and the `disabled` state of the `tab-bar` and `os-notification` `action` parts (see `@antfabric/ui-core`). `in-app-banner`'s string keys change, see core.

### Fixed

State
- ToastRegion: dismissing one toast no longer remounts the toasts after it (their timers kept running from the start again, each was announced again, and focus on a later Undo was lost) (H6).
- Toast: a new `message` on a mounted toast starts its `duration` again (L29).
- Hover and press end when a control becomes disabled, so it is not drawn hovered when it is enabled again (L69).
- Meter: a `score` meter with no value no longer shows the critical icon with `showState`.
- Table: ticking one row without a `rowKey` field ticked all of them (they all had the id `"undefined"`); "View as table" passes `chartTable`'s `rowKey`, so a chart's data field named `key` is shown as it is.
- Message: on touch, a long press opens the actions bar on that row only; a press outside the row puts it away (L21).
- Switch inside a FormField takes the field's `aria-invalid` and `aria-required`, as Checkbox does (L13).

Keyboard and focus
- Clearing a SearchField with Escape, or Select's filter, stops there. The overlay around it stays open (M7).
- Tab stays inside a modal whose controls include a roving group (a RadioGroup, Tabs, a Menu's rows, the CommandPalette's results). The trap now counts only what Tab reaches: not `tabIndex={-1}` items, hidden inputs, or anything hidden or inert. It also wraps when focus sits outside the order (S3, H3). A form Dialog no longer puts its first focus on a Select's hidden `name` input.
- Enter or Escape that commits or cancels an IME composition (Japanese, Chinese, Korean) no longer submits, sends, chooses, clears or closes. This covers SearchField, TextField, Select, CommandPalette, QuestionPanel, InAppBanner, OsNotification, Composer and every overlay's Escape (S5, H5).
- Tooltip and HoverCard: Escape hides a bubble or card that hover opened, wherever focus is (WCAG 1.4.13; M16). A closed HoverCard no longer swallows Escape, so the dialog behind it closes (M15).
- A modal opened over another modal (a confirm over a Sheet) makes the one under it inert until it closes (L20). When the control that opened an overlay is gone by the time it closes (a menu row), focus goes to the nearest control still on the page instead of the page body (S6).
- Focus hand-off (M1): a control pressed from the keyboard that goes away, disables or goes inert no longer drops focus to the page. QuestionPanel's Submit spins as Button's `loading` and stays focusable; dismissing a Toast (or its action), an InlineBanner or an InAppBanner, and taking back a sole reaction, hand focus to the nearest control that stays; NotificationSchedule's Resume and the picker's Pause hand it to the menu's first control or the pill; OsNotification's Reply hands it to the reply field; UpdateBanner's Install hands it to the busy card, and the folded rail icon stays focusable while busy (`aria-disabled`, not `disabled`); Esc inside a HoverCard gives it back to the trigger; BottomSheet gives it back to the opener when dismissed, and its slid-away panel is `inert`.
- The focus ring shows when a key is pressed on a control focused by a click, as `:focus-visible` does. A shortcut with ⌘, Ctrl or Alt held does not show it (L68).
- Pagination: a passed `ref` no longer replaces the kit's own; with one, focus was lost when Previous or Next became disabled under the keyboard. Now it moves to the current page as it does without one.
- ContextMenu: the quick reactions are reachable from the keyboard: ↑ from the first row (↓ from the last) moves into them, ← → (Home, End) across them, ↓ (↑) back to the rows; Tab closes from them as from the rows (M14).
- Menu: a link row (`href`) takes Space as every other row does (L14).
- Select: type-ahead ignores keys held with Cmd, Ctrl or Alt, so Cmd+C on an open select no longer moves the row under the cursor (L6).
- SegmentedControl: only plain arrows, Home and End move; Alt / Cmd / Ctrl / Shift with them are left to the browser (L5).
- Composer: while only an upload holds a typed message, Send stays pressable (`aria-disabled`, not `disabled`), so a press or Enter says "Waiting for the upload to finish" (L28). With `sendKey="mod-enter"` the edit banner says Mod+Enter saves, not Enter (L27).
- SidebarItem: a hidden ⋮ takes no press, so a tap on a touch screen lands on the row (L52).
- Card: an interactive card's stretched press target is drawn under its content (z-index -1 in an isolated card), so a plain link, button or field the product nests takes its own press and the card's text can be selected. A press on the text still opens the card (through the link with `href`, so ⌘-click opens a tab), unless it ended a selection (M34).
- AttachmentCard: a link card calls `onOpen` as the browser follows it (L36).
- AppMenuBar and TrayMenu no longer throw on a key holding `"` or `\` (L46).

Screen readers
- Two messages announced within 50 ms are both read, joined in order, instead of the first being dropped; the same text twice in that beat is read once. A modal no longer makes the page's announcers inert, so an error or a toast said while a dialog is open is read (M3).
- UpdateBanner (desktop): the stage is said once by the banner, not again each time the nav rail folds or unfolds (M18).
- ReactionPill: hover and focus open no who-reacted card when `reactors` is empty (L22).
- ThinkingIndicator: with no steps, the row holds the sentence it announces ("Fabric is thinking") as hidden text, so a screen reader moving through the page finds it (L23).
- SearchField: inside a FormField the field's visible label names it, not the placeholder (WCAG 2.5.3; M6).

Packaging
- The types resolve under `moduleResolution: node16` and `nodenext`: the `.d.ts` files' relative imports name their `.js` (H11).
- Every published file starts with `"use client"`, so a React Server Component (the Next.js App Router) can import the kit from any entry (H12).
- Each `.js` file ships with its source map (L72).
- CONSUMING.md: a strict CSP needs `style-src 'unsafe-inline'`, since the kit draws with inline styles and the root takes no `nonce`.
- IconButton, Menu, MenuButton and Select mount where there is no `matchMedia` (jsdom in Jest or Vitest); they treat the pointer as fine there. SegmentedControl, WebTopBar and the data components' frame mount where there is no `ResizeObserver` and measure once (L8).

## 1.0.0

The first release on npm. The packages are renamed from `@antfabric-ui/core`, `react` and `react-native` to `@antfabric/ui-core`, `@antfabric/ui-react` and `@antfabric/ui-react-native`, in the `antfabric` npm organisation: rename the imports. It holds everything in the earlier internal 1.0.0 and 1.1.0 (below, from the old internal registry), plus:

- Dialog: `modal` (default `false`) and `dismissible` (default `true`). With `modal` the web and desktop dialog is drawn in the overlay layer of its AntFabricRoot: the scrim covers the window, the page behind does not scroll (the body and the box the page scrolls in, counted for stacked dialogs) and the rest of the root is inert and hidden from assistive tech; only the top dialog takes Esc and a press on the scrim, which cancel it. The phone draws it in a transparent Modal over the app, with a press above the sheet cancelling. `dismissible: false` turns off Esc, the scrim, the phone's handle and Android's back, for a step that must be answered with a button. Without `modal` nothing changes: the dialog is drawn where it is mounted, and no snapshot moved.
- Lighter, truer Geist on the web and the desktop. `@antfabric/ui-core/fonts.css` now loads Geist as one variable face (`fonts/Geist-Variable.woff2`, weights 100 to 900) instead of four static woff2 files, so an in-between weight such as 450 draws as asked instead of snapping to 500; the static `Geist-*.ttf` files (the phone's) and `Geist-*.woff2` files still ship, unused by the sheet. `AntFabricRoot` sets `-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale` and `text-rendering: optimizeLegibility` on its element, so macOS draws text with grayscale antialiasing, as the reference product does, instead of a step heavier; `style` on the root still overrides them. No font weight or size token changes, and the phone kit is unchanged.
- NavRail: `section="none"` lights no section row in the drill-in variant (as `active="none"` lights no destination), for a page of a destination that belongs to none of its sections; any other unknown key still makes the first section current. The root no longer has `min-height: 680px`: that was the catalogue's stage height, and it made an app's rail taller than a short window (the catalogue's rail window now sets it). An app's rail fills the height it is given, and its destination list scrolls. The nav-rail and full-screen snapshots that contain it moved (accepted in parity with this reason).
- Popover: a new overlay in both kits, exported from the root entry: a panel that hangs from the control that opened it (a menu, a short form, a list). It takes `content`, `open` / `onOpenChange`, `side` (`top` | `bottom` | `left` | `right`, default `bottom`), `align` (`start` | `center` | `end`), `width`, `matchTrigger`, `label`, `bare` (no card, for a Menu), `modal`, `showTrigger`, `triggerLabel` and `children` (the trigger). On web and desktop the open panel is drawn in a new internal overlay layer: a fixed, full-window box rendered into the nearest AntFabricRoot (so the theme applies and no overflow clips it), placed from the trigger, flipped where there is no room, re-placed on scroll and resize, closed by Esc and a press outside (only the top overlay takes them), with focus moved in and back; `modal` traps Tab and makes the rest of the root inert. On the phone it is a transparent Modal placed with measureInWindow. Recipe `popover` (`root`, `panel`); no new token (it reads `z.popover`). Additive: nothing existing changes.
- RadioGroup: `appearance="cards"` draws each option as a selectable card (web, desktop and phone). An option can carry a `preview` (a node drawn at the top of the card) and `tags` (`{ label, tone? }[]`, the kit's Tag chips after the label); both are read by the cards only. The chosen card takes a 2px edge in the strong ink (not the brand), hover takes the edge to `border.default`, a disabled card is dimmed and cannot be chosen, and radio semantics and the arrow keys are unchanged. Web and desktop lay the cards out in as many columns of at least the new token `radioGroup.cardMinW` (220) as fit; the phone stacks them one per row. New recipe parts `card`, `cardPreview`, `cardHead`, `cardLabel`, `cardTags`, `cardDescription`; new exported type `RadioGroupOptionTag`; the phone kit now takes `appearance` too (`pills` is drawn as the list there, as before). Additive: the list and the pills draw exactly as before.
- Sheet: a new overlay in both kits, exported from the root entry: a panel that slides in from the side of the window over a scrim (a record's details, a short form, a navigation drawer). It takes `open` / `onOpenChange`, `side` (`start` | `end`, default `end`), `width` (0 = the new `sheet.w` token, 480), `title`, `subtitle`, `children` (the body, which scrolls), `footer` (actions), `showClose`, `label` (its name without a title) and `dismissible`. On web and desktop it is always modal, drawn in the overlay layer: Tab wraps inside, Esc and a press on the scrim close it (top overlay only), the page's scroll is locked and the rest of the root is inert. The phone draws the BottomSheet (drawn where it is mounted, as the BottomSheet is). Recipe `sheet` (`root`, `panel`, `header`, `title`, `subtitle`, `close`, `body`, `footer`); new token `sheet.w`; strings `sheet.label` ("Panel"). Additive: nothing existing changes.
- Table: a column can take `emphasis` (web and desktop), which draws its cells as the new `emphasis` part, the strong ink at medium weight, for the column that names the row. A new token `table.headRadius` (default 0) rounds the header row's two ends when a theme sets it: the first header cell's start corners and the last's end corners. Both are additive; a table that sets neither draws exactly as before.
- Table (web and desktop): a new prop `narrow` (`"scroll" | "cards"`, default `"scroll"`). With `"cards"`, while the table's own box is narrower than the new token `table.cardsBelow` (600, measured with a ResizeObserver, not the window), it draws the phone's card per row instead of the grid: the title column (in the strong ink), its badge and `renderActions` in the card's head, a label and value line for every other column, a sort bar (Select and a direction button) above and a compact pager under the cards; ticking, `onRowPress`, `renderCell`, loading and the empty state all work. The phone's card parts (`bar`, `barSort`, `cards`, `card`, `cardHead`, `cardTitle`, `cardLines`, `cardLine`, `cardLabel`, `cardValue`) now reach web and desktop. Additive: a table that does not set `narrow` draws exactly as before.
- TextArea: a new input in both kits, the multi-line sibling of TextField, exported from the root entry. It takes `label` (required), `value` or `defaultValue`, `placeholder`, `rows` (4), `mono` (the `font.mono` face, for code, JSON and templates), `readOnly`, `disabled`, `required` (a "Required" tag, as TextField), `helper`, `error` with `invalid`, `maxLength` with a counter, `hideLabel`, `onValueChange` and `onBlur`; on web and desktop also `name` and `resize` ("vertical" or "none"). Its recipe `text-area` has TextField's parts and states (`root`, `label`, `tag`, `field`, `input`, `error`, `errorIcon`, `errorText`, `helper`, `counter`) and reads TextField's tokens; no new token. Strings `text-area`: `required`, `characterCount`, `charactersLeft`, `limitReached`. Additive: nothing existing changes.
- TextField: `reveal` (default `false`). With `type="password"` it draws a Show / Hide button (the kit's ghost Button) at the end of the field, after any `trailing`: on, the characters are shown (the web input becomes `type="text"` for that time, still left to right; the phone turns `secureTextEntry` off) until it is pressed again. Its accessible name is "Show password" / "Hide password" and the web sets `aria-pressed`. New `text-field` strings: `show`, `hide`, `showLabel`, `hideLabel`. A new catalogue example ("Password with Show") adds renders to TextField's snapshot keys; no existing render changed (checked by running the docs without it). Additive.
- ToastRegion: a new feedback component in both kits, exported from the root entry: where the app's toasts appear. It takes `side` (`top` | `bottom`, default `bottom`), `align` (`start` | `center` | `end`, default `center`), `max` (3, the newest kept) and `children` (the Toasts, oldest first). On web and desktop it is a "Notifications" landmark in the overlay layer at `z.toast`, above modal dialogs and sheets, with pointer events only on the toasts; a press on a toast is not a press outside an open dialog or popover. The phone draws the stack where it is mounted (the app lays it over its screen). Recipe `toast-region` (`root`); strings `toast-region.label` ("Notifications"); no new token (it reads `z.toast`). Additive.

## 1.1.0 (internal registry)

### Minor Changes

- The component audit's fixes (168 findings: 132 fixed, 31 partly, 3 decided as rules for 2.0).

  Added, nothing renamed or removed:

  - **FormField**: a label, description, error and required around one control, which it gives an id, `aria-describedby`, `aria-invalid` and `aria-required`.
  - **Pass-through on every component** (`RootProps`): `id`, `className`, `data-*`, `aria-*` and `ref` on the web; `testID` (a prefix for the parts), `nativeID`, the accessibility label and hint and `ref` on the phone.
  - **Roots and providers** take `locale` (numbers, dates, currency and sorting), `dir` and, on the web, `autoFocus`. New hooks: `useLocale`, `useDirection`, and on the phone `useReducedMotion` and `fontScale`.
  - **New props**:
    - TextField: `type`, `autoComplete`, `name`, `inputMode`, `onSubmit`, `onBlur`, and phone secure entry.
    - Select: `name` and `onOpenChange`.
    - Button: `type`.
    - Toast: `duration` and `onPauseChange`.
    - Tooltip and HoverCard: `children`, `open` and `onOpenChange`.
    - Menu: `autoFocus`, plus href and radio rows.
    - ListItem and Card: `href`.
    - Tabs: `panels` and disabled tabs.
    - Avatar: `decorative`. Badge: `live` and `unread`.
    - Table: `total` (server-side paging and sorting), `renderCell`, `renderActions`, `onRowPress`, `maxHeight`, `currency`, column `maxWidth` and `wrap`, and phone `expanded`.
    - Pagination: `pageSizes`, `onPageSizeChange` and `jump`.
    - PeriodCompare: `inverse`.
    - ApprovalItem: `expired`, `failed`, `onRetry` and `expanded`.
    - Composer: `disabled`, `maxLength`, `autoFocus` and `avoidKeyboard`.
    - QuestionPanel: `autoFocus`. SwipeRow: `onPress`.
    - NavRail: `workspaceMenuOpen` and `profileMenuOpen`.
    - NotificationSchedule: `onCustomDateChange` and `onCustomTimeChange`.
    - MessageDivider: `expanded` and `level`.
    - Charts: `headingLevel`. LineChart: `marks`. Meter: `showState`. Sparkline and SparkBars: `format`.
  - **Token** `opacity.secondary` (0.7).

  Behaviour a product will notice:

  - **Keyboard and focus:**
    - Overlays move focus in when they open, keep Tab inside when modal, close on Escape and give focus back. A host drawing open overlays as pictures passes `autoFocus={false}`.
    - Menus, menubars, toolbars, tabs and radio groups move with the arrow keys.
    - Every control draws a keyboard focus state, and Windows High Contrast outlines it.
    - A message row is a tab stop that shows its actions.
  - **Announcements:** statuses are announced through one announcer on the web and through VoiceOver and TalkBack on the phone. Toast, the banners and Skeleton are no longer live regions mounted with their text, and Badge is no longer a live region by default.
  - **Defaults and layout:**
    - DonutChart's legend row picks its segment; the swatch now shows or hides it.
    - MobileHeader's `statusBar` and TabBar's `safeArea` default to false.
    - TitleBar's search is centred whatever its sides hold.
  - **Neutral theme** (the default; `antfabric` keeps 1.0's look):
    - Field edges are `border.default` (3:1).
    - Each size name draws one height across Button, Select, TextField and SearchField.
    - Desktop targets are at least 24px.
    - Faded text that fell under 4.5:1 is drawn at full ink, and the agent identity is a deeper coral.

- IconButton takes an optional `avatar` (`{ name, src?, identity?, presence? }`): a person's face fills the button in place of the icon, for a profile button. The face takes the button's size and shape on every platform, keeps the focus ring and badge, and is hidden from screen readers so `label` names the button once. A new `avatar` part restyles it. Without `avatar`, nothing changes.

### Patch Changes

- Updated dependencies: @antfabric/ui-core@1.1.0

## 1.0.0 (internal registry)

### Major Changes

- 1.0: the kit is a generic base. With no theme every component draws `themes.neutral`; AntFabric's look is `themes.antfabric`, passed once as `theme` on `AntFabricRoot` or `ThemeProvider`. Light or dark is `scheme` (`Theme` is now the theme object; `brand` is part of a theme made with `defineTheme`). Every component takes `styles` (per part) and `strings` (the text the kit draws), and both roots take `strings` and `locale`. Containers take children instead of `content`. App chrome is `./shell` and the conversation is `./chat`, on both kits. One set of names across all 85 components: a changed value is `on<Prop>Change` (`onChange` is gone), an item is named by `key`, open or closed is `expanded`. `AppBadge` takes your product's `mark`; core no longer exports `ANTFABRIC_MARK`. `ProjectMoveCard` is removed.

  This breaks every consumer once, on purpose. `MIGRATION.md` has the short path (install 1.0, run the codemod `pnpm migrate:1`, keep AntFabric's look with `themes.antfabric`), and every break by area.

### Patch Changes

- Updated dependencies: @antfabric/ui-core@1.0.0
