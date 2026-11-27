import type { VariantSpec } from "../../variants";

/** The card a panel of links is: the popover's surface, edge, corner and shadow (`popoverSpec`), so a panel looks like the menus beside it. */
const CARD = "bg-card border border-border rounded-rail shadow-menu";

/**
 * NavigationMenu (new in 2.0, web and desktop only; a phone's navigation is its tab bar and its stack): the top-level navigation of a product, a row of
 * links and of triggers that each open a panel of links. Radix NavigationMenu: ← → move between the row's entries, ↓ opens a trigger's panel and moves into
 * it, Esc closes it, a pointer opens a panel on hover after a short delay and slides from one panel to the next. New, so it reads only roles the other
 * components already do: the control height and radius of a Button, the accent wash of a menu row, the popover's card, the focus ring.
 *
 * - `navigation-menu`: the root `<nav>`; `navigation-menu-list`: the row, a `<ul>`; `navigation-menu-item`: one entry's `<li>`.
 * - `navigation-menu-trigger`: an entry that opens a panel, a `control-md` button on the accent wash while it is open, with `navigation-menu-trigger-icon`,
 *   the chevron the kit draws after its words, turned over while open.
 * - `navigation-menu-link`: a link (an entry of the row, or a row of a panel): its title (`navigation-menu-link-title`) and, under it, a description
 *   (`navigation-menu-link-description`).
 * - `navigation-menu-content`: a panel's links, a column. With `viewport` (the default) the panels open in the shared `navigation-menu-viewport`, which
 *   draws the card, sizes itself to the open panel and carries the sliding; without it each panel is its own card under its trigger.
 * - `navigation-menu-viewport-frame`: the box that hangs the viewport under the row. The indicator, the arrow that points from the card to the open trigger,
 *   is `navigationMenuIndicator`: Radix draws it only once it has measured the triggers in the browser (never in a server render), so it is not a slot of
 *   the spec the variants check reads.
 */
export const navigationMenuSpec = {
  slots: {
    "navigation-menu": "flex flex-row box-border min-w-0 relative max-w-max flex-1 items-center justify-center font-sans text-foreground",
    "navigation-menu-list": "flex flex-row box-border min-w-0 relative flex-1 items-center justify-center gap-1 list-none m-0 p-0",
    "navigation-menu-item": "block box-border min-w-0 relative",
    "navigation-menu-trigger":
      "flex flex-row box-border min-w-0 relative appearance-none border-0 border-transparent bg-transparent m-0 px-3 [font-family:inherit] [font-style:inherit] cursor-pointer no-underline items-center justify-center gap-1 h-control-md " +
      "rounded-control text-body-sm font-medium text-foreground transition-surface hover:bg-accent data-[state=open]:bg-accent focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed",
    "navigation-menu-trigger-icon": "block shrink-0 size-icon-sm transition-thumb data-[state=open]:rotate-180",
    "navigation-menu-link":
      "flex flex-col box-border min-w-0 relative gap-0.5 p-2 rounded-control no-underline cursor-pointer text-body-sm text-foreground transition-surface hover:bg-accent focus-visible:shadow-focus data-[active]:bg-accent",
    "navigation-menu-link-title": "block box-border m-0 min-w-0 wrap-anywhere text-body-sm font-medium text-foreground-strong",
    "navigation-menu-link-description": "block box-border m-0 min-w-0 wrap-anywhere text-caption text-muted-foreground",
    "navigation-menu-content": "flex flex-col box-border min-w-0 relative w-max max-w-full gap-1 p-2 animate-af-fade [outline:none]",
    "navigation-menu-viewport-frame": "absolute top-full start-0 isolate z-menu flex flex-row justify-center",
    "navigation-menu-viewport": `${CARD} relative mt-1.5 overflow-hidden origin-top animate-af-pop data-[state=closed]:hidden`,
  },
  variants: {
    viewport: {
      true: {},
      false: { "navigation-menu-content": `${CARD} absolute start-0 top-full mt-1.5` },
    },
  },
  defaultVariants: { viewport: true },
} as const satisfies VariantSpec;

/** The indicator (`navigation-menu-indicator`) and its arrow (`navigation-menu-indicator-arrow`), which Radix draws only once mounted. */
export const navigationMenuIndicator = {
  indicator: "flex flex-row box-border items-end justify-center top-full h-1.5 overflow-hidden",
  arrow: "relative top-3/5 size-2 rotate-45 bg-border",
} as const;
