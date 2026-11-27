import type { ComponentDocs } from "../../types";
import { inputGroupScenes } from "../../field-scenes";

const docs: ComponentDocs = {
  id: "input-group",
  name: "Input group",
  category: "inputs",
  level: "molecule",
  status: "draft",
  kind: "primitive",
  description: "A field box that holds an input and the furniture around it: an icon before it, a prefix, a Show or a Copy at its end. The box draws the edge and the ring for what is inside it (focus, an invalid, read-only or disabled input); the input inside is borderless. It is what 1.2's TextField drew around its input, as parts a product writes by hand.",
  props: {},
  parts: {
    root: {
      slot: "input-group",
      element: "div",
      description: "The box. Its children are the furniture in order: an <Icon>, an InputGroupText, an InputGroupInput, an InputGroupAddon.",
      required: true,
      props: {
        children: {
          type: "node",
          sample: inputGroupScenes({ placeholder: "launch-plan", prefix: "#" }),
          required: true,
          description: "The input and its furniture, in order.",
        },
        size: {
          type: "enum",
          options: ["lg", "sm"],
          default: "lg",
          platforms: ["web", "desktop"],
          description: "lg is the 44px dialog and wizard field. sm is the 32px toolbar field. The phone has one 48pt field.",
        },
        focused: {
          type: "boolean",
          default: false,
          description: "Draws the focus edge without real focus: for the catalogue, screenshots and a form's jump-to-first-error. At runtime the box reads the input's own focus.",
        },
        invalid: {
          type: "boolean",
          description: "Paints the edge red, and keeps it red while focused. Left out, the box follows its Field. On the web the box also reads aria-invalid on its input; the phone cannot, so say it here.",
        },
        disabled: {
          type: "boolean",
          description: "The muted fill. Left out, the box follows its Field. On the web the box also reads its input's disabled; the phone cannot.",
        },
        readOnly: {
          type: "boolean",
          description: "The recessed fill. On the web the box also reads its input's readOnly; the phone cannot.",
        },
        className: {
          type: "string",
          description: "Classes over the box, merged over its own.",
        },
      },
    },
    input: {
      slot: "input-group-input",
      element: "input",
      description: "The borderless input that fills the box. Every prop of an <input> passes through. Inside a Field it takes the field's id, description, aria-invalid and aria-required.",
      required: true,
      props: {
        type: {
          type: "enum",
          options: ["text", "email", "password", "search", "tel", "url", "number"],
          default: "text",
          description: "What the field holds: it picks the keyboard on a phone, what a browser autofills and, for password, hides the characters.",
        },
        placeholder: { type: "string", description: "An example of the answer, never the instructions." },
        autoComplete: { type: "string", description: "What the browser may fill in: email, username, current-password, new-password, one-time-code, tel, off." },
        maxLength: { type: "number", description: "Caps typing at this many characters. Pair it with a FieldCounter." },
        defaultValue: { type: "string", description: "The starting value of an uncontrolled field. Pass value and onChange (the native ones) to control it." },
        disabled: { type: "boolean", default: false, description: "Skipped by Tab. The box turns to the muted fill." },
        readOnly: { type: "boolean", default: false, description: "The value can be read, selected and copied. The box turns to the recessed fill." },
        className: { type: "string", description: "Classes over the input, merged over its own." },
      },
    },
    text: {
      slot: "input-group-text",
      element: "span",
      description: "Text before the value that is not part of it, like the # of a channel name. Hidden from screen readers: the label names the field.",
      props: {
        children: { type: "node", sample: "#", required: true, description: "The words." },
        className: { type: "string", description: "Classes over the text, merged over its own." },
      },
    },
    addon: {
      slot: "input-group-addon",
      element: "div",
      description: "The end of the box: a control that sits on its inner edge, not behind its padding.",
      props: {
        children: { type: "node", required: true, description: "An InputGroupButton, an IconButton." },
        className: { type: "string", description: "Classes over the addon, merged over its own." },
      },
    },
    button: {
      slot: "input-group-button",
      element: "button",
      primitive: "radix-ui#Slot.Root",
      description: "A small ghost Button for an addon: Show, Copy, Clear. It takes every prop of a Button.",
      props: {
        children: { type: "node", sample: "Show", required: true, description: "The words, or an <Icon>." },
        copied: { type: "boolean", default: false, description: "The app's Copy worked: \"Copied\" is announced once and the kit clears the flag after 1.5s, so the button can swap its own glyph and name meanwhile (1.2's TextField `copied`)." },
        "aria-label": { type: "string", description: "The button's name when it differs from its words: Show password says what Show shows." },
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div> drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/input-group.ts); the state of the input inside reaches the box through CSS (focus-within, has())",
      import: "import { InputGroup, InputGroupInput, InputGroupText, InputGroupAddon, InputGroupButton } from \"@antfabric/ui-react\"",
      notes: [
        "Hover moves the FILL only. A focused box draws the 2px edge (the 1px border plus a 1px inset ring); an input with aria-invalid=\"true\" paints it red and that wins over focus.",
        "A password's Show is an InputGroupButton the app wires: it flips the input's type and its own words together. Its name follows the word it shows (Show password, Hide password), with no aria-pressed: the name says the state.",
      ],
      keyboard: [{ keys: "Tab", action: "Moves into the input, then to a button in the addon" }],
    },
    desktop: {
      status: "ready",
      base: "The same box as web at desktop density",
      import: "import { InputGroup, InputGroupInput } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "ready",
      base: "A View drawn with the same spec through Uniwind; the box cannot ask its TextInput for its state (no `:has()`), so it takes `invalid`, `disabled` and `readOnly` (from its Field when it has none) and learns the input's focus from InputGroupInput",
      import: "import { InputGroup, InputGroupInput, InputGroupText, InputGroupAddon, InputGroupButton } from \"@antfabric/ui-react-native\"",
      notes: [
        "The phone has one field size: 48pt at least, with the gap and inset the phone's field always had. The input's events are React Native's: `onChangeText`, `onSubmitEditing`, `onFocus`, `onBlur`.",
        "The addon's button is a Button: its name is `aria-label` or its words.",
      ],
    },
  },
  a11y: {
    role: "group",
    notes: [
      "The box is not a group or a landmark: the input inside is the one thing a screen reader moves to. Name it with a FieldLabel, or aria-label on the input.",
      "A prefix and an icon are decorative: the label already says what the field is.",
    ],
  },
  examples: [
    { name: "Prefix", props: { children: inputGroupScenes({ placeholder: "launch-plan", prefix: "#" }) }, width: 360 },
    { name: "Leading icon", props: { children: inputGroupScenes({ leadingIcon: "mail", placeholder: "name@company.com", type: "email" }) }, width: 360 },
    { name: "Password with Show", props: { children: inputGroupScenes({ type: "password", value: "Demo-Pass-1!", reveal: true }) }, width: 360 },
    { name: "Focused", props: { focused: true, children: inputGroupScenes({ value: "launch-plan", prefix: "#" }) }, width: 360 },
    { name: "Toolbar size", props: { size: "sm", children: inputGroupScenes({ placeholder: "Rename section" }) }, width: 240 },
  ],
  matrix: [{ prop: "size" }],
  edgeCases: [
    {
      title: "Right-to-left",
      platforms: ["web", "desktop"],
      handling: "The icon and the prefix sit at the start edge and the addon at the end. The input sets dir=\"auto\", so an Arabic or Hebrew value aligns right inside an English interface.",
    },
  ],
  related: ["input", "field", "button", "icon-button"],
};

export default docs;
