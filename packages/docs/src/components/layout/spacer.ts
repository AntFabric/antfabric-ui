import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "spacer",
  name: "Spacer",
  category: "layout",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "A flex filler. In a Row or a Stack it takes the room the other children leave, so what follows it sits at the far end: the title on the left and the actions on the right.",
  props: {},
  parts: {
    root: {
      slot: "spacer",
      element: "div",
      description: "An empty box that grows. It is hidden from assistive technology. The phone's is a View.",
      required: true,
      props: {
        className: { type: "string", description: "Classes over the spacer, merged over its own: a minimum, say, with min-w-4." },
        style: { type: "object", description: "Inline style over the classes. Prefer className." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "An aria-hidden <div> with flex-1 from the shared spec", import: 'import { Spacer } from "@antfabric/ui-react"' },
    desktop: { status: "ready", base: "The same <div>", import: 'import { Spacer } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "A View with flex-1, hidden from VoiceOver and TalkBack", import: 'import { Spacer } from "@antfabric/ui-react-native"' },
  },
  a11y: { notes: ["It is hidden from assistive technology: it is not content."] },
  examples: [
    {
      name: "Its room, shaded",
      description: "A Spacer alone draws nothing; here it carries a fill so the room it takes shows. In the channel header (Row) it is the gap between the name and the Invite action.",
      props: { className: "bg-muted rounded-control h-control-md" },
      width: 320,
    },
  ],
  edgeCases: [
    {
      title: "No room left",
      platforms: ["web", "desktop", "mobile"],
      handling: "A Row that is already full leaves the Spacer no width: it shrinks to nothing and the children keep their own sizes.",
    },
  ],
  related: ["row", "stack"],
};

export default docs;
