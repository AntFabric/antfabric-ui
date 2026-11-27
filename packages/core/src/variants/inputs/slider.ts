import type { VariantSpec } from "../../variants";

/**
 * Slider: a track, the range of it that is filled, and a thumb per value (Radix Slider on the web; the phone draws the same parts on the vendored
 * rn-primitives Slider with a drag of its own). It is the range slider and the PlaybackScrubber's base of MISSING_COMPONENTS. New in 2.0; the track
 * and the thumb read the switch's roles (`track-off`, `track-thumb`, `shadow-switch-thumb`: the documented exception), the filled range the brand.
 *
 * - `slider`: the control, as wide as its column (as tall for a vertical one). Disabled it is dimmed.
 * - `slider-track`: a 6px pill, the off-track colour.
 * - `slider-range`: the filled part of the track, the brand.
 * - `slider-thumb`: the knob, white in both schemes with the switch's shadow, a ring under focus.
 *
 * `orientation` lays it out along the other axis. The phone's positions (the range's span, the thumb's offset) are styles from the value.
 */
export const sliderSpec = {
  slots: {
    slider: "relative flex flex-row box-border items-center w-full min-w-0 touch-none select-none data-[disabled]:opacity-disabled data-[disabled]:cursor-not-allowed mobile:h-target-min",
    "slider-track": "relative box-border grow overflow-hidden rounded-pill bg-track-off h-1.5",
    "slider-range": "absolute box-border rounded-pill bg-primary h-full",
    "slider-thumb":
      "block box-border shrink-0 size-4.5 rounded-circle border border-solid border-border bg-track-thumb shadow-switch-thumb cursor-grab transition-thumb " +
      "hover:border-border-emphasis focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
  },
  variants: {
    orientation: {
      horizontal: {},
      vertical: { slider: "flex-col w-auto h-full min-h-40 mobile:h-full", "slider-track": "w-1.5 h-auto", "slider-range": "h-auto w-full" },
    },
  },
  defaultVariants: { orientation: "horizontal" },
} as const satisfies VariantSpec;
