import type { ComponentDocs, Scene } from "../../types";

/*
 * Both kits draw Combobox from its parts (docs schema v2). The web is Popover around a cmdk command list; the phone is Select's hosted bottom sheet
 * with a search field. The scenes below compose the parts as an app writes them: a trigger with its chosen value, and a panel holding a search box
 * and the rows.
 */

/** One row, as the scenes below are built from. */
interface Row {
  key: string;
  label: string;
  supportingText?: string;
  icon?: string;
  avatar?: { identity: string; agent?: boolean };
  disabled?: boolean;
}

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `combobox.${name}`, props, ...(children ? { children } : {}) });
const icon = (name: string): Scene => ({ el: "icon", icon: name });
const description = (text: string): Scene => part("itemDescription", { children: text });
const words = (r: Row): (string | Scene)[] => [r.label, ...(r.supportingText ? [description(r.supportingText)] : [])];

/** A `ComboboxItem`: its avatar or icon, its words, its supporting text. */
const item = (r: Row): Scene =>
  part("item", {
    value: r.key,
    ...(r.disabled ? { disabled: true } : {}),
    children: [
      ...(r.avatar ? [{ el: "component", use: "avatar", props: { name: r.label, size: "sm", identity: r.avatar.identity, ...(r.avatar.agent ? { agent: true } : {}) } } as Scene] : []),
      ...(r.icon ? [icon(r.icon)] : []),
      ...words(r),
    ],
  });

interface Composition {
  rows: Row[];
  /** The chosen rows' keys; the trigger shows them. Empty: the placeholder. */
  value?: string[];
  placeholder?: string;
  /** A visible `Label` above the trigger, which names it. */
  label?: string;
  id?: string;
  /** The search box's placeholder. */
  search?: string;
  trigger?: Record<string, unknown>;
  groups?: { heading: string; rows: Row[] }[];
}

/** The parts of one Combobox, as the root's children: a Label, the trigger with the chosen words, and the panel with its search box and rows. */
function compose({ rows, value = [], placeholder, label, id, search, trigger = {}, groups }: Composition): Scene[] {
  const all = [...rows, ...(groups ?? []).flatMap((g) => g.rows)];
  const chosen = value.map((k) => all.find((r) => r.key === k)).filter((r): r is Row => !!r);
  // A multiple list says how many, from the second choice on; one choice shows its own words.
  const shown = chosen.length === 1 ? { children: words(chosen[0]!) } : {};
  const triggerScene = part("trigger", {
    ...(label && id ? { id } : {}),
    // The name lands on the trigger: the web's Label points at its id too; the phone's Label cannot, so the name is said here as well.
    ...(label ? { "aria-label": label } : {}),
    ...trigger,
    children: chosen.length === 1 && chosen[0]!.icon ? [icon(chosen[0]!.icon), part("value", { ...(placeholder ? { placeholder } : {}), ...shown })] : [part("value", { ...(placeholder ? { placeholder } : {}), ...shown })],
  });
  const list = groups
    ? groups.flatMap((g, i) => [...(i ? [part("separator")] : []), part("group", { heading: g.heading, children: g.rows.map(item) })])
    : rows.map(item);
  const contentScene = part("content", { ...(label ? { label } : {}) }, [part("input", { ...(search ? { placeholder: search } : {}) }), part("list", {}, [part("empty"), ...list])]);
  const stack: Scene[] = label ? [{ el: "component", use: "label", props: { htmlFor: id, children: label } }, triggerScene, contentScene] : [triggerScene, contentScene];
  return [{ el: "view", style: { gap: "$space.xs", mobile: { gap: "$space.sm" } }, children: stack }];
}

const PEOPLE: Row[] = [
  { key: "priya", label: "Priya Raman", supportingText: "@priya", avatar: { identity: "indigo" } },
  { key: "tomas", label: "Tomás Herrera", supportingText: "@tomas", avatar: { identity: "green" } },
  { key: "aiyana", label: "Aiyana Whitehorse", supportingText: "@aiyana", avatar: { identity: "ochre" } },
  { key: "kwame", label: "Kwame Mensah", supportingText: "Not in this project", avatar: { identity: "ink" }, disabled: true },
  { key: "fabric", label: "Fabric", supportingText: "AI agent", avatar: { identity: "agent", agent: true } },
];
/** The task's assignee field, with the project's people above. */
const assignee = (over: Partial<Composition> = {}) => compose({ rows: PEOPLE, value: ["tomas"], placeholder: "Assign to…", label: "Assignee", id: "combobox-assignee", search: "Search people", ...over });

const TICKETS: Row[] = [
  { key: "AF-1182", label: "AF-1182 Auth token refresh loops on wake", supportingText: "In progress" },
  { key: "AF-1204", label: "AF-1204 SSO callback drops the deep link", supportingText: "Backlog" },
  { key: "AF-1219", label: "AF-1219 Rotate the OAuth signing keys", supportingText: "Done", disabled: true },
];

const node = (description: string, extra: Record<string, unknown> = {}) => ({ type: "node" as const, description, ...extra });
const web = ["web", "desktop"] as ("web" | "desktop")[];
const phone = ["mobile"] as "mobile"[];

const docs: ComponentDocs = {
  id: "combobox",
  name: "Combobox",
  category: "inputs",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "Pick a value from a list you can search: the assignee of a task out of a team, a parent ticket out of hundreds. A trigger shows the chosen value and opens a panel with a search box over the rows; the rows narrow as you type, the arrow keys move the highlight while focus stays in the search box, Enter chooses and Escape closes. On web and desktop it is a Popover around cmdk's command list, the trigger's width; on the phone it is Select's bottom sheet with a search field at the top. With multiple it holds a list of values, and the list stays open between choices. A few options to point at are a Select, not a Combobox.",
  props: {},
  parts: {
    root: {
      slot: "combobox",
      element: "Fragment",
      primitive: "radix-ui#Popover.Root",
      required: true,
      description: "Holds the chosen value, the open state and the search text. On the web it draws nothing of its own (its parts do), on the phone it is a view the label, the trigger and, in place, the sheet sit in.",
      props: {
        children: node("The parts: a ComboboxTrigger (holding a ComboboxValue) and a ComboboxContent (holding a ComboboxInput and a ComboboxList), and, for a field, the Label that names the trigger.", {
          required: true,
          sample: assignee(),
        }),
        multiple: {
          type: "boolean",
          default: false,
          description: "Many choices instead of one: value is a list of values, a press toggles a row, and the list stays open (the phone's sheet closes with Done). A chosen row shows a tick instead of the dot.",
        },
        value: {
          type: "string",
          sample: "tomas",
          description: "The chosen row's value, or, with multiple, the list of them (string[]). Left out, the combobox holds its own.",
        },
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The list (the phone: the sheet) is open. On in the catalogue so it is visible; left out, the combobox opens and closes itself: the trigger toggles it, choosing a row (one choice), Escape or a press outside closes it.",
        },
        inputValue: {
          type: "string",
          default: "",
          description: "What is typed in the search box. Left out, the combobox holds its own and clears it as the list closes. Pass it to read the search (a server query) or to set it.",
        },
        shouldFilter: {
          type: "boolean",
          default: true,
          description: "The list narrows itself to the rows that match what is typed, in the row's words and keywords: loosely and best match first on the web (cmdk's own scoring), every word as a part of a word on the phone. Off, the app filters (rows that come from a server) and the list shows what it is given.",
        },
        name: {
          type: "string",
          platforms: web,
          description: "The name a form posts the chosen value under: a hidden input with it for each chosen value.",
        },
        disabled: { type: "boolean", default: false },
        onValueChange: {
          type: "event",
          args: "value: string | string[]",
          changes: "value",
          description: "A row was chosen: the new value, or with multiple the new list.",
        },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "The list (the phone: the sheet) opened or closed: by the trigger, a choice, Escape, a press outside, the sheet's close button, Done or Android's back button.",
        },
        onInputValueChange: {
          type: "event",
          args: "inputValue: string",
          changes: "inputValue",
          description: "The search text changed: typing, or the list closing (which clears it).",
        },
      },
    },
    trigger: {
      slot: "combobox-trigger",
      element: "button",
      primitive: "radix-ui#Popover.Trigger",
      required: true,
      description: "The field: the chosen value and a caret. On the web a role=combobox <button> every prop of which passes through, aria-label and the id a Label points at landing on it; on the phone a button (the text field's 48pt box) named by aria-label or the Field and valued by the chosen words.",
      props: {
        children: node("A ComboboxValue, after an <Icon> when the chosen row has one (14px, in the subtle ink unless it is given a colour). The trigger draws the caret itself.", { required: true }),
        size: {
          type: "enum",
          options: ["sm", "md", "lg"],
          default: "md",
          platforms: web,
          description: "sm 32px toolbar · md 36px · lg 44px dialog field. The phone has one trigger, the text field's box.",
        },
        invalid: { type: "boolean", default: false, description: "The danger edge, and aria-invalid. Inside a Field with an error it is on already." },
        id: { type: "string", platforms: web, description: "The id a <Label htmlFor> points at. Inside a Field it is the field's." },
        "aria-label": { type: "string", description: "The accessible name when no Label names the trigger." },
        title: { type: "string", description: "Why a disabled combobox is disabled: the one case a native tooltip is the right control (the phone: its accessibility hint)." },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    value: {
      slot: "combobox-value",
      element: "span",
      description: "The chosen value inside the trigger, on one line and truncated, or the placeholder in the faint ink. With multiple and more than one choice, and no children, it says how many (\"3 selected\").",
      props: {
        placeholder: { type: "string", description: "Shown while nothing is chosen." },
        children: node("The chosen row as the trigger shows it (its words, a ComboboxItemDescription). Pass it: the list is not drawn while closed, so a server render cannot read the rows."),
        className: { type: "string" },
      },
    },
    content: {
      slot: "combobox-content",
      element: "div",
      primitive: "cmdk#Command",
      required: true,
      description: "The open panel. On the web, a Popover's content in a portal (in place under AntFabricRoot portal={false}), the trigger's width and at least 220px, holding the search box and the list; focus moves to the search box. On the phone, the hosted sheet: a grabber, a close button, the label as its title, then the same parts (a multiple list adds Done).",
      props: {
        children: node("A ComboboxInput, then a ComboboxList.", { required: true }),
        label: { type: "string", description: "The list's accessible name (the field's), which names the search box too; the phone's sheet title. Inside a Field on the phone it is the field's label." },
        side: { type: "enum", platforms: web, options: ["bottom", "top"], default: "bottom", description: "Where the panel opens. It flips to the other side when it would not fit there." },
        align: { type: "enum", platforms: web, options: ["start", "center", "end"], default: "start" },
        sideOffset: { type: "number", platforms: web, default: 6, description: "The gap between the trigger and the panel, in px." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
    input: {
      slot: "combobox-input",
      element: "input",
      primitive: "cmdk#Command.Input",
      description: "The search box at the top of the panel: a glass and a bare input. Focus stays here while the arrow keys move the highlight through the rows (aria-activedescendant); on the phone it takes focus when the sheet is opened by a tap, never when it is drawn open.",
      props: {
        placeholder: { type: "string", description: "What the empty box says. Default: the built-in \"Search\". Say what is searched: \"Search people\"." },
        "aria-label": { type: "string", description: "The accessible name when the content has no label." },
        className: { type: "string" },
      },
    },
    list: {
      slot: "combobox-list",
      element: "div",
      primitive: "cmdk#Command.List",
      description: "The scrolling list of rows (role=listbox), up to 288px tall on the web and 60% of the screen on the phone.",
      props: {
        children: node("A ComboboxEmpty, then the rows, or groups of them."),
        className: { type: "string" },
      },
    },
    empty: {
      slot: "combobox-empty",
      element: "div",
      primitive: "cmdk#Command.Empty",
      description: "The line shown when no row matches: \"Nothing matches “zzz”.\", or \"Nothing to choose from.\" when nothing is typed. Said once to a screen reader as it appears.",
      props: {
        children: node("Words of the app's own, over the built-in ones."),
        className: { type: "string" },
      },
    },
    group: {
      slot: "combobox-group",
      element: "div",
      primitive: "cmdk#Command.Group",
      description: "Rows under one heading. A group none of whose rows match the search is left out.",
      props: {
        heading: { type: "string", description: "The group's heading, which names the group." },
        children: node("The group's rows."),
        className: { type: "string" },
      },
    },
    separator: {
      slot: "combobox-separator",
      element: "div",
      primitive: "cmdk#Command.Separator",
      description: "The hairline between two groups; hidden while a search narrows the list.",
      props: { className: { type: "string" } },
    },
    item: {
      slot: "combobox-item",
      element: "div",
      primitive: "cmdk#Command.Item",
      required: true,
      description: "One row (role=option): its icon or avatar, its words on one line, truncated, and, when it is chosen, the brand dot (one choice) or a tick (multiple). The row under the keyboard or the pointer carries the wash, never two at once.",
      props: {
        value: { type: "string", required: true, description: "What choosing the row sets the combobox's value to, or with multiple adds to it. Never empty." },
        children: node("In order: an <Icon> (16px, in the subtle ink unless given a colour) or an <Avatar>, the words, a ComboboxItemDescription.", { required: true }),
        disabled: { type: "boolean", default: false, description: "Faded; the keys skip it and a press does nothing." },
        textValue: { type: "string", description: "What a search matches, when the words are not plain text." },
        keywords: { type: "array", description: "More words a search matches (a handle, an email), beside the row's own." },
        onSelect: { type: "event", args: "", description: "The row was chosen, after the combobox's own onValueChange." },
        title: { type: "string", platforms: web, description: "The row's tooltip. Default: its words, so a truncated label can still be read." },
        className: { type: "string" },
      },
    },
    itemDescription: {
      slot: "combobox-item-description",
      element: "span",
      description: "Supporting text after a row's words (web) or on a second line (phone): a handle, a count, a status. Not drawn in the phone's trigger, which is one line.",
      props: {
        children: node("A handle, a count, a status."),
        className: { type: "string" },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Popover (2.0) around cmdk's command list (packages/react/src/primitives/command.ts is the one seam over cmdk), drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/combobox.ts): a <button role=\"combobox\"> trigger, and a panel holding a search input and a role=\"listbox\"",
      import: "import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemDescription, ComboboxList, ComboboxTrigger, ComboboxValue, Label } from \"@antfabric/ui-react\"",
      notes: [
        "Compose it: <Combobox value onValueChange> holds a <ComboboxTrigger> (with a <ComboboxValue>) and a <ComboboxContent> of a <ComboboxInput> and a <ComboboxList> of <ComboboxItem>s. Name the trigger with a <Label htmlFor> pointing at its id, or aria-label: either lands on the button.",
        "Pass the chosen value's words as ComboboxValue's children: the panel is not drawn while it is closed, so a server render has nothing else to show in the trigger.",
        "A press on the trigger opens the panel and moves focus to the search box. The list narrows as you type, matching loosely over the row's words and keywords, best match first; the first row takes the highlight.",
        "Choosing a row sets the value and closes the panel, giving focus back to the trigger. With multiple the row toggles and the panel stays open, so a person can pick several without reopening it.",
        "The panel is portalled and positioned beside the trigger, the trigger's width, and flips to the other side when it would not fit: a combobox inside a clipping container is not cut off.",
        "Rows that come from a server: set shouldFilter={false}, read inputValue / onInputValueChange, and pass the rows the query returned. The list shows what it is given.",
        "Chips in the field with free-typed tokens (a recipient input, a people picker that shows its choices as chips) are not part of this version: multiple shows a count in the trigger and ticks in the list.",
      ],
      keyboard: [
        { keys: "Enter / Space / ArrowDown", action: "On the trigger: opens the panel and focuses the search box" },
        { keys: "A–Z", action: "In the search box: narrows the list" },
        { keys: "ArrowDown / ArrowUp", action: "Moves the highlight to the next row, skipping disabled rows (focus stays in the search box)" },
        { keys: "Home / End", action: "Highlights the first / last row" },
        { keys: "Enter", action: "Chooses the highlighted row" },
        { keys: "Escape", action: "Closes and returns focus to the trigger" },
        { keys: "Tab", action: "Moves on; the panel is a popover, not a modal" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as the web — the kit's own list, never a native <select> or <datalist>; Escape closes the panel only, not the pane behind",
      import: "import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemDescription, ComboboxList, ComboboxTrigger, ComboboxValue, Label } from \"@antfabric/ui-react\"",
      notes: [
        "The panel is exactly the trigger's width, left-aligned to it, and at least 220px, as a Select's list. Long rows ellipsize.",
        "The chosen row has a coral dot, as a Select's (one of many); with multiple the chosen rows have a tick (many of many).",
        "The row under the keyboard carries the wash, and the pointer moves the same highlight, so two rows are never lit at once.",
      ],
      keyboard: [
        { keys: "ArrowDown / ArrowUp", action: "Moves the highlight, skipping disabled rows" },
        { keys: "Enter", action: "Chooses the highlighted row" },
        { keys: "Escape", action: "Closes and returns focus to the trigger — only the panel, not the pane behind" },
      ],
    },
    mobile: {
      status: "ready",
      base: "The same parts on Select's hosted bottom sheet (packages/react-native/src/primitives/select.tsx), drawn with Uniwind from the shared spec (the trigger) and `comboboxSheet` (the sheet, both in packages/core/src/variants/inputs/combobox.ts): a button trigger, and a modal sheet with a search field and 52pt rows",
      import: "import { Combobox } from \"@antfabric/ui-react-native\"",
      notes: [
        "A 48pt trigger (the text field's box) opens a bottom sheet: a grabber, the label as its title, a search field, then 52pt rows with the leading icon or avatar, the label, supporting text as a second line and the same coral dot on the chosen row.",
        "The search field takes focus, and the keyboard comes up, when the sheet is opened by a tap. The rows narrow as you type; the parts written directly under the list (and in its groups) are filtered, a part of the app's own around rows is not.",
        "A single choice closes the sheet at once and returns VoiceOver / TalkBack focus to the trigger. With multiple the rows toggle (checkboxes) and Done closes the sheet.",
        "A filter that matches nothing says so in the sheet, once, to the screen reader; the search field keeps focus so the person can fix the typo.",
        "For two to five options that should stay visible, use RadioGroup on the screen instead of a sheet.",
      ],
      gestures: [
        { gesture: "Tap the trigger", action: "Opens the sheet with the search focused" },
        { gesture: "Tap a row", action: "Chooses it and closes (many: toggles it)" },
        { gesture: "Tap the backdrop / Done / the close button", action: "Closes without changing the value" },
        { gesture: "Android back", action: "Closes the sheet, not the screen" },
      ],
    },
  },
  a11y: {
    role: "combobox",
    label: "{Label htmlFor || aria-label || Field label}",
    notes: [
      "Web and desktop: the trigger is role=combobox with aria-expanded and aria-controls (the panel, a dialog). In the panel the search box is a role=combobox with aria-controls on the role=listbox and aria-activedescendant on the highlighted row: focus never leaves the search box. Rows are role=option, the chosen one aria-checked, a multiple list aria-multiselectable.",
      "A search that matches nothing is said once (\"Nothing matches “zzz”.\") when the line appears.",
      "Phone: the trigger is a button that opens a modal sheet (accessibilityViewIsModal), closed by its close button, the screen reader's escape gesture, Android's back button and a choice. Rows are radios (checkboxes with multiple).",
      "Inside a Field with no name of its own, the field's label names the trigger, and it takes the field's description, error, aria-invalid and aria-required.",
    ],
  },
  examples: [
    {
      name: "Assignee",
      props: {},
      width: 300,
    },
    {
      name: "Closed",
      props: { open: false },
      width: 300,
    },
    {
      name: "Nothing chosen",
      props: { value: "", open: false, children: assignee({ value: [], id: "combobox-none" }) },
      width: 300,
    },
    {
      name: "Several people",
      description: "With multiple the rows toggle and the list stays open; the trigger says how many are chosen.",
      props: { multiple: true, value: ["priya", "tomas"], children: assignee({ value: ["priya", "tomas"], placeholder: "Add people…", label: "Assignees", id: "combobox-assignees" }) },
      width: 300,
    },
    {
      name: "Parent ticket",
      description: "A long list to search: the rows narrow as you type, by their words and their ticket number.",
      props: { value: "", children: compose({ rows: TICKETS, placeholder: "No parent", label: "Parent ticket", id: "combobox-parent", search: "Search tickets" }) },
      width: 340,
    },
    {
      name: "Grouped",
      props: {
        value: "billing",
        children: compose({
          rows: [],
          value: ["billing"],
          placeholder: "Select a project…",
          label: "Project",
          id: "combobox-grouped",
          search: "Search projects",
          groups: [
            {
              heading: "Active",
              rows: [
                { key: "atlas", label: "Atlas onboarding", supportingText: "14 channels", icon: "folder-kanban" },
                { key: "billing", label: "Billing v2", supportingText: "6 channels", icon: "folder-kanban" },
              ],
            },
            { heading: "Archived", rows: [{ key: "q3", label: "Q3 release train", supportingText: "9 channels", icon: "archive" }] },
          ],
        }),
      },
      width: 300,
    },
    {
      name: "Opens above",
      description: "Near the bottom of the window the panel opens above the trigger (and flips there by itself when it would not fit below).",
      props: { children: assignee({ id: "combobox-above" }) },
      platforms: web,
      width: 300,
    },
    {
      name: "Invalid",
      props: { value: "", open: false, children: assignee({ value: [], label: "Owner", id: "combobox-owner", placeholder: "Pick an owner", trigger: { invalid: true } }) },
      width: 300,
    },
    {
      name: "Disabled, with reason",
      props: {
        open: false,
        disabled: true,
        value: "priya",
        children: assignee({ value: ["priya"], label: "Assignee", id: "combobox-locked", trigger: { title: "A closed task keeps its assignee. Reopen it to change it." } }),
      },
      width: 300,
    },
  ],
  matrix: [
    {
      prop: "size",
      cases: (["sm", "md", "lg"] as const).map((size) => ({ name: size, props: { open: false, children: assignee({ id: `combobox-size-${size}`, trigger: { size } }) } })),
      platforms: web,
    },
    {
      prop: "multiple",
      cases: [
        { name: "one choice", props: { open: false, children: assignee({ id: "combobox-one" }) } },
        { name: "several", props: { open: false, multiple: true, value: ["priya", "tomas"], children: assignee({ value: ["priya", "tomas"], id: "combobox-many" }) } },
      ],
    },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "Near the bottom of the window",
      platforms: web,
      handling: "The panel is placed beside the trigger and flips to the other side when it does not fit there and there is more room on the other (collision handling); it also keeps inside the window as the page scrolls.",
      example: { name: "Flipped", props: { children: assignee({ id: "combobox-flipped" }) }, platforms: web, width: 300 },
    },
    {
      title: "Nothing matches",
      platforms: ["web", "desktop", "mobile"],
      handling: "The list says \"Nothing matches “zzz”.\" once, as it appears, and the search box keeps focus so the person can fix the typo. A list with no rows at all says \"Nothing to choose from.\"",
      example: { name: "No match", props: { inputValue: "zzz", children: assignee({ id: "combobox-no-match" }) }, width: 300 },
    },
    {
      title: "Many options",
      platforms: ["web", "desktop", "mobile"],
      handling: "The list caps at 288px and scrolls, and the highlight scrolls into view with the arrow keys. Group long lists under headings (ComboboxGroup); a search leaves out a group with no match. Past a few thousand rows, filter on the server (shouldFilter off).",
    },
    {
      title: "Rows from a server",
      platforms: ["web", "desktop", "mobile"],
      handling: "Pass shouldFilter={false} and read inputValue: the list shows the rows the query returned and the app says it is loading. The search text is cleared when the list closes, so the next open starts whole.",
    },
    {
      title: "The chosen value is gone",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value that matches no row (a person removed from the project on another device) shows the placeholder when the app passes no words for it, rather than a stale label, and the form's save is refused with a reason until a new one is chosen.",
    },
    {
      title: "IME composition",
      platforms: web,
      handling: "While a composition is open (Japanese, Chinese, Korean input) cmdk does not take Enter as a choice, so the candidate is confirmed first and the row second.",
    },
    {
      title: "Screen reader and text scaled to 130%",
      platforms: ["mobile"],
      handling: "The sheet is modal: focus moves to its title, the screen behind is hidden from VoiceOver and TalkBack, and choosing returns focus to the trigger. Rows grow past 52pt with the text and labels wrap to two lines before truncating.",
    },
  ],
  related: ["select", "popover", "input", "label", "avatar"],
  flows: [
    {
      id: "assign-a-task",
      title: "Assign a task to someone on the project",
      description: "The Assignee field of a task is a Combobox: the team is long enough that typing a name is faster than scrolling. Choosing a person sets the assignee and closes the list.",
      platforms: ["web", "desktop", "mobile"],
      width: 300,
      steps: [
        {
          kind: "data",
          title: "The people come from the project's members",
          detail: "The rows are the project's members, with their handles as supporting text and the ones who left it disabled; the app passes the chosen person's words as the value's children.",
          code: "<Combobox value={task.assignee} onValueChange={assign}>…{members.map((m) => <ComboboxItem key={m.id} value={m.id} disabled={!m.active}>{m.name}<ComboboxItemDescription>@{m.handle}</ComboboxItemDescription></ComboboxItem>)}",
        },
        {
          kind: "trigger",
          title: "The Assignee field is pressed",
          detail: "A click or tap, or Enter / Space / ↓ with it focused.",
        },
        {
          kind: "state",
          title: "The list opens on the search box",
          detail: "Open is the combobox's own state. Focus moves to the search box and, on the phone, the keyboard comes up.",
          code: "<Combobox open={open} onOpenChange={setOpen}>  // or leave open out",
        },
        {
          kind: "trigger",
          title: "\"ti\" is typed",
          detail: "The rows narrow to the ones whose words or handle hold it, and the first match takes the highlight; ↓ ↑ move it while focus stays in the box.",
          code: "onInputValueChange?.(\"ti\")",
        },
        {
          kind: "trigger",
          title: "Tomás Herrera is chosen",
          detail: "A click or tap, or Enter on the highlighted row. Escape closes without a change.",
        },
        {
          kind: "event",
          title: "onValueChange(value) fires and the list closes",
          code: "onValueChange?.(\"tomas\")",
        },
        {
          kind: "result",
          title: "The field reads Tomás Herrera",
          detail: "Focus is back on the trigger; the search text is cleared for the next time.",
        },
      ],
      replay: [
        { step: 0, hold: 1300, props: { open: false, value: "", children: assignee({ value: [], id: "combobox-flow" }) } },
        { step: 1, press: "Assignee", hold: 900, props: { open: false, value: "", children: assignee({ value: [], id: "combobox-flow" }) } },
        { step: 2, hold: 1400, props: { open: true, value: "", children: assignee({ value: [], id: "combobox-flow" }) } },
        { step: 5, hold: 1800, props: { open: false, value: "tomas", children: assignee({ value: ["tomas"], id: "combobox-flow" }) } },
      ],
    },
  ],
};

export default docs;
