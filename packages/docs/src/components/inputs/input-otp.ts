import type { ComponentDocs, Scene } from "../../types";

/*
 * Both kits draw InputOtp from its parts (docs schema v2). The web is `input-otp`'s one hidden input with cells drawn from it; the phone is one
 * hidden TextInput over drawn cells. The scenes compose the parts as an app writes them: groups of cells with a dash between.
 */

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `input-otp.${name}`, props, ...(children ? { children } : {}) });
const slots = (from: number, count: number): Scene[] => Array.from({ length: count }, (_, i) => part("slot", { index: from + i }));

/** A code of `groups` groups of `size` cells, a dash between the groups. */
function code(size: number, groups = 1): Scene[] {
  return Array.from({ length: groups }, (_, g) => [...(g ? [part("separator")] : []), part("group", {}, slots(g * size, size))]).flat();
}

/** The sign-in screen's code: two groups of three cells, a dash between. */
const signIn = (groups: Scene[] = code(3, 2)): Scene[] => groups;

const DIGITS = "^\\d+$";
const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "input-otp",
  name: "Input OTP",
  category: "inputs",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "A code typed one character a cell: the six digits a sign-in sends to a phone, a recovery code. One real input holds the code, so typing, paste, a password manager's or the SMS suggestion's fill and a screen reader all work as on any field; the cells are drawn from it, the next one to type has the selected edge and a caret, and a pattern refuses a character that does not belong. Composed from InputOtpGroup, InputOtpSlot and InputOtpSeparator. On the web it is the input-otp library; on the phone a hidden TextInput over the cells.",
  props: {},
  parts: {
    root: {
      slot: "input-otp",
      element: "div",
      primitive: "input-otp#OTPInput",
      required: true,
      description: "The code: it holds the one hidden input and draws its parts around it. Every prop of an <input> passes through to it (on the web); the id a Label points at and the accessible name land on it.",
      props: {
        children: {
          type: "node",
          required: true,
          description: "The cells: InputOtpGroups of InputOtpSlots, with an InputOtpSeparator between groups.",
          sample: signIn(),
        },
        maxLength: { type: "number", required: true, sample: 6, description: "How many characters the code has: the number of InputOtpSlots drawn." },
        value: { type: "string", default: "", sample: "428", description: "The code typed so far. Left out, the field holds its own." },
        pattern: { type: "string", sample: DIGITS, description: "A regular expression the typed or pasted code must match as a whole: \"^\\\\d+$\" for digits only. A character it refuses is dropped, and a paste that does not match is ignored." },
        inputMode: {
          type: "enum",
          options: ["numeric", "text", "tel", "decimal", "email", "search", "url", "none"],
          default: "numeric",
          description: "Which keyboard a touch screen shows. A code with letters is \"text\".",
        },
        autoComplete: { type: "string", default: "one-time-code", description: "What a password manager or the phone's SMS suggestion fills in." },
        autoFocus: { type: "boolean", default: false, description: "Takes focus when it first appears. Use it on a screen whose only job is the code." },
        disabled: { type: "boolean", default: false },
        invalid: { type: "boolean", default: false, description: "The danger edge on every cell, and aria-invalid. Inside a Field with an error it is on already." },
        name: { type: "string", platforms: web, description: "The name a form posts the code under." },
        id: { type: "string", platforms: web, description: "The id a <Label htmlFor> points at. Inside a Field it is the field's." },
        "aria-label": { type: "string", sample: "Sign-in code", description: "The accessible name when no Label names the code." },
        className: { type: "string", description: "Classes over the row of cells, merged over its own." },
        onValueChange: { type: "event", args: "value: string", changes: "value", description: "A character was typed, deleted or pasted: the code as it is now." },
        onComplete: { type: "event", args: "value: string", description: "The last cell was filled: the whole code. Verify it here; the field does not." },
      },
    },
    group: {
      slot: "input-otp-group",
      element: "div",
      description: "Cells side by side: a code of six is two groups of three, or one of six.",
      props: {
        children: { type: "node", description: "The group's InputOtpSlots." },
        className: { type: "string" },
      },
    },
    slot: {
      slot: "input-otp-slot",
      element: "div",
      required: true,
      description: "One cell, 44pt tall and 40 wide, in an Input's box: the character centred. The next cell to be typed has the selected edge and, while empty, a caret; a filled code marks its last cell. Every cell of an invalid code has the danger edge.",
      props: {
        index: { type: "number", required: true, description: "Which character of the code this cell shows, from 0." },
        className: { type: "string" },
      },
    },
    separator: {
      slot: "input-otp-separator",
      element: "div",
      description: "The dash between two groups. Decorative: a screen reader reads the code, not the dash.",
      props: { className: { type: "string" } },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "The input-otp library (packages/react/src/primitives/input-otp.ts is the one seam over it) drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/input-otp.ts): one hidden <input> that holds the code, and cells drawn from its state",
      import: "import { InputOtp, InputOtpGroup, InputOtpSeparator, InputOtpSlot, Label } from \"@antfabric/ui-react\"",
      notes: [
        "Compose it: <InputOtp maxLength={6} value onValueChange onComplete> holds <InputOtpGroup>s of <InputOtpSlot index>es, with an <InputOtpSeparator> between. Name it with a <Label htmlFor> pointing at its id, or aria-label: either lands on the hidden input.",
        "Typing fills the cells in order, Backspace empties the last, the arrow keys and a click move the caret, and a paste fills as many cells as it has characters (after the pattern is applied).",
        "onComplete fires once, when the last cell is filled. It is the app's cue to verify the code: while it does, disable the field or show a Spinner beside it.",
        "autoComplete is one-time-code, so a browser or a password manager offers the code from a text message or an authenticator; the field does not move focus away when that fills it.",
        "The cells are drawn, not inputs: a screen reader reads one field holding the code. A code of digits only sets pattern and the numeric keyboard (inputMode, the default).",
      ],
      keyboard: [
        { keys: "0–9 / A–Z", action: "Fills the next cell (what the pattern allows)" },
        { keys: "Backspace", action: "Empties the last filled cell" },
        { keys: "ArrowLeft / ArrowRight", action: "Moves the caret between cells" },
        { keys: "Ctrl/Cmd + V", action: "Pastes a code across the cells" },
        { keys: "Tab", action: "Moves on to the next control" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as the web",
      import: "import { InputOtp, InputOtpGroup, InputOtpSeparator, InputOtpSlot, Label } from \"@antfabric/ui-react\"",
      notes: [
        "A code from an authenticator app is pasted: paste fills every cell at once and fires onComplete.",
        "The hidden input covers the cells, so a click anywhere on them focuses the field.",
      ],
      keyboard: [
        { keys: "Backspace", action: "Empties the last filled cell" },
        { keys: "Ctrl/Cmd + V", action: "Pastes a code across the cells" },
      ],
    },
    mobile: {
      status: "ready",
      base: "An accessible build of its own (packages/react-native/src/components/inputs/input-otp.tsx): one hidden TextInput over the cells, drawn with Uniwind from the shared spec and `inputOtpSheet` (packages/core/src/variants/inputs/input-otp.ts)",
      import: "import { InputOtp, InputOtpGroup, InputOtpSeparator, InputOtpSlot } from \"@antfabric/ui-react-native\"",
      notes: [
        "One TextInput holds the code, laid over the cells, so a tap anywhere on them opens the keyboard, and the screen reader finds one field with the accessibilityLabel (aria-label, or the Field's label) and the typed code as its value.",
        "The keyboard is the number pad by default (inputMode), and on iOS and Android the text message's code is offered above it (textContentType oneTimeCode, autoComplete one-time-code).",
        "The cells are not focusable: the field is. The cell the next character goes in has the selected edge and a caret while the field has focus.",
        "A pattern refuses a character that does not belong, the code stays as it was; a paste of a whole code fills every cell and fires onComplete.",
      ],
      gestures: [
        { gesture: "Tap the cells", action: "Focuses the field and opens the keyboard" },
        { gesture: "Long-press, Paste", action: "Pastes a code across the cells" },
      ],
    },
  },
  a11y: {
    role: "textbox",
    label: "{Label htmlFor || aria-label || Field label}",
    notes: [
      "One field, not six: the hidden input is the textbox, named by the Label or aria-label and read with the code typed so far. The cells are drawn text a screen reader does not visit, and the separator is hidden from it.",
      "autoComplete is one-time-code and the keyboard is numeric by default, so the code can be filled from a message or an authenticator without typing.",
      "Inside a Field, the field's label, description, error, aria-invalid and aria-required land on the input.",
      "Selecting the cells with a pointer moves the caret in the one input, as WCAG 2.5.3 (label in name) and 3.3.7 (redundant entry, a code can be pasted) want.",
    ],
  },
  examples: [
    {
      name: "Sign-in code",
      props: {},
      width: 320,
    },
    {
      name: "Empty",
      props: { value: "", children: signIn() },
      width: 320,
    },
    {
      name: "Complete",
      props: { value: "428193", children: signIn() },
      width: 320,
    },
    {
      name: "One group of four",
      description: "A short code, as a card's four-digit PIN: one group, no dash.",
      props: { maxLength: 4, value: "42", children: signIn(code(4)) },
      width: 240,
    },
    {
      name: "Invalid",
      props: { value: "428193", invalid: true, children: signIn() },
      width: 320,
    },
    {
      name: "Disabled while it verifies",
      props: { value: "428193", disabled: true, children: signIn() },
      width: 320,
    },
  ],
  matrix: [
    {
      prop: "invalid",
      cases: [
        { name: "valid", props: { value: "4281", children: signIn() } },
        { name: "invalid", props: { value: "4281", invalid: true, children: signIn() } },
      ],
    },
  ],
  states: ["focus", "disabled"],
  edgeCases: [
    {
      title: "A code pasted whole",
      platforms: ["web", "desktop", "mobile"],
      handling: "A paste fills every cell it has a character for, after the pattern is applied; a paste longer than the code is cut to maxLength, and one the pattern refuses is ignored. onComplete fires when it filled the last cell.",
    },
    {
      title: "The code fills in from a text message or an authenticator",
      platforms: ["web", "desktop", "mobile"],
      handling: "autoComplete is one-time-code (the phone: textContentType oneTimeCode too), so the browser or the keyboard offers the code and fills the one field at once. onValueChange and onComplete fire as they would for a paste.",
    },
    {
      title: "A wrong code",
      platforms: ["web", "desktop", "mobile"],
      handling: "The app marks the code invalid and says why in the Field's error (\"That code has expired. Send a new one.\"). The cells keep the code so a person can fix a digit instead of retyping it; typing replaces from the cursor.",
      example: { name: "Wrong code", props: { value: "428193", invalid: true, children: signIn() }, width: 320 },
    },
    {
      title: "Letters and digits",
      platforms: ["web", "desktop", "mobile"],
      handling: "A recovery code of letters and digits sets inputMode to text and a pattern of ^[a-zA-Z0-9]+$ (or none). The cells show the characters as typed; the library never changes their case.",
    },
    {
      title: "Screen reader and text scaled to 130%",
      platforms: ["mobile"],
      handling: "The cells' type scales to the control's cap, so a six-digit code still fits a 320pt screen; the one field is read with its label and the typed code, and the separator is hidden.",
    },
  ],
  related: ["input", "field", "label", "button"],
  flows: [
    {
      id: "verify-a-sign-in",
      title: "Confirm a sign-in with the code sent by text",
      description: "After the password, the screen asks for the six digits sent to the person's phone. The cells fill as they type or paste, and the last digit confirms.",
      platforms: ["web", "desktop", "mobile"],
      width: 320,
      steps: [
        {
          kind: "data",
          title: "The service sent a six-digit code",
          detail: "The screen knows how many digits to ask for, and which phone the code went to (its last digits are said above the field).",
          code: "<InputOtp maxLength={6} pattern={REGEXP_ONLY_DIGITS} onComplete={verify}>",
          lane: "system",
        },
        {
          kind: "trigger",
          title: "The code is typed or pasted",
          detail: "The next cell has the selected edge and a caret; the number pad is up on the phone; the message's code is offered above the keyboard.",
        },
        {
          kind: "event",
          title: "onValueChange(value) fires for every character",
          code: "onValueChange?.(\"4281\")",
        },
        {
          kind: "event",
          title: "onComplete(value) fires on the sixth",
          code: "onComplete?.(\"428193\")",
        },
        {
          kind: "state",
          title: "The app verifies, with the field disabled",
          detail: "The cells keep the code and fade while the request runs, so the person sees what was sent.",
          code: "disabled={verifying}",
        },
        {
          kind: "result",
          title: "The next screen, or the cells say it was wrong",
          detail: "A wrong code leaves the cells filled and marked invalid with the reason in the Field's error.",
        },
      ],
      replay: [
        { step: 0, hold: 1300, props: { value: "", children: signIn() } },
        { step: 1, hold: 1200, props: { value: "428", children: signIn() } },
        { step: 3, hold: 1200, props: { value: "428193", children: signIn() } },
        { step: 4, hold: 1400, props: { value: "428193", disabled: true, children: signIn() } },
        { step: 5, hold: 1800, props: { value: "428193", invalid: true, children: signIn() } },
      ],
    },
  ],
};

export default docs;
