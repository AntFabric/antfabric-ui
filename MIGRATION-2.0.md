# Migrating from AntFabric UI 1.2 to 2.0

For an app on 1.2 (web, desktop, plugin or phone). 2.0 is one break, made once. There is no compatibility layer and no deprecated alias for a component or a prop: what 1.2 spelled one way and 2.0 spells another fails the typechecker, and "Every break, by area" says what to write instead. An agent can follow it as written.

On 1.0 or 1.1? Go through [`MIGRATION.md`](MIGRATION.md) to 1.2 first. It covers 0.1 → 1.0 → 1.1 → 1.2, including the token renames that 2.0 builds on.

## What 2.0 is

1.2 drew every component from its own inline styles and its own behaviour code. 2.0 rebuilds both kits on standard parts, with the standard names.

- **Web and desktop (`@antfabric/ui-react`) are built on Radix** (`radix-ui`, a dependency). A component is a set of parts (`Dialog`, `DialogContent`, `DialogTitle`), as shadcn's are. A part is a real element: it takes `className`, `ref` and the element's own props.
- **The phone (`@antfabric/ui-react-native`) is built on rn-primitives**, vendored inside the kit, and draws the same parts with the same names.
- **Styling is Tailwind v4 and CSS variables.** Each component has one spec of classes (`@antfabric/ui-core`), and both kits read it: Tailwind on the web, Uniwind 1.14 on the phone. The inline styles and the 1.2 recipe engine are gone.
- **The names are the standard ones.** `Menu` is `DropdownMenu`, `TextField` is `Input`, `Divider` is `Separator`, `IconButton` is `Button size="icon"`, `variant="danger"` is `"destructive"`, text is `children`, not `label`.
- **Events are the platform's.** On the web a press is `onClick(event)`. On the phone it stays `onPress()`.
- **`styles` is gone.** A part takes `className`. A pattern (a component built from parts, like `Composer`) takes `classNames`, keyed by `data-slot`, and `className` for its root.
- **Two token tiers.** Primitives are internal. The semantic names are public, in two forms: the 1.2 paths (`color.text.muted`) and the Tailwind roles over them (`text-muted-foreground`, `rounded-card`, `h-control-md`). The 1.2 token paths all still resolve, so an app on 1.2's names changes no token; the 1.1 names 1.2 kept as aliases are gone. See "Tokens".
- **The look is held.** AntFabric's look (`themes.antfabric`) and `neutral` draw what 1.2 drew. Each place they differ is listed under "What the typechecker cannot see".

Why one major: a library cannot become standard by adding a second spelling beside the first. Doing every rename together means an app migrates once, with one list.

## The short path

1. **Install 2.0** and the new peers ("Setup"). Set `@antfabric/ui-core`, `@antfabric/ui-react` and `@antfabric/ui-react-native` (whichever you use) to the same `2.0.x`.
2. **Add the styling to your build**: Tailwind v4 and the kit's CSS on the web, Uniwind's Metro plugin on Expo.
3. **Fix the imports** that moved: `descriptions` and the naming functions leave core's root; `IconButton`, `Menu` and the rest are gone ("Removed and renamed components").
4. **Work through the typechecker, component by component**, with "Every break, by area" open. Do one category per commit.
5. **Move `styles` to `className` and `classNames`.**
6. **Fix the events** on the web: `onPress` is `onClick` where 1.2 had it, and a handler now receives the event.
7. **Check your theme.** `defineTheme` works as before, but a `recipes` entry throws ("Theme recipes") and so does an old token name ("Tokens"). A key no component reads since 2.0 is still taken, and warns in development ("Theme keys nothing reads").
8. **Work through "What the typechecker cannot see"**, then the checklist at the end.

## Setup

### Packages

| Package | 1.2 | 2.0 |
|---|---|---|
| `@antfabric/ui-core` | tokens, themes, stylesheet, Geist | the same, plus the specs, `theme.css`, `native.css`, `semantic.json` and `defineVariants` |
| `@antfabric/ui-react` | `recharts` | `radix-ui` 1.8.1, `tailwind-merge` 3.7.0, `clsx`, `cmdk`, `input-otp`, `react-day-picker` 9.14.0, `react-resizable-panels` 3.0.6, `embla-carousel-react` 8.6.0, `recharts` 3.10.1. All are dependencies: you install nothing for them. |
| `@antfabric/ui-react-native` | `react-native-gifted-charts` | `tailwind-merge`, `clsx`, gifted-charts, and **`uniwind` 1.14.0 as a required peer (an exact version)** |

Peers that stay: `react` 19.1+ and `react-dom` (web), `react-native` 0.81+, `react-native-svg`, `lucide-react` / `lucide-react-native`, and `expo-glass-effect` (optional). New: `expo-linear-gradient` is now a declared, optional peer of the phone's `./data` entry (it was in the install notes only). `@antfabric/ui-react` ships its own Radix; if your app imports `@radix-ui/*` packages, they are separate copies and share no context with the kit.

All three packages are `2.0.0`. Keep them on one version: the specs live in core and both kits read them.

### Web and desktop

The kit's classes are Tailwind v4 utilities, so your build compiles them. Add Tailwind v4 to the app and one stylesheet that imports the kit's vocabulary and points Tailwind at the packages' built files:

```css
@import "tailwindcss";
@import "@antfabric/ui-core/theme.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react/dist";
```

`theme.css` registers the 2.0 names as Tailwind's theme (`bg-primary`, `text-muted-foreground`, `h-control-md`, `rounded-card`, `shadow-menu`) and the variants `desktop:`, `mobile:`, `mac:`, `windows:`, `linux:`, `ios:`, `android:` and `dark:`. It empties Tailwind's default scales, so `bg-red-500`, `text-sm`, `rounded-lg` and `sm:` produce nothing: the kit has one vocabulary. The spacing scale is 4px.

`AntFabricRoot` is as it was: `platform`, `os`, `osVersion`, `scheme`, `theme`, `strings`, `locale`, `dir`, `css`. It still carries the `--af-…` variables and the theme's sheet. The 2.0 names are aliases of those variables, declared by `theme.css`, so **the Tailwind build is what makes the components look right**. Without it the markup is there and the classes do nothing.

`css={false}` and `rootAttrs` work as before. Fonts are unchanged: `@antfabric/ui-core/fonts.css`, Geist only.

The `@source` paths are relative to the stylesheet: the lines above are for a stylesheet in `src/`, with `node_modules` beside `src`. Checked with the packed 2.0.0 tarballs and Tailwind 4.1: the shipped files compile to the same classes as the kit's own source.

### Phone (Expo)

1. Install `uniwind` at exactly `1.14.0` and Tailwind v4, and follow Uniwind's own install for its peers.
2. Wrap your Metro config with Uniwind's plugin. It routes every `react-native` import, the kit's included, to Uniwind's `className` wrappers:

   ```js
   // metro.config.js
   const { withUniwindConfig } = require("uniwind/metro");
   module.exports = withUniwindConfig(config, { cssEntryFile: "./global.css" });
   ```

3. Add the CSS entry:

   ```css
   /* global.css */
   @import "tailwindcss";
   @import "uniwind";
   @import "@antfabric/ui-core/theme.css";
   @import "@antfabric/ui-core/native.css";
   @source "../node_modules/@antfabric/ui-core/dist";
   @source "../node_modules/@antfabric/ui-react-native/dist";
   ```

   `native.css` redeclares the variants for the phone (`mobile:` always, `desktop:` never), maps font weights to font files and writes shadows as one declaration. Uniwind compiles only the classes it finds, which is what `@source` is for. Uniwind's free version has no `group-active:`; the kit does not use it, and neither should your classes.
4. Keep `ThemeProvider` as the outermost provider. It now also gives its subtree Uniwind's values (the 2.0 names and the font files) and the scheme. Nothing else is needed: no `Uniwind.updateCSSVariables` call.
5. **Overlays.** Set `portalHost` on the outermost `ThemeProvider` (`<ThemeProvider portalHost …>`) so Dialog, Popover, DropdownMenu, Select and the rest draw full screen over a scrim. Without it they draw in place under their trigger. This is opt-in and is new in 2.0.

The phone reads its shadows from the tokens as styles (Uniwind 1.14 writes `px` inside `rgba()`, which a device draws as none), so do not write a `shadow-*` class on a phone element and expect it to apply: pass `style`.

### Subpath entries

Unchanged: each kit has the root, `./data`, `./shell` and `./chat`. Some names moved between them (below). New in core:

| Import | What | Change |
|---|---|---|
| `@antfabric/ui-core/descriptions` | `descriptions` (token prose), `TokenNote`, `TokenPath` | `descriptions` left the root. The types `TokenNote` and `TokenPath` stay in the root too. |
| `@antfabric/ui-core/naming` | `naming`, `namingJson`, `glossaryMd`, `semanticNameProblems`, `tokenNameProblems` | These left the root. Only docs and tools read them. A kit root is about 22 KB gzip smaller. |
| `@antfabric/ui-core/theme.css`, `/native.css` | the 2.0 vocabulary for Tailwind (web) and Uniwind (phone) | new |
| `@antfabric/ui-core/semantic.json` | the vocabulary as W3C Design Tokens, each a reference into `tokens.json` | new |

Everything else (`./dtcg`, `./chart`, `./antfabric`, `./tokens.json`, `./fonts.css`, `./renames.json`, `./naming.json`) is as in 1.2. Core's root also exports the specs and `defineVariants` now; an app does not need them.

### Bundle size

An app's cost is what it imports. Measured against 1.2.0 (gzip, minified): Button alone is about half of 1.2's on the web (96.2 → 42.8 KB); a typical screen's set (Button, Input, Dialog, Select, Card, Avatar, Badge, DropdownMenu) is 5% smaller on the web and 12% smaller on the phone. Importing the whole root is larger than 1.2's (react 145.7 → 250.8 KB, react-native 129.8 → 168.5 KB), because 2.0 has 64 more components and their libraries. Import what you use.

## Cross-cutting rules

These are the changes that repeat. The per-component tables below say only what is special about each.

### 1. Events

| | Web and desktop | Phone |
|---|---|---|
| A press | `onClick(event)`: the DOM event | `onPress()`: no arguments |
| A change in an input | the element's own: `onChange(event)` on `Input` and `Textarea` | `onChangeText(text)`, `onSubmitEditing()` |
| A menu row | `onSelect(event)` (Radix) | `onPress()` |
| A value the component owns | `on<Prop>Change(next)`: `onValueChange`, `onCheckedChange`, `onOpenChange`, `onExpandedChange`, `onPressedChange` (unchanged from 1.2) | the same |

The components that changed from `onPress()` to `onClick(event)` on the web and desktop (the phone keeps `onPress()`): `Button`, `Fab`, `Card`, `Chip`, `ReactionPill`, `ThreadSummary`, the `SearchField` launcher, `AlertAction`, `ToastAction`, `AlertDialogAction` and `AlertDialogCancel`. `AvatarStack` is new as pressable: `onClick` / `onPress`.

Also on the web and desktop: `SidebarItem` (and a `SidebarSection` row) `onPress()` is `onClick(event)`; `DataTable` `onRowPress(key, row)` is `onRowClick(key, row, event)`; `Message`'s new author press is `onAuthorClick(event)` (the anchor is `event.currentTarget`). The phone keeps `onPress`, `onRowPress` and `onAuthorPress`. One exception stays: a `SidebarSection` `footer` row's `onPress()`, a function in a shape both kits share.

A handler that took no argument still works: extra arguments are ignored. A handler that used `onPress`'s first argument for something else needs a look.

Never pass a handler straight through to a 2.0 part from your own wrapper when the platforms differ (`onClick={onPress}`): the web calls it with an event, the phone without.

### 2. `styles` → `className` and `classNames`

| 1.2 | 2.0 |
|---|---|
| `styles={{ root: {…}, label: {…} }}` (inline style per recipe part) | a **primitive** (a part: `Button`, `DialogContent`, `CardTitle`) takes `className`. A **pattern** (`Composer`, `Message`, `KpiCard`, `NavRail`…) takes `className` for its root and `classNames={{ "composer-toolbar": "…" }}` for its other parts, keyed by `data-slot`. |
| `style` on the root | still there, and still last |
| `RootProps`: `id`, `className`, `data-*`, `aria-*`, `ref` | on the web, the root element's own props (`ComponentProps<"div">`), spread on the root. The phone keeps its `RootProps` (`testID` as a prefix for its parts, `nativeID`, the accessibility props). |

Your classes win. The kit merges with tailwind-merge, extended with its own vocabulary, so `className="rounded-control"` replaces the kit's radius and `className="h-10"` replaces its height. Where the kit caps a width, `max-w-none` lifts it. Find every part's slot name in the catalogue, or with `pnpm describe <id>` in a checkout, or in the DOM (`data-slot="composer-toolbar"`).

On the phone, a Button's `className` ink reaches its label and icons. A part with no `className` takes none.

Find them: `grep -rnE "styles=\{" src`.

### 3. Compound parts, and `children` instead of `label`

A component that took its content as props takes it as parts or children.

| 1.2 | 2.0 |
|---|---|
| `label="Send invite"` (Button, Tag, Toast `message`) | `children`: `<Button>Send invite</Button>` |
| `iconLeading="send"`, `iconTrailing`, `icon="x"` (a word and an icon) | an `<Icon name="send" />` child, before or after the words |
| `shortcut="Mod+Enter"` | a `<Kbd keys="Mod+Enter" />` child |
| `full` | `className="self-stretch w-full"` |
| `items={[{ key, label }]}` (Select, Tabs, RadioGroup, SegmentedControl, Menu) | the item parts: `<SelectItem value="a">A</SelectItem>`, `<TabsTrigger value>`, `<RadioGroupItem value>`, `<ToggleGroupItem value>`, `<DropdownMenuItem>` |
| `title`, `subtitle`, `body`, `footer` on a container (Dialog, Sheet, BottomSheet, Card) | `…Header`, `…Title`, `…Description`, `…Body`, `…Footer` |
| `label`, `helper`, `error`, `required` around a control | a `Field` with `FieldLabel`, `FieldDescription`, `FieldError`, `FieldTag` |

Every part draws `data-slot` and takes `className`. A trigger that should be your own element takes `asChild`: `<DialogTrigger asChild><Button>Open</Button></DialogTrigger>`. With `asChild` the kit draws its look and behaviour on your one child.

Every 1.2 `items` array keyed by `key` becomes children keyed by `value` (Radix) or `key` (React). The phone uses the same part names.

### 4. `danger` is `destructive`

| 1.2 | 2.0 |
|---|---|
| `Button variant="danger"`, `AlertDialogAction variant="danger"` | `variant="destructive"` (the same look) |
| a Menu item's `destructive` | `<DropdownMenuItem variant="destructive">` |
| `Toast tone="error"` | `<Toast variant="danger">` |
| `Dialog tone="danger"` | gone with `kind`: an `AlertDialogAction variant="destructive"` |

### 5. `tone`, `variant`, `status`

`variant` is the look of a component (a fill, a weight). `tone` is a colour. `status` is a state the app reports.

| 1.2 | 2.0 |
|---|---|
| `Badge tone="brand \| neutral \| inverse"` | `variant` (the same values) |
| `Kbd tone="default \| inverse \| bare"` | `variant` (the same values), and `size` |
| `InlineBanner tone` | `Alert variant`: `neutral`, `brand`, `warning`, `danger` |
| `Toast tone` | `Toast variant`: `success`, `danger`, `info` |
| `Card tint="default \| brand \| recessed"` | `Card tone="card \| brand \| recessed"` |
| `Card level="pane \| rail \| inner"` | `Card radius="panel \| rail \| card"` |
| `Card elevate` | `Card shadow` (the same values) |
| `ProgressRing`, `Sparkline`, `SparkBars` `tone="negative"` | `tone="danger"`, as every status colour is named (`trendTone()` in core returns `"danger"` too) |
| `TrayMenu tone` (`idle`, `live`, `paused`, `busy`) | `status` (the same values; `TrayMenuTone` is `TrayMenuStatus`). A menu row's own `tone: "danger"` stays. |
| `Tag tone`, `Progress tone`, `Delta` | unchanged: still `tone` |

### 6. Open, closed and expanded

An overlay is `open` / `onOpenChange`. A disclosure is `expanded` / `onExpandedChange`.

| 1.2 | 2.0 |
|---|---|
| `BottomSheet closed` / `onClose` | `Drawer open` / `onOpenChange` (**inverted**: `closed` is `open={false}`) |
| `Menu onClose` | `DropdownMenu onOpenChange(false)` |
| `Breadcrumbs expanded`, `SidebarSection`, `NavRail`, `QuestionPanel`, `TabBar`, `UpdateBanner`, `ThinkingIndicator` | unchanged |
| (none) | `Collapsible` and `Accordion`: new, `expanded` or `value` |

### 7. Placement

`placement="below" \| "above"` and `"down" \| "up"` (Menu, HoverCard) are `side="bottom" \| "top"` on the content part. Tooltip's `side` stays, and moves to `TooltipContent`. A panel flips where there is no room.

### 8. Sizes on charts are steps of the 4px scale

A chart's `height`, `size` and `width` were pixels. They are now a step: a string, 4px (or 4pt) per unit. `height="60"` is 240.

| Prop | Values |
|---|---|
| `height` on BarChart, LineChart, ComboChart, RadarChart, Breakdown, PeriodCompare, MetricTabs, Chart | `"40"` `"45"` `"50"` `"55"` `"60"` `"65"` `"70"` `"75"` `"80"` |
| `size` on DonutChart | `"40"` `"50"` `"60"` |
| `size` on GaugeChart | `"40"` … `"80"` in fives (`"70"` is 280) |
| `size` on GoalRings (new) | `"40"` `"44"` `"47"` `"50"` `"55"` `"60"` (`"47"` is 188) |
| `size` on ProgressRing | `"8"` `"10"` `"12"` `"14"` `"16"` `"18"` `"20"` `"24"` `"30"` (left out: 56, or 48 on the phone) |
| `width`, `height` on Sparkline, SparkBars | `"6"` … `"80"` (including `"6.5"`, `"8.5"`, `"9.5"`, `"21"`, `"23"`); `width="full"` takes the box it sits in |

Round to the nearest step. A 260px chart is `"65"`. `SparklineAt` and `SparkBarsAt` are gone: use `Sparkline` and `SparkBars` with a `width` and `height`.

### 9. Strings

`useStrings` and the `strings` prop work as before. Some keys are renamed or gone, so an override of them is dead without an error:

| 1.2 key | 2.0 |
|---|---|
| `text-field`, `form-field`, `text-area` | `field`, `input-group` |
| `table` | `data-table` |
| `toast-region` | `toaster` |
| `command-palette` | `command` (`label`, `placeholder`, `results`, `empty`, `escape`) |
| `bottom-sheet` | `drawer` |
| `breadcrumbs` | `breadcrumb` |
| `inline-banner`, `progress-bar` | `alert`, `progress` |
| `list-item`, `segmented-control` | `item`, `toggle-group` |
| `menu`, `hover-card`, `icon-button` | gone. A menu button's name is your trigger's. An icon button's name is its `aria-label`. |
| `dialog.confirm` | gone (an `AlertDialog` has its own) |
| (new) | `alert-dialog`, `calendar`, `carousel`, `chart`, `combobox`, `date-picker`, `dropdown-menu`, `emoji-picker`, `menubar`, `sidebar` |

`labelWithUnread` ("{label}, {count} unread") is now a string of `Composer`, `MessageActions`, `TitleBar`, `WebTopBar` and `MobileHeader`, where `icon-button` carried it.

### 10. Other repeated changes

- **Icons** are as in 1.1: `registerIcons`, or pass the component. An icon in a button is a child: `<Icon name="x" />`.
- **A required prop has no default.** A `required` prop's documented value is its `sample`, not a `default`.
- **Loading.** `busy` is `loading` (SearchField). Button, Switch and AlertDialogAction have `loading`.
- **`full` and `self-start`.** A Button with words is `self-start` in a column, as in 1.2. An icon Button is not.
- **The `web:` variant is removed.** If your classes use `web:`, nothing reads it.
- **Escape and the scrim only close.** Dialog's `onOpenChange(false)` is the one way out. `dismissible={false}` on the content turns both off.

## Removed and renamed components

No alias is left. Import the new name.

| 1.2 | 2.0 | Notes |
|---|---|---|
| `IconButton` | `Button size="icon"` (`icon-sm`, `icon-lg`) | "Actions" |
| `Divider` | `Separator` | |
| `TextField` | `Input`, `InputGroup`, `Field` | "Inputs" |
| `TextArea` | `Textarea` (and `Field`) | |
| `FormField` | `Field` | |
| `SegmentedControl` | `ToggleGroup` (`ToggleGroupItem`) | |
| `ListItem` | `Item` (`ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`) | |
| `InlineBanner` | `Alert` (`AlertTitle`, `AlertDescription`, `AlertAction`) | |
| `ProgressBar` | `Progress` | the same props |
| `EmptyState` | `Empty` (`EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`) | |
| `ToastRegion` | `Toaster` | |
| `Breadcrumbs` | `Breadcrumb` (`BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`) | |
| `BottomSheet` | `Drawer` | `Sheet` is the side panel, which 1.2 also called `Sheet` |
| `Menu` | `DropdownMenu` | |
| `CommandPalette` | `Command`, `CommandDialog` (on cmdk) | |
| `ChartFrame` (from `./data`) | `Chart` / `ChartContainer` | |
| `Legend` (from `./data`) | `ChartLegendContent` | |
| `ChartTooltip` (the card, from `./data`) | `ChartTooltipContent`. `ChartTooltip` is now recharts' `Tooltip` with the kit's look. | |
| `Table` (the data-driven one, from `./data`) | `DataTable`. `Table` is now the standard parts. | |
| `TableNarrow` | `DataTableNarrow` | |
| `SparklineAt`, `SparkBarsAt` | `Sparkline`, `SparkBars` | |
| `ThreadSummary onFollowingChange` | removed: never called since 1.1 | |

New components, which need no migration but are worth knowing: `Stack`, `Row`, `Grid`, `Spacer`, `Surface`, `Text`, `ScrollArea`, `Pane`, `PaneHeader`, `SideColumn`, `Resizable` (web and desktop), `Label`, `Slider`, `Toggle`, `Combobox`, `Calendar`, `DatePicker`, `InputOTP`, `Collapsible`, `Accordion`, `AspectRatio`, `Carousel`, `NavigationMenu`, `Menubar` (web and desktop), `ContextMenu` (rebuilt), `EmojiPicker`, `AlertDialog`, `Sidebar` (parts), `Chart`. `Dialog` as a confirmation is `AlertDialog`.

Types removed with them, in both kits: `BadgeTone`, `KbdTone`, `ButtonType`, `CardElevate`, `CardLevel`, `CardTint`, `DialogKind`, `DialogTone`, `DividerProps` and the `Divider…` types, the `IconButton…` types, `InlineBanner…`, `ListItem…`, `ProgressBar…`, `RadioGroupOption`, `RadioGroupOptionTag`, `SegmentedControl…`, `TabsItem`, `TextArea…`, `TextField…`, `ToastRegion…`, `ToastTone`, `MenuPlacement`, `MenuProps`, `MenuRowItem`, `HoverCardPlacement`, `HoverCardPresence`, `SelectPlacement`, `CommandPalette…`, `Breadcrumbs…`, `BottomSheet…`, `EmptyState…`, `FormField…`. `ChartFrameProps` and `LegendProps` (data). `ChartTooltipProps` on the phone.

## Every break, by area

One table per category: component, what 1.2 had, what 2.0 has. A row says only what changed. A component not listed here has no break beyond "Cross-cutting rules" (and `styles` → `classNames`).

### Actions

| Component | 1.2 | 2.0 |
|---|---|---|
| Button | `label`, `iconLeading`, `iconTrailing`, `shortcut`, `full`, `variant="danger"`, `onPress` | `children` (an `<Icon>` before or after the words, a `<Kbd>` for the shortcut), `className`, `variant="destructive"`, `onClick(event)` (web, desktop), `onPress()` (phone). New: `asChild`, `type`, `aria-pressed` (the coral wash for a toggled icon button), `size` `icon`, `icon-sm`, `icon-lg`. The phone's Button takes `data-slot` to name the part it is in a pattern. |
| IconButton | `icon`, `label`, `variant`, `shape`, `size`, `tone`, `active`, `toggle`, `badge`, `dot`, `avatar`, `onPress` | removed: see below |
| Fab | `onPress()` | `onClick(event)` (web, desktop); phone `onPress()`; `className` |
| AlertDialogAction | `variant="danger"` | `variant="destructive"` |

**`IconButton` → `Button`.** The look and behaviour are `Button`'s icon sizes. The boxes are the same.

| 1.2 `IconButton` | 2.0 |
|---|---|
| `icon="x" label="Close"` | `<Button size="icon" aria-label="Close"><Icon name="x" /></Button>` (the phone: `accessibilityLabel`). `aria-label` is also the tooltip (`title`). |
| `size="md"` (32 web, 28 desktop, 40 phone) | `size="icon"` |
| `size="sm"` (24 web and desktop, 32 phone) | `size="icon-sm"` |
| (none) | `size="icon-lg"`: the large button's height as a square (44 web, 42 desktop, 56 phone) |
| `variant`: `ghost` (default), `solid`, `outline` | `ghost`, `primary`, `secondary` |
| `variant="soft"` | `variant="ghost" className="bg-muted text-foreground"` (a Button's `soft` is the brand tint) |
| `shape="square"` | `className="rounded-control"` (an icon Button is a circle) |
| `tone="danger"` | `className="hover:text-destructive-text hover:bg-destructive-soft active:text-destructive-text active:bg-accent-active"` (`variant="destructive"` is a filled Button, not this) |
| `active`, `toggle`, `onActiveChange` | `aria-pressed={on}`; your `onClick` (`onPress`) flips `on`. `aria-expanded` lights it too, so a menu button lights while its menu is open. |
| `badge`, `dot` | a child: `<Badge count max={9} className="absolute -top-0.5 -right-1" />`; name the count in the label (`aria-label="Notifications, 4 unread"`) |
| `avatar` | an `<Avatar … decorative className="size-full" />` child |
| `styles`, `strings.labelWithUnread` | `className`; the unread name is the owning component's string |
| `iconButton.badgeOffsetY`, `iconButton.badgeOffsetX`, `iconButton.badgeRight`, `iconButton.badgeTop` (tokens) | removed: scale classes |
| `useCoarsePointer` | removed: the coarse-pointer box is `pointer-coarse:` in the spec, so nothing calls `matchMedia` |

On the phone an icon Button keeps its 44pt hit slop (across as well as down) and its 0.92 press scale.

### Inputs

| Component | 1.2 | 2.0 |
|---|---|---|
| Input | (was `TextField`) | one native `<input>`: every prop of one passes through. `size`: `lg` (default, 44px) or `sm` (32px). `aria-invalid` paints the edge red. Web: `onChange(event)` and `value` / `defaultValue`. Phone: `onChangeText`, `onSubmitEditing`, `onFocus`, `onBlur`. |
| InputGroup | `prefix`, `leadingIcon`, `trailing`, `reveal`, `copied`, `focused` on `TextField` | the box and the furniture around an input: `InputGroup` (`size`, `focused`, `invalid`, `disabled`, `readOnly`), `InputGroupInput`, `InputGroupAddon` (an icon before, a button at the end), `InputGroupText` (a prefix), `InputGroupButton` (a Show or a Copy; `copied` announces "Copied" once). |
| Field | `FormField`; `label`, `helper`, `error`, `tag`, `required`, `maxLength` on `TextField` | `Field` (`orientation`, `invalid`, `required`, `disabled`), `FieldHeader`, `FieldLabel` (`hideLabel` on the header), `FieldTag` (the Required pill), `FieldDescription`, `FieldError`, `FieldContent`, `FieldFooter`, `FieldCounter` (`current`, `max`). A Field wires the label, the description and the error to the control for a screen reader, and sets the control's `aria-invalid` and `aria-required`. A `Checkbox`, `Switch` or `RadioGroupItem` inside it is laid beside its label. |
| Textarea | `TextArea` with `label`, `helper`, `error`, `hideLabel`, `invalid`, `onValueChange` | one native `<textarea>`: `rows`, `mono`, `resize`, `maxLength`, `aria-invalid`. The label, helper, error and counter moved to Field's parts. |
| Checkbox | `label`, `description`, `hideLabel`, `indeterminate`, `checked`, `onCheckedChange` | the box alone, on Radix. `checked` is `boolean \| "indeterminate"` (`indeterminate` is `checked="indeterminate"`). New: `defaultChecked`, `required`, `name`, `id`. The words are a `Field orientation="horizontal"` with a `FieldLabel` and `FieldDescription`. A box drawn alone (a table's select-row toggle) is 15px: put it in a `<label>` at least 24px square. |
| Switch | `label`, `description`, `icon`, `hideLabel` | the track alone, on Radix. New: `defaultChecked`, `loading`, `required`, `name`, `id`. The words are a Field. |
| RadioGroup | `options`, `label`, `hideLabel`, `appearance` (`list`, `pills`, `cards`), `value`, `onValueChange` | `<RadioGroup>` with `<RadioGroupItem value>` children. `appearance` stays. The card face is `RadioGroupCardPreview`, `RadioGroupCardHead`, `RadioGroupCardLabel`, `RadioGroupCardTags`, `RadioGroupCardDescription`. New: `defaultValue`, `required`, `name`, `aria-label`. |
| Select | `items`, `label`, `placeholder`, `size`, `variant`, `placement`, `activeKey`, `searchable`, `query`, `searchPlaceholder`, `invalid`, `title`, `onQueryChange` | parts on Radix: `Select` (`value`, `onValueChange`, `open`, `onOpenChange`, `name`, `required`), `SelectTrigger` (`variant`, `size`, `invalid`, `id`, `aria-label`, `title`), `SelectValue` (`placeholder`), `SelectContent` (`position`, `side`, `align`, `sideOffset`; the phone: `title`), `SelectGroup`, `SelectLabel`, `SelectItem` (`value`, `disabled`, `textValue`), `SelectItemDescription`, `SelectSeparator`, `SelectSearch` and `SelectEmpty` (phone only: `value`, `onValueChange`, `placeholder`). `placement` is `side`. The label is a `<Label htmlFor>` or `aria-label` on the trigger (1.2's `aria-label` on `Select` named nothing). **Search on the web is `Combobox`** (below). |
| ToggleGroup | `SegmentedControl`: `items`, `value`, `size`, `full`, `scrollable`, `label`, `panel` | `ToggleGroup` (`type` `single` / `multiple`, `value`, `defaultValue`, `size`, `full`, `scrollable`, `aria-label`, `aria-controls`, `onValueChange`) with `ToggleGroupItem` (`value`, `disabled`) children. A count is `ToggleGroupCount`. |
| Chip | `label`, `icon`, `onPress` | `children` (an `<Icon>` for the glyph); `label` is now the accessible name and tooltip; `onClick(event)` on the web; new: `color`, `showZero`, `classNames`. |
| SearchField | `busy`, `onPress` (launcher), `styles` | `loading`, `onClick(event)` (web, desktop), `classNames` by slot (`search-field-input`, `-clear`, `-shortcut`, `-launcher`…), `className` is the box. |
| Combobox | (the `Select` `searchable` prop) | `Combobox`, `ComboboxTrigger`, `ComboboxValue`, `ComboboxContent`, `ComboboxInput`, `ComboboxList`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxItem`. `multiple` takes `value: string[]`. On the phone it is Select's sheet with a search field. Chips with free-typed tokens are not part of 2.0. |
| Slider, Toggle, Label, InputOTP, Calendar, DatePicker | none | new. `Calendar` and `DatePicker` take and give ISO date strings. `DatePicker mode="datetime"` is not in 2.0. |

`Input` is `lg` (44px) by default, as `TextField` was, so no field moves. New on the web and desktop: `size="md"`, the 34px control height Button and Select take at `md`, so a field lines up beside them in a toolbar.

**`TextField` → `Input`.**

```tsx
// 1.2
<TextField label="Email" helper="We never share it." error={error} required value={email} onValueChange={setEmail} />

// 2.0 (web)
<Field invalid={!!error} required>
  <FieldHeader><FieldLabel>Email</FieldLabel><FieldTag /></FieldHeader>
  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
  <FieldDescription>We never share it.</FieldDescription>
  {error && <FieldError>{error}</FieldError>}
</Field>
```

An icon, a prefix or a Show button goes in an `InputGroup` instead of the bare `Input`. Inside a dialog or a sheet, a field's accessible name now comes from its `FieldLabel` (an accepted rename: a test that looks the field up by its old name changes).

### Overlays

| Component | 1.2 | 2.0 |
|---|---|---|
| Dialog | `kind="form"`, `title`, `subtitle`, `body`, `icon`, `tone`, `loading`, `error`, `stacked`, `behindTitle`, `onCancel`, `onConfirm` | parts: `Dialog` (`open`, `defaultOpen`, `onOpenChange`, `modal`), `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent` (`size` `sm` / `md`, `showCloseButton`, `dismissible`), `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogError`, `DialogFooter`, `DialogClose`. Two modal dialogs stack on their own. On the phone: a bottom sheet with the same parts, `DialogContent` takes `keyboard`, events are `onPress`. |
| AlertDialog | `Dialog kind="confirm"`, `confirmLabel`, `cancelLabel`, `tone`, `onConfirm` | `AlertDialog` with `AlertDialogTrigger`, `…Portal`, `…Overlay`, `…Content` (`dismissible`), `…Header`, `…Media` (the glyph tile), `…Title`, `…Body`, `…Description`, `…Error`, `…Footer`, `AlertDialogCancel`, `AlertDialogAction`. The action's `onClick` (phone `onPress`) may return a promise (it spins, `aria-busy`, until it settles, then the dialog closes) or `false` (it stays open). A refused promise returns it to idle. |
| Sheet | `side="start" \| "end"`, `width`, `title`, `subtitle`, `footer`, `showClose`, `label`, `dismissible` | parts: `Sheet`, `SheetTrigger`, `SheetPortal`, `SheetOverlay`, `SheetContent` (`side` `top`, `right`, `bottom`, `left`, default `right`; `showCloseButton`, `dismissible`, `aria-label`), `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`, `SheetClose`. `end` is `right` and `start` is `left`. A `width` is `className="w-96"`. |
| Drawer | `BottomSheet`: `title`, `largeTitle`, `tall`, `showClose`, `primaryLabel`, `onPrimary`, `keyboard`, `dragging`, `closed`, `onClose`, `dismissible`, `onDismiss` | parts: `Drawer` (`open`, `defaultOpen`, `onOpenChange`), `DrawerTrigger`, `DrawerContent` (`dismissible`, `showCloseButton`, `tall`, `largeTitle`, `keyboard`, `dragging`), `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter`, `DrawerClose`. `primaryLabel` and `onPrimary` are a full-width `<Button>` in `DrawerFooter`. `closed` is `open={false}`. The drawer does not close itself from the action. It keeps its Liquid Glass on iOS 26. |
| Popover | `content`, `side`, `align`, `width`, `matchTrigger`, `label`, `bare`, `showTrigger`, `triggerLabel` | parts: `Popover` (`open`, `defaultOpen`, `onOpenChange`, `modal`), `PopoverTrigger`, `PopoverAnchor`, `PopoverPortal`, `PopoverContent` (`side`, `align`, `sideOffset`, `bare`, `aria-label`), `PopoverClose`. `content` is the content's children, `label` is `aria-label`, `width` is `className="w-72"`, `matchTrigger` is `className="w-(--radix-popover-trigger-width)"`. `PopoverAnchor` hangs the panel from an element it does not draw (or a `virtualRef`) and opens with `open`. |
| Tooltip | `label`, `side`, `showTrigger`, `triggerIcon` | parts: `TooltipProvider` (optional), `Tooltip` (`shortcut`, `delayDuration`), `TooltipTrigger`, `TooltipPortal`, `TooltipContent` (`side`, `sideOffset`), `TooltipShortcut`. It is a behaviour now: it opens on hover (after 320 ms) and keyboard focus, closes on Esc, blur and a press. |
| HoverCard | `name`, `src`, `identity`, `title`, `presence`, `localTime`, `statusEmoji`, `statusText`, `statusUntil`, `agent`, `guest`, `self`, `deleted`, `placement`, `showTrigger`, `onMessage`, `onViewProfile`, `onClose` | parts: `HoverCard` (`openDelay`, `closeDelay`), `HoverCardTrigger`, `HoverCardPortal`, `HoverCardContent` (`side`, `align`, `sideOffset`). The person card is a composition in the content (the catalogue shows one); `placement="up"` is `side="top"`. The types `HoverCardPresence` and `HoverCardPlacement` and the `hover-card` strings are gone. |
| DropdownMenu | `Menu`: `items`, `label`, `width`, `showTrigger`, `triggerIcon`, `triggerLabel`, `placement`, `bare`, `toggled`, `autoFocus`, `onSelect`, `onClose` | parts: `DropdownMenu` (`open`, `defaultOpen`, `onOpenChange`, `modal`), `DropdownMenuTrigger` (`asChild`), `…Portal`, `…Content` (`side`, `align`, `sideOffset`, `onOpenAutoFocus`), `…Group`, `…Label`, `…Item` (`variant="destructive"`, `inset`, `disabled`, `onSelect`; phone `onPress`), `…ItemDescription`, `…Shortcut`, `…CheckboxItem`, `…RadioGroup`, `…RadioItem`, `…Separator`, `…Sub`, `…SubTrigger`, `…SubContent`. `label` is `aria-label`, `width` is `className="w-48"`, `autoFocus={false}` is `onOpenAutoFocus={(e) => e.preventDefault()}`, a menu button is the trigger `asChild` on an icon Button. Avatar rows are an item's children. A disabled row is skipped by the arrow keys. |
| ContextMenu | `items`, `quickReactions`, `picked`, `showTarget`, `author`, `time`, `body`, `onReact`, `onMoreReactions`, `onSelect`, `onClose`, `picking` (phone) | parts on Radix (the phone: a long press on `ContextMenuTrigger` opens a bottom sheet): `ContextMenu`, `…Trigger`, `…Portal`, `…Content`, DropdownMenu's row parts, `ContextMenuReactions`, `ContextMenuReaction` (`emoji`, `picked`, `onSelect` / `onPress`), `ContextMenuReactionMore`. `open` hangs the menu from its trigger instead of the pointer. The phone's built-in emoji panel is gone: the + calls your handler, and you open `EmojiPicker`. The types `ContextMenuItem` and `MenuRows` are gone. The phone's sheet is a plain card for now (1.2 drew Liquid Glass). |
| Command | `CommandPalette`: `query`, `filters`, `filter`, `selected`, `ask`, `agentName`, `groups`, `loading`, `offline`, `showHints`, `onQueryChange`, `onFilterChange`, `onSelect`, `onAsk`, `onClose` | parts on cmdk: `Command`, `CommandDialog` (`open`, `onOpenChange`, `modal`, `overlayClassName`), `CommandInput` (the ESC cap reads ESC on every platform), `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem` (`onSelect`, `forceMount`), `CommandItemStatus`, `CommandShortcut`, `CommandSeparator`, `CommandLoading`, `CommandFooter`. The groups were an array and are now children. Filter pills, the offline strip and the hints are composed by the app (Buttons, an `Alert`, a `CommandFooter`); the ask row is a `CommandItem forceMount`. `agentName` and `offline` still make the announcements. The first result is highlighted. Esc clears the field first. `CommandPaletteItem` and `CommandPaletteGroup` are gone. |
| Menubar | none | new (web, desktop): `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent` and DropdownMenu's row parts. `AppMenuBar` is built on it. |
| EmojiPicker | the phone's emoji panel inside `ContextMenu` | new (both kits): `EmojiPicker` (`onEmojiSelect`, `recent`, `skinTone`, `searchable`, `emojis`, `categories`), `…Search`, `…Categories`, `…List`, `…Empty`. Put it in a `Popover` (`bare`). The kit holds no recents and never closes itself. The phone draws it as a bottom sheet with `open`. |

Anything that opened a dialog with `kind="confirm"` is an `AlertDialog`. A form dialog's accessible name and its description are the `DialogTitle` and `DialogDescription`.

### Navigation

| Component | 1.2 | 2.0 |
|---|---|---|
| Tabs | `items`, `label`, `panels`, `value`, `full`, `rule` | parts on Radix: `Tabs` (`value`, `defaultValue`, `orientation`, `full`, `rule`, `onValueChange`), `TabsList` (`aria-label`), `TabsTrigger` (`value`, `disabled`, `title`), `TabsCount`, `TabsContent` (`value`, `forceMount`). A `value` no tab has still chooses none. |
| Breadcrumb | `Breadcrumbs`: `items`, `expanded`, `lights`, `status`, `statusLabel`, `statusDetail`, `statusAction`, `label`, `onNavigate`, `onExpandedChange`, `onStatus` | parts: `Breadcrumb` (`expanded`, `onExpandedChange`, `aria-label`), `BreadcrumbList`, `BreadcrumbItem` (`fold`), `BreadcrumbLink` (`href`), `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` (`onClick`). **The traffic lights (`lights`) and the recording pill (`status…`, `onStatus`) are gone**: they are product chrome. The `TitleBar` draws the lights, so the first crumb starts at 16px on every OS. |
| NavigationMenu | none | new, on Radix: `NavigationMenu`, `…List`, `…Item`, `…Trigger`, `…Content`, `…Link`, `…Indicator`, `…Viewport`. |

### Display

| Component | 1.2 | 2.0 |
|---|---|---|
| Separator | `Divider` (`inset`, `orientation`) | `Separator`: the same props. The look is the same. |
| Badge | `tone` | `variant` (`brand`, `neutral`, `inverse`); new `asChild`, `children`, `className` |
| Kbd | `tone`, `keys` required | `variant`, `size`; `keys` optional (children draw one key); `KbdGroup` (web) draws one cap per key |
| Tag | `label`, `icon`, `tone`, `size` | `children`, an `<Icon>` child, `tone`, `size`; new `color` (a palette colour) |
| Card | `level`, `elevate`, `tint`, `onPress` | `radius`, `shadow`, `tone` (see "tone, variant, status"); `onClick(event)` on the web; parts `CardHeader`, `CardTitle` (`asChild`), `CardDescription`, `CardAction`, `CardContent`, `CardFooter` |
| Avatar | `name`, `src`, `size`, `shape`, `identity`, `presence`, `agent` | the same props, plus parts `AvatarImage` and `AvatarFallback` for your own face; `decorative`, `children`, `className` |
| AvatarStack | not pressable | `onClick(event)` on the web and desktop, `onPress()` on the phone: the stack is one button named by the count (a 44pt target on the phone). Left out, a plain group. |
| Item | `ListItem`: `title`, `subtitle`, `titleLines`, `leading`, `icon`, `avatar`, `tile`, `detail`, `count`, `shortcut`, `href`, `chevron`, `selected`, `unread`, `disabled`, `destructive`, `divider`, `role`, `onPress` | parts: `Item` (`size` `default` / `lg`, `selected`, `interactive`, `unread`, `destructive`, `divider`, `asChild`; phone `onLongPress`), `ItemGroup`, `ItemSeparator`, `ItemMedia` (`variant`), `ItemContent`, `ItemTitle` (`lines`), `ItemDescription` (`lines`), `ItemDetail`, `ItemActions`. A controlled control (a Switch, a Checkbox) in `ItemActions` never presses the row. An `Item` never marks itself current: pass `selected`. |
| Skeleton | as 1.2 | the same props; `className` |
| Collapsible, Accordion, AspectRatio, Carousel | none | new. `Carousel` takes `opts` (`startIndex`, `loop`), `onSlideChange`. |

### Feedback

| Component | 1.2 | 2.0 |
|---|---|---|
| Alert | `InlineBanner`: `tone`, `title`, `message`, `actionLabel`, `actionVariant`, `onAction`, `icon`, `dismissible`, `dismissed`, `onDismiss` | `Alert` (`variant` `neutral`, `brand`, `warning`, `danger`; `icon`, `dismissible`, `dismissed`, `onDismiss` stay on the root) with `AlertTitle`, `AlertDescription` and one `AlertAction` (`variant`, `onClick` on the web, `onPress` on the phone). |
| Progress | `ProgressBar` | `Progress`: the same props. The value is 0 to 100 on both kits. |
| Empty | `EmptyState`: `art`, `icon`, `title`, `line`, `actionLabel`, `actionIcon`, `compact`, `headingLevel`, `onAction` | `Empty` (`compact`) with `EmptyHeader`, `EmptyMedia` (`art`, or `variant="icon"` around an `<Icon>`), `EmptyTitle` (`headingLevel`), `EmptyDescription`, `EmptyContent` (a `<Button>`: the action is yours). |
| Toast | `message`, `tone` (`success`, `error`, `info`), `actionLabel`, `onAction`, `dismissed`, `dismissible`, `duration`, `onDismiss`, `onPauseChange` | `Toast` (`variant` `success`, `danger`, `info`; the others unchanged) with `ToastTitle` (the message), `ToastDescription` (new), `ToastAction` (`onClick` / `onPress`), `ToastClose` (web). The stack, the clock that pauses on hover and focus and the focus hand-off are kept. The pill is capped at 520px by a class (`max-w-none` lifts it). |
| Toaster | `ToastRegion` | `Toaster` (`side`, `align`, `max`): a rename. Give each Toast a `key`. |

`Toast` is built in-house on `announce()`: Radix's Toast draws a live region of its own, which the kit does not allow.

### Chat

| Component | 1.2 | 2.0 |
|---|---|---|
| Message | `styles`, `RootProps` | `classNames`, `className`. New: `avatarSize`, `children` (a rich body), `links`, `forwardedFrom`, `streaming`, `menuItems` and `onMenuSelect` (the ⋯ menu), `authorCard`, `onAuthorClick(event)` (the phone: `onAuthorPress()`). |
| MessageActions | `styles` | `classNames`; new `menuItems`, `onMenuSelect` |
| Composer | `styles`, `uploading`, `onAttachmentDownload`, `onEmoji`, `onMention`, `onFormat` | `classNames`. **`uploading` is `attachmentsLoading`.** **`onAttachmentDownload` is removed** (it never fired). New: `streaming` and `onStop` (Send becomes Stop), `size="hero"` with a `footer`, `inline` (one row), `keyHint` (hide the new-line hint). `onEmoji` and `onMention` are called with the pressed button, and `onFormat` with `{ start, end, text }` of the draft. |
| ReactionPill | `onPress` | `onClick(event)` (web), `onPress()` (phone) |
| ThreadSummary | `onPress`, `onFollowingChange`, `styles` | `onClick(event)` (web); `onFollowingChange` removed (opening a thread is not following it); `classNames` (`thread-summary-replies`…) |
| AttachmentCard | `styles`; the image fixed at 360 by 225 | `classNames`. The picture is the `attachment-card-image` part: `classNames={{ "attachment-card-image": "h-25" }}` and `className="w-40"` on the card. |
| MessageDivider, TypingIndicator, SwipeRow | `styles` | `classNames`, `className` |

### Agent and system

| Component | 1.2 | 2.0 |
|---|---|---|
| AgentSteps | `styles`; no finished state | `classNames`; new `summary` (folds the list behind "Used N tools"), `expanded` / `onExpandedChange` (read only with `summary`) |
| ThinkingIndicator | `styles`; no finished state | `classNames`; new `state="done"` (default `"thinking"`: rests the lattice, says "Used N tools", announces nothing and starts folded), `elapsed` (ms, read only when done). `expanded`, left out, follows `state`. |
| ApprovalItem | `deciding` | `loading` |
| QuestionPanel | `sending` | `loading` |
| ApprovalItem, QuestionPanel | `styles`, `RootProps` | `classNames`, `className`, native root props |
| ConnectionBanner, SessionState, UpdateBanner | `styles`, `RootProps` | `classNames`, `className`, native root props |

### Notifications

| Component | 1.2 | 2.0 |
|---|---|---|
| AppBadge, OsNotification, TrayMenu | `styles`; the OS follows the platform | `classNames`; **`os`**: AppBadge and OsNotification `"mac" \| "windows" \| "linux" \| "browser"` on the web (`"ios" \| "android"` on the phone), TrayMenu `"mac" \| "windows" \| "linux"`. Left out, the platform's own. |
| InAppBanner, NotificationItem, PermissionPrompt, NotificationSchedule | `styles`, `RootProps` | `classNames`, `className`, native root props (`...rest` on the root) |
| NotificationSchedule | `onPause(key)` | `onPause(key, custom?)`: the Custom picker's Pause passes `{ date, time }`, so you need not track `onCustomDateChange` and `onCustomTimeChange`. The other choices pass the key alone. |

### Shell

| Component | 1.2 | 2.0 |
|---|---|---|
| NavRail | `styles`; the logo always on the brand tile; no handler for the rail's own chevron | `classNames`; `onExpandedChange(expanded)` (the rail draws its chevron only while it is passed); `bareLogo` (the mark alone, with the tile's size and none of its fill) |
| SidebarItem, SidebarSection | the components and their `styles`; `onPress()` | kept as patterns, built from the new parts, with every 1.2 prop. `classNames` replaces `styles`; on the web and desktop `onPress()` is `onClick(event)`. New: a section's `footer` row ("Add channels"), nested `items` under a row, a row's own `onMenu` and `actionsVisible`, `mark`, `children`. |
| Sidebar parts | none | new: `Sidebar`, `SidebarGroup` (`label`, `divided`, `expanded` / `onExpandedChange`), `SidebarGroupHeader`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarGroupEmpty`, `SidebarMenu`, `SidebarMenuItem` (`onMenu`), `SidebarMenuButton` (`glyph`, `icon`, `isActive`, `unread`, `muted`, `hasAction`, `asChild`), `SidebarMenuLabel`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuSub…`. The phone adds `SidebarMenuBody`, `SidebarMenuLine`, `SidebarMenuPreview`, `SidebarMenuSpacer`. |
| AppMenuBar | its own menu | built on Radix Menubar; `classNames` |
| TitleBar, WebTopBar, MobileHeader, TabBar, WorkspaceSwitcher | `styles`, `RootProps` | `classNames`, `className`. The unread name of an icon is the component's `labelWithUnread` string. |

### Data

All of these ship from `./data` only, as in 1.2.

| Component | 1.2 | 2.0 |
|---|---|---|
| Chart, ChartContainer | `ChartFrame` (`height` in px) | `Chart` / `ChartContainer`: `config` (names and colours per series key), `height` a step, `label`, `loading`, `empty`, `error`, `emptyTitle`, `emptyLine`, `errorLine`, children as a function of the measured size. `useChart()` gives `{ config, colors, labels, width, height }`. On the phone: `interactive`. |
| ChartTooltip, ChartTooltipContent | `ChartTooltip` (the card, `tip`) | `ChartTooltipContent` (`tip`, or recharts' `payload` read through the config: `nameKey`, `labelKey`, `formatter`). `ChartTooltip` is recharts' Tooltip with the kit's glide, crosshair and card. On the phone, hand `ChartTooltipContent` to gifted-charts' `renderTooltip` or `pointerLabelComponent`. |
| ChartLegend, ChartLegendContent | `Legend` (`series`) | `ChartLegendContent` (the series toggles: `series`, or the config). `ChartLegend` is recharts' Legend, for a key inside the plot (web). |
| BarChart, LineChart, DonutChart, ComboChart, RadarChart, Breakdown | `height` / `size` in px; `styles` | `height` / `size` a step; `classNames` (by slot: `combo-chart-plot`, `breakdown-part`…), `className` is the Card; new `bare` (no Card frame, a smaller title: a chart in a message), `error`, and `config` (all but Breakdown); Breakdown, PeriodCompare and MetricTabs take `headingLevel`. |
| GaugeChart, GoalRings, MetricTabs, PeriodCompare | `size` / `height` in px | steps; `bare`, `error`, `headingLevel`; GoalRings takes `size`. |
| KpiCard, StatTile | `styles` | `classNames` (`kpi-card-trend`…), `className` and native props on the root (a labelled group: a passed `id` and `aria-label` name it) |
| MetricValue, Delta, Meter, ProgressRing | `styles`, px sizes | `classNames`; ProgressRing `size` a step, `tone="danger"` (was `"negative"`) |
| Sparkline, SparkBars | `width`, `height` in px; `tone="negative"` | steps, and `width="full"`; `tone="danger"` |
| Pagination | `styles` | `classNames` (`pagination-summary`, `-pages`, `-gap`, `-item`, `-choice`). A `jump` past twelve pages is a Combobox, so a page number can be typed. |
| Table | the data-driven table (`columns`, `rows`, `rowKey`, `sort`, `selectable`, `pageSize`, `renderCell`, …) | **now the standard parts**: `Table` (`label`, `dense`, `maxHeight`, `className`, `containerClassName`), `TableHeader`, `TableBody`, `TableFooter`, `TableCaption`, `TableRow` (`selected`, `last`), `TableHead` (`align`, `check`, `sort`, `onSortChange`, `firstDirection`: a sort button with `aria-sort`), `TableCell` (`align`, `check`, `wrap`). The phone's are plain views in a column and a row. |
| DataTable | (was `Table`) | takes what `Table` took (`columns`, `rows`, `sort`, `selectable`, `pageSize`, `total`, `renderCell`, `renderActions`, `onRowPress`, `narrow`, `dense`, `maxHeight`, `loading`, `empty`, …), with `classNames` in place of `styles`. New: `groupBy` and `renderGroup` (rows that share a value sit under one heading with their count). A row press ignores clicks inside any control (`[role=button]`, `[role=switch]`, `[role=combobox]` join the ones already skipped). Its trend cell is a `Sparkline`. On the web and desktop `onRowPress(key, row)` is `onRowClick(key, row, event)`. |

Chart colours come from the config: `config={{ fabric: { label: "Fabric", color: "#0b5fff" } }}`. A key with no colour takes its scheme's, else the palette's at its place. On the web the figure writes `--color-<key>` for your own drawing. A library is handed `useChart().colors[key]`, a plain colour.

## Tokens

### The names

The 1.2 names are the 2.0 names. The token tree is the 1.2.0 category-first tree (`color.text.muted`, `size.control.md`, `font.size.body`, `radius.card`) with its CSS variables (`--af-color-text-muted`). What 1.2 renamed from 1.1 is in [`reports/migration/tokens-2.md`](reports/migration/tokens-2.md) and [`tokens-2.json`](reports/migration/tokens-2.json): that map is the 1.1 → 1.2 one, not a 2.0 one, and `af-tokens-codemod` applies it. The rules are in `packages/core/src/naming.ts` and `GLOSSARY.md`:

- a semantic token is `category.property.role`: `color.text.on-brand`, `size.control.md`, `font.size.body-sm`;
- a component token is `componentId.key`, one camelCase key in whole words that ends in what the value is: `chip.removeSize`, `select.panelMaxHeight`;
- the variable is `--af-` plus the kebab-cased path;
- a mode (light, dark, web, mobile) is never in a name.

Changes in 2.0:

| Change | What to do |
|---|---|
| Removed: `iconButton.badgeOffsetX`, `iconButton.badgeOffsetY`, `iconButton.badgeRight`, `iconButton.badgeTop` | use scale classes (`-top-0.5 -right-1`) |
| New (public): `color.background.inverseBrandHover`, `color.background.inverseSuccess`, `color.border.entry`, `color.border.input`, `effect.scrim.blur`, `font.letterSpacing.wide`, `font.lineHeight.snug`, `font.lineHeight.relaxed`, `font.weight.action`, `opacity.hint`, `opacity.pending`, `radius.action`, `radius.banner`, `radius.segment`, `radius.tile`, `size.control.actionSm`, `actionMd`, `actionLg`, `actionInline`, `fieldMd`, `size.layout.paneList`, `paneAside`, `contentReading`, `prose`, `dialogAuth` | a theme may set them: they are the "roles" below |
| Internal: primitives (`--af-p-…`) and the pictures of OS chrome (`os`, `osBadge`, `osNotification`, `osTray`, `osMenu`, `osWindow`, `osHeader`), plus one component's private geometry | they resolve and can be themed, but are not in the docs, `llms.txt` or `pnpm describe tokens`. [`reports/migration/tokens-internal.md`](reports/migration/tokens-internal.md) lists them. |
| `@antfabric/ui-core/descriptions` and `/naming` | the token prose and the naming functions: import from there |
| Geist is the only typeface | Figtree's files are no longer shipped. Geist Mono's files are not shipped either, so `font.family.mono` falls back to the system monospace. Satoshi is never shipped (licence): pass your own in `fonts`. |

### The 1.1 and 1.2 renamed names are gone

The 428 token names renamed in 1.1 and 1.2 (`fg.muted`, `surface.card`, `control.hMd`…) kept working through 1.x as deprecated aliases. 2.0 ships none of them:

- no `--af-<old-name>` variable in the stylesheet (`deprecatedCss()` and `tokensCss({ deprecated })` are removed);
- no old key on `t` in either kit;
- no `$deprecated` alias leaf in `tokens.json`;
- `DeprecatedTokens`, `DeprecatedTokenPath`, `renames`, `canonicalPath`, `isDeprecatedPath` and `DEPRECATED_SINCE` left core's root;
- `defineTheme` given an old path in `tokens` throws, naming the new path.

Theme ids do not move: they are still hashed over the names the tokens had when ids were first made. `@antfabric/ui-core/renames.json` is still shipped, for the codemod. If you still read an old name anywhere (`t.fg.…`, `var(--af-fg-muted)`, a theme's `tokens`), run it before you upgrade:

```bash
npx af-tokens-codemod src --dry
npx af-tokens-codemod src
```

### The Tailwind vocabulary

`theme.css` adds a second way to say a token: 264 standard names (273 CSS variables, since nine type roles add a line height), each an alias of one `--af-…` token. A name that takes over a 1.2 token keeps its 1.2 values in every theme, scheme, profile and OS. The mapping is `packages/core/src/semantic.ts`, listed in [`reports/2.0/semantic-tokens.md`](reports/2.0/semantic-tokens.md), and as data in `@antfabric/ui-core/semantic.json`. The ones a product reads most:

| Tailwind role | The 1.2 token |
|---|---|
| `bg-background` | `color.background.page` |
| `text-foreground` | `color.text.body` |
| `text-foreground-strong`, `-subtle`, `-faint` | `color.text.strong`, `subtle`, `faint` |
| `text-muted-foreground` | `color.text.muted` |
| `bg-card`, `text-card-foreground` | `color.background.card`, `color.text.body` |
| `bg-primary`, `text-primary-foreground` | `color.background.brand.default`, `color.text.onBrand` |
| `bg-secondary` | `color.background.card` (AntFabric's secondary Button is card-coloured, not shadcn's grey) |
| `bg-destructive`, `text-destructive-text` | `color.background.danger.default`, `color.text.danger` |
| `text-success`, `text-warning`, `text-info` | each status's ink (`color.text.success`…): they have no fill of their own |
| `border-border`, `border-input` | `color.border.default` / `subtle`; `border-input` is the field edge, set per theme |
| `border-emphasis`, `border-strong` | `color.border.default`, `color.border.strong` |
| `ring` | the focus ring |
| `h-control-sm`, `-md`, `-input`; `h-action-sm`, `-md`, `-lg` | `size.control.*`; `size.control.actionSm`, `actionMd`, `actionLg` |
| `rounded-card`, `rounded-panel`, `rounded-control`, `rounded-action`, `rounded-tile` | `radius.card`, `panel`, `control`, `action`, `tile` |
| `w-sidebar`, `w-rail`, `max-w-content-prose` | `size.layout.sidebar`, `rail`, `prose` |
| `text-body`, `text-body-sm`, `text-h1`… (size and line height) | `font.size.*` with `font.lineHeight.*`. `text-size-<role>` sets the size alone. |
| `font-action`, `tracking-wide`, `tracking-caps` | `font.weight.action`, `font.letterSpacing.wide`, `caps` |
| `shadow-menu`, `shadow-card` | `elevation.shadow.*` |
| `z-modal`, `duration-fast`, `ease-standard`, `opacity-disabled` | `zIndex.modal`, `motion.duration.fast`, `motion.easing.standard`, `opacity.disabled` |

Use these in your own `className`, or keep reading `t.color.text.muted` and `var(--af-color-text-muted)`: both resolve. A colour with an opacity modifier (`bg-primary/50`), `color-mix()`, Tailwind's default palette (`bg-red-500`), container queries and `sm:` breakpoints are not part of the vocabulary: the kit's own classes use none.

## Themes

`defineTheme({ name, extends, brand, fonts, tokens })` works as in 1.2, without `recipes` ("Theme recipes"): a theme is an override set over the tokens, `extends` defaults to `themes.neutral`, and `themes.antfabric` is AntFabric's look. The root is `AntFabricRoot theme={…}` (web) or `ThemeProvider theme={…}` (phone). A brand (`primary`, `accent`, `soft`, `softHover`, `onSoft`, `tint`, `fonts`) is still part of a theme and still moves only the brand paths. Light and dark is `scheme`.

What changed is where the two shipped themes differ. In 1.2 `neutral` changed a component with a recipe override (Button's radius and weight, a pill that becomes a rounded rectangle). In 2.0 each of those differences is a **semantic role** that a theme sets with `tokens`:

| Role (utility) | Token | antfabric | neutral | Replaces the 1.2 recipe override |
|---|---|---|---|---|
| `rounded-action` | `radius.action` | pill | 6 | Button, nav-rail pill, retry and resume buttons |
| `font-action` | `font.weight.action` | semibold | 500 | Button's weight |
| `h-action-sm`, `-md`, `-lg` | `size.control.actionSm`, `actionMd`, `actionLg` | `xs`, `md`, `xl` | `sm`, `md`, `input` | Button's heights |
| `h-field-md` | `size.control.fieldMd` | `lg` | `md` | Select's height |
| `border-input` | `color.border.input` | `border.subtle` | `border.default` | a field's edge (Select, TextField, SearchField, Dialog's field) |
| `rounded-segment`, `h-segment` | `radius.segment`, `segmentedControl.height` | pill, 32 / 36 | 4, 26 / 24 / 34 | the segmented control's tab and card |
| `opacity-hint` | `opacity.hint` | 0.7 | 1 | the shortcut's fade on Button |
| `bg-inverse-primary-hover` | `color.background.inverseBrandHover` | brand | its brand hover | Button `ink` hover |
| `bg-inverse-success` | `color.background.inverseSuccess` | brand | the success ink | Toast's success mark |
| `opacity-pending` | `opacity.pending` | the muted fade | 1 | Message's sending fade |
| `border-entry` | `color.border.entry` | `border.muted` | `border.default` | QuestionPanel's fields |
| `h-action-inline` | `size.control.actionInline` | 22 | 24 on the web and desktop | ConnectionBanner's Try now |
| `rounded-banner` | `radius.banner` | pill | 10 | UpdateBanner's pill |
| `rounded-tile` | `radius.tile` | 10 | 10 | MessageActions' bar, AttachmentCard's chip |

```ts
import { defineTheme, themes } from "@antfabric/ui-core";

export const acme = defineTheme({
  name: "acme",
  extends: themes.neutral,
  brand: { primary: "#0b5fff" },
  tokens: {
    shared: {
      radius: { action: 999 },                  // pill buttons: rounded-action
      font: { weight: { action: 600 } },        // font-action
    },
  },
});
```

If your theme sets none of these, it draws what `neutral` draws. A theme that wants AntFabric's pills sets `radius.action`.

Also in 2.0:

- `neutral`'s table row rule is the shared border colour (`#e4e4e7` light, `#27272a` dark), where 1.2 drew `#e7e7e7` / `#2c2c2f`. AntFabric's is unchanged.
- The neutral theme's recipe overrides for components other than Button, Select and Dialog are gone, replaced by the roles above.
- `AntFabricRoot css="theme"` still ships only the theme's sheet. A theme must still go through `defineTheme`: its values may not carry `;{}<>`, backslashes or comment markers.

## Theme recipes

The 1.2 recipe engine is gone. Every component draws from its spec of classes, so there is nothing for a recipe override to change. Removed from `@antfabric/ui-core`: `defineTheme({ recipes })`, `ThemeRecipes`, `Theme.recipes`, `recipes`, `defineRecipe`, `recipeFor`, `RecipeOverride` and the rest of the recipe module. Removed from both kits: `useRecipe`, `PartStyles` and `partStyle`.

- `defineTheme` given a non-empty `recipes` throws, naming it. An empty `recipes: {}` (a 1.x theme stored as JSON) is accepted.
- A theme that had no recipe overrides keeps its id. One that had them gets a new id: `neutral` and every theme that extends it. A product that stored a scoped sheet under the old id rebuilds it with `themeCss(theme)`.

Move each recipe override to one of three places:

| 1.2 recipe override | 2.0 |
|---|---|
| A value every component of a kind shares (the action radius, the label weight, the sm / lg heights) | the role's token in `tokens`: `radius.action`, `font.weight.action`, `size.control.actionSm` / `actionLg` (table above) |
| A colour or a state's fill | the semantic colour token the role reads (`color.background.brand.hover` for `hover:bg-primary-hover`) |
| One component's one part, in one place | `className` on that part, or `classNames={{ "<data-slot>": "…" }}` on a pattern |

`neutral`'s own Button, Select and Dialog overrides are now roles, so a theme that extends `neutral` draws what it drew in 1.2.

## Theme keys nothing reads

2.0 draws every component from its spec of classes, so the 1.2 recipes that read the component tokens went with it: `dialog.bodyMaxHeight` (DialogBody draws `max-h-70`), `table.headerColor` (a head cell draws `bg-recessed`), `button.labelFontSizeLg` (a large Button draws `text-size-body-sm`) and the rest of the table below. The tokens stayed in `tokens.ts`: `defineTheme` still takes them, `themeCss` still writes their variables and `tokens.json` still lists them, but no component reads one, so a theme that sets one changes nothing anyone sees.

2.11.0 deprecates each of them. Nothing is removed: every variable is still written, and no theme's id and no render moves.

- The types mark each key `@deprecated`, with what to write instead: an editor offers it struck through in a theme's `tokens` and on `t` and shows the note on hover, and a read of one (`t.dialog.bodyMaxHeight`) is reported deprecated, which `@typescript-eslint/no-deprecated` turns into a lint error.
- `defineTheme` warns once per key, in development, when a theme's own `tokens` set one: the theme, the layer, the key, its variable and what to write instead. A parent's keys (`extends`) and a preset's are not warned about.
- `tokens.json` gives each one `$deprecated`, the same note, and `pnpm describe tokens --deprecated` lists them.
- 3.0 removes them.

Move off a key one of three ways:

1. **A semantic role**, for a look every component of a kind shares. `table.headerColor` is what `bg-recessed` draws, `color.background.recessed`: set that in the theme, and every recessed surface moves with it.
2. **`className` on the part**, or `classNames` keyed by `data-slot` on a pattern, for one component in one place: `<DialogBody className="max-h-140">`.
3. **A variable of your own in the theme's `vars`**, with a class over it, for a value that follows the scheme, the platform or the OS: `vars: { shared: { "--ds-dialog-body": "560px" } }` and `<DialogBody className="max-h-(--ds-dialog-body)">`.

`neutral` still sets five of them until 3.0: `table.headerColor`, `table.rowHoverColor` and `table.dividerColor` in both schemes, and `osMenu.macItemH` and `osMenu.macTitleH`. They draw nothing, as in 2.0, and a theme that extends `neutral` hears no warning for them.

<!-- deprecated-keys:start (generated by pnpm tokens:build) -->

266 keys in 42 groups. Internal keys are left out of the documented set but resolve and can be themed like the rest.

| Group | Component | Public keys | Internal keys | Instead |
|---|---|---|---|---|
| `agentSteps` | AgentSteps | `iconSize` | `markerSize` | AgentSteps draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `breadcrumbs` | Breadcrumb | none | `crumbMaxWidth`, `recordingDotSize`, `recordingGap` | Breadcrumb draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `button` | Button | `iconSizeLg`, `iconSizeMd`, `iconSizeSm`, `labelFontSizeLg`, `labelFontSizeMd`, `labelFontSizeSm` | none | `iconSizeLg`: Button lg draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. `iconSizeMd`: Button md draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. `iconSizeSm`: Button sm draws its icon `size-icon-sm` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.sm`, which moves every icon of that size. `labelFontSizeLg`: Button lg draws its label `text-size-body-sm` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.bodySm`, which moves every text of that role. `labelFontSizeMd`: Button md draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. `labelFontSizeSm`: Button sm draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. |
| `chart` | BarChart, Breakdown, ComboChart, DonutChart, GaugeChart, GoalRings, LineChart, Meter, MetricTabs, PeriodCompare, ProgressRing, RadarChart, SparkBars, Sparkline | `donutSize`, `gaugeWidth`, `ringSize` | `keyWidth`, `partMinWidth`, `ruleHeight`, `sideWidth`, `splitGap`, `splitHeight`, `splitMinWidth`, `tabMinWidth` | `donutSize`: DonutChart's size is its `size` prop (`"50"` is `size-50`, 200): pass another step. `gaugeWidth`: GaugeChart's width is its `size` prop (`"70"` is `w-70`, 280): pass another step. `keyWidth`, `partMinWidth`, `ruleHeight`, `sideWidth`, `splitGap`, `splitHeight`, `splitMinWidth`, `tabMinWidth`: The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. `ringSize`: GoalRings' size is its `size` prop (`"47"` is `size-47`, 188): pass another step. |
| `checkbox` | Checkbox, Composer, ContextMenu | none | `tickSize` | Checkbox, Composer and ContextMenu draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `chip` | Chip | `maxWidth`, `paddingX` | none | Chip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `choice` | Checkbox, RadioGroup, Select, Switch | `dotSize`, `ringWidth` | `pillGap`, `ringOffsetY` | Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `commandPalette` | Command | `fieldPaddingY`, `optionPaddingX`, `width` | `listMaxHeight`, `slotSize` | Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `connectionBanner` | ConnectionBanner | `actionHeight`, `paddingY` | none | `actionHeight`: ConnectionBanner's retry is `h-action-inline`: set the role `size.control.actionInline` (it moves every inline action), or give the part a `className`. `paddingY`: ConnectionBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `contextMenu` | ContextMenu | none | `emojiFontSize`, `emojiGridFontSize`, `sceneOffsetX` | ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `dialog` | Dialog | `iconSize` | `actionMinWidth`, `bodyGap`, `bodyMaxHeight` | `actionMinWidth`: DialogFooter makes each button at least `*:min-w-28` (112): give it `className="*:min-w-32"`, or one Button its own `min-w-*`. `bodyGap`, `iconSize`: Dialog draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). `bodyMaxHeight`: DialogBody scrolls past `max-h-70` (280): give it `className="max-h-140"`, or a theme `vars` value and `max-h-(--ds-dialog-body)` over it. |
| `fab` | Fab | `markSize`, `size` | none | Fab draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `hoverCard` | HoverCard | `avatarSize` | `guestHeight`, `guestPaddingX`, `headGap`, `presenceDotSize` | HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `inAppBanner` | InAppBanner | `width` | `dismissInset` | InAppBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `kpi` | KpiCard, Meter, MetricTabs, PeriodCompare, ProgressRing, SparkBars, StatTile | `chipSize`, `meterCompactWidth`, `meterHeight` | `cardTrendHeight`, `meterMinWidth`, `tileBarsWidth`, `tileTrendHeight`, `tileTrendWidth` | The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `menu` | ContextMenu | `rowHeightCoarse`, `width`, `widthContext` | none | ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `mobileHeader` | MobileHeader | none | `largeTitleLineHeight`, `rowMinHeight`, `titleInset` | MobileHeader draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `navRail` | NavRail, WorkspaceSwitcher | `itemSize`, `logoRadius`, `logoSize`, `widthOpen` | `badgeOffsetX`, `badgeOffsetY`, `chipHeight`, `logoFontSize` | NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `notificationItem` | NotificationItem | `tileSize` | `kindBadgeRadius`, `kindBadgeSize`, `metaGap`, `textGap` | NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `notificationSchedule` | NotificationSchedule | `width` | `noteMaxWidth` | NotificationSchedule draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `osBadge` | AppBadge | none | `androidDot`, `androidDotInset`, `browserFavicon`, `browserFaviconLabel`, `browserFaviconRadius`, `browserHang`, `browserStripW`, `browserTabH`, `browserTabW`, `iosHangX`, `iosHangY`, `iosPadX`, `iosSize`, `iosTilePadX`, `iosTilePadY`, `linuxH`, `linuxHangX`, `linuxHangY`, `linuxLabel`, `linuxMinW`, `linuxPadX`, `macHangX`, `macHangY`, `macIconRadius`, `macIconSize`, `macRunDot`, `macSize`, `winBarH`, `winBarW`, `winButtonSize`, `winHangX`, `winHangY`, `winPadX`, `winSize`, `winTaskbarH` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `osHeader` | MobileHeader, TabBar | none | `androidHomeBarH`, `androidHomeBarW`, `androidNavH`, `iosHomeBarH`, `iosHomeBarW`, `islandH`, `islandTop`, `islandW`, `punchSize`, `punchTop` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `osMenu` | AppMenuBar | none | `linuxItemH`, `macBarH`, `macDropPad`, `macDropRadius`, `macDropTop`, `macGlassRadius`, `macItemH`, `macTitleH`, `macTitlePadX`, `winFlyoutLeft`, `winFlyoutTop`, `winRadius` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `osNotification` | OsNotification | none | `androidFieldH`, `androidFieldRadius`, `androidIconSize`, `androidRadius`, `badgeEdge`, `badgeSize`, `browserActionH`, `closeHang`, `fieldH`, `iconSize`, `iosActionRadius`, `iosBody`, `iosControlH`, `iosFieldRadius`, `iosHairline`, `iosHeader`, `iosIconSize`, `iosLine`, `iosMenuRadius`, `iosMenuW`, `iosRadius`, `iosTime`, `linuxActionH`, `macActionH`, `macIconSize`, `sendSize`, `sliverFarH`, `sliverH`, `w`, `winSendSize` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `osTray` | TrayMenu | none | `glyph`, `linuxBarH`, `linuxRowH`, `macRowH`, `sheetW`, `statusBarH`, `statusGap`, `statusItemH`, `submenuTop`, `winRowH`, `winTaskbarH` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `osWindow` | Breadcrumb, TitleBar | none | `linuxCaption`, `macLight`, `macLightsInset`, `macLightsW`, `winCaptionW` | A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). |
| `permissionPrompt` | PermissionPrompt | `tileSize`, `width` | `addressHeight`, `lockSize` | PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `questionPanel` | QuestionPanel | `maxWidth` | `argKeyMinWidth`, `argsMaxHeight`, `confirmInset`, `detailsMaxHeight`, `elbowHeight`, `elbowRadius`, `elbowWidth`, `keySize` | `argKeyMinWidth`, `argsMaxHeight`, `confirmInset`, `detailsMaxHeight`, `elbowHeight`, `elbowRadius`, `elbowWidth`, `keySize`: QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). `maxWidth`: QuestionPanel is at most `max-w-170` (680): give it a `className`. |
| `radioGroup` | RadioGroup | none | `cardMinWidth` | RadioGroup draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `segmentedControl` | Toggle, ToggleGroup | `paddingX` | `cardInset`, `countSize` | Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `select` | Select | `chipPaddingLeft`, `linkHeight`, `linkPaddingX`, `paddingLeftSm`, `panelPadding` | `chipHeight`, `dotGap`, `panelMaxHeight`, `panelMinWidth`, `triggerGap` | Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `sessionState` | SessionState | `tileSize`, `width` | `proseMaxWidth` | SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `sheet` | ContextMenu, Dialog, Drawer, InAppBanner, NotificationSchedule, PermissionPrompt, Select, Sheet, TabBar, UpdateBanner, WorkspaceSwitcher | none | `contentMinHeight`, `titleLineHeight` | Sheet, Drawer and the phone's sheets draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `sidebarSection` | SidebarItem, SidebarSection | none | `hashWidth`, `sectionGap`, `sectionHeaderHeight`, `sectionPaddingTop` | SidebarItem and SidebarSection draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `switch` | Switch | `thumbSize`, `trackHeight`, `trackPadding`, `trackWidth` | none | Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `tabBar` | TabBar | `itemHeight` | `badgeOffsetX`, `itemSizeSqueezed`, `labelLineHeight`, `labelMaxWidth` | TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `table` | DataTable, Table | `cellPaddingX`, `denseRowHeight`, `dividerColor`, `headHeight`, `headerColor`, `rowHeight`, `rowHoverColor`, `rowSelectedColor` | `checkWidth`, `sparkHeight`, `sparkWidth` | `cellPaddingX`: TableHead and TableCell pad `ps-3 pe-3` (12): restyle them with `className`. `checkWidth`: The selection column's TableHead and TableCell are `w-10` (40): restyle them with `className`. `denseRowHeight`: A `dense` table's TableCell is `h-9` (36): restyle it with `className`. `dividerColor`: A row's rule is `border-b-border`: set `color.border.subtle` in the theme (it moves every subtle edge), or give one table's parts a `className`. `headHeight`: TableHead is `h-9` (36): restyle it with `className`. `headerColor`: TableHead fills `bg-recessed`: set `color.background.recessed` in the theme (it moves every recessed surface), or give one table's parts a `className`. `rowHeight`: TableCell is `h-11` (44): restyle it with `className`. `rowHoverColor`: A row's cells fill `group-hover/row:bg-accent` under the pointer: set `color.background.hover` (it moves every hover fill), or give one table's parts a `className`. `rowSelectedColor`: A selected row's cells fill `bg-data-accent-soft`: set `color.background.data.accentSoft` (it moves every surface on it), or give one table's parts a `className`. `sparkHeight`, `sparkWidth`: DataTable and Table draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). |
| `tabs` | Tabs | `indicatorRadius` | `countSize` | Tabs draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `thinkingIndicator` | ThinkingIndicator | `maxWidth` | `cellRadius`, `cellSize`, `markWidth` | `cellRadius`, `cellSize`, `markWidth`: ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). `maxWidth`: ThinkingIndicator is at most `max-w-120` (480): give it a `className`. |
| `tooltip` | Tooltip | `paddingX`, `paddingY` | `kbdFontSize`, `kbdHeight` | Tooltip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `updateBanner` | UpdateBanner | `bannerWidth`, `buttonSize`, `cardPaddingX`, `cardPaddingY`, `cardWidth` | `dotInset`, `versionTileSize` | UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |
| `workspaceSwitcher` | WorkspaceSwitcher | `menuRowHeight`, `menuWidth`, `tileRadius`, `tileRingWidth` | `badgeOffsetX`, `badgeOffsetY`, `markerOffsetY`, `markerRadius`, `markerWidth` | WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). |

<!-- deprecated-keys:end -->

## What the typechecker cannot see

These change what is drawn or announced, not what compiles.

- **The Tailwind build is part of the install.** Without `@import "@antfabric/ui-core/theme.css"` and the `@source` paths, components render unstyled. On the phone, without Uniwind's Metro plugin the `className`s do nothing and the app draws plain views.
- **Hover, focus and pressed come from CSS variants now** (`hover:`, `focus-visible:`, `active:`), not from the kit's `useInteraction` state. A test that forces a state through the kit's old hook has nothing to force; the catalogue forces with `data-af-force`.
- **Tooltip is a behaviour.** It opens on hover (after 320 ms) and on keyboard focus, closes on Esc, blur and a press, and its bubble can be hovered. 1.2's Tooltip took `open` and drew its own trigger.
- **Select.** The washed row in an open list follows keyboard focus (Radix's `data-highlighted`). Search is not in Select any more. On the web, a Radix Select locks the page's scroll while open.
- **Menus.** The panel is placed by Radix: it flips where there is no room, scrolls inside the room measured and gives focus back to the trigger. Opened by pointer, focus is on the panel; from the keyboard, on the first row. A disabled row is skipped by the arrow keys. Say why in its description.
- **Dialog.** Esc and the scrim only close (`onOpenChange(false)`); Cancel is its own button. A confirm is an `AlertDialog`: the app confirms first, with no latch. Two modal dialogs stack.
- **A field's accessible name** inside a dialog or a sheet comes from its `FieldLabel`. A test that finds a field by an old name fails.
- **Phone form dialogs gain a 28pt gap** between the field and the actions (1.2 drew none). Owner decision, 27 November 2026.
- **Neutral's table rows** use the shared border colour (above).
- **AI tag letter spacing.** The Message AI tag's tracking is 0.08em (the `caps` role), where 1.2 drew 0.06em.
- **Row 240.** QuestionPanel's answer rows and the thinking lattice are 2px shorter than 1.2: the row padding is 7, not 8 (36 tall with its hairline, from 38), and the lattice's head is 20, from 22.
- **Item's tile** is 10px (the `rounded-tile` role). **Empty's description** has a 19px line height.
- **Toast's chips** share the inverse roles (a 16% hover, a 9px radius).
- **Phone Drawer and ContextMenu sheets.** The Drawer keeps its Liquid Glass. The ContextMenu's sheet is a plain card for now.
- **Emoji.** The emoji glyph on the phone is the `h1` role (28pt, from 26). Each emoji is a 44pt button.
- **Radix on the web scrolls and traps focus for you.** A product that added its own scroll lock or focus trap around a dialog can drop it.
- **`announce()`.** Status text is still not a live region: a component says its status through the page's announcer. A test that does `getByRole("status")` still fails; assert the announcement.
- **Bundle.** `./data` still brings recharts (web) and gifted-charts (phone); the root does not.
- **Not run yet.** The phone has been checked on the iOS Simulator (iPhone 18 Pro, iOS 27), light and dark, `antfabric` and `neutral`. It has not been run on Android, and Tauri has not been run on Windows or Linux. Test them in your app.

### Not in 2.0

`onDismiss(reason?)` on Alert, UpdateBanner, ConnectionBanner and Toast (`reports/migration/vocabulary-2.0.md`) is not made: its reasons are not defined yet. Adding an optional argument breaks nothing, so it can come in a 2.x minor. `onDismiss()` is as in 1.2.

## Checklist

One step each, with what to see.

1. **Versions.** `pnpm ls @antfabric/ui-core @antfabric/ui-react @antfabric/ui-react-native` lists `2.0.x` for each, one version of core. **Check:** `pnpm why @antfabric/ui-core` shows one.
2. **Web styling.** Your stylesheet imports Tailwind, `theme.css` and both `@source` lines. **Check:** a primary `Button` is filled, and `getComputedStyle(document.body).getPropertyValue("--primary")` is not empty inside the root.
3. **Phone styling.** `uniwind` is `1.14.0` exactly, `metro.config.js` uses the plugin, `global.css` imports both files, and `ThemeProvider portalHost` is on the outermost provider. **Check:** a Button on the device draws its fill, and a Dialog opens over the whole screen.
4. **Imports.** **Check:** `grep -rnE "IconButton|InlineBanner|ProgressBar|EmptyState|TextField|TextArea|FormField|SegmentedControl|ListItem|BottomSheet|CommandPalette|ToastRegion|Breadcrumbs\b|\bDivider\b|\bMenu\b" src` prints nothing that is a kit import.
5. **Core's root.** **Check:** `grep -rnE "descriptions|namingJson|glossaryMd|semanticNameProblems|tokenNameProblems" src` finds only imports from `@antfabric/ui-core/descriptions` and `/naming`.
6. **`styles`.** **Check:** `grep -rnE "styles=\{" src` prints nothing on a kit component.
7. **Events.** **Check:** a click on a web `Button`, `Card`, `Fab`, `Chip` and `ReactionPill` calls your `onClick` with an event; a tap on the phone calls `onPress`.
8. **Props.** Search for the props the kit dropped:

   ```bash
   grep -rnE "label=|iconLeading=|iconTrailing=|full\b|variant=\"danger\"|tone=\"error\"|tone=\"negative\"|deciding|sending=|uploading=|placement=|kind=\"confirm\"|actionLabel=|onAction=|closed=" src
   ```

   **Check:** nothing left is a kit component's prop.
9. **Chart sizes.** **Check:** no chart `height`, `size` or `width` is a number. `grep -rnE "(height|size|width)=\{[0-9]" src` prints nothing on a chart.
10. **Tokens.** Run `npx af-tokens-codemod src --dry`. **Check:** it changes nothing, and `grep -rnE "iconButton\." src` prints nothing.
11. **Theme.** **Check:** `defineTheme` does not throw: your theme has no `recipes` and no old token name. The root carries `data-af-theme-id` (unless the theme is `themes.antfabric`). In development the console shows no `defineTheme(…)` warning about a key nothing reads; move each one it names ("Theme keys nothing reads").
12. **Strings.** **Check:** your `strings` overrides use no removed key (`text-field`, `table`, `toast-region`, `command-palette`, `menu`, `hover-card`, `icon-button`…).
13. **Typecheck and tests.** **Check:** the typecheck is clean; update tests that look up a field by its old name, a tooltip by its old trigger, or `role="status"`.
14. **Look.** In light and dark, on the web and the phone: open a dialog, a menu, a select, a toast, an empty state, a data table and one chart. **Check:** keyboard focus rings show, Esc closes the top overlay only, and a screen reader names each field from its label.
