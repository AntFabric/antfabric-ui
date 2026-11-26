/**
 * A docs-only fixture for docs schema v2: a small two-part component (`Panel` and `PanelBody`) that no kit ships. `pnpm check docs` runs
 * the docs validators over `validDocsV2` (which must say nothing) and over each invalid copy (which must say what is wrong), so the
 * v2 path is proved end to end before any real component is converted. It is not in `packages/docs`, so it reaches no catalogue page.
 */

import type { ComponentDocs, Scene } from "@antfabric/ui-docs";

const platforms: ComponentDocs["platforms"] = {
  web: { status: "ready" },
  desktop: { status: "ready" },
  mobile: { status: "ready" },
};

const body: Scene = { el: "component", use: "panel.body", props: { padded: true }, children: [{ el: "text", text: "Three people are viewing this." }] };

export const validDocsV2: ComponentDocs = {
  id: "panel",
  name: "Panel",
  category: "display",
  level: "molecule",
  status: "draft",
  kind: "primitive",
  description: "A framed region with a body: the smallest compound component, used to prove docs schema v2.",
  props: {},
  parts: {
    root: {
      slot: "panel",
      element: "section",
      primitive: "radix-ui#Collapsible.Root",
      description: "The frame. Owns whether it is open.",
      required: true,
      props: {
        content: { type: "node", description: "A scene drawn inside the frame, for an example." },
        expanded: { type: "boolean", default: true },
        onExpandedChange: { type: "event", args: "expanded: boolean", changes: "expanded" },
      },
    },
    body: {
      slot: "panel-body",
      element: "div",
      primitive: "rn-primitives#collapsible.Content",
      description: "What the frame holds.",
      props: { padded: { type: "boolean", default: false } },
    },
  },
  platforms,
  examples: [{ name: "Open", props: { expanded: true } }],
  flows: [
    {
      id: "composed",
      title: "A composed panel",
      platforms: ["web"],
      steps: [{ kind: "result", title: "The panel shows its body" }],
      replay: [{ step: 0, scene: { el: "component", use: "panel", props: { expanded: true }, children: [body] } }],
    },
  ],
};

/** A scene that passes a prop `panel.body` does not declare. */
export const undeclaredPartProp: ComponentDocs = {
  ...validDocsV2,
  examples: [{ name: "Composed", props: { content: { el: "component", use: "panel.body", props: { padding: "lg" } } satisfies Scene } }],
};

/** A scene that names a part the component does not have. */
export const missingPart: ComponentDocs = {
  ...validDocsV2,
  examples: [{ name: "Composed", props: { content: { el: "component", use: "panel.footer" } satisfies Scene } }],
};
