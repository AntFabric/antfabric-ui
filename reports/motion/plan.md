# Motion plan: every component moves, nothing is hard-coded

**Status:** draft for the team, nothing started.
**Target:** the next minor release (2.x), with no breaking change.
**Scope:** `@antfabric/ui-core`, `@antfabric/ui-react` (web and desktop), `@antfabric/ui-react-native` (phone), the docs and the catalogue.

---

## 1. Why

The kits already move, but unevenly:

- **Things animate in but never out.** Overlays have entrances, but every web overlay except Drawer disappears the moment it closes. The phone has no exit motion at all.
- **The phone misses most state motion.** `nativeClasses` drops every `transition-*`, `duration-*` and `ease-*` class (AUTHORING.md, "The spec, once"). A pressed Button, a checked Chip, a hovered Card, an open Accordion: all snap on the phone. Only the components with hand-written `Animated` code move.
- **Timing is written in many places.** Entrances hard-code `220ms cubic-bezier(.16,1,.3,1)` and friends. Loops hard-code `1.4s`, `.8s`, `1.2s`. The phone repeats the same numbers again (`1400`, `900`, `360`, `180`). A theme can retune hover transitions but not entrances, exits or loops.
- **About 45 single-purpose transition utilities.** Most exist only to match what 1.2 wrote inline (`transition-wash`, `transition-wash-base`, `transition-wash-ink`, `transition-wash-ink-ring`, `transition-edge-wash`, `transition-edge-wash-eased`…). They are hard to learn and hard to retune.
- **Reduced motion is uneven.** The web cuts everything to 1ms. Eight phone components animate without checking `useReducedMotion()`.

The goal: **every component that changes state, opens, closes, expands, arrives or leaves does so with motion**, on both kits, from **one set of motion tokens**, with **one reduced-motion rule**, and **no timing literal in component code**.

## 2. What the kit owns, what the app owns

This follows Radix, shadcn/ui, MUI, Fluent and the native platforms.

| The kit owns (this plan) | The app owns (out of scope) |
|---|---|
| State feedback: hover, press, focus, checked, selected, disabled | Page and route transitions |
| Overlays opening and closing (enter **and** exit) | Shared-element and hero transitions |
| Expand and collapse (Accordion, Collapsible, Sidebar sections, ThinkingIndicator) | List reordering and drag choreography beyond the kit's own |
| Arrival and departure (Toast, Alert, banners, Badge, chips) | Scroll-linked and parallax effects |
| Indicators moving (Tabs, ToggleGroup, Switch, Slider, Progress) | Celebration and brand moments |
| Loading loops (Spinner, Skeleton, Progress, Typing, Thinking) | Orchestrating several components together |

Every motion the kit owns can be **retuned by a theme** (`defineTheme` tokens), **turned off for one part** (`className="animate-none transition-none"`, or the phone's `motion={false}` where a component takes it), and **calmed by Reduce Motion**.

## 3. Decisions the owner needs to make first

Open one GitHub issue for these (per CLAUDE.md, "Owner decisions"). Each one blocks the work in brackets.

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| D1 | Add semantic motion tokens (§4.1). These are new public tokens. | Yes. | M1 and everything after it |
| D2 | Should `antfabric` and `neutral` differ in motion? | No, same motion in both for now. A theme can still override it. | M1 |
| D3 | Reduced motion: cut everything to 1ms (today), or **swap movement for a short fade** (Apple's and Material's rule)? | Swap for a fade: opacity keeps its motion at `duration.fast`; movement, scale and loops stop. Spinners keep a slow turn (as today). | M2, M6 |
| D4 | Phone engine: stay on React Native `Animated` (today's rule: "No Reanimated"), or adopt Reanimated and Uniwind Pro to get class transitions? | Stay on `Animated`: add small helpers (§4.4). No new dependency, no licence. | M6, M7 |
| D5 | Retire the 1.2-shaped `transition-*` utilities (§4.3). Are they public API? | Keep the old names as aliases until 3.0, documented as deprecated. Components stop reading them. | M3 |
| D6 | Accept the look changes that exits and new state motion bring, in `reports/parity.json`. | Yes, with one reason per component: "motion plan, M-ticket". | M4, M5, M8 |

## 4. The design

### 4.1 Motion tokens (core)

Today: `motion.duration.{fast 120, base 150, quick 180, slow 250}` and `motion.easing.{standard, out, nudge}`.

Add these, following the naming grammar (`category.property.role`). All values are proposals to tune in review.

| Token | Value | Read by |
|---|---|---|
| `motion.duration.enter` | 220ms | small overlays: popover, menus, tooltip, hover card, select |
| `motion.duration.enterPanel` | 320ms | dialogs, sheets, toasts, banners |
| `motion.duration.enterScreen` | 420ms | drawer, full-height sheets on the phone |
| `motion.duration.exit` | 150ms | the exits of the small overlays |
| `motion.duration.exitPanel` | 200ms | the exits of panels |
| `motion.duration.expand` | 250ms | Accordion, Collapsible, Sidebar sections, ThinkingIndicator |
| `motion.easing.enter` | `cubic-bezier(.16,1,.3,1)` (today's literal) | every entrance |
| `motion.easing.exit` | `cubic-bezier(.4,0,1,1)` (primitive `easing.in`, unused today) | every exit |
| `motion.easing.sheet` | `cubic-bezier(.32,.72,0,1)` (today's literal) | slide-up and drawer |
| `motion.distance.sm` / `md` | 8px / 14px (today's `rise` and `drop`) | entrance and exit offsets |
| `motion.scale.pop` | .94 (today's literal) | pop, press feedback |
| `motion.scale.press` | .97 (today's `active:scale-97`) | pressables |

**Loop periods** (spinner .8s, skeleton sheen 1.4s, indeterminate 1.4s, typing 1.2s, step pulse 1.6s, lattice 648ms, shimmer 1.8s, thinking 900ms and 800ms) are component behaviour, not a theme choice. They move into **one table in core**, `MOTION_LOOPS` in `motion.ts`, read by both kits. They are not tokens (no component tokens, CLAUDE.md). Today they are written twice, once in CSS and once in the phone code.

The semantic vocabulary (`semantic.ts`) gains `duration-enter`, `duration-exit`, `ease-enter`, `ease-exit` and so on. `pnpm tokens:build` writes them into `theme.css`, `native.css`, `tokens.json` and the rest.

### 4.2 Named motions (core)

`MOTION` in `packages/core/src/motion.ts` stays the one list of named motions. It changes from literals to token reads, and gains exits:

- **Entrances (today):** fade, rise, drop, pop, slide-up, slide-down, slide-left, slide-right, grow-x.
- **Exits (new), one per entrance:** `fade-out`, `sink` (rise reversed), `lift` (drop reversed), `shrink` (pop reversed), `slide-away-down`, `slide-away-up`, `slide-away-left`, `slide-away-right`.
- **Side-aware entry (new):** `from-side` for popovers, menus, tooltips and hover cards. It enters from the side the content sits on (Radix's `data-side`), 4px of travel plus a fade, as shadcn/ui does.
- **Expand and collapse (new):** `expand` and `collapse` over Radix's `--radix-accordion-content-height` and `--radix-collapsible-content-height`.

Each entry keeps its `native` description for the phone, so both kits stay one motion. `MOTION` keeps its name and shape for the API lock and gains fields.

The web reads them as `animate-in-<name>` and `animate-out-<name>` utilities, whose duration and easing are `var(--duration-enter)` and similar, never literals.

### 4.3 Fewer transition utilities (web)

Replace the ~45 structural `transition-*` utilities with **about eight** intent-named ones. Each reads only duration and ease tokens:

| New utility | Moves | Replaces |
|---|---|---|
| `transition-control` | background, color, border-color, box-shadow, transform at `fast`, `standard` | control, press, surface, wash, wash-ink, wash-ink-ring, edge-wash, edge-wash-eased, edge-hover, lift, edge-lift, float, tint, row-wash, wash-base |
| `transition-field` | border-color, background, color, box-shadow at `base` | field, frame, edge, edge-fill |
| `transition-choice` | background, border-color at `base`, transform at `fast`, `out` | choice, edge-press, fill-ink |
| `transition-indicator` | transform, width, opacity at `slow`, `out` | indicator, slide, thumb, turn, segment, tab |
| `transition-fade` | opacity at `base` | fade, reveal (160ms literal), dismiss, dim |
| `transition-size` | width, height at `base`, `standard` | width, height, meter |
| `transition-progress` | transform at `slow`, `out` | fill, fill-out |
| `transition-leave` | opacity, transform at `exit` | leave |

The look will move slightly where two near-identical transitions merge (for example `fast` against `base`). That is the point: one feel. Accept it in `parity.json` per component. The old names stay as aliases until 3.0 (D5).

### 4.4 Phone motion helpers (`packages/react-native/src/lib/motion.tsx`)

Uniwind's free version does not animate classes, and `nativeClasses` drops `transition-*`. So the phone needs a few `Animated` helpers that read the same tokens through `t.motion`:

- **`<Presence open motion="pop" exit="shrink">`**: keeps its child mounted until the exit has run, then unmounts. Used by every overlay, toast and banner.
- **`usePressMotion()`**: the press scale (`motion.scale.press`) and fill change on the native driver, shared by every pressable. It replaces the classes that snap today.
- **`useStateMotion(value)`**: animates between two states (checked, selected, on), interpolating opacity, transform and colour. Used by Checkbox, Chip, Toggle, Tag, Item, Card and Tabs.
- **`<Expand open>`**: measures its content and animates the height. Used by Accordion, Collapsible, Sidebar sections, AgentSteps and ThinkingIndicator.
- **`useLoop(name)`**: the loops, read from `MOTION_LOOPS`.

Every helper reads `useReducedMotion()` itself, so no component can forget it. This fixes the eight phone components that ignore Reduce Motion today.

### 4.5 One reduced-motion rule (both kits)

Under D3's recommendation:

- Movement (translate, scale, height, rotation) does not run; the end state appears.
- Opacity still fades, at `duration.fast`, so things don't pop in and out harshly.
- Loops stop, except the spinner, which turns slowly (as today), and the skeleton, which shows a still fill.
- On the web, the global `@media (prefers-reduced-motion)` block in `kitCss` becomes the token change itself: under reduce, the enter, exit and expand durations collapse and the `animate-in-*` keyframes swap to a fade-only set. No `!important` blanket.
- On the phone, the helpers in §4.4 do it.

### 4.6 Keyframes ship with the classes

Today the `@keyframes` exist only in `kitCss`. An app that renders `AntFabricRoot css="theme"` or `css={false}` and forgets to add `kitCss` loses every entrance with no error. Move the keyframes into `theme.css` (generated by `semantic-build.ts`) beside the `--animate-*` variables that name them. `kitCss` keeps only the pseudo-elements.

## 5. Hard-coded motion to remove

Every item below becomes a token read, a `MOTION` or `MOTION_LOOPS` read, or a utility. Once done, the literal ratchet (§7) stops it coming back.

### Core

| Where | What | Becomes |
|---|---|---|
| `packages/core/src/motion.ts` | every `duration` and `easing` in `MOTION` | token reads (§4.1) |
| `packages/core/src/css.ts:169-187` | keyframes with literal offsets (8px, 14px, .94, 24px, .4) | `motion.distance.*`, `motion.scale.*`; moved to `theme.css` (§4.6) |
| `packages/core/src/css.ts:199` | reduced-motion blanket with `1ms` and `2.4s` | §4.5 |
| `packages/core/src/semantic-build.ts` | `animate-pop` (`220ms cubic-bezier(...)`) | `animate-in-pop` over tokens |
| same | `transition-reveal` (`160ms ease-out`) | `transition-fade` |
| same | `animate-indeterminate`, `animate-sheen`, `animate-typing`, `animate-breathe`, `animate-ripple` (1.4s, 1.4s, 1.2s, 1.6s, 648ms) | `MOTION_LOOPS` |
| same | `transition-fill` (bare `ease`), `transition-meter` (`linear`) | `transition-progress`, `transition-size` |
| `theme.css:574-582` (generated) | `--animate-af-*` with literal timings | regenerated from tokens |

### Web kit (`packages/react/src`)

| Where | What | Becomes |
|---|---|---|
| `lib/style.ts:89` `enter()` | inline `animation` from `MOTION` | the `animate-in-*` utility in the spec; `enter()` removed from components |
| `lib/icon.tsx:54` | spinner `af-spin .8s linear infinite` inline | `animate-spin-loop` utility over `MOTION_LOOPS` |
| `components/agent/thinking-indicator.tsx:146` | `af-shimmer 1.8s linear infinite` inline | utility over `MOTION_LOOPS` |
| `components/agent/thinking-indicator.tsx:203` | `grid-template-rows 350ms` inline | `animate-expand` / `animate-collapse` (or `transition-size`) |
| `components/overlays/tooltip.tsx:18`, `hover-card.tsx:18` | rest delay read from `MOTION.*.duration` | a named delay in `MOTION` (`delay.tooltip`, `delay.hoverCard`) |
| `components/data/breakdown.tsx:108,174,185` | inline transitions and `enter("grow-x")` | spec classes |
| `components/data/metric-tabs.tsx:105`, `goal-rings.tsx:222`, `donut-chart.tsx:227`, `data/bars.tsx:135` | inline `transition` strings over `t.motion` | spec classes where the element takes a class; otherwise one shared helper in `src/data/` that reads tokens |
| `data/theme.ts:42` | `animationEasing: "ease-out"` literal for the charts | a token-derived easing passed to recharts |

### Phone kit (`packages/react-native/src`)

| Where | Literal | Becomes |
|---|---|---|
| `components/shell/tab-bar.tsx:293,295,322` | 120, 170, 160, 200 | tokens via `useStateMotion` |
| `components/navigation/tabs.tsx:185` | `Easing.bezier(0.16, 1, 0.3, 1)` | `motion.easing.enter` |
| `components/agent/thinking-indicator.tsx:96-118` | 900, 900 and the pulse timings | `useLoop` |
| `components/agent/agent-steps.tsx:68-69` | 800, 800 | `useLoop` |
| `components/feedback/progress.tsx:77,87` | `Easing.ease`, 1400 | token, `useLoop` |
| `components/feedback/skeleton.tsx:63` | 1400 | `useLoop` |
| `components/messaging/typing-indicator.tsx:47` | 360 | `useLoop` |
| `components/notifications/in-app-banner.tsx:130` | 180 | `<Presence>` |
| `components/actions/fab.tsx:81` | `WIGGLE_MS` | `MOTION_LOOPS` |
| `components/messaging/swipe-row.tsx:145` | bezier taken apart by hand | `bezier(t.motion.easing.out)` |
| `lib/modal.tsx:166,206` | `Easing.bezier(0.16, 1, 0.3, 1)` | `motion.easing.enter` / `exit` |
| `lib/modal.tsx:183` | spring with `bounciness: 0` | keep the spring (drag release is physical), document it |

## 6. Motion per component

The target for every component. "Now" is what it does today; "Add" is the work. Web means web and desktop.

### Overlays

| Component | Web now | Web add | Phone now | Phone add |
|---|---|---|---|---|
| Dialog, AlertDialog | fade scrim, pop content | exit: fade scrim, shrink content | modal lib, slide | exit through `<Presence>` |
| Sheet | fade scrim, slide by side | exit: slide away by side | modal lib | exit |
| Drawer | slide up and away | tokens only | modal lib, drag | tokens only |
| Popover | fade | `from-side` in and out | Enter | exit |
| Tooltip | fade | `from-side` in, fade out | n/a | n/a |
| HoverCard | pop | `from-side` in and out | n/a | n/a |
| DropdownMenu | pop | `from-side` in and out; submenus too | Enter | exit |
| ContextMenu | **none** | pop in, fade out; submenus | Enter | exit |
| Menubar | **none** on its menus | `from-side` in and out | n/a | n/a |
| Select, Combobox, DatePicker | pop | `from-side` in and out | modal lib | exit |
| Command | fade, pop | exit; list rows `transition-control` | n/a | n/a |
| EmojiPicker | press only | enter and exit as Popover | modal lib | exit |
| NavigationMenu | pop; closed is `hidden` | exit instead of `hidden`; viewport size transition (Radix's `--radix-navigation-menu-viewport-*`) | n/a | n/a |

### Disclosure and navigation

| Component | Web now | Web add | Phone now | Phone add |
|---|---|---|---|---|
| Accordion | chevron turns; content snaps | `expand` / `collapse` | **none** | `<Expand>`, chevron turn |
| Collapsible | **none** | `expand` / `collapse` | **none** | `<Expand>` |
| Tabs | indicator moves, ink fades | panel fade on change | indicator moves | panel fade |
| ToggleGroup | card slides | tokens only | moves | tokens only |
| Sidebar, NavRail, AppShell | rail width, reveals | AppShell inset follows the rail's width with the same transition; section expand | Sidebar turn | section `<Expand>` |
| TabBar, MobileHeader | n/a / none | n/a | TabBar moves (literals) | tokens; MobileHeader title cross-fade |
| Breadcrumb, Pagination | hover / none | Pagination `transition-control` | none | press motion |
| Carousel | Embla's own | leave Embla; respect reduced motion in its options | none | slide between pages |

### Inputs

| Component | Web now | Web add | Phone now | Phone add |
|---|---|---|---|---|
| Button, Toggle, Chip, Tag | transitions | merge into `transition-control` / `transition-choice` | **snaps** (classes dropped) | `usePressMotion`, `useStateMotion` |
| Checkbox, RadioGroup, Switch | transitions, check pops | tokens only | Animated (Switch and Radio ignore Reduce Motion) | `useStateMotion`; Reduce Motion |
| Input, Textarea, InputGroup, InputOTP, SearchField | field transitions | `transition-field` | **none** | focus ring fade |
| Slider | thumb transition | thumb grows when pressed | **none** | `usePressMotion` on the thumb |
| Calendar | field transitions | month change: slide by direction | **none** | month slide |
| Field, Label | none | error message `animate-in-rise` / `animate-out-fade` | none | `<Presence>` for the error |

### Feedback and system

| Component | Web now | Web add | Phone now | Phone add |
|---|---|---|---|---|
| Toast, Toaster | rise in, leave | exit by swipe direction; stack reflow | Toast moves (no Reduce Motion); Toaster none | `<Presence>`; stack reflow |
| Alert | dismiss fade | collapse its height after the fade | fade (no Reduce Motion) | `<Expand>` after fade |
| Progress, Skeleton, Spinner | loops (literals) | `MOTION_LOOPS` | loops (literals) | `useLoop` |
| Empty | none | `animate-in-rise` once | Enter | tokens only |
| ConnectionBanner, UpdateBanner, SessionState | slide or pop in | exits | Enter (UpdateBanner no Reduce Motion) | `<Presence>` |

### Display, messaging, notifications, agent, data

| Component | Web now | Web add | Phone now | Phone add |
|---|---|---|---|---|
| Card, Item | hover wash | `transition-control` | **none** | press motion when interactive |
| Avatar | none | image fades in once loaded | Enter | tokens only |
| AvatarStack | none | hover spread (owner call) | none | none |
| Badge, AppBadge | pop | count change pop | Enter | tokens only |
| Message, MessageActions, ReactionPill, ThreadSummary | washes, fades | `transition-control`; reaction count pop | some Enter | press motion; count pop |
| Composer | rise, pop, edge | tokens only | Enter | tokens only |
| SwipeRow | none | n/a | gesture (literal curve) | tokens |
| AttachmentCard | meter width | `transition-size` | none | progress through `useStateMotion` |
| NotificationItem, InAppBanner, OsNotification | fades, slides | exits | moves (no Reduce Motion) | `<Presence>`; Reduce Motion |
| AgentSteps, ThinkingIndicator | rise, breathe, ripple, turn | loops from `MOTION_LOOPS`; expand | loops (literals) | `useLoop`, `<Expand>` |
| ApprovalItem, QuestionPanel | none / wash | arrival `animate-in-rise`; decided state fade | none | `<Presence>` |
| Charts, KPI | recharts / gifted-charts entry; dims | tokens into the libraries' options | gifted-charts entry | tokens; Reduce Motion |
| Table, DataTable | none | row hover `transition-control`; sort icon turn | none | press motion |

**Stays still on purpose:** Separator, Kbd, AspectRatio, Label (apart from Field's error), Layout primitives (Stack, Grid, Spacer…), RichText, MetricValue.

## 7. Guard-rails (checks to add to `pnpm check`)

1. **Motion literal ratchet** (`literals`): count a duration (`\d+m?s`), a `cubic-bezier(`, an `Easing.bezier(` and an `Easing.(ease|linear)` in component and spec files, like colours and dimensions today. `literals.allow.json` gains a `motion` count, starts at today's numbers and only goes down. It ends at zero.
2. **Exit check** (`rerender`): for each overlay, open it, close it, and assert that its content is still mounted with `data-state="closed"` and a running animation, then gone after `animationend`. A new `exitTodo` list in `reports/generic.json`.
3. **Reduced-motion check** (`rerender`): mount under reduced motion and assert that no transform, scale, height or loop animation is applied, except the spinner's.
4. **Variants check:** a spec may read only `animate-in-*`, `animate-out-*`, `animate-expand` / `animate-collapse`, the loops and the eight `transition-*` utilities (§4.3). The old names fail in specs (they stay as aliases for apps).
5. **Phone:** a phone component file may not call `Animated.timing` or `Animated.loop` directly. It goes through the `lib/motion.tsx` helpers (an AST rule like `icons-ast.ts`). This guarantees tokens and Reduce Motion.
6. **Classes proofs** (`scripts/fixtures/proofs.tsx`): a pass and a fail fixture for each of the above.

## 8. Work breakdown

Tickets are sized S (≤1 day), M (2–3 days) and L (a week). Tickets on the same line of the dependency graph can run in parallel by different people, provided they don't touch the same files.

```
D1–D6 ─► M1 ─► M2 ─┬─► M4 (overlays, web)
                   ├─► M5 (disclosure + inputs + rest, web)
                   └─► M3 (utilities) ─► M5
          M1 ─► M6 ─► M7 (phone components)
M4 + M5 + M7 ─► M8 (checks, ratchet to zero) ─► M9 (docs, catalogue) ─► M10 (release)
```

| Ticket | Work | Size | Touches |
|---|---|---|---|
| **M0** | Open the owner issue with D1–D6. | S | GitHub |
| **M1** | Motion tokens (§4.1), the semantic vocabulary, `MOTION` over tokens, `MOTION_LOOPS`, `pnpm tokens:build`, `pnpm api:lock`; register in `token-registry.ts`; neutral and antfabric values. | M | `packages/core/src/{tokens,semantic,motion,token-registry}.ts`, generated files |
| **M2** | Web motion layer: the `animate-in-*` / `animate-out-*` / `expand` / `collapse` / `from-side` utilities, keyframes moved into `theme.css` (§4.6), the reduced-motion rule (§4.5). | M | `semantic-build.ts`, `css.ts` |
| **M3** | The eight transition utilities (§4.3), old names as aliases, every spec moved over. | L | `semantic-build.ts`, every `variants/*/*.ts` |
| **M4** | Web overlay exits and `from-side` for every overlay in §6. | M | `variants/overlays/*`, `navigation-menu`, `select`, `combobox`, `date-picker` |
| **M5** | Web: everything else in §6 (Accordion and Collapsible height, Tabs panel, Calendar month, Field error, Toast exits, banners, Avatar image, AppShell inset). Remove every inline motion in §5 (web). | L | specs and `packages/react/src/components/**` |
| **M6** | Phone helpers (§4.4) with Reduce Motion built in. | M | `packages/react-native/src/lib/motion.tsx`, `lib/modal.tsx` |
| **M7** | Phone: every component in §6, and every literal in §5 (phone). Split into overlays, inputs and pressables, and the rest, for three people. | L | `packages/react-native/src/components/**` |
| **M8** | Guard-rails (§7), ratchet down to zero, empty `exitTodo`. | M | `apps/catalogue/scripts/**`, `reports/generic.json`, `literals.allow.json` |
| **M9** | Docs: a Motion section in `AUTHORING.md` (replace the scattered notes) and `CONSUMING.md` (what the kit animates, how to retune, how to turn off, what is left to the app); each component doc's flows gain the `motion` step on open and close; a Motion page in the catalogue's Foundations (each named motion with a replay button, the tokens, a Reduce Motion toggle); CLAUDE.md updated. | M | `*.md`, `packages/docs/**`, `apps/catalogue/src/**` |
| **M10** | Release: `parity.json` accepted per component with "motion plan, M-ticket" as the reason, `--update-snapshot`, CHANGELOGs, the minor version in the three `package.json` files, full `pnpm check`, `pnpm build`, `pnpm verify:packages`, `pnpm release:dry`, the phone on the iOS Simulator. | M | reports, changelogs |

## 9. How each change is proved

Per CLAUDE.md ("Proving it"), for every ticket:

- Run the full `pnpm check`, not a narrowed one, before calling a ticket done.
- Expect hashes and `~look` to move for every component whose transition merges or whose motion is added. Accept them in `reports/parity.json` by id, with the reason, keep its key order, then `pnpm check <id…> --update-snapshot` and commit both files.
- Keep every behaviour the component had (CLAUDE.md: "A change keeps every behaviour the component had").
- Check every phone change in an Expo app installing the packed tarballs, on the iOS Simulator at least. React Native Web does not show native-driver timing, height measurement or Reduce Motion faithfully.
- Check the web exits in the catalogue with real portals (the check draws overlays in place with `portal={false}`).

## 10. Risks

| Risk | Mitigation |
|---|---|
| Exits delay unmount, so tests and apps that look for a closed overlay at once can fail. | Exits are short (150–200ms). Document it in the CHANGELOG. Under reduced motion they are instant. |
| Merging transition utilities moves many hashes at once, hiding a real regression. | One PR per category in M3. Review the `AF_DUMP` diff of one component per category. |
| Height animation on the phone needs a measure pass and can flicker in a ScrollView. | `<Expand>` measures offscreen first; test inside a ScrollView on the Simulator. |
| `Animated` with `useNativeDriver: false` (colours, height, width) is janky on long lists. | Use the native driver for opacity and transform; colour and size only on single controls, never per row in a list. |
| Apps that styled the old utility names see small timing changes. | The aliases keep the names (D5). The CHANGELOG lists the merged timings. |
| Public surface grows (tokens, utilities, helpers). | Additions only, so they are allowed in a minor; commit the `api.lock.json` diff with M1, M2 and M6. |

## 11. Done when

- Every component in §6 does what its "add" columns say, on web, desktop and the phone.
- `rg` finds no duration, `cubic-bezier` or `Easing.bezier` literal in a spec or component file, and the motion ratchet is at zero.
- A theme that changes `motion.duration.enter` visibly changes every overlay's entrance on both kits.
- Reduce Motion on macOS, Windows, iOS and Android shows end states and fades only.
- `exitTodo` is empty, and the full release gate passes.
