import type { VariantSpec } from "../../variants";

/**
 * ToggleGroup: a pill track of segments, one or several chosen (Radix ToggleGroup on the web, the vendored rn-primitives ToggleGroup on the phone).
 * It replaces 1.2's SegmentedControl (`items` are `ToggleGroupItem`s now; a count is a `ToggleGroupCount`; an icon is an `<Icon>` child).
 *
 * - `toggle-group`: 1.2's `track`: a hairline pill on the track fill, 4px of padding, the segments 6px apart. Its corner is the action's
 *   (`rounded-action`: a pill in AntFabric's look, 6px in neutral). `full` stretches it to its column and `scrollable` scrolls it sideways.
 * - `toggle-group-item`: 1.2's `tab`: a segment, `h-segment` tall (32 on the web and desktop, 36pt on the phone) with a transparent 1px edge so nothing
 *   moves when it is chosen, a semibold caption on faint ink (body-small on the phone), muted under the pointer, strong ink when chosen. One chosen: a `toggle-group-card`
 *   slides under it on the web and desktop (1.2's card: `transition-slide` and its place are the kit's; the phone fills the segment itself); several chosen: each is the card itself (the card fill, the
 *   hairline edge and shadow). Focus draws the ring. `sm` is the 28px dense segment.
 * - `toggle-group-card`: 1.2's `card`: the raised card (card fill, hairline edge and shadow) that travels under the chosen segment by transform. Before the strip is
 *   measured (the server, the first paint) the chosen segment draws its own, inset over its transparent edge. Web and desktop only.
 * - `toggle-group-count`: 1.2's `count`: the quiet bordered chip of how many are in there.
 * - `toggle-group-icon`: an `<Icon>` child, before the words.
 *
 * The phone has no `data-state`: its chosen look is `toggleGroupPhone`.
 */
export const toggleGroupSpec = {
  slots: {
    "toggle-group": "flex flex-row box-border min-w-0 relative items-center shrink-0 self-start max-w-full p-1 gap-1.5 rounded-action border border-solid border-border bg-track",
    "toggle-group-item":
      "flex flex-row box-border min-w-0 relative appearance-none m-0 p-0 [font-family:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
      "items-center justify-center shrink-0 whitespace-nowrap gap-1.5 h-segment mobile:min-h-segment px-3.25 mobile:px-4 rounded-segment border border-solid border-transparent bg-transparent " +
      "font-sans text-size-caption mobile:text-size-body-sm font-semibold text-foreground-faint transition-segment " +
      "data-[state=off]:hover:text-muted-foreground data-[state=on]:text-foreground-strong " +
      "focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed",
    "toggle-group-card": "absolute box-border pointer-events-none rounded-segment border border-solid border-border bg-card shadow-hairline",
    "toggle-group-count":
      "flex flex-col box-border relative items-center justify-center min-w-4.5 h-4.5 px-1 rounded-control border border-solid border-border bg-card text-size-caption font-semibold text-foreground-subtle data-[state=on]:text-foreground",
    "toggle-group-icon": "block relative shrink-0 size-icon-sm",
  },
  variants: {
    // One chosen: the card slides under it. Several: each chosen segment is the card itself (nothing to slide between).
    type: {
      single: {},
      multiple: { "toggle-group-item": "data-[state=on]:bg-card data-[state=on]:border-border data-[state=on]:shadow-hairline" },
    },
    size: {
      md: {},
      sm: { "toggle-group-item": "h-control-xs px-2.5 mobile:px-2.5" },
    },
    full: {
      true: { "toggle-group": "self-stretch grow", "toggle-group-item": "grow shrink basis-auto min-w-fit px-2 mobile:px-2" },
      false: {},
    },
    scrollable: {
      true: { "toggle-group": "self-stretch overflow-x-auto overflow-y-hidden scrollbar-none" },
      false: {},
    },
  },
  defaultVariants: { type: "single", size: "md", full: false, scrollable: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: the chosen segment's fill and edge and its count's ink (the phone has no `data-state`), and the pressed wash of one that is not chosen.
 * The segment's hairline shadow is a style (`shadowStyle`), not a class.
 */
export const toggleGroupPhone = {
  slots: { "toggle-group-item": "", "toggle-group-count": "" },
  variants: {
    on: {
      true: { "toggle-group-item": "text-foreground-strong bg-card border-border", "toggle-group-count": "text-foreground" },
      false: { "toggle-group-item": "mobile:active:bg-accent" },
    },
  },
  defaultVariants: { on: false },
} as const satisfies VariantSpec;
