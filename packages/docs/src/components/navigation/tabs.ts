import { CHANNEL_SHELF, PRODUCT_AREAS, tabsScene } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "tabs",
  name: "Tabs",
  category: "navigation",
  level: "molecule",
  status: "beta",
  description: "A row of labels on a hairline rule with one brand-coloured bar under the chosen one. It switches what part of a view you are looking at: the channel shelf (Messages, Pinned, Files, Canvas), Upcoming and Past inside a project's Meetings, a phone screen's top filter. A tab may carry a count of how many are in it. On desktop the single bar slides between tabs.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "tabs",
      element: "div",
      primitive: "radix-ui#Tabs.Root",
      required: true,
      description: "Holds which tab is chosen and how the list is drawn. It is a column of the list over its panels (a row for a vertical list). On the phone it is the vendored rn-primitives Tabs.Root over a View.",
      props: {
        children: {
          type: "node",
          sample: tabsScene("Channel shelf", CHANNEL_SHELF),
          description: "The TabsList and a TabsContent for each tab.",
        },
        value: {
          type: "string",
          sample: "messages",
          description: "The chosen tab's value. A value that matches no trigger is allowed and draws no bar, for a strip whose panel can be closed; Tab then lands on the first enabled tab. Never default to the first one. Left out, the tabs hold their own (start it with defaultValue).",
        },
        defaultValue: {
          type: "string",
          description: "The starting tab of tabs that hold their own.",
        },
        orientation: {
          type: "enum",
          options: ["horizontal", "vertical"],
          default: "horizontal",
          description: "horizontal is a strip with the bar under the chosen tab; the arrow keys are left and right (in right-to-left, the other way round). vertical is a column beside its panel with the bar at the end edge; the arrow keys are up and down (MISSING_COMPONENTS, Tabs, orientation).",
        },
        full: {
          type: "boolean",
          default: false,
          description: "Tabs share the SPARE width of the strip (flex 1 0 auto), labels centred, and the bar spans its tab's share. For a narrow column such as the project rail; a wide pane keeps its labels left.",
        },
        rule: {
          type: "boolean",
          default: true,
          description: "Draws the hairline the bar sits on. false only when the container already draws that divider, so there is one line with one owner.",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "Called with the value of the tab chosen, by a click, a tap, Enter, Space or an arrow key.",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over its own.",
        },
      },
    },
    list: {
      slot: "tabs-list",
      element: "div",
      primitive: "radix-ui#Tabs.List",
      required: true,
      description: "The strip of triggers (role tablist): a row that scrolls sideways when they do not fit, with no scrollbar, and a hairline under it (a column with the hairline at its end for orientation vertical). The chosen trigger is scrolled into view when it changes. On the phone it is a horizontal ScrollView.",
      props: {
        children: { type: "node", description: "The TabsTriggers." },
        "aria-label": { type: "string", sample: "Channel shelf", description: "The list's accessible name." },
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    trigger: {
      slot: "tabs-trigger",
      element: "button",
      primitive: "radix-ui#Tabs.Trigger",
      required: true,
      description: "One tab (role tab, aria-selected): its words, an Icon before them and a TabsCount after; anything else after the words is a trailing slot (MISSING_COMPONENTS, Tabs, icon and trailing slot). Its name joins the count to the words (\"Files, 12\"). It draws the brand bar under itself (slot tabs-indicator) once it is chosen. Focus draws its ring inside the tab, since the list scrolls and a scroll box clips an outer ring (audit S2-13).",
      props: {
        value: { type: "string", required: true, sample: "files", description: "The tab's key: the value of the TabsContent it opens, and what onValueChange reports." },
        children: { type: "node", sample: "Files", description: "Its words, an Icon before them and a TabsCount after." },
        disabled: { type: "boolean", default: false, description: "Drawn dimmed and skipped by the arrow keys and by a press; it stays in the list so its place is seen." },
        title: { type: "string", platforms: ["web", "desktop"], description: "A tooltip for a one-word label whose scope is not in the word (\"Files shared in this channel\")." },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    count: {
      slot: "tabs-count",
      element: "span",
      description: "The chip of how many are in the tab, never how many need you: a quiet bordered chip and never the brand colour. 0 draws none; over 99 reads 99+. It is hidden from assistive technology and joins the trigger's name.",
      props: {
        count: { type: "number", required: true, sample: 12, description: "How many are in the tab." },
        more: { type: "boolean", default: false, description: "The count is a floor, from a capped read: drawn 100+ and said \"more than 100\"." },
        className: { type: "string", description: "Classes over the chip, merged over its own." },
      },
    },
    content: {
      slot: "tabs-content",
      element: "div",
      primitive: "radix-ui#Tabs.Content",
      description: "The panel a tab opens (role tabpanel, named by its tab): drawn only while its tab is chosen, and a Tab stop of its own. The tab names it in aria-controls.",
      props: {
        value: { type: "string", required: true, sample: "messages", description: "The value of the tab that opens this panel." },
        children: { type: "node" },
        forceMount: { type: "boolean", description: "Keeps the panel drawn (hidden) while another tab is chosen." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Tabs: a <div role=\"tablist\"> of <button role=\"tab\"> with a roving tabindex, Tailwind classes over the shared spec (packages/core/src/variants/navigation/tabs.ts); ← → (↑ ↓ when vertical) Home End select; the brand bar under each tab scales in with a transition",
      import: "import { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent } from \"@antfabric/ui-react\"",
      notes: [
        "Web uses the desktop's values (a 32px strip, 12px labels). The web profile's taller controls do not apply here: a tab strip is not a row of buttons.",
        "When the tabs switch a routed view (a project's Meetings, a person's profile), pass the router's value to `value` and its setter to `onValueChange`, so the URL holds the choice, Back returns to the previous tab and a shared link lands on the same tab.",
        "The bar scales in under the chosen tab and fades from the one it left (a transform and an opacity over the base duration).",
      ],
      keyboard: [
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves to and selects the previous / next tab; wraps at the ends (in right-to-left, the other way round; ArrowUp / ArrowDown when vertical)",
        },
        {
          keys: "Home / End",
          action: "Selects the first / last tab",
        },
        {
          keys: "Tab",
          action: "Leaves the strip for the panel; only the chosen tab is in the tab order",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same Radix tablist as web at desktop density",
      import: "import { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent } from \"@antfabric/ui-react\"",
      notes: [
        "The bar is 2px tall and sits on the strip's hairline: it reads as a break in the rule, not a second line. The catalogue draws a bar under every tab, scaled to nothing except under the chosen one, so pressing a tab (it sets `value`) shrinks the old bar while the new one grows.",
        "Underlined tabs have no horizontal padding, so the bar is exactly as wide as the word. Labels are semibold whether chosen or not, so nothing changes width while the bar is moving; only the ink changes (text.strong chosen, text.faint not, ADR-1097).",
        "Two uses are sanctioned: a strip inside a pane a segmented strip already chose (Upcoming / Past, ADR-0664), and the channel shelf (ADR-1093). A segmented strip never goes inside a segmented strip; the inner one is always this.",
        "Pass rule={false} when the container draws the divider: the channel shelf puts a + beside its tabs, so the band owns the one line (ADR-1096).",
      ],
      keyboard: [
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves to and selects the previous / next tab",
        },
        {
          keys: "Home / End",
          action: "Selects the first / last tab",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives Tabs: a horizontal ScrollView (role tablist) of Pressable tabs (accessibilityState.selected), Uniwind classes from the same spec; the bar scales in with Animated.timing",
      import: "import { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent } from \"@antfabric/ui-react-native\"",
      notes: [
        "Top tabs sit directly under a pushed screen's header: edge to edge, with the rule across the full width and the first label on the 16pt pane gutter.",
        "44pt tall, 14pt semibold labels, 16pt apart. The bar is under the word.",
        "The bar does not slide on the phone. It moves to the chosen tab on the render after the tap, as V2's filter chips do (\"No smooth motion\").",
        "The chosen label is ink, not the brand colour; the brand colour is the bar's alone, as on desktop.",
        "Choosing a tab that is partly off screen scrolls it to the middle of the strip, as FilterChips does.",
        "Pressing a tab in the catalogue sets `value`; the bar there shrinks and grows between tabs, which the kit does not do (it just moves on the next render).",
        "A vertical list is a column, not a scroll view; it sits beside its panel.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Selects the tab; an unchosen label darkens while pressed",
        },
        {
          gesture: "Horizontal swipe on the strip",
          action: "Scrolls the strip when the tabs do not fit",
        },
      ],
    },
  },
  a11y: {
    role: "tablist",
    label: "{label}",
    notes: [
      "The list is role=tablist and each tab role=tab with aria-selected / accessibilityState.selected; the panel is role=tabpanel, named by its tab, and each tab names its panel in aria-controls.",
      "Arrow keys follow the page direction (in rtl, ArrowRight goes to the previous tab) and skip a disabled tab; a disabled tab is dimmed and not selectable by press. A vertical list moves with ArrowUp and ArrowDown.",
      "The chosen tab is scrolled into view when it changes (web: scrollIntoView, phone: scrolled to the middle of the strip).",
      "The focus ring is drawn inside the tab: the strip scrolls, and a scroll box clips an outset shadow (audit S2-13).",
      "The count chip is hidden and joins the tab's name: \"Files, 12\", or \"Assets, more than 100\" for a capped count.",
      "A tab whose label does not say its scope carries a title (\"Files shared in this channel\"), which the tooltip host shows.",
    ],
  },
  examples: [
    {
      name: "Channel shelf",
      width: 480,
    },
    {
      name: "Upcoming / Past, full width",
      props: {
        full: true,
        value: "upcoming",
        children: tabsScene("Meetings", [
          { key: "upcoming", label: "Upcoming", badge: 3 },
          { key: "past", label: "Past", badge: 18 },
        ]),
      },
      platforms: ["web", "desktop"],
      width: 280,
    },
    {
      name: "Notifications filter",
      props: {
        value: "all",
        children: tabsScene("Filter notifications", [
          { key: "all", label: "All" },
          { key: "dms", label: "DMs", badge: 2 },
          { key: "mentions", label: "Mentions", badge: 3 },
        ]),
      },
      platforms: ["mobile"],
      width: 393,
    },
    {
      name: "Channel details",
      props: {
        value: "members",
        children: tabsScene("#release-train details", [
          { key: "about", label: "About" },
          { key: "members", label: "Members", badge: 24 },
          { key: "files", label: "Files", badge: 12 },
          { key: "pinned", label: "Pinned", badge: 3 },
        ]),
      },
      platforms: ["mobile"],
      width: 393,
    },
    {
      name: "Profile",
      props: {
        value: "about",
        children: tabsScene("Profile", [
          { key: "about", label: "About" },
          { key: "projects", label: "Projects", badge: 4 },
          { key: "meetings", label: "Meetings" },
        ], { about: "Platform engineering, Bengaluru. Ships the mobile release train." }),
      },
      width: 360,
    },
    {
      name: "An icon per tab",
      description: "Each trigger's Icon before its words, the Inbox's count after: the product's areas as one strip.",
      props: {
        value: "chat",
        children: tabsScene("Areas", PRODUCT_AREAS),
      },
      width: 420,
    },
    {
      name: "Vertical, for a section list",
      description: "orientation vertical: the list is a column beside its panel, the bar at the end edge, the arrow keys up and down.",
      props: {
        orientation: "vertical",
        value: "projects",
        children: tabsScene("Areas", PRODUCT_AREAS),
      },
      width: 220,
    },
  ],
  matrix: [
    {
      prop: "full",
    },
    {
      prop: "rule",
    },
  ],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "Nothing chosen",
      platforms: ["web", "desktop", "mobile"],
      handling: "A value that matches no tab (empty, or a key no tab has) chooses none and draws no bar at all; the kit never falls back to the first tab. The channel shelf depends on it: with the details or thread panel open, no shelf tab is showing, and a bar under Files would be the strip telling a lie. When a tab is chosen again the bar is placed there, not slid in from where it last was. Tab then lands on the first enabled tab, the strip's one tab stop while none is chosen.",
      example: {
        name: "Thread panel open",
        props: {
          value: "",
        },
        width: 480,
      },
    },
    {
      title: "Nothing chosen and the first tab disabled",
      platforms: ["web", "desktop", "mobile"],
      handling: "A disabled tab is never chosen for the app: with no value matching, no tab is chosen, and on web and desktop Tab lands on the first enabled tab (Pinned here), from which the arrows move on, skipping the disabled one.",
      example: {
        name: "First tab disabled",
        props: {
          value: "thread",
          children: tabsScene("Channel shelf", [
            { key: "messages", label: "Messages", disabled: true },
            { key: "pinned", label: "Pinned", badge: 3 },
            { key: "files", label: "Files", badge: 12 },
          ]),
        },
        width: 480,
      },
    },
    {
      title: "More tabs than room",
      platforms: ["web", "desktop", "mobile"],
      handling: "Labels never wrap and never truncate: a two-line tab changes the strip's height and moves everything under it. The strip scrolls sideways instead, with no visible scrollbar and a 16px fade at whichever edge has more. Choosing or focusing a tab scrolls it fully into view. On web and desktop a vertical mouse wheel over the strip scrolls it sideways, because most mice have no horizontal wheel.",
      example: {
        name: "Narrow pane",
        width: 220,
      },
    },
    {
      title: "A huge count",
      platforms: ["web", "desktop", "mobile"],
      handling: "The chip caps at 99+ so one tab cannot outgrow its neighbours; the exact number stays in the tab's accessible name. A count from a capped read (one page of 100) is drawn 100+ with `more` on its TabsCount, at least this many, never a bare 100 that reads as a fact (ADR-1026), and is announced as \"Assets, more than 100\".",
      example: {
        name: "Capped counts",
        props: {
          value: "assets",
          children: tabsScene("Project rail", [
            { key: "assets", label: "Assets", badge: 100, badgeMore: true },
            { key: "mentions", label: "Mentions", badge: 1204 },
            { key: "tasks", label: "Tasks", badge: 7 },
          ]),
        },
        width: 360,
      },
    },
    {
      title: "A count that arrives after the strip draws",
      platforms: ["web", "desktop"],
      handling: "No chip until the count is known, never 0 and never a skeleton. When it arrives the tab widens, and the bar re-measures in the same frame: each tab is observed, not just the strip, because a tab can grow inside a strip that does not (ADR-9991, the Assets 334 bug). That re-measure only places the bar; a resize is never a journey.",
    },
    {
      title: "No swipe between panels on the phone",
      platforms: ["mobile"],
      handling: "Swiping the content left or right does not change tab. Horizontal swipes already belong to the rows (Notifications: swipe left for Mark read and Clear, ADR-9418) and to iOS's back gesture from the edge; a panel swipe would fight both. Tabs change by tapping the strip.",
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "Tabs grow taller with the text (font scale is capped at 1.3×) and the bar stays on the rule. A strip that fitted at 100% and no longer does at 393pt becomes scrollable rather than wrapping or shrinking a label.",
    },
    {
      title: "Reduced motion and right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "With reduced motion the desktop and web bar jumps to the chosen tab instead of stretching across; the label inks still cross-fade, since a colour change is not motion. The design tokens' global reduced-motion rule handles this, so the component adds no check of its own. In Arabic or Hebrew the tabs run right to left, ArrowRight moves toward the end of the reading order, and the bar travels leftward to the next tab.",
    },
    {
      title: "Keyboard only and screen readers",
      platforms: ["web", "desktop", "mobile"],
      handling: "Only the chosen tab is in the tab order; the arrows move and select (automatic activation, because every panel here is already loaded or shows its own skeleton). The focus ring is drawn around the label. VoiceOver and TalkBack read \"Mentions, 3, tab, 3 of 3\"; selecting announces through the selected state only, with no live region.",
    },
  ],
  related: ["segmented-control", "chip", "breadcrumb", "navigation-menu"],
  flows: [
    {
      id: "switch-the-shelf",
      title: "Switch the channel shelf to Files",
      description: "The shelf says which part of the channel you are looking at. A tab hands its key to the pane, the pane opens that panel, and the one brand bar travels to it.",
      platforms: ["web", "desktop"],
      width: 480,
      steps: [
        {
          kind: "data",
          title: "Counts come from what the channel already holds",
          detail: "Pinned counts the pinned messages loaded for the channel, Files comes from the channel's info and Canvas rides the channel wire. The chosen tab is worked out from the side panel, so exactly one is always chosen.",
          code: "value={s.panel === 'files' || s.panel === 'canvases' || s.panel === 'pinned' ? s.panel : 'messages'}",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The URL holds the tab",
          detail: "The channel route validates ?panel=, so Back returns to the previous tab and a shared link opens on it. The counts come from the channel query the header already read.",
          code: "const { panel = 'messages' } = Route.useSearch()",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "Files is clicked",
          detail: "Or ← → with the strip focused, which moves and selects. Only the chosen tab is in the Tab order.",
        },
        {
          kind: "event",
          title: "onValueChange fires with the tab's value",
          code: "onValueChange?.('files')",
        },
        {
          kind: "state",
          title: "The pane opens the Files panel",
          detail: "A direct mapping with no toggle, so clicking the chosen tab does nothing; Messages is the way back to the transcript.",
          code: "a.setPanel(next === 'files' || next === 'canvases' || next === 'pinned' ? next : 'none')",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "The router writes the search param",
          detail: "The setter pushes a history entry, so Back returns to the previous tab.",
          code: "navigate({ to: '.', search: (s) => ({ ...s, panel: 'files' }) })",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The bar stretches to Files, then its tail catches up",
          detail: "One bar travels under the strip: the edge in front moves on the quick duration and the edge behind on the slow one, ease-out. Labels change ink only, so nothing changes width while it moves.",
        },
        {
          kind: "result",
          title: "Files is chosen and its panel is open",
          detail: "Files reads in ink, the others faint, and the Files panel sits beside the transcript.",
        },
      ],
      replay: [
        {
          step: 2,
          press: 2,
          hold: 1100,
          props: {
            value: "messages",
            children: tabsScene("Channel shelf", [
              { key: "messages", label: "Messages", title: "Messages in this channel" },
              { key: "pinned", label: "Pinned", badge: 3, title: "Pinned messages in this channel" },
              { key: "files", label: "Files", badge: 12, title: "Files shared in this channel" },
              { key: "canvases", label: "Canvas", badge: 2, title: "Canvases shared in this channel" },
            ]),
          },
        },
        {
          step: 6,
          hold: 1600,
          props: {
            value: "files",
            children: tabsScene("Channel shelf", [
              { key: "messages", label: "Messages", title: "Messages in this channel" },
              { key: "pinned", label: "Pinned", badge: 3, title: "Pinned messages in this channel" },
              { key: "files", label: "Files", badge: 12, title: "Files shared in this channel" },
              { key: "canvases", label: "Canvas", badge: 2, title: "Canvases shared in this channel" },
            ]),
          },
        },
      ],
    },
    {
      id: "who-reacted",
      title: "See who reacted, one emoji at a time",
      description: "A long-press on a reaction opens a sheet with a tab for each emoji on the message. The tab you pick decides whose faces the list shows.",
      platforms: ["mobile"],
      width: 393,
      steps: [
        {
          kind: "data",
          title: "One tab per reaction on the message",
          detail: "Built from the message's own reactions, so the counts are the server's; a reaction whose count has fallen to 0 gets no tab. It opens on the chip that was long-pressed, not the first tab.",
          code: "const tabs = useMemo(() => tabsFor(message), [message])  ·  setActive(initialTabIndex(tabsFor(message), initialEmoji))",
        },
        {
          kind: "trigger",
          title: "👀 is tapped",
          detail: "Each tab has hitSlop either side, so neighbouring targets meet with no dead space. The strip scrolls sideways when the reactions don't fit.",
        },
        {
          kind: "event",
          title: "onValueChange fires with the tab's value",
          detail: "Today's strip is hand-built and passes its index; on this component it passes the emoji.",
          code: "onValueChange?.('👀')",
        },
        {
          kind: "state",
          title: "The sheet keeps the choice itself",
          detail: "Local state, re-seeded only when the sheet opens on a new message, so a re-render never fights the tap.",
          code: "const [active, setActive] = useState(0)",
        },
        {
          kind: "motion",
          title: "The bar is under 👀 on the next render",
          detail: "No slide on the phone, as V2's filter chips. Today's strip also draws the chosen count in the brand colour; this spec keeps the brand colour for the bar alone.",
        },
        {
          kind: "result",
          title: "The list shows who reacted 👀",
          detail: "One line per person with their face and title, scrolling inside the sheet, with the whole list rather than a cap.",
        },
      ],
      replay: [
        {
          step: 1,
          press: 1,
          hold: 1100,
          props: {
            value: "🎉",
            children: tabsScene("Reactions", [
              { key: "🎉", label: "🎉", badge: 4 },
              { key: "👀", label: "👀", badge: 2 },
              { key: "✅", label: "✅", badge: 1 },
            ]),
          },
        },
        {
          step: 4,
          hold: 1600,
          props: {
            value: "👀",
            children: tabsScene("Reactions", [
              { key: "🎉", label: "🎉", badge: 4 },
              { key: "👀", label: "👀", badge: 2 },
              { key: "✅", label: "✅", badge: 1 },
            ]),
          },
        },
      ],
    },
  ],
};

export default docs;
