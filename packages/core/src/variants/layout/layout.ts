import type { VariantSpec } from "../../variants";

/**
 * The layout primitives: boxes that lay their children out and draw nothing of their own beyond that. None is interactive, so none has a focus
 * ring or a press state. Padding, margin, size and everything else a layout needs is a utility class through `className` (`p-4`, `w-sidebar`,
 * `max-w-content-prose`, `grow`), never a prop: a prop would only be a second way to write the class.
 *
 * - `gap` is a step of the 4px scale (`"3"` is 12px), written as a string because it is an option of the spec like any other, or a step of the
 *   named space scale (`"sm"` is `space.sm`, 8px; `gap-sm`), which follows a theme that sets `space.*`.
 * - `stack`: a flex container, a column unless `direction` says row. The phone's view is already a column (`flex` and `flex-col` are left out by
 *   `nativeClasses`), so `flex-row` is the one direction it must say.
 * - `row`: a Stack that is a row and centres its children across: a header, a toolbar, a line of a list.
 * - `grid`: CSS grid on the web, in `columns` equal columns or as many columns of at least `minColumn` as fit (an inline `grid-template-columns`,
 *   since the width is a role and no utility spells `repeat(auto-fill, minmax(role, 1fr))`). A phone has no grid: `gridSheet` is the same layout
 *   as rows of equal cells.
 * - `spacer`: a flex filler that takes the room left, pushing its neighbours apart.
 * - `surface`: a box with a ground (`tone`), corners (`radius`) and a shadow (`shadow`), all roles of the theme. Its edges are `surfaceBorders`.
 */
export const stackSpec = {
  slots: { stack: "flex box-border min-w-0" },
  variants: {
    direction: {
      row: { stack: "flex-row" },
      column: { stack: "flex-col" },
    },
    gap: {
      "0": { "stack": "gap-0" },
      "1": { "stack": "gap-1" },
      "2": { "stack": "gap-2" },
      "3": { "stack": "gap-3" },
      "4": { "stack": "gap-4" },
      "5": { "stack": "gap-5" },
      "6": { "stack": "gap-6" },
      "8": { "stack": "gap-8" },
      "3xs": { "stack": "gap-3xs" },
      "2xs": { "stack": "gap-2xs" },
      "xs": { "stack": "gap-xs" },
      "sm": { "stack": "gap-sm" },
      "sm-md": { "stack": "gap-sm-md" },
      "md": { "stack": "gap-md" },
      "md-lg": { "stack": "gap-md-lg" },
      "lg": { "stack": "gap-lg" },
      "lg-xl": { "stack": "gap-lg-xl" },
      "xl": { "stack": "gap-xl" },
      "2xl": { "stack": "gap-2xl" },
      "3xl": { "stack": "gap-3xl" },
      "4xl": { "stack": "gap-4xl" },
      "5xl": { "stack": "gap-5xl" },
    },
    align: {
      "start": { "stack": "items-start" },
      "center": { "stack": "items-center" },
      "end": { "stack": "items-end" },
      "stretch": { "stack": "items-stretch" },
      "baseline": { "stack": "items-baseline" },
    },
    justify: {
      "start": { "stack": "justify-start" },
      "center": { "stack": "justify-center" },
      "end": { "stack": "justify-end" },
      "between": { "stack": "justify-between" },
      "around": { "stack": "justify-around" },
      "evenly": { "stack": "justify-evenly" },
    },
    wrap: {
      true: { "stack": "flex-wrap" },
      false: {},
    },
  },
  defaultVariants: { direction: "column", gap: "0", align: "stretch", justify: "start" },
} as const satisfies VariantSpec;

export const rowSpec = {
  slots: { row: "flex flex-row box-border min-w-0" },
  variants: {
    gap: {
      "0": { "row": "gap-0" },
      "1": { "row": "gap-1" },
      "2": { "row": "gap-2" },
      "3": { "row": "gap-3" },
      "4": { "row": "gap-4" },
      "5": { "row": "gap-5" },
      "6": { "row": "gap-6" },
      "8": { "row": "gap-8" },
      "3xs": { "row": "gap-3xs" },
      "2xs": { "row": "gap-2xs" },
      "xs": { "row": "gap-xs" },
      "sm": { "row": "gap-sm" },
      "sm-md": { "row": "gap-sm-md" },
      "md": { "row": "gap-md" },
      "md-lg": { "row": "gap-md-lg" },
      "lg": { "row": "gap-lg" },
      "lg-xl": { "row": "gap-lg-xl" },
      "xl": { "row": "gap-xl" },
      "2xl": { "row": "gap-2xl" },
      "3xl": { "row": "gap-3xl" },
      "4xl": { "row": "gap-4xl" },
      "5xl": { "row": "gap-5xl" },
    },
    align: {
      "start": { "row": "items-start" },
      "center": { "row": "items-center" },
      "end": { "row": "items-end" },
      "stretch": { "row": "items-stretch" },
      "baseline": { "row": "items-baseline" },
    },
    justify: {
      "start": { "row": "justify-start" },
      "center": { "row": "justify-center" },
      "end": { "row": "justify-end" },
      "between": { "row": "justify-between" },
      "around": { "row": "justify-around" },
      "evenly": { "row": "justify-evenly" },
    },
    wrap: {
      true: { "row": "flex-wrap" },
      false: {},
    },
  },
  defaultVariants: { gap: "0", align: "center", justify: "start" },
} as const satisfies VariantSpec;

export const gridSpec = {
  slots: { grid: "grid box-border min-w-0" },
  variants: {
    gap: {
      "0": { "grid": "gap-0" },
      "1": { "grid": "gap-1" },
      "2": { "grid": "gap-2" },
      "3": { "grid": "gap-3" },
      "4": { "grid": "gap-4" },
      "5": { "grid": "gap-5" },
      "6": { "grid": "gap-6" },
      "8": { "grid": "gap-8" },
      "3xs": { "grid": "gap-3xs" },
      "2xs": { "grid": "gap-2xs" },
      "xs": { "grid": "gap-xs" },
      "sm": { "grid": "gap-sm" },
      "sm-md": { "grid": "gap-sm-md" },
      "md": { "grid": "gap-md" },
      "md-lg": { "grid": "gap-md-lg" },
      "lg": { "grid": "gap-lg" },
      "lg-xl": { "grid": "gap-lg-xl" },
      "xl": { "grid": "gap-xl" },
      "2xl": { "grid": "gap-2xl" },
      "3xl": { "grid": "gap-3xl" },
      "4xl": { "grid": "gap-4xl" },
      "5xl": { "grid": "gap-5xl" },
    },
    columns: {
      "1": { "grid": "grid-cols-1" },
      "2": { "grid": "grid-cols-2" },
      "3": { "grid": "grid-cols-3" },
      "4": { "grid": "grid-cols-4" },
      "5": { "grid": "grid-cols-5" },
      "6": { "grid": "grid-cols-6" },
      "12": { "grid": "grid-cols-12" },
    },
  },
  defaultVariants: { gap: "0" },
} as const satisfies VariantSpec;

/** The phone's grid: a column of rows, each row `columns` equal cells (the last row's missing cells drawn empty so its cells keep their width). */
export const gridSheet = {
  slots: { grid: "flex-col", "grid-row": "flex-row", "grid-cell": "flex-1 min-w-0" },
  variants: {
    gap: {
      "0": { grid: "gap-0", "grid-row": "gap-0" },
      "1": { grid: "gap-1", "grid-row": "gap-1" },
      "2": { grid: "gap-2", "grid-row": "gap-2" },
      "3": { grid: "gap-3", "grid-row": "gap-3" },
      "4": { grid: "gap-4", "grid-row": "gap-4" },
      "5": { grid: "gap-5", "grid-row": "gap-5" },
      "6": { grid: "gap-6", "grid-row": "gap-6" },
      "8": { grid: "gap-8", "grid-row": "gap-8" },
      "3xs": { grid: "gap-3xs", "grid-row": "gap-3xs" },
      "2xs": { grid: "gap-2xs", "grid-row": "gap-2xs" },
      "xs": { grid: "gap-xs", "grid-row": "gap-xs" },
      "sm": { grid: "gap-sm", "grid-row": "gap-sm" },
      "sm-md": { grid: "gap-sm-md", "grid-row": "gap-sm-md" },
      "md": { grid: "gap-md", "grid-row": "gap-md" },
      "md-lg": { grid: "gap-md-lg", "grid-row": "gap-md-lg" },
      "lg": { grid: "gap-lg", "grid-row": "gap-lg" },
      "lg-xl": { grid: "gap-lg-xl", "grid-row": "gap-lg-xl" },
      "xl": { grid: "gap-xl", "grid-row": "gap-xl" },
      "2xl": { grid: "gap-2xl", "grid-row": "gap-2xl" },
      "3xl": { grid: "gap-3xl", "grid-row": "gap-3xl" },
      "4xl": { grid: "gap-4xl", "grid-row": "gap-4xl" },
      "5xl": { grid: "gap-5xl", "grid-row": "gap-5xl" },
    },
  },
  defaultVariants: { gap: "0" },
} as const satisfies VariantSpec;

export const spacerSpec = {
  slots: { spacer: "flex-1 box-border min-w-0" },
} as const satisfies VariantSpec;

export const surfaceSpec = {
  slots: { surface: "flex flex-col box-border min-w-0 relative" },
  variants: {
    tone: {
      "background": { "surface": "bg-background" },
      "card": { "surface": "bg-card" },
      "popover": { "surface": "bg-popover" },
      "muted": { "surface": "bg-muted" },
      "sidebar": { "surface": "bg-sidebar" },
      "raised": { "surface": "bg-raised" },
      "chrome": { "surface": "bg-chrome" },
      "recessed": { "surface": "bg-recessed" },
      "app": { "surface": "bg-app" },
    },
    radius: {
      "none": { "surface": "rounded-none" },
      "tag": { "surface": "rounded-tag" },
      "row": { "surface": "rounded-row" },
      "control": { "surface": "rounded-control" },
      "input": { "surface": "rounded-input" },
      "card": { "surface": "rounded-card" },
      "rail": { "surface": "rounded-rail" },
      "panel": { "surface": "rounded-panel" },
      "sheet": { "surface": "rounded-sheet" },
      "tray": { "surface": "rounded-tray" },
      "pill": { "surface": "rounded-pill" },
    },
    shadow: {
      "none": {},
      "hairline": { "surface": "shadow-hairline" },
      "card": { "surface": "shadow-card" },
      "raise": { "surface": "shadow-raise" },
      "float": { "surface": "shadow-float" },
      "menu": { "surface": "shadow-menu" },
      "modal": { "surface": "shadow-modal" },
    },
  },
  defaultVariants: { tone: "background", radius: "none", shadow: "none" },
} as const satisfies VariantSpec;

/** A Surface's edges: all four, or one side at a time (physical sides: a rail's hairline is on its right edge in both directions of text). */
export const surfaceBorders = {
  all: "border border-border",
  top: "border-t border-border",
  right: "border-r border-border",
  bottom: "border-b border-border",
  left: "border-l border-border",
} as const;

/** The classes of a Surface's `border` prop: nothing, all four edges, or one per listed side. */
export function surfaceBorderClasses(border: boolean | readonly ("top" | "right" | "bottom" | "left")[]): string {
  if (border === false) return "";
  if (border === true) return surfaceBorders.all;
  return border.map((side) => surfaceBorders[side]).join(" ");
}
