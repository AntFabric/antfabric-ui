# @antfabric/ui-react-native

## 2.12.0

A minor release: a menu button at the start of `MobileHeader`, and a `Sheet` that slides in from the left or the right edge, so a phone app can have a navigation drawer.

### Added

- **`MobileHeader` `leadingAction`**: one `IconActionItem` drawn as a 40pt ghost button before the large title of a `main` header, at the start edge (`mobile-header-leading` holds it and the title). A press calls `onAction` with it, as an action's does. Left out, the header draws exactly what it drew. A `pushed` header's start stays its back control. Register the icon you pass (`registerIcons({ Menu })`): the kit's registry holds only the icons it draws itself.
- **`SheetContent` `side="left"` and `side="right"`**: a panel the screen's height that slides in from that edge over the scrim, 320 wide and never more than five sixths of the screen (another width through `className`). The backdrop beside it, a drag towards its edge, Android's back, the screen reader's escape and the ✕ in its `SheetHeader` close it; it has no handle, its `SheetBody` takes the height the header and the footer leave, and it keeps the status bar's height clear above its content and the home indicator's under it (a taller top inset: pad it through `style`). It appears and goes without the slide under Reduce Motion. Under a right-to-left layout (`I18nManager`) the edges mirror, as React Native's rows do.

### Changed (behaviour)

- **`SheetContent` `side`** was accepted and ignored on the phone, which always drew the bottom sheet. `left` and `right` now draw the side panel. Left out, `bottom` and `top` still draw the bottom sheet. An app that shares one `<SheetContent side="right">` between the web and the phone and wants the bottom sheet on the phone leaves `side` out there.

## 2.11.0

A minor release: suggestion lists in groups with a heading each, a workspace's own emoji as pictures in the EmojiPicker, reaction pills and RichText, a file's own picture on AttachmentCard, pinch to zoom in FileViewer on iOS, skin tones chosen on the emoji itself in the EmojiPicker, and a row header for Table, as on the web; the Formatting button passes the selection. A staged file that failed to upload now holds Send, and a Sheet or Drawer taller than the screen keeps its header on screen. The Composer keeps its text field on the phone (rich formatting is web and desktop only; the Formatting button is the phone's way).

### Added

- **`ComposerSuggestion.group`**: consecutive rows with the same `group` share one heading, each run announced as a group; with any `group`, the single heading is not drawn.
- **Custom emoji pictures**: `EmojiItem.image` in the EmojiPicker (`emoji-picker-emoji-image`), a reaction's `image` in `ReactionPill`, and `RichText` `emoji` drawing a known `:name:` as its picture inside the paragraph (the body's size, so it sits on the line). Pass PNG, GIF or WebP: React Native's `Image` does not draw SVG.
- **`FileViewer` `zoomable`** (default `false`, which draws exactly what it drew): on iOS the image pinches to zoom, from fitted to 400%, and is dragged while zoomed (React Native's ScrollView zoom; no new dependency); another file, or closing, starts fitted. Android's ScrollView has no zoom, so there the image stays fitted. The phone draws no zoom buttons, and **`FileViewerSlot`** is unchanged. A video still shows the no-preview state with Download on the phone: React Native has no video view and the kit adds no native player, so `FileViewerFile.poster` is not drawn there.
- **`AttachmentCard` `thumbnail`** (default `""`, which draws exactly what it drew), as on the web: a ready file's own picture in the image card's frame, with the family's glyph on its corner and the size and type under the name ("184 MB · MP4"). The press keeps the file card's name (`fileOpenPhone`). A video's poster adds the play disc on a scrim and `duration` on its corner, and its press is named "Play {name}, {duration}" (`playName`). A file still uploading, paused or failed, a picture that will not load, and the staged chip draw as before; `downloadable` stays web and desktop only. **`Message`** forwards `Attachment.thumbnail`. Pass PNG, JPEG or WebP: `Image` does not draw SVG.
- **Skin tones on the emoji** (`EmojiPicker`), as on the web: an emoji that comes in tones carries the corner mark (`emoji-picker-tone-mark`, hidden from VoiceOver and TalkBack) and is named for it ("thumbs up, has skin tones"). A long press on it, or its "Skin tone" accessibility action, opens its tones over the panel: a strip of the emoji in each tone, above it or below it where there is no room, the current one chosen (`emoji-picker-tones`, `emoji-picker-tones-option`; a radio group named by `skinTonesFor`, modal to VoiceOver). A tap on a tone calls `onSkinToneChange`, then `onEmojiSelect` with the emoji in it; a tap outside, Android's back or the escape gesture closes it. It pops in, and appears without motion under Reduce Motion. Holding and sliding onto a tone is not offered on the phone (the list scrolls under a moving finger): a tone is a second tap.
- **`EmojiPicker` `classNames`** (with the type **`EmojiPickerSlot`**), as on the web.
- **`Composer` `onFormatting(selection)`**: the Formatting button passes the field's selection, a **`ComposerSelection`** (`start` and `end` as offsets into `value`, and `text`, the words between), so an app can format the words the person selected and put the selection back through `fieldRef` (`setSelection`). A handler that takes no argument still works.
- **`TableHead` `scope`** (the type **`TableHeadScope`**), as on the web: `scope="row"` draws the body cell's look and has the `rowheader` role. React Native has no scope attribute, so `colgroup` and `rowgroup` draw and read as a column header.
- **`Attachment.error` and `Attachment.retryable`**, as on the web: the Composer and `Message` pass a file's own reason to its card (the staged chip shows it in place of "Didn't upload"), and offer Retry only when the app retries and the file is not `retryable: false`.

### Changed (look)

- **`EmojiPicker`**: each emoji that comes in skin tones now draws its corner mark. Nothing else moves.

### Deprecated

- **`useTheme().t.<key>`** for each theme key nothing reads since 2.0 (core's 2.11.0 notes) is `@deprecated`, naming what replaces it.

### Fixed

- **`FileViewer`**: its Buttons now centre on the cross axis: the header's buttons sit on the row's centre line, and the no-preview Download sits under the centred words.
- **`NotificationItem`**: Clear (the swipe action and the accessibility action) is offered only when `onClear` is passed, a full swipe clears only with it, and a row with nothing to offer (read, no `onClear`) no longer swipes open. Mark read is unchanged.
- **`Composer`**: a staged file with `status: "failed"` holds Send, as an upload does: a tap sends nothing, keeps the draft and says why, and the line under the box reads "Remove or retry the file that couldn't upload" ("Remove the file that couldn't upload" when none can be retried). Before, the message went without the file.
- **`AttachmentCard`**: Retry is drawn only with a handler (`onRetry` or `onStatusChange`); it was drawn on every failed card and did nothing without one.
- **`Sheet` and `Drawer` with content taller than the screen**: the panel now shrinks to the room under the screen's top padding and its body scrolls, so the header and footer stay on screen; before, the header was pushed above the top. A `tall` drawer and a short sheet draw as before.

## 2.10.0

A minor release: the full emoji set in the EmojiPicker and the Composer's `:` suggestions, as on the web, named spacing classes and gaps, and FileViewer's detailed header. One type change may need a line in an app: `ComposerTrigger` gains `":"` (below).

### Changed (types)

- **`ComposerTrigger` is now `"@" | "/" | ":"`**, so `onSuggestionQueryChange` and `onSuggestionSelect` can be called with `":"`. A handler typed for the old union no longer type-checks: `(trigger: "@" | "/" | null, query: string) => …` and `(item, trigger: "@" | "/") => …` are TypeScript errors against the new props. Type the parameter as `ComposerTrigger` (exported from this package) and handle or ignore `":"`. At run time `onSuggestionQueryChange` is now also called with `":"` while someone types a word such as `:smi`, so a handler that treats every trigger other than `"@"` as `"/"` should check for `":"`; an app that passes no rows for it opens no list, and `replaceShortcodes` replaces nothing without rows. This is the only change in 2.10.0 an app may have to make.

### Added

- **`FileViewer` `detailed`** (default `false`, which draws exactly what it drew): draws the file's icon tile before its name and the `noPreviewHint` hint under the no-preview text, as on the web. The labelled Download and the divider are not drawn on the phone: the sheet's header is narrow, and the no-preview state already has a labelled Download. **`FileViewerFile.fileType`** names the family; left out, it is read from `type`.
- **Named spacing classes** (`gap-sm`, `px-md`, `p-2xs`) through Uniwind, with their values from `ThemeProvider` (`semanticVars`), and merged with the kit's own classes as on the web.
- **`Stack`, `Row` and `Grid` take named gaps**, as on the web (`gap="sm"`). The phone `Grid` reads a named step from the theme (`space.<step>`) to work out how many `minColumn` columns fit.
- **`ThemeProvider`** warns once in development when its theme carries `vars` (core's `defineTheme({ vars })`), which the phone does not read yet.
- **`EmojiPicker` `emojis` as a loader**, **`EmojiPickerLoading`**, **`EmojiPickerSkinTone`** (an accessible radio group; `skinTone` is controllable with **`onSkinToneChange`**), **`EmojiPickerPreview`** (the emoji last pressed down on, else the first listed; hidden from VoiceOver and TalkBack) and shortcode search, as on the web.
- **`Composer` takes `:` as a suggestion trigger** and **`replaceShortcodes`** (default `true`), as on the web: `:` and two characters report `onSuggestionQueryChange(":", query)`, an emoji row draws its glyph (`composer-suggestion-emoji`, hidden from VoiceOver and TalkBack) and a pick puts the glyph in with no space after it; the closing `:` of a `:code:` the rows hold puts its glyph in. The phone has no Backspace undo for it, and React Native reports no IME composition.
- **`emojiVersion`**: not given, the phone takes a conservative guess from the `ThemeProvider`'s `os` and `osVersion` (`osEmojiVersion` in core), so the full set shows no box for an emoji the OS's font lacks. Pass it to override.

`AttachmentCard`'s new `downloadable` option (and `Attachment.downloadable`) is web and desktop only and changes nothing on the phone: pressing an image opens the viewer, which has Download.

### Changed

- **The list is a virtualised `FlatList`** of headings and rows of eight (it was a `ScrollView` of every emoji), so only the rows near the view are mounted; a category scrolls to its heading's row, and the bar lights the section on show. The sheet, the scrim, Back, the escape gesture, keyboard avoidance, Liquid Glass, right-to-left and the result-count announcement are unchanged. Each section's heading is now a header row rather than the name of a group around its grid.
- **The category bar scrolls sideways** when its buttons are wider than the panel (the full set's ten); a short bar spreads across it as before.

## 2.9.0

No change to the phone's API. `ScrollArea`'s new `scrollbar` option is web and desktop only: the ScrollView already draws the system's scrollbars.

## 2.8.0

### Added

- **`Message` `addReaction`** takes `MessageAddReaction` (`boolean | "always"`), as on the web. A phone has no hover, so `true` and `"always"` both draw the add pill whenever the message has reactions, as before.
- **`AttachmentCard` `badgeIcon`** and **`Attachment.badgeIcon`** are accepted, as on the web. The phone's badge already draws the family's icon, so it draws the same either way; its icons now come from core's `attachmentGlyph` (unchanged).
- **`Composer` suggestion faces** (`ComposerSuggestion.person`, the `composer-suggestion-avatar` part) and **`suggestionHeading`** (the `composer-suggestions-heading` part, hidden from VoiceOver and TalkBack), as on the web. `onAttach` keeps its signature: the phone's attach sheet has no anchor.

### Fixed

- **`Composer` suggestions after Android's back**: the Mention and Commands buttons open the list again, and a new `@` or `/` typed where a closed word was opens it, as on the web.

## 2.7.0

### Added

- **`Composer` tool group**, as on the web (the formatting toggle joins the group on the phone). `keyHint` and `keyHintPlacement` are web and desktop only: the phone draws no key hint.
- **`Avatar`** initials read `color.text.onIdentity` (white by default).

## 2.6.0

### Fixed

- **`Composer` sends staged files with no text**, as on the web.

## 2.5.0

### Added

- **`InlineEdit`**: words that become a field when pressed, the same props as on the web. Done (or leaving the field) saves; Android's back puts the words back.
- **`Composer` suggestions**: `suggestions`, `onSuggestionQueryChange` and `onSuggestionSelect`, as on the web. The list is drawn above the bar; a tap picks a row and Android's back closes it for that word.
- **`RichText` `highlight` and `highlightCurrent`**, and **`Badge variant="danger"`**, as on the web.

FindBar is web and desktop only: the phone opens its own search.

## 2.4.0

### Added

- **`SidePanel`**: drawn as a full-height sheet on the phone, with the same props; its `footer` sits above the home inset and lifts with the keyboard.
- **`FileViewer`**: previews images in the Dialog's sheet; other types show "No preview for this file" with Download (http and https only, through `Linking`).
- **`Composer` `onEmptySave()`**, as on the web (the Save press in editing mode).

## 2.3.0

### Added

- **`Composer` `fieldRef`**: a ref to the `TextInput`, as on the web. `onCommands()` is unchanged on the phone.

## 2.2.0

### Added

- **`RichText`** (`./chat`): the same component and props as on the web, drawn with React Native text; links open through `Linking`. On the phone, Message keeps its words in one accessible element, so links and mentions inside a message body are not separate stops.

## 2.1.0

No change to the phone kit: it is released with `@antfabric/ui-core` and `@antfabric/ui-react` 2.1.0 (the app-shell design for web and desktop), so all three stay on one version. Its Sidebar draws as it did.

## 2.0.0

**A major release: one break, made once.** Every component is rebuilt on standard parts with the standard names: Radix on the web and the desktop, vendored rn-primitives on the phone, styled by one spec of Tailwind v4 classes per component (Uniwind 1.14 on the phone) over the same tokens, so AntFabric's look and `neutral` draw what 1.2 drew. There is no compatibility layer: **[`MIGRATION-2.0.md`](../../MIGRATION-2.0.md) lists every break and what to write instead**, with a checklist.

In this package: the same parts and names as the web, drawn through Uniwind (`uniwind` 1.14.0 is a required peer, with its Metro plugin and a `global.css` that imports core's `theme.css` and `native.css`); a press stays `onPress()`; `ThemeProvider portalHost` draws overlays full screen; `useRecipe`, `PartStyles` and the old token keys on `t` are removed.

The sections below are the record of each change, in the order it landed.

### Added

- **`Text` takes `caps`**: capitals with the caps role's letter spacing (`uppercase tracking-caps`), for a section label. The words stay as written, so a screen reader reads them as words.

### Changed (vocabulary renames)

- **`ApprovalItem` `deciding` is `loading`.**
- **`QuestionPanel` `sending` is `loading`.**
- **`Composer` `uploading` is `attachmentsLoading`.**
- **`ProgressRing`, `Sparkline` and `SparkBars` `tone="negative"` is `"danger"`.** (`Toast`'s `variant` is already `"danger"`, no `"error"`.)
### Removed (the 1.1 and 1.2 token names)
- **`t` has no renamed token names any more** (`t.fg.muted` is `t.color.text.muted`, and the rest of `@antfabric/ui-core/renames.json`). Run `npx af-tokens-codemod <dir>` to rewrite an app.
### Removed (the 1.2 recipe engine)
- **`useRecipe`, `PartStyles` and `partStyle` are gone**, with `lib/recipe.ts`, the `RecipeId` type and the `styles` prop they served (and core's `defineTheme({ recipes })`, `ThemeRecipes`, `recipes` and `defineRecipe`). A theme restyles through its semantic roles and tokens, a product per part through `className` / `classNames`. `TEMPLATE.tsx` (a 1.2 recipe component) is removed: start from Button and `AUTHORING.md`.

### Changed (wave 3: AvatarStack, ThinkingIndicator, AgentSteps)

- **AvatarStack takes `onPress()`**: the stack becomes one button (a 44pt target, dimmed while pressed) named by the count. Left out, it is a plain group. Fab's `onPress()` is unchanged (the web's is `onClick`).
- **ThinkingIndicator takes `state="done"` and `elapsed`**; **AgentSteps takes `summary`** (with `expanded` / `onExpandedChange`), as on the web.

### Changed (P4 notifications: OsNotification)

- **OsNotification** (from `./shell`) is drawn from the phone's sheet (`osNotificationSheet`) through Uniwind and `data-slot`: `styles` is `classNames` (by slot), `className` is the root; it takes `os` (`"ios" | "android"`; left out, the phone's own). Its look is unchanged.

### Changed (P4 notifications: AppBadge, PermissionPrompt, NotificationSchedule)

- **AppBadge** (from `./shell`), **PermissionPrompt** and **NotificationSchedule** are drawn from the web's specs (and the phone's sheets, `permissionPromptSheet`, `notificationScheduleSheet`) through Uniwind and `data-slot`: `styles` is `classNames` (by slot), `className` is the root. Their look is unchanged.
- **AppBadge takes `os`** (`"ios" | "android"`; left out, the phone's own).
- **NotificationSchedule `onPause(key, custom?)`**: the Custom picker's Pause passes `{ date, time }`.

- **InAppBanner** and **NotificationItem** are drawn from the phone's sheets (`inAppBannerPhone`, `notificationItemSheet`) through Uniwind and `data-slot`: `styles` is `classNames` (by slot), `className` is the root. Their look is unchanged.

- `Button` and `AlertDialogAction` `variant="danger"` is `"destructive"`; an icon `Button`'s hit slop reaches 44pt across as well as down, as 1.2's IconButton did.

### Changed (P4 KPI composites)

- **KpiCard, StatTile, GaugeChart, GoalRings, MetricTabs and PeriodCompare** are 2.0 patterns on specs (`variants/data`): `styles` is `classNames` (by slot, e.g. `kpi-card-trend`, `gauge-chart-ring`), `className` and native props are on the root, which is the Card (KpiCard and StatTile are the labelled group; a passed `id` and `aria-label` name it). The four charts are `ChartChrome` compositions (`bare`, `error`, `headingLevel`); MetricTabs' tabs are the vendored rn-primitives Tabs.
- **Sizes are steps of the scale**: GaugeChart `size` ("70" is 280), GoalRings `size` (new, "47" is 188), PeriodCompare and MetricTabs `height` ("50" is 200, "55" is 220). Sparkline and SparkBars take `width="full"` (the box they sit in, measured) and the steps 6.5, 8.5, 9.5, 21 and 23.
- **`SparklineAt` and `SparkBarsAt` are gone**: KpiCard and StatTile draw their trends with the leaves, and DataTable's trend cell is a `Sparkline` (`width="21" height="6.5"`).

### Changed (P4 ComboChart, RadarChart, Breakdown, Pagination)

- **ComboChart, RadarChart and Breakdown** are Card compositions on the chart vocabulary (`ChartChrome` around a `Chart`), as BarChart and LineChart are: `styles` is `classNames` (by slot, e.g. `combo-chart-plot`), `className` is the Card; `height` is a step of the 4px scale (`"65"`, not `260`; a new `"75"` step), and `bare`, `error` and `config` (not Breakdown) are new. Breakdown's list is a key like DonutChart's (`breakdown-part`, `-swatch`, `-label`, `-value`, `-share`).
- **Pagination** is a pattern: `styles` is `classNames` (`pagination-summary`, `-pages`, `-gap`, `-item`, `-choice`), `className` is the root. The phone summary may shrink (a long or translated text wraps in its own line); the row still wraps, so it does not collapse beside a wide pager.

### Changed (P4 Composer)

- **Composer** is drawn from the same spec through Uniwind: `styles` is `classNames` (by slot), `className` is the root. New: `streaming` and `onStop` (Send becomes Stop), `size="hero"` with a `footer`, `inline` (one row). Same look as 1.2.

### Added (P4 data: the chart vocabulary)

- **Chart** (new, from `./data`): `Chart` (also `ChartContainer`; `config`, `height` a step of the 4px scale, `label`, `loading`, `empty`, `error`, `interactive`, children as a function of the measured size), `ChartTooltipContent` (for gifted-charts' `renderTooltip` and `pointerLabelComponent`), `ChartLegendContent` and `useChart()` (the config's plain colours for gifted-charts).

### Changed (P4 KPI figures)

- **MetricValue, Delta, Sparkline, SparkBars, Meter and ProgressRing** are drawn from specs (`metric-value`, `metric-value-unit`, `delta`, `-icon`, `-value`, `sparkline`, `spark-bars`, `meter`, `-head`, `-label`, `-value`, `-track`, `-fill`, `-icon`, `progress-ring`, `-center` slots) with the same look and the same markup, names and spoken text. `styles` is `classNames` (by slot); `className` is the root. Sizes are steps of the 4px scale, not px: Sparkline and SparkBars `width` and `height` (`"30"` is 120, `"8"` is 32; SparkBars `"24"` and `"9"`), ProgressRing `size` (`"14"` is 56; left out it is the kit's 56, or 48 on the phone). A card or tile that measures a trend itself (KpiCard, StatTile, DataTable) draws it in pixels through `SparklineAt` and `SparkBarsAt`, which stay internal until those components are converted.

### Changed (P4 data)

- **BarChart, LineChart, DonutChart** are drawn from the vocabulary and a Card composition (DonutChart's `size` a step of the 4px scale, `"50"` is 200pt); `height` is a step of the 4px scale (`"60"` is 240pt), not points. New: `bare`, `error`, `classNames`, `className`. `styles` is gone.
- **Removed from `./data`:** `ChartFrame`, `Legend` and the card `ChartTooltip` (now `ChartContainer`, `ChartLegendContent` and `ChartTooltipContent`).
### Changed (P4 IconButton and SearchField)
- **`IconButton` is removed: it is `Button` with `size="icon"`** (`icon`: 40pt, `icon-sm`: 32pt, both with the 44pt hit slop and the 0.92 press scale; `icon-lg` is new). `<IconButton icon="x" label="Close" onPress={…} />` is `<Button size="icon" variant="ghost" accessibilityLabel="Close" onPress={…}><Icon name="x" /></Button>`. `solid` is `variant="primary"`, `outline` is `secondary`, `soft` is `ghost` with `className="bg-muted text-foreground"` (a Button's className ink now reaches its label and icons), `active` / `toggle` is `aria-pressed` (`accessibilityState.selected`), `badge` / `dot` is a `<Badge>` child and the face an `<Avatar decorative className="size-full">`. A Button takes `data-slot` to name the part it is in a pattern.
- **SearchField is a pattern drawn from the 2.0 parts** with the same look: `busy` is `loading` and `styles` is `classNames` by `data-slot` (`className` is the box).

### Added (P3 layout and display)

- **Carousel** (new): `Carousel` (`orientation`, `opts` with `startIndex` and `loop`, `onSlideChange`), `CarouselContent` (a paging `FlatList`), `CarouselItem`, `CarouselPrevious` and `CarouselNext`, drawn from the shared spec. Each change of slide is said through VoiceOver and TalkBack; with reduced motion it jumps. Resizable has no phone counterpart (a phone has no pointer to drag with).
### Added (EmojiPicker)
- **EmojiPicker** (new; owner decision, 27 November 2026): the same parts and props as the web (`EmojiPicker`, `EmojiPickerSearch`, `EmojiPickerCategories`, `EmojiPickerList`, `EmojiPickerEmpty`) and the panel 1.2's ContextMenu drew under its reactions (a pill search field, sections under their headings, 260pt, a hairline edge), now its own component with a category bar, scrolling, skin tone and the app's own recents and set. With `open` (and `onOpenChange`, `title`) it is a bottom sheet in the overlay host over a scrim (in place without a host): Liquid Glass on iOS 26, Android's back, the grabber and the escape gesture dismiss it, its search rises above the keyboard. The emoji glyph is the h1 role (28pt; 1.2 drew 26) and each emoji is a 44pt button.
### Changed (P4 shell: Sidebar parts)
- **Sidebar parts** (`@antfabric/ui-react-native/shell`), replacing 1.2's SidebarItem and SidebarSection internals: `Sidebar`, `SidebarGroup` (`label`, `divided`, `expanded` / `onExpandedChange`), `SidebarGroupHeader`, `SidebarGroupLabel` (`icon`, `unread`, `onLongPress`; the chevron turns, still under reduced motion), `SidebarGroupAction`, `SidebarGroupContent` (`peek`), `SidebarGroupEmpty`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` (`glyph`, `icon`, `isActive`, `unread`, `muted`, `size`, `twoLines`, `onLongPress`, `asChild`), `SidebarMenuBody`, `SidebarMenuLine`, `SidebarMenuSpacer`, `SidebarMenuLabel`, `SidebarMenuPreview`, `SidebarMenuBadge`, `SidebarMenuSub`, `SidebarMenuSubItem` and `SidebarMenuSubButton`. One spec, `sidebarSpec`, for both kits.
- **`SidebarItem` and `SidebarSection` stay as patterns** built from the parts, with every 1.2 prop and behaviour (long press and its accessibility action, the typing line, the chevron's turn). They lose `styles` for `classNames`. New: a section's `footer` row, nested `items` under a row, and a row's `mark` and `children`.
### Changed (P3 data: Table)
- **Table is the standard parts, and 1.2's data-driven Table is `DataTable`** (both from `@antfabric/ui-react-native/data`). `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableCaption`, `TableRow` (`selected`), `TableHead` (`align`, and `sort` / `onSortChange` / `firstDirection` for a sort button) and `TableCell` (`align`) are plain views in a column and a row (the phone has no grid). `DataTable` is the card per row with the sort bar, selection, paging, the details button (`expanded`), `renderCell` and `renderActions`, drawn from the same classes through Uniwind, with `classNames` (by the web's slot names) in place of `styles`. The strings key `table` is `data-table`.
- **DataTable groups its rows** (`groupBy`, `renderGroup`; Core adds `groupRows` and the string `groupCount`.

### Changed (P3 overlays 3)

- **ContextMenu is parts**, on the vendored rn-primitives context-menu: a long-press on `ContextMenuTrigger` opens a bottom sheet (`ContextMenuContent`, `title`) drawn into the portal host over a scrim, or in place when there is none. The rows are DropdownMenu's, plus `ContextMenuReactions`, `ContextMenuReaction` and `ContextMenuReactionMore` (`onPress`). The phone's built-in emoji panel (`picking`, the search field and its eight emoji) is gone: the + calls `onPress` and the app opens its own picker. The sheet is a plain card for now (1.2 drew Liquid Glass). The vendored primitive takes `open` / `defaultOpen` and no longer asks the web for a hardware back button.

### Added (P1)

- `clsx` 2.1.1 and `tailwind-merge` 3.7.0 as dependencies, for `cn()` in `src/lib/utils.ts` (tailwind-merge extended with core's `twMergeConfig`, which Uniwind needs because it orders conflicting classes by the stylesheet, not the string). Internal for now: no component uses it and it is not exported.

### Changed (P3 display 3b: Toast and Toaster)

- **Toast is parts**, the web's names: `Toast` (`variant`: `success | danger | info`, `dismissed`, `duration`, `onDismiss`), `ToastTitle`, `ToastDescription` (new), `ToastAction` (`onPress`). The whole toast is still the dismiss target, Undo its own tap and an accessibility action, and the pill's chip colour parsing is gone (the chips are the inverse wash). **`ToastRegion` is `Toaster`.**
### Added (P3 forms 3b: Calendar and DatePicker)
- **Calendar** (new), the web's props and names: the kit's own month grid of Pressables (44pt days, each a button named by its full date, a button each way to change month), no calendar library. `Intl` supplies the names and the week's first day (with a region fallback where Hermes has no week data).
- **DatePicker** (new, parts), the web's names: `DatePicker`, `DatePickerTrigger`, `DatePickerContent`, `DatePickerPresets`. The hosted bottom sheet of Select holding the Calendar and the presets.

### Added (P3 forms 3a: Combobox and InputOTP)

- **Combobox** (new, parts), the web's names: `Combobox` (`value`, `open`, `inputValue`, `multiple`, `shouldFilter`), `ComboboxTrigger`, `ComboboxValue`, `ComboboxContent`, `ComboboxInput`, `ComboboxList`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxSeparator`, `ComboboxItem`, `ComboboxItemDescription`. The hosted bottom sheet of Select with a search field at the top; the rows narrow as you type. `multiple` toggles rows and closes with Done.
- **InputOTP** (new, parts): `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`: one hidden `TextInput` over the drawn cells (the number pad, the SMS code offered above the keyboard).

### Changed (pilot: the phone pattern)

- **Uniwind is a required peer** (`uniwind` 1.14.0, exact). Button, Separator and Label draw the same spec as the web kit (`@antfabric/ui-core`'s `variantSpecs`) through Uniwind's `className`, on the vendored rn-primitives. An app adds Uniwind's Metro plugin and a CSS entry importing `@antfabric/ui-core/theme.css` and `native.css` (AUTHORING.md, section 11). What they draw is unchanged.
- **`ThemeProvider`** gives its subtree Uniwind's values for its theme, scheme and OS (`ScopedVariables`: the 2.0 names and the font files) and the scheme (`ScopedTheme`). No element is added.
- **`Icon` and `Spinner` inside a 2.0 part** take their size and ink from the part's classes (its slot's width, its text's colour), with the control's state.

### Changed (pilot: Dialog and AlertDialog on the phone)

- **Dialog and AlertDialog are parts, as on the web**: `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent` (`dismissible`, `keyboard`), `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogError`, `DialogFooter`, `DialogClose`; `AlertDialog` with `…Trigger/Portal/Overlay/Content/Header/Media/Title/Body/Description/Error/Footer/Cancel/Action`. Events are `onPress`.
- 1.2's bottom sheet is what they draw: the handle, the title row with its close button, the buttons stacked full width (the footer draws the action first and Cancel under it), a form's sheet lifted above the keyboard, Android's back closing it while `dismissible`. In the vendored `PortalHost` when `ThemeProvider portalHost` is set (full screen, a backdrop that closes it), in place otherwise.
- `AlertDialogAction`'s `onPress` may return a promise (it spins until it settles, then closes unless it resolved to `false`) or `false` (stays open); a refused promise returns it to idle.
- Removed: Dialog's `kind`, `title`, `subtitle`, `body`, `icon`, `tone`, `confirmLabel`, `cancelLabel`, `loading`, `error`, `modal`, `onConfirm`, `onCancel`, `styles`, and `DialogKind` / `DialogTone`. The `dialog.confirm` string is gone; `alert-dialog` has its own `keyboard`.

### Changed (overlays: Popover)

- **Popover is parts, on the vendored rn-primitives Popover**: `Popover` (`open` / `defaultOpen` / `onOpenChange`, `modal`), `PopoverTrigger`, `PopoverAnchor`, `PopoverPortal`, `PopoverContent` (`side`, `align`, `sideOffset`, `bare`, `accessibilityLabel`), `PopoverClose`. Events are `onPress`. In the vendored `PortalHost` when `ThemeProvider portalHost` is set (a transparent backdrop button closes it; the panel opens from its trigger's or its `PopoverAnchor`'s measured position), in place under its trigger otherwise. `side` is above or below (left and right fall back to below).
- Removed: `content`, `label`, `width`, `matchTrigger`, `showTrigger`, `triggerLabel`, `styles`. The vendored popover primitive no longer asks the web for a hardware back button.

### Changed (overlays: DropdownMenu, Drawer)

- **Menu is `DropdownMenu`, parts on the vendored rn-primitives dropdown-menu**, with the web's names and `onPress` for rows: `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuPortal`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuItemDescription`, `DropdownMenuShortcut`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`. With a `ThemeProvider portalHost` the panel renders into the host over a backdrop that closes it (placed from the trigger, flipped above where there is no room); without one it is drawn in place under its trigger. Rows are 44pt, 256pt panel, as 1.2.
- Removed: `Menu` and its props (see the web changelog).
- **Drawer keeps its Liquid Glass**: on iOS 26 (with expo-glass-effect, else the fallback material) the panel is a `GlassSurface` again, floated off the edges with the sheet's glass radius, as 1.2's BottomSheet drew it. The 2.0 Drawer had drawn a plain card.

## 1.2.0

### Changed

- **`t` uses the category-first token names**: `t.color.text.muted`, `t.size.control.md`, `t.font.size.body` (see `@antfabric/ui-core`'s changelog and `MIGRATION.md`, "1.1 → 1.2"). The old keys (`t.fg.muted`) are still there, marked `@deprecated`, until 2.0; `npx af-tokens-codemod <dir>` rewrites them. Nothing a component draws changed.

## 1.1.0

1.1.0 fixes the 1.0 component review (`reports/audit/2026-11-23-component-review.md`). It removes nothing, but several components change behaviour (see "Changed" below, and MIGRATION.md, "1.0 → 1.1"). Token changes (`fg.onBrand`, chart colours, `os.onFill`) are in `@antfabric/ui-core`'s changelog.

### Changed (behaviour)

**Controlled state**

- **A control given only its change handler keeps its own state:** `<Switch onCheckedChange={save} />` turns on, `<TextField onValueChange={save} />` keeps what is typed, `<Select onOpenChange={log} />` opens, `<Tabs onValueChange={log} />` moves. Before, the prop's default held it there forever. Fixed in every component with a changeable prop (Switch, Checkbox, RadioGroup, Select, TextField, SearchField, Chip, SegmentedControl, IconButton, Tabs, ListItem, Popover, Sheet, SwipeRow, Composer, Message, AttachmentCard, ReactionPill, ThreadSummary, ApprovalItem, QuestionPanel, ThinkingIndicator, UpdateBanner, NotificationSchedule, Pagination's `pageSize`, TabBar, SidebarSection, WorkspaceSwitcher). Passing the value with its handler is controlled, as before.
- An array or plain-object value passed without its handler (ContextMenu `picked`, Table `sort` or `selected`) is compared by its items, so re-rendering the parent with an equal inline value no longer undoes the person's change.

**The app drives the state** (S2, owner decision). A component never shows the result of a request before the app confirms it. A press shows a pending state on the pressed control (a spinner, `aria-busy`, no second press) and reports the request through its event; the outcome comes only from the props the app passes. Pending ends when the app passes a new value of the props named below, or when the promise the handler returns settles, so a request that fails and leaves the props as they were comes back on its own. Every such event may now return `void | Promise<unknown>`. MIGRATION.md, "1.0 → 1.1: the app drives the state".

- **Dialog:** the CTA spins until the app answers with a new `error` or `loading`, or by closing, or until `onConfirm`'s promise settles; a failure with the same `error` text as before needs the promise. Cancel, Close, Esc, the scrim and Android's back and the handle stay live while it spins, and under `loading` (they were dead, and stayed dead forever when the error text did not change).
- **SessionState:** Sign in or Unlock spins until the app passes `state` (waiting), `unlocked`, `error` or `offline`, or `onSignIn`'s / `onUnlock`'s promise settles. The card no longer turns to waiting, or shows the open lock, by itself: pass `state="waiting"` and `unlocked` when the platform layer says so.
- **UpdateBanner:** Check again spins until the app passes the next `stage` or `error`, or `onCheck`'s promise settles. The banner no longer moves `stage` itself, so a check that fails the same way again comes back. `onStageChange` keeps its name and still reports the stage asked for, but `stage` is no longer declared as changed by the banner (`changes: "stage"` is gone from the docs): pass the updater's `stage`.
- **PermissionPrompt:** Turn on spins until the app passes the OS's answer as `permission`, or `onAllow`'s promise settles; the on state, and its announcement, come only from `permission`. A dismissed OS prompt returns to asking.
- **NotificationItem:** Approve or Decline spins on the pressed button, and the other locks, until the app passes `approval` (approving, approved, declined, expired) or the handler's promise settles. The outcome line and its announcement come only from `approval`. `read` and `revealed` are still the row's own.
- **Message and AttachmentCard:** Retry goes busy until the app passes the new `status` (and for an attachment `error` or `progress`), or `onRetry`'s promise settles; a retry that fails again keeps Retry and Delete. Neither moves `status` itself any more, so `onStatusChange` reports the request and `changes: "status"` is gone from both docs: pass the server's `status`.
- **ReactionPill:** given `mine` and `onMineChange`, a press reports the request and the pill is busy (`aria-busy`, locked), still showing the app's `mine` and `count`, until the app passes new ones or the promise settles; a rejected reaction stays as it was. Message's pills are passed this way (they report through `onReact`). Given only the handler, the pill still flips itself.
- **InAppBanner:** a dismissal puts that notification away, not the banner: a new `title`, `context`, `body` or `time` shows again, back at the `dismissed` the app passes.
- **SidebarItem and SidebarSection:** a row never makes itself current. A lone SidebarItem draws `active` as the app passes it; in a section, `selected` decides, and when it returns to `""` the items' own `active` decide again (before, every row pressed kept itself current, so several were current at once).
- **QuestionPanel:** Submit reads Sending… until the app passes `sending` or `offline`, or `onSubmit`'s promise settles, so a failed send comes back to Submit with the answer still chosen (before, it stayed Sending… unless the app pulsed `sending`). It spins as Button's `loading` while sending, as on the web.
- **ListItem:** only a selection row (role `option` or `checkbox`) toggles `selected` on a press. A link, button or menu row never marks itself current or grows a check mark; pass `selected` (H7).
- **ThreadSummary:** opening a thread no longer flips Following; `following` is always the app's. `onFollowingChange` is deprecated and never called (its `changes` declaration is gone); it stays accepted through 1.x (M24).
- **Toast:** pressing the action now fires `onDismiss` after `onAction`, so an app that unmounts on `onDismiss` frees the slot (M27).

**Other components that behave differently**

- **Chip** (L3, L4): only a `filter` chip toggles `selected`. The ✕ only reports `onRemove`: the chip stays until your app drops it from its list or sets `removed`. If you relied on the chip hiding itself, drop it from your list in `onRemove`.
- **ProgressBar** (L32): `value` left out is indeterminate, as a NaN was; it no longer draws and announces 40%.
- **Tabs** (M23, owner decision): a `value` no tab has (or none) chooses no tab and draws no bar, as the docs said; the kit selected the first tab, even a disabled one. Pass the key of the tab you want chosen. A disabled tab's dimming is part of the `tab` part, so `styles.tab` can restyle it.
- **LineChart** (M46): `marks` left out is on for two or more series and off for one (was off). Pass `marks={false}` for plain lines. With `marks` it draws the five marker shapes the legend shows (was a circle and a square), and a `null` or non-numeric value is a gap in the line, not a point at zero (L58, L63).
- **BarChart and RadarChart** (M46): the new `marks` is left out on for two or more series, so a chart that drew flat fills or plain outlines now draws marks (see Added). Pass `marks={false}` for the old look.
- **Meter and GaugeChart** (M45): `showState` defaults to `true` (was `false` on Meter): the caution and critical states draw their icon. GaugeChart's new `showState` is also `true`. Pass `showState={false}` for the old look.
- **GaugeChart:** with the default `percent` format, the value, the target, the two ends, the summary and "View as table" print as a share of `max`, as Meter does: `value={58} max={100}` is 58%, not 5,800%. A gauge with `max` 1 (the docs' examples) draws as before.
- **Charts, Table and KPIs:** the core format fixes (`@antfabric/ui-core`) reach every value they print: a chart whose `x` is an ISO date string no longer crashes, a `date` cell holding `"2026-03-01"` shows Mar 1 in every zone, `{ type: "currency", digits: 2 }` prints cents, and a cell whose text is not a number shows the dash instead of `NaN`. The chart and data colours that changed in core (light scheme, and `chart.previous` in dark) reach the phone through `useTheme().t`.
- **Table** (L66): draws its sort bar only when a column sorts or rows can be ticked. A row without its `rowKey` field is named by its index in `rows`.
- **Chart text** (M56): charts from `./data` draw their text in Geist on every theme, so an app on `themes.antfabric` that draws them loads the `Geist-*` files beside Figtree (CONSUMING.md).
- **AntFabric's primary buttons now draw dark ink on coral** (`fg.onBrand` by contrast, see core; H14). Brand fills under a dark tenant brand stay white. The app badge's iOS count, the home-screen label and the danger swipe action read `os.onFill` / `danger.fg` and stay white.
- **Dynamic Type** (M54): `fontScale.control` is 2: a button's, chip's, field's or segment's label grows with Dynamic Type and Android's font scale up to 200% (WCAG 1.4.4). Before, it stopped at 150%. Those controls take `minHeight`, so the grown label fits. `fontScale.chrome` (tab bar labels, badges, axis ticks) stays 1.3.
- **Nested `ThemeProvider`** (M4): the way to scope `strings`, it keeps the parent's `scheme`, `os` and `osVersion` when it is not given them. Before, it reset them to light and the device, so a chart under it drew light on a dark screen.
- **Theme cache** (M53): `createStyles` holds each component's StyleSheet weakly by its token object, so the sheets of a theme that `resolveTokens` has let go of (a live theme picker) are freed. Before, the cache grew with every theme.
- **BottomSheet** (M20, H17): fills what it is given (the screen, a Modal): the 375pt frame and the room above the panel were the catalogue's demo stage, and now are the catalogue's. A tall sheet reaches the top of its box, so give it the room above (the header row) yourself. A press on the scrim above the panel closes it, as the docs said. The new `dismissible` (default `true`) turns off the ×, makes the handle only a picture and stops every other way out.
- **Link cards** (L26, L36): AttachmentCard's link card calls `onOpen` when pressed and opens the link itself only for `http`, `https` and `mailto`; any other scheme a message carried is the app's to open from `onOpen`, or not at all. `removable` now draws Remove preview on a link card, as on the web. A ready staged chip's thumbnail or badge and name are one button that calls `onOpen`, so Composer's `onAttachmentOpen` fires (M26). Composer's `onAttachmentDownload` can never fire (a staged file has no download): it is deprecated, kept for 1.x.
- **SidebarSection** (L37): + is drawn only with `onAdd`; the header takes a long press only with `onMenu`, and the rows only with `onItemLongPress`. Pass them to keep the buttons and the gestures.
- **SidebarItem** (M39): a hold is a press unless `onLongPress` is given.
- **TabBar** (M33, L38, L48): squeezed with an `active` that no tab has (a pushed screen), the disc is still drawn, with a chevron, and brings the tabs back; its touch area is 44pt. The floating action draws its `badge` on its corner and reads it with its name, and `disabled` dims it and takes no press. OsNotification's actions honour `disabled`.
- **AvatarStack** (L40): +N is everyone the faces do not show (2 faces of 10 read +8, was +7).
- **Skeleton** (L30, L33): while `visible` is false it is hidden from screen readers too; a one-line row (`lines={1}`) draws the small 20pt lead, as the web does.
- **TextField** (M12, L7): `type="password"` with `autoComplete="new-password"` sets iOS's `newPassword`, so a sign-up field is offered a strong new password, not the saved one. A `required` field with a `tag` says "Required" in its hint; the tag is read where it is drawn.
- **OsNotification** (L51): every part's `testID` is `<testID>.<part>` when you pass a `testID`, so two banners no longer share ids. Without one they are `os-notification.<part>`, as before.

**Pass-through props** (M5, M19, M37, M49, L17). MIGRATION.md, "1.0 → 1.1: pass-through props".

- **A field's `nativeID`, `accessibilityLabel`, `accessibilityHint` and `ref` now reach the control, not its wrapper.** `testID` and `style` stay on the root (`testID` still prefixes every part). `ref` gives:
  - TextField and TextArea: the `TextInput` (was the wrapper `View`).
  - SearchField: the `TextInput`.
  - Select: the trigger `Pressable`.
  - Chip: the chip's `Pressable` (the ✕ is its own).
  - SegmentedControl: the tab list `View` (was the wrapper, or the `ScrollView` when `scrollable`).
  - Checkbox, Switch and RadioGroup: unchanged, their root is already the control.
- Your `accessibilityHint` is read after the field's own (the error or helper, the FormField's description, "Required"), not instead of it.
- **Dialog, Sheet, BottomSheet and ContextMenu give the pass-through to the view with `role="dialog"`**, not the scrim. A Sheet with no title names its dialog with `label` (it named the wrapper, so the dialog was unnamed); your `accessibilityLabel` beats both. `ref` is the dialog's view.
- **Your `accessibilityLabel` wins over the kit's:** AppBadge, InAppBanner, SidebarSection, PermissionPrompt, ThinkingIndicator, SessionState, Skeleton, Meter, ProgressRing, SparkBars and Sparkline wrote their own after the pass-through.
- PeriodCompare, MetricTabs and Breakdown pass `nativeID`, `accessibilityLabel` and `ref` to the chart's root inside the card; they were dropped.
- Tabs: a passed `ref` gets the `ScrollView`; it was discarded.
- Pagination with a page-size or jump Select: the pass-through names the whole pagination, not the pager row under the Selects.
- CONSUMING.md: `testID`, `nativeID`, `accessibilityLabel`, `accessibilityHint` and `ref` pass through to a component's root (L71).

**Status messages are announced, not live regions** (L1, L25, L55, M28, M29, M40)

- The kit marks no view `accessibilityLiveRegion` or `role="status"`/`"alert"` with text in it; a status is said through the screen reader's announcement, so iOS and Android hear it once. Composer's offline line and upload hint, and Message's failed and queued lines, are said when they happen; Badge `live` says a change of its count; Select says "No matches for …" once when the filter empties the list; MobileHeader says "Back online" when the connection line goes; ThinkingIndicator's rotating word is no longer read every 2.4 s; AttachmentCard's upload percent is no longer a live region; OsNotification's reply status is said (it said nothing on iOS); QuestionPanel says going offline; Pagination's summary is said when it changes. Dialog, ConnectionBanner, InAppBanner, InlineBanner, Toast, NotificationItem, NotificationSchedule, SessionState and UpdateBanner, which already announced, lose the role.

**Icons** (H13)

- Icons no longer pull in all of lucide-react-native. The kit registers only the 74 icons it draws, imported one by one. **A name the kit does not draw draws an empty box and warns once in development:** register it with the new `registerIcons({ GitBranch })`, or pass the component, which `Icon` and every icon prop now take (`IconName` is `string | IconComponent`; `IconComponent` is exported). MIGRATION.md, "1.0 → 1.1: icons".

**Android back and dismissal** (H16, H17, M21)

- Android back closes the innermost overlay first: `useBackHandler` adds its listener once each time an overlay opens, not on every render, so a Select open inside a BottomSheet closes before the sheet.
- Dialog: the escape gesture respects `dismissible`. Sheet with `dismissible={false}` can no longer be closed by the handle, a drag, back or the escape gesture, which left an empty scrim.

### Added

- `usePending` (re-exported from core), see core's changelog.
- `registerIcons(icons)`, and the `IconComponent` type: `Icon` and every icon prop take a lucide name or the component (H13).
- `onPlayingChange(playing)` on AttachmentCard, for the voice note (`changes: "playing"`): Play and Pause report it, so the app can start and stop the audio. Given `playing` too, the button is controlled; on its own it flips itself (H20).
- `dismissible` (default `true`) on BottomSheet.
- `marks` on BarChart, left out on for two or more series: each series past the first is textured over its colour (an svg pattern laid in each bar and the legend's swatch). Pass `marks={false}` for flat fills (M46).
- `marks` on RadarChart, left out on for two or more series: a dash per outline and a marker shape at each axis (drawn by the kit over gifted-charts' polygons), and the same in the legend's key (M46).
- `showState` on GaugeChart, default `true`: Meter's icon beside the value in caution and critical, and the state said in the summary. New strings `stateWarning`, `stateDanger` (M45).
- `useAnnounce(text, { initial? })` in `lib/a11y.ts`: says a status each time its text changes (not on first draw unless `initial`).
- Strings from core: `tab-bar.show` ("Show tabs"), `mobile-header.online`, `avatar.labelAgent`, the `sidebar-item` presence words, `workspace-switcher.newMessages`; AttachmentCard's `removePreview` is read on the phone, and Popover takes `strings` for its backdrop's name (see `@antfabric/ui-core`).

### Fixed

State
- Chip and SegmentedControl: the 44pt touch area is reached. iOS drops a touch outside a parent's bounds before asking its children, so the chip's row and the strip now take the same slop as the controls inside (M11). A `scrollable` strip's ScrollView still clips it.
- SwipeRow: a drag that starts on an open row starts from where the row rests, at once, instead of from a value the native driver reports a frame later (L34).
- SegmentedControl: the iOS 26 lens keeps its drag when the parent re-renders mid-gesture (L11).
- Fab: a Fab disabled while it wiggles drops the press and does not fire (L12).
- TypingIndicator: the dots' animation runs only while someone is typing (L24).
- NotificationSchedule: the Custom picker's Pause is disabled until both fields hold something (L41).
- Composer: while only an upload holds a typed message, Send stays pressable, so a tap says "Waiting for the upload to finish" (L28).

Keyboard, focus and overlays
- Popover opened by its `open` prop is placed beside its trigger. The trigger was measured only on its own press, so the panel stayed invisible under a backdrop that took the next tap (H18). The panel is placed again when the window's size changes (the phone turned) (L19).
- Select: opening a searchable select focuses its search field (otherwise the screen reader lands on the sheet's title), and closing puts VoiceOver and TalkBack back on the trigger (L2).
- UpdateBanner: the restart sheet takes screen-reader focus at its title when it opens, and the escape gesture puts it away (L16).
- ContextMenu: the emoji panel's search field narrows the emoji shown, by their English names (M22).

Screen readers
- RadioGroup: the drawn question is read on iOS and Android, before the options. VoiceOver and TalkBack never read a View's own name, so the group's label was lost and the legend was hidden (H21). SegmentedControl: each tab says the strip's `label` as its hint there, for the same reason.
- TextField, SearchField and Select: inside a FormField the field's visible label names the control, not the placeholder (WCAG 2.5.3; M6).
- Popover: the backdrop is named Close (`common`'s close), not the trigger's label (L16).
- BottomSheet: a sheet put away is hidden from TalkBack too (`importantForAccessibility`), not only from VoiceOver (L16).
- Avatar is named "{name}, AI agent" when it wears the agent sparkle; SidebarItem's row name adds its face's agent or presence (M36).
- WorkspaceSwitcher: a row's activity dot is read in its name, "new messages" (L44).
- InAppBanner: the open button's name says the title and conversation, the time, the lead and body and the queue, then "Open"; with no body it is no longer "Title: . Open" (L47).
- Dialog: an error that arrives is announced on iOS (M21).

Theming
- Toast: the Undo and Dismiss chips read the pill's ink in any form (#rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba(), hsl(), hsla()); `#fff` drew them blue and `rgb(…)` drew nothing. A colour name leaves them unfilled (M30).

Data
- BarChart, ComboChart and MetricTabs: tapping a bar, then passing fewer rows, no longer throws. A tapped bar's tooltip and dimming now close on a second tap of the same bar or a tap beside the bars (H19, M48).
- SparkBars draws values below zero: a mixed range hangs its losses under a zero line, an all-negative one hangs every bar from the top (was a broken scale) (L63).
- DonutChart: the segment switch sits beside the row's button instead of inside it, so a screen reader reaches it (M50).
- Meter: a `score` meter with no value no longer shows the critical icon with `showState`.
- PeriodCompare says its change in the locale. GoalRings, DonutChart, Breakdown, Sparkline, SparkBars and Pagination: as the React kit (L62, L66, L67).

Packaging
- The types resolve under `moduleResolution: node16` and `nodenext`: the `.d.ts` files' relative imports name their `.js` (H11).
- Every published file starts with `"use client"`, as the web kit's do; Metro ignores it (H12).
- Each `.js` file ships with its source map (L72).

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
