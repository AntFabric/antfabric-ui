# 2.0, P2 and P3 summary

27 November 2026 · branch `feat/2.0` at `eb06d8c` (local, not pushed) · plan: `~/.claude/plans/see-my-goall-is-floating-allen.md`

## Where it stands

- **64 components are 2.0**: built on Radix (web) and vendored rn-primitives (phone), in the standard vocabulary, drawn from one spec per
  component through Tailwind v4 (web) and Uniwind (phone), in Geist.
- **55 stay 1.2 until P4**: the AntFabric patterns (chat, agent, notifications, system, shell, charts and KPIs) and four generic leftovers
  (IconButton, Chip, Tag, SearchField).
- **The full `pnpm check` passes**, with 14,664 renders, and `pnpm verify:packages` passes. Button alone bundles to 169 KB (ceiling 500 KB).
- **1.2's look is held.** Every change to a 1.2 drawing is accepted in `reports/parity.json` per snapshot key, with an audit finding, a
  MISSING_COMPONENTS row, a rename or an owner decision as its reason.

## What 2.0 has now

| Group | Components |
|---|---|
| Layout (new, the gap list's P0) | Stack, Row, Grid, Spacer, Surface, Text, ScrollArea, Pane, PaneHeader, SideColumn, Resizable |
| Forms | Button, Label, Input, InputGroup, Field, Textarea, Checkbox, Switch, RadioGroup, Slider, Toggle, ToggleGroup, Select, Combobox (single and multiple), InputOTP, Calendar, DatePicker |
| Display | Separator, Badge, Card, Kbd, Skeleton, Avatar, Progress, Alert, Empty, Item, Accordion, Collapsible, AspectRatio, Carousel, Tabs, Breadcrumb, NavigationMenu |
| Overlays | Dialog, AlertDialog, Sheet, Drawer, Popover (with `PopoverAnchor`), Tooltip, HoverCard, DropdownMenu, ContextMenu, Menubar, Command, EmojiPicker, Toast and Toaster |
| Data | Table (parts) and DataTable (the 1.2 data API as a pattern, with grouped rows) |
| Shell | Sidebar parts; SidebarItem and SidebarSection as patterns built from them |

Gap-list rows closed along the way:
- the layout primitives and layout widths;
- Dialog's footer, Cancel, widths and pending latch;
- `PopoverAnchor`;
- DropdownMenu's avatar rows, checks and submenus;
- Item's control slots, with nested controls that never press the row;
- the sidebar tree, footer row and row menus;
- grouped table rows;
- EmojiPicker, DatePicker, Calendar and MultiSelect (Combobox `multiple`);
- the SplitPane (Resizable).

## Owner decisions taken (27 November 2026)

- Geist is the only typeface. Figtree's files are no longer shipped.
- Roles with one reader are allowed only on a fixed list: `track-off`, `track-thumb`, `radius-checkbox`, `shadow-switch-thumb` and
  `bg-inverse-success` (`AUTHORING-2.0.md` section 7).
- Toast's chips use the shared inverse roles (16% hover, 9px radius).
- Empty's description line height is 19px; Item's tile radius is 9px.
- Breadcrumb stays generic: the traffic lights and recording pill are product chrome.
- EmojiPicker replaces 1.2's phone-only emoji panel.
- Neutral's table row rule is the shared border colour.
- Phone form dialogs gain a 28pt gap between the field and the actions (1.2 had none).
- (28 November 2026, P4) `opacity-pending` joins the single-reader roles: Message's sending fade, 0.6 in antfabric and 1 in neutral.
- (28 November 2026, P4) `border-entry`, `h-action-inline` and `rounded-banner` join the single-reader roles (QuestionPanel, ConnectionBanner, UpdateBanner); gap row 240 is the row padding only (8 to 7), and the thinking lattice keeps 1.2's 2px gap.

- (28 November 2026, P4 chat) A new semantic radius `radius.tile` (10px, `rounded-tile`) for MessageActions' bar and AttachmentCard's chip. It has two readers, so it is not on the single-reader list.
- (28 November 2026, P4 chat) The reaction card's 1.45 line height is the structural utility `leading-readable`, read only by ReactionPill.
- (28 November 2026, P4 chat) The AI tag's letter spacing is the `caps` role (0.08em), not 0.06em; its keys are accepted in `parity.json`.

## What reviews and checks caught

- **The wave-1 review** found a component tier creeping back as semantic names, and visual changes filed as renames. Both are fixed, and
  `AUTHORING-2.0.md` holds the rules: fixed geometry is a scale class, and acceptances are per key.
- **The lost-behaviour sweep** found twelve 1.2 behaviours that conversions had dropped, all restored:
  - Liquid Glass on Drawer, ContextMenu and the ToggleGroup lens;
  - the slide-away dismissals;
  - Avatar's fade and Checkbox's pop;
  - focus moves and announcements;
  - "Copied";
  - `maxLength` and autofill;
  - arrow keys choosing a segment.

  A rule now requires listing every 1.2 behaviour before converting.
- **The iOS Simulator check** (iPhone 18 Pro, iOS 27, Expo Go, packed tarballs) found native-only kit bugs, all fixed and re-checked on
  the device. `pnpm check` can't see them, because it renders through React Native Web:
  - percentage heights that blocked page scrolling (ScrollArea, Pane, Slider, Empty);
  - ContextMenu, Popover, DropdownMenu and Select needing a press before they open;
  - Liquid Glass hidden under a fading scrim;
  - Combobox's sheet under the keyboard;
  - header descriptions dropped;
  - InputOTP's untappable field;
  - a zero-width Sidebar label;
  - Toggle's width;
  - the vertical Carousel's arrows;
  - Pane's aside;
  - the phone Carousel's virtualised list inside a scrolling page.

  Three guards were added: a percentage-height rule, an overlay-opens-without-press case, and a header-description check. A flex-width
  bug such as the Sidebar label still has no check, because React Native Web draws it correctly; the simulator stays its proof.
- **Device-verified, all working:**
  - layout: Stack, Row, Grid, Surface, Text, ScrollArea, Pane;
  - forms: Label, Input, Field, Textarea, Checkbox, Switch, RadioGroup, Slider, Toggle, ToggleGroup, Combobox, InputOTP, Calendar,
    DatePicker, Select;
  - display: Button, Separator, Badge, Card, Skeleton, Avatar, Progress, Alert, Empty, Item, Accordion, Collapsible, AspectRatio,
    Carousel, Tabs, Table;
  - overlays: Dialog, AlertDialog, Popover, Sheet, Drawer, DropdownMenu, ContextMenu with EmojiPicker, Toast;
  - shell: Sidebar.

  Backdrop-tap close and dark plus neutral were also checked.

## Still open

- **Android:** not run on a device or emulator.
- **Tauri on Windows and Linux:** not run.
- **Bundle size:** a whole entry is still larger than 1.2 while both styling systems ship; re-measure after P4.
- **`expo-linear-gradient`:** now declared as an optional peer for the phone's `./data` entry.
- **The catalogue:** compiles only the classes the kit uses, so docs examples pad with inline styles. A catalogue that locks the page
  on an open Radix Select is also a P7 item.
- **P4:** the 55 components above.
- **P5–P7:** the release, then the catalogue, docs and install rewrite, and removing the migrate tab (last, in a new session).
