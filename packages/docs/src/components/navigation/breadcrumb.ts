import { breadcrumbScene, CHANNEL_TRAIL, recordingPillScene } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";

/** The trail with the recorder's pill an app composes beside it. */
const withPill = (trail: Parameters<typeof breadcrumbScene>[0], word: string, detail: string, paused = false): Scene[] => [...breadcrumbScene(trail), recordingPillScene(word, detail, paused)];

const docs: ComponentDocs = {
  id: "breadcrumb",
  name: "Breadcrumb",
  category: "navigation",
  level: "molecule",
  status: "beta",
  description: "One 44px line across the top of the content, naming where you are and offering the way back up: Projects \\ Release Train \\ #release-train. It holds text and nothing else; an app that has a status to show (a recording's elapsed time) composes it beside the list. Compose it from its parts: BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator and BreadcrumbEllipsis.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "breadcrumb",
      element: "nav",
      required: true,
      description: "The navigation landmark and the bar: a 44px row on the chrome fill with a hairline under it, holding the BreadcrumbList and whatever the app puts beside it (a status pill, pushed to the end with margin-inline-start: auto). It holds whether the trail is folded.",
      props: {
        children: {
          type: "node",
          sample: breadcrumbScene(CHANNEL_TRAIL),
          description: "The BreadcrumbList.",
        },
        expanded: {
          type: "boolean",
          default: true,
          description: "Every crumb is shown. Off, the crumbs a fold=\"hide\" item marks are hidden and the fold=\"show\" ones (the …) are drawn: the first crumb and the current page stay and everything between folds into … , a button that unfolds them in place. The product decides when the trail folds; this prop draws the folded state. Needs three crumbs or more. Left out, the trail holds its own.",
        },
        "aria-label": {
          type: "string",
          description: "The navigation landmark's name. Default: the \"Breadcrumb\" string.",
        },
        onExpandedChange: {
          type: "event",
          args: "expanded: boolean",
          changes: "expanded",
          description: "The … unfolded the trail (true).",
        },
        className: {
          type: "string",
          description: "Classes over the bar, merged over its own (h-auto border-0 bg-transparent px-0 for a trail inside a card).",
        },
      },
    },
    list: {
      slot: "breadcrumb-list",
      element: "ol",
      required: true,
      description: "An ordered list of list items, so a screen reader announces the structure.",
      props: {
        children: { type: "node", description: "The BreadcrumbItems, with a BreadcrumbSeparator between each." },
        className: { type: "string", description: "Classes over the list, merged over its own." },
      },
    },
    item: {
      slot: "breadcrumb-item",
      element: "li",
      description: "One entry of the trail. Only the last gives way to the room, so the current page truncates while the root stays whole.",
      props: {
        children: { type: "node", description: "A BreadcrumbLink, the BreadcrumbPage or a BreadcrumbEllipsis." },
        fold: { type: "enum", options: ["hide", "show"], description: "In a folded trail: hide leaves this crumb out, show draws it only while folded (the stand-in …)." },
        className: { type: "string", description: "Classes over the item, merged over its own." },
      },
    },
    separator: {
      slot: "breadcrumb-separator",
      element: "li",
      description: "The mark between two crumbs: a backslash by the owner's call (ADR-0197), not a chevron. It is hidden from assistive technology, because a spoken \"backslash\" between every crumb is noise.",
      props: {
        children: { type: "node", description: "What sits between the crumbs. Left out, a backslash." },
        fold: { type: "enum", options: ["hide", "show"], description: "Goes with the crumb it leads to: hide leaves it out of a folded trail, show draws it only there." },
        className: { type: "string", description: "Classes over the separator, merged over its own." },
      },
    },
    link: {
      slot: "breadcrumb-link",
      element: "a",
      description: "A crumb that goes somewhere: a real <a href> (or asChild over the router's Link), so ⌘-click and middle-click open a new tab. Without an href (and not asChild) it is a step with no page of its own: plain text (slot breadcrumb-step), not a Tab stop, because a crumb that looks clickable and goes nowhere is worse than one that never looked clickable. An Icon child draws before the words (slot breadcrumb-icon); the words are one line, never wider than 200px (slot breadcrumb-label).",
      props: {
        children: { type: "node", sample: "Projects", description: "The crumb's words, an Icon before them." },
        href: { type: "string", sample: "/projects", description: "Where the crumb goes. Left out, the crumb is a step." },
        asChild: { type: "boolean", default: false, description: "Draws the link's look on its one child, the router's Link." },
        className: { type: "string", description: "Classes over the link, merged over its own." },
      },
    },
    page: {
      slot: "breadcrumb-page",
      element: "span",
      required: true,
      description: "Where you are, the last crumb: aria-current=\"page\", semibold ink, never a link. It is the only crumb that truncates, with its full name as the tooltip.",
      props: {
        children: { type: "node", sample: "#release-train", description: "The words, an Icon before them (lock for a private channel; a public channel's # is part of its label)." },
        className: { type: "string", description: "Classes over the page, merged over its own." },
      },
    },
    ellipsis: {
      slot: "breadcrumb-ellipsis",
      element: "button",
      description: "The … that stands in for the folded crumbs: a button named \"Show the rest of the path\" with aria-expanded=false. Pressing it unfolds the hidden crumbs in place and moves focus to the first of them. Put it in a BreadcrumbItem fold=\"show\".",
      props: {
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "Called before the trail unfolds." },
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <nav> holding an <ol> of <li>: <a href> crumbs (a plain click is the app's router's; ⌘-click and middle-click stay the browser's), plain-text steps and an aria-current leaf; Tailwind classes over the shared spec (packages/core/src/variants/navigation/breadcrumb.ts); the … <button> unfolds a folded trail (`expanded` through useControllable, reported by onExpandedChange)",
      import: "import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from \"@antfabric/ui-react\"",
      notes: [
        "The same 44px strip, directly under the Web top bar and spanning the content column. No traffic lights and no drag region: the browser owns the frame.",
        "The trail comes from the route (each matched route's crumb, read with useMatches), so Back and Forward redraw it and a shared link lands with the right trail.",
        "Crumbs are real links (<a href>, or the router's Link under asChild), so middle-click and ⌘-click open that level in a new browser tab.",
        "The current page names the browser tab: document.title is \"#release-train · Release Train — AntFabric\", after any unread count.",
        "No recording pill. A browser tab cannot run the recorder: capture is the desktop's Rust recorder, and outside Tauri the capture backend refuses everything, so the pill never has a state to show.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Moves through the crumbs that go somewhere; the current page and plain-text crumbs are not stops",
        },
        {
          keys: "Enter",
          action: "Follows the crumb",
        },
        {
          keys: "Enter / Space on …",
          action: "Unfolds the hidden crumbs in place and moves focus to the first one",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <nav> and <ol> as the web, in the desktop app, where the app puts its recording pill (a small Button) after the list",
      import: "import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from \"@antfabric/ui-react\"",
      notes: [
        "Text and nothing else (ADR-0180): no search, no avatar, no menu. If a control is proposed for this strip, that is the old top bar being rebuilt one button at a time and needs its own decision.",
        "The one exception is the recording pill (ADR-0437): a live microphone is a statement about the hardware and the person's privacy, not navigation chrome. The app composes it after the BreadcrumbList (a Button with margin-inline-start: auto): it renders nothing when idle, carries no Pause or Stop (ADR-1101), and clicking it opens Recordings, where those controls live. It is the only elapsed clock in the window, on every screen. It is 26px inside the 44px strip and must never grow it, or every pane below moves down.",
        "Since ADR-5322 the strip spans the whole window, above the nav rail. The window's title bar, its traffic lights and its drag region are the TitleBar's now, drawn above this row, so the first crumb starts at 16px.",
        "The trail is worked out from where you are, in the same order as the screen switch (trailOf mirrors ActiveScreen); it is never stored. Channels, Projects, Meetings, My tasks, Recordings, Inbox and Assistant are roots; a DM sits under Channels \\ Direct messages.",
        "A private channel leads with a 12px lock at reduced opacity and a 6px gap, as the sidebar row draws it; a public channel's # is part of the label.",
        "Folding the middle crumbs into … and the 200px cap on a mid-trail crumb are new in this spec. Today trails are at most three crumbs and never fold.",
        "In the catalogue, pressing … unfolds the trail (it sets `expanded`) so the hidden crumbs come back in place and focus moves to the first of them.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Moves through the crumbs that go somewhere, then the recording pill",
        },
        {
          keys: "Enter / Space",
          action: "Follows the crumb; on the pill, opens Recordings",
        },
        {
          keys: "Enter / Space on …",
          action: "Unfolds the hidden crumbs in place and moves focus to the first one",
        },
      ],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone has no width for a path. A pushed screen's Mobile header carries a back control and the screen's own title, which is the current page; the navigation stack is the trail. Back, the iOS edge swipe and Android back walk up it, and a long-press on the iOS back button lists every screen behind, which is the phone's version of the folded … . The recording time is on the recorder screen itself.",
    },
  },
  a11y: {
    role: "navigation",
    label: "{label}",
    notes: [
      "An ordered list of list items, so a screen reader announces the structure; the backslashes are hidden, because a spoken \"backslash\" between every crumb is noise.",
      "The current page is aria-current=\"page\" and is not a link: it names where you already are.",
      "The recording pill an app composes is a button, never a live region: a clock announced every 250 ms is worse than silence. Its name carries the clock; a title names the destination (\"Open Recordings\").",
      "… is a button named \"Show the rest of the path\" with aria-expanded=false; pressing it unfolds the hidden crumbs in place and moves focus to the first one.",
    ],
  },
  examples: [
    {
      name: "Channel in a project",
      width: 720,
    },
    {
      name: "Direct message",
      props: {
        children: breadcrumbScene([{ label: "Channels" }, { label: "Direct messages" }, { label: "Kenji Watanabe" }]),
      },
      width: 720,
    },
    {
      name: "Private channel",
      props: {
        children: breadcrumbScene([{ label: "Channels" }, { label: "leadership-offsite", icon: "lock" }]),
      },
      width: 720,
    },
    {
      name: "Assistant conversation",
      props: {
        children: breadcrumbScene([{ label: "Assistant", to: "/assistant" }, { label: "Draft the 4.2 release notes" }]),
      },
      width: 720,
    },
    {
      name: "While recording",
      props: {
        children: withPill([{ label: "Meetings" }], "Recording", "00:00:12"),
      },
      platforms: ["desktop"],
      width: 720,
    },
  ],
  matrix: [
    {
      prop: "status",
      cases: [
        { name: "idle", props: { children: breadcrumbScene([{ label: "Meetings" }]) } },
        { name: "live", props: { children: withPill([{ label: "Meetings" }], "Recording", "00:00:12") } },
        { name: "paused", props: { children: withPill([{ label: "Meetings" }], "Paused", "00:00:12", true) } },
        { name: "busy", props: { children: withPill([{ label: "Meetings" }], "Saving…", "00:00:12") } },
      ],
      platforms: ["desktop"],
    },
  ],
  edgeCases: [
    {
      title: "A trail longer than the strip",
      platforms: ["web", "desktop"],
      handling: "First the crumbs between the root and the current page fold into … , which unfolds them in order; the root never folds, so the way back to the top is always one click. Then the current page truncates with an ellipsis and its full name is the tooltip and the accessible name. A mid-trail crumb is never wider than 200px. Unfolding happens as soon as the window is wide enough again.",
      example: {
        name: "Folded",
        props: {
          expanded: false,
          children: breadcrumbScene([
            { label: "Projects", to: "/projects" },
            { label: "Payments Reliability Programme", to: "/projects/payments-reliability" },
            { label: "#payments-incident-war-room" },
          ]),
        },
        width: 420,
      },
    },
    {
      title: "A very long channel name",
      platforms: ["web", "desktop"],
      handling: "The current page is the only crumb that shrinks, so it takes the ellipsis while the root stays whole. The leaf's line height is the body-sm leading, never 1, so descenders are not clipped.",
      example: {
        name: "Long leaf",
        props: {
          children: breadcrumbScene([{ label: "Channels" }, { label: "#customer-escalations-emea-weekend-on-call-rotation" }]),
        },
        width: 360,
      },
    },
    {
      title: "Nothing open",
      platforms: ["web", "desktop"],
      handling: "An organisation with no channels, or the moment before the first list read answers, shows the root alone (ADR-4538), never Channels \\ # with a bare hash naming a channel that is not there. With no conversation open, the destination is where you are.",
      example: {
        name: "Root only",
        props: {
          children: breadcrumbScene([{ label: "Channels" }]),
        },
        width: 720,
      },
    },
    {
      title: "Paused, then saving",
      platforms: ["desktop"],
      handling: "Paused turns the app's pill to say Paused with the time held; after Stop it reads Saving… until the file is written, then disappears. The time always comes from the recorder's own snapshot, so a stopped microphone can never keep counting.",
      example: {
        name: "Paused",
        props: {
          children: withPill([{ label: "Recordings" }], "Paused", "00:12:47", true),
        },
        width: 720,
      },
    },
    {
      title: "macOS traffic lights and full screen",
      platforms: ["desktop"],
      handling: "The window's traffic lights and its drag region belong to the TitleBar, which is drawn above this row, so the first crumb starts at 16px on every OS and in full screen. (1.2 reserved 96px for the lights on this row; the lights prop is gone.)",
    },
    {
      title: "Renamed, moved or deleted elsewhere",
      platforms: ["web", "desktop"],
      handling: "The trail is worked out from live state, so a channel renamed on someone's phone changes here in the same moment as the sidebar. A channel deleted or archived while open drops the trail to its root and the pane shows its own empty state. Offline, the desktop draws the trail from its SQLite cache, and crumbs to screens that need the network still go there and say so.",
    },
    {
      title: "Keyboard only and screen readers",
      platforms: ["web", "desktop"],
      handling: "Tab reaches only crumbs that go somewhere, then … , then the recording pill. A plain-text crumb such as Direct messages is not a stop, because there is no screen behind it. The focus ring is drawn on the crumb's own 3px by 6px padding, so it does not touch the separators.",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop"],
      handling: "The trail runs right to left with the root at the right edge and the recording pill at the left. A crumb's icon sits on the reading side of its words (its margin is logical), and the separators lead toward the next crumb.",
    },
  ],
  related: ["tabs", "navigation-menu", "title-bar", "web-top-bar", "mobile-header", "dropdown-menu", "recording-indicator"],
  flows: [
    {
      id: "go-up-the-trail",
      title: "Go back up to the project",
      description: "The trail is where you are, worked out fresh each time. A crumb that has a screen behind it goes there, and the trail redraws one level up.",
      platforms: ["web", "desktop"],
      width: 600,
      steps: [
        {
          kind: "data",
          title: "The trail is worked out, never stored",
          detail: "trailOf reads where you are, in the same order as the screen switch, and gives each crumb with a screen behind it a go. A project channel is Projects \\ Release Train \\ #release-train; the leaf has no go.",
          code: "const inProject: Crumb = { label: project.name, go: () => a.openProject(project.id) }  // case 'chat': [root, inProject, channelCrumb(s, s.activeChannel)]",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "Each matched route names its crumb",
          detail: "The trail is read from the matched routes, so Back and Forward redraw it and a shared link lands with the right trail.",
          code: "useMatches().filter((m) => m.loaderData?.crumb).map((m) => ({ label: m.loaderData.crumb, to: m.pathname }))",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "Release Train is clicked",
          detail: "Or Enter on it. The current page, #release-train, is plain text and not a Tab stop.",
        },
        {
          kind: "event",
          title: "The link's onClick fires",
          detail: "A plain click is the app's: it routes and prevents the browser's navigation; ⌘-click and middle-click are left alone.",
          code: "<BreadcrumbLink href=\"/projects/release-train\" onClick={(e) => { e.preventDefault(); go('/projects/release-train') }}>",
        },
        {
          kind: "state",
          title: "The store moves to the project",
          detail: "The project's channel list is asked for beside the navigation rather than before it, so opening never waits on the network.",
          code: "openProject: (id) => { void onOpenProject?.(id); set((s) => ({ screen: 'channels', wsMode: 'projects', … })) }",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "The router follows the link",
          detail: "The crumb is a real <a href> from <Link> under asChild, so ⌘-click and middle-click open that level in a new tab; a plain click navigates in place.",
          code: "<BreadcrumbLink asChild><Link to=\"/projects/$projectId\" params={{ projectId: 'release-train' }}>Release Train</Link></BreadcrumbLink>",
          platforms: ["web"],
        },
        {
          kind: "result",
          title: "The trail redraws one level up",
          detail: "Projects \\ Release Train, with Release Train now the current page. Nothing animates: the trail is text and changes when the screen does.",
        },
      ],
      replay: [
        {
          step: 2,
          press: "Release Train",
          hold: 1100,
          props: {
            children: breadcrumbScene(CHANNEL_TRAIL),
          },
        },
        {
          step: 6,
          hold: 1600,
          props: {
            children: breadcrumbScene([{ label: "Projects", to: "/projects" }, { label: "Release Train" }]),
          },
        },
      ],
    },
    {
      id: "open-recordings",
      title: "The recording pill opens Recordings",
      description: "While a meeting is being recorded, the only clock in the window sits at the end of the trail. It is a way to Recordings, not a set of controls.",
      platforms: ["desktop"],
      width: 600,
      steps: [
        {
          kind: "data",
          title: "The pill reads the recorder's own clock",
          detail: "A snapshot from the Rust recorder carries the state and the elapsed time; the app composes the pill and never counts here. Idle draws nothing, and outside Tauri the backend refuses everything, so the pill never appears in a browser.",
          code: "const { state, elapsedMs } = useIndicator().snapshot  // useRecorder(defaultCaptureBackend())",
        },
        {
          kind: "trigger",
          title: "The pill is clicked",
          detail: "Its name is Recording 00:00:12 (an app may name its destination with a title). It carries no Pause or Stop; those live in Recordings.",
        },
        {
          kind: "event",
          title: "The pill's onClick fires",
          code: "onClick={() => openRecordings()}",
        },
        {
          kind: "state",
          title: "The store opens Recordings",
          code: "openRecordings: () => set({ screen: 'channels', wsMode: 'projects', projPane: 'recordings', panel: 'none', … })",
        },
        {
          kind: "result",
          title: "The trail reads Recordings, and the pill keeps counting",
          detail: "The pill is on every screen, so it stays at the end for as long as the recording runs.",
          code: "if (s.projPane === 'recordings') return [{ label: 'Recordings' }]",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          props: {
            children: withPill([{ label: "Meetings" }], "Recording", "00:00:12"),
          },
        },
        {
          step: 1,
          press: "Recording 00:00:13",
          hold: 1000,
          props: {
            children: withPill([{ label: "Meetings" }], "Recording", "00:00:13"),
          },
        },
        {
          step: 4,
          hold: 1600,
          props: {
            children: withPill([{ label: "Recordings" }], "Recording", "00:00:15"),
          },
        },
      ],
    },
  ],
};

export default docs;
