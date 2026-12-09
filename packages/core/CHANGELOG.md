# @antfabric/ui-core

## 2.12.0

A minor release for the phone kit's navigation drawer.

### Added

- **`sheetSide`**: the classes of the phone's Sheet at `side="left"` or `"right"` (the scrim's row, the backdrop, the panel and its two insets).
- **`mobileHeaderSpec`** has the slot `mobile-header-leading`: a main header's leading action and its large title.

## 2.11.0

A minor release: the Markdown ↔ editor document conversion the rich-text Composer uses; suggestion groups, custom emoji pictures and a file's own picture in the shared types; what FileViewer needs to play video and zoom images; what the EmojiPicker needs to offer skin tones on the emoji; a failed upload's own reason; the Table's row header; and the theme keys nothing reads since 2.0, deprecated with what replaces each.

### Added

- **`richTextToDoc`, `richTextFromDoc`, `richTextInlineToDoc`** and **`parseRichTextInline`**, with the types **`RichTextDocNode`** and **`RichTextDocMark`**: RichText's Markdown read into an editor document and written back, lossless for the subset (checked by `pnpm check rich-text`).
- **`composer` spec**: the rich-text field's parts on web and desktop: `composer-editable` (the editable element), `composer-placeholder`, `composer-paragraph`, one part per mark or block in RichText's look (`composer-strong`, `-emphasis`, `-underline`, `-strike`, `-code`, `-link`, `-code-block`, `-quote`, `-list`, `-list-item`) and the pills `composer-mention` and `composer-channel`. `composer-input` is now the field's box, without a textarea's resets.
- **`composer` string `quote`** ("Quote", web and desktop): the quote format's name.
- **`ComposerSuggestion.group`**, **`EmojiItem.image`** and **`Reaction.image`**.
- **`richTextEmoji`** and **`RichTextEmojiPiece`**: a run of text split into words and the `:name:`s a map holds; **`richTextMatchCount`** takes the map, so a find never counts inside a picture.
- **Custom emoji pictures in the specs**: the slots `emoji-picker-emoji-image`, `reaction-pill-image`, `reaction-pill-card-image` and `rich-text-emoji`.
- **`fileUrlFor` takes the use `"media"`** (and **`FileUrlUse`** gains it): a URL a video or audio element may play, as an image's is checked: relative, `http`, `https` or `blob`, and a `data:` URL only as `data:video/…` or `data:audio/…`.
- **`FileViewerFile.poster`** (optional): a video's still, shown before it plays; checked as an image URL.
- **`file-viewer` spec**: the parts `file-viewer-video` (a video, fitted in the stage as an image is), `file-viewer-zoom` and `file-viewer-zoom-level` (FileViewer's new `zoomable`), drawn only for a video or with `zoomable`; **`fileViewerZoom`**, the classes a zoomable image's stage and image take while it is dragged or glides to a level; `fileViewerPhone` gains `zoom` (the phone's zoomable stage on iOS). Every existing part draws as before.
- **`file-viewer` strings `zoomIn`, `zoomOut`, `fit` and `zoomLevel`** ("Zoom in", "Zoom out", "Fit to window", "{n}%"): the zoom buttons' names and the level, read on web and desktop.
- **`Attachment.thumbnail`** (optional): a ready file's own picture, such as a PDF's first page or a video's poster, which an attachment card draws. Nothing else about the type changes.
- **`attachment-card` spec**: the parts `attachment-card-thumbnail`, `attachment-card-thumbnail-badge`, `attachment-card-thumbnail-caption`, `attachment-card-poster-scrim`, `attachment-card-poster-play`, `attachment-card-poster-play-icon` and `attachment-card-poster-duration`, drawn only for a ready file with a `thumbnail`. Every existing part draws as before.
- **`attachment-card` string `playName`** ("Play {name}"): a video poster's accessible name. With a `duration`, the card adds it through the shared `withDetail` ("Play design-crit-recording.mp4, 12:40").
- **`emojiTakesTone(item)`**: whether an emoji comes in skin tones (`tones` or `skins`, never a custom emoji's `image`).
- **`emoji-picker` spec**: the slots `emoji-picker-tone-mark` (the corner triangle, drawn with borders in the faint ink), `emoji-picker-tones` and `emoji-picker-tones-option` (an emoji's tones); `emoji-picker-emoji` gains `relative` and `select-none`. The phone's `emojiPickerSheet` gains `tonesLayer`, `tonesBackdrop`, `tonesFloat` and `tonesMeasuring`.
- **`emoji-picker` strings** `hasSkinTones` ("{name}, has skin tones") and `skinTonesFor` ("Skin tones for {name}").
- **`Attachment.error`** and **`Attachment.retryable`** (both optional): a failed upload's own reason, and whether trying again can help (left out, it can; `false` for a file the server refuses).
- **`composer` strings `uploadFailed`** ("Remove or retry the file that couldn't upload") and **`uploadFailedRemove`** ("Remove the file that couldn't upload"): why Send holds while a staged file has failed.
- **`table` spec**: `table-head` takes the variant `scope` (`col`, `row`, `colgroup`, `rowgroup`); `row` draws the body cell's look, and the other three draw as before.

### Deprecated

- **266 theme keys nothing reads since 2.0** (73 public, 193 internal), among them `dialog.bodyMaxHeight`, `table.headerColor`, `table.rowHoverColor`, `table.rowSelectedColor`, `table.dividerColor` and the `button.labelFontSize*` sizes. 2.0 draws each part from its spec's classes, so a theme that set one drew nothing, with no error. Now each is `@deprecated` in the theme type (`TokenSource`, `ThemeTokens`, `Tokens`: the editor strikes it through in completions and shows what replaces it), carries `$deprecated` in `tokens.json`, and `defineTheme` warns once per key in development when a theme sets one (production builds drop the warning and its list). MIGRATION-2.0's "Theme keys nothing reads" lists them all with their replacements. Nothing else changes: the key is still accepted, its CSS variable still written, and every theme id stays. They are removed in 3.0.0. A test that fails on any `console.warn`, or a lint rule such as `@typescript-eslint/no-deprecated` at error level, will now flag a theme or code that uses one: take the key out (it draws nothing) and use its replacement.

### Fixed

- **`fileViewerButtons`, `fileViewerPhone`**: a `center` slot (`self-center`) for the FileViewer's Buttons.
- **`parseRichText`**: inline code inside a bold run (`` **`a`** and `b` ``) was read as plain text.

## 2.10.0

A minor release: the full emoji set (the opt-in entry `./emoji-data` and its helpers), the named space scale, theme variables, and the FileViewer and attachment additions. Nothing an app wrote stops working.

### Added

- **`file-viewer` spec**: the parts `file-viewer-icon`, `file-viewer-icon-glyph`, `file-viewer-divider` and `file-viewer-empty-hint`, drawn only with FileViewer's new `detailed`. Every existing part draws as before.
- **`FileViewerFile.fileType`** (optional, the family names `Attachment.fileType` has): picks the detailed header's icon from `attachmentGlyph`.
- **`file-viewer` string `noPreviewHint`** ("Download it to open it on your computer."): the hint under the no-preview text.
- **`Attachment.downloadable`** (default `false`): an image card draws a Download button once it is ready. Nothing else about the type changes.
- **The named space scale as classes.** `theme.css` maps `space.3xs` … `space.5xl` (with `sm-md`, `md-lg` and `lg-xl`) to Tailwind's spacing keys (`--spacing-3xs` … `--spacing-5xl`, through new `--space-*` variables), so every spacing utility takes the names: `gap-sm`, `px-md`, `p-2xs`, `mt-lg`. They follow a theme that sets `space.*`. `semantic` gains a `space` kind, `semanticVars` gives the phone the same values, and `twMergeConfig` lists the names, so `cn("p-2", "p-sm")` keeps the last. Tailwind v4 reads spacing before container sizes, so `max-w-sm` and `w-lg` now compile to 8px and 16px (before, to nothing): a layout width is a width name (`max-w-content-reading`) or `max-w-(--container-…)`. No kit class changes.
- **`stackSpec`, `rowSpec`, `gridSpec` and `gridSheet`** take the named space steps as `gap` options (`"3xs"` … `"5xl"` → `gap-sm` …), beside the 4px steps.
- **`defineTheme({ vars })`**, with the type **`ThemeVars`**: a product's own CSS variables, carried by its theme in the same sets as `tokens` (shared, the scheme, the profile, the OS; the narrower wins), written verbatim by `themeCss` in the theme's scope and inherited through `extends`. A name is `--` and a lower-case letter in kebab case, never `--af-` or `--tw-`; a value is a string a stylesheet can hold. A theme without `vars` keeps its id. Web and desktop only for now.
- **The full emoji set, opt-in**: the entry `@antfabric/ui-core/emoji-data` exports `EMOJI_FULL` (1,914 emoji from emojibase-data 17.0.0, every group but Component, with CLDR names, keywords, iamcal (Slack) shortcodes, Unicode versions and skin-tone glyphs) and `EMOJI_GROUPS`. No root imports it. Every glyph is emojibase's own string, U+FE0F included, and `pnpm check emoji` holds it there. NOTICE names emojibase-data (MIT).
- **`EmojiItem`** gains `shortcodes`, `version` and `skins`. New helpers: `emojiInTone` (the data's toned glyph), `searchEmoji`, `emojiSuggestions`, `emojiByShortcode` and `replaceShortcodes`; `matchEmoji` leaves off a leading or trailing `:` and matches shortcodes. `ComposerSuggestion` gains `emoji`.
- **`EMOJI_GROUPS` in the root** too (the nine `{ key, icon }`), so an app that loads the full set lazily can pass `categories` without importing the data.
- **`EmojiSource`** (a set, or a loader `() => Promise<readonly EmojiItem[]>`) and **`useEmojiSource`**, the loading both kits share; **`emojiSections`** takes `emojiVersion` (an emoji whose `version` is higher is left out, recents too).
- **`osEmojiVersion(os, osVersion)`**: a conservative guess at the newest emoji version an OS's font draws (only the major version is known: iOS 18 reads 15.1, iOS 26 16.0, an unknown version 13.0), for the phone's default.
- **`EMOJI_SKIN_TONES`** (the six tones in order) and **`EMOJI_TONE_SAMPLE`** (raised hand, the glyph a tone chooser draws).
- **Strings** for `emoji-picker`: the nine group headings (`smileysEmotion` … `flags`; `symbols` already existed), `loading`, `skinTone` and one name per tone (`skinToneDefault` … `skinToneDark`).
- **Composer's `:` list**: the `composer-suggestion-emoji` slot (an emoji row's glyph, in `composerSpec` and `composerSheet`) and the `composer` string `emojiSuggestions` ("Emoji", the list's name and heading for `:`).
- **Spec slots** on `emoji-picker`: `-loading`, `-skin-tone`, `-skin-tone-option`, `-preview` and its `-preview-emoji`, `-preview-text`, `-preview-name`, `-preview-shortcode`; the phone's `emojiPickerSheet` gains `categoriesScroll`, `categoriesFill`, `headingCell` and `sectionEnd`.

### Changed

- Eleven glyphs of the built-in set (and the docs' samples) carry emojibase's U+FE0F (👍️ ✅️ 🏠️ …), so a reaction the kit sends is the same string as one any other emojibase app sends. Only invisible bytes change.

## 2.9.0

### Added

- **`scrollbar` on the `scroll-area` spec** (`"drawn"`, the default, or `"native"`): `native` gives the viewport the platform's scrolling along `axis` (`overflow-auto` and its one-axis forms). Every default draws as before.

## 2.8.0

### Added

- **`ComposerSuggestion.person`**: the kit's `Person` a mention row stands for, so the Composer can draw their face before the label.
- **The `composer-suggestions-heading` and `composer-suggestion-avatar` parts** in the composer spec (and the phone's `composerSheet`).
- **`attachmentGlyph`**: the lucide icon of each file family (`pdf` → `file-text`, `sheet` → `file-spreadsheet`, …), moved from the phone kit with unchanged values so both kits draw the same icons. **`Attachment.badgeIcon`**: the badge draws that icon instead of its letters.

No new token, semantic role or string: the heading reads the existing `mentionSuggestions` and `commandSuggestions` strings.

## 2.7.0

### Added

- **Find colour roles**: `color.background.find.default` (`bg-find`) and `color.background.find.selected` (`bg-find-selected`), read by RichText's `highlight` / `highlightCurrent`. Their defaults equal what 2.5.0 drew (the warning wash, the current match stronger), so nothing moves until a theme sets them. `find` is a new colour role in the naming grammar.
- **`color.text.onIdentity`**: the ink of an Avatar's initials on its identity fill, defaulting to white as before, so a theme with light (pastel) identity fills can use dark initials.
- **The `composer-tool-group` and `composer-key-hint` parts** in the composer spec; the `enterSend` and `modSend` strings.

Each new colour role has a single reader (RichText, Avatar), by owner decision: the kit has no component tokens, and these are what a theme needs to set.

## 2.6.0

### Added

- **The `file-trigger` spec.**

### Changed

- **`popover` spec notes**: portalled popper content takes the modal layer when opened inside a modal (see `@antfabric/ui-react` 2.6.0).

## 2.5.0

### Added

- **Specs** for `find-bar` and `inline-edit` (`findBarSpec`, `inlineEditSpec`, `inlineEditPhone`), and new slots in `composer` (the suggestions), `rich-text` (`rich-text-highlight`) and `sidebar` (`sidebar-tree-branch`); `badge` gains `variant: danger` and `sidebar` gains `framed`.
- **`richTextMatches(text, query)`** and **`richTextMatchCount(source, query)`**, with the `RichTextPiece` type: a find's matches as RichText marks them, and how many, for FindBar's `total`.
- **`ComposerSuggestion`**: the shape of a row of the Composer's suggestions.
- **Strings** for `find-bar`, `inline-edit` and the Composer's suggestions.

No new token or semantic role: the find highlights read the warning colours, the branch the selected edge.

## 2.4.0

### Added

- **The `side-panel` and `file-viewer` specs**, read by both kits.
- **`formatFileSize`, `fileTypeLabel` and `fileUrlFor`**, with the `FileViewerFile` type: shared file helpers. `fileUrlFor` returns a URL only when it is safe for its use: a relative path, `http:`, `https:` or `blob:`, and a `data:` URL only as an image in an img, a PDF in an iframe, or a download link. A viewer never renders `javascript:` or `file:`.

## 2.3.0

### Fixed

- **`calendar` spec**: the grid no longer uses a fixed table layout, so a Calendar keeps its natural width in a container that sizes to its content (a popover with no width measured it about 500000px wide). At a set width its columns are unchanged.

## 2.2.0

### Added

- **`parseRichText(source)`**, **`richTextPlain(blocks)`** and **`richTextHref(url)`**, with the `RichTextBlock` and `RichTextInline` types: a small, dependency-free parser for the markdown subset a message needs, shared by both kits. HTML is always text, and links accept only `http:`, `https:` and `mailto:`.
- **The `rich-text` spec** (`richTextSpec`, `richTextPhone`): one class spec per part, read by both kits.

### Fixed

- **`scroll-area` spec**: a new `axis` variant. A vertical ScrollArea lays its content out as a block at the viewport's width, so rows that truncate do so instead of pushing a trailing badge or chevron out of view; horizontal scrolling keeps content free to grow wider.

## 2.1.0

### Added

- **`appShellSpec`**, the AppShell's classes, and the `app-shell` strings (`expandNav`, `collapseNav`).

### Changed

- **`themes.neutral`'s `color.background.chrome` is zinc 100 (`#f4f4f5`)**, not white, so the white cards the app frame lays on it (the rail's current row, the shell's inset panel) read. The navigation surfaces (title bars, the web top bar, the rail) draw it under neutral.
- The `nav-rail` and `sidebar` specs take the app-shell design (see `@antfabric/ui-react`).

## 2.0.0

**A major release: one break, made once.** Every component is rebuilt on standard parts with the standard names: Radix on the web and the desktop, vendored rn-primitives on the phone, styled by one spec of Tailwind v4 classes per component (Uniwind 1.14 on the phone) over the same tokens, so AntFabric's look and `neutral` draw what 1.2 drew. There is no compatibility layer: **[`MIGRATION-2.0.md`](../../MIGRATION-2.0.md) lists every break and what to write instead**, with a checklist.

In this package: the specs (`packages/core/src/variants/`) and `defineVariants`; `theme.css` and `native.css`, the Tailwind and Uniwind vocabulary over the tokens (`@antfabric/ui-core/theme.css`, `/native.css`, `/semantic.json`); the 1.2 recipe engine and `defineTheme({ recipes })` are removed; the 428 token names renamed in 1.1 and 1.2 are no longer shipped (`npx af-tokens-codemod` rewrites an app); `descriptions` and the naming tools moved to `/descriptions` and `/naming`.

The sections below are the record of each change, in the order it landed.

### Added

- **`inputSpec` has `size: md`** (`h-control-md ps-3 pe-2.5 rounded-control text-size-body-sm`), beside `lg` (default) and `sm`.

### Removed (the 1.1 and 1.2 token names)

- **The renamed token names are gone.** The 428 names renamed in 1.1 and 1.2 (`packages/core/renames.json`) kept working through 1.x; 2.0 ships none of them: no `--af-<old-name>` variable (`deprecatedCss()` and `tokensCss({ deprecated })` are removed), no old key on `t` in either kit, no `$deprecated` alias leaf in `tokens.json`, and `DeprecatedTokens`, `DeprecatedTokenPath`, `renames`, `canonicalPath`, `isDeprecatedPath` and `DEPRECATED_SINCE` left the root. `defineTheme` given an old path throws, naming the new one. Run `npx af-tokens-codemod <dir>` to rewrite an app (`@antfabric/ui-core/renames.json` is still shipped for it). Theme ids do not move: they are still hashed over the names tokens had when ids were first made.

### Removed (the 1.2 recipe engine)

- **Recipes are gone.** `defineTheme({ recipes })`, `ThemeRecipes`, `Theme.recipes`, `recipes`, `defineRecipe`, `recipeFor`, `RecipeOverride` and the rest of `recipe.ts` (`STYLE_KEYS`, `recipeLayers`, `mergeLayers`, `recipeEntries`, `tokenOf`, …) are removed, with neutral's `recipes:` block. Every component draws from its `defineVariants` spec (`packages/core/src/variants/`); a theme restyles through its semantic roles and tokens, a product per part through `className` / `classNames`. `defineTheme` given a non-empty `recipes` throws, naming it; an empty one (a 1.x theme stored as JSON) is accepted. A theme with no recipe overrides keeps its id; one that had them (neutral, and every theme extending it) gets a new one. `TokenMeta.structural` (only the recipe check read it) is gone too.

### Changed (bundle size)

- **`descriptions` and the naming functions left core's root.** Import `descriptions` from `@antfabric/ui-core/descriptions` and `naming`, `namingJson`, `glossaryMd`, `semanticNameProblems`, `tokenNameProblems` from `@antfabric/ui-core/naming` (the types `TokenNote` and `TokenPath` stay in the root). Docs and tools read them; the kits do not, and `checkOverrides` now walks the tokens' own leaf paths instead of `descriptions`, so a kit root drops about 22 KB gzip (react 273 to 251 KB, react-native 191 to 169 KB, whole root).

### Changed (wave-3 utilities)

- **Structural utilities merged into the scale** (no declaration moves): `text-size-cap-xs` and `-cap-sm` are `text-size-step-2.25` and `-2.5`; `rounded-badge` is `rounded-step-1.5`; `rounded-half` is `rounded-circle`; `rounded-bl-elbow` is the new functional `rounded-bl-step-<n>` (`rounded-bl-step-1.5`); `backdrop-blur-bar` and `-menu` are `backdrop-blur-step-7.5` and `-10`; `ps-stack-<xs|sm|md>` and `ms-stack-<xs|sm|md>` are two functional utilities over the avatar sizes (same names, no longer six static entries).
- **Renamed for what they do**: `grid-cols-title-bar` is `grid-cols-flanked` (three columns, a bounded centre), and `animate-pulse` is `animate-breathe` (it is not Tailwind's stock `animate-pulse`).
- **`w-full-minus-<n>`** sits in `@supports selector(div > div)` (a browser applies it; Uniwind skips it, where it logged "Invalid calc" for a percentage less a length on a phone that has no NavRail), and joins tailwind-merge's width group (`FULL_MINUS_STEPS`), so a product's `w-full` replaces it.
- **Removed**: the `web:` variant (nothing read it). `font-heavy` and `ps-avatar-text-<n>` stay as structural utilities: no stock or scale class spells an 800 weight or the avatar's width plus its gap.

### Changed (notifications review)

- **Structural utilities** `ps-avatar-text-<n>` (the start padding that clears a medium avatar and its 12px gap, plus n steps), `backdrop-blur-step-<n>` (a blur of n steps; the macOS bar's 30px and menu's 40px are its 7.5 and 10, where 2.0's earlier `backdrop-blur-bar` and `-menu` were) and `font-heavy` (800, the app mark in a picture of an OS); `text-size-step-*` and `rounded-step-*` know the steps the notifications use. New exports `trayMenuMaterial`, `trayMenuGlass`, `osNotificationMaterial` and `osNotificationGlass` (the Mac's blur and Liquid Glass as classes); the specs gain the slots for the boxes that were inline layout.

### Changed (P4 notifications: OsNotification)

- **New specs**: `osNotificationSpec` (the web and desktop banners, a variant per OS) and `osNotificationSheet` (the phone's iOS and Android); its recipe is gone, and the notifications recipe set is empty.

### Changed (P4 notifications: AppBadge, PermissionPrompt, NotificationSchedule)

- **New specs**: `appBadgeSpec`, `permissionPromptSpec` / `permissionPromptSheet` and `notificationScheduleSpec` / `notificationScheduleSheet`; their recipes are removed (so is neutral's `notification-schedule` recipe override: Resume's corner is the `radius.action` role).

### Changed (P4 notifications: InAppBanner, NotificationItem, TrayMenu)

- **New specs**: `inAppBannerSpec` / `inAppBannerPhone`, `notificationItemSpec` / `notificationItemSheet` and `trayMenuSpec` (with `trayMenuGlyphFilled` and `trayMenuGlyphRecord`); their recipes are gone (so is neutral's `in-app-banner` field override: the reply field draws antfabric's pill and muted edge in neutral until the owner decides a role for it).
- **New utilities**: `rounded-nub` (a 1.5px corner, 0.375 of a step of the scale) and `float-center-y` (a bar centred on its row's height, `top: 50%` with `translateY(-50%)`).

- Button's `danger` variant is `destructive` (the standard name; the same look), `AlertDialogAction` with it; Chip's web event is `onClick` (the phone's stays `onPress`); `buttonBadgeClass` (the corner an icon button's Badge child sits in); the phone's `shadowStyle` takes a stack of layers. Wave-1 review follow-ups.

- Chart vocabulary (P4): `chartSpec`, `chartChrome(id)`, `chartChromeSheet(id)`, `barChartSpec`, `barChartPhone`, `lineChartSpec`, `lineChartPhone`, `CHART_HEIGHT_STEPS`, `SCALE_STEP` and the `ChartHeight` type; `chart/config.ts` (`ChartConfig`, `chartColors`, `chartLabels`, `chartVars`, `payloadTip`); a `chart` strings group (`empty`, `emptyLine`, `loadingChart`, `error`, `errorLine`). The `bar-chart` and `line-chart` recipes are gone.
- Composer (P4): `composerSpec` and `composerSheet` (the phone's own parts); a `stop` string; the utilities `transition-edge` and `max-w-fluid-reading` (a card's edge over `duration-quick`; the composer's fluid reading column, which `max-w-none` lifts). The `composer` recipe is gone.

### Changed (P4 IconButton and SearchField)

- **Button's spec gains `size`: `icon`, `icon-sm`, `icon-lg`** (IconButton's md and sm, and a larger one), `buttonPhone` (an icon size's phone-only press and toggled-on look) and the motion utility `transition-press`; `searchFieldSpec` and the motion utilities `transition-edge-fill` and `transition-fade` are new. The recipes `icon-button` and `search-field`, the strings `icon-button` (the unread name is now Composer's, MessageActions', TitleBar's, WebTopBar's and MobileHeader's `labelWithUnread`) and the tokens `iconButton.badgeOffsetY` and `iconButton.badgeOffsetX` (with their deprecated 1.2 names) are removed.
- Chart vocabulary (P4): `chartSpec`, `chartChrome(id)`, `chartChromeSheet(id)`, `barChartSpec`, `barChartPhone`, `lineChartSpec`, `lineChartPhone`, `donutChartSpec`, `donutChartKeys`, `donutChartPhone`, the `grid-cols-chart-key`, `grid-cols-chart-keys` and `inset-chart-key-toggle` utilities, `CHART_HEIGHT_STEPS`, `SCALE_STEP` and the `ChartHeight` type; `chart/config.ts` (`ChartConfig`, `chartColors`, `chartLabels`, `chartVars`, `payloadTip`); a `chart` strings group (`empty`, `emptyLine`, `loadingChart`, `error`, `errorLine`). The `bar-chart`, `line-chart` and `donut-chart` recipes are gone; `donut-chart` strings add `error` and `errorLine`.
- Resizable and Carousel (new): `resizableSpec` (group, panel, handle, grip) and `carouselSpec` (viewport, content, item, previous, next, icon), both read from existing roles only; `carousel` strings (`previous`, `next`, `slide` for the announcer, and the web's two `aria-roledescription` words).
- EmojiPicker (new): `emoji.ts` (`EMOJI`, `EMOJI_CATEGORIES`, `EMOJI_FREQUENT`, `emojiSections`, `matchEmoji`, `toneEmoji`, `emojiGridMove` and the `EmojiItem`, `EmojiCategory`, `EmojiSection`, `EmojiSkinTone` types: a small built-in emoji set with names and categories, the search over it, the sections and the grid's key steps, no dependency), `emojiPickerSpec` and `emojiPickerSheet` (the phone's sheet), and the `emoji-picker` strings (`searchEmoji`, `frequent` and `smileys` are the phone panel 1.2 had).
- ContextMenu, Command and Menubar are 2.0 parts: `contextMenuSpec` and `contextMenuSheet` (the phone's sheet), `commandSpec` and `menubarSpec`; the `context-menu` and `command-palette` recipes are gone, `command-palette` strings are `command` (`label`, `placeholder`, `results`, `empty`, `escape`: "ESC"), and the context menu's phone-only emoji panel strings are gone. `menuRow` and `menuPanel` are exported from the DropdownMenu spec for the menus that share its rows.
- `date.ts`: days as ISO strings (`parseDay`, `addDays`, `addMonths`, `monthWeeks`, `weekStartOf`, `dayLabel`, `selectDay`, …) and `TodayProvider` / `useToday` (pins the day a tree draws as today). `calendarSpec`, `calendarSheet`, `datePickerSpec`, `datePickerSheet` and the `calendar` and `date-picker` strings.
- Geist is the only typeface (sans, display, accent; Geist Mono for mono); Figtree's files are no longer shipped.
- `neutral`: a table's row rule is the shared `border` colour (#e4e4e7 light, #27272a dark), where 1.2 drew #e7e7e7 / #2c2c2f (owner decision, 27 November 2026). `antfabric` is unchanged.
- Popover, Tooltip and HoverCard are 2.0 parts: `popoverSpec`, `popoverSheet` (the phone's panel), `tooltipSpec` and `hoverCardSpec`; their 1.2 recipes and the `hover-card` strings (and AntFabric's `hover-card` copy) are gone. New roles: `leading-snug` (`font.lineHeight.snug`, 1.35), `max-w-tooltip-max` and `w-hover-card` (`tooltip.maxWidth`, `hoverCard.width`).
- Combobox and InputOTP are 2.0 parts: `comboboxSpec`, `comboboxSheet` (the phone's sheet), `inputOtpSpec` and `inputOtpSheet` (the phone's hidden input), and the `combobox` strings (`searchPlaceholder`, `emptyFiltered`, `empty`, `selectedCount`, `close`, `done`).
- Toast and Toaster are 2.0 parts: `toastSpec` and `toasterSpec`, a `toaster` string group (1.2's `toast-region`), the `transition-leave` utility and a new role `bg-inverse-success` (`color.background.inverseSuccess`: the brand in AntFabric's look, the success ink in neutral, so the mark no longer needs a recipe override). The 1.2 `toast` and `toast-region` recipes are gone.

### Added (P1, token layer)

- **The 2.0 vocabulary, beside the 1.2 tokens.** `semantic` (from `semantic.ts`) maps 264 standard names (`--primary`, `--muted-foreground`, `--ring`, `--control-md`, `--width-sidebar`, `--text-body`, `--radius-card`, `--shadow-menu`, `--z-modal` and the rest) to the token each one is, so a name that takes over a 1.2 token keeps its 1.2 values in every theme, scheme, profile and OS. `semanticEntries()`, `semanticCss()`, `SEMANTIC_SCOPE`, and `semanticVars(profile, scheme, { os, theme })` (plain values for the phone's Uniwind). `reports/2.0/semantic-tokens.md` lists them.
- **`@antfabric/ui-core/theme.css`**: those variables plus Tailwind v4's `@theme inline` (default scales reset), `@utility` roles, and the variants `desktop:` `mobile:` `mac:` `windows:` `linux:` `ios:` `android:` `dark:`, with `hover:` `active:` `focus-visible:` also matching `[data-af-force~=…]`. Not in the root's injected sheet yet.
- **`@antfabric/ui-core/semantic.json`**: the vocabulary as W3C Design Tokens, each a reference into `tokens.json`, with `cssVar`, `utility` and `source`.
- **`twMergeConfig`** (tailwind-merge's extension for the vocabulary) and **`defineVariants`** (slots, variants, compound variants, defaults; no dependency) with the types `VariantSpec`, `Variants`, `VariantProps`, `VariantSelection`, `CompoundVariant`.
- **Five layout widths** (proposals): `size.layout.paneList` (400), `paneAside` (360), `contentReading` (680), `prose` (640), `dialogAuth` (480).
- `naming.vocabulary` and `semanticNameProblems` (the 2.0 grammar). From `./dtcg`: `themeCssText`, `semanticJsonText`, `twMergeConfigText`, `twMergeConfigData`, `VARIANTS`.

### Added (pilot: the phone pattern)

- **`@antfabric/ui-core/native.css`** (generated with `theme.css`): the variants again for Uniwind on the phone (`mobile:` always, `desktop:` never, `ios:` / `android:` / `dark:` / `active:` / `focus-visible:` / `disabled:` from Uniwind's runtime or `data-af-force`), weights drawn as font files (`--font-file-<weight>`), and shadows as one declaration. From `./dtcg`: `nativeCssText`, `NATIVE_VARIANTS`.
- `semanticVars` also gives the 1.2 variables `@theme inline` registers directly (`--af-font-size-body`, `--af-radius-card`, `--af-font-weight-action`), which Uniwind resolves `text-body` and `rounded-card` through.
- The Button, Separator and Label specs say what the phone must draw under `mobile:` (a press scale and a height floor on the Button, a vertical separator's column, a label's row and disabled ink). Nothing on the web changes.

### Added (pilot: Dialog and AlertDialog)

- `dialogSpec` and `alertDialogSpec` in `variantSpecs`.
- Two tokens, proposals, and their 2.0 roles: `effect.scrim.blur` (3px, `--blur-scrim`, `backdrop-blur-scrim`) and `font.lineHeight.relaxed` (1.55, unitless, `--leading-relaxed`, `leading-relaxed`; `leading` is a new kind of the vocabulary).
- `theme.css` registers the entrances as Tailwind's `animate-*` keys from `MOTION` (`animate-af-pop`, `animate-af-fade`, …), listed in tailwind-merge's `animate` key.
- The dialog recipe loses the stacked stand-in's parts (`dim`, `underlay`, `field`), and neutral its `dialog.field` override.

## 1.2.0

### Added

- **Token tiers.** `tokenRegistry` and `tokenMeta(path)` (with the types `TokenGroup`, `TokenMeta`, `TokenTier`, `TokenSection`, `TokenVisibility`, `DtcgType`) say what each token group is: `semantic` (a role any component reads) or `component` (owned by the components it names), the type of its values and whether it is `internal` (resolves and can be themed, and is left out of the documented set: the pictures of OS chrome). `tokens.json` carries the same under `$extensions["com.antfabric"]` as `tier`, `component` and `visibility`. No token's name or value changes.
- **A token can be an alias of another token.** In `tokens.ts` a value may be `ref.text("border.subtle")` or `ref.number("control.hMd")`, written `"{border.subtle}"` in `tokens.json` (the W3C format's alias). The alias is its target in every mode: `tokens` holds the target's value, the stylesheet writes `--af-chart-grid:var(--af-border-subtle)`, and under a theme that sets the target and not the alias, `tokenValues` and `resolveTokens` follow it as the sheet does. New exports: `ref`, `isTokenReference`, `tokenReferencePath`, `resolveAliases`, `TokenReference`. A theme's own `tokens` still take values and primitive references only.

### Changed

- **Tokens are named category first** (429 of the 670; `reports/migration/tokens-2.md` lists every one). A semantic token is `category.property.role`: `fg.muted` is `color.text.muted`, `surface.card` is `color.background.card`, `control.hMd` is `size.control.md`, `text.body` and `text.bodyLine` are `font.size.body` and `font.lineHeight.body`, `shadow.card` is `elevation.shadow.card`, `duration.fast` is `motion.duration.fast`, `z.modal` is `zIndex.modal`. A component token is its component's id and one key in full words: `chip.h` is `chip.height`, `select.panelMaxH` is `select.panelMaxHeight`, `dialog.icon` is `dialog.iconSize`, `palette.w` is `commandPalette.width`, `chart.grid` is `chart.gridColor`. The CSS variable follows (`--af-color-text-muted`). The tokens that picture OS chrome (`os`, `osBadge`, `osNotification`, `osTray`, `osMenu`, `osWindow`, `osHeader`) keep their names.
- **Every old name still works, and is deprecated.** `packages/core/renames.json` (exported as `@antfabric/ui-core/renames.json`, and as `renames`) is the list. `tokensCss()` declares each old variable as the new one (`deprecatedCss()`; `tokensCss({ deprecated: false })` leaves them out); `t` holds the old key in both kits, marked `@deprecated`; `defineTheme` takes an old path in `tokens` and warns once outside production; a `$old.path` in a recipe override or a prop resolves; `tokens.json` keeps the old leaf as an alias with `$deprecated`. They leave in 2.0.
- **`npx af-tokens-codemod <dir>`** (a bin of this package) rewrites `t.fg.muted`, `"$fg.muted"` and `--af-fg-muted` in your source; `--dry` lists what it would change. A theme's nested `tokens` object is moved by hand: `fg: { muted }` becomes `color: { text: { muted } }`.
- **A theme's id does not move.** It is still hashed over the names the tokens had when ids were first made, so a stored theme and its scoped sheet keep their `data-af-theme-id`.
- `tokenRegistry` is keyed by the new groups (`color`, `font`, `size`, `space`, `motion`, …).
- **138 component tokens are internal** (`reports/migration/tokens-internal.md`): one component's private geometry, such as `iconButton.badgeOffsetX`, `kpi.loadWidthSm` and `table.cardsBreakpoint`. `tokenRegistry` lists them per group (`internal`), `tokens.json` marks them `visibility: internal`, and they are left out of the Foundations page and `llms.txt`'s documented set. They resolve, and a theme can set them, exactly as before.
- **The naming rules are data.** `naming` (and `@antfabric/ui-core/naming.json`, served at `/naming.json`) holds the grammar, each category's properties, the words a component token's key ends in and a glossary; `tokenNameProblems(path)` says what is wrong with a name. `pnpm check names` holds every token to it.
- **`@antfabric/ui-core/tokens.schema.json`**: a JSON Schema for what each token in `tokens.json` carries under `$extensions["com.antfabric"]` (`tier`, `component`, `visibility`, `modes`, `source`, `renamedTo`, …). `glossaryMd()` writes the repository's `GLOSSARY.md`.

### Changed (behaviour)

- **AntFabric's brand fill is lighter on hover and when pressed, and its focus ring is solid** (WCAG 1.4.3, 1.4.11; the six pairs the contrast check listed now pass). `color.background.brand.hover` is coral.400 `#fe6249` (was `#e5321f`; the ink on it holds 5.98:1, was 4.07:1). `color.background.brand.pressed` is coral.300 `#ff8b76` in light (was `#c02616`; 7.8:1, was 2.99:1). `color.border.focus` is a solid grey, `#6b6b6b` in light and `#a1a1a9` in dark (was a translucent halo at 1.4:1 and 2.06:1), and `elevation.shadow.focus` is a 1px gap and 2px of that grey. Button's `ink` variant keeps its ink when pressed. `neutral` is unchanged apart from that last point.
- **`color.text.brand`** is new: the brand's colour as text on a plain surface (the nav rail's current item, a notification's action), with the values the pressed fill used to have. Those two read it now, so they draw as before. It is one of `BRAND_PATHS`.
- **A tenant's brand** (`brandValues`): the hover and pressed fills move away from the text drawn on them, darker under white text (as before) and lighter under ink (they used to darken, and lost contrast). In dark, a white-text brand's pressed fill is now 25% toward black (it was 60% toward white, on which white text failed). `color.text.brand` takes the colour the pressed fill had.
- **`size.layout.statusBar` has an Android value** (32) and `size.layout.statusBarAndroid` is a deprecated name of it: one token with the OS's value. On iOS the deprecated name now reads 47, the iOS bar.
- **Fourteen tokens are aliases of the role they always equalled**, so a theme that sets the role now moves them: `chart.grid` and `table.divider` (`border.subtle`), `chart.axis` and `chart.crosshair` (`border.strong`), `chart.label` and `fg.placeholder` (`fg.faint`), `chart.reference` (`fg.subtle`), `chart.track` (`surface.muted`), `table.header` (`surface.recessed`), `table.rowHover` (`hover.surface`), `table.rowSelected` (`data.accentSoft`), `chart.labelSize` (`text.micro`), `table.cellX` (`space.md`) and `button.iconLg` (`button.iconMd`). **AntFabric and `neutral` draw exactly what they drew**: `neutral` holds the chart neutrals and the table divider at their values. A theme of your own that sets one of those roles and wants the chart or table to stay as it was sets the alias too.

## 1.1.0

1.1.0 fixes the 1.0 component review (`reports/audit/2026-11-23-component-review.md`). It removes nothing, but several components change behaviour (see "Changed" below, and MIGRATION.md, "1.0 → 1.1").

### Changed (behaviour)

- **`fg.onBrand` is picked by contrast for every theme** (H14): white where white reaches 4.5:1 on `brand.default`, otherwise ink (`fg.strong`'s `#0e1828`). AntFabric's coral takes ink (white was 3.42:1), so **AntFabric's primary buttons, brand badges, ticked checkboxes and other brand fills now draw dark ink**. `brandValues` always writes `fg.onBrand`; `defineTheme` derives it in each scheme where a theme's `brand` or `tokens` set `brand.default`, unless its own `tokens` set `fg.onBrand`. A theme that wants white on a brand fill sets `fg.onBrand` itself.
- **OS imitations no longer read `fg.onBrand`.** The text an OS imitation draws on its own fills (the macOS menu highlight, the red badge, the Windows close button, a tray menu's hovered row, the lock and home screens) reads the new token `os.onFill`, and the danger swipe and toast's error mark read `danger.fg`, so they stay white whatever `fg.onBrand` is.
- **Light-scheme chart and data colours hold 3:1 on the card** (WCAG 1.4.11, M42), each darkened in OKLCH on its own hue: `chart.series2` #d67b04, `series4` #0aa57f, `series6` #b78c01, `series7` #3b95f0, `chart.previous` #7b94b0 (and #506f9b in dark), `chart.other` charcoal.450, `data.positive` #02a860, `data.warning` #d77c03. `chart.track` is a ground, not a mark, and keeps its value.
- **24px pointer targets on web and desktop** (WCAG 2.5.8; M10, M50, L53): `control.hIconSm` is 24 on the desktop (was 20; IconButton `sm`, Toast's close, ProgressBar's header) and `chip.removeSize` is 24 on web and desktop (was 20). The `checkbox` recipe's root is at least `control.hit` square, and `notification-item`'s `rowAction` at least `control.hit` tall, on web and desktop (`neutral` had these; they moved into the schema).
- **`defineTheme` is stricter** (H10, L73). It rejects a value holding a control character (a newline, tab or carriage return), `@`, `!`, or a function that loads a resource (`url(`, `image(`, `image-set(`, `-webkit-image-set(`, `src(`, `element(`, `cross-fade(`); a brand `soft`, `softHover`, `onSoft` or `tint` must be a colour (hex, `rgb()` or `hsl()`); and `resolveTokens` for the phone throws on a theme that gives a size the phone reads as a number in `rem`, `em`, `%` (other than `50%`) or `calc()`. A theme that passed before and holds one of these now throws when it is built.
- **`useControllable(value, onChange)`: a value left out (`undefined`) keeps the component's own state** even when the handler is passed, as its comment always said; only the value and the handler together make it controlled. Every component with a changeable prop follows (see the kits' changelogs). An array or plain-object value is compared by its items when deciding whether the caller passed a new one, so an inline `selected={["a"]}` or `sort={{ … }}` without its handler no longer resets the person's change on every parent render.
- **`fmt` prints what it is given more strictly.**
  - The `date`, `month` and `day` formats take an ISO string as well as a Date or a timestamp, and print `unavailable` for anything that is not a date instead of throwing `Invalid time value`. A date-only string (`"2026-03-01"`) is a calendar day: it prints as that day in every zone, so a Table cell no longer shows Feb 28 west of UTC and the server and the browser agree; a full date-time is still the instant it names, in `timeZone` or the viewer's zone.
  - `currency` honours `digits` (`{ type: "currency", digits: 2 }` prints `$19.99`); the default stays whole units.
  - Text a number format cannot read (`"abc"`, `""`) prints `unavailable` instead of `NaN`. `points` takes its sign from the rounded number (no `-0.0 pts`), and a negative `duration` is signed once (`-2m 30s`).
  - `whenOf` now lives in `format.ts` (still exported from `@antfabric/ui-core/chart`) and returns `undefined` for an invalid Date, so a Table sorts it last.
- **`summarizeGauge` with a percent format prints each value as its share of `max`** (58 of 100 is 58%), through the new `meterShown(value, max, format)` that `meterReading` also uses.
- **`summarize`:** numeric text (`"120"`) counts as its number, `NaN` and other text are gaps, and a series from 0 says the direction it went (0 to -5 "fell", not "rose").
- **`chartTable` keeps a data field named `key`:** it returns `rowKey`, the field the rows are named by (`key`, or `_key` when the data has a `key`). Pass it to the Table.
- **Strings.**
  - `in-app-banner`: `open` and `openIn` give way to `titleIn`, `withBody`, `leadBody` and `toOpen` (with the common `withDetail`). A product that overrode `open` or `openIn` moves its text to these.
  - `connection-banner.tryNowLabel` and `update-banner.installLabel`, `restartLabel` and `retryLabel` are now descriptions, not names (their doc comments say so; the English text is unchanged; L16, L18).
  - AttachmentCard's `removePreview` is read by the phone too (it drew no Remove preview before). `workspace-switcher.newMessages` is read by both kits now.
- **Icons in items.** An item's `icon` (`MenuItem`, `NavItem`, `ActionItem`, `IconActionItem`) is an `IconName`: a lucide name or the icon component. Code that reads `icon` as a string narrows it first (H13).

### Added

- `usePending(answer)` (re-exported by both kits): `const { pending, run } = usePending([status, error])`, then `run(onRetry)`. `run` sets `pending` and calls the handler; pending clears when the promise the handler returns settles (either way) or when a value in `answer` changes, compared as `useControllable` compares (a re-render with equal props is not an answer). A press while pending does nothing, and with no handler nothing is pending. The kits use it so a component never shows the result of a request before the app confirms it (S2). MIGRATION.md, "1.0 → 1.1: the app drives the state".
- Types `IconComponent` and `IconName` (H13).
- Token `os.onFill` (white in both themes), see Changed.
- `rowIds(shown, rows, rowKey)`: a row without the field is named by its index in `rows`. `meterShown(value, max, format)`. `meterIcon`, Meter's state icon, shared with GaugeChart (M45).
- `SERIES_MARKS` entries carry a `texture` (`MarkTexture`), drawn with `texturePath` and `TEXTURE`; `radarPoint` places a value on the phone's radar (M46).
- `segmentsOf` and `goalsOf` give each item a `key` (`keysOf`: the label, then `label#2` for a repeat). `summarizeSegments` and `totalOf` take segments without one (L66).
- `moved` takes a `locale`, so a spoken change matches the printed one (`11,3 %`; L62).
- `exceptZero` and `shortNumber` are exported: where `Intl.NumberFormat` lacks `signDisplay` or `notation: "compact"` (Hermes may), the signed percent and the compact formats fall back to them, probed once. `points` no longer needs either option (L59).
- Strings: `mobile-header.online` ("Back online", said when the phone header's connection line goes away; a product that overrides the header's strings may add it; L55), `tab-bar.show` ("Show tabs", the squeezed TabBar disc's name when no tab is open; M33), `avatar.labelAgent`, `sidebar-item` `agent` and the presence words, `nav-rail` `profileWithPresence` and the presence words, an empty `popover` group so the phone's Popover takes `strings` for its backdrop's name (`common`'s `close`), and the `in-app-banner` keys above.
- Recipes: AttachmentCard has a `chipOpen` part (the ready staged chip's open target: gap, radius and its focus ring), which `styles.chipOpen` reaches in both kits. `tab-bar` `action` and `os-notification` `action` gain a `disabled` state (`opacity.disabled`).
- `usePlatform().shortcutOs` is the web kit's (see `@antfabric/ui-react`); `formatShortcut(keys, "browser")` still reads as Ctrl, since a server render cannot know the visitor's machine (L73).

### Fixed

State
- `useControllable` compares an array or plain-object value by its items (see Changed).

Packaging
- The types resolve under `moduleResolution: node16` and `nodenext`: the `.d.ts` files' relative imports name their `.js` (H11).
- Each `.js` file ships with its source map (L72).
- Core carries no `"use client"`. Under the `react-server` condition `./dtcg` and `./antfabric` load; the root and `./chart` do not yet (they call `createContext` and import `useState` when they load), so a Next.js layout builds its theme in a `"use client"` file (CONSUMING.md section 3).

Keyboard and focus
- `formatShortcut` reads the plus key: `"Mod++"` (or `"Shift+Plus"`) is `⌘+` on a Mac and `Ctrl+Plus` elsewhere. Before, it threw on the Mac, which crashed the render of any menu item or button with that shortcut (M52).
- `kitCss`: `[data-af-scroll]:focus{outline:none}`, so a keyboard-reached scroll region keeps the forced-colours outline. It also documents that a field's outline is taken off by `[data-af-input]:focus`, never inline, so the forced-colours outline reaches a focused field (H15).

Theming and contrast
- `pnpm check tokens` measures contrast for `antfabric`, `neutral` and two brand probes in both schemes; `reports/generic.json` `contrastTodo` lists the six pairs that still fall short (brand hover and pressed under ink, the translucent focus halo).

Data and text
- `niceScale`: a small range at a large magnitude (near 1e12 to 1e16) no longer loops forever or repeats ticks: the step is never finer than the 12 significant digits a tick is rounded to. A side that is `NaN` or infinite takes the other's value, a reversed domain is turned round, and a `count` that is not above zero is 4 (at most 1,000).
- `initials` keeps the first character whole as a person sees it (`Intl.Segmenter`, or `Array.from` where there is none): `"🦊 Fox"` is `🦊F`, a ZWJ family or a flag stays one glyph. Before, an emoji was cut in half and drew `�` (L39).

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

## 1.0.0 (internal registry)

### Major Changes

- 1.0: the kit is a generic base. With no theme every component draws `themes.neutral`; AntFabric's look is `themes.antfabric`, passed once as `theme` on `AntFabricRoot` or `ThemeProvider`. Light or dark is `scheme` (`Theme` is now the theme object; `brand` is part of a theme made with `defineTheme`). Every component takes `styles` (per part) and `strings` (the text the kit draws), and both roots take `strings` and `locale`. Containers take children instead of `content`. App chrome is `./shell` and the conversation is `./chat`, on both kits. One set of names across all 85 components: a changed value is `on<Prop>Change` (`onChange` is gone), an item is named by `key`, open or closed is `expanded`. `AppBadge` takes your product's `mark`; core no longer exports `ANTFABRIC_MARK`. `ProjectMoveCard` is removed.

  This breaks every consumer once, on purpose. `MIGRATION.md` has the short path (install 1.0, run the codemod `pnpm migrate:1`, keep AntFabric's look with `themes.antfabric`), and every break by area.

### Changed (P4 KPI figures)

- **MetricValue, Delta, Sparkline, SparkBars, Meter and ProgressRing** are drawn from specs (`metric-value`, `metric-value-unit`, `delta`, `-icon`, `-value`, `sparkline`, `spark-bars`, `meter`, `-head`, `-label`, `-value`, `-track`, `-fill`, `-icon`, `progress-ring`, `-center` slots) with the same look and the same markup, names and spoken text. `styles` is `classNames` (by slot); `className` is the root. Sizes are steps of the 4px scale, not px: Sparkline and SparkBars `width` and `height` (`"30"` is 120, `"8"` is 32; SparkBars `"24"` and `"9"`), ProgressRing `size` (`"14"` is 56; left out it is the kit's 56, or 48 on the phone). A card or tile that measures a trend itself (KpiCard, StatTile, DataTable) draws it in pixels through `SparklineAt` and `SparkBarsAt`, which stay internal until those components are converted.

