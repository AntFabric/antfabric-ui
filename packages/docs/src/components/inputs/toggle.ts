import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "toggle",
  name: "Toggle",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A button that is on or off: bold in an editor, mute on a call, a filter. Off it is quiet; on it is washed and inked. It is the control a ToggleGroup's segments are, alone. Radix Toggle on the web, the vendored rn-primitives Toggle on the phone. New in 2.0 (MISSING_COMPONENTS).",
  props: {},
  parts: {
    root: {
      slot: "toggle",
      element: "button",
      primitive: "radix-ui#Toggle.Root",
      required: true,
      description: "The button (aria-pressed): every prop of Radix's Toggle.Root passes through on the web, a Pressable on the phone (rn-primitives#toggle.Root). Name it with its words, or an aria-label when it is an icon alone.",
      props: {
        children: { type: "node", sample: "Bold", description: "Its words, with an Icon before them or alone (then name it with an aria-label)." },
        pressed: { type: "boolean", description: "On or off. Pass it with onPressedChange to control the toggle; left out, the toggle holds its own (start it with defaultPressed)." },
        defaultPressed: { type: "boolean", description: "The starting state of a toggle that holds its own." },
        variant: {
          type: "enum",
          options: ["default", "outline"],
          default: "default",
          description: "default is quiet until it is on. outline draws its edge at rest, for a toggle among bordered controls.",
        },
        size: {
          type: "enum",
          options: ["sm", "md", "lg"],
          default: "md",
          description: "sm is the 28px toolbar toggle, md the 32px one (a ToggleGroup segment's height) and lg the 36px one. The phone's touch area grows to 44pt in each.",
        },
        disabled: { type: "boolean", default: false, description: "Dimmed, skipped by Tab and not pressable." },
        "aria-label": { type: "string", description: "The name of an icon-only toggle." },
        onPressedChange: {
          type: "event",
          args: "pressed: boolean",
          changes: "pressed",
          description: "Called with the value the press moves the toggle to.",
        },
        className: { type: "string", description: "Classes over the toggle, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Toggle: a <button aria-pressed> with data-state on and off, Tailwind classes over the shared spec (packages/core/src/variants/inputs/toggle.ts); hover and focus are CSS states, and the on wash and ink fade over the base duration",
      import: "import { Toggle } from \"@antfabric/ui-react\"",
      notes: [
        "Use a toggle for a setting that applies at once and has a verb for a name (Bold, Mute). A setting that reads as a sentence is a Switch in a Field.",
        "An icon-only toggle needs an aria-label: `<Toggle aria-label=\"Mute\"><Icon name=\"mic-off\" /></Toggle>`.",
        "A row of related toggles is a ToggleGroup (type multiple), which draws them on one track.",
      ],
      keyboard: [
        { keys: "Space", action: "Toggles" },
        { keys: "Enter", action: "Toggles (it is a button)" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <button aria-pressed> as web, at desktop density",
      import: "import { Toggle } from \"@antfabric/ui-react\"",
      keyboard: [{ keys: "Space / Enter", action: "Toggles" }],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives Toggle (packages/react-native/src/primitives/toggle.tsx): a Pressable (role switch, aria-checked) drawn with Uniwind from the same spec; `pressed` is the toggle's own state unless the app passes it",
      import: "import { Toggle } from \"@antfabric/ui-react-native\"",
      notes: ["Each toggle's touch area grows to 44pt without drawing more. The on wash is the selected wash; an off toggle washes surface.hover while pressed."],
      gestures: [{ gesture: "Tap", action: "Toggles" }],
    },
  },
  a11y: {
    role: "button (aria-pressed)",
    label: "{children || aria-label}",
    notes: [
      "A toggle is a button with aria-pressed (the phone: role switch with checked). Its name is its words or its aria-label; \"Bold, toggle button, pressed\".",
      "The on state is a wash and a stronger ink, not a colour alone; keyboard focus draws a ring.",
    ],
  },
  examples: [
    { name: "Off", props: { defaultPressed: false } },
    { name: "On", props: { defaultPressed: true } },
    { name: "Icon only", description: "An Icon alone, named by the aria-label.", props: { children: [{ el: "icon", icon: "mic-off" }], "aria-label": "Mute", defaultPressed: true } },
    { name: "With an icon", props: { children: [{ el: "icon", icon: "bold" }, "Bold"], defaultPressed: false } },
    { name: "Outline", props: { variant: "outline", defaultPressed: false } },
    { name: "Disabled", props: { disabled: true, defaultPressed: true } },
  ],
  matrix: [
    { prop: "variant" },
    { prop: "size" },
    {
      prop: "pressed",
      cases: [
        { name: "true", props: { defaultPressed: true } },
        { name: "false", props: { defaultPressed: false } },
      ],
    },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "A toggle with only an icon",
      platforms: ["web", "desktop", "mobile"],
      handling: "Without words the toggle has no name: pass an aria-label (the phone: accessibilityLabel), and say what it does, not how it looks (\"Mute\", never \"Microphone\").",
    },
  ],
  related: ["toggle-group", "switch", "button", "chip"],
};

export default docs;
