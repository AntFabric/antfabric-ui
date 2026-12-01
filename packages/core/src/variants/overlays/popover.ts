import type { VariantSpec } from "../../variants";

/**
 * Popover: a panel that hangs from the control (or any element) that opened it. 1.2's panel, part by part; "box" is 1.2's layout box (a flex
 * column that may shrink, `position: relative`), written out because 1.2 wrote every one of them.
 *
 * - `popover-content`: the panel. `bare: false` (the kit passes it always) is the card (the menu's surface, edge, corner and shadow, 8px of room round what it holds);
 *   `bare: true` takes the card away, for content that is already one (a Menu), leaving the ink and the type. It is as wide as its content
 *   (`w-max`, never wider than its container); a width is the product's: `className="w-72"`, or `w-(--radix-popover-trigger-width)` for a panel
 *   exactly as wide as its trigger (1.2's `matchTrigger`). It fades in. Portalled, the kit adds `z-popover` (Radix copies it onto its positioning
 *   wrapper), or `z-modal` inside a modal, where it opens over the scrim (`usePopperLayer`, `lib/layer.tsx`); drawn in place it has none, as
 *   1.2's did not.
 *
 * The trigger, the anchor and the close button draw no classes of their own: they are the app's own controls.
 */
export const popoverSpec = {
  slots: {
    "popover-content": "flex flex-col box-border min-w-0 relative max-w-full w-max [outline:none] animate-af-fade font-sans text-foreground",
  },
  variants: {
    bare: {
      true: { "popover-content": "bg-transparent shadow-none" },
      false: { "popover-content": "p-2 bg-card border border-border rounded-rail shadow-menu" },
    },
  },
} as const satisfies VariantSpec;

/**
 * The phone's panel: a card hung from its trigger, in the host's layer. 1.2's phone recipe in the 2.0 vocabulary (its shadow is `shadow-menu`, which
 * the phone leaves to `shadowStyle`: Uniwind 1.14 cannot parse an rgba() shadow).
 *
 * - `root`: the Popover's own view, the trigger and, in place, the panel under it (`popover`).
 * - `content`: the panel (`popover-content`), a card; `content-bare` is `bare`'s (no fill, edge, shadow or room).
 * - `backdrop`: the tap-away area of a hosted panel.
 */
export const popoverSheet = {
  slots: {
    root: "mobile:flex-col self-start items-start gap-1.5",
    content: "p-2 bg-card border border-border rounded-rail shadow-menu",
    "content-bare": "bg-transparent",
    backdrop: "flex-1",
  },
} as const satisfies VariantSpec;
