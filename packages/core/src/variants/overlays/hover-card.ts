import type { VariantSpec } from "../../variants";

/**
 * HoverCard: a card that opens beside a name, an avatar or a link on hover and keyboard focus, to say what is behind it without leaving the
 * page. 1.2's panel, part by part; the person layout inside it (avatar, name, presence, status, two buttons) is a composition, not a part: an
 * app builds it (or a channel's, or a group's) from the card's content, as the catalogue's examples do. "Box" is 1.2's layout box.
 *
 * - `hover-card-content`: the card, `w-hover-card` (260) wide with 12px of room, the panel corner, the raised surface with its hairline edge
 *   and the menu shadow. It pops in from the side of its trigger (`data-side` turns the origin to the bottom when it opens above). It sits at `z-popover`, as 1.2's did even drawn in place.
 *
 * The trigger draws no classes of its own: it is the app's link or button.
 */
export const hoverCardSpec = {
  slots: {
    "hover-card-content":
      "flex flex-col box-border min-w-0 relative w-hover-card p-3 rounded-panel bg-raised border border-border shadow-menu font-normal text-left cursor-default z-popover " +
      "animate-af-pop origin-top data-[side=top]:origin-bottom",
  },
} as const satisfies VariantSpec;
