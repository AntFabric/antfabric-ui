import type { VariantSpec } from "../../variants";
import { dropdownMenuSpec, menuPanel, menuRow } from "./dropdown-menu";

/**
 * Menubar: a row of menus (File, Edit, View) whose triggers share one set of keys (Radix Menubar; web and desktop: a phone has no menu bar). New in 2.0,
 * so it has no 1.2 look: it reads existing tokens only. Its rows are DropdownMenu's, slot for slot, so the same row reads the same in every menu.
 *
 * - `menubar`: the bar: a row of triggers on the card's fill and edge, at the control radius (`rounded-control`), 4px of padding and 2px between triggers.
 * - `menubar-trigger`: a menu's name in the bar: the row's type (12px, semibold) over the row's wash: under the pointer, the keyboard (`data-highlighted`)
 *   and while its menu is open (`data-[state=open]`); a deeper wash while pressed; a disabled trigger fades.
 * - `menubar-content`, `menubar-sub-content`: the panels (the DropdownMenu card, 240 wide at least; a sub-menu's is as wide as its rows).
 * - the rest (`-group`, `-label`, `-item`, `-checkbox-item`, `-radio-item`, `-sub-trigger`, `-item-label`, `-item-text`, `-item-description`,
 *   `-item-icon`, `-sub-icon`, `-shortcut`, `-item-indicator`, `-item-indicator-icon`, `-separator`) are DropdownMenu's by another name.
 */
export const menubarSpec = {
  slots: {
    menubar: "flex flex-row items-center box-border min-w-0 relative self-start gap-0.5 p-1 bg-card border border-border rounded-control font-sans",
    "menubar-trigger":
      "flex flex-row items-center box-border min-w-0 relative appearance-none border-0 border-solid border-transparent m-0 px-2.5 py-1.5 rounded-row bg-transparent " +
      "font-sans text-size-caption font-semibold text-foreground cursor-pointer [font-style:inherit] transition-wash " +
      "hover:bg-accent focus-visible:bg-accent data-highlighted:bg-accent data-[state=open]:bg-accent active:bg-accent-active disabled:opacity-disabled data-disabled:opacity-disabled",
    "menubar-content": `${menuPanel} w-60`,
    "menubar-sub-content": `${menuPanel} w-max min-w-40`,
    "menubar-group": dropdownMenuSpec.slots["dropdown-menu-group"],
    "menubar-label": dropdownMenuSpec.slots["dropdown-menu-label"],
    "menubar-item": menuRow,
    "menubar-checkbox-item": menuRow,
    "menubar-radio-item": menuRow,
    "menubar-sub-trigger": menuRow + " data-[state=open]:bg-accent",
    "menubar-item-label": dropdownMenuSpec.slots["dropdown-menu-item-label"],
    "menubar-item-text": dropdownMenuSpec.slots["dropdown-menu-item-text"],
    "menubar-item-description": dropdownMenuSpec.slots["dropdown-menu-item-description"],
    "menubar-item-icon": dropdownMenuSpec.slots["dropdown-menu-item-icon"],
    "menubar-sub-icon": dropdownMenuSpec.slots["dropdown-menu-sub-icon"],
    "menubar-shortcut": dropdownMenuSpec.slots["dropdown-menu-shortcut"],
    "menubar-item-indicator": dropdownMenuSpec.slots["dropdown-menu-item-indicator"],
    "menubar-item-indicator-icon": dropdownMenuSpec.slots["dropdown-menu-item-indicator-icon"],
    "menubar-separator": dropdownMenuSpec.slots["dropdown-menu-separator"],
  },
  variants: {
    variant: {
      default: {},
      destructive: {
        "menubar-item": "text-destructive-text hover:bg-destructive-soft data-highlighted:bg-destructive-soft",
      },
    },
    inset: {
      true: { "menubar-item": "ps-8", "menubar-checkbox-item": "ps-8", "menubar-radio-item": "ps-8", "menubar-sub-trigger": "ps-8", "menubar-label": "ps-8" },
      false: {},
    },
  },
  defaultVariants: { variant: "default", inset: false },
} as const satisfies VariantSpec;
