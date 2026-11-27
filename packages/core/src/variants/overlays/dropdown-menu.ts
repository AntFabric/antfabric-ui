import type { VariantSpec } from "../../variants";

/**
 * DropdownMenu: a panel of rows a control opens (Radix DropdownMenu on the web, the vendored rn-primitives dropdown-menu on the phone). 1.2's
 * `Menu`, part by part; "box" is 1.2's layout box (a flex column that may shrink, `position: relative`), written out because 1.2 wrote every one.
 * One spec for both kits (`defineVariants(dropdownMenuSpec, { merge: cn })` on the web, `{ merge: nativeClasses }` on the phone); the phone's
 * panel is `dropdownMenuSheet` below. The root, the trigger, the portal and the sub-menu's root draw no element of their own.
 *
 * - `dropdown-menu-content`: the panel: the card (edge, corner, shadow), 240 wide unless the product says otherwise (`className="w-48"`),
 *   scrolling inside the room Radix measures (the kit sets `max-height` and the pop's origin from the variables Radix writes: a class cannot read them). A touch laptop gets the phone's 6px padding. `-sub-content` is
 *   a sub-menu's panel: the same card, as wide as its rows.
 * - `dropdown-menu-group`, `-label`: a group of rows and its heading (1.2's section label: caption-faint, bold, 11px).
 * - `dropdown-menu-item`: a row. 32px tall (the row height 1.2 drew; a touch laptop's is 40, the phone's 44), 12px semibold, the wash under the
 *   keyboard or the pointer (`data-highlighted`), a deeper one while pressed; a disabled row fades. `inset` lines its words up with rows that have
 *   an icon. `variant="destructive"` is danger-coloured text over a danger wash, never a pill.
 *   `-checkbox-item`, `-radio-item` and `-sub-trigger` are the same row.
 * - `dropdown-menu-item-text`: the words (`-item-label`, one line, truncated) and the description, stacked; `-item-description`: the second line (1.2's `sublabel`).
 * - `dropdown-menu-item-icon`: an `<Icon>` child of a row (14px, the phone's 16). `dropdown-menu-sub-icon`: the chevron after a sub-menu's words.
 * - `dropdown-menu-shortcut`: what trails the words: a count, a word, or a `<Kbd variant="bare">` (1.2's `count` and `shortcut`).
 * - `dropdown-menu-item-indicator`: the trailing check of a checkbox or radio row: a rounded box that fills with the brand when it is on, the
 *   Checkbox's own box (15px, 20 on the phone); `dropdown-menu-item-indicator-icon` is the tick inside it.
 * - `dropdown-menu-separator`: the hairline between groups.
 */
export const menuRow =
  "flex flex-row box-border min-w-0 relative appearance-none border-0 border-solid border-transparent m-0 [font-style:inherit] leading-[inherit] no-underline cursor-pointer " +
  "items-center gap-2 py-1.5 px-2 min-h-row-default rounded-row bg-transparent font-sans text-size-caption font-semibold text-foreground transition-wash " +
  "hover:bg-accent focus-visible:bg-accent data-highlighted:bg-accent active:bg-accent-active disabled:opacity-disabled data-disabled:opacity-disabled data-disabled:cursor-default data-description:items-start " +
  "pointer-coarse:min-h-10 mobile:gap-3 mobile:py-2.5 mobile:px-3 mobile:min-h-control-md";

export const menuPanel =
  "flex flex-col box-border min-w-0 relative p-1 overflow-y-auto z-popover bg-card border border-border rounded-rail shadow-menu font-sans [outline:none] animate-pop pointer-coarse:p-1.5";

export const dropdownMenuSpec = {
  slots: {
    "dropdown-menu-content": `${menuPanel} w-60`,
    "dropdown-menu-sub-content": `${menuPanel} w-max min-w-40`,
    "dropdown-menu-group": "flex flex-col",
    "dropdown-menu-label": "block box-border m-0 min-w-0 wrap-anywhere px-2 pt-1.5 pb-1 text-size-micro font-bold text-foreground-faint mobile:font-sans mobile:text-size-caption mobile:px-3",
    "dropdown-menu-item": menuRow,
    "dropdown-menu-checkbox-item": menuRow,
    "dropdown-menu-radio-item": menuRow,
    "dropdown-menu-sub-trigger": menuRow + " data-[state=open]:bg-accent",
    "dropdown-menu-item-label": "block box-border m-0 min-w-0 wrap-anywhere truncate leading-4 mobile:text-size-body mobile:leading-5.5",
    "dropdown-menu-item-text": "flex flex-col box-border min-w-0 relative flex-1 gap-px mobile:min-w-0",
    "dropdown-menu-item-description": "block box-border m-0 min-w-0 wrap-anywhere truncate text-size-micro font-normal text-muted-foreground leading-4 mobile:text-size-caption mobile:leading-4.25",
    "dropdown-menu-item-icon": "block shrink-0 size-icon-md mt-0 in-data-description:mt-px mobile:size-icon-default",
    "dropdown-menu-sub-icon": "block shrink-0 size-icon-md text-foreground-faint rtl:rotate-180 mobile:size-icon-default",
    "dropdown-menu-shortcut": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap tabular-nums font-normal text-muted-foreground mobile:text-body",
    "dropdown-menu-item-indicator":
      "flex box-border items-center justify-center shrink-0 size-3.75 mobile:size-5 border-2 border-solid border-border-emphasis rounded-checkbox text-primary-foreground transition-choice " +
      "in-data-[state=checked]:bg-primary in-data-[state=checked]:border-primary",
    "dropdown-menu-item-indicator-icon": "block shrink-0 size-2.25 mobile:size-3 animate-pop origin-center",
    "dropdown-menu-separator": "shrink-0 h-px my-1 bg-border",
  },
  variants: {
    variant: {
      default: {},
      destructive: {
        "dropdown-menu-item": "text-destructive-text hover:bg-destructive-soft data-highlighted:bg-destructive-soft",
      },
    },
    inset: {
      true: { "dropdown-menu-item": "ps-8", "dropdown-menu-checkbox-item": "ps-8", "dropdown-menu-radio-item": "ps-8", "dropdown-menu-sub-trigger": "ps-8", "dropdown-menu-label": "ps-8" },
      false: {},
    },
  },
  defaultVariants: { variant: "default", inset: false },
} as const satisfies VariantSpec;

/**
 * The phone's panel: a card in the host's layer, 256pt wide (6pt of padding), as 1.2's was. Its shadow is the token's, as a style (Uniwind 1.14
 * cannot parse an rgba() shadow).
 *
 * - `root`: the DropdownMenu's own view: the trigger and, in place, the panel under it.
 * - `content`, `subContent`: the panel (`dropdown-menu-content`) and a sub-menu's (`dropdown-menu-sub-content`), drawn in place under the row.
 * - `backdrop`: the tap-away area of a hosted panel; `indicatorOn`: the check's box while its row is on (the phone has no `data-state`).
 */
export const dropdownMenuSheet = {
  root: "mobile:flex-col self-start items-start gap-1.5",
  content: "w-64 max-w-full p-1.5 z-popover bg-card border border-border rounded-rail",
  subContent: "w-64 max-w-full p-1.5 z-popover bg-card border border-border rounded-rail",
  backdrop: "flex-1",
  indicatorOn: "bg-primary border-primary",
} as const;
