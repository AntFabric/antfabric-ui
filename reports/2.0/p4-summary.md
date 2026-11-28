# 2.0, P4 summary

27 and 28 November 2026 · branch `feat/2.0`, from `43aad3c` to `51bf750` (85 commits, 29 merges; local, not pushed) · plan:
`~/.claude/plans/see-my-goall-is-floating-allen.md` · the state before P4 is in `reports/2.0/p3-summary.md`.

## Where it stands

- **All 55 P4 components are 2.0.** They are the AntFabric patterns plus four generic leftovers, built from the P3 parts on one spec each
  (Tailwind v4 on the web, Uniwind on the phone). With P2 and P3, every component in both kits is now 2.0.
  - The only 1.2 recipes left are the pilot's Button, Select and Dialog. Their theme overrides still go through them.
- **The full `pnpm check` passes:** 14,691 renders (14,671 again under neutral, 884 bare), every ratchet holds, and no todos were added to
  `reports/generic.json`.
- **1.2's look is held.** Every moved snapshot key carries its own reason in `reports/parity.json` (904 entries): an audit finding, a
  MISSING_COMPONENTS row, a rename, a device bug or an owner decision. Each names the declarations that move.
  - No 1.2 look baseline was edited to pass.
  - One baseline was corrected: NavRail's (`c24ffdb`). The old capture had counted TitleBar's chrome as NavRail parts; the corrected one drops
    only those.

## What P4 converted

| Group | Components |
|---|---|
| Generic leftovers | IconButton → Button `size="icon"` / `icon-sm` / `icon-lg` (removed, ledger in `p4-icon-button.md`), SearchField, Chip, Tag |
| Chat | Message, MessageActions, ReactionPill, MessageDivider, Composer, ThreadSummary, TypingIndicator, AttachmentCard, SwipeRow |
| Agent and system | AgentSteps, ApprovalItem, QuestionPanel, ThinkingIndicator, ConnectionBanner, SessionState, UpdateBanner |
| Notifications | AppBadge, InAppBanner, NotificationItem, NotificationSchedule, OsNotification, PermissionPrompt, TrayMenu |
| Shell | AppMenuBar (on Radix Menubar), MobileHeader, NavRail, TabBar, TitleBar, WebTopBar, WorkspaceSwitcher |
| Data | The chart vocabulary (`Chart`/`ChartContainer`, `ChartTooltip(Content)`, `ChartLegend(Content)`, `useChart`, with ChartChrome as a Card composition whose Card is the root; AUTHORING-2.0 §12) and BarChart, LineChart, DonutChart, ComboChart, RadarChart, Breakdown, Pagination, MetricValue, Delta, Sparkline, SparkBars, Meter, ProgressRing, GaugeChart, GoalRings, KpiCard, StatTile, MetricTabs, PeriodCompare |
| Display | AvatarStack, Fab |

Also:
- Button `danger` → `destructive`;
- `buttonBadgeClass`;
- the check's bare pass pins today (it drew Calendar with the real date);
- the phone compile reads the docs' and screens' classes, and fails on a phone class with no rule.

## Gap-list rows closed (`MISSING_COMPONENTS.md`)

- **Generic and data:**
  - 124 (Tag/Chip palette colour);
  - 239 (Chip `showZero`);
  - 235 (`self-start` for the components touched);
  - 127 and 128 for every chart (sizes as scale steps, `bare`);
  - 119 (AvatarStack pressable).
- **Chat:**
  - 109–114 (rich body, streaming, ⋯ menu items, author card, forwarded, anchored callbacks);
  - 115, 116 (Stop, hero and footer);
  - 233 (sizeable attachment image);
  - 236 (the Composer list), 237, 253.
  - 197, 204 and 206 were already covered.
- **Agent:** 130 (a finished-turn summary), 240 (row padding only, owner decision), 255 (the tool chip on the folded bar).
- **Notifications:** 198 (the Custom picker confirms through `onPause(key, { date, time })`).
- **Shell:** 216 (NavRail's own expand chevron), 217 (bare logo), 221 (no sideways scroll), 222 (no keycap when empty); 223 was already met.
- **Deferred:** 122, AttachmentCard's inline video, audio and PDF players. It's a feature, not a conversion.

## Owner decisions (27 and 28 November 2026)

- **Single-reader roles** (AUTHORING-2.0 §7):
  - `opacity-pending`, Message's sending fade;
  - `border-entry`, QuestionPanel's fields, also reused by InAppBanner's reply;
  - `h-action-inline`, ConnectionBanner's Try now;
  - `rounded-banner`, UpdateBanner's pill.
- **New semantic roles:**
  - `rounded-tile` (10px; MessageActions, AttachmentCard's chip, and Item's 36 tile back to 1.2's 10px);
  - `leading-readable` (1.45, the reaction card) as a one-off utility.
- **Snapped values:** the AI tag's tracking is the `caps` role (0.06em → 0.08em).
- **Row 240** moves only QuestionPanel's row padding (8 → 7); the thinking lattice keeps 1.2's 2px gap.
- **Bundle budget, read per component:** what an app imports (one component, a typical screen's set) stays within +15% gzip of 1.2.0, and
  `verify:packages` enforces it. Whole-entry sizes are reported, not failed.

**Settled under the rules, no owner call needed:**
- §7 lets a structural utility use 1.2's inline ratios, and keeps a curve- or duration-only twin when a merge would move a hash.
- A fixed radius one component draws is a scale class: the functional `rounded-step-*` family.
- Utilities are named by behaviour, never by component (`grid-cols-title-bar` became `grid-cols-flanked`).

## What reviews, sweeps and the device caught

- **Three Opus reviews:** wave 1, the data components, and waves 2 and 3. They caught, among others:
  - ChartChrome putting a product's `className` on an inner div;
  - doubled and malformed parity reasons (one key that was 36 keys joined by spaces);
  - DonutChart off the vocabulary;
  - the notifications batch half converted (`RootProps`, inline wrappers);
  - WorkspaceSwitcher's lift snapping (a `transform` transition over `scale` classes);
  - component-tier token reads;
  - about 15 duplicate one-component utilities, merged or renamed with no hash moving.
- **Four lost-behaviour sweeps** (about 1,300 behaviours checked). Real drops found and fixed:
  - icon buttons' sideways hit slop;
  - QuestionPanel's phone field focus ring;
  - AppBadge's recolourable mark;
  - ThinkingIndicator's themed shimmer.
- **The iOS Simulator** (iPhone 18 Pro) after every wave found native-only bugs, each fixed and seen fixed on the device:
  - icon-button children (the scene renderer, not the kit);
  - Pagination's collapsing summary;
  - BarChart, LineChart, ComboChart, RadarChart and Sparkline inspect and axes;
  - narrow staged cards;
  - 17pt targets;
  - ApprovalItem's overflowing header;
  - AvatarStack's uncapped initials and hidden "+";
  - ToggleGroup `full` clipping.
  Most were 1.2 bugs.

## The merge tooling (`.claude/2.0-tools/`, git-ignored)

Hardened as union merges kept breaking shared files:
- `dedupe-exports.py` (doubled `export`/`import` lines);
- `regen-recipe-index.py` (recipe indexes from the ids that still exist);
- `fix-allow-json.py` with `literals:tighten`;
- `drop-deleted-lines.py` (a three-way rule that drops lines either side deleted);
- `json-merge.mjs`, which merges look baselines three-way and never joins two versions of a baseline.

`merge-batch.sh` never auto-commits now; a conflict-free merge had committed without its checks once, verified clean afterwards. The README
lists what still needs a hand check: doubled assignments, and one utility name with two values.

## Still open

- **Android** and **Tauri on Windows and Linux** are not run.
- **On the device:** QuestionPanel's confirm-field focus ring is not seen (the keyboard covers it in the gallery). Liquid Glass and Dynamic
  Type were checked only in parts.
- **The bundle:** measured per component, as decided.
  - The token descriptions and naming tools left core's root for `@antfabric/ui-core/descriptions` and `/naming`.
  - What an app imports is now smaller than 1.2.0. A typical screen's set (Button, Input, Dialog, Select, Card, Avatar, Badge,
    DropdownMenu) is 103.2 KB against 109.1 KB on the web (−5%), and 87.2 KB against 98.8 KB on the phone (−12%). Button alone is about
    half of 1.2's.
  - `verify:packages` fails above 1.2.0 + 15% for both.
  - Whole roots, reported not failed: react 250.8 KB, react-native 168.5 KB gzip, larger than 1.2 because 2.0 has 64 more components
    (Radix, day-picker, carousel, resizable panels). Details in `pilot-gate.md`.
- **P5–P7:** the component docs as they land, the release (`MIGRATION-2.0.md` from the ledgers in `reports/2.0/` and `reports/migration/`,
  version 2.0.0, `api:lock`, re-basing parity), then the catalogue, docs and install rewrite and removing the migrate tab (last, in a new
  session).
