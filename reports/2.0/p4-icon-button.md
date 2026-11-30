# 2.0, P4: IconButton is Button `size="icon"`, and SearchField

27 November 2026 · for MIGRATION-2.0 · the parity reasons in `reports/parity.json` point here.

## IconButton → Button

`IconButton` is removed (no alias). Its look and behaviour are `Button`'s standard icon sizes (shadcn's `icon`, `icon-sm`, `icon-lg`).

| 1.2 `IconButton` | 2.0 |
|---|---|
| `size="md"` (32 web, 28 desktop, 40 phone) | `size="icon"` (`size-control-icon`: the same box) |
| `size="sm"` (24 web, 24 desktop, 32 phone) | `size="icon-sm"` (`size-control-icon-sm`: the same box) |
| (none) | `size="icon-lg"` is new: the large button's height as a square (`size-action-lg`: 44 web, 42 desktop, 56 phone) |
| `icon="x"` `label="Close"` | `<Button size="icon" aria-label="Close"><Icon name="x" /></Button>` (`accessibilityLabel` on the phone) |
| `variant` ghost (default) / solid / outline | `variant` ghost (now written) / primary / secondary |
| `variant="soft"` (grey fill) | `variant="ghost" className="bg-muted text-foreground"` (a Button's `soft` is the brand tint) |
| `shape="square"` | `className="rounded-control"` (an icon Button is a circle) |
| `tone="danger"` | `className="hover:text-destructive-text hover:bg-destructive-soft active:text-destructive-text active:bg-accent-active"` (the planned `variant: "danger"` is a filled Button, not this) |
| `active`, `toggle`, `onActiveChange` | `aria-pressed={on}` and the app flips `on` in `onClick` (`onPress`). Button draws the coral wash for `aria-pressed` (and for `aria-expanded`, so a menu button lights while its menu is open) |
| `badge`, `dot` | a `<Badge count max={9} className="absolute -top-0.5 -right-1" />` child; the name carries the count (`aria-label="Notifications, 4 unread"`) |
| `avatar` | `<Avatar … decorative className="size-full" />` child (hidden from screen readers; the label names it) |
| `onPress` (web and phone) | `onClick` on the web and desktop, `onPress` on the phone |
| `part="clear"` (a part of another component) | `data-slot="search-field-clear"` (the phone Button takes `data-slot` too) |
| `styles`, `strings.labelWithUnread` | gone: `className`; the unread name is the owner's string (`labelWithUnread` on Composer, MessageActions, TitleBar, WebTopBar, MobileHeader) |
| token `iconButton.badgeOffsetY`, `iconButton.badgeOffsetX` | removed: scale classes |

### Every 1.2 behaviour, and where it went

- `label` as the accessible name and the tooltip: `aria-label`, and Button sets `title` from it on an icon size (`title` still wins); the phone's is `accessibilityLabel`.
- The avatar face (hidden from AT, fills the box, takes the shape): an `Avatar` child.
- The badge (capped at 9+, dot, the count joins the name): a `Badge` child and the owner's name.
- Pointer-coarse box: `pointer-coarse:size-10` / `size-8` (the phone's sizes), in the spec: no `matchMedia` call, so it no longer throws under jsdom (audit L8) and the literal is gone (audit S1-22).
- The phone's 44pt hit slop (`hitSlopTo(target.min, drawn, drawn)` for the icon sizes: the width too, as 1.2's IconButton passed `(target.min, side, side)`) and 0.92 press scale: in the phone Button, from the icon size.
- Pressed and toggled states (`aria-pressed` / `accessibilityState.selected`, the coral wash, hover and pressed over it): the spec's `aria-pressed:` classes, and `buttonPhone` on the phone.
- Destructive tone (`variant="destructive"`; 1.2's `danger`), soft, solid, outline, ghost: composition, above.
- Disabled (opacity, `not-allowed`), focus ring, transition (`transition-press`: the fill and ink over `duration-fast`, the press scale on the out curve), `data-af-press`, `type="button"`, `flexShrink: 0`, the column box and the inherited type: Button's own, held to 1.2's.
- `self-start`: an icon size does not set it (1.2's IconButton never did), so a row's `items-center` centres it.

### The proof

The look was captured before any edit (`pnpm check --capture-look icon-button`: 187 renders per platform, every state, OS, theme and example) and compared with the same renders drawn through the new composition. On web and desktop the only difference was the avatar's wrapper span (an `Avatar` fills the button now). On the phone: `flex-shrink: 0` on the root (React Native's default) and, in the focus state, Button's ring, which 1.2's phone icon button did not draw. Parents' snapshots move by one declaration each (`background: none` → `transparent` on the web, `flex-shrink: 0` on the phone): accepted per key in `parity.json`.

## SearchField (a pattern)

Kept as `SearchField`, drawn from the 2.0 parts (Icon, Spinner, Button, Kbd) in a box of its own: an InputGroup's box differs on every axis (44px on a card fill with an inset ring against 36px on the hover wash with an outline), so composing it would override every class. Its slots are `search-field`, `search-field-icon`, `-spinner`, `-input`, `-clear`, `-shortcut`, `-launcher-label` and `-launcher`; the neutral theme's override (control.md, the default edge) is the roles `h-field-md` and `border-input`.

| 1.2 | 2.0 |
|---|---|
| `busy` | `loading` (the planned rename, `vocabulary-2.0.md`) |
| `onPress` (launcher) | `onClick` on the web and desktop |
| `styles` | `classNames` by `data-slot`; `className` is the box |
| recipe `search-field` | `searchFieldSpec` |

The look equals 1.2's on every platform, state and theme, apart from the clear button's phone `flex-shrink: 0`.

## Gap rows

`MISSING_COMPONENTS.md` line 235 (a Button, Tag, Select, IconButton set `align-self: flex-start`): IconButton never did (1.2's root had no `alignSelf`) and an icon size sets none, so it is centred by its row. Button's words sizes still say `self-start`, which keeps a column parent from stretching it; removing it would move every Button in a column, so it stays. Tag, Select and SegmentedControl are others' batches.
