import type { ComponentDocs } from "../../types";

const web = ["web", "desktop"] as ("web" | "desktop")[];

/** A webhook's body, for the monospace examples: a template a person edits, with the placeholders the product fills in. */
const payload = `{
  "channel": "#platform-eng",
  "text": "{{author}} opened {{title}}",
  "notify": true
}`;

const docs: ComponentDocs = {
  id: "textarea",
  name: "Textarea",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "The bare multi-line field: one textarea drawn as a box, Input's multi-line sibling with the same states. Hover moves the fill, focus draws a 2px grey edge, aria-invalid paints the edge red and wins over focus. `mono` sets the text in the monospace face for code, JSON and templates. Inside a Field it takes the field's id, description, aria-invalid and aria-required; the label, the help line, the error and the counter are the Field's parts (FieldLabel, FieldDescription, FieldError, FieldCounter).",
  props: {},
  parts: {
    root: {
      slot: "textarea",
      element: "textarea",
      description: "A native <textarea>: every prop of one passes through. It replaces the box and the input of 1.2's TextArea; the label, the helper, the error and the counter moved to Field's parts.",
      required: true,
      props: {
        placeholder: {
          type: "string",
          sample: "What this channel is for, and who should join it",
          description: "An example of the answer, never the instructions: placeholders vanish the moment someone types.",
        },
        defaultValue: {
          type: "string",
          description: "The starting value of an uncontrolled field. Pass value and onChange (the native ones; the phone's is onChangeText) to control it.",
        },
        rows: {
          type: "number",
          default: 4,
          description: "How many lines tall the field is. On the web the person can drag it taller (`resize`); on the phone it is the least it is tall and it grows with the text.",
        },
        mono: {
          type: "boolean",
          default: false,
          description: "Sets the text in the monospace face (font.family.mono) at the regular weight, for code, JSON and templates. Spellcheck, capitals and autocorrect are off and the text is laid out left to right.",
        },
        name: { type: "string", platforms: web, description: "The name a form posts this field under." },
        resize: {
          type: "enum",
          options: ["vertical", "none"],
          default: "vertical",
          platforms: web,
          description: "vertical draws the browser's grip in the field's corner, so the person can drag it taller; none keeps it at `rows`. The phone's field grows with its text instead.",
        },
        maxLength: {
          type: "number",
          description: "Caps typing at this many characters. Pair it with a FieldCounter to show the count; a paste that overruns is cut at the limit.",
        },
        disabled: { type: "boolean", default: false, description: "Skipped by Tab and not announced as editable. Say why in a FieldDescription." },
        readOnly: {
          type: "boolean",
          default: false,
          description: "The text can be read, selected and copied but not changed. Stays in the tab order: use this, not disabled, for anything someone may need to read.",
        },
        "aria-invalid": { type: "boolean", description: "Paints the edge red, and keeps it red while focused. Inside a Field with an error it is set for you." },
        className: { type: "string", description: "Classes over the field, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A native <textarea data-af-input rows> drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/textarea.ts); hover, focus and invalid are CSS states, and the 2px edge is a 1px border plus a 1px inset ring so nothing shifts",
      import: "import { Textarea } from \"@antfabric/ui-react\"",
      notes: [
        "The textarea is the box and carries the inset, so the resize grip sits in its corner. `resize=\"none\"` removes the grip.",
        "Inside a Field the field supplies the id, aria-describedby, aria-invalid and aria-required, as it does for Input. The counter is a FieldCounter beside the description; cap the typing with `maxLength`.",
        "Enter types a new line: a text area never submits its form on Enter.",
      ],
      keyboard: [
        { keys: "Tab", action: "Moves into the field; disabled fields are skipped, read-only ones are not" },
        { keys: "Enter", action: "Starts a new line" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <textarea> as web, at desktop density",
      import: "import { Textarea } from \"@antfabric/ui-react\"",
      keyboard: [
        { keys: "Tab", action: "Moves into the field" },
        { keys: "Enter", action: "Starts a new line" },
      ],
    },
    mobile: {
      status: "ready",
      base: "A multiline TextInput (textAlignVertical top, placeholderTextColor, maxFontSizeMultiplier fontScale.content) drawn with the same spec through Uniwind; its least height is `rows` lines of the body's line height plus its inset; focus is the input's, the invalid edge is `aria-invalid` set as `data-invalid`",
      import: "import { Textarea } from \"@antfabric/ui-react-native\"",
      notes: [
        "The field grows with its text from `rows` lines; there is no resize grip on a phone, so `resize` and `name` are web props.",
        "`mono` uses the monospace face and turns off capitals and autocorrect. The events are React Native's: `onChangeText`, `onFocus`, `onBlur`.",
        "A field needs a name: put it in a Field with a FieldLabel (the field gives its input the label's words as its accessibility label), or pass `accessibilityLabel`.",
      ],
      gestures: [
        { gesture: "Tap", action: "Focuses and raises the keyboard" },
        { gesture: "Long press", action: "The system's select / copy / paste menu — available on read-only fields too" },
      ],
    },
  },
  a11y: {
    role: "textbox (multi-line)",
    label: "{aria-label}",
    notes: [
      "A field needs a name: put it in a Field with a FieldLabel, or pass aria-label. The placeholder is never the name unless there is nothing else.",
      "aria-invalid is the invalid state: it paints the edge and tells a screen reader. Required is aria-required (the field sets it).",
      "The FieldDescription or the FieldError and the FieldCounter are the textarea's aria-describedby (the phone: its accessibility hint). The counter is not a live region: when typing pauses within the last 10% of the limit (at least 5 characters) the characters left are announced, and reaching the limit is announced once.",
    ],
  },
  examples: [
    { name: "Channel description", props: {}, width: 360 },
    {
      name: "Monospace template",
      description: "`mono` for JSON and templates: the monospace face, no spellcheck, laid out left to right.",
      props: { placeholder: "", mono: true, rows: 6, defaultValue: payload },
      width: 400,
    },
    {
      name: "With counter",
      description: "maxLength caps the typing; a FieldCounter in a Field shows how many characters are left.",
      props: { placeholder: "", defaultValue: "Heads-down on the Q4 release train until Thursday. Ping #platform-eng for anything urgent.", maxLength: 140, rows: 3 },
      width: 360,
    },
    { name: "Invalid", props: { placeholder: "", defaultValue: "fix", "aria-invalid": true, rows: 3 }, width: 360 },
    { name: "Read-only", props: { placeholder: "", defaultValue: "Ananya Rao removed Rohan Mehta from #design-crit on 12 Nov at 14:05.", readOnly: true, rows: 2 }, width: 360 },
    { name: "Disabled", props: { defaultValue: "The platform team's channel for on-call hand-offs.", disabled: true }, width: 360 },
    { name: "Two rows, no resize", props: { placeholder: "Add a note for the reviewer", rows: 2, resize: "none" }, width: 360 },
  ],
  matrix: [{ prop: "aria-invalid" }, { prop: "readOnly" }, { prop: "mono" }],
  edgeCases: [
    {
      title: "Longer than its rows",
      platforms: ["web", "desktop", "mobile"],
      handling: "On the web the text scrolls inside the field past `rows` lines and the person can drag the grip to make it taller; on the phone the field grows with the text. Long lines wrap; nothing is cut.",
      example: {
        name: "Overflowing",
        props: {
          placeholder: "",
          rows: 3,
          defaultValue:
            "Fabric now drafts replies in threads you follow.\nThe sidebar remembers which sections you collapsed.\nSearch finds messages by the file they attach.\nNotifications for #platform-eng arrive grouped by thread.\nThe phone app opens links in the in-app browser.",
        },
        width: 360,
      },
    },
    {
      title: "At the character limit",
      platforms: ["web", "desktop", "mobile"],
      handling: "maxLength stops the keystroke rather than explaining a truncation afterwards; a paste that overruns is cut at the limit and the FieldCounter announces \"Character limit reached\" once.",
      example: { name: "At the limit", props: { placeholder: "", defaultValue: "Heads-down until Thursday", maxLength: 25, rows: 2 }, width: 320 },
    },
    {
      title: "Required and invalid",
      platforms: ["web", "desktop", "mobile"],
      handling: "The \"Required\" tag sits beside the FieldLabel (a FieldTag); a FieldError replaces the description and is announced once. Format errors appear on blur, never on the first keystroke.",
    },
  ],
  related: ["input", "field", "search-field"],
};

export default docs;
