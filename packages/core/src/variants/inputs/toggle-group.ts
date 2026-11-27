import type { VariantSpec } from "../../variants";

/**
 * ToggleGroup: a pill track of segments, one or several chosen (Radix ToggleGroup on the web, the vendored rn-primitives ToggleGroup on the phone).
 * It replaces 1.2's SegmentedControl (`items` are `ToggleGroupItem`s now; a count is a `ToggleGroupCount`; an icon is an `<Icon>` child).
 *
 * - `toggle-group`: 1.2's `track`: a hairline pill on the track fill, 4px of padding, the segments 6px apart. Its corner is the action's
 *   (`rounded-action`: a pill in AntFabric's look, 6px in neutral). `full` stretches it to its column and `scrollable` scrolls it sideways.
 * - `toggle-group-item`: 1.2's `tab`: a segment, `h-segment` tall (32 on the web and desktop, 36pt on the phone) with a transparent 1px edge so nothing
 *   moves when it is chosen, a semibold caption on faint ink (body-small on the phone), muted under the pointer, strong ink when chosen. The chosen segment
 *   is the raised card itself (1.2 slid one card under it on the web; the phone always filled the segment): the card fill, the hairline edge and the
 *   hairline shadow. Focus draws the ring. `sm` is the 28px dense segment.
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
      "font-sans text-size-caption mobile:text-size-body-sm font-semibold text-foreground-faint transition-field " +
      "data-[state=off]:hover:text-muted-foreground data-[state=on]:text-foreground-strong data-[state=on]:bg-card data-[state=on]:border-border data-[state=on]:shadow-hairline " +
      "focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed",
    "toggle-group-count":
      "flex flex-col box-border relative items-center justify-center min-w-4.5 h-4.5 px-1 rounded-control border border-solid border-border bg-card text-size-caption font-semibold text-foreground-subtle data-[state=on]:text-foreground",
    "toggle-group-icon": "block shrink-0 size-icon-sm",
  },
  variants: {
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
  defaultVariants: { size: "md", full: false, scrollable: false },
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
