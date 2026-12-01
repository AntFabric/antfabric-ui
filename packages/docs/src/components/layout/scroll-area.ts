import type { ComponentDocs } from "../../types";
import { scene, text } from "./scenes";

const MESSAGES = [
  "Priya: the migration plan is in the doc",
  "Tomás: reviewing it now",
  "Fabric: summarised 148 unread messages from #design-crit",
  "Priya: ship the checkout copy today",
  "Tomás: copy is approved",
  "Fabric: the staging build is green",
].map((line) => text(line));

const TRUNCATE = { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
const ROWS = [
  ["platform-engineering-and-release-coordination", 12],
  ["design-crit-weekly-review-notes-and-follow-ups", 3],
  ["checkout-revamp-experiment-results-and-rollout", 41],
  ["launch-plan", 1],
].map(([name, count]) => scene("row", { gap: "2", align: "center", children: [{ el: "text", text: name, style: TRUNCATE }, scene("badge", { count, label: "unread" })] }));

const docs: ComponentDocs = {
  id: "scroll-area",
  name: "ScrollArea",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A region that scrolls: a message list, a settings column, a wide table. Give it a size and it scrolls what does not fit, along y, x or both. On the web it is Radix's ScrollArea with the kit's bars (or, with scrollbar native, a plain scrolling element with the platform's own), and it takes focus (with the kit's ring) while it has something to scroll, so a keyboard can scroll it with the arrow keys; give it an aria-label. On the phone it is a ScrollView.",
  props: {},
  parts: {
    root: {
      slot: "scroll-area",
      element: "div",
      primitive: "radix-ui#ScrollArea.Root",
      description: "The clipped box, with a viewport inside and the bars that show the scrolling. The phone's is a View around a ScrollView (react-native ScrollView).",
      required: true,
      props: {
        children: { type: "node", sample: [scene("stack", { gap: "2", children: MESSAGES })], description: "What scrolls." },
        axis: { type: "enum", options: ["y", "x", "both"], default: "y", description: "Which way it scrolls. both scrolls two ways and draws a corner." },
        scrollbar: {
          type: "enum",
          options: ["drawn", "native"],
          default: "drawn",
          platforms: ["web", "desktop"],
          description:
            "Whose scrollbars it shows. drawn is the kit's own bars over Radix. native draws none of them and hides nothing: the viewport is a plain element with overflow auto along axis, so the platform's own scrollbars show (an overlay bar on macOS, a classic one on Windows). viewportRef, aria-label, className and the focusable region work as before, and onScroll runs on the viewport. Not applicable on the phone, whose ScrollView already draws the system's bars.",
        },
        "aria-label": { type: "string", platforms: ["web", "desktop"], sample: "Messages", description: "The region's accessible name. A region that scrolls is focusable, and a focusable region needs a name." },
        viewportRef: {
          type: "object",
          platforms: ["web", "desktop"],
          description:
            "A ref to the viewport, the element that scrolls (a React ref object or callback ref to an HTMLDivElement). ref stays on the root, which is only the clipped box. Set scrollTop on it to scroll from code, or read it. On the phone the ScrollView is not reachable through this kit's props.",
        },
        className: { type: "string", description: "Classes over the area, merged over its own. Its size goes here (h-64, grow); without one it is as tall as what it holds." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix ScrollArea (Root, Viewport, Scrollbar, Thumb, Corner) drawn from the shared spec; the viewport is focusable only while it overflows", import: 'import { ScrollArea } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same, at desktop density", import: 'import { ScrollArea } from "@antfabric/ui-react"' },
    mobile: {
      status: "ready",
      base: "A View around a ScrollView; the bars are the system's",
      import: 'import { ScrollArea } from "@antfabric/ui-react-native"',
      notes: ["scrollbar is not applicable here: the ScrollView already draws the platform's own bars, which is what scrollbar=\"native\" asks of the web."],
    },
  },
  a11y: { role: "region", label: "{aria-label}", notes: ["While it scrolls it is a focusable region named by aria-label; the arrow keys, Page Up and Page Down scroll it. When everything fits it is neither focusable nor a region."] },
  examples: [
    { name: "Messages", description: "A height of 120 and six lines: it scrolls, and takes focus.", props: { style: { height: 120 } }, width: 320 },
    {
      name: "Native scrollbars",
      description: "scrollbar native: the same box with the platform's own bars instead of the kit's.",
      props: { scrollbar: "native", style: { height: 120 } },
      platforms: ["web", "desktop"],
      width: 320,
    },
    { name: "Everything fits", props: { style: { height: 240 } }, width: 320 },
    { name: "Wide", description: "axis x: a row too wide for its box scrolls sideways.", props: { axis: "x", "aria-label": "Filters", children: [scene("row", { gap: "2", children: ["Unread", "Mentions", "Threads", "Saved", "Drafts", "Sent", "Archived"].map((t) => scene("button", { variant: "secondary", size: "sm", children: t })) })], style: { height: 56 } }, width: 280 },
  ],
  edgeCases: [
    {
      title: "Long rows in a narrow column",
      platforms: ["web", "desktop"],
      handling:
        "Radix wraps the viewport's content in a table-display box that grows to the widest row, so a row that should truncate would run past the column and push its trailing badge or chevron out of view. Scrolling along y only (the default) lays that wrapper out as a block at the viewport's width, so a `truncate` label gives way and the badge stays in view. `axis=\"x\"` and `\"both\"` keep the table box, so content can still grow wider than the viewport and scroll sideways. The phone's ScrollView lays its content out at the view's width already.",
      example: {
        name: "Truncating rows with a badge",
        props: { "aria-label": "Channels", children: [scene("stack", { gap: "2", children: ROWS })], style: { height: 120 } },
        width: 200,
      },
    },
    {
      title: "Scroll to the end from code",
      platforms: ["web", "desktop"],
      handling:
        "ref is the root, which does not scroll; viewportRef is the viewport, which does. A message list that follows new messages sets its scrollTop through it: `const list = useRef<HTMLDivElement>(null); useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [messages.length]); <ScrollArea aria-label=\"Messages\" viewportRef={list} className=\"h-64\">…</ScrollArea>`. The ref is set once the area has mounted, never during the server render. The phone has no equivalent prop: its ScrollView is inside the kit.",
    },
  ],
  matrix: [{ prop: "axis", width: 240 }],
  related: ["pane", "stack"],
};

export default docs;
