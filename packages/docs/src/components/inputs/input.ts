import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "input",
  name: "Input",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "The bare text field: one input drawn as a box. Each state owns one dimension: hover moves the fill, focus draws a 2px grey edge, and aria-invalid paints the edge red, which wins over focus because a field you are typing into that is still wrong must keep saying so. Inside a Field it takes the field's id, description, aria-invalid and aria-required. To put an icon, a prefix or a button inside the box, use an InputGroup.",
  props: {},
  parts: {
    root: {
      slot: "input",
      element: "input",
      description: "A native <input>: every prop of one passes through. It replaces the box and the input of 1.2's TextField when nothing sits inside the box.",
      required: true,
      props: {
        type: {
          type: "enum",
          options: ["text", "email", "password", "search", "tel", "url", "number"],
          default: "text",
          description: "What the field holds: it picks the keyboard on a phone, what a browser autofills and, for password, hides the characters. An address, a number or a password is laid out left to right.",
        },
        placeholder: {
          type: "string",
          sample: "launch-plan",
          description: "An example of the answer, never the instructions: placeholders vanish the moment someone types.",
        },
        autoComplete: {
          type: "string",
          platforms: ["mobile"],
          description: "What the system may fill in: email, username, current-password, new-password, one-time-code, tel, off. A new password gets the keyboard's strong-password offer.",
        },
        maxLength: {
          type: "number",
          platforms: ["mobile"],
          description: "Caps typing at this many characters. Pair it with a FieldCounter.",
        },
        defaultValue: {
          type: "string",
          description: "The starting value of an uncontrolled field. Pass value and onChange (the native ones) to control it.",
        },
        size: {
          type: "enum",
          options: ["lg", "md", "sm"],
          default: "lg",
          platforms: ["web", "desktop"],
          description: "lg is the 44px dialog and wizard field. md is the 34px field Button md and Select md share, for a form that sits beside them. sm is the 32px toolbar field.",
        },
        disabled: {
          type: "boolean",
          default: false,
          description: "Skipped by Tab and not announced as editable. Say why next to it.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          description: "The value can be read, selected and copied but not changed. Stays in the tab order: use this, not disabled, for anything someone may need to read.",
        },
        "aria-invalid": {
          type: "boolean",
          description: "Paints the edge red, and keeps it red while focused. Inside a Field with an error it is set for you.",
        },
        className: {
          type: "string",
          description: "Classes over the field, merged over its own.",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A native <input> drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/input.ts); hover, focus and invalid are CSS states, and the 2px edge is a 1px border plus a 1px inset ring so nothing shifts",
      import: "import { Input } from \"@antfabric/ui-react\"",
      notes: ["Set type, autoComplete and inputMode for what the field holds (email, url, one-time-code) so browsers autofill it and phones browsing the web app get the right keyboard.", "Spellcheck and autocorrect are off for names and slugs (spellCheck={false}), on for prose fields."],
      keyboard: [
        { keys: "Tab", action: "Moves into the field; disabled fields are skipped, read-only ones are not" },
        { keys: "Enter", action: "Submits the surrounding form" },
        { keys: "Escape", action: "Inside a dialog, closes the dialog: the field never swallows it" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <input> as web at desktop density",
      import: "import { Input } from \"@antfabric/ui-react\"",
      notes: ["The 2px grey edge measures 1.57:1, under WCAG 2.2's 3:1 for a focus indicator. ADR-0421 records that as the cost of the owner's explicit call (width, not a darker grey); it is a known gap, not an oversight."],
    },
    mobile: {
      status: "ready",
      base: "A TextInput drawn with the same spec through Uniwind (the spec's classes, `mobile:` ones included), 48pt at least; focus is the input's, the invalid edge is `aria-invalid` set as `data-invalid`",
      import: "import { Input } from \"@antfabric/ui-react-native\"",
      notes: [
        "The phone has one field size, the large one. The events are React Native's: `onChangeText`, `onSubmitEditing`, `onFocus`, `onBlur`.",
        "A field needs a name: put it in a Field with a FieldLabel (the field gives its input the label's words as its accessibility label), or pass `accessibilityLabel`.",
      ],
    },
  },
  a11y: {
    role: "textbox",
    label: "{aria-label}",
    notes: [
      "A field needs a name: put it in a Field with a FieldLabel, or pass aria-label. The placeholder is never the name unless there is nothing else.",
      "aria-invalid is the invalid state: it paints the edge and tells a screen reader. Required is aria-required.",
    ],
  },
  examples: [
    { name: "Empty", props: { placeholder: "launch-plan" }, width: 360 },
    { name: "With a value", props: { defaultValue: "release-train" }, width: 360 },
    { name: "Invalid", props: { defaultValue: "release-train", "aria-invalid": true }, width: 360 },
    { name: "Read-only", props: { defaultValue: "antfabric.app/join/platform-eng", readOnly: true }, width: 360 },
    { name: "Disabled", props: { defaultValue: "design-crit", disabled: true }, width: 360 },
    { name: "Medium size", props: { placeholder: "Search people", size: "md" }, width: 240, platforms: ["web", "desktop"] },
    { name: "Toolbar size", props: { placeholder: "Rename section", size: "sm" }, width: 240 },
  ],
  matrix: [{ prop: "size", values: ["lg", "sm"], platforms: ["mobile"] }, { prop: "size", platforms: ["web", "desktop"] }],
  edgeCases: [
    {
      title: "Read-only, not disabled",
      platforms: ["web", "desktop"],
      handling: "Anything someone may need to read or copy is read-only: it stays in the tab order, is announced \"read only\", and can be selected and copied. Disabled is skipped by Tab and a screen reader may not read it at all.",
    },
    {
      title: "Right-to-left and mixed-direction values",
      platforms: ["web", "desktop"],
      handling: "The input sets dir=\"auto\" for a text or search field, so an Arabic or Hebrew value aligns right inside an English interface and a Latin slug aligns left inside an RTL one. An address, a number or a password is always laid out left to right.",
    },
  ],
  related: ["input-group", "field", "label", "textarea", "search-field", "select"],
};

export default docs;
