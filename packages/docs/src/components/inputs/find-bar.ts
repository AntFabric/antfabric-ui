import type { ComponentDocs } from "../../types";

const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "find-bar",
  name: "FindBar",
  category: "inputs",
  level: "molecule",
  status: "draft",
  kind: "pattern",
  description:
    "Find in a conversation or a document: the kit's SearchField, where the match on show stands (\"3 of 12\", or \"No results\"), and previous, next and close. The app finds the words and passes `total`; the bar asks for the match to show through `onCurrentChange`, and the content draws the matches (RichText's `highlight`). Enter shows the next match, Shift+Enter the one before, Escape closes the bar and gives focus back to what opened it.",
  props: {},
  parts: {
    root: {
      slot: "find-bar",
      element: "div",
      required: true,
      description: "A <div role=\"search\"> on the popover's surface, with its edge and the menu's shadow: it floats over what it searches. It takes focus when it appears.",
      props: {
        value: {
          type: "string",
          default: "",
          sample: "release notes",
          description: "What is being found. Pass it with `onValueChange` to keep it in the app's state.",
        },
        total: {
          type: "number",
          default: 0,
          sample: 12,
          description: "How many matches the app found for `value`. Zero, with words in the field, says \"No results\" and disables previous and next.",
        },
        current: {
          type: "number",
          default: 0,
          sample: 3,
          description: "The match on show, counted from 1 (0 while there are none). Drawn as \"3 of 12\".",
        },
        expanded: {
          type: "boolean",
          default: true,
          description: "Whether the bar is drawn. Escape and the ✕ ask to close it (`onExpandedChange(false)`), after giving focus back to what had it when the bar opened.",
        },
        placeholder: {
          type: "string",
          default: "",
          sample: "Find in #platform-eng",
          description: "What the field says while empty, over the built-in \"Find\". Say what is searched.",
        },
        loading: {
          type: "boolean",
          default: false,
          description: "The app is still finding (a long history): the field's glass becomes a spinner.",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "The words changed: find them, pass `total`, and move `current` to the first match.",
        },
        onCurrentChange: {
          type: "event",
          args: "current: number",
          changes: "current",
          description: "Next or previous was asked for (Enter, Shift+Enter, the arrows), with the match to show. It wraps round at either end. Scroll that match into view and mark it current.",
        },
        onExpandedChange: {
          type: "event",
          args: "expanded: boolean",
          changes: "expanded",
          description: "Escape or the ✕ closed the bar.",
        },
        className: {
          type: "string",
          description: "Classes over the bar, merged over its own.",
        },
        classNames: {
          type: "object",
          description: "Classes per part, keyed by slot (find-bar-field, find-bar-count, find-bar-previous, find-bar-next, find-bar-close), merged over each part's own.",
        },
      },
    },
    field: {
      slot: "find-bar-field",
      element: "div",
      internal: true,
      description: "The kit's SearchField, taking the room the rest leaves. Its ✕ clears the words; Escape in it closes the bar.",
      props: {},
    },
    count: {
      slot: "find-bar-count",
      element: "span",
      internal: true,
      description: "Where the match on show stands, \"3 of 12\" in tabular figures, or \"No results\" in the danger ink. Drawn only while the field holds words; said as it changes.",
      props: {},
    },
    previous: {
      slot: "find-bar-previous",
      element: "button",
      internal: true,
      description: "An icon Button (chevron up) that shows the match before, named \"Previous match\". Disabled with no matches.",
      props: {},
    },
    next: {
      slot: "find-bar-next",
      element: "button",
      internal: true,
      description: "An icon Button (chevron down) that shows the match after, named \"Next match\". Disabled with no matches.",
      props: {},
    },
    close: {
      slot: "find-bar-close",
      element: "button",
      internal: true,
      description: "An icon Button (✕) that closes the bar, named \"Close find\".",
      props: {},
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div role=\"search\"> holding the kit's SearchField and three icon Buttons; classes from the shared spec (packages/core/src/variants/inputs/find-bar.ts)",
      import: "import { FindBar } from \"@antfabric/ui-react\"",
      notes: [
        "Open it from the app's own shortcut (Mod+F in a conversation): the bar takes focus when it appears, with the field's words selected, and remembers what had focus.",
        "The bar does not find anything itself. The app finds the words (in what it has loaded, or on the server), passes `total`, and draws the matches in the content: RichText marks them with `highlight`, the current one with `highlightCurrent`.",
        "Where the match stands is said as it changes (\"3 of 12\", \"No results\"), never on the first draw.",
      ],
      keyboard: [
        { keys: "Enter", action: "Shows the next match (from the last, the first)" },
        { keys: "Shift+Enter", action: "Shows the match before (from the first, the last)" },
        { keys: "Escape", action: "Closes the bar and gives focus back to what opened it" },
        { keys: "Tab", action: "Moves through the field, previous, next and close" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same bar as web, at desktop density",
      import: "import { FindBar } from \"@antfabric/ui-react\"",
      keyboard: [
        { keys: "Enter", action: "Shows the next match" },
        { keys: "Shift+Enter", action: "Shows the match before" },
        { keys: "Escape", action: "Closes the bar and gives focus back to what opened it" },
      ],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone has no find bar over a conversation: search opens its own screen (a SearchField over a list of results), and a result opens the conversation at that message.",
    },
  },
  a11y: {
    role: "search",
    notes: [
      "The field is a searchbox named by the placeholder; previous, next and close are named buttons, and previous and next are disabled while there are no matches.",
      "Where the match on show stands is announced politely as it changes, through the page's announcer: the count is never a live region.",
      "Focus moves into the field when the bar appears and back to what had it when it closes, by Escape or the ✕.",
    ],
  },
  examples: [
    { name: "Matches", width: 420 },
    { name: "No results", props: { value: "quarterly okr", total: 0, current: 0 }, width: 420 },
    { name: "Empty field", props: { value: "", total: 0, current: 0 }, width: 420 },
    { name: "Still finding", props: { loading: true, total: 0, current: 0 }, width: 420 },
  ],
  edgeCases: [
    {
      title: "The last match, then next",
      platforms: web,
      handling: "Next from the last match shows the first, and previous from the first shows the last: `onCurrentChange` wraps round.",
      example: { name: "On the last match", props: { total: 12, current: 12 }, width: 420 },
    },
    {
      title: "Many matches",
      platforms: web,
      handling: "The count keeps tabular figures on one line, so \"128 of 1,204\" never wraps or jitters as it changes; the field gives up the room.",
      example: { name: "Many matches", props: { total: 1204, current: 128 }, width: 420 },
    },
    {
      title: "The opener is gone",
      platforms: web,
      handling: "When what had focus when the bar opened is no longer on the page, closing hands focus to the nearest control that stays.",
    },
  ],
  related: ["search-field", "rich-text", "command"],
  flows: [
    {
      id: "find-in-conversation",
      title: "Find in a conversation",
      description: "Mod+F opens the bar over the conversation; the app finds the words in the messages it has loaded, RichText marks them, and Enter walks through them.",
      platforms: web,
      steps: [
        { kind: "trigger", title: "Press Mod+F in #platform-eng" },
        { kind: "state", title: "The app opens the bar", code: "setFinding(true)" },
        { kind: "trigger", title: "Type \"release notes\"" },
        { kind: "event", title: "The words reach the app", code: "onValueChange(\"release notes\")" },
        { kind: "state", title: "The app counts the matches and shows the first", code: "setHits(find(messages, q)); setAt(1)" },
        { kind: "result", title: "\"1 of 12\", and the messages mark every match" },
        { kind: "trigger", title: "Press Enter" },
        { kind: "event", title: "The next match is asked for", code: "onCurrentChange(2)" },
        { kind: "result", title: "\"2 of 12\", scrolled to that message" },
      ],
      replay: [
        { step: 1, hold: 1200, props: { value: "", total: 0, current: 0 } },
        { step: 3, hold: 1200, props: { value: "release notes", total: 0, current: 0, loading: true } },
        { step: 5, hold: 1400, props: { value: "release notes", total: 12, current: 1 } },
        { step: 8, hold: 1600, props: { value: "release notes", total: 12, current: 2 } },
      ],
      width: 420,
    },
  ],
};

export default docs;
