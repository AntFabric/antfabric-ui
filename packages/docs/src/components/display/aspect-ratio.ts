import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "aspect-ratio",
  name: "Aspect ratio",
  category: "display",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "A box that keeps a width-to-height ratio and fills the width it is given, so an image, a video or a map does not jump when it loads. What it holds fills it.",
  props: {},
  parts: {
    root: {
      slot: "aspect-ratio",
      element: "div",
      primitive: "radix-ui#AspectRatio.Root",
      required: true,
      description: "The box. The web's is Radix's wrapper that holds the ratio with a box inside it that takes the props; the phone's is a View with an aspectRatio style.",
      props: {
        children: { type: "node", sample: { el: "view", style: { bg: "$color.background.muted", width: "100%", height: "100%" } }, description: "What fills the box: an image, a video, a map." },
        ratio: { type: "number", default: 1, description: "Width over height: 16 / 9 is 1.778, 4 / 3 is 1.333, 1 a square." },
        className: { type: "string", description: "Classes over the box, merged over its own." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix AspectRatio: a wrapper holding the ratio and a box inside it", import: 'import { AspectRatio } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same Radix AspectRatio", import: 'import { AspectRatio } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View with an aspectRatio style", import: 'import { AspectRatio } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It draws no role and says nothing: what it holds (an image's alt) names itself."] },
  examples: [
    { name: "Square", props: {}, width: 160 },
    { name: "Widescreen", props: { ratio: 1.778 }, width: 320 },
    { name: "Portrait", props: { ratio: 0.75 }, width: 160 },
  ],
  matrix: [{ prop: "ratio", values: [1, 1.333, 1.778], width: 200 }],
  related: ["card", "avatar"],
};

export default docs;
