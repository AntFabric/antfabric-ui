import type { VariantSpec } from "../../variants";

/**
 * TitleBar (2.0, a pattern; desktop only, the web has the WebTopBar): the window's own bar, the app's history and search drawn over what the OS draws.
 * Its buttons are 2.0 Buttons (`size="icon-sm"`, ghost) and Badges; what is its own is the strip, its three columns, the search launcher and the OS's
 * window controls. The launcher is WebTopBar's, class for class (a button that looks like a field, 28 tall, which a SearchField's 36 and its input
 * could not be), so it keeps its own box as WebTopBar's does.
 *
 * - `title-bar`: the banner, `h-top-bar` over the chrome fill with its rule below, in three columns (`grid-cols-title-bar`: the sides equal and never narrower than
 *   their controls, the search field between them). 16 in from the start and 8 from the end; Windows and Linux start at 6 (the caption buttons carry
 *   their own edge), Windows ends at 0 and Linux at 8. Every empty pixel of it drags the window (`data-tauri-drag-region`), so does each side and the search slot.
 * - `-start` and `-end`: the sides, never narrower than their controls; `-end` packs to the end. `-sidebar` holds the sidebar button, `-history` the Back,
 *   Forward and Recent group, 2 apart. `-search-slot`: the field centred in its column, never narrower than `min-w-search-min`. `-trailing`: transient status.
 * - macOS: `-lights` is the traffic lights' picture (80 wide, hidden from assistive tech), `-light-close`, `-light-min`, `-light-max` the three 12 discs with a
 *   half-pixel edge, in the OS's own colours (`--af-os-mac-*`); they grey while the window is not `focused`.
 * - Windows and Linux: `-captions` holds the window controls (dimmed while the window is not `focused`); `-caption` is Windows 11's 46 wide button the full height of
 *   the bar, or GNOME's 24 round one on a grey disc; `-caption-close` goes red on hover on Windows (`--af-os-win-close`). `-caption-icon` is the glyph.
 * - `-search`, `-search-icon`, `-search-text`: the launcher and what it holds.
 *
 * macOS 26's Liquid Glass draws the bar transparent, and the search launcher and the two button groups as glass capsules: `titleBarGlass`, which the kit
 * adds while the platform has glass (a state of the platform, not a prop).
 */
const reset = "appearance-none border-0 border-solid border-transparent m-0 p-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline";
const pressable = `${reset} flex flex-col box-border min-w-0 relative bg-transparent text-size-inherit text-inherit cursor-pointer`;
const group = "flex flex-row items-center box-border min-w-0 relative gap-0.5";
const light = "shrink-0 box-border size-3 rounded-circle border-fine border-solid border-(--af-os-mac-light-edge)";
const captionBase =
  `${pressable} items-center justify-center shrink-0 windows:self-stretch windows:w-11.5 windows:text-foreground windows:transition-wash-ink windows:focus-visible:shadow-focus ` +
  "linux:size-6 linux:rounded-circle linux:bg-muted linux:text-foreground-strong linux:transition-wash linux:hover:bg-border-muted linux:active:bg-border linux:focus-visible:shadow-focus";

export const titleBarSpec = {
  slots: {
    "title-bar":
      "grid grid-cols-title-bar flex-row items-center box-border min-w-0 relative w-full shrink-0 ps-4 pe-2 gap-3 [user-select:none] h-top-bar bg-chrome border-b border-b-border font-sans text-foreground " +
      "windows:ps-1.5 windows:pe-0 linux:ps-1.5 linux:pe-2",
    "title-bar-start": "flex flex-row items-center box-border relative gap-1 self-stretch min-w-max",
    "title-bar-end": "flex flex-row items-center box-border relative gap-1 self-stretch min-w-max justify-end",
    "title-bar-sidebar": group,
    "title-bar-history": group,
    "title-bar-lights": "flex flex-row items-center box-border min-w-0 relative gap-2 shrink-0 w-20",
    "title-bar-light-close": `${light} bg-(--af-os-mac-close)`,
    "title-bar-light-min": `${light} bg-(--af-os-mac-min)`,
    "title-bar-light-max": `${light} bg-(--af-os-mac-max)`,
    "title-bar-search-slot": "flex flex-row items-center box-border min-w-0 relative justify-center self-stretch desktop:min-w-search-min",
    "title-bar-search":
      `${reset} bg-card flex flex-row items-center box-border min-w-0 relative w-full gap-2 ps-3 pe-1 h-control-xs max-w-search-max rounded-control border border-border shadow-hairline text-foreground-faint text-size-body-sm cursor-pointer transition-edge-hover ` +
      "hover:border-border-muted hover:bg-recessed focus-visible:shadow-focus",
    "title-bar-search-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "title-bar-search-text": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 text-left",
    "title-bar-trailing": "flex flex-row items-center box-border min-w-0 relative me-1 whitespace-nowrap text-size-caption",
    "title-bar-captions":
      "flex flex-row box-border min-w-0 relative windows:self-stretch windows:ms-2 linux:items-center linux:gap-3 linux:ms-3",
    "title-bar-caption": `${captionBase} windows:hover:bg-accent windows:active:bg-accent-active`,
    "title-bar-caption-close":
      `${captionBase} windows:hover:bg-(--af-os-win-close) windows:hover:text-(--af-os-on-fill) windows:active:bg-(--af-os-win-close-pressed) windows:active:text-(--af-os-on-fill)`,
    "title-bar-caption-icon": "block shrink-0 windows:size-icon-md linux:size-icon-sm",
  },
  variants: {
    focused: {
      true: {},
      false: {
        "title-bar-light-close": "bg-border-muted",
        "title-bar-light-min": "bg-border-muted",
        "title-bar-light-max": "bg-border-muted",
        "title-bar-captions": "opacity-disabled",
      },
    },
  },
  defaultVariants: { focused: true },
} as const satisfies VariantSpec;

/** The classes macOS 26's Liquid Glass adds: the bar goes transparent and the search launcher and the two button groups become glass capsules (what 1.2's `glass()` wrote inline). */
export const titleBarGlass = {
  "title-bar": "bg-transparent border-b-0",
  "title-bar-search": "bg-glass backdrop-glass shadow-glass border-0 border-transparent rounded-pill hover:bg-glass hover:border-transparent",
  group: "bg-glass backdrop-glass shadow-glass border-transparent rounded-pill px-0.5",
} as const;
