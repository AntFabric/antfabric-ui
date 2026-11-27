import { COMMAND_GROUPS, COMMAND_SAMPLE, commandScene } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";

/*
 * Web and desktop draw Command from its parts (docs schema v2), 1.2's CommandPalette taken apart: the groups were an array (`groups`, `items`, `filters`,
 * `selected`, `query`), they are now CommandGroup and CommandItem the app writes, in a CommandDialog (the palette itself). The phone has no ⌘K and no
 * floating palette, as in 1.2: its search is the field at the top of the Messages tab.
 */
const web = ["web", "desktop"] as ("web" | "desktop")[];

/** The palette's panel look, for a Command drawn alone in a picture (a CommandDialog draws its own). */
const CARD = "w-135 bg-card border border-border rounded-card shadow-modal overflow-hidden";

const docs: ComponentDocs = {
  id: "command",
  name: "Command",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "⌘K: one field that finds people, channels, projects, meetings and actions, grouped, with the first result highlighted and the arrows moving the highlight while focus stays in the field. In a CommandDialog it drops from the top of the page so the field never moves as results change; used alone it fills whatever holds it. Composed from CommandInput, CommandList, CommandGroup, CommandItem and the rest (1.2's CommandPalette).",
  props: {},
  parts: {
    root: {
      slot: "command",
      element: "div",
      primitive: "cmdk#Command",
      required: true,
      description: "The field and the list, and what filters them. The highlight starts on the first result; ↑ ↓ move it, Enter chooses it, the pointer moves it too, and focus never leaves the field.",
      props: {
        value: { type: "string", description: "The highlighted row's value. Left out, the Command holds its own." },
        onValueChange: { type: "event", args: "value: string", changes: "value", platforms: web, description: "Called with the highlighted row's value as the arrows, the pointer or a new result list move it." },
        shouldFilter: { type: "boolean", default: true, description: "Filters and ranks the rows by the field's text. Off, the rows are the app's own results (a server search), shown as given." },
        filter: { type: "event", args: "value: string, search: string, keywords?: string[]", description: "Replaces the match: returns 0 to hide a row, up to 1 for the best match." },
        loop: { type: "boolean", default: false, description: "↑ from the first row goes to the last and ↓ from the last to the first." },
        label: { type: "string", description: "The Command's accessible name." },
        agentName: { type: "string", description: "The agent Enter asks when nothing matches. Set, CommandEmpty says \"No matches. Press Enter to ask {name}\" and the announcement does too (1.2's emptyAsk); the app draws the ask row." },
        offline: { type: "boolean", default: false, description: "Only what is on this device can be found: said politely when the Command mounts with it and when it turns on (1.2's offline announcement). The app draws the strip (an Alert)." },
        children: { type: "node", required: true, sample: COMMAND_SAMPLE({ footer: true }), description: "The CommandInput, the CommandList and what goes with them." },
        className: { type: "string", sample: CARD, description: "Classes over the root, merged over its own." },
      },
    },
    dialog: {
      slot: "command-dialog-content",
      element: "div",
      primitive: "radix-ui#Dialog.Content",
      description: "The palette: a Command in a window that drops from the top of the page over a blurred backdrop (the scrim, command-dialog-overlay). A press on the backdrop closes it; so does Esc, which first clears what was typed. Focus moves to the field when it opens, Tab stays inside, and focus goes back to the control that had it when it closes. It takes the Command's own props.",
      props: {
        open: { type: "boolean", default: false, sample: true, description: "Open, when the app holds it (with onOpenChange). Left out, the palette holds its own, starting from defaultOpen." },
        defaultOpen: { type: "boolean", default: false },
        onOpenChange: { type: "event", args: "open: boolean", changes: "open", platforms: web, description: "Every open and close: Esc, a press on the backdrop and the app's own (1.2's onClose)." },
        value: { type: "string", description: "The highlighted row's value, when the app holds it. Left out, the palette holds its own." },
        onValueChange: { type: "event", args: "value: string", changes: "value", platforms: web, description: "Called with the highlighted row's value as the arrows, the pointer or a new result list move it." },
        shouldFilter: { type: "boolean", default: true, description: "Filters and ranks the rows by the field's text. Off, the rows are the app's own results (a server search), shown as given." },
        loop: { type: "boolean", default: false, description: "↑ from the first row goes to the last and ↓ from the last to the first." },
        agentName: { type: "string", description: "The agent Enter asks when nothing matches: CommandEmpty and the announcement say so (1.2's emptyAsk)." },
        offline: { type: "boolean", default: false, description: "Only what is on this device can be found: said politely when the palette opens with it and when it turns on (1.2's offline announcement)." },
        modal: { type: "boolean", default: true, description: "The page behind is inert and does not scroll, and focus stays inside. Off, the page stays usable while the palette is open." },
        "aria-label": { type: "string", description: "The palette's accessible name. Default: the label string (\"Command palette\")." },
        className: { type: "string", description: "Classes over the panel, merged over its own: a width (w-dialog-md; the default is w-135, 540px)." },
        overlayClassName: { type: "string", description: "Classes over the backdrop, merged over its own: how far from the top of the window it drops (pt-24; the default is 56px)." },
        onCloseAutoFocus: { type: "event", args: "event: Event", description: "Called as focus goes back to the control that had it; event.preventDefault() leaves it where it is." },
        children: { type: "node", description: "The CommandInput, the CommandList and what goes with them." },
      },
    },
    input: {
      slot: "command-input",
      element: "input",
      primitive: "cmdk#Command.Input",
      required: true,
      description: "The search field: a magnifier, the input (role combobox, with aria-activedescendant on the highlighted row), a spinner while results are coming and, inside a CommandDialog, the ESC key cap that closes it. The hairline under the field darkens while the keyboard is in it (WCAG 2.4.7).",
      props: {
        value: { type: "string", default: "", description: "What the field holds, when the app holds it (with onValueChange). Left out, the field holds its own." },
        onValueChange: { type: "event", args: "value: string", changes: "value", platforms: web, description: "Called with the field's text at every change: the app's search (1.2's onQueryChange)." },
        placeholder: { type: "string", description: "Shown while the field is empty. Default: the placeholder string (\"Search\"); AntFabric's copy says \"Search people, channels, projects, or DM someone…\"." },
        escapeHint: { type: "boolean", description: "Draws the ESC key cap at the end of the field. Default: on inside a CommandDialog, off elsewhere. It reads ESC on every platform, as the design has it (1.2 drew ⎋ on a Mac)." },
        searching: { type: "string", description: "The results are still coming: a spinner named by this sits at the end of the field (1.2's loading). Empty draws none." },
        children: { type: "node", description: "What trails the field after the spinner and the key cap." },
        className: { type: "string" },
      },
    },
    list: {
      slot: "command-list",
      element: "div",
      primitive: "cmdk#Command.List",
      required: true,
      description: "The scrolling column of results, 340px at most (role listbox, named \"Search results\"). The highlighted row is kept in view as the arrows move it.",
      props: {
        "aria-label": { type: "string", description: "The list's accessible name. Default: the results string (\"Search results\")." },
        children: { type: "node", description: "The groups, rows, an empty state and a loading line." },
        className: { type: "string", description: "Classes over the list, merged over its own: its largest height (max-h-64)." },
      },
    },
    empty: {
      slot: "command-empty",
      element: "div",
      primitive: "cmdk#Command.Empty",
      description: "What the list says when no row matched (1.2's empty state): drawn only then. With shouldFilter off the app draws it when its own results are empty. The line to ask an agent instead (1.2's ask row) is a CommandItem with forceMount.",
      props: { children: { type: "node", sample: "No matches", description: "What it says. Default: the empty string (\"No matches\")." }, className: { type: "string" } },
    },
    group: {
      slot: "command-group",
      element: "div",
      primitive: "cmdk#Command.Group",
      description: "Rows under one heading (Recent, People, Channels), a hairline parting it from the group above. A group none of whose rows match is not drawn.",
      props: {
        heading: { type: "string", sample: "People", description: "The group's heading, which names it for a screen reader." },
        forceMount: { type: "boolean", default: false, description: "Draws the group even when none of its rows match." },
        children: { type: "node", description: "The group's rows." },
        className: { type: "string" },
      },
    },
    item: {
      slot: "command-item",
      element: "div",
      primitive: "cmdk#Command.Item",
      required: true,
      description: "A result row (role option): a 30px slot for an icon or an avatar, the words (one line, truncated), a status after them and a key hint or word at the end. The highlighted row is washed: the first result, the one the arrows reach, the one under the pointer.",
      props: {
        value: { type: "string", sample: "release-train", description: "What the row is known by: what onValueChange reports and what the field's text is matched against. Default: its words." },
        keywords: { type: "array", description: "Extra words the field's text also matches (an alias, a person's handle)." },
        disabled: { type: "boolean", default: false, description: "Faded; the arrows skip it and Enter does nothing." },
        forceMount: { type: "boolean", default: false, description: "Draws the row even when the field's text does not match it (the ask row, a result the server ranked)." },
        onSelect: { type: "event", args: "value: string", platforms: web, description: "The row was chosen: a press, or Enter on the highlighted row (1.2's onSelect)." },
        children: { type: "node", sample: ["release-train"], description: "In order: an <Icon> or an <Avatar>, the words, a CommandItemStatus, a CommandShortcut." },
        className: { type: "string" },
      },
    },
    itemStatus: {
      slot: "command-item-status",
      element: "span",
      description: "A row's status (a person's: \"Release captain this week\"), faint, inline after its words so the rows keep one height.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    shortcut: {
      slot: "command-shortcut",
      element: "span",
      description: "What trails a row: a <Kbd variant=\"bare\"> for a shortcut, or a word saying what Enter will do (Channel, Open). It is for eyes: a row that owns a shortcut sets aria-keyshortcuts itself.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    separator: {
      slot: "command-separator",
      element: "div",
      primitive: "cmdk#Command.Separator",
      description: "The hairline between two groups. It is drawn while the field is empty; typing hides it, as the groups it parts are being filtered (alwaysRender keeps it).",
      props: { alwaysRender: { type: "boolean", default: false }, className: { type: "string" } },
    },
    loading: {
      slot: "command-loading",
      element: "div",
      primitive: "cmdk#Command.Loading",
      description: "The line under the results while a search is still running (1.2's loading): a spinner and its words. Rows already known stay above it.",
      props: { children: { type: "node", sample: "Searching…" }, progress: { type: "number", description: "0 to 100, when the load has a measure." }, className: { type: "string" } },
    },
    footer: {
      slot: "command-footer",
      element: "div",
      description: "The strip along the foot (1.2's hints): key hints and what Enter asks, on the recessed fill with a hairline above. Not read by a screen reader.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "cmdk (cmdk#Command) behind the kit's primitives/command seam, drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/command.ts); the palette is Radix's Dialog around it, so it is modal, traps focus and returns it. The field is role=combobox over a role=listbox of role=option rows; the highlight is aria-selected / data-selected, kept by cmdk",
      import: "import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem } from \"@antfabric/ui-react\"",
      notes: [
        "1.2's palette gets what MISSING_COMPONENTS (section 8) asked for: a press on the backdrop closes it, a modal mode, a top offset (overlayClassName), the ESC key cap reads ESC on a Mac, and the first result is highlighted.",
        "The rows are the app's. With shouldFilter on, cmdk matches the field's text against each row's value and keywords and ranks them; with it off (a server search, as 1.2's palette was) the rows are shown as given and the app drives the field with value and onValueChange.",
        "Filter pills, the offline strip and the hints along the foot are not parts: the app composes them (a row of Buttons under the input, an Alert, a CommandFooter). 1.2's loading, offline and ask states are a CommandLoading, an Alert and a CommandItem with forceMount.",
        "Esc clears the field first and closes from an empty one. Enter chooses the highlighted row; with no row, the app's own handler on the field's keydown asks the agent.",
      ],
      keyboard: [
        { keys: "↑ / ↓", action: "Moves the highlight, in view; with loop it wraps" },
        { keys: "Home / End", action: "First / last row" },
        { keys: "Enter", action: "Chooses the highlighted row" },
        { keys: "Esc", action: "Clears the field; from an empty field, closes the palette" },
        { keys: "Tab", action: "Stays inside the palette" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web",
      import: "import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem } from \"@antfabric/ui-react\"",
      notes: ["Key hints are drawn on the desktop; the web draws webShortcut where the browser owns the shortcut."],
    },
    mobile: {
      status: "not-applicable",
      alternative:
        "A phone has no ⌘K and no floating palette. Search is the field at the top of the Messages tab (\"Search Conversations\", and \"Search Channels\", \"Search Project Channels\", \"Search DMs\" on each filter), which narrows the list by name and project tag — never by message text, because the platform has no message-search endpoint. Finding a person to message is the New message sheet; a question in words goes to Fabric on the Assistant tab.",
    },
  },
  a11y: {
    role: "dialog",
    label: "{aria-label || \"Command palette\"}",
    notes: [
      "The palette is a modal dialog named by aria-label (default \"Command palette\"); the field is a combobox (aria-expanded, aria-controls the list, aria-activedescendant the highlighted row) and the list a listbox named \"Search results\" of options. Focus stays in the field; the arrows move aria-activedescendant.",
      "How many results there are (or that there are none), and a search that is still running, are said once through the page's announcer, never as a region that arrives holding its text: the app announces them from its own results (1.2's palette did it itself).",
      "The ESC key cap and the footer's hints are aria-hidden: the keys are the dialog's own.",
    ],
  },
  examples: [
    {
      name: "AntFabric's palette",
      description: "Recent picks first, then people, channels, meetings and actions; the first result is highlighted.",
      props: { children: COMMAND_SAMPLE({ footer: true }), className: CARD },
    },
    {
      name: "A search with one match",
      props: {
        children: COMMAND_SAMPLE({ value: "kenji", groups: [{ label: "People", rows: [COMMAND_GROUPS[0]!.rows[1]!] }], footer: false }),
        className: CARD,
      },
    },
    {
      name: "Nothing matched",
      description: "The empty line, with the agent to ask under it.",
      props: { children: commandScene({ placeholder: "Search people, channels, projects, or DM someone…", value: "zzzz", groups: [], empty: "No matches. Press Enter to ask Fabric", footer: true, askHint: "No match? Enter asks Fabric" }), className: CARD },
    },
    {
      name: "A hairline between two groups",
      description: "CommandSeparator, drawn while the field is empty.",
      props: { children: commandScene({ groups: [{ label: "People", rows: [COMMAND_GROUPS[1]!.rows[0]!] }, "separator", COMMAND_GROUPS[4]!], footer: false }), className: CARD },
    },
    {
      name: "Still searching",
      description: "Rows already known stay; a loading line sits under them.",
      props: { children: commandScene({ groups: [COMMAND_GROUPS[1]!], loading: "Searching people…" }), className: CARD },
    },
    {
      name: "In a CommandDialog",
      description: "The palette itself: dropped from the top over a blurred backdrop.",
      props: {
        children: [
          { el: "component", use: "command.dialog", props: { open: true, shouldFilter: false }, children: COMMAND_SAMPLE({ footer: true }) },
        ] as Scene[],
      },
    },
  ],
  states: ["hover", "focus"],
  edgeCases: [
    {
      title: "Nothing matches and an agent can be asked",
      platforms: ["web", "desktop"],
      handling: "CommandEmpty says so (\"No matches. Press Enter to ask Fabric\") and the app draws one CommandItem with forceMount that asks: Enter chooses it as it would a result. With no agent the empty state is \"No matches\" and there is no hint.",
    },
    {
      title: "The directory is still answering",
      platforms: ["web", "desktop"],
      handling: "Rows already known (from the cache) stay and a CommandLoading sits under them; the field's spinner (searching) says the same to a screen reader once.",
    },
    {
      title: "Only what is on this device can be found",
      platforms: ["web", "desktop"],
      handling: "An offline strip (an Alert) sits under the field and is said once through the announcer when the palette opens or the connection changes while it is open.",
    },
    {
      title: "An IME is composing",
      platforms: ["web", "desktop"],
      handling: "cmdk ignores an Enter that commits an IME's candidate: it does not choose a row, and Esc cancels the composition before it clears or closes.",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop"],
      handling: "The slot leads on the reading side; the hint and the key cap trail on the mirrored side.",
    },
  ],
  related: ["dialog", "search-field", "kbd", "dropdown-menu"],
  flows: [],
};

export default docs;
