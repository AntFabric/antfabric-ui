import { NOTIFICATION_FILTER, toggleGroupScene, type SegmentWords } from "../../samples";
import type { ComponentDocs, FlowFrame } from "../../types";

const web = ["web", "desktop"] as ("web" | "desktop")[];

/** A strip's scene and the props the rest of an example or a flow frame say over the sample. */
const strip = (segments: SegmentWords[], props: Record<string, unknown> = {}): Record<string, unknown> => ({ children: toggleGroupScene(segments), ...props });

const RECORDINGS: SegmentWords[] = [
  { key: "all", label: "All", count: 14 },
  { key: "mobile", label: "Mobile", count: 5 },
  { key: "desktop", label: "Desktop", count: 8 },
  { key: "shared", label: "Shared with me", count: 1 },
];
const ACTION_ITEMS: SegmentWords[] = [
  { key: "all", label: "All tasks", count: 6 },
  { key: "mine", label: "Assigned to me", count: 2 },
];

const frame = (f: Omit<FlowFrame, "props">, segments: SegmentWords[], props: Record<string, unknown>): FlowFrame => ({ ...f, props: strip(segments, props) });

const docs: ComponentDocs = {
  id: "toggle-group",
  name: "Toggle group",
  category: "inputs",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "A pill track that switches the view of one pane: the chosen segment is raised as a card, and a segment may carry an icon and a count of how many are in it. One segment is chosen (a segmented control) or several (a row of filters). It replaces 1.2's Segmented control: its `items` are ToggleGroupItems now, built on Radix ToggleGroup on the web and the vendored rn-primitives on the phone.",
  props: {},
  parts: {
    root: {
      slot: "toggle-group",
      element: "div",
      primitive: "radix-ui#ToggleGroup.Root",
      required: true,
      description:
        "The track (role radiogroup for one chosen, group for several): a hairline pill on the track fill with the segments inside. It holds what is chosen. On the phone it is the vendored rn-primitives ToggleGroup.Root over a View.",
      props: {
        children: { type: "node", sample: toggleGroupScene(NOTIFICATION_FILTER), description: "The ToggleGroupItems." },
        type: {
          type: "enum",
          options: ["single", "multiple"],
          default: "single",
          description: "single keeps one chosen: pressing the chosen segment changes nothing. multiple lets each segment be on or off, a row of filters, and `value` is the list of the ones that are on.",
        },
        value: {
          type: "string",
          sample: "all",
          description:
            "What is chosen: the segment's value for single (a string), the list of values for multiple. `\"\"`, or a value no segment has, chooses none: no card, for a strip whose panel can be closed. Left out, the group holds its own (start it with defaultValue).",
        },
        defaultValue: { type: "string", description: "What a group that holds its own starts with: a value for single, a list for multiple." },
        size: {
          type: "enum",
          options: ["sm", "md"],
          default: "md",
          platforms: web,
          description: "md segments are 32px tall and sm segments 28px; the track adds its 4px padding and hairline edge around them (42px and 38px). The phone has one size.",
        },
        full: {
          type: "boolean",
          default: false,
          description: "Stretch the track to its column. Segments share the SPARE width (flex 1 1 auto), so a long label keeps its words. Usual on phones.",
        },
        scrollable: {
          type: "boolean",
          default: false,
          description: "The track scrolls sideways instead of squeezing, for labels that cannot fit (localised copy, 130% text).",
        },
        disabled: { type: "boolean", default: false, description: "The whole group, for a write in flight or a person who may read but not change it. A segment can also be disabled alone." },
        "aria-label": { type: "string", sample: "Notifications", description: "The group's accessible name." },
        "aria-controls": {
          type: "string",
          platforms: web,
          description: "The id of the panel the group switches (aria-controls on the group), so a screen reader can jump to it.",
        },
        onValueChange: {
          type: "event",
          args: "value: string | string[]",
          changes: "value",
          description: "Called with what the press, or the key, chose: the segment's value (single) or the list of values (multiple).",
        },
        className: { type: "string", description: "Classes over the track, merged over its own." },
      },
    },
    item: {
      slot: "toggle-group-item",
      element: "button",
      primitive: "radix-ui#ToggleGroup.Item",
      required: true,
      description:
        "One segment (role radio for single, a pressed button for multiple): its words, an Icon before them and a ToggleGroupCount after. Its name joins the count to the words (\"Mentions, 3\"). Chosen, it is the raised card itself: the card fill, the hairline edge and shadow. Focus draws its ring.",
      props: {
        value: { type: "string", required: true, sample: "dms", description: "The segment's key: what the group's value holds and onValueChange reports." },
        children: { type: "node", sample: "DMs", description: "Its words, an Icon before them (or alone, with an aria-label) and a ToggleGroupCount after." },
        disabled: { type: "boolean", default: false, description: "Drawn dimmed, skipped by the arrow keys and by a press; it stays in the group so its place is seen." },
        className: { type: "string", description: "Classes over the segment, merged over its own." },
      },
    },
    card: {
      slot: "toggle-group-card",
      element: "span",
      platforms: ["web", "desktop"],
      internal: true,
      description:
        "The raised card under the chosen segment when one is chosen: the card fill, the hairline edge and shadow. One card travels between segments by transform and width over the slow duration, placed from the chosen segment's measured box; before the strip is measured the chosen segment draws its own. It draws nothing when no segment is chosen or several are.",
      props: {},
    },
    lens: {
      slot: "toggle-group-lens",
      element: "View",
      platforms: ["mobile"],
      internal: true,
      description:
        "iOS 26's selection lens: a clear-glass surface the size of the chosen segment, scaled 1.15, that follows a drag across the strip and settles on the segment under the finger. It exists only while a finger is on the strip, so no still render draws it, and only where glass is on.",
      props: {},
    },
    count: {
      slot: "toggle-group-count",
      element: "span",
      description: "The chip of how many are in the segment, never how many need you: a quiet bordered chip and never the brand colour. 0 draws none; over 99 reads 99+. It is hidden from assistive technology and joins the segment's name.",
      props: {
        count: { type: "number", required: true, sample: 3, description: "How many are in the segment." },
        more: { type: "boolean", default: false, description: "The count is a floor, from a capped read: drawn 100+ and said \"more than 100\"." },
        className: { type: "string", description: "Classes over the chip, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix ToggleGroup: a <div role=\"radiogroup\"> of <button role=\"radio\"> segments (several chosen: a group of pressed buttons) with a roving tabindex, Tailwind classes over the shared spec (packages/core/src/variants/inputs/toggle-group.ts); one chosen: the card is its own part, positioned from the chosen segment and sliding by transform over the slow duration, as 1.2's did (several chosen: each is the card, drawn from Radix's data-state)",
      import: "import { ToggleGroup, ToggleGroupItem, ToggleGroupCount } from \"@antfabric/ui-react\"",
      notes: [
        "Web values are the desktop's (32px segments inside a 42px track). The web profile's taller controls do not apply: a strip is not a press target on its own row.",
        "When the group switches a routed view, pass the router's value to `value` and its setter to `onValueChange`, so the URL holds the choice and back/forward and a shared link land on the same segment.",
        "Pressing a segment sets `value`, and the one card slides under it by transform; under reduced motion it jumps there (the arrow keys also move focus without choosing, as Radix's radio groups do). Before the strip is measured (the server, the first paint) the chosen segment draws its own card in the same place.",
        "An icon is an Icon child before the words (MISSING_COMPONENTS, section 6); an icon-only segment takes an aria-label.",
      ],
      keyboard: [
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves focus to the previous / next segment, wrapping at the ends (in right-to-left, the other way round); Space or Enter chooses it",
        },
        {
          keys: "Home / End",
          action: "Moves focus to the first / last segment",
        },
        {
          keys: "Tab",
          action: "Leaves the group; only the chosen segment (or the first, with none chosen) is in the tab order",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same Radix ToggleGroup as web, at desktop density: 32px segments in a 42px track",
      import: "import { ToggleGroup, ToggleGroupItem, ToggleGroupCount } from \"@antfabric/ui-react\"",
      notes: [
        "Labels are semibold in both states so nothing changes width when the choice moves; only the ink and the card change (text.strong chosen, text.faint not).",
        "Unchosen segments get a label-ink hover (text.muted); there is still no hover fill, because the card is the only fill in the strip.",
        "A strip inside a segmented strip must be the underline Tabs instead: two grooves nested read as two peers.",
      ],
      keyboard: [
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves focus to the previous / next segment",
        },
        {
          keys: "Home / End",
          action: "Moves focus to the first / last segment",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives ToggleGroup: a View (radiogroup) of Pressable segments (accessibilityState.checked), in a horizontal ScrollView when scrollable; Uniwind classes from the same spec, the chosen segment fills itself at once; `value` through useControllable",
      import: "import { ToggleGroup, ToggleGroupItem, ToggleGroupCount } from \"@antfabric/ui-react-native\"",
      notes: [
        "The fill does not travel on the phone: the chosen segment fills itself on the render after the tap, matching V2's FilterChips decision (\"No smooth motion\").",
        "One size: 36pt tall (8 + 20 line + 8) with a 1pt edge on every segment, transparent when unchosen, so nothing moves when the choice does; each segment's touch area grows to 44pt without drawing more.",
        "A count chip is hidden when it is 0, as on the desktop: a chip reading 0 is a worse answer than no chip.",
        "On iOS 26, dragging across a strip that keeps one chosen and does not scroll lifts the chosen segment into a clear-glass lens that follows the finger and settles on the segment under it (1.2's selection lens, a GlassSurface scaled 1.15); a tap chooses the segment on every OS.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Chooses the segment; an unchosen segment washes surface.hover while pressed",
        },
        {
          gesture: "Horizontal swipe",
          action: "Scrolls the strip when scrollable; on iOS 26, on a strip that does not scroll, drags the glass lens and chooses the segment it lands on",
        },
      ],
    },
  },
  a11y: {
    role: "radiogroup",
    label: "{aria-label}",
    notes: [
      "A group that keeps one chosen is role=radiogroup of role=radio segments with aria-checked; several chosen is role=group of buttons with aria-pressed. The count chip is hidden and joins the segment's name instead: \"Mentions, 3\".",
      "The group is one tab stop; the arrow keys move focus to the neighbouring segment, Home and End to the first and last. In a right-to-left tree ArrowRight goes to the previous segment. There is no live region: the panel change is the feedback.",
      "On the phone each segment's touch area is grown to 44pt without drawing more. VoiceOver and TalkBack never read a container's name, so each segment says the group's label after its own, as its hint.",
    ],
  },
  examples: [
    { name: "Notification rail", props: {} },
    { name: "Full width", props: { full: true }, platforms: web, width: 360 },
    { name: "Switches a panel", description: "The group names the panel it switches (aria-controls).", props: { "aria-controls": "notifications-panel" }, platforms: web },
    {
      name: "Tasks with counts",
      props: strip(
        [
          { key: "all", label: "All tasks", count: 23 },
          { key: "mine", label: "Assigned to me", count: 4 },
        ],
        { full: true, "aria-label": "Action items", value: "all" },
      ),
      width: 340,
    },
    {
      name: "Microphone gain",
      props: strip(
        [
          { key: "1", label: "Low" },
          { key: "2", label: "Medium" },
          { key: "3", label: "High" },
        ],
        { full: true, "aria-label": "Microphone gain", value: "2" },
      ),
      platforms: ["mobile"],
      width: 340,
    },
    {
      name: "Small",
      props: strip(
        [
          { key: "day", label: "Day" },
          { key: "week", label: "Week" },
          { key: "month", label: "Month" },
        ],
        { size: "sm", "aria-label": "Calendar range", value: "week" },
      ),
      platforms: web,
    },
    {
      name: "An icon per segment",
      description: "Each segment's Icon before its words, the view's name in the group's label: a layout switch.",
      props: strip(
        [
          { key: "list", label: "List", icon: "list" },
          { key: "board", label: "Board", icon: "layout-grid" },
          { key: "calendar", label: "Calendar", icon: "calendar" },
        ],
        { "aria-label": "Project view", value: "board" },
      ),
      width: 340,
    },
    {
      name: "Several chosen",
      description: "type multiple: each segment is on or off, and value is the list of the ones that are on.",
      props: strip(
        [
          { key: "mentions", label: "Mentions", count: 3 },
          { key: "threads", label: "Threads" },
          { key: "files", label: "Files" },
        ],
        { type: "multiple", "aria-label": "Show in the rail", value: ["mentions", "files"] },
      ),
      width: 340,
    },
  ],
  matrix: [{ prop: "size" }, { prop: "full" }],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "Labels that do not fit",
      platforms: ["web", "desktop", "mobile"],
      handling: "A label never wraps and never truncates first: a two-line segment changes the strip's height and moves everything under it. With full, short labels lend their spare width to long ones (Recordings needed 74 of 76px at the rail's 360px minimum). If the words still do not fit, the strip becomes scrollable rather than clipping a label.",
      example: { name: "Narrow rail", props: { full: true, scrollable: true }, width: 300 },
    },
    {
      title: "A huge count",
      platforms: ["web", "desktop", "mobile"],
      handling: "The chip caps at 99+ so a segment cannot outgrow its neighbours; the exact number stays in the segment's accessible name. A count from a capped read (a 100-row page) is drawn 100+ (`more`) — at least this many — never as a bare 100 that reads as a fact.",
      example: {
        name: "1,204 mentions",
        props: strip(
          [
            { key: "all", label: "All" },
            { key: "mentions", label: "Mentions", count: 1204 },
          ],
          { value: "mentions" },
        ),
      },
    },
    {
      title: "Nothing chosen",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value that matches no segment draws no card at all. Never default to the first segment: a card under Files with no Files panel open is the control telling a lie. Tab then lands on the first segment.",
      example: { name: "Panel closed", props: { value: "" } },
    },
    {
      title: "Count still loading",
      platforms: ["web", "desktop", "mobile"],
      handling: "No chip until the count is known — never 0, never a skeleton. When it arrives the segment widens by the chip.",
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "Segments grow taller with the text (font scale capped at 1.3×). A fixed three-way strip that no longer fits at 393pt switches to scrollable instead of wrapping.",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop", "mobile"],
      handling: "Segments run right to left, and ArrowRight moves toward the end of the reading order.",
    },
    {
      title: "Keyboard-only and screen readers",
      platforms: ["web", "desktop"],
      handling: "Only the chosen segment is tabbable; the arrows move focus and Space or Enter chooses. The focus ring is drawn on the segment, so it is visible whether or not the card is under it.",
    },
  ],
  related: ["tabs", "toggle", "chip", "radio-group", "button"],
  flows: [
    {
      id: "switch-the-view",
      title: "Choose a segment and the list below follows",
      description: "The group only reports the choice. The pane that owns the list keeps the value, re-filters, and passes the value back so the card lands on it.",
      platforms: ["web", "desktop", "mobile"],
      width: 420,
      steps: [
        {
          kind: "data",
          title: "Recordings counts every segment over the whole list",
          detail: "The pane keeps the chosen filter in local state and counts each segment over the unfiltered rows, so switching never moves a count.",
          code: "const [filter, setFilter] = useState<RecordingsFilter>('all')  ·  const counts = countsFor(rows)",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The action items count themselves",
          detail: "A meeting's summary hands its action items down; the group counts all of them and the ones with your name on them.",
          code: "<ToggleGroupItem value='all'>All tasks<ToggleGroupCount count={items.length} /></ToggleGroupItem>",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "The route's search params hold the choice",
          detail: "The filter is in the URL, so back, forward and a shared link land on the same segment. The counts come from the list query already in cache.",
          code: "const { filter = 'all' } = Route.useSearch()",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "A segment is pressed",
          detail: "A click, or ← → then Space on web and desktop; a tap on the phone. Pressing the chosen segment changes nothing.",
        },
        {
          kind: "event",
          title: "onValueChange(value) fires",
          code: "onValueChange?.(value)  // 'desktop'",
        },
        {
          kind: "state",
          title: "The pane re-filters its list",
          detail: "A search already typed stays, and now searches inside the new segment.",
          code: "setFilter(next)  →  const shown = searchRows(filterRows(rows, filter), query)",
          platforms: ["desktop"],
        },
        {
          kind: "state",
          title: "The list narrows to your items",
          detail: "It also folds the list back to its first five, so the new list starts at the top.",
          code: "onValueChange={(next) => { setScope(next); setExpanded(false) }}",
          platforms: ["mobile"],
        },
        {
          kind: "state",
          title: "The URL changes and the loader re-reads",
          code: "navigate({ search: (s) => ({ ...s, filter: next }) })",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The chosen segment fills in place",
          detail: "The raised card slides under the chosen segment by transform over the slow duration (under reduced motion it jumps); on the phone the chosen segment fills itself at once.",
        },
        {
          kind: "result",
          title: "The list matches the segment",
          detail: "Desktop shows only the desktop recordings with every count unchanged. The phone shows the items with your name on them, or says Nothing assigned to you.",
        },
      ],
      replay: [
        frame({ step: 0, hold: 1300, platforms: ["desktop"] }, RECORDINGS, { "aria-label": "Recordings", value: "all" }),
        frame({ step: 2, hold: 1300, platforms: ["web"] }, RECORDINGS, { "aria-label": "Recordings", value: "all" }),
        frame({ step: 3, press: 2, hold: 900, platforms: ["web", "desktop"] }, RECORDINGS, { "aria-label": "Recordings", value: "all" }),
        frame({ step: 8, hold: 1800, platforms: ["web", "desktop"] }, RECORDINGS, { "aria-label": "Recordings", value: "desktop" }),
        frame({ step: 1, hold: 1300, platforms: ["mobile"] }, ACTION_ITEMS, { "aria-label": "Action items", full: true, value: "all" }),
        frame({ step: 3, press: 1, hold: 900, platforms: ["mobile"] }, ACTION_ITEMS, { "aria-label": "Action items", full: true, value: "all" }),
        frame({ step: 8, hold: 1800, platforms: ["mobile"] }, ACTION_ITEMS, { "aria-label": "Action items", full: true, value: "mine" }),
      ],
    },
  ],
};

export default docs;
