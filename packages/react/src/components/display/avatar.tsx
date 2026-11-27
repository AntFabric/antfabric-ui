import { createContext, useContext, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { avatarSpec, defineVariants, initials, useStrings, type AvatarIdentity, type AvatarPresence, type KitStrings } from "@antfabric/ui-core";
import { Avatar as Primitive } from "../../primitives/avatar";
import { Icon } from "../../lib/icon";
import { cn } from "../../lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";
// Shared with the conversation components (`packages/core/src/chat-items.ts`); still exported from here.
export type { AvatarIdentity, AvatarPresence };

const avatar = defineVariants(avatarSpec, { merge: cn });

/** What the parts share: the person's name (the initials' source) and the classes the disc's variants give the image. */
const AvatarContext = createContext<{ name: string; image: string }>({ name: "", image: "" });

/** The two smallest sizes set their type in points: no scale step is that small. */
const SMALL: Partial<Record<AvatarSize, CSSProperties>> = { xs: { fontSize: 9 }, sm: { fontSize: 10 } };

export interface AvatarProps extends Omit<ComponentProps<typeof Primitive.Root>, "children"> {
  /** Who it is: the accessible name and the initials. */
  name: string;
  /** Photo URL, drawn as an `AvatarImage` under the initials' `AvatarFallback`. A broken or slow image falls back to initials: never an empty circle. Leave it out to compose the parts yourself as children. */
  src?: string;
  /** The parts, to compose yourself (an `AvatarImage`, an `AvatarFallback`). Left out, the avatar draws its `src` and the initials of its `name`. */
  children?: ReactNode;
  size?: AvatarSize;
  /** square is for channels, projects and bots; people are circles. */
  shape?: AvatarShape;
  identity?: AvatarIdentity;
  presence?: AvatarPresence;
  /** Marks an AI agent: a sparkle badge, so a person never mistakes an agent's message for a colleague's. */
  agent?: boolean;
  /** Beside the person's name drawn as text (a message, a list row, a hover card): the face is hidden from assistive tech, so the name is not read twice. */
  decorative?: boolean;
  /** Classes over the disc, merged over the avatar's own. */
  className?: string;
  /** Built-in text (the presence words) for this instance. */
  strings?: Partial<KitStrings["avatar"]>;
  style?: CSSProperties;
}

/**
 * A person, a channel or an agent: a photo that falls back to initials (Radix Avatar). With no children it draws `src` and the initials of
 * `name`; give it an `AvatarImage` and an `AvatarFallback` to compose your own. Presence and the agent sparkle are named in words.
 *
 *   <Avatar name="Priya Raman" src={person.photo} presence="active" />
 */
export function Avatar({ name, src = "", children, size = "md", shape = "circle", identity = "indigo", presence = "none", agent = false, decorative = false, className, strings, style, ...props }: AvatarProps) {
  const s = useStrings("avatar", strings);
  const classes = avatar({ size, shape, identity, presence });
  const { "avatar-agent": avatarAgentClass, "avatar-fallback": avatarFallbackClass, "avatar-image": avatarImageClass, "avatar-presence": avatarPresenceClass } = classes;
  // Presence and the agent sparkle are announced in words, never by colour and shape alone. The sparkle takes the dot's place.
  const said = presence === "active" ? s("presenceActive") : presence === "away" ? s("presenceAway") : presence === "dnd" ? s("presenceDnd") : s("presenceOffline");
  return (
    <AvatarContext.Provider value={{ name, image: avatarImageClass }}>
      <Primitive.Root
        data-slot="avatar"
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : agent ? s("labelAgent", { name }) : presence === "none" ? name : s("labelWithPresence", { name, presence: said })}
        aria-hidden={decorative || undefined}
        {...props}
        className={cn(classes.avatar, className)}
        style={{ userSelect: "none", ...SMALL[size], ...style }}
      >
        {children ?? (
          <>
            {/* A name with no letters (an emoji, a phone number) gets the person glyph, not an empty disc. */}
            {/\p{L}/u.test(name) ? <AvatarFallback /> : <Icon name="user" size="55%" />}
            {src !== "" && <AvatarImage src={src} />}
          </>
        )}
        {presence !== "none" && !agent && <span data-slot="avatar-presence" className={avatarPresenceClass} style={{ width: "34%", height: "34%" }} />}
        {agent && (
          <span data-slot="avatar-agent" className={avatarAgentClass} style={{ width: "44%", height: "44%" }}>
            <Icon name="sparkles" size="70%" />
          </span>
        )}
      </Primitive.Root>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps extends Omit<ComponentProps<typeof Primitive.Image>, "alt"> {
  /** The photo. It is drawn only once it has loaded, so a slow or broken one leaves the fallback. */
  src?: string;
  className?: string;
}

/** The photo, over the initials. The avatar's name is on the disc, so the image itself is decorative. */
export function AvatarImage({ className, ...props }: AvatarImageProps) {
  const { image } = useContext(AvatarContext);
  return <Primitive.Image data-slot="avatar-image" alt="" loading="lazy" decoding="async" {...props} className={cn(image, className)} />;
}

export interface AvatarFallbackProps extends ComponentProps<typeof Primitive.Fallback> {
  /** What shows while there is no photo. Left out: the initials of the avatar's `name`. */
  children?: ReactNode;
  className?: string;
}

/** What shows until the photo has loaded, or when there is none: the initials. */
export function AvatarFallback({ className, children, ...props }: AvatarFallbackProps) {
  const { name } = useContext(AvatarContext);
  const classes = avatar();
  const { "avatar-agent": avatarAgentClass, "avatar-fallback": avatarFallbackClass, "avatar-image": avatarImageClass, "avatar-presence": avatarPresenceClass } = classes;
  return (
    <Primitive.Fallback data-slot="avatar-fallback" aria-hidden {...props} className={cn(avatarFallbackClass, className)} style={{ letterSpacing: "0.01em", ...props.style }}>
      {children ?? initials(name)}
    </Primitive.Fallback>
  );
}
