import { createContext, useContext, type ReactNode } from "react";
import { StyleSheet, Text, View, type ImageSourcePropType, type ViewStyle } from "react-native";
import { avatarSpec, defineVariants, initials, useStrings, type AvatarIdentity, type AvatarPresence, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import * as Primitive from "../../primitives/avatar";
import type { ImageProps } from "../../primitives/avatar.types";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "square";
// Shared with the conversation components (`packages/core/src/chat-items.ts`); still exported from here.
export type { AvatarIdentity, AvatarPresence };

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const avatar = defineVariants(avatarSpec, { merge: nativeClasses });

/** What the parts share: the name (the initials' source), the image's classes, the disc's type and its test id prefix. */
const AvatarContext = createContext<{ name: string; image: string; text: string; fontSize: number; small?: number; testID?: string }>({ name: "", image: "", text: "", fontSize: 12 });

/** 9 and 10pt for the two smallest: no scale step is that small. */
const SMALL: Partial<Record<AvatarSize, number>> = { xs: 9, sm: 10 };

export interface AvatarProps extends RootProps {
  /** Who it is: the accessible name and the initials. */
  name: string;
  /** Photo URL, drawn as an `AvatarImage` over the initials' `AvatarFallback`. A broken or slow image falls back to initials: never an empty circle. Leave it out to compose the parts yourself as children. */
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
  /** Beside the person's name drawn as text: the face is hidden from VoiceOver and TalkBack, so the name is not read twice. */
  decorative?: boolean;
  /** Classes over the disc, merged over the avatar's own (through Uniwind). */
  className?: string;
  /** Built-in text (the presence words) for this instance. */
  strings?: Partial<KitStrings["avatar"]>;
  style?: ViewStyle;
}

/** What the web's classes say that a view does not need: `rounded-[inherit]` (the phone's image names its radius under `mobile:`), a view's `shrink-0`, the badge's web-only floor and its shadow (a style, below). */
const WEB_ONLY = new Set(["rounded-[inherit]", "shrink-0", "min-w-3", "min-h-3"]);
const phone = (classes: string) => classes.split(" ").filter((c) => !WEB_ONLY.has(c)).join(" ");

/**
 * The phone's Avatar: the same props and parts as the web's, from the same spec through Uniwind. The disc's type classes go on the initials'
 * `Text` (`splitType`). With no children it draws the `src` over the initials of `name`.
 */
export function Avatar({ name, src = "", children, size = "md", shape = "circle", identity = "indigo", presence = "none", agent = false, decorative = false, className, strings, style, testID, ...rest }: AvatarProps) {
  const { t } = useTheme();
  const str = useStrings("avatar", strings);
  const classes = avatar({ size, shape, identity, presence });
  const { "avatar-agent": avatarAgentClass, "avatar-image": avatarImageClass, "avatar-presence": avatarPresenceClass } = classes;
  const root = splitType(classes.avatar);
  // Presence is announced in words, never by colour alone.
  const said = presence === "active" ? str("presenceActive") : presence === "away" ? str("presenceAway") : presence === "dnd" ? str("presenceDnd") : str("presenceOffline");
  const side = t.size.avatar[size];
  const badge = Math.max(12, side * 0.44);
  const small = SMALL[size];
  const fontSize = small ?? { md: t.font.size.caption, lg: t.font.size.bodySm, xl: t.font.size.h3 }[size as "md" | "lg" | "xl"];
  return (
    <AvatarContext.Provider value={{ name, image: phone(avatarImageClass), text: root.text, fontSize, small, testID }}>
      <Primitive.Root
        alt=""
        testID={partId(testID, "avatar", "root")}
        {...slotProps("avatar")}
        accessible={!decorative}
        accessibilityRole={decorative ? undefined : "image"}
        accessibilityLabel={decorative ? undefined : agent ? str("labelAgent", { name }) : presence === "none" ? name : str("labelWithPresence", { name, presence: said })}
        importantForAccessibility={decorative ? "no-hide-descendants" : undefined}
        accessibilityElementsHidden={decorative || undefined}
        {...rootProps(rest)}
        className={nativeClasses(phone(root.view), className)}
        style={style}
      >
        {children ?? (
          <>
            {/* A name with no letters (an emoji, a phone number) gets the person glyph, not an empty disc. */}
            {/\p{L}/u.test(name) ? <AvatarFallback /> : <Icon name="user" size={Math.round(side * 0.55)} color={t.color.text.onIdentity} />}
            {src !== "" ? <AvatarImage src={src} /> : null}
          </>
        )}
        {presence !== "none" && !agent ? <View testID={partId(testID, "avatar", "presence")} {...slotProps("avatar-presence")} className={avatarPresenceClass} style={{ width: "34%", height: "34%" }} /> : null}
        {agent ? (
          <View testID={partId(testID, "avatar", "agent")} {...slotProps("avatar-agent")} className={phone(splitType(avatarAgentClass).view)} style={{ width: badge, height: badge, ...shadowStyle(t, "hairline") }}>
            <Icon name="sparkles" size={Math.round(badge * 0.7)} color={t.color.background.brand.default} />
          </View>
        ) : null}
      </Primitive.Root>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps extends Omit<ImageProps, "source" | "alt"> {
  /** The photo. It is drawn only once it has loaded, so a slow or broken one leaves the fallback. */
  src?: string;
  className?: string;
}

/** The photo, over the initials. The avatar's name is on the disc, so the image itself is decorative. */
export function AvatarImage({ src, className, ...props }: AvatarImageProps) {
  const { image, testID } = useContext(AvatarContext);
  const source: ImageSourcePropType | undefined = src ? { uri: src } : undefined;
  // 1.2 faded the photo in as it landed over the initials (`enter-fade` is the web's class; the phone plays it through Enter).
  return (
    <Enter key={src} motion="fade" pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Primitive.Image testID={partId(testID, "avatar", "image")} {...slotProps("avatar-image")} source={source as ImageSourcePropType} {...props} className={nativeClasses(image, className)} />
    </Enter>
  );
}

export interface AvatarFallbackProps {
  /** What shows while there is no photo. Left out: the initials of the avatar's `name`. */
  children?: ReactNode;
  className?: string;
}

/** What shows until the photo has loaded, or when there is none: the initials. */
export function AvatarFallback({ className, children }: AvatarFallbackProps) {
  const { name, text, fontSize, small, testID } = useContext(AvatarContext);
  return (
    <Primitive.Fallback asChild role={undefined} aria-label={undefined}>
      <Text
        testID={partId(testID, "avatar", "fallback")}
        {...slotProps("avatar-fallback")}
        allowFontScaling={false}
        className={nativeClasses(text, className)}
        style={{ ...(small ? { fontSize: small } : null), lineHeight: fontSize, letterSpacing: fontSize * 0.01 }}
      >
        {children ?? initials(name)}
      </Text>
    </Primitive.Fallback>
  );
}

