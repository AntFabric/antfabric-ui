import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "label",
  name: "Label",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "The name of a field, drawn above or beside it. Pressing it focuses (or toggles) the control it names. The type is a field label's: caption and semibold, one step larger on the phone.",
  props: {},
  parts: {
    root: {
      slot: "label",
      element: "label",
      primitive: "radix-ui#Label.Root",
      description: "A <label> on the web; the phone's is rn-primitives' label (a Pressable around its Text).",
      required: true,
      props: {
        children: { type: "node", sample: "Channel name", required: true, description: "The words." },
        htmlFor: { type: "string", platforms: ["web", "desktop"], description: "The id of the control it names." },
        nativeID: { type: "string", platforms: ["mobile"], description: "Its id, for the control's accessibilityLabelledBy." },
        disabled: { type: "boolean", default: false, platforms: ["mobile"], description: "Faded and not pressable, beside a disabled control. On the web the label follows its control (peer-disabled)." },
        onPress: { type: "event", platforms: ["mobile"], description: "Pressed: focus or toggle the control it names." },
        className: { type: "string", description: "Classes over the label, merged over its own." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix Label.Root (a <label>), drawn from the shared spec's classes", import: 'import { Label } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <label> at desktop density", import: 'import { Label } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "rn-primitives' label: a Pressable around a Text, drawn from the tokens", import: 'import { Label } from "@antfabric/ui-react-native"' },
  },
  a11y: { label: "{children}", notes: ["On the web htmlFor ties it to the control, so the control is named by it and a press on it reaches the control. On the phone the control points at the label's nativeID with accessibilityLabelledBy."] },
  examples: [
    { name: "Field label", props: { children: "Channel name" } },
    { name: "Disabled", props: { children: "Retention", disabled: true }, platforms: ["mobile"] },
  ],
  edgeCases: [
    {
      title: "A long label",
      platforms: ["web", "desktop", "mobile"],
      handling: "It wraps onto more lines; it is never truncated, as the field's name must be read in full.",
      example: { name: "Long label", props: { children: "Who can post in #platform-eng when the channel is read-only" }, width: 240 },
    },
  ],
  related: ["text-field", "form-field"],
};

export default docs;
