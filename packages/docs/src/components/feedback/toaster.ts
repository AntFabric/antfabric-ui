import { toastProps } from "../../samples";
import type { ComponentDocs, Scene } from "../../types";

const toast = (message: string, tone?: "success" | "danger" | "info", actionLabel?: string): Scene => ({
  el: "component",
  use: "toast",
  props: toastProps({ message, ...(tone ? { tone } : {}), ...(actionLabel ? { actionLabel } : {}) }),
});

const docs: ComponentDocs = {
  id: "toaster",
  name: "Toaster",
  category: "feedback",
  level: "molecule",
  status: "draft",
  description:
    "Replaces 1.2's ToastRegion (a rename). Where the app's toasts appear: a stack at one edge of the window, the newest nearest it, above dialogs and sheets, letting presses through between the toasts. The app keeps one region per window and puts its Toasts in it; each Toast keeps its own timer, pause and dismissal.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "toaster",
      element: "section",
      required: true,
      description: "The region: a <section> landmark named \"Notifications\" (a View on the phone), a column of the toasts at the chosen edge. Each toast sits in a box that takes presses back, so the gaps let them through to the page.",
      props: {
        side: {
          type: "enum",
          options: ["top", "bottom"],
          default: "bottom",
          description: "Which edge of the window the toasts stack on.",
        },
        align: {
          type: "enum",
          options: ["start", "center", "end"],
          default: "center",
          description: "Where along that edge. end with top suits notifications that arrive while the app is in front.",
        },
        max: {
          type: "number",
          default: 3,
          description: "The most toasts shown at once; the newest are kept, the older ones wait out of sight.",
        },
        children: {
          type: "node",
          sample: [toast("Role saved.", "success"), toast("Grace Hopper was invited.", "success")],
          description: "The toasts, oldest first, each with its own React `key` (the notification's id), so one leaving never remounts the others.",
        },
        className: { type: "string", description: "Classes over the region, merged over its own. On the phone, through Uniwind." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <section> landmark (named \"Notifications\") in the overlay layer of its AntFabricRoot at z.toast, above modal dialogs and sheets; a column at the chosen edge with pointer-events only on the toasts; a press on it is not a press outside an open overlay. In place, in a 560 × 240 stage, on the server and in the catalogue's pictures",
      import: "import { Toaster } from \"@antfabric/ui-react\"",
      notes: ["Toasts announce themselves through the kit's one announcer; the region does not add a second live region."],
    },
    desktop: {
      status: "ready",
      base: "The same region as web at desktop density",
      import: "import { Toaster } from \"@antfabric/ui-react\"",
    },
    mobile: {
      status: "partial",
      base: "A View stacking the toasts at its edge, pointerEvents box-none; drawn where it is mounted: the app lays it over its screen inside the safe area",
      import: "import { Toaster } from \"@antfabric/ui-react-native\"",
    },
  },
  a11y: {
    role: "region",
    label: "Notifications",
    notes: ["A landmark a screen reader can jump to. Each Toast is announced when it appears, through the kit's announcer."],
  },
  examples: [
    {
      name: "At the bottom",
      props: { children: [toast("Role saved.", "success"), toast("Grace Hopper was invited.", "success")] },
    },
    {
      name: "Top end",
      description: "Where notifications that arrive while the app is open are shown.",
      props: { side: "top", align: "end", children: [toast("Your greeting “Hello, Ada” is ready.", undefined, "Open")] },
    },
  ],
  edgeCases: [
    {
      title: "More toasts than max",
      platforms: ["web", "desktop", "mobile"],
      handling: "Only the newest `max` are drawn; when one is dismissed, the next older one comes back into view.",
    },
    {
      title: "A toast leaves while others stay",
      platforms: ["web", "desktop", "mobile"],
      handling: "Each toast is held by its own `key`, not its place: when the oldest is dismissed, the ones after it keep their nodes, so their timers run on, they are not announced again, and focus on a later Undo stays where it is.",
    },
    {
      title: "A toast over an open dialog",
      platforms: ["web", "desktop"],
      handling: "The region is above the dialog's layer, and a press on a toast does not cancel the dialog.",
    },
  ],
  related: ["toast", "alert"],
};

export default docs;
