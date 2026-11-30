import type { StringGroups } from "./index";

/** Built-in text of the `actions` components, keyed by component id. See `strings/index.ts`. */
export const actions = {
  button: {
    /** The spinner's accessible name, announced while the button is loading. */
    loading: "Loading",
  },
} as const satisfies StringGroups;
