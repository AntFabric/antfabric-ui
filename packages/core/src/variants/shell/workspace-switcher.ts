import type { VariantSpec } from "../../variants";

/**
 * WorkspaceSwitcher (2.0, a pattern; three surfaces in one component): on desktop a column of workspace tiles at the top of the rail, in a browser a
 * menu of links to each origin, on the phone a bottom sheet. The names, hosts and the + row are the same words on all three. Its avatars are 2.0
 * Avatars (`shape="square"`), its counts Badges and its ⌘1-⌘9 a Kbd; what is its own is below.
 *
 * Why a box of its own and not DropdownMenu parts: a DropdownMenu item is a 28 tall row with a wash, an optional icon and a shortcut. A workspace row is
 * a 44 tall link (64 on the phone) with a square avatar, a name over its address and a mark at the end, and the menu is a 300 wide card that is drawn in
 * place (it is the content of the rail's workspace chip, which owns opening) and keeps the roving tab stop, typeahead and Space-as-Enter a menu of links
 * needs. Every class of a DropdownMenuItem would be overridden, so this keeps its own box, as NavRail keeps its row.
 *
 * - `workspace-switcher`: the root. On the phone it is the sheet itself (`mobile:`: the raised fill, the page gutter, the home indicator below, the
 *   sheet's top corners and the modal shadow).
 * - Desktop: `-column` is the rail strip (`w-rail`, the chrome fill, its rule on the end side); `-item` one tile with its marker and shortcut; `-indicator`
 *   the bar on the leading edge (its height is the kit's: `h-5` for the current workspace, `h-2` for new messages, merged under the product's), `-tile` the button (a 2px ring,
 *   `aria-current` inks it, a signed-out one is half faded: `data-[signed-in=false]`), `-add` the box the + tile sits in, `-add-tile`
 *   and `-add-icon` the dashed + tile. The count on a tile's corner is a Badge and the shortcut under it a Kbd, each placed by the kit's own classes (`absolute
 *   -top-1.25 -right-1.75 border-2 border-chrome`, `self-center`), as NavRail places its Badges.
 * - Web: `-menu` the card, `-title` the heading that names the menu, `-list` the `role="menu"` holding the rows, `-divider` the rule above the add row,
 *   `-plus-tile` / `-plus-icon` the + in the add row, `-arrow` the new-tab mark.
 * - Web and phone: `-row` (a link on the web, a button on the phone), `-text` the box holding the name over its host, `-name` (the add row's label too),
 *   `-host`, `-check`, `-plus-icon`. The phone's sheet is `workspaceSwitcherPhone`.
 *
 * Chosen from existing utilities: `rounded-step-3` the tile's fixed 12, `rounded-e-step-1` the marker's two end corners, `border-choice` the 1.5px
 * dashed edge, `-translate-y-1/2` centres the marker on its tile. The marker's height eases on `transition-height`, a tile's ring and lift on
 * `transition-edge-lift`.
 */
const reset =
  "flex flex-col box-border min-w-0 relative appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-style:inherit] [font-weight:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";
const text = "block box-border m-0 min-w-0 wrap-anywhere";
const box = "flex flex-col box-border min-w-0 relative";

export const workspaceSwitcherSpec = {
  slots: {
    "workspace-switcher": `${box} font-sans text-foreground`,
    "workspace-switcher-column": `${box} items-center gap-3 py-3 w-rail bg-chrome border-r border-r-border`,
    "workspace-switcher-item": `${box} w-full items-center gap-0.5`,
    "workspace-switcher-indicator": "absolute start-0 top-5.5 w-1 -translate-y-1/2 bg-foreground-strong rounded-e-step-1 transition-height",
    "workspace-switcher-tile": `${reset} shrink-0 p-0.5 border-2 rounded-step-3 opacity-100 data-[signed-in=false]:opacity-50 aria-[current=true]:border-foreground-strong hover:scale-104 active:scale-97 focus-visible:shadow-focus transition-edge-lift`,
    "workspace-switcher-add": box,
    "workspace-switcher-add-tile": `${reset} shrink-0 items-center justify-center size-10 rounded-step-3 border-choice border-dashed border-border-emphasis text-foreground-faint hover:text-foreground-strong hover:bg-accent focus-visible:shadow-focus`,
    "workspace-switcher-add-icon": "block shrink-0 size-icon-default",
    "workspace-switcher-menu": `${box} w-75 p-1.5 rounded-card bg-raised border border-border shadow-menu animate-af-pop origin-top`,
    "workspace-switcher-title": `${text} px-2 pt-1.5 pb-1 text-size-caption text-muted-foreground`,
    "workspace-switcher-list": box,
    "workspace-switcher-row": `${reset} flex-row items-center shrink-0 gap-2 w-full px-2 min-h-11 rounded-control text-foreground text-size-body-sm text-left hover:bg-accent focus-visible:bg-accent`,
    "workspace-switcher-text": `${box} flex-1`,
    "workspace-switcher-name": `${text} truncate font-medium text-foreground-strong`,
    "workspace-switcher-host": `${text} truncate text-caption text-foreground-faint`,
    "workspace-switcher-check": "block shrink-0 size-icon-md text-primary",
    "workspace-switcher-arrow": "block shrink-0 size-icon-sm text-foreground-faint",
    "workspace-switcher-divider": "shrink-0 my-1.5 mx-1 h-px bg-border",
    "workspace-switcher-plus-tile": `${box} shrink-0 items-center justify-center size-avatar-sm rounded-control border-choice border-dashed border-border-emphasis text-foreground-faint`,
    "workspace-switcher-plus-icon": "block shrink-0 size-icon-default",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;

/**
 * The phone's own (a sheet, `mobile` is never a variant of the web spec's slots): the sheet is the root (`bg-raised` over the page gutter, the home
 * indicator below, the top corners and the modal shadow), a row is 64 tall and dims while pressed, and its text is set on each `Text` (React Native has no
 * inherited type): the name 16, the address 12, the sheet's title 20 semibold. `-grabber` and `-plus` (the add row's mark, the avatar's size) are the phone's
 * alone. The slots shared with the web are drawn under the same `data-slot`.
 */
export const workspaceSwitcherPhone = {
  slots: {
    "workspace-switcher": "w-full gap-0.5 bg-raised px-gutter-page pb-home-indicator rounded-t-sheet shadow-modal",
    "workspace-switcher-grabber": "self-center mt-1.5 mb-3 w-9 h-1.25 rounded-pill bg-border-muted",
    "workspace-switcher-title": "mb-2 font-sans text-lead font-semibold text-foreground-strong",
    "workspace-switcher-row": "flex-row items-center gap-3 min-h-16 active:opacity-60",
    "workspace-switcher-text": "flex-1 min-w-0",
    "workspace-switcher-name": "font-sans text-body font-medium text-foreground-strong",
    "workspace-switcher-host": "font-sans text-caption font-normal text-foreground-faint",
    "workspace-switcher-check": "size-icon-md text-primary",
    "workspace-switcher-plus": "items-center justify-center size-avatar-md rounded-control border-choice border-dashed border-border-emphasis",
    "workspace-switcher-plus-icon": "size-icon-default text-foreground-faint",
  },
} as const satisfies VariantSpec;
