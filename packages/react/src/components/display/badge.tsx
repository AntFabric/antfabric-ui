import type { ComponentProps, ReactNode } from "react";
import { badgeSpec, cap, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { useAnnounce } from "../../lib/announce";
import { cn } from "../../lib/utils";

export type BadgeVariant = "brand" | "neutral" | "inverse";

const badge = defineVariants(badgeSpec, { merge: cn });

/** The digits: tabular figures on one line. They name no part. */
const COUNT = "block box-border m-0 min-w-0 wrap-anywhere leading-none tabular-nums";

export interface BadgeProps extends Omit<ComponentProps<"span">, "children"> {
  /** The number the badge shows. Zero (or none) draws nothing, never an empty pill. */
  count?: number;
  /** Above this the badge reads max+. The desktop rail uses 9 to keep its 64px column. */
  max?: number;
  /** A dot instead of a number — activity without a mention. */
  dot?: boolean;
  /** brand (coral) means it needs you; neutral means something is new but nobody asked for you; inverse sits on a dark ground. */
  variant?: BadgeVariant;
  /** What the number counts, for the accessible name. */
  label?: string;
  /** The count is of unread things: with no `label`, the name says "3 unread". Off, a bare count is named by its number alone. */
  unread?: boolean;
  /** A change of the count is announced politely. Off by default: a sidebar of badges should not each speak. */
  live?: boolean;
  /** Draws the badge's look on its one child, which brings its own content (a link: `<Badge asChild><a href="…">3 new</a></Badge>`). */
  asChild?: boolean;
  /** The content of an `asChild` badge. */
  children?: ReactNode;
  /** Classes over the pill, merged over the badge's own. */
  className?: string;
  /** Built-in text (the accessible names) for this instance. */
  strings?: Partial<KitStrings["badge"]>;
}

/**
 * An unread count or a dot: coral means it needs you (a mention, a DM), neutral that there is something new and nobody asked for you. The number is
 * hidden from assistive tech and the pill carries the name (`label`, `unread`). With `asChild` the look is drawn on the one child instead.
 *
 *   <Badge count={3} label="unread mentions" />
 */
export function Badge({ count = 0, max = 99, dot = false, variant = "brand", label, unread = false, live = false, asChild = false, className, children, strings, ...props }: BadgeProps) {
  const s = useStrings("badge", strings);
  const classes = badge({ variant, dot });
  const name = dot ? s("newActivity") : label ? s("countWithLabel", { count, label }) : unread ? s("countUnread", { count }) : s("count", { count });
  const shown = asChild || dot || count > 0;
  // `live`: a change of the count is said through the page's announcer (a region holding the count from the start says nothing new).
  useAnnounce(live && shown && !asChild && name);
  // Zero draws nothing, never an empty pill.
  if (!shown) return null;
  if (asChild)
    return (
      <Slot.Root data-slot="badge" {...props} className={cn(classes.badge, className)}>
        {children}
      </Slot.Root>
    );
  return (
    <span data-slot="badge" role="img" aria-label={name} {...props} className={cn(classes.badge, className)}>
      {dot ? null : (
        <span aria-hidden className={COUNT}>
          {cap(count, max)}
        </span>
      )}
    </span>
  );
}
