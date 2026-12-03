import type { VariantSpec } from "../../variants";

/**
 * Avatar: a person, a channel or an agent, as a photo that falls back to initials; and its standard parts.
 *
 * - `avatar`: the disc (`shape`: a circle, or a rounded square for channels, projects and bots), `size` from the avatar roles
 *   (`size-avatar-*`: each profile's own: 24 on the desktop, 28 on the phone for `sm`), and the identity colour behind the initials. The
 *   type (caption up to h3) goes with the size; the two smallest sizes' 9 and 10 point type are `text-size-step-2.25` and `text-size-step-2.5` (no type role is that small). The initials' ink is `identity-foreground` (`color.text.onIdentity`), white in the shipped themes and
 *   schemes (the one ink every identity colour is tested against); a theme with light identity fills sets a dark ink there. It is the ink of
 *   any identity colour, not the avatar's alone; the phone's person glyph reads it too.
 * - `avatar-image`: the photo (`AvatarImage`), over the initials, fading in once it has loaded. Its corners are the disc's (`rounded-[inherit]`
 *   on the web; the phone has no inheritance, so it names the radius).
 * - `avatar-fallback`: the initials, or what the app puts there (`AvatarFallback`): one line, 1.2's lead 1 and 0.01em tracking.
 * - `avatar-presence`: the presence dot at the disc's bottom corner, with the card's colour as its ring; offline is an outline. On the web it
 *   carries `data-presence` (`active`, `away`, `dnd` or `offline`), so a product can style a state by its name.
 * - `avatar-agent`: the agent sparkle that takes the dot's place, on the card colour in the brand's ink. The two badges' sizes are
 *   percentages of the disc (34% and 44%), which the kit writes inline.
 */
export const avatarSpec = {
  slots: {
    avatar: "flex items-center justify-center relative shrink-0 box-border font-sans font-semibold text-identity-foreground rounded-circle",
    "avatar-image": "absolute inset-0 block w-full h-full object-cover rounded-[inherit] enter-fade",
    "avatar-fallback": "block box-border m-0 min-w-0 wrap-anywhere leading-none",
    "avatar-presence": "absolute -right-px -bottom-px box-border min-w-2 min-h-2 mobile:min-w-2.5 mobile:min-h-2.5 rounded-circle border-2 border-solid border-card",
    "avatar-agent": "absolute -right-0.75 -bottom-0.75 min-w-3 min-h-3 flex items-center justify-center rounded-circle bg-card text-primary shadow-hairline",
  },
  variants: {
    size: {
      xs: { avatar: "size-avatar-xs text-size-step-2.25" },
      sm: { avatar: "size-avatar-sm text-size-step-2.5" },
      md: { avatar: "size-avatar-md text-size-caption" },
      lg: { avatar: "size-avatar-lg text-size-body-sm" },
      xl: { avatar: "size-avatar-xl text-size-h3" },
    },
    shape: {
      circle: { "avatar-image": "mobile:rounded-circle" },
      square: { avatar: "rounded-control", "avatar-image": "mobile:rounded-control" },
    },
    identity: {
      ink: { avatar: "bg-identity-ink" },
      indigo: { avatar: "bg-identity-indigo" },
      green: { avatar: "bg-identity-green" },
      ochre: { avatar: "bg-identity-ochre" },
      red: { avatar: "bg-identity-red" },
      agent: { avatar: "bg-identity-agent" },
    },
    presence: {
      none: {},
      active: { "avatar-presence": "bg-presence-active" },
      away: { "avatar-presence": "bg-presence-away" },
      dnd: { "avatar-presence": "bg-presence-dnd" },
      offline: { "avatar-presence": "bg-card border-presence-offline" },
    },
  },
  defaultVariants: { size: "md", shape: "circle", identity: "indigo", presence: "none" },
} as const satisfies VariantSpec;
