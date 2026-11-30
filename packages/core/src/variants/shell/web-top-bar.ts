import type { VariantSpec } from "../../variants";

/**
 * WebTopBar (2.0, a pattern): the strip across the top of the app in a browser tab. History on the start side, a search launcher in the
 * middle, the actions and the ⋯ menu on the end side. Its buttons are 2.0 Buttons (`size="icon-sm"`, ghost) and Badges; what is its own is the strip, its
 * two sides, the middle slot and the launcher: a button that looks like a field and holds a magnifier, the placeholder and a `Kbd`.
 *
 * The launcher keeps its own box (28 tall, the hairline card that washes on hover) as SearchField keeps its own: a SearchField is 36, takes the
 * `accent` and focus-within edges and holds an input, so every class of it would be overridden here. Its `-search-icon` and `-search-text` are what it holds.
 *
 * - `compact` tightens the strip's gap to 4 (below 768px, or when forced): the search slot leaves and the sides keep their buttons.
 * - `web-top-bar`: the banner, `h-top-bar` over the chrome fill with its rule below. `-start` and `-end` share the free width evenly (`flex-1`);
 *   `-end` packs to the end. `-history`: the Back, Forward and Recent group, 2 apart. `-search-slot`: twice a side, the launcher centred in it, never
 *   narrower than `min-w-search-min`. `-search`: the launcher, as wide as its slot up to `max-w-search-max`. The ⋯ trigger's positioning box and the panel it opens under it (a menu the product passes) are not parts: they are drawn only while a `menu`
 * is given, as 1.2 drew them.
 */
const reset = "appearance-none border-0 border-solid border-transparent m-0 p-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline";

export const webTopBarSpec = {
  slots: {
    "web-top-bar": "flex flex-row items-center box-border min-w-0 relative w-full shrink-0 px-2 gap-3 h-top-bar bg-chrome border-b border-b-border font-sans text-foreground",
    "web-top-bar-start": "flex flex-row items-center box-border min-w-0 relative gap-1 flex-1",
    "web-top-bar-end": "flex flex-row items-center box-border min-w-0 relative gap-1 flex-1 justify-end",
    "web-top-bar-history": "flex flex-row items-center box-border min-w-0 relative gap-0.5",
    "web-top-bar-search-slot": "flex flex-row items-center box-border min-w-0 relative justify-center flex-2 min-w-search-min",
    "web-top-bar-search":
      `${reset} bg-card flex flex-row items-center box-border min-w-0 relative w-full gap-2 pl-3 pr-1 h-control-xs max-w-search-max rounded-control border border-border shadow-hairline text-foreground-faint text-size-body-sm cursor-pointer transition-edge-hover ` +
      "hover:border-border-muted hover:bg-recessed focus-visible:shadow-focus",
    "web-top-bar-search-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "web-top-bar-search-text": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 text-left",
  },
  variants: {
    compact: {
      true: { "web-top-bar": "gap-1" },
      false: {},
    },
  },
  defaultVariants: { compact: false },
} as const satisfies VariantSpec;
