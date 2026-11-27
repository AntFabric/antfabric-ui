import { type ComponentProps, type CSSProperties } from "react";
import { defineVariants, sliderSpec, useControllable, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { Slider as SliderPrimitive } from "../../primitives/slider";
import { joinIds, useFormField } from "./field";

export type SliderOrientation = "horizontal" | "vertical";

const slider = defineVariants(sliderSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Every prop of Radix's `Slider.Root` (a `<span>` holding the track, the range and a thumb per value) passes through; the ones the docs name are spelt out here. */
export interface SliderProps extends Omit<ComponentProps<typeof SliderPrimitive.Root>, "value" | "defaultValue" | "onValueChange" | "onValueCommit"> {
  /** The thumbs' values, one thumb each: `[40]`, or `[20, 80]` for a range. Left out, the slider holds its own (start it with `defaultValue`). */
  value?: number[];
  /** The starting values of a slider that holds its own. */
  defaultValue?: number[];
  /** The least a thumb can be. */
  min?: number;
  /** The most a thumb can be. */
  max?: number;
  /** What a key or a drag moves a thumb by; a value is snapped to the nearest step. */
  step?: number;
  /** horizontal runs left to right (right to left in a right-to-left tree); vertical runs bottom to top. */
  orientation?: SliderOrientation;
  disabled?: boolean;
  /** Called with the thumbs' values as one is dragged or moved by a key. */
  onValueChange?: (value: number[]) => void;
  /** Called with the thumbs' values when the drag ends or a key lands: the moment to save, where `onValueChange` is for what is drawn. */
  onValueCommit?: (value: number[]) => void;
  /** The thumbs' accessible name when no FieldLabel names the slider. */
  "aria-label"?: string;
  /** Classes over the slider, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A value, or a range, picked by dragging a thumb along a track: volume, zoom, a playback position. Radix owns the behaviour: the arrow keys move a
 * thumb by `step`, Home and End go to `min` and `max`, PageUp and PageDown by ten steps. Its name is the FieldLabel of a Field around it, or an
 * `aria-label`; one thumb per value in `value`.
 *
 *   <Slider value={volume} onValueChange={setVolume} aria-label="Volume" />
 */
export function Slider({ value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, orientation = "horizontal", className, ...props }: SliderProps) {
  const f = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  const [values = defaultValue ?? [min], setValues] = useControllable(value, onValueChange);
  const label = props["aria-label"];
  const { slider: rootClass, "slider-track": trackClass, "slider-range": rangeClass, "slider-thumb": thumbClass } = slider({ orientation });
  // A thumb is a `<span role="slider">`, not a labelable element: a Field's label names it by `aria-labelledby`.
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      data-af-force={forced ? FORCE[forced] : undefined}
      id={f?.id}
      value={values}
      onValueChange={setValues}
      onValueCommit={onValueCommit}
      min={min}
      max={max}
      step={step}
      orientation={orientation}
      aria-invalid={f?.invalid || undefined}
      className={cn(rootClass, className)}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className={trackClass}>
        <SliderPrimitive.Range data-slot="slider-range" className={rangeClass} />
      </SliderPrimitive.Track>
      {values.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          data-af-press
          aria-label={label}
          aria-labelledby={label ? undefined : f?.labelId}
          aria-describedby={joinIds(f?.describedBy, props["aria-describedby"])}
          className={thumbClass}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
