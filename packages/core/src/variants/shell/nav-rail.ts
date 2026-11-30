import type { VariantSpec } from "../../variants";

/**
 * NavRail (a pattern; web and desktop, the phone has the tab bar): the app's navigation column, 260 wide with labels when `expanded` and a
 * 68 rail of icons when not. Its rows sit at one x in both widths (centred in the rail), so collapsing only narrows the column: the words
 * fade and are clipped, nothing jumps. It nests the kit's parts: each group is a `SidebarGroup` holding a `SidebarMenu`, each row a
 * `SidebarMenuButton` (an `<a>` when the destination has an `href`), a collapsed row's name a `Tooltip`, the profile's menu a `DropdownMenu`,
 * and the counts, the face and the key cap are `Badge`, `Avatar` and `Kbd`. What is its own is below.
 *
 * - `nav-rail`: the column over the chrome fill, 12 of padding and 16 between its blocks; `transition-width` as it opens and closes.
 *   `-header` holds the lockup and what sits under it (the workspace chip, the drill-in Main menu chip); `-brand` is the lockup and the rail's
 *   own chevron.
 * - `-lockup`: the logo button, 44 tall; its `-logo` is the 26 tile (8 radius, a fixed corner: `rounded-step-2`), `-logo-glyph` the letter on it,
 *   `-tile-icon` the destination icon that takes the logo's place in drill-in, `-wordmark` the name beside it (it fades while collapsed).
 * - `-pill`: the workspace chip and the drill-in "Main menu" chip, 22 tall with a hairline edge; `-chevron` its glyph.
 * - `-search`: the Search row, 36 tall: a field with an edge while expanded, a plain icon row while collapsed; `-search-icon`, `-search-text`.
 * - `-list`: the groups (or the drilled-in destination's sections), 12 apart. `-group` one group, `-group-label` its heading row: `-group-text`
 *   in small mono caps while expanded, `-group-rule` a 24 line in its place while collapsed (each fades as the other shows).
 * - `-row`: a destination (and a section, a utility): 36 tall, the full width, the icon 13 in from its start so it is centred in the rail.
 *   The current one (`aria-current="page"`) is a raised card (the card fill, the hairline shadow, the strong ink, a medium weight) with
 *   `-row-indicator`, a 3px bar of the brand down its start edge, which holds 3:1 on the chrome on its own, so the state does not rest on a
 *   white-on-grey fill. `-row-mark` is the icon's
 *   box (a collapsed row pins its count to it), `-row-icon` the 18 glyph and `-row-label` the name, which fades while collapsed.
 * - `-spacer` takes the free height, `-notice` holds the card above the bottom rows, `-separator` is the hairline above the utilities.
 * - `-profile`: the person's button at the foot, a 56 card with an edge while expanded, the bare face (44, no edge) while collapsed; `-profile-text`,
 *   `-profile-name`, `-profile-email` (the line under the name: a role or an address) and `-profile-chevron` fade with the width.
 *
 * Every colour is a role, so the app's theme decides it: `bg-chrome` the column, `bg-accent-active` the hover wash (a step deeper than the
 * chrome), `bg-card` + `shadow-hairline` with strong ink, a medium weight and a `bg-primary` bar at its start the current row, `text-foreground-subtle` a row at rest.
 */
const reset =
  "flex flex-col box-border min-w-0 relative appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";
const text = "block box-border m-0 min-w-0 wrap-anywhere";

export const navRailSpec = {
  slots: {
    "nav-rail": "flex flex-col box-border min-w-0 relative h-full mobile:h-auto shrink-0 gap-4 p-3 overflow-x-hidden overflow-y-auto transition-width bg-chrome font-sans",
    "nav-rail-header": "flex flex-col box-border min-w-0 relative gap-1 shrink-0",
    "nav-rail-brand": "flex flex-col box-border min-w-0 relative gap-1",
    "nav-rail-lockup": `${reset} [font-weight:inherit] flex-row items-center gap-2 shrink-0 h-11 w-full overflow-hidden whitespace-nowrap ps-2.25 rounded-control hover:bg-accent-active focus-visible:shadow-focus transition-fill-ink`,
    "nav-rail-logo": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-6.5 rounded-step-2 bg-primary",
    "nav-rail-logo-glyph": `${text} leading-none text-primary-foreground font-heading font-black text-size-step-4.25`,
    "nav-rail-tile-icon": "block shrink-0 size-icon-default text-primary-foreground",
    "nav-rail-wordmark": `${text} truncate font-heading font-bold text-size-lead text-foreground-strong tracking-tight transition-reveal`,
    "nav-rail-pill": `${reset} flex-row items-center gap-1 self-start max-w-full ms-1.5 px-2 border border-border-emphasis h-5.5 rounded-action bg-card text-foreground text-size-caption font-medium hover:bg-accent focus-visible:shadow-focus enter-fade data-back:ps-1.5`,
    "nav-rail-chevron": "block shrink-0 size-icon-sm opacity-75",
    "nav-rail-search": `${reset} [font-weight:inherit] flex-row items-center gap-2 shrink-0 h-9 w-full overflow-hidden whitespace-nowrap ps-3.25 pe-2 border rounded-control text-size-body text-placeholder focus-visible:shadow-focus transition-surface`,
    "nav-rail-search-icon": "block shrink-0 size-icon-default text-foreground-faint",
    "nav-rail-search-text": `${text} flex-1 truncate text-start transition-reveal`,
    "nav-rail-list": "flex flex-col box-border min-w-0 relative gap-3 shrink-0",
    "nav-rail-group": "flex flex-col box-border min-w-0 relative gap-0.5",
    "nav-rail-group-label": "flex flex-row items-center box-border min-w-0 relative h-7 ps-3.25 pe-1 overflow-hidden whitespace-nowrap",
    "nav-rail-group-text": `${text} truncate font-mono text-size-micro leading-4 font-medium uppercase tracking-caps text-muted-foreground transition-reveal`,
    "nav-rail-group-rule": "absolute top-1/2 start-2.5 h-px w-6 bg-border transition-reveal",
    "nav-rail-row": `${reset} [font-weight:inherit] flex-row items-center gap-2.5 shrink-0 h-9 w-full whitespace-nowrap ps-3.25 pe-2 rounded-control text-size-title leading-5 text-foreground-subtle hover:bg-accent-active hover:text-foreground-strong focus-visible:shadow-focus transition-fill-ink aria-[current=page]:bg-card aria-[current=page]:text-foreground-strong aria-[current=page]:font-medium aria-[current=page]:shadow-hairline aria-[current=page]:hover:bg-card`,
    "nav-rail-row-indicator": "absolute start-0 top-2 bottom-2 w-0.75 rounded-pill bg-primary",
    "nav-rail-row-icon": "block shrink-0 size-4.5",
    "nav-rail-row-mark": "flex flex-col box-border min-w-0 relative shrink-0",
    "nav-rail-row-label": `${text} truncate flex-1 text-start transition-reveal`,
    "nav-rail-spacer": "flex-1 min-h-3",
    "nav-rail-notice": "flex flex-col box-border min-w-0 relative self-stretch",
    "nav-rail-separator": "shrink-0 h-px self-stretch bg-border",
    "nav-rail-profile": `${reset} [font-weight:inherit] flex-row items-center gap-2.5 shrink-0 w-full overflow-hidden whitespace-nowrap border text-start focus-visible:shadow-focus transition-surface`,
    "nav-rail-profile-text": "flex flex-col box-border min-w-0 relative flex-1 transition-reveal",
    "nav-rail-profile-name": `${text} truncate text-start text-size-title leading-5 font-semibold text-foreground`,
    "nav-rail-profile-email": `${text} truncate text-start text-size-body-sm text-muted-foreground`,
    "nav-rail-profile-chevron": "block shrink-0 size-icon-default text-foreground-faint transition-reveal",
  },
  variants: {
    expanded: {
      true: {
        "nav-rail": "w-65",
        "nav-rail-brand": "flex-row items-center",
        "nav-rail-lockup": "w-auto flex-1",
        "nav-rail-search": "border-border bg-card hover:border-border-muted hover:bg-recessed",
        "nav-rail-group-rule": "opacity-0",
        "nav-rail-profile": "h-14 ps-2.75 pe-2.5 rounded-panel border-border bg-card hover:border-border-muted hover:bg-recessed aria-expanded:border-border-muted aria-expanded:bg-recessed",
      },
      false: {
        "nav-rail": "w-17",
        "nav-rail-wordmark": "opacity-0",
        "nav-rail-search": "border-transparent hover:bg-accent-active",
        "nav-rail-search-text": "opacity-0",
        "nav-rail-group-text": "opacity-0",
        "nav-rail-row-label": "opacity-0",
        "nav-rail-profile": "h-11 ps-1.25 rounded-control border-transparent hover:bg-accent-active aria-expanded:bg-accent-active",
        "nav-rail-profile-text": "opacity-0",
        "nav-rail-profile-chevron": "opacity-0",
      },
    },
    bareLogo: {
      true: { "nav-rail-logo": "bg-transparent" },
      false: {},
    },
  },
  defaultVariants: { expanded: false, bareLogo: false },
} as const satisfies VariantSpec;
