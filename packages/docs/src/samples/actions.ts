import { buttonBadgeClass } from "@antfabric/ui-core";
import type { Scene } from "../types";

/**
 * What 1.2's icon Button took as props, as the words a Button composes: `<Button size="icon" variant="ghost" aria-label="Notifications">` over an
 * `<Icon>` (or a person's `<Avatar>`) and a corner `<Badge>`. The docs' scenes that draw an icon button call `iconButtonScene` with them.
 */
export interface IconButtonWords {
  /** The glyph, a lucide name. Not drawn when `avatar` is. */
  icon: string;
  /** The accessible name and the tooltip. */
  label: string;
  size?: "sm" | "md";
  variant?: "ghost" | "soft" | "solid" | "outline";
  shape?: "circle" | "square";
  /** Toggled on: `aria-pressed`. */
  active?: boolean;
  /** A toggle's state either way: `aria-pressed` true or false. */
  pressed?: boolean;
  /** An unread count on the corner, capped at 9+; the name then says it too. */
  badge?: number;
  dot?: boolean;
  disabled?: boolean;
  /** A person's face in place of the glyph. */
  avatar?: { name: string; src?: string; identity?: string; presence?: string };
}

/** The props of the Button scene an icon button is. */
export function iconButtonProps(w: IconButtonWords): Record<string, unknown> {
  const classes = [w.shape === "square" ? "rounded-control" : "", w.variant === "soft" ? "bg-muted text-foreground" : ""].filter(Boolean).join(" ");
  const name = w.badge ? `${w.label}, ${w.badge} unread` : w.label;
  const face: Scene = w.avatar
    ? { el: "component", use: "avatar", props: { ...w.avatar, size: w.size === "sm" ? "sm" : "md", shape: w.shape ?? "circle", decorative: true, className: "size-full" } }
    : { el: "icon", icon: w.icon };
  const badge: Scene[] = w.badge || w.dot ? [{ el: "component", use: "badge", props: { count: w.badge ?? 0, dot: !!w.dot, max: 9, className: buttonBadgeClass } }] : [];
  return {
    size: w.size === "sm" ? "icon-sm" : "icon",
    variant: w.variant === "solid" ? "primary" : w.variant === "outline" ? "secondary" : "ghost",
    ...(classes ? { className: classes } : {}),
    "aria-label": name,
    accessibilityLabel: name,
    ...(w.pressed !== undefined ? { "aria-pressed": w.pressed } : w.active ? { "aria-pressed": true } : {}),
    ...(w.disabled ? { disabled: true } : {}),
    children: [face, ...badge],
  };
}

/** A Button scene drawn as an icon button. */
export function iconButtonScene(w: IconButtonWords): Scene {
  return { el: "component", use: "button", props: iconButtonProps(w) };
}
