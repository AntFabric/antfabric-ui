import { useRef, useState } from "react";
import { PanResponder, type AccessibilityActionEvent, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { defineVariants, sliderSpec, useControllable } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import * as SliderPrimitive from "../../primitives/slider";
import { useFormField } from "./field";

export type SliderOrientation = "horizontal" | "vertical";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const slider = defineVariants(sliderSpec, { merge: nativeClasses });

export interface SliderProps extends RootProps {
  /** The thumbs' values, one thumb each: `[40]`, or `[20, 80]` for a range. Left out, the slider holds its own (start it with `defaultValue`). */
  value?: number[];
  /** The starting values of a slider that holds its own. */
  defaultValue?: number[];
  /** The least a thumb can be. */
  min?: number;
  /** The most a thumb can be. */
  max?: number;
  /** What a drag or a screen reader's adjustment moves a thumb by; a value is snapped to the nearest step. */
  step?: number;
  /** horizontal runs along the width; vertical runs bottom to top. */
  orientation?: SliderOrientation;
  disabled?: boolean;
  /** Called with the thumbs' values as one is dragged or adjusted. */
  onValueChange?: (value: number[]) => void;
  /** Called with the thumbs' values when the drag ends: the moment to save, where `onValueChange` is for what is drawn. */
  onValueCommit?: (value: number[]) => void;
  /** The thumbs' accessibility label when no FieldLabel names the slider. */
  "aria-label"?: string;
  /** Classes over the slider, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The value a position along the track is, snapped to the step and held between `min` and `max`. */
function valueAt(ratio: number, min: number, max: number, step: number): number {
  const raw = min + Math.min(Math.max(ratio, 0), 1) * (max - min);
  const snapped = Math.round((raw - min) / step) * step + min;
  return Math.min(Math.max(Number(snapped.toFixed(10)), min), max);
}

/**
 * The phone's Slider: the web's parts (the track, the filled range and a thumb per value) drawn from the same spec through Uniwind, on the vendored
 * rn-primitives Slider, with a drag of its own: a touch picks the nearest thumb and moves it. A screen reader adjusts a thumb by `step`
 * (increment and decrement), which is what the vendored primitive provides.
 */
export function Slider({ value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, orientation = "horizontal", disabled = false, className, style, testID, "aria-label": ariaLabel, ...rest }: SliderProps) {
  const { t } = useTheme();
  const f = useFormField();
  const [values = defaultValue ?? [min], setValues] = useControllable(value, onValueChange);
  const vertical = orientation === "vertical";
  const { slider: rootClass, "slider-track": trackClass, "slider-range": rangeClass, "slider-thumb": thumbClass } = slider({ orientation });
  const [size, setSize] = useState(0);
  const [thumb, setThumb] = useState(18);
  const [active, setActive] = useState(-1);
  // The responder is made once and reads the latest props from here: one rebuilt by a parent's re-render mid-drag would lose the gesture.
  const drag = useRef({ values, setValues, min, max, step, size, vertical, disabled, onValueCommit, at: -1 }).current;
  Object.assign(drag, { values, setValues, min, max, step, size, vertical, disabled, onValueCommit });
  const at = (e: { nativeEvent: { locationX: number; locationY: number } }) => {
    const along = drag.vertical ? drag.size - e.nativeEvent.locationY : e.nativeEvent.locationX;
    return drag.size > 0 ? along / drag.size : 0;
  };
  const move = (i: number, v: number) => {
    // A thumb stays between its neighbours.
    const next = drag.values.slice();
    next[i] = Math.min(Math.max(v, drag.values[i - 1] ?? drag.min), drag.values[i + 1] ?? drag.max);
    if (next[i] !== drag.values[i]) drag.setValues(next);
  };
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !drag.disabled,
      onMoveShouldSetPanResponder: () => !drag.disabled,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const target = valueAt(at(e), drag.min, drag.max, drag.step);
        let nearest = 0;
        drag.values.forEach((v, i) => {
          if (Math.abs(v - target) < Math.abs(drag.values[nearest]! - target)) nearest = i;
        });
        drag.at = nearest;
        setActive(nearest);
        move(nearest, target);
      },
      onPanResponderMove: (e) => {
        if (drag.at >= 0) move(drag.at, valueAt(at(e), drag.min, drag.max, drag.step));
      },
      onPanResponderRelease: () => {
        drag.at = -1;
        setActive(-1);
        drag.onValueCommit?.(drag.values);
      },
      onPanResponderTerminate: () => {
        drag.at = -1;
        setActive(-1);
      },
    }),
  ).current;
  const ratio = (v: number) => (max > min ? (Math.min(Math.max(v, min), max) - min) / (max - min) : 0);
  const from = values.length > 1 ? ratio(Math.min(...values)) : 0;
  const to = ratio(Math.max(...values));
  const adjust = (i: number, e: AccessibilityActionEvent) => {
    if (disabled) return;
    const delta = e.nativeEvent.actionName === "increment" ? step : e.nativeEvent.actionName === "decrement" ? -step : 0;
    if (!delta) return;
    move(i, valueAt(ratio(values[i]!) + delta / (max - min), min, max, step));
    onValueCommit?.(values);
  };
  const onLayout = (e: LayoutChangeEvent) => setSize(vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width);
  return (
    <SliderPrimitive.Root
      testID={partId(testID, "slider", "root")}
      {...slotProps("slider")}
      value={values[0] ?? min}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onLayout={onLayout}
      accessibilityState={{ disabled }}
      {...responder.panHandlers}
      {...rootProps(rest)}
      className={nativeClasses(rootClass, disabled && "opacity-disabled", className)}
      style={style}
    >
      {/* The thumbs are the sliders a screen reader finds; the track is only a picture. */}
      <SliderPrimitive.Track testID={partId(testID, "slider", "track")} {...slotProps("slider-track")} role="presentation" accessible={false} className={nativeClasses(trackClass)}>
        <SliderPrimitive.Range
          testID={partId(testID, "slider", "range")}
          {...slotProps("slider-range")}
          className={nativeClasses(rangeClass)}
          style={vertical ? { bottom: `${from * 100}%`, height: `${(to - from) * 100}%` } : { start: `${from * 100}%`, width: `${(to - from) * 100}%` }}
        />
      </SliderPrimitive.Track>
      {values.map((v, i) => (
        <SliderPrimitive.Thumb
          key={i}
          testID={partId(testID, "slider", "thumb")}
          {...slotProps("slider-thumb")}
          role="slider"
          accessible
          accessibilityLabel={ariaLabel || f?.label || undefined}
          accessibilityValue={{ min, max, now: v }}
          accessibilityState={{ disabled }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e: AccessibilityActionEvent) => adjust(i, e)}
          onLayout={(e: LayoutChangeEvent) => setThumb(e.nativeEvent.layout.width)}
          className={nativeClasses(thumbClass, "absolute")}
          data-af-force={active === i ? "active" : undefined}
          style={[
            vertical ? { bottom: `${ratio(v) * 100}%`, marginBottom: -thumb / 2, alignSelf: "center" } : { start: `${ratio(v) * 100}%`, marginStart: -thumb / 2 },
            { boxShadow: active === i ? t.elevation.shadow.focus : t.switch.thumbShadow },
          ]}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
