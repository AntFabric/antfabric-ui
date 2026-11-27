import type { VariantSpec } from "../../variants";

/**
 * Toggle: a button that is on or off (Radix Toggle on the web, the vendored rn-primitives Toggle on the phone): bold in an editor, mute on a call,
 * a filter. New in 2.0 (MISSING_COMPONENTS); it reads only roles that exist.
 *
 * - `toggle`: the button. Off it is faint ink on nothing, under the pointer the hover wash and the muted ink; on it is the selected wash (`data-state`)
 *   under strong ink. Focus draws the ring. A segment of a ToggleGroup is the same control, so `md` is the segment's height and corner.
 * - `outline` draws the edge at rest, for a toggle that sits among bordered controls.
 * - `toggle-icon`: an `<Icon>` child, before the words.
 * - `sm` is the toolbar toggle (`control-xs`), `lg` the roomy one (`control-md`). The phone has no `data-state`: its chosen look is `togglePhone`.
 */
export const toggleSpec = {
  slots: {
    toggle:
      "inline-flex flex-row box-border min-w-0 relative shrink-0 mobile:self-start appearance-none m-0 items-center justify-center whitespace-nowrap gap-1.5 border border-solid border-transparent bg-transparent " +
      "font-sans font-semibold text-foreground-faint cursor-pointer rounded-segment transition-field " +
      "hover:bg-accent hover:text-muted-foreground focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed " +
      "data-[state=on]:bg-accent-active data-[state=on]:text-foreground-strong",
    "toggle-icon": "block shrink-0 size-icon-sm",
  },
  variants: {
    variant: {
      default: {},
      outline: { toggle: "border-input" },
    },
    size: {
      sm: { toggle: "h-control-xs px-2.5 text-size-caption" },
      md: { toggle: "h-segment px-3.25 text-size-caption mobile:px-4 mobile:text-size-body-sm" },
      lg: { toggle: "h-control-md px-4 text-size-body-sm" },
    },
  },
  defaultVariants: { variant: "default", size: "md" },
} as const satisfies VariantSpec;

/** The toggle as the phone draws it when it is on (the phone has no `data-state`), and its pressed wash when it is not, added to `toggleSpec`'s `toggle` slot. */
export const togglePhone = {
  slots: { toggle: "" },
  variants: {
    on: {
      true: { toggle: "bg-accent-active text-foreground-strong" },
      false: { toggle: "mobile:active:bg-accent" },
    },
  },
  defaultVariants: { on: false },
} as const satisfies VariantSpec;
