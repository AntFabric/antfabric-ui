import type { ComponentDocs } from "../../types";

const STEPS = ["micro", "caption", "body-sm", "body", "title", "lead", "h3", "h2", "h1", "display"];

const docs: ComponentDocs = {
  id: "text",
  name: "Text",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "Words in one of the type roles, an ink and a weight, in Geist (or its mono for code). It sets the size, line height, face and colour together, so a screen never restyles a span by hand. The element is a <span>; asChild draws the type on the element it should be (an <h2>, a <p>). On the phone it is the kit's Text: it scales with Dynamic Type, and a weight is a font file.",
  props: {},
  parts: {
    root: {
      slot: "text",
      element: "span",
      primitive: "radix-ui#Slot.Root",
      description: "The words. With asChild it draws the type on its one child. The phone's is a React Native Text (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: "Fabric summarised 148 unread messages from #design-crit", description: "The words." },
        variant: { type: "enum", options: STEPS, default: "body", description: "The type role: size and line height. micro and caption are for small print, body for messages, title to h1 for headings, display for a greeting." },
        tone: { type: "enum", options: ["default", "strong", "subtle", "faint", "muted", "brand", "danger", "success", "warning", "info", "link"], default: "default", description: "The ink, a text colour role of the theme. default is body ink, strong the heading ink, muted and faint the quieter ones." },
        weight: { type: "enum", options: ["normal", "medium", "semibold", "bold"], default: "normal", description: "The weight. On the phone it picks the font file of that weight." },
        align: { type: "enum", options: ["start", "center", "end"], default: "start", description: "Where the words sit in the line, by reading direction." },
        truncate: { type: "boolean", default: false, description: "One line, cut with an ellipsis. Give the text a width (or put it in a flex child with min-w-0)." },
        lines: { type: "enum", options: ["1", "2", "3", "4", "5", "6"], description: "At most this many lines, the last cut with an ellipsis. Left out, no limit." },
        mono: { type: "boolean", default: false, description: "The monospace face, for code, ids and paths." },
        caps: { type: "boolean", default: false, description: "Capitals with the caps role's letter spacing (tracking-caps), for a section label. Write the words as words (\"Pinned channels\"): the capitals are drawn, so a screen reader still reads them as words and not letter by letter." },
        asChild: { type: "boolean", default: false, description: "Draws the type on its one child instead of a <span>: <Text asChild variant=\"h2\"><h2>Roadmap</h2></Text>." },
        className: { type: "string", description: "Classes over the text, merged over its own." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "A <span> (or its one child, with asChild) with the type role, ink and weight as classes from the shared spec", import: 'import { Text } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <span> at desktop density", import: 'import { Text } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A React Native Text through Uniwind: the weight is a font file, numberOfLines does truncate and lines, Dynamic Type scales it up to twice", import: 'import { Text } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["A <span> has no role. For a heading, draw an <h2> with asChild, so the page outline and a screen reader's heading list have it."] },
  examples: [
    { name: "Body", props: {}, width: 320 },
    { name: "Heading", props: { variant: "h2", weight: "semibold", tone: "strong", children: "Platform Engineering" }, width: 320 },
    { name: "Muted caption", props: { variant: "caption", tone: "muted", children: "12 members · last active 2m ago" }, width: 320 },
    { name: "Mono", props: { mono: true, variant: "body-sm", children: "antfabric.app/join/platform-eng" }, width: 320 },
    { name: "Section label", description: "A small heading over a group of rows: caption, semibold, muted, in capitals.", props: { caps: true, variant: "caption", weight: "semibold", tone: "muted", children: "Pinned channels" }, width: 320 },
    { name: "Two lines", props: { lines: "2" }, width: 220 },
    { name: "Truncated", props: { truncate: true }, width: 220 },
    { name: "Danger", props: { tone: "danger", children: "#release-train already exists. Pick another name." }, width: 320 },
  ],
  matrix: [{ prop: "variant", width: 360 }, { prop: "tone", width: 360 }, { prop: "weight", width: 240 }],
  edgeCases: [
    {
      title: "Truncate in a row",
      platforms: ["web", "desktop", "mobile"],
      handling: "Truncation needs a width to cut at. In a Row put the Text in a child that can shrink (min-w-0 on the web; the phone's views already can).",
    },
  ],
  related: ["stack", "row", "pane-header"],
};

export default docs;
