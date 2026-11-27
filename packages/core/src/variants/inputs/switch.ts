import type { VariantSpec } from "../../variants";

/**
 * Switch: the track and its thumb (Radix Switch on the web, the vendored rn-primitives Switch on the phone). Its label, description and glyph
 * are a Field around it (`<Field orientation="horizontal">`, `FieldContent`, `FieldLabel`, `FieldDescription`), as 1.2's were.
 * The track and thumb sizes are the profile's (a 30 by 18 pill on the web, UISwitch's 51 by 31 on iOS, a thinner track on Android).
 *
 * - `switch`: the track. Off it is the neutral track colour (`switch-track`), under the pointer the muted edge; on it is the brand (`data-state`),
 *   deeper under the pointer. Focus draws the ring. While the app is saving the change (`aria-busy`) it keeps its place and is dimmed.
 * - `switch-thumb`: the knob, white in both schemes, sliding 12px (the phone slides it by `t.switch.thumbTravel`, an Animated transform) (the other way in right-to-left).
 */
export const switchSpec = {
  slots: {
    switch:
      "inline-flex flex-row box-border min-w-0 relative shrink-0 appearance-none m-0 items-center justify-start w-7.5 h-4.5 p-0.5 ios:w-12.75 ios:h-7.75 android:w-9 android:h-3.5 android:p-0 rounded-pill bg-track-off cursor-pointer transition-track " +
      "hover:bg-border-muted data-[state=checked]:bg-primary data-[state=checked]:hover:bg-primary-hover " +
      "focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed aria-busy:opacity-secondary aria-busy:cursor-progress",
    "switch-thumb":
      "block shrink-0 size-3.5 ios:size-6.75 android:size-5 rounded-circle bg-track-thumb shadow-switch-thumb transition-thumb translate-x-0 data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-3",
  },
} as const satisfies VariantSpec;

/** The track as the phone draws it when the switch is on (the phone has no `data-state`), added to `switchSpec`'s `switch` slot. */
export const switchPhone = { on: "bg-primary" } as const;
