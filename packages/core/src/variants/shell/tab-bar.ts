import type { VariantSpec } from "../../variants";

/**
 * TabBar (2.0, a pattern; the phone only: web and desktop have the NavRail): the floating bar of tabs and, beside it, the round action. Its badges are 2.0
 * Badges and its icons Icons; what is its own is below. Why a box of its own and not Tabs or ToggleGroup parts: a Tabs trigger is a 32 tall text label with a bar
 * that scales in under it and a ToggleGroup segment a 32 tall fill, both in a strip that scrolls. A tab here is a 48 tall pill that grows from an icon alone to an icon
 * over its label as a tinted capsule slides under it, in a floating pill of glass on iOS 26 that squeezes to a 42 circle and carries a selection lens (a finger
 * dragging across the bar), so every class of either would be overridden.
 *
 * - `tab-bar`: the root, the bar and the safe-area picture one over the other. `-bar` is the row (`h-tab-bar`, the pane gutter) of the pill and the action; `-track` the
 *   tablist that takes the room the action leaves.
 * - `-pill`: the floating surface of the tabs (the card fill and its hairline, or Liquid Glass on iOS 26, which draws its own and leaves the edge to `-pill`'s glass
 *   classes); `-tab` one tab (48 tall, 44 wide at least, so Dynamic Type grows it); `-capsule` the tinted fill under the open one, whose fade and growth are
 *   Animated; `-icon`, `-label` (capped at 88).
 * - `-squeezed` the 42 circle's touch box while the bar is squeezed, over `-squeezed-surface` (the same surface as the pill) and `-disc` (the tint), whose `-disc-icon` is the open
 *   tab's glyph or a chevron.
 * - `-action` the round button beside the bar and `-action-icon` its glyph; its badge sits on its corner.
 * - `-safe-area` / `-home`: the picture of the OS's home indicator (iOS) or gesture handle (Android), which `android:` sizes.
 *
 * Chosen from existing utilities (nothing new): `rounded-pill` / `rounded-circle`, `bg-primary-tint` (the capsule, the disc and the action),
 * `shadow-float`, `size-tab-bar`, and the scale classes for the fixed geometry (`size-10.5` the squeezed circle, `max-w-22` the label, `w-33.5 h-1.25` the home bar).
 */
export const tabBarSpec = {
  slots: {
    "tab-bar": "w-full gap-3",
    "tab-bar-bar": "flex-row items-end gap-2 h-tab-bar px-gutter-pane",
    "tab-bar-track": "flex-1",
    "tab-bar-pill": "flex-row items-center p-1 min-h-tab-bar rounded-pill bg-card border border-border shadow-float",
    "tab-bar-tab": "items-center justify-center shrink basis-0 gap-0.5 min-h-12 min-w-target-min rounded-pill active:scale-94",
    "tab-bar-capsule": "absolute inset-0 rounded-pill bg-primary-tint",
    "tab-bar-icon": "size-icon-lg text-foreground-faint",
    "tab-bar-label": "max-w-22 font-sans text-size-caption leading-3.5 font-semibold text-foreground-faint",
    "tab-bar-squeezed": "size-10.5 active:scale-94",
    "tab-bar-squeezed-surface": "flex-1 p-1 rounded-circle bg-card border border-border shadow-float",
    "tab-bar-disc": "flex-1 items-center justify-center rounded-circle bg-primary-tint",
    "tab-bar-disc-icon": "size-icon-lg text-primary",
    "tab-bar-action": "items-center justify-center size-tab-bar rounded-circle bg-primary-tint shadow-float active:scale-94 disabled:opacity-disabled",
    "tab-bar-action-icon": "size-7 text-primary",
    "tab-bar-safe-area": "items-center justify-end h-home-indicator pb-2 android:h-6 android:pb-1.5",
    "tab-bar-home": "w-33.5 h-1.25 rounded-pill bg-foreground-strong android:w-27 android:h-1 android:opacity-50",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;

/**
 * The phone's own. `-glass` is what a surface says over the material on iOS 26 (Liquid Glass draws its own fill, edge and shadow, so the card's hairline is
 * left out: `mobile:border-0`, which `nativeClasses` keeps); and the open tab's ink (`on`), which the phone cannot read from a `data-state`.
 */
export const tabBarPhone = {
  slots: { "tab-bar-glass": "mobile:border-0", "tab-bar-icon": "", "tab-bar-label": "" },
  variants: {
    on: {
      true: { "tab-bar-icon": "text-primary", "tab-bar-label": "text-primary" },
      false: {},
    },
  },
  defaultVariants: { on: false },
} as const satisfies VariantSpec;
