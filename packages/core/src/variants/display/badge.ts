import type { VariantSpec } from "../../variants";

/**
 * Badge: an unread count or a dot.
 *
 * - `badge`: the pill. It is a role, not a control: the number is its words. Coral (`brand`) means it needs you, `neutral` that something is new
 *   and nobody asked for you, `inverse` sits on a dark ground, `danger` is the status red (an unread count a product draws in red, as a
 *   channel list may). `dot` swaps the number for a dot (`size-dot-default`). The phone's pill is a
 *   touch taller (20, not 18) and its count one step up (caption, not micro): its own idiom, written under `mobile:`. The entrance (`animate-pop`)
 *   plays once, when the badge mounts; the phone's entrance is `Enter` (React Native's Animated), so the class is left out there.
 *
 * - `badge-count`: the digits, tabular figures on one line (the phone's on a 12pt line, written under `mobile:`).
 *
 * `asChild` draws the pill's classes on the one child, which brings its own content.
 */
export const badgeSpec = {
  slots: {
    badge:
      "flex flex-row items-center justify-center self-start shrink-0 box-border h-4.5 min-w-4.5 mobile:h-5 mobile:min-w-5 px-1.5 rounded-pill " +
      "font-sans font-bold text-size-micro mobile:text-size-caption animate-pop",
    "badge-count": "block box-border m-0 min-w-0 wrap-anywhere leading-none mobile:leading-3 tabular-nums",
  },
  variants: {
    variant: {
      brand: { badge: "bg-primary text-primary-foreground" },
      neutral: { badge: "bg-muted text-muted-foreground" },
      inverse: { badge: "bg-inverse text-inverse-foreground" },
      danger: { badge: "bg-destructive text-destructive-foreground" },
    },
    dot: {
      true: { badge: "size-dot-default min-w-dot-default px-0 mobile:size-dot-default mobile:min-w-dot-default" },
      false: {},
    },
  },
  defaultVariants: { variant: "brand" },
} as const satisfies VariantSpec;
