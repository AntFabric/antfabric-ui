import type { ComponentDocs, Scene } from "../../types";

/*
 * Web and desktop draw Select from its parts (docs schema v2): the scenes below compose them as an app writes them. The phone keeps 1.2's
 * one-component Select (items, label, a sheet) until it is converted, so the root part also lists the phone's props (`platforms: ["mobile"]`)
 * and an example that draws on every platform carries both: `children` for the parts, `items` and the rest for the phone, each kit reading its own.
 */

/** One row as the phone's `items` take it, and as the web's scenes are built from. */
interface Row {
  key: string;
  label: string;
  supportingText?: string;
  icon?: string;
  /** The icon's colour, as a class: `text-info`. */
  tint?: string;
  avatar?: { identity: string; agent?: boolean };
  disabled?: boolean;
}

const part = (name: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use: `select.${name}`, props, ...(children ? { children } : {}) });
const icon = (name: string, tint?: string): Scene => ({ el: "icon", icon: name, ...(tint ? { props: { className: tint } } : {}) });
const description = (text: string): Scene => part("itemDescription", { children: text });
const words = (r: Row): (string | Scene)[] => [r.label, ...(r.supportingText ? [description(r.supportingText)] : [])];

/** A `SelectItem`: its avatar or icon, its words, its supporting text. */
const item = (r: Row): Scene =>
  part("item", {
    value: r.key,
    ...(r.disabled ? { disabled: true } : {}),
    children: [
      ...(r.avatar ? [{ el: "component", use: "avatar", props: { name: r.label, size: "sm", identity: r.avatar.identity, ...(r.avatar.agent ? { agent: true } : {}) } } as Scene] : []),
      ...(r.icon ? [icon(r.icon, r.tint)] : []),
      ...words(r),
    ],
  });

interface Composition {
  rows: Row[];
  /** The chosen row's key; the trigger shows it. Empty: the placeholder. */
  value?: string;
  placeholder?: string;
  /** A visible `Label` above a field trigger, which names it; a chip or a link trigger is named by `aria-label` instead. */
  label?: string;
  /** The id the label points at. */
  id?: string;
  trigger?: Record<string, unknown>;
  content?: Record<string, unknown>;
  /** Rows in groups, with a heading each and a separator between. */
  groups?: { heading: string; rows: Row[] }[];
}

/** The parts of one Select, as the root's children: a Label (for a field), the trigger with the chosen value, the list. */
function select({ rows, value = "", placeholder, label, id, trigger = {}, content = {}, groups }: Composition): Scene[] {
  const chosen = [...rows, ...(groups ?? []).flatMap((g) => g.rows)].find((r) => r.key === value);
  const field = (trigger.variant ?? "field") === "field";
  const valueScene = part("value", { ...(placeholder ? { placeholder } : {}), ...(chosen ? { children: words(chosen) } : {}) });
  const triggerScene = part("trigger", {
    ...(label && field && id ? { id } : {}),
    ...(label && !field ? { "aria-label": label } : {}),
    ...trigger,
    children: chosen?.icon ? [icon(chosen.icon, chosen.tint), valueScene] : [valueScene],
  });
  const list = groups
    ? groups.flatMap((g, i) => [...(i ? [part("separator")] : []), part("group", { children: [part("label", { children: g.heading }), ...g.rows.map(item)] })])
    : rows.map(item);
  const contentScene = part("content", { ...content, children: list });
  if (!(label && field)) return [triggerScene, contentScene];
  // A field's label sits above it, 6px apart, as 1.2's Select drew its own.
  return [{ el: "view", style: { gap: "$space.xs" }, children: [{ el: "component", use: "label", props: { htmlFor: id, children: label } }, triggerScene, contentScene] }];
}

const PEOPLE: Row[] = [
  { key: "priya", label: "Priya Raman", supportingText: "@priya", avatar: { identity: "indigo" } },
  { key: "tomas", label: "Tomás Herrera", supportingText: "@tomas", avatar: { identity: "green" } },
  { key: "aiyana", label: "Aiyana Whitehorse", supportingText: "@aiyana", avatar: { identity: "ochre" } },
  { key: "kwame", label: "Kwame Mensah", supportingText: "Not in this project", avatar: { identity: "ink" }, disabled: true },
  { key: "fabric", label: "Fabric", supportingText: "AI agent", avatar: { identity: "agent", agent: true } },
];
/** The same people as the phone's `items`. */
const PEOPLE_ITEMS = [
  { key: "priya", label: "Priya Raman", supportingText: "@priya", avatar: "", identity: "indigo" },
  { key: "tomas", label: "Tomás Herrera", supportingText: "@tomas", avatar: "", identity: "green" },
  { key: "aiyana", label: "Aiyana Whitehorse", supportingText: "@aiyana", avatar: "", identity: "ochre" },
  { key: "kwame", label: "Kwame Mensah", supportingText: "Not in this project", avatar: "", identity: "ink", disabled: true },
  { key: "fabric", label: "Fabric", supportingText: "AI agent", avatar: "", identity: "agent", agent: true },
];
/** The catalogue's Select: the assignee field, with the people above. */
const assignee = (over: Partial<Composition> = {}) => select({ rows: PEOPLE, value: "tomas", placeholder: "Select…", label: "Assignee", id: "select-assignee", ...over });

const STATUSES: Row[] = [
  { key: "backlog", label: "Backlog", icon: "circle-dashed", tint: "text-foreground-faint" },
  { key: "progress", label: "In progress", icon: "circle-dot", tint: "text-warning" },
  { key: "review", label: "In review", icon: "git-pull-request", tint: "text-info" },
  { key: "done", label: "Done", icon: "circle-check", tint: "text-success" },
];
/** The ticket table's Status chip. */
const statusChip = (value: string) => select({ rows: STATUSES, value, label: "Status", trigger: { variant: "chip", size: "sm" } });

const PRIORITIES: Row[] = [
  { key: "urgent", label: "Urgent" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "low", label: "Low" },
];

const CHANNELS: Row[] = [
  { key: "infra", label: "#platform-engineering-infrastructure-oncall", supportingText: "214 members" },
  { key: "design", label: "#design-crit", supportingText: "38 members" },
];

const PROJECT_ITEMS = [
  { key: "atlas", label: "Atlas onboarding", supportingText: "14 channels", icon: "folder-kanban" },
  { key: "billing", label: "Billing v2", supportingText: "6 channels", icon: "folder-kanban" },
  { key: "q4", label: "Q4 release train", supportingText: "9 channels", icon: "folder-kanban" },
];

const node = (description: string, extra: Record<string, unknown> = {}) => ({ type: "node" as const, description, ...extra });
const web = ["web", "desktop"] as ("web" | "desktop")[];
const phone = ["mobile"] as "mobile"[];

const docs: ComponentDocs = {
  id: "select",
  name: "Select",
  category: "inputs",
  level: "molecule",
  status: "stable",
  kind: "primitive",
  description: "Pick one value from a list. On web and desktop a trigger opens a list drawn by this design — never the OS's own popup — the trigger's width, with the chosen row marked by a brand-coloured dot; it is composed from parts (SelectTrigger, SelectValue, SelectContent, SelectItem) on Radix Select. On the phone the same trigger opens a bottom sheet of 52pt rows instead of a dropdown.",
  props: {},
  parts: {
    root: {
      slot: "select",
      element: "Fragment",
      primitive: "radix-ui#Select.Root",
      required: true,
      description: "Holds the value and the open state, and draws nothing of its own. On the web every prop of Radix's Select.Root passes through. The phone's is still 1.2's one-component Select: its rows are `items`, and it draws its trigger and sheet itself.",
      props: {
        children: node("The parts: a SelectTrigger (holding a SelectValue) and a SelectContent (holding SelectItems), and, for a field, the Label that names the trigger.", {
          required: true,
          platforms: web,
          sample: assignee(),
        }),
        items: {
          type: "array",
          required: true,
          platforms: phone,
          description: "[{ key, label, supportingText?, icon?, color?, avatar?, identity?, agent?, disabled? }]. supportingText sits muted on a second line. One leading slot: icon (tinted by color, a token) or avatar (a photo URL; \"\" draws initials).",
          sample: PEOPLE_ITEMS,
        },
        value: {
          type: "string",
          default: "",
          sample: "tomas",
          description: "The chosen row's value (the phone: its key). Left out on the web, the select holds its own (start it with defaultValue).",
        },
        label: {
          type: "string",
          default: "",
          sample: "Assignee",
          platforms: phone,
          description: "Visible label above the trigger and the sheet's title, and its accessible name. On the web this is a Label beside the parts.",
        },
        placeholder: {
          type: "string",
          default: "",
          sample: "Select…",
          platforms: phone,
          description: "Shown while nothing is chosen. On the web it is SelectValue's.",
        },
        name: {
          type: "string",
          platforms: web,
          description: "The name a form posts the chosen value under: the select writes a hidden native <select> with it.",
        },
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The list (the phone: the sheet) is open. On in the catalogue so it is visible; left out, the select opens and closes itself: the trigger toggles it, choosing a row, Escape, Tab or a press outside closes it.",
        },
        disabled: {
          type: "boolean",
          default: false,
        },
        required: {
          type: "boolean",
          default: false,
          platforms: web,
          description: "A form refuses to submit while nothing is chosen.",
        },
        activeKey: {
          type: "string",
          default: "",
          platforms: phone,
          description: "The key of the row under the cursor. Empty means the chosen row. On the web the row under the keyboard or the pointer is Radix's (data-highlighted).",
        },
        searchable: {
          type: "boolean",
          default: false,
          platforms: phone,
          description: "A filter box pinned at the top of the sheet. On the web and the desktop a list to type into is a Combobox, not a Select.",
        },
        query: {
          type: "string",
          default: "",
          platforms: phone,
          description: "What is in the filter box. items should already be the filtered list.",
        },
        searchPlaceholder: {
          type: "string",
          default: "Search",
          platforms: phone,
        },
        invalid: {
          type: "boolean",
          default: false,
          platforms: phone,
          description: "The danger edge. On the web it is SelectTrigger's.",
        },
        title: {
          type: "string",
          default: "",
          platforms: phone,
          description: "Why a disabled select is disabled. On the web it is SelectTrigger's.",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
        },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "The list (the phone: the sheet) opened or closed: by the trigger, a choice, Escape, a press outside, focus leaving, the sheet's close button or Android's back button.",
        },
        onQueryChange: {
          type: "event",
          args: "query: string",
          changes: "query",
          platforms: phone,
          description: "The filter box's text changed. Filter `items` to match: the select shows what it is given.",
        },
      },
    },
    trigger: {
      slot: "select-trigger",
      element: "button",
      primitive: "radix-ui#Select.Trigger",
      required: true,
      platforms: web,
      description: "The field: role=combobox, the chosen value and a caret. Every prop of a <button> passes through; aria-label and the id a Label points at land on this button, not on a wrapper.",
      props: {
        children: node("A SelectValue, after an <Icon> when the chosen row has one (14px, in the subtle ink unless it is given a colour). The trigger draws the caret itself.", { required: true }),
        variant: {
          type: "enum",
          options: ["field", "chip", "link"],
          default: "field",
          description: "field is the bordered box every dialog uses. chip is the ticket table's 26px recessed Status control — squared, not a pill. link has no box at all: the value and a caret, sized to the value, for a record's detail rail.",
        },
        size: {
          type: "enum",
          options: ["sm", "md", "lg"],
          default: "md",
          description: "sm 32px toolbar · md 36px · lg 44px dialog field. A chip or a link has its own height.",
        },
        invalid: {
          type: "boolean",
          default: false,
          description: "The danger edge, and aria-invalid. Inside a FormField with an error it is on already.",
        },
        id: {
          type: "string",
          description: "The id a <Label htmlFor> points at. Inside a FormField it is the field's.",
        },
        "aria-label": {
          type: "string",
          description: "The accessible name when no Label names the trigger (a chip, a link, a toolbar select).",
        },
        title: {
          type: "string",
          description: "Why a disabled select is disabled — the one case a native tooltip is the right control.",
        },
        className: {
          type: "string",
          description: "Classes over the trigger, merged over its own.",
        },
      },
    },
    value: {
      slot: "select-value",
      element: "span",
      primitive: "radix-ui#Select.Value",
      platforms: web,
      description: "The chosen value inside the trigger, on one line and truncated, or the placeholder in the faint ink.",
      props: {
        placeholder: { type: "string", description: "Shown while nothing is chosen." },
        children: node("The chosen row as the trigger shows it (its words, a SelectItemDescription). Pass it: the list is not drawn while closed, so a server render has nothing else to show."),
      },
    },
    content: {
      slot: "select-content",
      element: "div",
      primitive: "radix-ui#Select.Content",
      required: true,
      platforms: web,
      description: "The open list, in a portal (in place under AntFabricRoot portal={false}). It pops in from its top edge, is the trigger's width (a link trigger's is at least 200px), caps at 320px and scrolls, with arrows at its ends while there is more.",
      props: {
        children: node("The rows: SelectItems, or SelectGroups with a SelectLabel each and SelectSeparators between.", { required: true }),
        position: {
          type: "enum",
          options: ["popper", "item-aligned"],
          default: "popper",
          description: "popper opens the list beside the trigger; item-aligned lays the chosen row over the trigger, as macOS does.",
        },
        side: {
          type: "enum",
          options: ["bottom", "top"],
          default: "bottom",
          description: "Where the list opens. It flips to the other side when it would not fit there.",
        },
        align: {
          type: "enum",
          options: ["start", "center", "end"],
          default: "start",
        },
        sideOffset: {
          type: "number",
          default: 6,
          description: "The gap between the trigger and the list, in px.",
        },
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    group: {
      slot: "select-group",
      element: "div",
      primitive: "radix-ui#Select.Group",
      platforms: web,
      description: "Rows under one heading (role=group, named by its SelectLabel).",
      props: { children: node("A SelectLabel, then the group's SelectItems.") },
    },
    label: {
      slot: "select-label",
      element: "div",
      primitive: "radix-ui#Select.Label",
      platforms: web,
      description: "A group's heading. Not a row: the keys skip it.",
      props: { children: node("The heading.") },
    },
    item: {
      slot: "select-item",
      element: "div",
      primitive: "radix-ui#Select.Item",
      required: true,
      platforms: web,
      description: "One row (role=option): its icon or avatar, its words on one line, truncated, and the brand dot when it is the chosen one. The row under the keyboard or the pointer carries the wash, never two at once.",
      props: {
        value: { type: "string", required: true, description: "What choosing the row sets the select's value to. Never empty." },
        children: node("In order: an <Icon> (16px, in the subtle ink unless given a colour) or an <Avatar>, the words, a SelectItemDescription.", { required: true }),
        disabled: { type: "boolean", default: false, description: "Faded; the keys and type-ahead skip it and a press does nothing." },
        textValue: { type: "string", description: "What type-ahead matches, when the words are not plain text." },
        title: { type: "string", description: "The row's tooltip. Default: its words, so a truncated label can still be read." },
      },
    },
    itemDescription: {
      slot: "select-item-description",
      element: "span",
      platforms: web,
      description: "Supporting text after a row's words, or after the chosen value in the trigger: muted, on the same line.",
      props: { children: node("A handle, a count, a status.") },
    },
    separator: {
      slot: "select-separator",
      element: "div",
      primitive: "radix-ui#Select.Separator",
      platforms: web,
      description: "The hairline between two groups.",
      props: {},
    },
    scrollUpButton: {
      slot: "select-scroll-up-button",
      element: "div",
      primitive: "radix-ui#Select.ScrollUpButton",
      platforms: web,
      description: "The arrow at the top of a list that scrolls, drawn only while there is more above. SelectContent draws it.",
      props: {},
    },
    scrollDownButton: {
      slot: "select-scroll-down-button",
      element: "div",
      primitive: "radix-ui#Select.ScrollDownButton",
      platforms: web,
      description: "The arrow at the bottom of a list that scrolls, drawn only while there is more below. SelectContent draws it.",
      props: {},
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Select (packages/react/src/primitives/select.ts) drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/select.ts): a <button role=\"combobox\"> trigger and a role=\"listbox\" list in a portal, positioned beside the trigger (popper) with collision handling; the row under the keyboard is focused (data-highlighted), moved by the arrow keys, Home / End and type-ahead",
      import: "import { Select, SelectContent, SelectItem, SelectItemDescription, SelectTrigger, SelectValue, Label } from \"@antfabric/ui-react\"",
      notes: [
        "Compose it: <Select value onValueChange> holds a <SelectTrigger> (with a <SelectValue>) and a <SelectContent> of <SelectItem>s. Name the trigger with a <Label htmlFor> pointing at its id, or aria-label on SelectTrigger: either lands on the button a screen reader reads.",
        "Pass the chosen value's words as SelectValue's children: the list is not drawn while it is closed, so a server render has nothing else to show in the trigger.",
        "The list is portalled and positioned beside the trigger, exactly its width, and flips to the other side when it would not fit: a select inside a clipping container (a scrolling table) is not cut off.",
        "A list to type into (people, tickets) is a Combobox, not a Select: a search box over five options asks you to type where pointing was faster.",
        "Pressing the trigger opens the list on the chosen row and it pops in; pressing a row sets the value and closes it. Disabled rows set nothing.",
      ],
      keyboard: [
        { keys: "Enter / Space / ArrowDown / ArrowUp", action: "Opens the list on the chosen row" },
        { keys: "ArrowUp / ArrowDown", action: "Moves to the next row, skipping disabled rows" },
        { keys: "Home / End", action: "Jumps to the first / last row" },
        { keys: "Enter / Space", action: "Chooses the row and closes" },
        { keys: "Escape", action: "Closes and returns focus to the trigger" },
        { keys: "A–Z", action: "Type-ahead onto the rows' words, open or closed" },
        { keys: "Tab", action: "Closes without changing the value" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as the web — the kit's own list, never a native <select>; Escape closes the list only, not the pane behind",
      import: "import { Select, SelectContent, SelectItem, SelectItemDescription, SelectTrigger, SelectValue, Label } from \"@antfabric/ui-react\"",
      notes: [
        "A native <select> cannot be styled: the OS draws its popup outside the page — a dark translucent menu on macOS, a flat white list on Windows. The owner: \"I want the dropdown to be like this.\"",
        "The list is EXACTLY the trigger's width, left-aligned to it (\"MAKE THE DROPDOWN ALIGNED WITH THE SELECTOR WITH SAME WIDTH AS THE SELECTOR\"). Long options ellipsize. A link trigger's list gets a 200px floor.",
        "The chosen row gets a coral DOT, not a tick (\"instead of the tick icon, let's have a dot\"): a tick is the checkbox alphabet of the multi-select filter menu; one-of-many is a dot.",
        "The row under the keyboard carries the wash, and the pointer moves the same highlight, so two rows can never be highlighted at once.",
        "Hover is the fill (and the ink) while the list is closed, focus is the selected edge with a 1px inset ring; open does not change the border. Invalid beats focus. A chip focuses with the edge alone.",
        "Pressing the trigger opens the list; it pops in (fade and a 0.94 → 1 scale from its top edge, 220ms). Choosing a row sets the value and closes it.",
      ],
      keyboard: [
        { keys: "ArrowUp / ArrowDown", action: "Moves to the next row, skipping disabled rows" },
        { keys: "Home / End", action: "First / last row" },
        { keys: "Enter / Space", action: "Chooses and closes" },
        { keys: "Escape", action: "Closes and returns focus to the trigger — only the list, not the pane behind" },
        { keys: "A–Z", action: "Type-ahead" },
      ],
    },
    mobile: {
      status: "ready",
      base: "Still 1.2's one-component Select: a Pressable trigger (the text field's 48pt box) and a sheet drawn under it that slides up through <Enter motion=\"slide-up\">: grabber, title, an optional SearchField, then Pressable radio rows in a ScrollView capped at 90% of the screen; `value`, `open` and `query` through useControllable. The sheet is not a Modal: the screen places the Select where its sheet should appear, and the backdrop is the screen's. Opening focuses the search field (searchable) or puts the screen reader on the title; closing puts it back on the trigger",
      import: "import { Select } from \"@antfabric/ui-react-native\"",
      notes: [
        "No dropdown on the phone: a 48pt trigger (the text field's box) opens a bottom sheet. A popover anchored to a field is too small to tap reliably and lands under the keyboard.",
        "The sheet: a grabber, the label as its title, then 52pt rows with the leading icon or avatar, the label, supportingText as a second line, and the same coral dot on the chosen row.",
        "Choosing a row closes the sheet at once and returns VoiceOver / TalkBack focus to the trigger. There is no Done button — a single choice is its own confirmation.",
        "searchable opens the sheet at full height with the search field focused and the keyboard up; otherwise the sheet is as tall as its rows, up to 90% of the screen, and scrolls.",
        "For two to five options that should stay visible, use RadioGroup on the screen instead of a sheet.",
        "The phone's parts (SelectTrigger, SelectContent…) come with its 2.0 conversion; until then it takes items.",
        "Tapping the trigger toggles `open` and the sheet slides up from the bottom edge; tapping a row sets `value` and closes it.",
      ],
      gestures: [
        { gesture: "Tap the trigger", action: "Opens the sheet with a light haptic" },
        { gesture: "Tap a row", action: "Chooses it and closes" },
        { gesture: "Swipe the sheet down / tap the backdrop", action: "Closes without changing the value" },
        { gesture: "Android back", action: "Closes the sheet, not the screen" },
      ],
    },
  },
  a11y: {
    role: "combobox",
    label: "{Label htmlFor || aria-label || FormField label}",
    notes: [
      "Web and desktop: the trigger is role=combobox with aria-expanded and aria-controls; the rows are role=option in a role=listbox, the chosen one data-state=checked. The keyboard moves focus from row to row (the arrows, Home, End, a letter); Escape closes and puts focus back on the trigger; Tab closes.",
      "The trigger is what is named: a <Label htmlFor> pointing at SelectTrigger's id, or aria-label on SelectTrigger, both land on the button a screen reader reads (in 1.2 an aria-label on Select landed on its wrapper and named nothing).",
      "Phone: the trigger is a button that opens a modal sheet (accessibilityViewIsModal). The sheet closes by its close button, the screen reader's escape gesture and Android's back button, as well as by choosing a row; its rows are radios.",
      "Inside a FormField with no name of its own, the field's label names the trigger, and it takes the field's description, error, aria-invalid and aria-required. A disabled row is skipped by the keys.",
    ],
  },
  examples: [
    {
      name: "Assignee",
      props: {},
      width: 300,
    },
    {
      name: "Status chip",
      props: { open: false, value: "review", children: statusChip("review") },
      platforms: ["web", "desktop"],
      width: 150,
    },
    {
      name: "Status chip, open",
      props: { value: "review", children: statusChip("review") },
      platforms: ["web", "desktop"],
      width: 200,
    },
    {
      name: "Link on a detail rail",
      props: { value: "high", children: select({ rows: PRIORITIES, value: "high", label: "Priority", trigger: { variant: "link" } }) },
      platforms: ["web", "desktop"],
      width: 260,
    },
    {
      name: "Searchable",
      description: "The phone's sheet filters its rows. On the web and the desktop, a list to type into is a Combobox.",
      props: {
        label: "Parent ticket",
        placeholder: "No parent",
        value: "",
        searchable: true,
        query: "auth",
        searchPlaceholder: "Search tickets",
        activeKey: "AF-1182",
        items: [
          { key: "AF-1182", label: "AF-1182 Auth token refresh loops on wake", supportingText: "In progress" },
          { key: "AF-1204", label: "AF-1204 SSO callback drops the deep link", supportingText: "Backlog" },
          { key: "AF-1219", label: "AF-1219 Rotate the OAuth signing keys", supportingText: "Done", disabled: true },
        ],
      },
      platforms: ["mobile"],
      width: 340,
    },
    {
      name: "Opens above",
      description: "Near the bottom of the window the list opens above the trigger (and flips there by itself when it would not fit below).",
      props: { children: assignee({ content: { side: "top" } }) },
      platforms: ["web", "desktop"],
      width: 300,
    },
    {
      name: "Closed",
      props: { open: false },
      width: 300,
    },
    {
      name: "Invalid",
      props: {
        label: "Channel",
        placeholder: "Pick a channel",
        value: "",
        open: false,
        invalid: true,
        children: assignee({ label: "Channel", id: "select-channel", value: "", placeholder: "Pick a channel", trigger: { invalid: true } }),
      },
      width: 300,
    },
    {
      name: "Disabled, with reason",
      props: {
        label: "Project",
        open: false,
        disabled: true,
        title: "A channel filed under a project stays in it. Move it from the project.",
        value: "atlas",
        items: [{ key: "atlas", label: "Atlas onboarding", icon: "folder-kanban" }],
        children: select({
          rows: [{ key: "atlas", label: "Atlas onboarding", icon: "folder-kanban" }],
          value: "atlas",
          label: "Project",
          id: "select-project",
          trigger: { title: "A channel filed under a project stays in it. Move it from the project." },
        }),
      },
      width: 300,
    },
    {
      name: "Phone sheet",
      props: {
        label: "Move to project",
        value: "billing",
        items: [...PROJECT_ITEMS, { key: "none", label: "No project", icon: "folder" }],
      },
      platforms: ["mobile"],
      width: 375,
    },
  ],
  matrix: [
    {
      prop: "size",
      cases: (["sm", "md", "lg"] as const).map((size) => ({ name: size, props: { children: assignee({ id: `select-size-${size}`, trigger: { size } }) } })),
    },
    {
      prop: "variant",
      cases: (["field", "chip", "link"] as const).map((variant) => ({ name: variant, props: { children: assignee({ id: `select-variant-${variant}`, trigger: { variant } }) } })),
    },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "Near the bottom of the window",
      platforms: ["web", "desktop"],
      handling: "Radix measures the space beside the trigger against the list's height and flips the list to the other side when it does not fit there and there is more room on the other (collision handling); it also keeps the list inside the window as the page scrolls.",
      example: {
        name: "Flipped",
        props: { children: assignee({ content: { side: "top" } }) },
        platforms: ["web", "desktop"],
        width: 300,
      },
    },
    {
      title: "Inside a scrolling list",
      platforms: ["web", "desktop"],
      handling: "The list is portalled to the document and positioned fixed, so the ticket table's scroller cannot clip a dropdown on its last visible row. While it is open the page behind does not scroll and takes no presses, so the list never floats over the wrong row.",
    },
    {
      title: "Long option labels",
      platforms: ["web", "desktop", "mobile"],
      handling: "Rows and the trigger ellipsize on one line; the list never grows wider than its trigger. The full label is the row's tooltip on desktop and its accessible name everywhere. On the phone the label truncates and supportingText takes a second line.",
      example: {
        name: "Narrow",
        props: {
          label: "Channel",
          value: "infra",
          items: CHANNELS.map(({ key, label, supportingText }) => ({ key, label, supportingText })),
          children: select({ rows: CHANNELS, value: "infra", label: "Channel", id: "select-narrow" }),
        },
        width: 220,
      },
    },
    {
      title: "No match, or nothing to choose",
      platforms: ["web", "desktop", "mobile"],
      handling: "On the phone, a filter with no result says \"Nothing matches “zzz”.\" in the sheet, and the filter box keeps focus so the person can fix the typo; an empty list says \"Nothing to choose from.\" On the web a Select with nothing to choose is better disabled with a reason (title on SelectTrigger), and a filter is a Combobox's.",
      example: {
        name: "No match",
        props: {
          label: "Assignee",
          value: "",
          searchable: true,
          query: "zzz",
          searchPlaceholder: "Search people",
          items: [],
        },
        platforms: ["mobile"],
        width: 300,
      },
    },
    {
      title: "Many options",
      platforms: ["web", "desktop", "mobile"],
      handling: "The list caps at 320px and scrolls (with an arrow at either end while there is more), opening on the chosen row; type-ahead jumps by label. Group long lists under headings (SelectGroup, SelectLabel, SelectSeparator). Past roughly fifteen options, or whenever scanning fails (every ticket in a project), use a Combobox. On the phone the sheet scrolls up to 90% of the screen.",
      example: {
        name: "Grouped",
        props: {
          value: "billing",
          children: select({
            rows: [],
            value: "billing",
            label: "Project",
            id: "select-grouped",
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
        platforms: ["web", "desktop"],
        width: 300,
      },
    },
    {
      title: "The chosen value is gone",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value that matches no row (a project deleted on another device) shows the placeholder rather than a stale label, and the form's save is refused with a reason until a new value is chosen. Changes arriving from another device while the list is open update the rows in place.",
    },
    {
      title: "Offline",
      platforms: ["web", "desktop", "mobile"],
      handling: "Options that come from the server (people, projects) are read from the desktop's local cache; the web says \"You're offline. Showing what was already loaded.\" A choice that needs the server to save is refused on the phone while offline, as every send is.",
    },
    {
      title: "Screen reader and text scaled to 130%",
      platforms: ["mobile"],
      handling: "The sheet is modal: focus moves to its title, the screen behind is hidden from VoiceOver and TalkBack, and choosing returns focus to the trigger. Rows grow past 52pt with the text and labels wrap to two lines before truncating.",
    },
  ],
  related: ["radio-group", "menu", "text-field", "combobox", "label"],
  flows: [
    {
      id: "move-a-ticket",
      title: "Change a ticket's status from the table",
      description: "The Status chip in the ticket table is a Select. It opens on the current column, and choosing a row moves the ticket at once while the write goes through behind it.",
      platforms: ["web", "desktop"],
      width: 240,
      steps: [
        {
          kind: "data",
          title: "The chip shows the ticket's column",
          detail: "The rows are the board's own columns with their labels, read from the store on every render, so a renamed column shows its new name here.",
          code: "<Select value={task.col}>…{a.colsOf(task.board).map((c) => <SelectItem key={c.id} value={c.id}>{a.colLabel(task.board, c.id, task.project)}</SelectItem>)}",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The columns come from the board query",
          code: "const { data: board } = useSuspenseQuery(boardQuery(boardId))  // board.columns.map((c) => <SelectItem value={c.id}>…)",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "The Status chip is pressed",
          detail: "A click, or Enter / Space / ↓ with it focused (the spec's web keyboard).",
        },
        {
          kind: "state",
          title: "The select opens itself",
          detail: "Open is the select's own state, not the store's. The list is exactly the chip's width, opens on the chosen row, and flips above the chip when it would not fit below.",
          code: "<Select value={task.col} onValueChange={move}>  // open is Radix's",
        },
        {
          kind: "motion",
          title: "The list pops in under the chip",
          detail: "It grows from the chip's edge (af-in-pop, 220ms).",
          enter: "pop",
        },
        {
          kind: "trigger",
          title: "Done is chosen",
          detail: "A click, or ↑ ↓ then Enter. The pointer and the arrow keys move the same highlight, so two rows are never lit at once. Escape closes without a change.",
        },
        {
          kind: "event",
          title: "onValueChange(value) fires and the list closes",
          code: "onValueChange?.(value)  // 'done'",
        },
        {
          kind: "state",
          title: "The ticket moves, then the service hears",
          detail: "Optimistic, with an activity line: moved this from In review to Done. If the write fails the old list comes back and a toast says Could not move this ticket. Try again.",
          code: "set((s) => ({ tasks: s.tasks.map((x) => (x.id === id ? { ...x, col } : x)) }))  ·  writeThrough(before, …, (w) => w.moveTask(id, col), …)",
        },
        {
          kind: "result",
          title: "The chip reads Done",
          detail: "A ticket with open subtasks refuses Done instead and keeps its status: Finish its subtasks first — 2 of 5 still open.",
        },
      ],
      replay: [
        { step: 0, hold: 1300, platforms: ["desktop"], props: { open: false, value: "review", children: statusChip("review") } },
        { step: 1, hold: 1300, platforms: ["web"], props: { open: false, value: "review", children: statusChip("review") } },
        { step: 2, press: 0, hold: 900, props: { open: false, value: "review", children: statusChip("review") } },
        { step: 4, hold: 1400, props: { open: true, value: "review", children: statusChip("review") } },
        { step: 5, hold: 1100, props: { open: true, value: "review", children: statusChip("review") } },
        { step: 7, hold: 1800, props: { open: false, value: "done", children: statusChip("done") } },
      ],
    },
    {
      id: "pick-from-the-sheet",
      title: "Pick a project from the sheet",
      description: "On the phone the same Select opens a bottom sheet of rows. A single choice is its own confirmation: tapping a row sets the value and closes the sheet.",
      platforms: ["mobile"],
      width: 375,
      steps: [
        {
          kind: "data",
          title: "The screen holds the value and the options",
          detail: "The phone has no Select yet; screens push a list or use RadioGroup. The closest today is Messages' project filter, a sheet of rows that sets a value and closes, which is what this Select does.",
          code: "const projects = useMemo(() => projectsOf(rows.channelRows), [rows])  // <ProjectFilterSheet projects={projects} selected={project} onSelect={setProject} />",
        },
        {
          kind: "trigger",
          title: "The trigger is tapped",
          detail: "The 48pt trigger is the text field's box with a caret. A popover anchored to it would be too small to tap and land under the keyboard, so the phone uses a sheet.",
        },
        {
          kind: "motion",
          title: "The sheet slides up",
          detail: "Titled with the field's label, as tall as its rows up to 90% of the screen. With search on, it opens full height with the keyboard up.",
          enter: "slide-up",
        },
        {
          kind: "trigger",
          title: "Billing v2 is tapped",
        },
        {
          kind: "event",
          title: "onValueChange(key) fires",
          code: "onValueChange?.(item.key)  // ProjectFilterSheet: onSelect(o.value); onClose()",
        },
        {
          kind: "state",
          title: "The screen keeps the value",
          detail: "The Select draws whatever value it is given back; the screen narrows its list from it.",
          code: "onSelect={setProject}",
        },
        {
          kind: "result",
          title: "The sheet closes on the new value",
          detail: "No Done button. VoiceOver and TalkBack focus returns to the trigger, which now reads Billing v2.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          props: {
            label: "Project",
            open: false,
            value: "atlas",
            items: [
              {
                key: "atlas",
                label: "Atlas onboarding",
                supportingText: "14 channels",
                icon: "folder-kanban",
              },
              {
                key: "billing",
                label: "Billing v2",
                supportingText: "6 channels",
                icon: "folder-kanban",
              },
              {
                key: "q4",
                label: "Q4 release train",
                supportingText: "9 channels",
                icon: "folder-kanban",
              },
            ],
          },
        },
        {
          step: 1,
          press: 0,
          hold: 900,
          props: {
            label: "Project",
            open: false,
            value: "atlas",
            items: [
              {
                key: "atlas",
                label: "Atlas onboarding",
                supportingText: "14 channels",
                icon: "folder-kanban",
              },
              {
                key: "billing",
                label: "Billing v2",
                supportingText: "6 channels",
                icon: "folder-kanban",
              },
              {
                key: "q4",
                label: "Q4 release train",
                supportingText: "9 channels",
                icon: "folder-kanban",
              },
            ],
          },
        },
        {
          step: 2,
          hold: 1500,
          props: {
            label: "Project",
            open: true,
            value: "atlas",
            items: [
              {
                key: "atlas",
                label: "Atlas onboarding",
                supportingText: "14 channels",
                icon: "folder-kanban",
              },
              {
                key: "billing",
                label: "Billing v2",
                supportingText: "6 channels",
                icon: "folder-kanban",
              },
              {
                key: "q4",
                label: "Q4 release train",
                supportingText: "9 channels",
                icon: "folder-kanban",
              },
            ],
          },
        },
        {
          step: 3,
          press: 2,
          hold: 1000,
          props: {
            label: "Project",
            open: true,
            value: "atlas",
            items: [
              {
                key: "atlas",
                label: "Atlas onboarding",
                supportingText: "14 channels",
                icon: "folder-kanban",
              },
              {
                key: "billing",
                label: "Billing v2",
                supportingText: "6 channels",
                icon: "folder-kanban",
              },
              {
                key: "q4",
                label: "Q4 release train",
                supportingText: "9 channels",
                icon: "folder-kanban",
              },
            ],
          },
        },
        {
          step: 6,
          hold: 1800,
          props: {
            label: "Project",
            open: false,
            value: "billing",
            items: [
              {
                key: "atlas",
                label: "Atlas onboarding",
                supportingText: "14 channels",
                icon: "folder-kanban",
              },
              {
                key: "billing",
                label: "Billing v2",
                supportingText: "6 channels",
                icon: "folder-kanban",
              },
              {
                key: "q4",
                label: "Q4 release train",
                supportingText: "9 channels",
                icon: "folder-kanban",
              },
            ],
          },
        },
      ],
    },
  ],
};

export default docs;
