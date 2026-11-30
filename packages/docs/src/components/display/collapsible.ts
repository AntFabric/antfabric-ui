import { collapsibleScene } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "collapsible",
  name: "Collapsible",
  category: "display",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description: "One region that a trigger opens and closes: show more, advanced options, a thread's earlier replies. It draws only layout; the trigger (usually a Button) and what it hides are the product's. For a stack of headings that each open their own region, use Accordion. It is a disclosure, so its state is `expanded`; `open` is for overlays.",
  props: {},
  parts: {
    root: {
      slot: "collapsible",
      element: "div",
      primitive: "radix-ui#Collapsible.Root",
      required: true,
      description: "Holds whether the region is open. The phone's is a View (rn-primitives#collapsible.Root).",
      props: {
        children: { type: "node", sample: collapsibleScene("Show details", "Fabric summarised 148 unread messages from #design-crit and found 3 decisions."), description: "The CollapsibleTrigger and the CollapsibleContent it opens." },
        expanded: { type: "boolean", description: "Whether the region is open. Left out, the collapsible holds its own (start it with defaultExpanded)." },
        defaultExpanded: { type: "boolean", description: "The starting state of a collapsible that holds its own." },
        disabled: { type: "boolean", default: false, description: "No press opens or closes it." },
        onExpandedChange: { type: "event", args: "expanded: boolean", changes: "expanded", description: "Called with whether the region is open, as a press leaves it." },
        className: { type: "string", description: "Classes over the root, merged over its own." },
      },
    },
    trigger: {
      slot: "collapsible-trigger",
      element: "button",
      primitive: "radix-ui#Collapsible.Trigger",
      required: true,
      description: "The control that opens and closes the region (aria-expanded, aria-controls). Bare, it is an unstyled button in the page's type; with asChild it is drawn on its one child, normally a Button.",
      props: {
        asChild: { type: "boolean", default: false, description: "Draws the trigger on its one child (a Button) instead of a button of its own." },
        children: { type: "node", sample: "Show details" },
        disabled: { type: "boolean", default: false },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    content: {
      slot: "collapsible-content",
      element: "div",
      primitive: "radix-ui#Collapsible.Content",
      required: true,
      description: "The region the trigger opens, drawn only while open.",
      props: {
        children: { type: "node" },
        forceMount: { type: "boolean", description: "Keeps the region drawn (hidden) while it is closed." },
        className: { type: "string", description: "Classes over the region, merged over its own." },
      },
    },
  },
  platforms: {
    web: { status: "ready", base: "Radix Collapsible: a <div> with a <button aria-expanded> and a region, Tailwind classes over the shared spec (packages/core/src/variants/display/collapsible.ts)", import: 'import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@antfabric/ui-react"', keyboard: [{ keys: "Enter / Space", action: "Opens or closes the region" }] },
    desktop: { status: "ready", base: "The same Radix Collapsible at desktop density", import: 'import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "The vendored rn-primitives collapsible: a View, a Pressable trigger and a region View", import: 'import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@antfabric/ui-react-native"', gestures: [{ gesture: "Tap", action: "Opens or closes the region" }] },
  },
  a11y: { role: "button", label: "{trigger words}", notes: ["The trigger carries aria-expanded and names the region it controls; the region is drawn only while open."] },
  examples: [
    { name: "Closed", props: {}, width: 360 },
    { name: "Open", props: { expanded: true }, width: 360 },
    { name: "Disabled", props: { disabled: true }, width: 360 },
    { name: "A bare trigger", props: { children: collapsibleScene("Show earlier replies", "Priya Raman: Pushed the fix, checking the preview now.", true) }, width: 360 },
  ],
  states: [],
  edgeCases: [
    {
      title: "Content that should stay in the page",
      platforms: ["web", "desktop", "mobile"],
      handling: "forceMount on the content keeps it drawn and hidden while closed, so a form inside keeps its typed text and a find-in-page still reaches it.",
      example: { name: "Force mounted", props: { expanded: false }, width: 360 },
    },
  ],
  related: ["accordion", "card"],
};

export default docs;
