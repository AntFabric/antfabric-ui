import type { VariantSpec } from "../../variants";
import { dropdownMenuSpec, menuPanel, menuRow } from "./dropdown-menu";

/**
 * ContextMenu: the menu a right-click (a long-press on the phone) opens at the pointer or finger (Radix ContextMenu on the web, the vendored rn-primitives
 * context-menu on the phone). Its rows are DropdownMenu's, slot for slot (`context-menu-item` is `dropdown-menu-item`'s classes, and so on: the same row
 * reads the same in both menus). What is its own:
 *
 * - `context-menu-content`: the panel, 248 wide as 1.2's was (`w-62`); `-sub-content` is a sub-menu's.
 * - `context-menu-reactions`: the strip of quick reactions above the rows (1.2's reaction row): a group that spreads its buttons across the panel.
 *   `context-menu-reaction` is one: a 32px square button (the phone's 44pt) over a transparent edge, washed by the pointer, deeper while pressed, and
 *   filled with the brand's soft tint and edge while it is the person's own (`data-state=checked`); it grows a little under the pointer, as 1.2's did.
 *   `context-menu-reaction-emoji` is its glyph (17px, the phone's lead size); `context-menu-reaction-more` is the + after them, never ringed.
 * The trigger draws a plain element the app styles (it is the area a right-click lands on).
 */
const reaction =
  "flex items-center justify-center shrink-0 box-border appearance-none m-0 p-0 size-control-icon rounded-control border border-solid border-transparent bg-transparent " +
  "cursor-pointer transition-control hover:bg-accent hover:scale-112 active:bg-accent-active focus-visible:shadow-focus mobile:size-control-md";

export const contextMenuSpec = {
  slots: {
    "context-menu-content": `${menuPanel} w-62`,
    "context-menu-sub-content": `${menuPanel} w-max min-w-40`,
    "context-menu-group": dropdownMenuSpec.slots["dropdown-menu-group"],
    "context-menu-label": dropdownMenuSpec.slots["dropdown-menu-label"],
    "context-menu-item": menuRow,
    "context-menu-checkbox-item": menuRow,
    "context-menu-radio-item": menuRow,
    "context-menu-sub-trigger": menuRow + " data-[state=open]:bg-accent",
    "context-menu-item-label": dropdownMenuSpec.slots["dropdown-menu-item-label"],
    "context-menu-item-text": dropdownMenuSpec.slots["dropdown-menu-item-text"],
    "context-menu-item-description": dropdownMenuSpec.slots["dropdown-menu-item-description"],
    "context-menu-item-icon": dropdownMenuSpec.slots["dropdown-menu-item-icon"],
    "context-menu-sub-icon": dropdownMenuSpec.slots["dropdown-menu-sub-icon"],
    "context-menu-shortcut": dropdownMenuSpec.slots["dropdown-menu-shortcut"],
    "context-menu-item-indicator": dropdownMenuSpec.slots["dropdown-menu-item-indicator"],
    "context-menu-item-indicator-icon": dropdownMenuSpec.slots["dropdown-menu-item-indicator-icon"],
    "context-menu-separator": dropdownMenuSpec.slots["dropdown-menu-separator"],
    "context-menu-reactions": "flex flex-row box-border items-center justify-between gap-0.5 p-1",
    "context-menu-reaction": `${reaction} data-[state=checked]:bg-primary-soft data-[state=checked]:border-primary`,
    "context-menu-reaction-more": reaction,
    "context-menu-reaction-more-icon": "block shrink-0 size-icon-default text-muted-foreground",
    "context-menu-reaction-emoji":"block box-border m-0 leading-none text-size-lead mobile:text-lead mobile:font-normal mobile:text-foreground-strong",
  },
  variants: {
    variant: {
      default: {},
      destructive: {
        "context-menu-item": "text-destructive-text hover:bg-destructive-soft data-highlighted:bg-destructive-soft",
      },
    },
    inset: {
      true: { "context-menu-item": "ps-8", "context-menu-checkbox-item": "ps-8", "context-menu-radio-item": "ps-8", "context-menu-sub-trigger": "ps-8", "context-menu-label": "ps-8" },
      false: {},
    },
  },
  defaultVariants: { variant: "default", inset: false },
} as const satisfies VariantSpec;

/**
 * The phone's menu is a bottom sheet in the host's layer (1.2's message-actions sheet): a scrim, the sheet's card with its grabber, an optional
 * title with a close button, then the rows pulled out to the sheet's edges.
 *
 * - `root`: the ContextMenu's view (its trigger, and in place the sheet); `backdrop`: the scrim a press closes; `sheet`: the card; `handle`: the grabber;
 *   `header`, `title`: the title row; `rows`: the rows' column, out to the sheet's edges; `home`: the home inset; `subContent`: a sub-menu's card; `reactionOn`: a reaction that is the person's own; `indicatorOn`: the check while on.
 */
export const contextMenuSheet = {
  root: "mobile:flex-col self-stretch",
  backdrop: "flex-1 justify-end bg-scrim",
  sheet: "bg-card px-gutter-pane pt-3 gap-1 rounded-t-sheet",
  handle: "self-center w-9 h-1.25 mb-2 rounded-pill bg-border-muted",
  header: "flex-row items-center justify-between gap-2",
  title: "shrink font-sans text-lead leading-6 font-semibold text-foreground-strong",
  rows: "-mx-gutter-pane",
  home: "h-home-indicator",
  subContent: "w-64 max-w-full p-1.5 bg-card border border-border rounded-rail",
  reactionOn: "bg-primary-soft border-primary",
  indicatorOn: "bg-primary border-primary",
} as const;
