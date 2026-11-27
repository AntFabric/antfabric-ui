import type { VariantSpec } from "../../variants";

/**
 * Item (replaces ListItem): one row in a list or a menu, composed from its parts. 1.2's ListItem was one `<button>` that drew its icon, tile,
 * face, words, detail, count, shortcut, check and chevron from props; here the root is a plain container and each of those is a part or a child
 * the product composes (MISSING_COMPONENTS section 2, the ListItem row). One spec for both kits (`defineVariants(itemSpec, { merge: cn })` on
 * the web, `{ merge: nativeClasses }` on the phone).
 *
 * - `item`: the row. A flex row, 32 tall (30 on the desktop, 52 on the phone: `min-h-row-default`) with the row radius, a 4 by 10 inset and an 8px
 *   gap; the first classes are the reset a `<button>` or an `<a>` needs, since `asChild` draws the row on one. `size="lg"` is the roomier row
 *   beside a tile (8 by 12, a 12px gap). `selected` is the open conversation: the selected wash. `interactive` (what `asChild` turns on) makes
 *   the whole row answer the pointer: the hover wash (the selected wash stays under a selected row), a deeper one while pressed, and the focus ring
 *   whether the focus is on the row itself (`asChild`) or on a link stretched over it (`has-[:focus-visible]`, as Card's target). `unread`
 *   and `destructive` are read by the title, detail and icons (the row hands each its classes). `divider` is the hairline under a card-less
 *   list's row, with no radius or fill. The phone's row has a 12pt inset and a 12pt gap, no radius, no wash (it dims under the finger).
 * - `item-group`: the list of rows. `item-separator`: the hairline between two.
 * - `item-media`: what leads the row. `variant="tile"` is the 36 tile (a muted square holding a glyph), `tile-sm` the 32 one (V2 Settings);
 *   `default` holds a face or a box as it is. `item-media-icon` is an `<Icon>` child of a tile, `item-icon` a bare `<Icon>` child of the row (the
 *   leading glyph on the web and the desktop).
 * - `item-content`: the column of the title over the description, taking the room. `item-title`: the name (body-small, medium; strong and bold
 *   when `unread`, the danger ink when `destructive`), one line on the web (`lines`), `item-description`: the line under it (caption, faint).
 * - `item-detail`: trailing text (a time, a value, a size), never shrinking. `item-actions`: the trailing controls and marks: the detail, a
 *   Badge, a Kbd, a chevron or a check, and any button a row carries; `item-actions-icon` is an `<Icon>` child of it (the chevron by default).
 *   Controls here sit above a title stretched over the row.
 *
 * Chosen from existing tokens: the row's radius, minimum height, inset and gaps, the washes and the type are the roles the 1.2 recipe read. The
 * 36 tile's 10px radius has no role in the vocabulary, so it draws `rounded-control` (9px, the 32 tile's): a pixel, flagged for the owner.
 */
const reset =
  "appearance-none border-0 border-solid border-transparent m-0 [font-style:inherit] leading-[inherit] text-start no-underline";

export const itemSpec = {
  slots: {
    item:
      `flex flex-row items-center self-stretch box-border min-w-0 relative gap-2 py-1 px-2.5 min-h-row-default rounded-row font-sans text-foreground transition-wash ${reset} ` +
      "disabled:opacity-disabled aria-disabled:opacity-disabled aria-disabled:cursor-not-allowed mobile:gap-3 mobile:p-3 mobile:rounded-none",
    "item-group": "flex flex-col box-border min-w-0 self-stretch",
    "item-separator": "shrink-0 self-stretch h-px bg-border",
    "item-media": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center",
    "item-media-icon": "block shrink-0 size-icon-default",
    "item-icon": "block shrink-0 size-icon-default text-muted-foreground",
    "item-content": "flex flex-col box-border min-w-0 relative flex-1 gap-px",
    "item-title": "block box-border m-0 min-w-0 wrap-anywhere mobile:font-sans text-body-sm font-medium text-foreground mobile:text-body",
    "item-description": "block box-border m-0 min-w-0 wrap-anywhere mobile:font-sans text-caption text-foreground-faint mobile:text-body-sm mobile:font-normal",
    "item-detail": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 whitespace-nowrap mobile:font-sans text-size-caption text-foreground-faint mobile:text-size-body-sm mobile:font-normal",
    "item-actions": "flex flex-row items-center box-border min-w-0 relative shrink-0 gap-2 mobile:gap-3",
    "item-actions-icon": "block shrink-0 size-icon-md text-foreground-faint rtl:rotate-180",
  },
  variants: {
    size: {
      default: {},
      lg: { item: "py-2 px-3 gap-3", "item-actions": "gap-3" },
    },
    selected: {
      true: { item: "bg-accent-active mobile:bg-transparent" },
      false: {},
    },
    interactive: {
      true: { item: "cursor-pointer active:bg-accent-active mobile:active:bg-transparent mobile:active:opacity-muted focus-visible:shadow-focus has-[:focus-visible]:shadow-focus" },
      false: {},
    },
    unread: {
      true: { "item-title": "font-bold text-foreground-strong", "item-detail": "font-semibold mobile:font-semibold text-foreground-strong" },
      false: {},
    },
    destructive: {
      true: { "item-title": "text-destructive-text", "item-icon": "text-destructive-text", "item-media": "text-destructive-text", "item-media-icon": "text-destructive-text" },
      false: {},
    },
    divider: {
      true: { item: "rounded-none bg-transparent border-b border-border" },
      false: {},
    },
    variant: {
      default: {},
      tile: { "item-media": "size-9 rounded-control bg-muted text-muted-foreground" },
      "tile-sm": { "item-media": "size-8 rounded-control bg-muted text-muted-foreground", "item-media-icon": "size-icon-md" },
    },
    asChild: {
      true: { "item-title": "cursor-pointer [outline:none] after:absolute after:inset-0 mobile:active:opacity-muted" },
      false: {},
    },
    lines: {
      "1": { "item-title": "truncate", "item-description": "truncate" },
      "2": { "item-title": "line-clamp-2", "item-description": "line-clamp-2" },
      "3": { "item-title": "line-clamp-3", "item-description": "line-clamp-3" },
    },
  },
  compoundVariants: [
    // Hover washes a row that answers the pointer, unless it is already the selected one.
    { when: { interactive: true, selected: false }, class: { item: "hover:bg-accent" } },
  ],
  defaultVariants: { size: "default", selected: false, interactive: false, unread: false, destructive: false, divider: false, variant: "default", asChild: false },
} as const satisfies VariantSpec;
