import type { ComponentDocs } from "../../types";
import { channelList, projectCard, text } from "./scenes";

const docs: ComponentDocs = {
  id: "surface",
  name: "Surface",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "A box with a ground, corners, a shadow and a hairline on the sides you choose: a page, a rail, a column, a panel. Each is a role of the theme (a colour, a radius, a shadow), so a theme restyles every Surface at once. It is not a Card: a Card is a framed card with its own radius level and child gap, a Surface is the plain box under it. Padding and size are classes through className.",
  props: {},
  parts: {
    root: {
      slot: "surface",
      element: "div",
      primitive: "radix-ui#Slot.Root",
      description: "The surface, a column. With asChild it draws on its one child (an <aside>, a <section>) instead. The phone's is a View (rn-primitives#slot.Slot with asChild).",
      required: true,
      props: {
        children: { type: "node", sample: [text("Surface")], description: "What the surface holds." },
        tone: { type: "enum", options: ["background", "card", "popover", "muted", "sidebar", "raised", "chrome", "recessed", "app"], default: "background", description: "The ground, a colour role of the theme: background is the page, card and popover are the lifted whites, muted a quiet wash, sidebar the side column's, recessed a box on white." },
        radius: { type: "enum", options: ["none", "tag", "row", "control", "input", "card", "rail", "panel", "sheet", "tray", "pill"], default: "none", description: "The corners, a radius role of the theme. none is square, for a page or a column that meets the window's edge." },
        shadow: { type: "enum", options: ["none", "hairline", "card", "raise", "float", "menu", "modal"], default: "none", description: "The shadow, a shadow role of the theme. On the phone it is drawn from the token's value as a style." },
        border: { type: "object", default: false, description: "A hairline in the border colour: true on all four edges, or a list of the sides that have one (\"top\", \"right\", \"bottom\", \"left\"; physical sides, the same in both text directions)." },
        asChild: { type: "boolean", default: false, description: "Draws the surface on its one child instead of a <div> of its own." },
        className: { type: "string", description: "Classes over the surface, merged over its own. Padding and size belong here: p-4, w-sidebar, max-w-content-reading." },
        style: { type: "object", sample: { padding: 12 }, description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "A <div> (or its one child, with asChild) drawn with Tailwind classes from the shared spec (packages/core/src/variants/layout/layout.ts)", import: 'import { Surface } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div> at desktop density", import: 'import { Surface } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View through Uniwind with the same classes; its shadow is the token's value as a style", import: 'import { Surface } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It has no role and no name: it is only a ground. Use asChild with an <aside> or a <section> when the box is a landmark, and give it a label."] },
  examples: [
    { name: "Plain", props: {}, width: 240 },
    { name: "Side panel", description: "The channels column: sidebar ground and a hairline on its inner edge only.", props: { tone: "sidebar", border: ["right"], style: { padding: 12, width: 260 }, children: channelList }, width: 280 },
    { name: "Project card", description: "A card ground, the card radius and shadow, and an edge on all four sides.", props: { tone: "card", radius: "card", shadow: "card", border: true, style: { padding: 16 }, children: projectCard("Checkout revamp", "4 open tasks").props?.children }, width: 280 },
    { name: "Top and bottom", description: "A header band: a hairline above and below, none at the sides.", props: { tone: "chrome", border: ["top", "bottom"], children: [text("Platform Engineering", 600)] }, width: 280 },
  ],
  matrix: [{ prop: "tone", width: 160 }, { prop: "radius", width: 160 }, { prop: "shadow", width: 160 }],
  edgeCases: [
    {
      title: "A shadow on the phone",
      platforms: ["mobile"],
      handling: "The shadow is the theme's value written as a style, not a class: Uniwind's shadow parser cannot read an rgba() colour, so the device would draw none.",
      example: { name: "Floating", props: { tone: "raised", radius: "card", shadow: "float", style: { padding: 16 }, children: [text("Fabric is drafting a reply")] }, width: 280 },
    },
  ],
  related: ["card", "stack", "grid"],
};

export default docs;
