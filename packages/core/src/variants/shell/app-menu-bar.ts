import type { VariantSpec } from "../../variants";

/**
 * AppMenuBar (2.0, a pattern; web and desktop, a phone has no app menu): where the app's own commands live, drawn as the OS draws them. The macOS bar
 * is a real Menubar (Radix Menubar through the kit's `primitives/menubar`): its triggers, panel, rows, keys and focus are Radix's, and its look is what
 * is below. The Windows ☰ panel with its cascading flyout, GNOME's popover with its sliding submenu and the browser's ⋯ menu are always-open lists,
 * which Radix has no part for, so they are drawn here with the same rows. Everything is `data-slot` on the elements, classes on the 4px scale and the
 * shell's `--af-os-*` pictures (the OS chrome's colours, which no theme restyles).
 *
 * - `app-menu-bar`: the root: a column the width of its stage, tall enough for the open menu (300 on macOS, 330 on Windows and Linux, 470 in a tab).
 * - macOS: `-screen` is the wallpaper (`--af-os-wallpaper`) the bar and its menu sit over; `-bar` the system menu bar (24 tall, translucent: a 30px blur
 *   under it, none on macOS 26, where it is transparent: `appMenuBarGlass`); `-sys-icon` the Apple mark and the status glyphs; `-menu` holds a title and
 *   its panel (the panel hangs from it); `-title` and `-app-title` (bold, the first menu) are the triggers, lit while their menu is open;
 *   `-dropdown` is the panel (260 wide, a 40px blur, Liquid Glass on macOS 26); `-status` the glyphs and clock at the right (`-spacer` pushes them over).
 * - Windows and Linux: `-desk` holds the title bar strip and the menu under it; `-strip` is the bar the ☰ hangs from; `-panel` the menu (220 wide with
 *   8px corners on Windows, GNOME's popover 270 wide with 12px corners and 6px of padding on Linux); `-cascade` is Windows' flyout beside an entry;
 *   `-slide` is GNOME's submenu sliding over the list, `-back-icon` and `-back-label` its ‹ row.
 * - `-row`: an entry of any of the above: 22 tall on macOS (lit with the system blue and white type), 32 on Windows and 34 on Linux (a wash, a deeper
 *   one while pressed); `-row-label` its words, `-entry-icon` the tick, chevron and what trails; `-separator` the hairline.
 * - Web: `-web` holds the ⋯ button and its menu; `-web-menu` is the menu (300 wide); `-header`, `-header-text`, `-workspace-name` and `-host` the
 *   workspace row; `-web-item` an entry with `-web-icon` and `-web-trailing`; `-theme-row` the Light / Dark / System row, `-theme-track` the track
 *   and `-segment` and `-segment-icon` each choice.
 *
 * Chosen from existing tokens: `rounded-action` is the pill in AntFabric's look and `rounded-control` in neutral, which is what 1.2's neutral recipe
 * override set on the track and its segments. Fixed geometry (the stage heights, the panel widths, the flyout's offset) is a scale class.
 */
const reset =
  "appearance-none border-0 border-solid border-transparent m-0 p-0 [font-family:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline";
const pressable = `${reset} flex flex-col box-border min-w-0 relative bg-transparent text-size-inherit text-inherit cursor-pointer`;
const flow = "flex flex-col box-border min-w-0";
const box = `${flow} relative`;
const line = "flex flex-row items-center box-border min-w-0 relative";
const text = "block box-border m-0 min-w-0 wrap-anywhere";
/** A menu entry, whatever the OS: its size, corners and washes are the OS's (`appMenuBarOs`). */
const entry =
  `${reset} [font-weight:inherit] flex flex-row box-border min-w-0 relative items-center shrink-0 gap-1.5 w-full whitespace-nowrap bg-transparent text-size-body-sm text-inherit cursor-pointer ` +
  "focus-visible:shadow-focus data-disabled:opacity-disabled data-disabled:cursor-default";
const trigger =
  `${pressable} font-normal justify-center whitespace-nowrap h-5.5 px-2.25 rounded-tag focus-visible:shadow-focus data-[state=open]:bg-scrim-soft`;
/** A menu longer than the window scrolls inside it (its `max-height` is the kit's: 80vh, or the room Radix measured). */
const overlay = "overflow-y-auto";

export const appMenuBarSpec = {
  slots: {
    "app-menu-bar":
      `${box} w-full font-sans text-foreground`,
    "app-menu-bar-screen": `${box} w-full overflow-visible pb-3 min-h-59 rounded-control bg-os-wallpaper`,
    "app-menu-bar-bar":
      `${line} px-3 gap-0.5 h-6 rounded-control bg-(--af-os-notification-bg) text-(color:--af-os-notification-fg) text-size-body-sm border-b-fine border-b-border`,
    "app-menu-bar-sys-icon": "block shrink-0 size-icon-md",
    "app-menu-bar-menu": box,
    "app-menu-bar-title": trigger,
    "app-menu-bar-app-title": `${trigger} font-bold`,
    "app-menu-bar-dropdown":
      `${flow} p-1.25 w-(--af-os-menu-mac-drop-w) z-menu rounded-step-2.5 bg-overlay shadow-menu text-(color:--af-os-notification-fg) border-fine border-solid border-border-emphasis enter-fade ${overlay} in-data-[af-portal=inline]:absolute in-data-[af-portal=inline]:start-0 in-data-[af-portal=inline]:top-6.25`,
    "app-menu-bar-spacer": "flex-1",
    "app-menu-bar-status": `${line} gap-3 whitespace-nowrap`,
    "app-menu-bar-clock": "block box-border m-0 min-w-0",
    "app-menu-bar-desk": `${box} items-start w-full`,
    "app-menu-bar-strip": `${line} w-full px-1.5 h-top-bar bg-chrome border-b border-b-border`,
    "app-menu-bar-panel":
      `${box} mt-1 ms-1.5 p-1 z-menu bg-raised border border-border shadow-menu animate-pop ${overlay}`,
    "app-menu-bar-cascade":
      `${flow} absolute -top-1.25 start-53.5 w-(--af-os-menu-win-flyout-w) p-1 z-popover rounded-step-2 bg-raised border border-border shadow-menu enter-fade ${overlay}`,
    "app-menu-bar-slide": `${box} animate-af-slide-left`,
    "app-menu-bar-row": entry,
    "app-menu-bar-row-label": `${text} truncate flex-1 text-left`,
    "app-menu-bar-row-shortcut": "flex flex-row items-center self-center shrink-0 box-border m-0 h-5 font-sans font-semibold text-size-micro text-foreground-faint",
    "app-menu-bar-entry-icon": "block shrink-0 size-icon-sm",
    "app-menu-bar-back-icon": "block shrink-0 size-icon-md",
    "app-menu-bar-back-label": `${text} flex-1 text-center font-bold pr-5`,
    "app-menu-bar-separator": "shrink-0 my-1 mx-1.5 h-px bg-border",
    "app-menu-bar-web": `${box} items-end gap-1.5`,
    "app-menu-bar-web-menu": `${box} w-(--af-os-menu-browser-menu-w) z-menu p-1.5 rounded-card bg-raised border border-border shadow-menu animate-pop ${overlay}`,
    "app-menu-bar-header": `${line} gap-2 p-1.5`,
    "app-menu-bar-header-text": `${box} flex-1`,
    "app-menu-bar-workspace-name": `${text} truncate font-semibold text-foreground-strong`,
    "app-menu-bar-host": `${text} truncate text-size-caption text-foreground-faint`,
    "app-menu-bar-web-item":
      `${reset} [font-weight:inherit] flex flex-row box-border min-w-0 relative items-center shrink-0 gap-2 px-2 w-full whitespace-nowrap min-h-control-xs rounded-row bg-transparent text-size-body-sm text-foreground cursor-pointer ` +
      "hover:bg-accent data-highlighted:bg-accent data-lit:bg-accent focus-visible:bg-accent active:bg-accent-active focus-visible:shadow-focus data-disabled:opacity-disabled data-disabled:cursor-default",
    "app-menu-bar-web-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "app-menu-bar-web-trailing": "block shrink-0 size-icon-sm text-foreground-faint",
    "app-menu-bar-theme-row": `${line} gap-2 px-2 min-h-control-xs text-size-body-sm`,
    "app-menu-bar-theme-track": `${line} gap-0.5 p-0.5 rounded-action bg-track`,
    "app-menu-bar-segment":
      `${pressable} [font-weight:inherit] items-center justify-center shrink-0 size-control-icon-sm rounded-action text-foreground-faint transition-wash-ink-ring ` +
      "hover:text-foreground-strong aria-checked:bg-card aria-checked:shadow-hairline aria-checked:text-foreground-strong focus-visible:shadow-focus",
    "app-menu-bar-segment-icon": "block shrink-0 size-icon-sm",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;

/** What the translucent macOS bar and menu (macOS 15 and earlier) add: a backdrop blur under the bar (30px) and the menu (40px). macOS 26 draws `appMenuBarGlass` instead. */
export const appMenuBarVibrancy = {
  "app-menu-bar-bar": "backdrop-blur-step-7.5",
  "app-menu-bar-dropdown": "backdrop-blur-step-10",
} as const;

/** The classes macOS 26's Liquid Glass adds: the bar goes transparent and the menu becomes a glass sheet (what 1.2's `glass()` wrote inline). */
export const appMenuBarGlass = {
  "app-menu-bar-bar": "bg-transparent backdrop-filter-none [box-shadow:none]",
  "app-menu-bar-dropdown": "bg-glass backdrop-glass shadow-glass border-transparent rounded-step-3.5",
} as const;

/**
 * What each desk adds to its parts: the stage height, a row's size, corners and washes, the Windows and GNOME panels' width and corners. They are classes
 * the kit merges under the product's (a `classNames` entry wins), not variants: the desk is the platform's, not a prop. `mac` is the macOS bar and its
 * dropdown, `web` the browser's ⋯ menu.
 */
const lit = (on: string) => `hover:${on} data-highlighted:${on} data-lit:${on} focus-visible:${on}`;
const wash = `${lit("bg-accent")} active:bg-accent-active`;
export const appMenuBarOs = {
  mac: {
    "app-menu-bar": "min-h-75",
    "app-menu-bar-row": `h-5.5 px-1.5 rounded-tag ${lit("bg-(--af-os-mac-accent)")} ${lit("text-(--af-os-on-fill)")}`,
    "app-menu-bar-row-shortcut": "tracking-caps in-data-highlighted:text-(--af-os-on-fill) in-data-lit:text-(--af-os-on-fill) in-data-[af-force~=hover]:text-(--af-os-on-fill) in-data-[af-force~=focus-visible]:text-(--af-os-on-fill)",
  },
  windows: {
    "app-menu-bar": "min-h-82.5",
    "app-menu-bar-row": `h-control-sm px-2 rounded-tag ${wash}`,
    "app-menu-bar-panel": "w-(--af-os-menu-win-drop-w) rounded-step-2",
  },
  linux: {
    "app-menu-bar": "min-h-82.5",
    "app-menu-bar-row": `h-8.5 px-2 rounded-control ${wash}`,
    "app-menu-bar-panel": "w-(--af-os-menu-linux-drop-w) rounded-card p-1.5",
  },
  web: {
    "app-menu-bar": "items-end min-h-117.5",
  },
} as const satisfies Record<string, Partial<Record<keyof typeof appMenuBarSpec.slots, string>>>;
