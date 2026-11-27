import type { VariantSpec } from "../../variants";

/**
 * Collapsible: one region that a trigger opens and closes. It draws nothing of its own beyond layout, so what it holds is the product's.
 *
 * - `collapsible`: the root, a column.
 * - `collapsible-trigger`: the control (a bare button; with `asChild` the app's own Button wears its place). A bare one carries the page's type and
 *   ink, no fill and no rim, and the focus ring; a disabled one is dimmed.
 * - `collapsible-content`: the region the trigger opens, a column. It is drawn only while open.
 */
export const collapsibleSpec = {
  slots: {
    collapsible: "flex flex-col box-border min-w-0",
    "collapsible-trigger":
      "flex flex-row items-center box-border min-w-0 appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 rounded-control font-sans text-body-sm text-start text-foreground cursor-pointer focus-visible:shadow-focus disabled:opacity-disabled",
    "collapsible-content": "flex flex-col box-border min-w-0",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;
