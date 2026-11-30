import type { ComponentDocs, Scene } from "../../types";

/*
 * Both kits draw DatePicker from its parts (docs schema v2). The web is Popover around a Calendar; the phone is Select's hosted bottom sheet with the
 * Calendar in it. The scenes below compose the parts as an app writes them: a trigger showing the picked day, and a panel holding the presets and
 * the calendar. The stage pins today at 27 November 2026, so every date below is the same on every day it is drawn.
 */

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `date-picker.${name}`, props, ...(children ? { children } : {}) });

interface Preset {
  key: string;
  label: string;
  value: string;
}

interface Composition {
  /** A visible `Label` above the trigger, which names it. */
  label?: string;
  id?: string;
  placeholder?: string;
  trigger?: Record<string, unknown>;
  content?: Record<string, unknown>;
  presets?: Preset[];
}

/** The parts of one DatePicker, as the root's children: a Label, the trigger, and the panel with its presets (and its calendar, which the content draws). */
function compose({ label, id, placeholder, trigger = {}, content = {}, presets }: Composition = {}): Scene[] {
  const triggerScene = part("trigger", { ...(label && id ? { id } : {}), ...(label ? { "aria-label": label } : {}), ...(placeholder ? { placeholder } : {}), ...trigger });
  const contentScene = part("content", { ...(label ? { label } : {}), ...content }, presets ? [part("presets", { presets })] : undefined);
  const stack: Scene[] = label ? [{ el: "component", use: "label", props: { htmlFor: id, children: label } }, triggerScene, contentScene] : [triggerScene, contentScene];
  return [{ el: "view", style: { gap: "$space.xs", mobile: { gap: "$space.sm" } }, children: stack }];
}

/** The task drawer's due date. */
const dueDate = (over: Composition = {}) => compose({ label: "Due date", id: "date-picker-due", placeholder: "No due date", ...over });

/** The inbox's snooze: the days a message can come back on. */
const SNOOZE: Preset[] = [
  { key: "tomorrow", label: "Tomorrow", value: "2026-11-28" },
  { key: "monday", label: "Next Monday", value: "2026-11-30" },
  { key: "month", label: "In a month", value: "2026-12-27" },
];

const node = (description: string, extra: Record<string, unknown> = {}) => ({ type: "node" as const, description, ...extra });
const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "date-picker",
  name: "DatePicker",
  category: "inputs",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "Pick a day: a task's due date, a meeting's date, the day a snoozed message comes back. A field shows the picked day in the locale's words and opens a Calendar; a pick sets the value, closes the panel and gives focus back to the field. The value is an ISO date string (\"2026-12-04\"), \"\" while none is picked; min and max limit it, clearable adds a ✕, and presets (Tomorrow, Next Monday) are a row of buttons above the calendar. On web and desktop it is a Popover around the Calendar; on the phone it is Select's bottom sheet with the Calendar in it. A day and a time (the snooze's custom time) is not part of this version: pair it with a time field.",
  props: {},
  parts: {
    root: {
      slot: "date-picker",
      element: "Fragment",
      primitive: "radix-ui#Popover.Root",
      required: true,
      description: "Holds the picked day and the open state. On the web it draws nothing of its own (its parts do); on the phone it is a view the label, the trigger and, in place, the sheet sit in.",
      props: {
        children: node("The parts: a DatePickerTrigger and a DatePickerContent (holding DatePickerPresets, when there are some), and, for a field, the Label that names the trigger.", {
          required: true,
          sample: dueDate(),
        }),
        value: {
          type: "string",
          sample: "2026-12-04",
          description: "The picked day as an ISO date (\"2026-12-04\"), or \"\" while none is. Left out, the picker holds its own.",
        },
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The calendar (the phone: the sheet) is open. On in the catalogue so it is visible; left out, the picker opens and closes itself: the trigger toggles it, a pick, Escape or a press outside closes it.",
        },
        min: { type: "string", description: "The earliest day that can be picked, as an ISO date. Earlier days in the calendar, and presets before it, are disabled." },
        max: { type: "string", description: "The latest day that can be picked, as an ISO date." },
        clearable: { type: "boolean", default: false, description: "Draws a ✕ over the trigger's end while a day is picked; it sets the value to \"\" (and is named \"Clear date\", from strings)." },
        name: { type: "string", platforms: web, description: "The name a form posts the picked day under: a hidden input holding the ISO date (empty while none is picked)." },
        disabled: { type: "boolean", default: false },
        strings: { type: "object", description: "This picker's built-in text (the placeholder, the clear button's name, the phone sheet's close button) over the tree's and the English defaults." },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "A day was picked, a preset pressed, or the day cleared (\"\"): the new ISO date. Not called when the picked day is picked again.",
        },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "The calendar (the phone: the sheet) opened or closed: by the trigger, a pick, Escape, a press outside, the sheet's close button or Android's back button.",
        },
      },
    },
    trigger: {
      slot: "date-picker-trigger",
      element: "button",
      primitive: "radix-ui#Popover.Trigger",
      required: true,
      description: "The field: a calendar glyph and the picked day (\"27 Nov 2026\", in the locale), or the placeholder in the faint ink. On the web a <button> every prop of which passes through, aria-label and the id a Label points at landing on it; on the phone a button (the text field's 48pt box). The picked day is read after its name.",
      props: {
        placeholder: { type: "string", description: "What the field says while no day is picked. Default: the built-in \"Pick a date\". Say what the date is: \"No due date\"." },
        size: { type: "enum", options: ["sm", "md", "lg"], default: "md", platforms: web, description: "sm 32px toolbar · md 36px · lg 44px dialog field. The phone has one trigger, the text field's box." },
        invalid: { type: "boolean", default: false, description: "The danger edge, and aria-invalid. Inside a Field with an error it is on already." },
        id: { type: "string", platforms: web, description: "The id a <Label htmlFor> points at. Inside a Field it is the field's." },
        "aria-label": { type: "string", description: "The accessible name when no Label names the trigger; the picked day is added to it (\"Due date, 27 Nov 2026\")." },
        title: { type: "string", description: "Why a disabled picker is disabled: the one case a native tooltip is the right control (the phone: its accessibility hint)." },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    content: {
      slot: "date-picker-content",
      element: "div",
      primitive: "radix-ui#Popover.Content",
      required: true,
      description: "The open panel: its presets, then the Calendar on the picked day's month (else today's). On the web, a Popover's content in a portal (in place under AntFabricRoot portal={false}); focus moves into the calendar, onto the picked day. On the phone, the hosted sheet: a grabber, a close button, the label as its title, then the same.",
      props: {
        children: node("Anything above the calendar: a DatePickerPresets."),
        label: { type: "string", description: "The panel's accessible name (the field's); the phone's sheet title. Inside a Field on the phone it is the field's label." },
        side: { type: "enum", platforms: web, options: ["bottom", "top"], default: "bottom", description: "Where the panel opens. It flips to the other side when it would not fit there." },
        align: { type: "enum", platforms: web, options: ["start", "center", "end"], default: "start" },
        sideOffset: { type: "number", platforms: web, default: 6, description: "The gap between the trigger and the panel, in px." },
        weekStartsOn: { type: "number", options: [0, 1, 2, 3, 4, 5, 6], description: "The calendar's first day of the week, 0 (Sunday) to 6. Default: the locale's." },
        disabled: { type: "array", description: "Days that cannot be picked beyond min and max: a list of ISO dates, or in code a function asked about each day." },
        modifiers: { type: "object", description: "Days to mark in the calendar: named sets of ISO dates (or functions). marked draws a dot." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
    presets: {
      slot: "date-picker-presets",
      element: "div",
      description: "The row of preset buttons above the calendar: the days an app knows are common (Tomorrow, Next Monday). A press picks the day and closes the panel; a preset outside min and max is disabled.",
      props: {
        presets: {
          type: "array",
          required: true,
          sample: SNOOZE,
          description: "The buttons, in order: { key, label, value } with value an ISO date the app computes (\"tomorrow\" is a day the app knows, in its user's time zone).",
        },
        className: { type: "string" },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Popover (2.0) around the kit's Calendar, drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/date-picker.ts): a <button> trigger that says it opens a dialog, and a panel holding the calendar",
      import: "import { DatePicker, DatePickerContent, DatePickerPresets, DatePickerTrigger, Label } from \"@antfabric/ui-react\"",
      notes: [
        "Compose it: <DatePicker value onValueChange> holds a <DatePickerTrigger> and a <DatePickerContent> (with a <DatePickerPresets presets> in it for presets). Name the trigger with a <Label htmlFor> pointing at its id, or aria-label: either lands on the button, and the picked day is read after the name.",
        "A press on the trigger opens the panel and moves focus into the calendar, onto the picked day (else today). A pick sets the value, closes the panel and gives focus back to the trigger; Escape closes without a change.",
        "The value and every limit are ISO date strings; the trigger's words come from Intl in the tree's locale. Presets are days the app computes: the picker never decides what \"tomorrow\" is.",
        "The panel is portalled and positioned beside the trigger, flipping to the other side when it would not fit: a picker in a clipping container is not cut off.",
        "Typing a date into the field is not part of this version: the trigger is a button, so a person picks. A form that must accept typed dates keeps an Input beside it.",
      ],
      keyboard: [
        { keys: "Enter / Space / ArrowDown", action: "On the trigger: opens the panel and focuses the calendar's day" },
        { keys: "Arrow keys, Home / End, PageUp / PageDown", action: "In the calendar: move the focused day (see Calendar)" },
        { keys: "Enter / Space", action: "Picks the focused day (or presses the focused preset) and closes" },
        { keys: "Escape", action: "Closes and returns focus to the trigger" },
        { keys: "Tab", action: "Moves from the presets to the calendar; the panel is a popover, not a modal" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as the web — the kit's own calendar, never a native <input type=\"date\">; Escape closes the panel only, not the pane behind",
      import: "import { DatePicker, DatePickerContent, DatePickerPresets, DatePickerTrigger, Label } from \"@antfabric/ui-react\"",
      notes: ["The trigger is the same 36px field as a Select; the panel hangs from it, left-aligned."],
      keyboard: [
        { keys: "Arrow keys", action: "Move the focused day in the calendar" },
        { keys: "Enter", action: "Picks the focused day" },
        { keys: "Escape", action: "Closes and returns focus to the trigger — only the panel, not the pane behind" },
      ],
    },
    mobile: {
      status: "ready",
      base: "The same parts on Select's hosted bottom sheet (packages/react-native/src/primitives/select.tsx), drawn with Uniwind from the shared spec (the trigger) and `datePickerSheet` (the sheet, both in packages/core/src/variants/inputs/date-picker.ts): a button trigger, and a modal sheet with the presets and the Calendar",
      import: "import { DatePicker } from \"@antfabric/ui-react-native\"",
      notes: [
        "A 48pt trigger (the text field's box) opens a bottom sheet: a grabber, the label as its title, the presets, then the month grid with 44pt days. A tap on a day sets it and closes the sheet.",
        "With clearable and a day picked, a ✕ sits over the trigger's end (named \"Clear date\", with a larger touch area than its glyph).",
        "The sheet is modal to the screen reader: focus moves to its title, the screen behind is hidden, and a pick returns focus to the trigger.",
      ],
      gestures: [
        { gesture: "Tap the trigger", action: "Opens the sheet" },
        { gesture: "Tap a day or a preset", action: "Picks it and closes the sheet" },
        { gesture: "Tap the backdrop / the close button", action: "Closes without changing the value" },
        { gesture: "Android back", action: "Closes the sheet, not the screen" },
      ],
    },
  },
  a11y: {
    role: "button",
    label: "{Label htmlFor || aria-label || Field label}, {picked day}",
    notes: [
      "Web and desktop: the trigger is a button with aria-haspopup=dialog, aria-expanded and aria-controls (the panel, a dialog named by label). Its name is the label then the picked day (\"Due date, 27 Nov 2026\"), or the placeholder.",
      "In the panel the calendar is a grid of day buttons named by their full dates (see Calendar); focus lands on the picked day, and returns to the trigger on a pick or Escape.",
      "The ✕ is its own button named \"Clear date\", a sibling of the trigger (never inside it) and in the tab order after it.",
      "Phone: the trigger is a button that opens a modal sheet (accessibilityViewIsModal), valued by the picked day; the sheet closes by its close button, the screen reader's escape gesture, Android's back and a pick.",
      "Inside a Field with no name of its own, the field's label names the trigger, and it takes the field's description, error, aria-invalid and aria-required.",
    ],
  },
  examples: [
    { name: "Task due date", props: {}, width: 300 },
    { name: "Closed", props: { open: false }, width: 300 },
    { name: "Nothing picked", props: { value: "", open: false }, width: 300 },
    {
      name: "Meeting date",
      description: "A meeting cannot be set in the past: min is today, so earlier days are disabled.",
      props: { value: "2026-12-02", min: "2026-11-27", children: compose({ label: "Meeting date", id: "date-picker-meeting", placeholder: "Pick a day" }) },
      width: 300,
    },
    {
      name: "Snooze with presets",
      description: "The inbox's snooze: the common days are one press, any other day is in the calendar below them.",
      props: { value: "", min: "2026-11-27", children: compose({ label: "Snooze until", id: "date-picker-snooze", placeholder: "Pick a day", presets: SNOOZE }) },
      width: 360,
    },
    {
      name: "Clearable",
      description: "A task's due date can be taken off again: the ✕ clears the day.",
      props: { clearable: true, open: false },
      width: 300,
    },
    { name: "Invalid", props: { value: "", open: false, children: dueDate({ label: "Target date", id: "date-picker-target", placeholder: "Pick a target date", trigger: { invalid: true } }) }, width: 300 },
    {
      name: "Disabled, with reason",
      props: { open: false, disabled: true, children: dueDate({ id: "date-picker-locked", trigger: { title: "A closed task keeps its due date. Reopen it to change it." } }) },
      width: 300,
    },
  ],
  matrix: [
    {
      prop: "size",
      cases: (["sm", "md", "lg"] as const).map((size) => ({ name: size, props: { open: false, children: dueDate({ id: `date-picker-size-${size}`, trigger: { size } }) } })),
      platforms: web,
    },
    {
      prop: "clearable",
      cases: [
        { name: "off", props: { open: false, clearable: false } },
        { name: "on", props: { open: false, clearable: true } },
      ],
    },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "Near the bottom of the window",
      platforms: web,
      handling: "The panel is placed beside the trigger and flips to the other side when it does not fit there and there is more room on the other (collision handling); it also keeps inside the window as the page scrolls.",
    },
    {
      title: "The picked day is outside min and max",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value an app set (a due date from before min was raised) is shown as it is, and its day in the calendar is disabled: the picker does not change a value on its own. The app validates it and says why; a new day can be picked, or the day cleared.",
    },
    {
      title: "Not a real date",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value that is not an ISO day (\"tomorrow\", \"2026-02-31\") shows the placeholder rather than a wrong date, and the calendar opens on today's month.",
    },
    {
      title: "A preset the app computed for another time zone",
      platforms: ["web", "desktop", "mobile"],
      handling: "Presets carry days, never times, and the picker never reads the machine's zone except for today's outline. Compute \"tomorrow\" in the person's zone where the app knows it, and pass the ISO date.",
    },
    {
      title: "Screen reader and text scaled to 130%",
      platforms: ["mobile"],
      handling: "The sheet is modal: focus moves to its title, the screen behind is hidden from VoiceOver and TalkBack, and a pick returns focus to the trigger. The trigger grows past 48pt with the text, and the presets wrap onto more rows.",
    },
  ],
  related: ["calendar", "select", "combobox", "popover", "input", "label"],
  flows: [
    {
      id: "snooze-a-message",
      title: "Snooze a message until a day",
      description: "The inbox's snooze asks for a day: Tomorrow and Next Monday are one press, any other day is a click in the calendar. Picking sets the day and closes the panel.",
      platforms: ["web", "desktop", "mobile"],
      width: 360,
      steps: [
        {
          kind: "data",
          title: "The presets are days the app computes",
          detail: "Tomorrow and Next Monday are ISO dates in the person's time zone; min is today so a past day cannot be picked.",
          code: "<DatePickerPresets presets={[{ key: \"tomorrow\", label: \"Tomorrow\", value: addDays(today, 1) }]} />",
        },
        { kind: "trigger", title: "The Snooze until field is pressed", detail: "A click or tap, or Enter / Space / ↓ with it focused." },
        {
          kind: "state",
          title: "The panel opens on the calendar",
          detail: "Open is the picker's own state. Focus moves to today in the calendar (the phone: the sheet rises over a scrim).",
          code: "<DatePicker open={open} onOpenChange={setOpen}>  // or leave open out",
        },
        { kind: "trigger", title: "Next Monday is pressed", detail: "A click or tap, or Enter on the focused preset. Escape closes without a change." },
        { kind: "event", title: "onValueChange(value) fires and the panel closes", code: "onValueChange?.(\"2026-11-30\")" },
        { kind: "result", title: "The field reads 30 Nov 2026", detail: "Focus is back on the trigger; the app snoozes the message until that day." },
      ],
      replay: [
        { step: 0, hold: 1300, props: { open: false, value: "", min: "2026-11-27", children: compose({ label: "Snooze until", id: "date-picker-flow", placeholder: "Pick a day", presets: SNOOZE }) } },
        { step: 1, press: "Pick a day", hold: 900, props: { open: false, value: "", min: "2026-11-27", children: compose({ label: "Snooze until", id: "date-picker-flow", placeholder: "Pick a day", presets: SNOOZE }) } },
        { step: 2, hold: 1500, props: { open: true, value: "", min: "2026-11-27", children: compose({ label: "Snooze until", id: "date-picker-flow", placeholder: "Pick a day", presets: SNOOZE }) } },
        { step: 5, hold: 1800, props: { open: false, value: "2026-11-30", min: "2026-11-27", children: compose({ label: "Snooze until", id: "date-picker-flow", placeholder: "Pick a day", presets: SNOOZE }) } },
      ],
    },
  ],
};

export default docs;
