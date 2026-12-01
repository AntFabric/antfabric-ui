import type { ComponentDocs } from "../../types";

const topic = "Ship 2.1 this week: release notes in #release-train";

const docs: ComponentDocs = {
  id: "inline-edit",
  name: "InlineEdit",
  category: "inputs",
  level: "molecule",
  status: "draft",
  kind: "pattern",
  description:
    "Words that become a field when pressed: a channel's topic in its header or in its details. Enter or leaving the field saves (trimmed, and only when it changed); Escape puts the words back. With nothing saved, the placeholder is drawn in the words' place (\"Add a topic\"). The field is the kit's Input, or its Textarea for `multiline`.",
  props: {},
  parts: {
    root: {
      slot: "inline-edit",
      element: "div",
      required: true,
      description: "A <div> around either the words at rest (a <button> that reads as text, with the hover wash) or the field. The phone's is a View around a Pressable, then the kit's Input or Textarea.",
      props: {
        value: {
          type: "string",
          default: "",
          sample: topic,
          description: "The saved words. Pass it with `onValueChange` to keep them in the app's state.",
        },
        editing: {
          type: "boolean",
          default: false,
          description: "Whether the field is open. Pass it with `onEditingChange` to open or close it from the app.",
        },
        placeholder: {
          type: "string",
          default: "",
          sample: "Add a topic",
          description: "Drawn in place of the words while there are none (in the placeholder's ink), and in the empty field.",
        },
        label: {
          type: "string",
          default: "",
          sample: "Channel topic",
          description: "What the words are, for the accessible name: the words at rest are heard as \"Channel topic: Ship 2.1 this week\", and the field is named by it.",
        },
        maxLength: {
          type: "number",
          description: "Caps the field at this many characters.",
        },
        multiline: {
          type: "boolean",
          default: false,
          description: "A field of several lines (the kit's Textarea). On web and desktop Enter saves and Shift+Enter starts a new line; on the phone Return starts a new line and leaving the field saves.",
        },
        disabled: {
          type: "boolean",
          default: false,
          description: "The words can be read but not opened (a member who may not change the topic). They are drawn in the faint ink.",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "The words were saved, with what they now are (trimmed). Not called when nothing changed or the edit was put back.",
        },
        onEditingChange: {
          type: "event",
          args: "editing: boolean",
          changes: "editing",
          description: "The field opened (a press on the words) or closed (saved or put back).",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over its own. On the phone, through Uniwind.",
        },
        classNames: {
          type: "object",
          description: "Classes per part, keyed by slot (inline-edit-display, inline-edit-text, inline-edit-field), merged over each part's own.",
        },
      },
    },
    display: {
      slot: "inline-edit-display",
      element: "button",
      internal: true,
      description: "The words at rest: a <button> that reads as text, no fill until the pointer is over it, the kit's focus ring. Pressing it opens the field. The phone's is a Pressable.",
      props: {},
    },
    text: {
      slot: "inline-edit-text",
      element: "span",
      internal: true,
      description: "The words, in the body type, kept as written and wrapped anywhere; the placeholder's ink while empty, the faint ink while disabled.",
      props: {},
    },
    field: {
      slot: "inline-edit-field",
      element: "input",
      internal: true,
      description: "The field while editing: the kit's Input (md) or, with `multiline`, its Textarea, across the box, holding the words as they were and all of them selected.",
      props: {},
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <button> drawn as text that swaps to the kit's Input (md) or Textarea; classes from the shared spec (packages/core/src/variants/inputs/inline-edit.ts)",
      import: "import { InlineEdit } from \"@antfabric/ui-react\"",
      notes: [
        "The field opens with the saved words in it, all selected, so typing replaces them and an arrow key keeps them.",
        "Saving trims the words and calls `onValueChange` only when they changed; an edit put back with Escape calls nothing but `onEditingChange(false)`.",
        "A keyboard that saved or put back finds focus on the words again; a click elsewhere saves and leaves focus where it went.",
      ],
      keyboard: [
        { keys: "Enter", action: "On the words: opens the field. In the field: saves" },
        { keys: "Shift+Enter", action: "With `multiline`: starts a new line" },
        { keys: "Escape", action: "Puts the words back and closes the field" },
        { keys: "Tab", action: "Saves and moves on" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <button> and field as web, at desktop density",
      import: "import { InlineEdit } from \"@antfabric/ui-react\"",
      keyboard: [
        { keys: "Enter", action: "On the words: opens the field. In the field: saves" },
        { keys: "Escape", action: "Puts the words back and closes the field" },
      ],
    },
    mobile: {
      status: "ready",
      base: "A Pressable around a Text that swaps to the kit's Input (Done saves) or Textarea, drawn with Uniwind classes from the same parts",
      import: "import { InlineEdit } from \"@antfabric/ui-react-native\"",
      notes: [
        "A press opens the field and brings the keyboard up; leaving the field saves, and Android's back puts the words back.",
        "With `multiline`, Return starts a new line, so leaving the field (tapping elsewhere, or the keyboard's dismiss) is how it saves.",
      ],
      gestures: [{ gesture: "Tap", action: "Opens the field" }],
    },
  },
  a11y: {
    role: "button, then textbox",
    notes: [
      "At rest the words are a button, named by `label` and the words (\"Channel topic: Ship 2.1 this week\"), or by the words alone with no label; while empty, by the placeholder.",
      "The field is named by `label` (or the placeholder) and holds the words selected, so a screen reader hears what is there before it is replaced.",
      "A disabled edit is a disabled button: it can be read but not opened.",
    ],
  },
  examples: [
    { name: "A topic", width: 360 },
    { name: "Empty", props: { value: "" }, width: 360 },
    { name: "Editing", props: { editing: true }, width: 360 },
    {
      name: "Several lines",
      props: { multiline: true, value: "Weekly crit for the design team.\nBring one thing you are stuck on.", label: "Channel description", placeholder: "Add a description" },
      width: 360,
    },
    { name: "Several lines, editing", props: { multiline: true, editing: true, value: "Weekly crit for the design team.", label: "Channel description", placeholder: "Add a description" }, width: 360 },
    { name: "Not allowed to change", props: { disabled: true }, width: 360 },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "Saved empty",
      platforms: ["web", "desktop", "mobile"],
      handling: "Clearing the field and saving saves the empty words (`onValueChange(\"\")`); the placeholder is drawn in their place, in the placeholder's ink.",
      example: { name: "Saved empty", props: { value: "", placeholder: "Add a topic" }, width: 360 },
    },
    {
      title: "Only spaces",
      platforms: ["web", "desktop", "mobile"],
      handling: "The words are trimmed when saved, so a field of spaces saves as empty, and words with a space after them save without it. Nothing is called when the trimmed words are the saved ones.",
    },
    {
      title: "A long topic",
      platforms: ["web", "desktop", "mobile"],
      handling: "The words wrap, anywhere if they must (a long address), so the box never grows past its parent. Cap the length with `maxLength`.",
      example: {
        name: "A long topic",
        props: { value: "Incident review for the 28 Nov outage: https://status.antfabric.com/incidents/2026-11-28-ingest-latency-regression-eu-west", maxLength: 250 },
        width: 280,
      },
    },
    {
      title: "Saved somewhere else meanwhile",
      platforms: ["web", "desktop", "mobile"],
      handling: "A new `value` from the app while the field is closed is drawn at once. While the field is open the draft is kept; the field starts from the saved words each time it opens.",
    },
  ],
  related: ["input", "textarea", "pane-header"],
  flows: [
    {
      id: "edit-topic",
      title: "Change a channel's topic",
      description: "The topic in a channel's header is its own words: a press opens the field, Enter saves, and the header shows the new topic as soon as the app has it.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        { kind: "data", title: "The header reads the channel's topic", code: "<InlineEdit label=\"Channel topic\" placeholder=\"Add a topic\" value={channel.topic} onValueChange={saveTopic} />" },
        { kind: "trigger", title: "Press the topic" },
        { kind: "event", title: "The field opens with the topic selected", code: "onEditingChange(true)" },
        { kind: "trigger", title: "Type the new topic and press Enter", platforms: ["web", "desktop"] },
        { kind: "trigger", title: "Type the new topic and tap Done", platforms: ["mobile"] },
        { kind: "event", title: "The new words are saved", code: "onValueChange(\"Ship 2.1 on Thursday\")" },
        { kind: "effect", title: "The app saves the topic", code: "PATCH /channels/:id { topic }" },
        { kind: "result", title: "The header shows the new topic" },
      ],
      replay: [
        { step: 0, hold: 1200 },
        { step: 1, hold: 900, press: 0 },
        { step: 2, hold: 1400, props: { editing: true } },
        { step: 7, hold: 1600, props: { value: "Ship 2.1 on Thursday" } },
      ],
      width: 360,
    },
  ],
};

export default docs;
