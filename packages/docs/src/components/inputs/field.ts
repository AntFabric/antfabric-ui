import { iconButtonScene } from "../../samples";
import type { ComponentDocs, Example, Scene } from "../../types";
import { checkboxField, radioGroupProps, switchField } from "../../choice-scenes";
import { TEXT_FIELD_REST as REST, formFieldProps, inputGroupScenes, textFieldProps, type FormFieldScene, type TextFieldScene } from "../../field-scenes";

/** A text field's composition over what 1.2's text field drew at rest (`TEXT_FIELD_REST`): an example, a matrix row and a flow frame are written over it. */
const text = (p: TextFieldScene = {}): Record<string, unknown> => textFieldProps({ ...REST, ...p });
/** A text field's box as the control inside a Field around it: the input group alone (no Field of its own, no channel prefix or helper), so the Field's label, description and wiring are the only ones. */
const control = (p: TextFieldScene = {}): Scene => ({
  el: "component",
  use: "input-group.root",
  ...(p.invalid ? { props: { invalid: true } } : {}),
  children: inputGroupScenes(p),
});

/** What 1.2's FormField showed before an example said anything: its label and description, and an email field. */
const FORM: FormFieldScene = {
  label: "Billing contact",
  description: "We send invoices and renewal notices here.",
  control: control({ placeholder: "name@company.com", type: "email", autoComplete: "email", value: "" }),
};
const form = (p: Partial<FormFieldScene> = {}): Record<string, unknown> => formFieldProps({ ...FORM, ...p });

const scene = (use: string, props: Record<string, unknown>): Scene => ({ el: "component", use, props });

const COPY: Scene = iconButtonScene({ icon: "copy", label: "Copy invite link", size: "sm" });

const textExamples: Example[] = [
  { name: "Password with Show", description: "type password and a Show button in the addon: the characters stay hidden until Show is pressed.", props: text({ label: "Password", type: "password", value: "Demo-Pass-1!", autoComplete: "current-password", reveal: true }) },
  { name: "Channel name", props: text(), width: 360 },
  { name: "Focused", props: text({ value: "launch-plan", focused: true, helper: "It will be created as #launch-plan." }), width: 360 },
  { name: "Invalid", props: text({ value: "release-train", invalid: true, error: "#release-train already exists. Pick another name." }), width: 360 },
  {
    name: "Invalid while focused",
    description: "Invalid wins over focus: the edge stays red and thickens to 2px.",
    props: text({ value: "release-train", invalid: true, focused: true, error: "#release-train already exists. Pick another name." }),
    width: 360,
  },
  { name: "With counter", props: text({ label: "Topic", prefix: "", placeholder: "What is happening here right now", value: "Code freeze Friday — merge by Thursday 6pm", helper: "", maxLength: 250 }), width: 360 },
  { name: "Required, with icon", props: text({ label: "Invite by email", prefix: "", leadingIcon: "mail", placeholder: "name@company.com", required: true, helper: "They get a link to join #platform-eng." }), width: 360 },
  {
    name: "Read-only with Copy",
    props: text({ label: "Invite link", prefix: "", placeholder: "", leadingIcon: "link", value: "antfabric.app/join/platform-eng", readOnly: true, helper: "Anyone in your organisation with this link can join.", trailing: [COPY] }),
    width: 360,
  },
  { name: "Disabled", props: text({ value: "design-crit", disabled: true, helper: "Only a channel owner or admin can change these." }), width: 360 },
  { name: "Toolbar size", props: text({ label: "Section name", prefix: "", placeholder: "Rename section", helper: "", size: "sm" }), platforms: ["web", "desktop"], width: 240 },
];


const formExamples: Example[] = [
  { name: "Text field", props: form(), width: 360 },
  { name: "Billing contact", description: "The field as it rests: a label, a description and an email field.", props: form(), width: 360 },
  { name: "Required", props: form({ required: true }), width: 360 },
  {
    name: "With an error",
    props: form({ required: true, error: "Enter an address like name@company.com.", control: control({ type: "email", value: "priya.raman@", invalid: false }) }),
    width: 360,
  },
  {
    name: "Select",
    props: form({
      label: "Owner",
      description: "Only owners can change billing.",
      control: {
        el: "component",
        use: "select",
        props: { value: "priya" },
        children: [
          {
            el: "component",
            use: "select.trigger",
            props: { children: [{ el: "component", use: "select.value", props: { placeholder: "Choose an owner", children: ["Priya Raman", { el: "component", use: "select.itemDescription", props: { children: "@priya" } }] } }] },
          },
          {
            el: "component",
            use: "select.content",
            props: {
              children: [
                { el: "component", use: "select.item", props: { value: "priya", children: ["Priya Raman", { el: "component", use: "select.itemDescription", props: { children: "@priya" } }] } },
                { el: "component", use: "select.item", props: { value: "tomas", children: ["Tomás Herrera", { el: "component", use: "select.itemDescription", props: { children: "@tomas" } }] } },
              ],
            },
          },
        ],
      },
    }),
    width: 360,
  },
  {
    name: "Radio group",
    props: form({
      label: "Notify me about",
      control: scene(
        "radio-group",
        radioGroupProps({
          options: [
            { key: "all", label: "All messages" },
            { key: "mentions", label: "Mentions only" },
            { key: "none", label: "Nothing" },
          ],
          value: "mentions",
        }),
      ),
    }),
    width: 360,
  },
  { name: "Switch", props: form({ label: "Sound", description: "Plays when a message in a channel you follow arrives.", hideLabel: true, control: switchField({ label: "Notification sound" }, { checked: true }) }), width: 360 },
  {
    name: "Switch, required and refused",
    description: "The switch takes the field's aria-required and aria-invalid, and the error follows its name.",
    props: form({ label: "Share recordings with Fabric", required: true, error: "Turn this on to share #platform-eng's recordings with Fabric.", control: scene("switch", { checked: false }) }),
    width: 360,
  },
  {
    name: "Label hidden",
    description: "The label is still the control's name; a heading above asks the question.",
    props: form({ hideLabel: true, description: "", control: scene("search-field", { placeholder: "Search people", value: "" }) }),
    width: 360,
  },
];

/** A control that carries its words beside it: a horizontal field of the control, then the label and the description (or the other way, for a switch). */
const asProps = (s: Scene): Record<string, unknown> => ({ ...s.props, children: s.children });
const rowExamples: Example[] = [
  { name: "Checkbox row", description: "A horizontal field: the box, then a column of the label and the description. Pressing the label ticks the box.", props: asProps(checkboxField({ label: "Private channel", description: "Only members can find this channel." }, { defaultChecked: true })), width: 320 },
  { name: "Switch row", description: "The label first and the track at the end, centred on the row.", props: asProps(switchField({ label: "Notification sound", description: "Plays when a message in a channel you follow arrives." }, { defaultChecked: true })), width: 320 },
];

const FLOW_FRAME = { label: "Name", required: true, value: "", placeholder: "launch-plan", prefix: "#", helper: "Lower case, no spaces. We will tidy it for you." } satisfies TextFieldScene;

const docs: ComponentDocs = {
  id: "field",
  name: "Field",
  category: "inputs",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "The label, the description and the error around one control, and the wiring that makes them true for a screen reader: the label is a real label for the control, the description, the error and the counter are what it is described by, and an error marks it invalid and is announced once. An InputGroup, a Select, a SearchField, a Checkbox, a Switch or a RadioGroup inside it reads what it needs. It is 1.2's FormField, and the text 1.2's TextField drew around its box, as parts.",
  props: {},
  parts: {
    root: {
      slot: "field",
      element: "div",
      description: "The column that holds the parts and the control, one gap apart. A Field inside a Field is a plain column: what is inside takes the outer field's wiring.",
      required: true,
      props: {
        children: {
          type: "node",
          sample: text().children,
          required: true,
          description: "The parts and the control, in order: a FieldHeader, the control (an InputGroup, a Select, a Switch), a FieldDescription or a FieldError, a FieldCounter.",
        },
        invalid: {
          type: "boolean",
          description: "Marks the control aria-invalid, and an InputGroup paints its edge red. Left out, a field that draws a FieldError is invalid.",
        },
        required: {
          type: "boolean",
          default: false,
          description: "Marks the control aria-required (the pill is a FieldTag, drawn where you put it).",
        },
        orientation: {
          type: "enum",
          options: ["vertical", "horizontal"],
          default: "vertical",
          description: "vertical is the column of the label, the control, the description and the error. horizontal is a row for a control that carries its words beside it (a checkbox, a switch, a radio): the control and a FieldContent of the label and the description, at least a target tall. A horizontal field is the control's own row, with its own ids and its own wiring, even inside another Field; on the phone pressing its words presses the control.",
        },
        disabled: {
          type: "boolean",
          default: false,
          description: "The label goes faint. Disable the control itself too: the field does not reach into it.",
        },
        className: {
          type: "string",
          description: "Classes over the column, merged over its own.",
        },
      },
    },
    header: {
      slot: "field-header",
      element: "div",
      description: "The row of the label and its tag.",
      props: {
        children: { type: "node", required: true, description: "A FieldLabel, and a FieldTag at its end." },
        hideLabel: { type: "boolean", default: false, description: "Keep the label for screen readers but do not draw it, when a heading above already asks the question. The tag goes with it." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    label: {
      slot: "field-label",
      element: "label",
      primitive: "radix-ui#Label.Root",
      description: "The field's name: a real <label for> the control inside, built on Label. A press on it focuses (or toggles) the control.",
      required: true,
      props: {
        children: { type: "node", sample: "Channel name", required: true, description: "The words." },
        htmlFor: { type: "string", platforms: ["web", "desktop"], description: "The id of the control it names. Inside a Field it is the field's." },
        className: { type: "string", description: "Classes over the label, merged over its own." },
      },
    },
    tag: {
      slot: "field-tag",
      element: "span",
      description: "The pill beside the label: Required, Optional, Beta.",
      props: {
        children: { type: "node", description: "The word. Left out, it says Required and is hidden from screen readers: aria-required already says it." },
        className: { type: "string", description: "Classes over the pill, merged over its own." },
      },
    },
    description: {
      slot: "field-description",
      element: "p",
      description: "The helper line under the control: one clause that says what to enter or why. Read after the control's name.",
      props: {
        children: { type: "node", sample: "Lower case, no spaces. We will tidy it for you.", required: true, description: "The words." },
        className: { type: "string", description: "Classes over the line, merged over its own." },
      },
    },
    error: {
      slot: "field-error",
      element: "div",
      description: "What is wrong, with its icon. It marks the field invalid and is announced once, politely, when it arrives.",
      props: {
        children: { type: "node", sample: "#release-train already exists. Pick another name.", required: true, description: "What is wrong and how to fix it, as a sentence." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    content: {
      slot: "field-content",
      element: "div",
      description: "A horizontal field's column of the label and the description, beside the control: it takes the row's remaining width, the two lines 2px apart.",
      props: {
        children: { type: "node", required: true, description: "A FieldLabel, then a FieldDescription." },
        className: { type: "string", description: "Classes over the column, merged over its own." },
      },
    },
    footer: {
      slot: "field-footer",
      element: "div",
      description: "The row under a control: the description or the error takes the width, the counter sits at the end.",
      props: {
        children: { type: "node", required: true, description: "The FieldDescription or the FieldError, and the FieldCounter." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    counter: {
      slot: "field-counter",
      element: "span",
      description: "The characters typed against the limit, with tabular figures. Part of the control's description, not a live region.",
      props: {
        current: { type: "number", sample: 42, required: true, description: "How many characters are typed." },
        max: { type: "number", sample: 250, required: true, description: "The limit. Cap the input with its own maxLength." },
        className: { type: "string", description: "Classes over the count, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div> with a <label for> (Radix Label) over the control, a description and an error; a context carries the control's id, the ids of the parts that are drawn (for aria-describedby), invalid and required to whichever control is inside; the error is announced through the page's polite live region",
      import: "import { Field, FieldHeader, FieldLabel, FieldTag, FieldContent, FieldDescription, FieldError, FieldFooter, FieldCounter } from \"@antfabric/ui-react\"",
      notes: [
        "A control inside reads the field with useFormField(); a product's own control can too, to take the same wiring.",
        "A control that is not a native field (a Select's trigger, a RadioGroup) is named with aria-labelledby pointing at the label; an InputGroupInput and a SearchField are named by the label's for.",
        "A Checkbox, a Switch and a RadioGroupItem carry no words of their own: a horizontal Field is their row, the label beside the box (the track at the end for a switch), pressing it presses the control. aria-invalid and aria-required are set on every control that supports them.",
        "The field finds the description, the error and the counter it draws in its children, and in the parts themselves once mounted, so a part inside a wrapper component is still wired.",
      ],
      keyboard: [{ keys: "Tab", action: "Moves into the control; the label, the description and the error are not tab stops" }],
    },
    desktop: {
      status: "ready",
      base: "The same field as web",
      import: "import { Field, FieldLabel } from \"@antfabric/ui-react\"",
      notes: ["The label is a real label, so a click on it focuses a text field and presses a checkbox, as in the browser."],
    },
    mobile: {
      status: "ready",
      base: "Views and Texts drawn with the same spec through Uniwind; a context carries the field's label (the name of a control that has none of its own) and one hint (the description, the error and \"Required\") to the control inside, which reads them as its accessibility label and hint; an error is announced with announceForAccessibility because iOS has no live regions",
      import: "import { Field, FieldHeader, FieldLabel, FieldTag, FieldContent, FieldDescription, FieldError, FieldFooter, FieldCounter } from \"@antfabric/ui-react-native\"",
      notes: [
        "The phone has no `for`, `aria-invalid` or `aria-required`: the hint is how a screen reader hears the description, the error and \"Required\", after the name.",
        "The label and the messages scale with the person's text size, up to 2x. The error fades in with React Native's Animated, not a class.",
      ],
    },
  },
  a11y: {
    role: "group",
    label: "{label}",
    notes: [
      "The label is a real <label for> pointing at the control.",
      "The description, the error and the counter are the control's aria-describedby, so they are read after its name when it takes focus. The field itself is not a landmark or a group: the control inside is the one thing a screen reader moves to.",
      "An error is announced once, politely, when it arrives, and the control is marked aria-invalid while it shows. Nothing is announced on each keystroke; near a character limit, the characters left are announced once typing pauses.",
      "Required is aria-required on the control; the visible pill is hidden from screen readers so it is not read twice. Inside a horizontal field the control takes its own row's wiring, not the outer field's.",
    ],
  },
  examples: [...textExamples, ...formExamples, ...rowExamples],
  states: [],
  matrix: [
    {
      prop: "size",
      cases: [
        { name: "lg", props: text({ size: "lg" }) },
        { name: "sm", props: text({ size: "sm" }) },
      ],
    },
    {
      prop: "invalid",
      cases: [
        { name: "false", props: text({ invalid: false }) },
        { name: "true", props: text({ invalid: true }) },
      ],
    },
    {
      prop: "readOnly",
      cases: [
        { name: "false", props: text({ readOnly: false }) },
        { name: "true", props: text({ readOnly: true }) },
      ],
    },
    {
      prop: "required",
      cases: [
        { name: "false", props: form({ required: false }) },
        { name: "true", props: form({ required: true }) },
      ],
    },
    {
      prop: "hideLabel",
      cases: [
        { name: "false", props: form({ hideLabel: false }) },
        { name: "true", props: form({ hideLabel: true }) },
      ],
    },
  ],
  edgeCases: [
    {
      title: "The phone gets an error state",
      platforms: ["mobile"],
      handling: "Mobile's Input had no invalid look; forms printed a red line under it. Now the edge turns danger (2pt while focused), the message sits under the field with an icon, replaces the helper, and is announced once. A light warning haptic plays only when a submit is refused, never while typing.",
      example: {
        name: "Mobile invalid",
        props: text({ value: "release-train", invalid: true, error: "#release-train already exists. Pick another name." }),
        width: 340,
      },
    },
    {
      title: "A long value or a long error",
      platforms: ["web", "desktop", "mobile"],
      handling: "The value stays on one line and scrolls inside the box; it never wraps or grows the field. The label truncates with an ellipsis. The error wraps to as many lines as it needs: an error is never truncated, because the cut-off half is usually the instruction.",
      example: {
        name: "Long error",
        props: text({
          value: "platform-engineering-infrastructure-oncall-rotation-emea",
          invalid: true,
          error: "#platform-engineering-infrastructure-oncall-rotation-emea already exists in the Platform workspace. Pick another name, or ask to join the existing channel.",
        }),
        width: 280,
      },
    },
    {
      title: "At the character limit",
      platforms: ["web", "desktop", "mobile"],
      handling: "maxLength on the input stops the keystroke rather than explaining a truncation afterwards. A paste that overruns is cut at the limit and the counter announces \"Character limit reached\" once. The cap on the control matches the server's, so nothing is clamped silently on save.",
      example: {
        name: "At the limit",
        props: text({ label: "Section name", prefix: "", value: "Release train · Q4 hardening wk1", helper: "", maxLength: 32 }),
        width: 320,
      },
    },
    {
      title: "Read-only, not disabled",
      platforms: ["web", "desktop", "mobile"],
      handling: "Anything someone may need to read or copy is read-only: it stays in the tab order, is announced \"read only\", and can be selected and copied. Disabled is skipped by Tab and a screen reader may not read it at all. Either way the description says why it cannot be changed: a greyed box that cannot account for itself is a dead end.",
    },
    {
      title: "Validation timing",
      platforms: ["web", "desktop", "mobile"],
      handling: "Format errors appear on blur, never on the first keystroke; once shown, the error clears as soon as the value becomes valid. Server answers (a name already taken) come back after a round-trip and never clear what was typed. A save that fails offline keeps the value and says \"You're offline. Your changes are kept here.\"",
    },
    {
      title: "Right-to-left and mixed-direction values",
      platforms: ["web", "desktop", "mobile"],
      handling: "The prefix and the leading icon sit at the start edge, the addon and the counter at the end, the Required pill at the end of the header and the error's icon before its text. The input sets dir=\"auto\", so an Arabic or Hebrew value aligns right inside an English interface; an address, a number or a password stays left to right.",
    },
    {
      title: "IME composition",
      platforms: ["web", "desktop"],
      handling: "While a Japanese, Chinese or Korean IME is composing, Enter confirms the candidate and does not submit, and validation waits for compositionend: otherwise a half-composed word is judged and the form submits mid-word. The kit's isComposing(event) says it.",
    },
    {
      title: "A control with its own label",
      platforms: ["web", "desktop", "mobile"],
      handling: "A Checkbox or a Switch always has a name of its own, and keeps it: the field's label then names the field around it and the control adds nothing to it. An input given its own aria-label inside a field gets two names; give it none and let the field name it.",
    },
    {
      title: "A long label or a long error",
      platforms: ["web", "desktop", "mobile"],
      handling: "Both wrap to as many lines as they need. An error is never truncated: the cut-off half is usually the instruction. The Required pill keeps its width and the label gives way.",
      example: {
        name: "Long form error",
        props: form({
          label: "Where should we send the weekly summary of everything that happened in the workspace",
          error: "That address is already used by another workspace. Use a different address, or ask the owner of that workspace to remove it first.",
          control: control({ type: "email", value: "priya.raman@antfabric.app" }),
        }),
        width: 300,
      },
    },
    {
      title: "An error that arrives while the control has focus",
      platforms: ["web", "desktop", "mobile"],
      handling: "It is announced once through the page's polite region and the control is marked invalid. Focus does not move: a validation message must not take the cursor away from the field being fixed. A form that refuses a submit moves focus to the first invalid control itself.",
    },
  ],
  related: ["input", "input-group", "label", "select", "search-field", "checkbox", "switch", "radio-group"],
  flows: [
    {
      id: "name-a-channel",
      title: "Name a channel, and hear what's wrong before you send",
      description: "The field holds no rules of its own. The screen checks the value it is given and passes back invalid and the sentence to show; the field only decides how that looks.",
      platforms: ["web", "desktop", "mobile"],
      width: 360,
      steps: [
        {
          kind: "data",
          title: "The name lives in the dialog's store form",
          detail: "New channel derives the slug and the clash check from chForm.name and the channels the store already knows, on every render. No request is made to check a name.",
          code: "const slug = chSlug(f.name)  ·  const taken = !!slug && !!s.channelInfo[slug]",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "Channel Settings starts from the server's values",
          detail: "The form is seeded once from the channel query and compared against that baseline, so only a real change can be saved.",
          code: "setBaseline(serverForm); setForm(serverForm)  // <InputGroupInput defaultValue={form.name} />",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "Existing names come from the channels query",
          detail: "The New channel route checks the slug against the channel list already in cache, as the desktop does with its store.",
          code: "const { data: channels } = useSuspenseQuery(channelsQuery)  ·  const taken = channels.some((c) => c.name === slug)",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "The field is focused",
          detail: "A click, Tab or autofocus when the dialog opens. The 2px grey edge fades in.",
        },
        {
          kind: "trigger",
          title: "Someone types",
          detail: "release train in New channel.",
        },
        {
          kind: "event",
          title: "onChange(event) fires on every keystroke",
          code: "onChange={(e) => setName(e.target.value)}  // 'release train'",
        },
        {
          kind: "state",
          title: "The slug is checked as you type",
          detail: "Create channel stays disabled while there is no slug or it is taken, so the clash shows before the click, not as a toast after it.",
          code: "taken ? `#${slug} already exists. Pick another name.` : slug ? `It will be created as #${slug}.` : 'Lower case, no spaces. We will tidy it for you.'",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "Save finds the problem",
          detail: "The phone checks on Save, not per keystroke. Today the sentence appears once, under the Privacy section; this spec moves it under the field it is about.",
          code: "const problem = settingsFormError(form)  // 'A channel needs a name.'",
          platforms: ["mobile"],
        },
        {
          kind: "motion",
          title: "The error fades in under the field",
          detail: "It takes the helper's place and the edge turns red. Invalid wins over focus, so the edge stays red while it's being fixed. Today the desktop shows the clash as the hint line in grey; this spec paints it as the error.",
          enter: "fade",
        },
        {
          kind: "result",
          title: "The field says what's wrong and how to fix it",
          detail: "Typing launch-plan clears it and the helper says It will be created as #launch-plan.",
        },
      ],
      replay: [
        { step: 0, hold: 1200, platforms: ["desktop"], props: text({ ...FLOW_FRAME }) },
        { step: 2, hold: 1200, platforms: ["web"], props: text({ ...FLOW_FRAME }) },
        { step: 3, hold: 1000, platforms: ["web", "desktop"], props: text({ ...FLOW_FRAME, focused: true }) },
        { step: 8, hold: 2000, platforms: ["web", "desktop"], props: text({ ...FLOW_FRAME, value: "release train", helper: "", focused: true, invalid: true, error: "#release-train already exists. Pick another name." }) },
        { step: 9, hold: 1800, platforms: ["web", "desktop"], props: text({ ...FLOW_FRAME, value: "launch-plan", helper: "It will be created as #launch-plan.", focused: true }) },
        { step: 1, hold: 1200, platforms: ["mobile"], props: text({ label: "Name", value: "design-crit", placeholder: "channel-name", prefix: "", helper: "" }) },
        { step: 3, hold: 1000, platforms: ["mobile"], props: text({ label: "Name", value: "design-crit", placeholder: "channel-name", prefix: "", helper: "", focused: true }) },
        { step: 8, hold: 2000, platforms: ["mobile"], props: text({ label: "Name", value: "", placeholder: "channel-name", prefix: "", helper: "", focused: true, invalid: true, error: "A channel needs a name." }) },
        { step: 9, hold: 1800, platforms: ["mobile"], props: text({ label: "Name", value: "design-review", placeholder: "channel-name", prefix: "", helper: "", focused: true }) },
      ],
    },
  ],
};

export default docs;
