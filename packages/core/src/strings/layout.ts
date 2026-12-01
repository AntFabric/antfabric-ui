import type { StringGroups } from "./index";

/** Built-in text of the `layout` components, keyed by component id. See `strings/index.ts`. */
export const layout = {
  "side-panel": {
    /** The accessible name of the header's back button (a thread opened from the list of threads goes back to it). */
    back: "Back",
    /** The accessible name of the header's ✕, which closes the panel. */
    close: "Close panel",
  },
} as const satisfies StringGroups;
