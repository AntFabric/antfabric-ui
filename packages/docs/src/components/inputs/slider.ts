import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "slider",
  name: "Slider",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A value, or a range, picked by dragging a thumb along a track: volume, zoom, a playback position. One thumb per value, so [40] is a slider and [20, 80] a range. The track and the thumb are the switch's colours, the filled part is the brand. Radix Slider on the web; the phone draws the same parts on the vendored rn-primitives Slider with a drag of its own. New in 2.0 (MISSING_COMPONENTS: the range slider and the base of a playback scrubber).",
  props: {},
  parts: {
    root: {
      slot: "slider",
      element: "span",
      primitive: "radix-ui#Slider.Root",
      required: true,
      description: "The control: a track holding the filled range, and a thumb per value (each role slider). Every prop of Radix's Slider.Root passes through on the web; the phone's root is a View with the drag.",
      props: {
        value: { type: "array", sample: [40], description: "The thumbs' values, one thumb each: [40], or [20, 80] for a range. Pass it with onValueChange to control the slider; left out, the slider holds its own (start it with defaultValue)." },
        defaultValue: { type: "array", description: "The starting values of a slider that holds its own." },
        min: { type: "number", default: 0, description: "The least a thumb can be." },
        max: { type: "number", default: 100, description: "The most a thumb can be." },
        step: { type: "number", default: 1, description: "What a key or a drag moves a thumb by; a value is snapped to the nearest step." },
        orientation: {
          type: "enum",
          options: ["horizontal", "vertical"],
          default: "horizontal",
          description: "horizontal runs left to right (right to left in a right-to-left tree); vertical runs bottom to top.",
        },
        disabled: { type: "boolean", default: false, description: "Dimmed, skipped by Tab and not draggable." },
        "aria-label": { type: "string", sample: "Volume", description: "The thumbs' accessible name when no FieldLabel names the slider." },
        onValueChange: {
          type: "event",
          args: "value: number[]",
          changes: "value",
          description: "Called with the thumbs' values as one is dragged or moved by a key.",
        },
        onValueCommit: {
          type: "event",
          args: "value: number[]",
          description: "Called with the thumbs' values when the drag ends or a key lands: the moment to save, where onValueChange is for what is drawn.",
        },
        className: { type: "string", description: "Classes over the slider, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Slider (packages/react/src/primitives/slider.ts): a Slider.Root with a Track, a Range and a Thumb per value, Tailwind classes over the shared spec (packages/core/src/variants/inputs/slider.ts); the track and thumb read the switch's track-off, track-thumb and shadow roles, the range is the brand",
      import: "import { Slider } from \"@antfabric/ui-react\"",
      notes: [
        "Name it with a FieldLabel in a Field (the thumb is labelled by it) or an aria-label. Show the value beside it in your own text: the slider draws none.",
        "Save on `onValueCommit`, not on every `onValueChange`: a drag fires the second many times and the first once.",
      ],
      keyboard: [
        { keys: "ArrowLeft / ArrowRight / ArrowUp / ArrowDown", action: "Moves the focused thumb by one step (right to left reverses left and right)" },
        { keys: "PageUp / PageDown", action: "Moves it by ten steps" },
        { keys: "Home / End", action: "Moves it to min / max" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same Radix Slider as web at desktop density",
      import: "import { Slider } from \"@antfabric/ui-react\"",
      keyboard: [
        { keys: "Arrow keys", action: "Move the focused thumb by one step" },
        { keys: "Home / End", action: "Move it to min / max" },
      ],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives Slider (packages/react-native/src/primitives/slider.tsx) with a PanResponder: a touch picks the nearest thumb and moves it, snapped to `step`; Uniwind classes from the same spec; `value` through useControllable",
      import: "import { Slider } from \"@antfabric/ui-react-native\"",
      notes: ["The 44pt-tall track area is the touch target. A screen reader adjusts the focused thumb by `step` with increment and decrement."],
      gestures: [
        { gesture: "Touch and drag", action: "Moves the nearest thumb along the track; lifting calls onValueCommit" },
        { gesture: "Swipe up / down (screen reader)", action: "Increments or decrements the thumb by one step" },
      ],
    },
  },
  a11y: {
    role: "slider",
    label: "{FieldLabel || aria-label}",
    notes: [
      "Each thumb is role=slider with aria-valuemin, aria-valuemax and aria-valuenow (the phone: accessibilityValue), so a range has two sliders, each announced with its value.",
      "A thumb's name is the FieldLabel of the Field around the slider, or the aria-label. A range's two thumbs share it; say which is which in the label (\"Price, minimum\").",
    ],
  },
  examples: [
    { name: "Volume", props: {}, width: 320 },
    { name: "Range", description: "Two values, two thumbs, and the span between them filled.", props: { value: [20, 80], "aria-label": "Price range" }, width: 320 },
    { name: "Stepped", description: "step 10: a drag lands on 0, 10, 20 and so on.", props: { value: [30], step: 10, "aria-label": "Zoom" }, width: 320 },
    { name: "Vertical", props: { value: [60], orientation: "vertical", "aria-label": "Brightness" }, width: 120 },
    { name: "Disabled", props: { value: [40], disabled: true }, width: 320 },
  ],
  matrix: [{ prop: "orientation" }, { prop: "disabled" }],
  states: ["hover", "focus", "disabled"],
  edgeCases: [
    {
      title: "A range's thumbs meet",
      platforms: ["web", "desktop", "mobile"],
      handling: "Two thumbs never cross: each stops against the other, so the range is never negative and the thumb a drag started on stays the one it moves.",
      example: { name: "Thumbs together", props: { value: [50, 50], "aria-label": "Range" }, width: 320 },
    },
  ],
  related: ["switch", "progress", "toggle"],
};

export default docs;
