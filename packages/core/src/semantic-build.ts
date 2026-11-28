/**
 * What `pnpm tokens:build` writes from the 2.0 vocabulary (`semantic.ts`), and `pnpm check tokens` holds equal to it:
 *
 *   packages/core/theme.css               `themeCssText()`: the variables, Tailwind v4's `@theme inline`, the `@utility` roles and the variants
 *   packages/core/native.css              `nativeCssText()`: the variants, font files and shadows again for a phone styled with Uniwind
 *   packages/core/semantic.json           `semanticJsonText()`: the vocabulary as W3C Design Tokens, each leaf a reference to its 1.2 token
 *   packages/core/src/tw-merge-config.ts  `twMergeConfigText()`: tailwind-merge's extension for the names `@theme` registers
 *
 * Imported from `@antfabric/ui-core/dtcg` (a build-time entry), never from the root: the kits carry the generated files, not this.
 */

import { descriptions, type TokenNote } from "./descriptions";
import { EXTENSION, typeOf } from "./dtcg";
import { MOTION, type EnterMotion } from "./motion";
import { SEMANTIC_SCOPE, UTILITY_PROPERTY, semanticCss, semanticEntries, type SemanticEntry } from "./semantic";

/** Tailwind's default scales, emptied so only the vocabulary compiles (`bg-red-500`, `text-sm`, `shadow-lg`, `sm:` are not utilities here). */
const RESET = [
  "--color-*",
  "--font-*",
  "--font-weight-*",
  "--text-*",
  "--leading-*",
  "--tracking-*",
  "--radius-*",
  "--shadow-*",
  "--inset-shadow-*",
  "--drop-shadow-*",
  "--text-shadow-*",
  "--blur-*",
  "--ease-*",
  "--animate-*",
  "--container-*",
  "--breakpoint-*",
];

/** The variants a component and an app write: platform and OS from the root's attributes, the scheme, and the states `Stage` can force. */
export const VARIANTS = {
  web: `([data-af-platform="web"] &, &[data-af-platform="web"])`,
  desktop: `([data-af-platform="desktop"] &, &[data-af-platform="desktop"])`,
  mobile: `([data-af-platform="mobile"] &, &[data-af-platform="mobile"])`,
  mac: `([data-af-os="mac"] &, &[data-af-os="mac"])`,
  windows: `([data-af-os="windows"] &, &[data-af-os="windows"])`,
  linux: `([data-af-os="linux"] &, &[data-af-os="linux"])`,
  ios: `([data-af-os="ios"] &, &[data-af-os="ios"])`,
  android: `([data-af-os="android"] &, &[data-af-os="android"])`,
  dark: `([data-af-theme="dark"] &, &[data-af-theme="dark"])`,
  hover: `{\n  @media (hover: hover) {\n    &:hover {\n      @slot;\n    }\n  }\n  &[data-af-force~="hover"], [data-af-force~="hover"] & {\n    @slot;\n  }\n}`,
  active: `(&:active, &[data-af-force~="active"], [data-af-force~="active"] &)`,
  "focus-visible": `(&:focus-visible, &[data-af-force~="focus-visible"], [data-af-force~="focus-visible"] &)`,
  disabled: `(&:disabled, &[data-af-force~="disabled"], [data-af-force~="disabled"] &)`,
  // A group of controls (an input group) draws focus when any control inside has it; a forced focus lights it the way it lights a control.
  "focus-within": `(&:focus-within, &[data-af-force~="focus-visible"], [data-af-force~="focus-visible"] &)`,
} as const;

/**
 * Motion the vocabulary has no single utility for, kept as 1.2 drew it (P0: a converted control moves exactly as it did, not with Tailwind's
 * transition defaults). `transition-control`: a pressable's fill eased on the standard curve, its ink and its press scale on the browser's
 * default, all over `duration-fast`: what 1.2's Button, Chip and the other pressables write inline.
 */
export const MOTION_UTILITIES = {
  "transition-control": "transition: background var(--duration-fast) var(--ease-standard), color var(--duration-fast), transform var(--duration-fast)",
  // A pressable's fill and ink over `duration-fast` on the browser's default curve, its press scale on the out curve (`transition-control`'s sibling, which eases
  // the fill on the standard curve and the scale on the default): what 1.2's IconButton wrote inline. Read by Button's icon sizes.
  "transition-press": "transition: background var(--duration-fast), color var(--duration-fast), transform var(--duration-fast) var(--ease-out)",
  // A box's edge and fill over `duration-base` (`transition-field` without the ink): what 1.2's SearchField wrote inline. Read by SearchField.
  // A hint fading over `duration-fast`: read by SearchField's key hint. Stock `transition-opacity ease-initial` writes longhands where 1.2 wrote this shorthand
  // (a hash moves), and `transition-dismiss` is the same fade over `duration-base`: a merge by `duration-*` moves one too.
  "transition-fade": "transition: opacity var(--duration-fast)",
  "transition-edge-fill": "transition: border-color var(--duration-base), background var(--duration-base)",
  // A card's edge over `duration-quick` (1.2's Composer wrote `border-color` alone, a notch faster than a field's): read by Composer.
  "transition-edge": "transition: border-color var(--duration-quick)",
  // A column that follows the window (1.2's Composer: 680px, growing with the viewport to 880px, `content-reading` up to a wider screen's): read by Composer.
  "max-w-fluid-reading": "max-width: clamp(var(--width-content-reading), 34vw, calc(var(--spacing) * 220))",
  // A field's edge, fill and ink over `duration-base` on the browser's default curve: what 1.2's Select trigger wrote inline.
  "transition-field": "transition: border-color var(--duration-base), background var(--duration-base), color var(--duration-base)",
  // An overlay that pops in from its top edge (1.2's `enter("pop")`: `MOTION.pop` over the af-in-pop keyframes in kitCss), as a Select's list does.
  // A bottom sheet leaving (`data-[state=closed]:`): 1.2 slid it down over `motion.duration.slow` on the out curve before `onDismiss`; Radix Presence waits for it.
  "animate-slide-away": "animation: af-out-slide-down var(--duration-slow) var(--ease-out) both",
  "animate-pop": "animation: af-in-pop 220ms cubic-bezier(.16,1,.3,1) both;\n  transform-origin: top center",
  // A text field's edge, fill and ring over `duration-base`, as 1.2 wrote it inline (a Select's trigger moves no ring: `transition-field`).
  "transition-frame": "transition: border-color var(--duration-base), background var(--duration-base), box-shadow var(--duration-base)",
  // A surface's fill and ink over `duration-fast`, as 1.2's Card wrote it inline: an interactive card fills on hover and nothing else moves.
  // A menu row's wash over `duration-fast` on the browser's default curve, as 1.2's Menu wrote it inline (background and nothing else moves).
  "transition-wash": "transition: background var(--duration-fast)",
  // A toggle group's card travelling to the chosen segment, as 1.2 wrote it inline (transform and width over `duration-slow` on the out curve), and the
  // transform that places it from its measured box (`--card-x`, `--card-y`: the segment's offset in the track).
  // A toggle group segment's ink and fill over `duration-base` on the standard curve, as 1.2 wrote it inline.
  "transition-segment": "transition: color var(--duration-base) var(--ease-standard), background var(--duration-base) var(--ease-standard)",
  "transition-slide": "transition: transform var(--duration-slow) var(--ease-out), width var(--duration-slow) var(--ease-out)",
  "translate-card": "transform: translate(var(--card-x), var(--card-y))",
  "transition-surface": "transition: background-color var(--duration-fast), color var(--duration-fast)",
  // What 1.2 drew inline for a choice: a radio's ring edge (1.5, between hairline and thick), a checkbox's fill and edge fading with a press scale, a
  // switch thumb sliding, and the radio cards' columns (as many of at least 55 steps of the scale, 220, as fit; one when the group is narrower).
  // The small key cap's type (a tooltip's): 2.5 steps of the scale, 10px, which no type role is.
  "text-size-cap-sm": "font-size: calc(var(--spacing) * 2.5)",
  // The smallest: 2.25 steps of the scale, 9px, the initials of an `xs` avatar and the count of an `xs` avatar stack (1.2 wrote it inline). Read by Avatar and AvatarStack.
  "text-size-cap-xs": "font-size: calc(var(--spacing) * 2.25)",
  // A round dot or button, half of its box (1.2 wrote `border-radius: 50%` inline: the Dock's running dot, the tab's favicon dot, the notification's send button). The
  // pill and circle radii are 999 and 9999 pixels, which a hash reads as another value. Read by AppBadge and OsNotification.
  "rounded-half": "border-radius: 50%",
  // A small badge's corner: 1.5 steps of the scale, 6px, which no radius role is (tag is 5, row 7). 1.2's NotificationItem drew its kind badge's corner at `notificationItem.kindBadgeRadius`.
  // A bar centred on its row's height, as 1.2's NotificationItem wrote its hover actions inline: the middle (`top: 50%`) pulled up by half of itself.
  // Stock `top-1/2 -translate-y-1/2` say the same pixels in other declarations (`translate`), which a hash reads as another value.
  "float-center-y": "top: 50%;\n  transform: translateY(-50%)",
  // The weight of an app's mark in a picture of an OS (OsNotification's first letter): 800, between `bold` and `black`, which no role says. Read by OsNotification.
  "font-heavy": "font-weight: 800",
  "rounded-badge": "border-radius: calc(var(--spacing) * 1.5)",
  // A pressable's size taken from its parent (1.2's `pressable` reset wrote `font-size: inherit`). No stock class spells it, and an arbitrary `[font-size:inherit]`
  // is never merged away by tailwind-merge, so a product's own `text-*` class would lose to it: it stays a utility in the `text-size` group.
  "text-size-inherit": "font-size: inherit",
  // A figure's affix (MetricValue's $, K, % and m) and its line: the symbol is 0.62 of the digits' size with 0.05em of air either side, and the headline's
  // line is 1.05 of its size. Ratios of the figure's own size, which no step of the scale and no type role spells. Read by MetricValue.
  "text-size-affix": "font-size: 0.62em",
  "mx-affix": "margin-inline: 0.05em",
  "leading-figure": "line-height: 1.05",
  "mt-choice-nudge": "margin-top: calc(var(--spacing) * 0.125)",
  "border-choice": "border-width: calc(var(--spacing) * 0.375)",
  // A border finer than the hairline: half a pixel (an eighth of a step; `border-step-*` takes multiples of a quarter only), the macOS traffic lights' edge. Read by TitleBar.
  "border-fine": "border-width: calc(var(--spacing) * 0.125)",
  // The macOS menu bar's hairline: half a pixel along the bottom edge only (`border-fine` is all four), solid. Read by AppMenuBar.
  "border-b-fine": "border-bottom-style: solid;\n  border-bottom-width: calc(var(--spacing) * 0.125)",
  // The translucent macOS (15 and earlier) bar and menu's backdrop: a 30px and a 40px blur, as 1.2's AppMenuBar wrote them inline. Read by AppMenuBar.
  "backdrop-blur-bar": "backdrop-filter: blur(calc(var(--spacing) * 7.5));\n  -webkit-backdrop-filter: blur(calc(var(--spacing) * 7.5))",
  "backdrop-blur-menu": "backdrop-filter: blur(calc(var(--spacing) * 10));\n  -webkit-backdrop-filter: blur(calc(var(--spacing) * 10))",
  // The macOS wallpaper picture (a gradient: `--af-os-wallpaper`) as the whole `background`, which is how 1.2 wrote it. Read by AppMenuBar.
  "bg-os-wallpaper": "background: var(--af-os-wallpaper)",
  "transition-choice": "transition: background var(--duration-base), border-color var(--duration-base), transform var(--duration-fast) var(--ease-out)",
  "transition-thumb": "transition: transform var(--duration-quick) var(--ease-out)",
  "transition-track": "transition: background var(--duration-quick) var(--ease-standard)",
  // A bubble centred above its anchor, 1.5 steps of the scale (6px, 1.2's `space.xs`) clear of it: 1.2's reactor card wrote `bottom: calc(100% + space.xs); left: 50%;
  // transform: translateX(-50%)` inline. Stock `bottom-full mb-*` and `-translate-x-1/2` say the same pixels in other declarations (`translate`).
  // A short note read over a few lines: 1.45 of its size, which no `leading-*` role says (1.2's reactor card wrote it inline). Read by ReactionPill.
  "leading-readable": "line-height: 1.45",
  "float-above-center": "bottom: calc(100% + calc(var(--spacing) * 1.5));\n  left: 50%;\n  transform: translateX(-50%)",
  "grid-cols-choice-cards": "grid-template-columns: repeat(auto-fill, minmax(min(calc(var(--spacing) * 55), 100%), 1fr))",
  // What 1.2's DonutChart drew inline for its key: an entry's two columns (the 2.5-step swatch, 10px, then the words), the list's columns (as many of
  // at least 37.5 steps of the scale, 150, `chart.partMinWidth`, as fit), and the swatch's own 24px toggle centred on the swatch over the entry's
  // inset (2 steps across, 1.5 down) and its first line (the caption's line height).
  "grid-cols-chart-key": "grid-template-columns: calc(var(--spacing) * 2.5) 1fr",
  "grid-cols-chart-keys": "grid-template-columns: repeat(auto-fill, minmax(calc(var(--spacing) * 37.5), 1fr))",
  "inset-chart-key-toggle": "top: calc(calc(var(--spacing) * 1.5) + (var(--text-caption--line-height) - var(--target-min)) / 2);\n  left: calc(calc(var(--spacing) * 2) + (calc(var(--spacing) * 2.5) - var(--target-min)) / 2)",
  // A placeholder's arrival: its opacity over 160ms, as 1.2's Skeleton wrote inline (the fade-in once the wait is over).
  "transition-reveal": "transition: opacity 160ms ease-out",
  // A placeholder before it is revealed: laid out and invisible, with no transition (1.2 wrote `opacity: 0; transition: none` inline): `opacity-clear` and `transition-instant`.
  "opacity-clear": "opacity: 0",
  "transition-instant": "transition: none",
  // A skeleton's sheen (1.2's `sheen()`): a 120px band of the sheen colour crossing the shape every 1.4s, linear, over the `af-sheen` keyframes
  // the root's sheet declares. Reduced motion is the sheet's (`kitCss`): the band is parked off the shape. The fill (`bg-skeleton`) is separate.
  // A progress bar's fill: it slides out from under the track's clip over `duration-slow` (1.2's `transition: transform slow ease`), and an unknown one
  // sweeps a third of the track across it every 1.4s on the standard curve (`af-indeterminate`, in the root's sheet). A dismissed notice fades over `duration-base`.
  // A meter's fill is `transition-fill` on the out curve (1.2: `transform slow out`). A curve cannot be a parameter: `ease-out` beside it adds a `transition-timing-function` longhand the hash reads, so it is a utility of its own.
  "transition-fill": "transition: transform var(--duration-slow) ease",
  "transition-fill-out": "transition: transform var(--duration-slow) var(--ease-out)",
  "transition-dismiss": "transition: opacity var(--duration-base)",
  // A part stepped back or brought forward by its opacity on the out curve (1.2's `opacity base out`): GoalRings' goal rows while another is lit, MetricTabs' rule under the chosen tab.
  // `transition-dismiss` is the same fade without the curve, and a curve cannot be a parameter (see `transition-fill-out`), so this is its own.
  "transition-dim": "transition: opacity var(--duration-base) var(--ease-out)",
  // A toast leaving (1.2's pill): it fades and drops back over `duration-base`, the drop on the out curve.
  "transition-leave": "transition: opacity var(--duration-base), transform var(--duration-base) var(--ease-out)",
  "animate-indeterminate": "animation: af-indeterminate 1.4s var(--ease-standard) infinite",
  "animate-sheen": "background-image: linear-gradient(90deg, transparent, var(--skeleton-sheen), transparent);\n  background-size: 120px 100%;\n  background-repeat: no-repeat;\n  background-position: 48px 0;\n  animation: af-sheen 1.4s linear infinite",
  // A typing indicator's dot (1.2's inline `animation`): `af-bounce` over 1.2s on the nudge curve, forever, after the delay the kit hands it in
  // `--typing-delay` (160ms apart: the dot's place in the row, not a role). Reduced motion is the sheet's (`kitCss`). Read by TypingIndicator.
  "animate-typing": "animation: af-bounce 1.2s var(--ease-nudge) var(--typing-delay, 0ms) infinite",
  // A running step's dot breathing between 55% and full opacity (1.2's inline `af-step-pulse`, 1.6s on the standard curve, forever), and a lattice cell
  // rippling out from the centre (`af-lattice`, 648ms on the standard curve, after the delay the kit hands each cell in `--ripple-delay`: its ring, 135ms
  // apiece). Reduced motion is the kit's (the parts leave the class off). Read by AgentSteps and ThinkingIndicator.
  "animate-pulse": "animation: af-step-pulse 1.6s var(--ease-standard) infinite",
  // A caret turning over as its region opens (1.2's inline `transform` over `duration-base`, out curve). Read by ThinkingIndicator and AgentSteps' summary.
  "transition-turn": "transition: transform var(--duration-base) var(--ease-out)",
  // The thinking indicator's lattice: three columns of one cell each (6, the cell's own size), the drawing's own 3 by 3. Read by ThinkingIndicator.
  "grid-cols-lattice": "grid-template-columns: repeat(3, calc(var(--spacing) * 1.5))",
  // A corner barely rounded (1.5, 1.2's `thinkingIndicator.cellRadius`) and a caret turned over (1.2's inline `transform: rotate(180deg)`; Tailwind's `rotate-180`
  // writes the `rotate` property, a different declaration). Read by ThinkingIndicator and AgentSteps.
  "rounded-nub": "border-radius: calc(var(--spacing) * 0.375)",
  "transform-flipped": "transform: rotate(180deg)",
  // QuestionPanel's tool-call arguments: a name column as wide as its longest name and a value column that takes the rest (1.2's inline grid), and the
  // elbow's rounded inside corner (6, `questionPanel.elbowRadius`: no radius role is that, and a hairline hangs off it).
  "grid-cols-args": "grid-template-columns: max-content minmax(0, 1fr)",
  "rounded-bl-elbow": "border-bottom-left-radius: calc(var(--spacing) * 1.5)",
  // A short note's line: 1.4 of its size (1.2's connection banner wrote it inline on its strip and its degraded note). Read by ConnectionBanner.
  "leading-compact": "line-height: 1.4",
  // The desktop update card's wash: its fill over `duration-base` (1.2 wrote `transition: background base` inline; `transition-wash` is `duration-fast`). Read by UpdateBanner.
  "transition-wash-base": "transition: background var(--duration-base)",
  "animate-ripple": "animation: af-lattice 648ms var(--ease-standard) var(--ripple-delay, 0ms) infinite",
  // A meter's fill growing to its value (1.2's upload bar, inline): its width over `duration-fast` (120ms), linear. Read by AttachmentCard.
  "transition-meter": "transition: width var(--duration-fast) linear",
  // A row's fill and edge over `duration-fast`, as 1.2's ThreadSummary wrote them inline (a transparent edge that shows on hover and a fill while pressed).
  // `transition-edge-fill` is the same two properties over `duration-base`, and `transition-wash` the fill alone: neither is this. Read by ThreadSummary.
  "transition-edge-wash": "transition: background var(--duration-fast), border-color var(--duration-fast)",
  // A launcher's edge and fill over `duration-fast`, edge first, as 1.2's top bar search wrote them inline (`transition-edge-wash` orders them the other way, and the order is in the declaration). Read by WebTopBar and TitleBar.
  "transition-edge-hover": "transition: border-color var(--duration-fast), background var(--duration-fast)",
  // A rail row's fill over `duration-base` on the out curve and its ink over `duration-fast`, as 1.2's NavRail wrote them inline, and the rail's width easing
  // between collapsed and open over `duration-base` on the standard curve. No stock class spells either without an arbitrary value. Read by NavRail.
  "transition-fill-ink": "transition: background var(--duration-base) var(--ease-out), color var(--duration-fast)",
  "transition-width": "transition: width var(--duration-base) var(--ease-standard)",
  // A workspace marker growing and shrinking (its height over `duration-base` on the out curve) and a workspace tile's ring and lift (its edge and press scale over
  // `duration-fast`), as 1.2's WorkspaceSwitcher wrote them inline. The lift moves the `scale` property (the tile's `hover:scale-104 active:scale-97`; 1.2 wrote `transform: scale()`, so it
  // transitioned `transform`), which is the one property the transition names. Each differs from its neighbours in the properties it moves. Read by WorkspaceSwitcher.
  "transition-height": "transition: height var(--duration-base) var(--ease-out)",
  "transition-edge-lift": "transition: border-color var(--duration-fast), scale var(--duration-fast)",
  // A caption button's fill and ink over `duration-fast` (Windows' title bar, as 1.2 wrote them inline): `transition-wash` is the fill alone, `transition-surface` writes `background-color`. Read by TitleBar.
  "transition-wash-ink": "transition: background var(--duration-fast), color var(--duration-fast)",
  // A theme switch segment's fill, ink and card shadow over `duration-fast` on the default curve, as 1.2's AppMenuBar wrote them inline. Read by AppMenuBar.
  "transition-wash-ink-ring": "transition: background var(--duration-fast), color var(--duration-fast), box-shadow var(--duration-fast)",
  // The Liquid Glass material's backdrop (blur and saturation, the shared `effect.glass` pair), on macOS 26 and iOS 26: read by TitleBar's capsules.
  "backdrop-glass": "backdrop-filter: blur(var(--af-effect-glass-blur)) saturate(var(--af-effect-glass-saturate));\n  -webkit-backdrop-filter: blur(var(--af-effect-glass-blur)) saturate(var(--af-effect-glass-saturate))",
  // The window title bar's three columns: the sides equal and never narrower than their controls, the search field centred between them (the top bar's
  // search width limits). 1.2's TitleBar wrote it inline. Read by TitleBar.
  "grid-cols-title-bar": "grid-template-columns: minmax(max-content, 1fr) minmax(var(--width-search-min), var(--width-search-max)) minmax(max-content, 1fr)",
  // A tab's ink over `duration-base` on the standard curve, and its bar scaling in and fading over `duration-base` on the out curve, as 1.2's Tabs wrote them inline.
  "transition-tab": "transition: color var(--duration-base) var(--ease-standard)",
  "transition-indicator": "transition: transform var(--duration-base) var(--ease-out), opacity var(--duration-base)",
  // A pill's fill, edge and ink over `duration-base` and its press scale over `duration-fast` on the out curve (`transition-choice` with the ink), as 1.2's Chip
  // wrote them inline: read by Chip. A tag's fill and ink over `duration-base`, as 1.2's Tag did: read by Tag. No stock class spells either without an
  // arbitrary value, and each differs from its neighbours in the properties it moves, not in a duration or a curve.
  "transition-edge-press": "transition: background var(--duration-base), border-color var(--duration-base), color var(--duration-base), transform var(--duration-fast) var(--ease-out)",
  "transition-tint": "transition: background var(--duration-base), color var(--duration-base)",
  // A row's fill easing in over `duration-base` on the standard curve (1.2's Message row wrote it inline); a pressable's fill and its hover scale over
  // `duration-fast` (MessageActions' quick reactions); a pill's fill over `duration-fast` on the standard curve with its edge on the default
  // (ReactionPill). No stock class spells any without an arbitrary value, and each differs from its neighbours in the properties it moves.
  "transition-row-wash": "transition: background var(--duration-base) var(--ease-standard)",
  "transition-lift": "transition: background var(--duration-fast), transform var(--duration-fast)",
  "transition-edge-wash-eased": "transition: background var(--duration-fast) var(--ease-standard), border-color var(--duration-fast)",
  // A control rising a step under the pointer (112%) and dipping while pressed (96%), as 1.2's quick reactions wrote `transform: scale()` inline. Stock
  // `scale-*` writes the `scale` property instead, so the declaration (and the hash) moves.
  "scale-lift": "transform: scale(1.12)",
  "scale-dip": "transform: scale(.96)",
  // A strip's hairline drawn inside its box (an inset shadow on one edge, which takes no room): under a horizontal strip, and at the end of a vertical one (right to left flips it).
  "inset-rule-b": "box-shadow: inset 0 -1px 0 var(--border)",
  // The coral bar down a message row's leading edge (1.2 wrote it as an inset shadow): 3px in the brand for the row you were brought to, 2px in the brand's
  // edge for one that mentions you. Right to left flips it to the right edge.
  "inset-edge-bar": "box-shadow: inset 3px 0 0 0 var(--primary);\n  &:where([dir=\"rtl\"], [dir=\"rtl\"] *) {\n    box-shadow: inset -3px 0 0 0 var(--primary);\n  }",
  "inset-edge-mention": "box-shadow: inset 2px 0 0 0 var(--primary-border);\n  &:where([dir=\"rtl\"], [dir=\"rtl\"] *) {\n    box-shadow: inset -2px 0 0 0 var(--primary-border);\n  }",
  "inset-rule-e": "box-shadow: inset -1px 0 0 var(--border);\n  &:where([dir=\"rtl\"], [dir=\"rtl\"] *) {\n    box-shadow: inset 1px 0 0 var(--border);\n  }",
  // A strip that scrolls sideways draws no scrollbar (1.2's `scrollbarWidth: none`).
  "scrollbar-none": "scrollbar-width: none",
  // A stack of overlapping faces: each overlaps the one before by a third of its own size, and the row is padded at its start by that third, so the first
  // overlap stays inside the box (1.2's AvatarStack wrote `calc(face / -3)` and `calc(face / 3)` inline). One pair per face size, since a utility cannot
  // take the face as a parameter. Read by AvatarStack.
  "ps-stack-xs": "padding-inline-start: calc(var(--avatar-xs) / 3)",
  "ps-stack-sm": "padding-inline-start: calc(var(--avatar-sm) / 3)",
  "ps-stack-md": "padding-inline-start: calc(var(--avatar-md) / 3)",
  "ms-stack-xs": "margin-inline-start: calc(var(--avatar-xs) / -3)",
  "ms-stack-sm": "margin-inline-start: calc(var(--avatar-sm) / -3)",
  "ms-stack-md": "margin-inline-start: calc(var(--avatar-md) / -3)",
  // A floating disc (Fab): its fill and ink easing over `duration-base` (the fill on the standard curve) and its press swell over `duration-fast` on the out curve, as
  // 1.2 wrote it inline; its glass (macOS 26): the blur and saturation of the glass material, which `backdrop-blur-glass` alone does not say; the glass swelling to
  // 106% under a press (`transform`, as `scale-lift` is: stock `scale-*` writes the `scale` property); and the focus ring stacked under the float shadow of the
  // raised disc and under the glass shadow. Read by Fab.
  "transition-float": "transition: background var(--duration-base) var(--ease-standard), color var(--duration-base), transform var(--duration-fast) var(--ease-out)",
  "scale-swell": "transform: scale(1.06)",
  "shadow-float-focus": "box-shadow: var(--shadow-float), var(--shadow-focus)",
  "shadow-glass-focus": "box-shadow: var(--shadow-glass), var(--shadow-focus)",
} as const;

/**
 * `rounded-step-<n>`: a radius written on the 4px scale (`calc(var(--spacing) * n)`, fractions allowed: `rounded-step-2` is 8px, `rounded-step-0.5`
 * is 2px), for a corner one component draws and no theme restyles. `theme.css` empties `--radius-*`, so no stock `rounded-<n>` exists. A radius a
 * theme should restyle is a role (`rounded-card`), never this. The steps tailwind-merge knows (so `cn("rounded-step-2", "rounded-step-3")` keeps
 * the last) are `RADIUS_STEPS`; the utility itself takes any number. `rounded-e-step-<n>` is the same for the two corners on the end side (a marker bar
 * on a leading edge, WorkspaceSwitcher's), the one family member, not a second utility.
 */
/**
 * Two more functional structural utilities, for the same reason (a size that one component draws, no role): `text-size-step-<n>` is a font size of n
 * steps of the scale (`text-size-step-4.25` is 17px, NavRail's logo glyph, the one size between `title` and `lead`), and `w-full-minus-<n>` the
 * container's width less n steps (`w-full-minus-5` is `calc(100% - 20px)`, NavRail's rule when the rail is open). `TEXT_STEPS` are the font steps
 * tailwind-merge knows (its `text-size` group); `w-full-minus-*` joins no group (its one reader sets it per variant).
 */
export const TEXT_STEPS = ["2.25", "2.5", "3", "3.25", "3.5", "3.75", "4.25", "4.5", "5", "10", "12"] as const;

/**
 * Two more, for rows that line up under the text beside a leading face (InAppBanner's reply, NotificationItem's approval buttons): `ps-avatar-text-<n>` is the start
 * padding that clears the medium avatar and its 12px gap (the width of the face is a platform's, so no step of the scale says it), plus n steps more
 * (`ps-avatar-text-4` also clears a 16px gutter, `-3` the phone's 12px one). `backdrop-blur-step-<n>` is a blur of n steps (`backdrop-blur-step-5` is 20px, OsNotification's close button),
 * the family of `backdrop-blur-bar` (30px) and `-menu` (40px), which are its steps 7.5 and 10. `AVATAR_TEXT_STEPS` and `BLUR_STEPS` are the steps tailwind-merge knows.
 */
export const AVATAR_TEXT_STEPS = ["0", "3", "4"] as const;
export const BLUR_STEPS = ["5"] as const;

export const RADIUS_STEPS = ["0.5", "1", "1.25", "1.5", "1.75", "2", "2.25", "2.5", "3", "3.5", "4", "4.5", "5", "6", "7", "8", "10", "12", "16"] as const;

/** An element's arrival, over the kit's `af-in-*` keyframes (`MOTION` in motion.ts: 220ms on the out curve for a fade). */
export const ENTER_UTILITIES = {
  "enter-fade": "animation: af-in-fade 220ms var(--ease-out) both",
} as const;

/**
 * The entrances (`MOTION`, the `af-in-*` keyframes the root's sheet declares) as Tailwind's `animate-*` theme keys: `animate-af-pop` is
 * `animation: af-in-pop 220ms cubic-bezier(.16,1,.3,1) both`, exactly what 1.2's `enter("pop")` wrote inline. Reduced motion is the
 * sheet's (`kitCss`), as it was.
 */
export function enterAnimations(): [string, string][] {
  return (Object.entries(MOTION) as [EnterMotion, (typeof MOTION)[EnterMotion]][]).map(([name, m]) => [`af-${name}`, `af-in-${name} ${m.duration}ms ${m.easing} both`]);
}

const HEADER = `/*
 * @antfabric/ui-core/theme.css: AntFabric UI's 2.0 token vocabulary for Tailwind v4. Generated by \`pnpm tokens:build\` from
 * packages/core/src/semantic.ts; do not edit.
 *
 *   @import "tailwindcss";
 *   @import "@antfabric/ui-core/theme.css";
 *
 * 1. The variables. Each 2.0 name is an alias of its 1.2 variable (\`--primary: var(--af-color-background-brand-default)\`), which the
 *    root's sheet (\`tokensCss()\`, \`themeCss(theme)\`) declares per platform, scheme, OS and theme. The aliases are declared on every
 *    element that sheet declares on (${SEMANTIC_SCOPE}), so a nested root works them out again from its own values.
 * 2. \`@theme inline\`: Tailwind's default scales emptied, then the vocabulary registered (\`bg-primary\`, \`h-control-md\`, \`w-sidebar\`,
 *    \`text-body\`, \`rounded-card\`, \`shadow-menu\`, \`ease-standard\`), and the entrances as \`animate-af-<motion>\`. The spacing scale is 4px.
 * 3. \`@utility\` for the roles Tailwind has no theme key for: durations, layers (z-index) and opacities; \`transition-control\`, a
 *    pressable's motion as 1.2 drew it (the fill on the standard curve, ink and scale on the default); and \`text-size-<role>\`, a type
 *    role's size without its line height.
 * 4. Variants: \`web:\` \`desktop:\` \`mobile:\` (data-af-platform), \`mac:\` \`windows:\` \`linux:\` \`ios:\` \`android:\` (data-af-os), \`dark:\` (data-af-theme),
 *    and \`hover:\` \`active:\` \`focus-visible:\` \`disabled:\`, each also matching \`[data-af-force~="<state>"]\` on the control or above it, so a static
 *    render can force it: a control writes the attribute on itself when it is the one a forced state is for (\`useForcedState\`).
 */`;

/** `packages/core/theme.css`. */
export function themeCssText(): string {
  const entries = semanticEntries();
  const theme = entries.filter((e): e is SemanticEntry & { theme: [string, string] } => !!e.theme);
  const utilities = entries.filter((e) => !e.theme) as (SemanticEntry & { kind: keyof typeof UTILITY_PROPERTY })[];
  const vars = semanticCss()
    .replace(/\{/, " {\n  ")
    .replace(/;/g, ";\n  ")
    .replace(/\}$/, ";\n}");
  return [
    HEADER,
    "",
    vars,
    "",
    "@theme inline {",
    ...RESET.map((k) => `  ${k}: initial;`),
    "  --spacing: 4px;",
    "  --default-transition-duration: var(--af-motion-duration-fast);",
    "  --default-transition-timing-function: var(--af-motion-easing-standard);",
    ...theme.map((e) => `  ${e.theme[0]}: ${e.theme[1]};`),
    ...enterAnimations().map(([name, value]) => `  --animate-${name}: ${value};`),
    "}",
    "",
    ...utilities.map((e) => `@utility ${e.utility} {\n  ${UTILITY_PROPERTY[e.kind]}: var(${e.cssVar});\n}`),
    ...Object.entries(MOTION_UTILITIES).map(([name, body]) => `@utility ${name} {\n  ${body};\n}`),
    ...Object.entries(ENTER_UTILITIES).map(([name, body]) => `@utility ${name} {\n  ${body};\n}`),
    "@utility rounded-step-* {\n  border-radius: calc(var(--spacing) * --value(number));\n}",
    "@utility rounded-e-step-* {\n  border-start-end-radius: calc(var(--spacing) * --value(number));\n  border-end-end-radius: calc(var(--spacing) * --value(number));\n}",
    "@utility text-size-step-* {\n  font-size: calc(var(--spacing) * --value(number));\n}",
    "@utility w-full-minus-* {\n  width: calc(100% - calc(var(--spacing) * --value(number)));\n}",
    "@utility ps-avatar-text-* {\n  padding-inline-start: calc(var(--avatar-md) + var(--spacing) * 3 + var(--spacing) * --value(number));\n}",
    "@utility backdrop-blur-step-* {\n  backdrop-filter: blur(calc(var(--spacing) * --value(number)));\n  -webkit-backdrop-filter: blur(calc(var(--spacing) * --value(number)));\n}",
    ...textSizeRoles().map((role) => `@utility text-size-${role} {\n  font-size: var(--text-${role});\n}`),
    "",
    ...Object.entries(VARIANTS).map(([name, body]) => (body.startsWith("{") ? `@custom-variant ${name} ${body}` : `@custom-variant ${name} ${body};`)),
    "",
  ].join("\n");
}

/**
 * The same variants for Uniwind (React Native), which reads platform, OS, scheme and state from the runtime, not from attributes:
 * `mobile:` is every phone (`@media native`), `web:`, `desktop:` and the desktop OSes never are (`@media print`, which Uniwind folds to false),
 * `ios:` / `android:` are Uniwind's own, `dark:` the scheme (`ScopedTheme`), and the states are Uniwind's (`:active` a Pressable's press,
 * `:focus` its focus, `:disabled` its `disabled` prop) or `data-af-force="<state>"` on the element: how a part learns its control's state
 * (Uniwind's free version has no `group-active:`), and how `ForceState` reaches a class-styled phone part. `hover:` never applies on a phone.
 */
export const NATIVE_VARIANTS = {
  web: "(@media print)",
  desktop: "(@media print)",
  mobile: "(@media native)",
  mac: "(@media print)",
  windows: "(@media print)",
  linux: "(@media print)",
  ios: "(@media ios)",
  android: "(@media android)",
  dark: "(@media (prefers-color-scheme: dark))",
  hover: "(&:hover)",
  active: `(&:active, &[data-af-force="active"])`,
  "focus-visible": `(&:focus, &[data-af-force="focus-visible"])`,
  disabled: `(&:disabled, &[data-af-force="disabled"])`,
  // A group of controls: the phone has no focus-within, so the group says it is focused (`data-af-force="focus-visible"`, from the input's own focus).
  "focus-within": `(&[data-af-force="focus-visible"])`,
} as const;

const NATIVE_HEADER = `/*
 * @antfabric/ui-core/native.css: what \`theme.css\` needs to mean the same on a phone, through Uniwind (Tailwind v4 for React Native).
 * Generated by \`pnpm tokens:build\` from packages/core/src/semantic.ts; do not edit. Imported after theme.css in the app's Uniwind entry:
 *
 *   @import "tailwindcss";
 *   @import "uniwind";
 *   @import "@antfabric/ui-core/theme.css";
 *   @import "@antfabric/ui-core/native.css";
 *   @source "../node_modules/@antfabric/ui-core/dist";
 *
 * 1. The variants again, for the phone's runtime (a later \`@custom-variant\` replaces an earlier one): \`mobile:\` always, \`desktop:\` never,
 *    \`ios:\` / \`android:\` Uniwind's, \`dark:\` the scheme, and the states Uniwind sees or \`data-af-force="<state>"\` on the element.
 * 2. A weight is a font file on a phone: each face utility (\`font-sans\`) points \`--font-file-<weight>\` at its files, and each weight
 *    utility (\`font-semibold\`) draws that file. The values come from the phone kit's \`ThemeProvider\` (\`--font-file-<face>-<weight>\`; in a
 *    browser the face's CSS stack), which leaves the weight itself out on a device, as \`font()\` did, so Android never fakes a bold.
 * 3. Shadows as one declaration, without Tailwind's empty ring layers, so a phone's shadow is the token's value.
 */`;

/** `packages/core/native.css`. */
export function nativeCssText(): string {
  const entries = semanticEntries();
  const faces = entries.filter((e) => e.kind === "font");
  const weights = entries.filter((e) => e.kind === "fontWeight");
  const shadows = entries.filter((e) => e.kind === "shadow");
  return [
    NATIVE_HEADER,
    "",
    ...Object.entries(NATIVE_VARIANTS).map(([name, body]) => `@custom-variant ${name} ${body};`),
    "",
    ...faces.map((f) => `@utility font-${f.name} {\n${weights.map((w) => `  --font-file-${w.name}: var(--font-file-${f.name}-${w.name});`).join("\n")}\n}`),
    ...weights.map((w) => `@utility font-${w.name} {\n  font-family: var(--font-file-${w.name}) !important;\n}`),
    ...shadows.map((s) => `@utility shadow-${s.name} {\n  box-shadow: ${s.theme![1]} !important;\n}`),
    "",
  ].join("\n");
}

/**
 * `text-size-<role>`: a type role's size without its line height. `text-caption` sets both (Tailwind's `--text-caption--line-height`); a hint
 * or a label set inside a line its parent decides (a button's label, its shortcut) takes the size alone, as 1.2's `size` without `line` did.
 */
export function textSizeRoles(): string[] {
  return semanticEntries().filter((e) => e.kind === "text").map((e) => e.name);
}

/** The tailwind-merge theme key each registered kind is listed under, and the class group each `@utility` kind joins. */
const MERGE_THEME: Partial<Record<SemanticEntry["kind"], string>> = {
  color: "color",
  size: "spacing",
  width: "container",
  text: "text",
  font: "font",
  fontWeight: "font-weight",
  tracking: "tracking",
  leading: "leading",
  radius: "radius",
  shadow: "shadow",
  ease: "ease",
  blur: "blur",
};
const MERGE_GROUP: Partial<Record<SemanticEntry["kind"], string>> = { duration: "duration", zIndex: "z", opacity: "opacity" };

/**
 * The extension `extendTailwindMerge` takes, as data. A name that is both a colour and a shadow (`card`, `glass`) is a shadow to Tailwind
 * (`shadow-card` draws `--shadow-card`), so tailwind-merge's shadow-colour group is given the colours without those names, or it would
 * take `shadow-card` for a colour and keep it beside `shadow-menu`.
 */
export function twMergeConfig(): { extend: { theme: Record<string, string[]>; classGroups: Record<string, (Record<string, string[]> | string)[]>; conflictingClassGroups: Record<string, string[]> }; override: { classGroups: Record<string, [Record<string, string[]>]> } } {
  const theme: Record<string, string[]> = {};
  const classGroups: Record<string, (Record<string, string[]> | string)[]> = {};
  for (const e of semanticEntries()) {
    const key = MERGE_THEME[e.kind];
    if (key) (theme[key] ??= []).push(e.name);
    const group = MERGE_GROUP[e.kind];
    if (group) ((classGroups[group] ??= [{ [group]: [] }])[0] as Record<string, string[]>)[group]!.push(e.name);
  }
  // `text-size-*` is a size alone: `cn("text-size-caption", "text-size-body")` keeps the last.
  // A group of its own, not `font-size`: tailwind-merge drops a `leading-*` before a font size (`text-sm` sets both), and `text-size-*` does not.
  classGroups["text-size"] = [{ "text-size": [...textSizeRoles(), "cap-xs", "cap-sm", "inherit", "affix", ...TEXT_STEPS.map((n) => `step-${n}`)] }];
  // A figure's line and its affix's air join Tailwind's leading and margin groups, so a product's `leading-tight` or `mx-1` replaces them.
  ((classGroups.leading ??= [{ leading: [] }])[0] as Record<string, string[]>).leading!.push("figure");
  ((classGroups.mx ??= [{ mx: [] }])[0] as Record<string, string[]>).mx!.push("affix");
  // The motion utilities join Tailwind's transition group, so a product's `transition-none` replaces `transition-control`.
  for (const name of Object.keys(MOTION_UTILITIES).filter((n) => n.startsWith("transition-"))) ((classGroups.transition ??= [{ transition: [] }])[0] as Record<string, string[]>).transition!.push(name.slice("transition-".length));
  // The compact line joins Tailwind's leading group, so a product's `leading-tight` replaces it.
  ((classGroups.leading ??= [{ leading: [] }])[0] as Record<string, string[]>).leading!.push("compact");
  // The lattice's barely rounded corner joins Tailwind's radius group, so a product's `rounded-full` replaces it.
  ((classGroups.rounded ??= [{ rounded: [] }])[0] as Record<string, string[]>).rounded!.push("nub");
  // The elbow's corner joins Tailwind's bottom-left radius group, so a product's `rounded-bl-none` replaces it.
  ((classGroups["rounded-bl"] ??= [{ "rounded-bl": [] }])[0] as Record<string, string[]>)["rounded-bl"]!.push("elbow");
  // The fluid reading column joins Tailwind's max-width group, so a product's `max-w-none` or `max-w-full` replaces it.
  ((classGroups["max-w"] ??= [{ "max-w": [] }])[0] as Record<string, string[]>)["max-w"]!.push("fluid-reading");
  // A radio's ring edge (`border-choice`) joins Tailwind's border-width group, so a product's `border-2` replaces it.

  // The stack's overlap and start padding join Tailwind's margin-start and padding-start groups, so a product's `ms-0` or `ps-2` replaces them.
  ((classGroups.ms ??= [{ ms: [] }])[0] as Record<string, string[]>).ms!.push("stack-xs", "stack-sm", "stack-md");
  ((classGroups.ps ??= [{ ps: [] }])[0] as Record<string, string[]>).ps!.push("stack-xs", "stack-sm", "stack-md", ...AVATAR_TEXT_STEPS.map((n) => `avatar-text-${n}`));
  // A blur on the scale joins the blur theme key, so a product's `backdrop-blur-sm` replaces it.
  (theme.blur ??= []).push(...BLUR_STEPS.map((n) => `step-${n}`));
  // The mark's 800 joins the font-weight theme key, so a product's `font-bold` replaces it.
  (theme["font-weight"] ??= []).push("heavy");
  // A round dot (`rounded-half`) joins Tailwind's radius group, so a product's `rounded-lg` replaces it.
  ((classGroups.rounded ??= [{ rounded: [] }])[0] as Record<string, string[]>).rounded!.push("half", "badge");
  ((classGroups["border-w"] ??= [{ border: [] }])[0] as Record<string, string[]>).border!.push("choice", "fine");
  // The macOS bar's half-pixel bottom edge (`border-b-fine`) joins the bottom border-width group, so it is not read as a colour beside `border-b-border`.
  ((classGroups["border-w-b"] ??= [{ "border-b": [] }])[0] as Record<string, string[]>)["border-b"]!.push("fine");
  // An entrance (`animate-pop`) joins Tailwind's animate group, so a product's `animate-none` replaces it.
  for (const name of Object.keys(MOTION_UTILITIES).filter((n) => n.startsWith("animate-"))) ((classGroups.animate ??= [{ animate: [] }])[0] as Record<string, string[]>).animate!.push(name.slice("animate-".length));
  // A radius on the scale joins the radius theme key, so a product's `rounded-lg` or a role's `rounded-card` replaces it.
  (theme.radius ??= []).push(...RADIUS_STEPS.map((n) => `step-${n}`));
  // The entrances: `cn("animate-af-pop", "animate-none")` keeps the last.
  theme.animate = enterAnimations().map(([name]) => name);
  // The focus ring stacked on the float and glass shadows (`shadow-float-focus`, `shadow-glass-focus`) is a shadow: a product's `shadow-none` replaces it.
  (theme.shadow ??= []).push("float-focus", "glass-focus");
  const shadows = new Set(theme.shadow ?? []);
  // A product's font size (`text-sm`, `text-[13px]`) replaces a `text-size-*`, and the other way round.
  const conflictingClassGroups = { "font-size": ["text-size"], "text-size": ["font-size"] };
  return { extend: { theme, classGroups, conflictingClassGroups }, override: { classGroups: { "shadow-color": [{ shadow: (theme.color ?? []).filter((c) => !shadows.has(c)) }] } } };
}

/** `packages/core/src/tw-merge-config.ts`. */
export function twMergeConfigText(): string {
  const body = JSON.stringify(twMergeConfig(), null, 2)
    .replace(/"([a-zA-Z][a-zA-Z0-9]*)":/g, "$1:")
    .replace(/\[\s+("[^\]]*")\s+\]/g, (_, list: string) => `[${list.replace(/,\s+/g, ", ")}]`);
  return `/**
 * tailwind-merge's extension for AntFabric UI's 2.0 vocabulary: the names \`theme.css\` registers, by the theme key or class group tailwind-merge
 * sorts them into, so \`cn("h-control-md", "h-control-lg")\` keeps the last and \`cn("text-body", "text-primary")\` keeps both (a size and a colour).
 * Generated by \`pnpm tokens:build\` from packages/core/src/semantic.ts; do not edit. Each kit's \`cn()\` (\`src/lib/utils.ts\`) passes it to
 * \`extendTailwindMerge\`.
 */
export const twMergeConfig = ${body} as const;
`;
}

const noteText = (n: string | TokenNote | undefined) => (typeof n === "string" ? n : (n?.text ?? ""));

/** The W3C Design Tokens group each kind is listed under in `semantic.json`. */
const GROUP: Record<SemanticEntry["kind"], string> = {
  color: "color",
  size: "size",
  width: "width",
  text: "text",
  lineHeight: "lineHeight",
  font: "font",
  fontWeight: "fontWeight",
  tracking: "tracking",
  leading: "leading",
  radius: "radius",
  shadow: "shadow",
  ease: "ease",
  blur: "blur",
  duration: "duration",
  zIndex: "zIndex",
  opacity: "opacity",
};

/** `packages/core/semantic.json`: the vocabulary as W3C Design Tokens (Format Module 2025.10), each value a reference into `tokens.json`. */
export function semanticJsonText(): string {
  const root: Record<string, Record<string, unknown>> = {};
  for (const e of semanticEntries()) {
    const group = (root[GROUP[e.kind]] ??= {});
    group[e.name] = {
      $type: typeOf(e.source),
      $value: `{${e.source}}`,
      $description: noteText(descriptions[e.source]) || `The 2.0 name of ${e.source}.`,
      $extensions: { [EXTENSION]: { cssVar: e.cssVar, utility: e.utility, source: e.source } },
    };
  }
  const doc = {
    $description:
      "AntFabric UI's 2.0 token vocabulary (the standard names: --primary, --muted-foreground, --ring), each a reference to the 1.2 token in tokens.json it is, so its values are that token's in every mode. Load it with tokens.json. Generated by `pnpm tokens:build` from packages/core/src/semantic.ts. Under $extensions[\"com.antfabric\"]: cssVar (the variable theme.css declares), utility (the Tailwind class an author writes) and source (the 1.2 token path).",
    ...root,
  };
  return `${JSON.stringify(doc, null, 2)}\n`;
}
