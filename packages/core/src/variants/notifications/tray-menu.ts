import type { VariantSpec } from "../../variants";

/**
 * TrayMenu (2.0, a pattern, shipped from the `./shell` entry; desktop only): the app's menu-bar and tray menu, drawn the way each desktop OS draws
 * its own. The OS decides the look, so each OS's values sit under its own variant (`mac:`, `windows:`, `linux:`: the base is Windows' and the
 * Linux panel's where they agree). The picture is the kit's drawing, not an OS surface: its parts are its own `data-slot`s, and a value only a
 * picture has (a row's radius, the status bar's) is the shell's private `--af-os-*` variable, which the variants check lets a shell picture read.
 *
 * - `tray-menu`: the stage (the Mac's is rounded, over the wallpaper the kit draws). `tray-menu-status-bar` (Mac only), with the `-status-item` holding the tray icon
 *   (`-tray-icon`, coloured by `tone`) and `-status-text`, the `-status-glyph`s and the `-status-clock`.
 * - `tray-menu-menu`: the sheet (a raised card with a hairline edge; the Mac's is its translucent material with a 0.5px edge the kit draws);
 *   `-separator`, `-readout` (a dimmed row that only says something) and `-item` (a row: `data-af-force="hover"` when hovered, focused or its submenu is open (the kit writes it: the hover wash),
 *   which the Mac draws in the accent with white text) with its `-glyph`, `-item-detail` and `-item-chevron`.
 * - Windows and Linux: `tray-menu-taskbar` with its `-tray-chip` and `-taskbar-clock`.
 *
 * `trayMenuGlyphFilled` and `trayMenuGlyphRecord` are what a solid glyph adds to `-glyph` (12 and solid; the record dot in the Mac's red).
 * Chosen from existing tokens, nothing new.
 */
export const trayMenuSpec = {
  slots: {
    "tray-menu": "flex flex-col box-border min-w-0 relative self-start items-end gap-1.5",
    "tray-menu-status-bar":
      "flex flex-row items-center box-border min-w-0 relative self-stretch justify-end gap-3.5 h-6.5 px-2.5 rounded-(--af-os-tray-status-bar-radius) text-(color:--af-os-notification-fg) bg-(--af-os-notification-bg)",
    "tray-menu-status-item": "flex flex-row items-center box-border min-w-0 relative gap-1.25 h-5.5 px-2 rounded-(--af-os-tray-status-item-radius) bg-overlay",
    "tray-menu-status-text": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums whitespace-nowrap text-size-body-sm font-medium",
    "tray-menu-status-glyph": "block shrink-0 size-3.75 text-foreground-strong",
    "tray-menu-status-clock": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap text-size-body-sm text-foreground-strong",
    "tray-menu-taskbar-clock": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap text-size-caption text-foreground-strong",
    "tray-menu-tray-icon": "block shrink-0 size-3.5",
    "tray-menu-menu":
      "flex flex-col box-border min-w-0 relative w-65 p-1 rounded-(--af-os-tray-win-radius) bg-raised text-foreground-strong border border-solid border-border shadow-menu animate-af-fade",
    "tray-menu-separator": "shrink-0 my-1 mx-2 h-px bg-border",
    "tray-menu-readout": "flex flex-row items-center box-border min-w-0 relative shrink-0 h-7.5 px-3 text-size-body-sm text-foreground-faint",
    "tray-menu-item":
      "flex flex-row items-center box-border min-w-0 relative shrink-0 appearance-none border-0 border-solid border-transparent not-data-[af-force~=hover]:[background:none] m-0 p-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left rtl:text-right no-underline cursor-pointer disabled:cursor-default " +
      "gap-2.5 h-8 px-3 rounded-(--af-os-tray-win-row-radius) text-size-body hover:bg-accent",
    "tray-menu-glyph": "block shrink-0 size-3.5 text-muted-foreground",
    "tray-menu-item-detail": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums text-size-caption text-foreground-faint",
    "tray-menu-item-chevron": "block shrink-0 size-3.5 text-muted-foreground",
    "tray-menu-taskbar": "flex flex-row items-center box-border min-w-0 relative gap-3 h-10 px-3 rounded-(--af-os-tray-win-taskbar-radius) bg-recessed border border-solid border-border",
    "tray-menu-tray-chip": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-7 rounded-(--af-os-tray-glyph-radius) bg-accent",
  },
  variants: {
    os: {
      mac: {
        "tray-menu": "p-2 rounded-card",
        "tray-menu-menu": "w-62.5 p-1.25 rounded-(--af-os-tray-mac-radius) bg-(--af-os-notification-bg) text-(color:--af-os-notification-fg) border-border-muted",
        "tray-menu-separator": "my-1.25 mx-2.5",
        "tray-menu-readout": "h-5.5 px-2.5",
        "tray-menu-item": "gap-1.5 h-5.5 px-2.5 rounded-(--af-os-tray-mac-row-radius) text-size-body-sm hover:bg-info hover:text-(color:--af-os-on-fill)",
      },
      windows: {},
      linux: {
        "tray-menu-menu": "rounded-(--af-os-tray-linux-radius)",
        "tray-menu-item": "h-7.5 rounded-(--af-os-tray-linux-row-radius)",
        "tray-menu-taskbar": "h-8 rounded-none",
      },
    },
    tone: {
      idle: { "tray-menu-tray-icon": "text-foreground-strong" },
      live: { "tray-menu-tray-icon": "[fill:currentColor] text-(color:--af-os-mac-close)" },
      paused: { "tray-menu-tray-icon": "[fill:currentColor] text-presence-away" },
      busy: { "tray-menu-tray-icon": "[fill:currentColor] text-info" },
    },
  },
  defaultVariants: { os: "windows", tone: "idle" },
} as const satisfies VariantSpec;

/** What a solid glyph (`filled`) adds to `tray-menu-glyph`: smaller, filled with its ink. */
export const trayMenuGlyphFilled = "size-3 [fill:currentColor]";
/** The record dot: solid, in the Mac's close red. */
export const trayMenuGlyphRecord = "size-3 [fill:currentColor] text-(color:--af-os-mac-close)";
