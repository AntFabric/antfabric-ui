import { accordionScene, HELP_QUESTIONS } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "accordion",
  name: "Accordion",
  category: "display",
  level: "molecule",
  status: "draft",
  kind: "primitive",
  description: "A stack of headings that each open their own region: help questions, settings groups, a long form in sections. `type` single keeps one item open; multiple lets several stay open. For one region with one trigger, use Collapsible.",
  props: {},
  parts: {
    root: {
      slot: "accordion",
      element: "div",
      primitive: "radix-ui#Accordion.Root",
      required: true,
      description: "Holds which items are open. The phone's is a View (rn-primitives#accordion.Root).",
      props: {
        children: { type: "node", sample: accordionScene(HELP_QUESTIONS), description: "The AccordionItems." },
        type: { type: "enum", options: ["single", "multiple"], default: "single", description: "single keeps one item open; multiple lets several stay open." },
        value: { type: "string", description: "The open item's value (single) or the open items' values, a list (multiple). Left out, the accordion holds its own (start it with defaultValue)." },
        defaultValue: { type: "string", description: "The starting open item or items of an accordion that holds its own." },
        collapsible: { type: "boolean", default: true, description: "Single only: whether the open item can be closed by pressing it again." },
        disabled: { type: "boolean", default: false, description: "No item opens or closes." },
        onValueChange: { type: "event", args: "value: string | string[]", changes: "value", description: "Called with the open item's value (single, an empty string when none is open) or the open items' values (multiple)." },
        className: { type: "string", description: "Classes over the root, merged over its own." },
      },
    },
    item: {
      slot: "accordion-item",
      element: "div",
      primitive: "radix-ui#Accordion.Item",
      required: true,
      description: "One item, a heading over its region, parted from the next by a hairline.",
      props: {
        value: { type: "string", required: true, sample: "invite", description: "The item's key: what the accordion's value holds when it is open." },
        children: { type: "node", description: "An AccordionTrigger and its AccordionContent." },
        disabled: { type: "boolean", default: false, description: "This item does not open or close; it is drawn dimmed." },
        className: { type: "string", description: "Classes over the item, merged over its own." },
      },
    },
    trigger: {
      slot: "accordion-trigger",
      element: "button",
      primitive: "radix-ui#Accordion.Trigger",
      required: true,
      description: "The item's heading as a button inside an h3 heading (slot accordion-header; aria-expanded, aria-controls): its words at the start and a chevron at the end that turns while the item is open (slot accordion-icon).",
      props: {
        children: { type: "node", sample: "How do I invite someone to a channel?", description: "The heading's words." },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    content: {
      slot: "accordion-content",
      element: "div",
      primitive: "radix-ui#Accordion.Content",
      required: true,
      description: "The region an item opens: muted words under the trigger, drawn only while the item is open.",
      props: {
        children: { type: "node", sample: "Open the channel, choose Add people, and type a name or an email." },
        forceMount: { type: "boolean", description: "Keeps the region drawn (hidden) while its item is closed." },
        className: { type: "string", description: "Classes over the region, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Accordion: an <h3> with a <button aria-expanded> per item, Tailwind classes over the shared spec (packages/core/src/variants/display/accordion.ts)",
      import: 'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@antfabric/ui-react"',
      keyboard: [
        { keys: "Enter / Space", action: "Opens or closes the item" },
        { keys: "ArrowDown / ArrowUp", action: "Moves to the next / previous trigger" },
        { keys: "Home / End", action: "Moves to the first / last trigger" },
      ],
    },
    desktop: { status: "ready", base: "The same Radix Accordion at desktop density", import: 'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@antfabric/ui-react"' },
    mobile: { status: "ready", base: "The vendored rn-primitives accordion: Views and Pressables drawn from the same spec, the chevron swapped up and down", import: 'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@antfabric/ui-react-native"', gestures: [{ gesture: "Tap", action: "Opens or closes the item" }] },
  },
  a11y: { role: "button", label: "{heading}", notes: ["Each trigger sits in a heading and carries aria-expanded; the region is labelled by its trigger and drawn only while open."] },
  examples: [
    { name: "Closed", props: {}, width: 420 },
    { name: "One open", props: { value: "invite" }, width: 420 },
    { name: "Several open", props: { type: "multiple", value: ["invite", "mute"] }, width: 420 },
    { name: "A disabled item", props: { children: accordionScene([{ ...HELP_QUESTIONS[0]!, disabled: true }, ...HELP_QUESTIONS.slice(1)]) }, width: 420 },
  ],
  matrix: [{ prop: "type", width: 360 }],
  edgeCases: [
    {
      title: "A long heading",
      platforms: ["web", "desktop", "mobile"],
      handling: "The heading wraps onto more lines and the chevron stays at the end, centred on the first line's row.",
      example: {
        name: "Long heading",
        props: { children: accordionScene([{ key: "long", title: "What happens to the messages and files in a channel when its last member leaves and an admin archives it afterwards?", body: "They stay searchable by admins for 30 days." }]) },
        width: 320,
      },
    },
  ],
  related: ["collapsible", "tabs"],
};

export default docs;
