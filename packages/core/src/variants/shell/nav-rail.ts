import type { VariantSpec } from "../../variants";

/**
 * NavRail (2.0, a pattern; web and desktop, the phone has the tab bar): the icon rail down the start edge of the window, 64 wide collapsed and a
 * labelled sidebar when `expanded`. It sits beside the Sidebar parts and is not one: a Sidebar row is a 32 tall full-width line with a wash, and a rail
 * row is a 40 square (a circle) that grows to a pill, takes the soft brand while it is the current place and slides between its levels, so it differs
 * on every axis and keeps its own box. Its buttons are 2.0 Buttons (the expand chevron), Badges, an Avatar and a Kbd; what is its own is below.
 *
 * - `nav-rail`: the column, `w-rail` over the chrome fill with its rule on the right (`w-62`, 248, and padded while `expanded`).
 *   `-header` holds the lockup and what sits under it (the workspace chip, the Main menu chip); `-brand` is the lockup and the rail's own chevron.
 * - `-lockup`: the logo button, a 40 square; its `-logo` is the 26 tile (8 radius, a fixed corner: `rounded-step-2`), `-logo-glyph` the letter on it,
 *   `-tile-icon` the destination icon that takes the logo's place in drill-in, `-wordmark` the name beside it.
 * - `-pill`: the workspace chip and the drill-in "Main menu" chip, 22 tall with a hairline edge; `-chevron` its glyph.
 * - `-search`: the expanded Search field (a button), 36 tall with the hairline card shadow and a `Kbd`; `-search-icon` and `-search-text` are what it holds.
 * - `-list`: the destinations (or the section's rows), scrolling when they do not fit and never sideways; `-row` one of them (and the Search row, the utilities)
 *   with `-row-mark` (the icon's box, which a collapsed row pins its count to), `-row-icon` and `-row-label`; the current row is `aria-current="page"`.
 * - `-spacer` takes the free height, `-notice` holds the card above the bottom rows, `-separator` is the hairline (24 wide, or the rail's width less
 *   20 while open).
 * - `-profile`: the person's button at the foot, with `-profile-text` / `-profile-name` / `-profile-email` while open.
 *
 * Chosen from existing tokens: `rounded-action` is the pill in AntFabric's look and `rounded-control` in neutral, which is what 1.2's neutral recipe
 * override set on the row and the chip. The row's fill and ink ease on `transition-fill-ink`, the rail's width on `transition-width`.
 */
const reset =
  "flex flex-col box-border min-w-0 relative appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";
const text = "block box-border m-0 min-w-0 wrap-anywhere";

export const navRailSpec = {
  slots: {
    "nav-rail": "flex flex-col box-border min-w-0 relative h-full mobile:h-auto shrink-0 items-center gap-3.5 py-4 transition-width bg-chrome border-r border-r-border font-sans",
    "nav-rail-header": "flex flex-col box-border min-w-0 relative items-center gap-3.5",
    "nav-rail-brand": "flex flex-col box-border min-w-0 relative items-center gap-3.5",
    "nav-rail-lockup": `${reset} [font-weight:inherit] flex-row items-center justify-center gap-2 shrink-0 w-10 h-10 rounded-control hover:bg-accent focus-visible:shadow-focus`,
    "nav-rail-logo": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-6.5 rounded-step-2 bg-primary",
    "nav-rail-logo-glyph": `${text} leading-none text-primary-foreground font-heading font-black text-size-step-4.25`,
    "nav-rail-tile-icon": "block shrink-0 size-icon-default text-primary-foreground",
    "nav-rail-wordmark": `${text} font-heading font-bold text-size-lead text-foreground-strong tracking-tight enter-fade`,
    "nav-rail-pill": `${reset} flex-row items-center gap-1 self-start max-w-full ms-1.5 px-2 border border-border-emphasis h-5.5 rounded-action bg-card text-foreground text-size-caption font-medium hover:bg-accent focus-visible:shadow-focus enter-fade data-back:ps-1.5`,
    "nav-rail-chevron": "block shrink-0 size-icon-sm opacity-75",
    "nav-rail-search": `${reset} [font-weight:inherit] flex-row items-center gap-2 shrink-0 ps-3 pe-1 border border-border h-control-lg rounded-control bg-card shadow-hairline text-foreground-faint text-size-body-sm hover:border-border-muted focus-visible:shadow-focus enter-fade`,
    "nav-rail-search-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "nav-rail-search-text": `${text} flex-1 text-left`,
    "nav-rail-list": "flex flex-col box-border min-w-0 relative items-center self-stretch gap-1 min-h-0 shrink overflow-y-auto overflow-x-hidden",
    "nav-rail-row": `${reset} flex-row items-center justify-center gap-2.5 shrink-0 size-10 rounded-action text-foreground-faint text-size-body font-semibold hover:bg-accent focus-visible:shadow-focus transition-fill-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-text aria-[current=page]:hover:bg-primary-soft`,
    "nav-rail-row-icon": "block shrink-0 size-icon-lg",
    "nav-rail-row-mark": "flex flex-col box-border min-w-0 relative shrink-0",
    "nav-rail-row-label": `${text} truncate flex-1 text-left`,
    "nav-rail-spacer": "flex-1 min-h-3",
    "nav-rail-notice": "flex flex-col box-border min-w-0 relative self-stretch",
    "nav-rail-separator": "shrink-0 my-0.5 self-center h-px bg-border",
    "nav-rail-profile": `${reset} [font-weight:inherit] flex-row items-center gap-2.5 shrink-0 rounded-pill hover:bg-accent focus-visible:shadow-focus`,
    "nav-rail-profile-text": "flex flex-col box-border min-w-0 relative flex-1",
    "nav-rail-profile-name": `${text} truncate text-left text-size-body-sm font-semibold text-foreground-strong`,
    "nav-rail-profile-email": `${text} truncate text-left text-size-caption text-foreground-faint`,
  },
  variants: {
    expanded: {
      true: {
        "nav-rail": "w-62 items-stretch px-3",
        "nav-rail-header": "items-stretch gap-1",
        "nav-rail-brand": "flex-row gap-1",
        "nav-rail-lockup": "w-auto px-1.5",
        "nav-rail-list": "items-stretch",
        "nav-rail-row": "w-full justify-start px-3",
        "nav-rail-profile": "w-full p-1 pe-3",
        "nav-rail-separator": "w-full-minus-5",
      },
      false: {
        "nav-rail": "w-rail",
        "nav-rail-profile": "self-center",
        "nav-rail-separator": "w-6",
      },
    },
    bareLogo: {
      true: { "nav-rail-logo": "bg-transparent" },
      false: {},
    },
  },
  defaultVariants: { expanded: false, bareLogo: false },
} as const satisfies VariantSpec;
