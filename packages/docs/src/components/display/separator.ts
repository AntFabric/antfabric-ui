import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "separator",
  name: "Separator",
  category: "display",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "A hairline rule that separates content, horizontal or vertical, with an optional centred label. It is not a section heading, and it is not the day line in a message timeline (that is MessageDivider). It was Divider in 1.2.",
  props: {},
  parts: {
    root: {
      slot: "separator",
      element: "div",
      primitive: "radix-ui#Separator.Root",
      description: "The rule, and the row that lays out its label. The phone's is a View (rn-primitives#separator.Root).",
      required: true,
      props: {
        orientation: { type: "enum", options: ["horizontal", "vertical"], default: "horizontal", description: "horizontal runs across its container. vertical takes the height of its row, at least an icon tall; it draws no label." },
        decorative: { type: "boolean", default: false, description: "A rule that only decorates is left out of the accessibility tree (role none). Left false, it is a separator." },
        inset: { type: "enum", options: ["none", "sm", "md"], default: "none", description: "Space left around the rule so it stops short of its neighbours. none runs edge to edge." },
        children: { type: "node", default: "", description: "Words centred on a horizontal rule, such as \"Today\"; they also name it. Left out, the rule is drawn alone." },
        className: { type: "string", description: "Classes over the root, merged over the separator's own." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix Separator.Root (a <div role=separator>) with its rule and label drawn from the shared spec's classes", import: 'import { Separator } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div> at desktop density", import: 'import { Separator } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "rn-primitives' separator (a View) with a rule View and a Text drawn from the tokens", import: 'import { Separator } from "@antfabric/ui-react-native"' },
  },
  a11y: { role: "separator", label: "{children}", notes: ["A vertical separator sets aria-orientation. A labelled one is named by its label. A decorative one has role none and is skipped."] },
  examples: [
    { name: "Plain", props: {}, width: 320 },
    { name: "Day label", props: { children: "Today" }, width: 320 },
    { name: "Inset", props: { children: "Earlier in #platform-eng", inset: "md" }, width: 320 },
    { name: "Vertical", props: { orientation: "vertical" } },
  ],
  matrix: [{ prop: "inset", width: 200 }],
  edgeCases: [
    {
      title: "A long label",
      platforms: ["web", "desktop", "mobile"],
      handling: "The label wraps onto more lines, centred, and each rule keeps at least space.xl, so the break still reads as a rule.",
      example: { name: "Long label", props: { children: "Fabric summarised 148 unread messages from #design-crit" }, width: 240 },
    },
  ],
  related: ["message-divider", "list-item"],
};

export default docs;
