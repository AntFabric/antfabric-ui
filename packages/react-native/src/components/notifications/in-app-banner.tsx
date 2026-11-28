import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, inAppBannerPhone, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useResolveClassNames } from "uniwind";
import { useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { Icon, type IconName } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { usePress } from "../../lib/press";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, nativeText, shadowStyle, splitType } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";

/** The phone's sheet of classes: the group, the glass card, the hit area, the tile, the text parts and the grabber. */
const inAppBanner = defineVariants(inAppBannerPhone, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type InAppBannerSlot = Exclude<keyof typeof inAppBannerPhone.slots, "in-app-banner">;

export type InAppBannerLeading = "avatar" | "tile";
export type InAppBannerDismissReason = "close" | "action" | "swipe";

export interface InAppBannerProps extends RootProps {
  /** The sender for chat; the event for a meeting or an agent. */
  title: string;
  /** Drawn after the title: the channel, the room. Empty for a direct message. */
  context?: string;
  /** Two lines at most; the server's bounded preview. */
  body?: string;
  sender?: string;
  /** The sender's photo. */
  avatarSrc?: string;
  /** The colour of the sender's initials when there is no `avatarSrc`. */
  identity?: AvatarIdentity;
  /** avatar is the sender's face. tile is a glyph on a tile, for an event that has no sender. */
  leading?: InAppBannerLeading;
  /** The tile's glyph. */
  icon?: IconName;
  /** The sender is an agent: its face, and no name colour. */
  agent?: boolean;
  /** Words before the body: "Mentioned you". */
  lead?: string;
  time?: string;
  /** How many more are waiting behind this one. They show one at a time; this says so. */
  queued?: number;
  /** Swiped up (or the grabber tapped). The banner leaves and nothing is drawn. */
  dismissed?: boolean;
  /** A tap opens the conversation with the composer focused: on a phone that is the reply. */
  onOpen?: () => void;
  onDismiss?: (reason: InAppBannerDismissReason) => void;
  /** Classes over the banner's group, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<InAppBannerSlot, string>>;
  /** This banner's built-in text (its accessible name, the dismiss action) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["in-app-banner"]>;
  style?: ViewStyle;
}

const NATIVE = Platform.OS !== "web";

export function InAppBanner({
  title,
  context = "",
  body = "",
  sender = "",
  avatarSrc = "",
  identity = "indigo",
  leading = "avatar",
  icon = "",
  agent = false,
  lead = "",
  time = "",
  queued = 0,
  dismissed = false,
  onOpen,
  onDismiss,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: InAppBannerProps) {
  const { t } = useTheme();
  const str = useStrings("in-app-banner", strings);
  const press = usePress();
  const c = mergeSlots(inAppBanner(), classNames, "in-app-banner");
  // React Native has no inherited type: the card's (the family) goes on each `Text`, and the tile's ink on its icon.
  const card = splitType(c.card);
  const tile = splitType(c.tile);
  // The glass card takes its classes as a style (a glass view has no `className`); its shadow is the token's.
  const cardStyle = useResolveClassNames(card.view);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const [gone, setGone] = useControllable(dismissed);
  // Dismissing puts this notification away, not the banner: a new one (another title, context, body or time) shows again, back at
  // `dismissed`. Body is part of it because two messages from one sender in one minute share a title and a time.
  const notification = [title, context, body, time].join("\n");
  const [shown, setShown] = useState(notification);
  if (shown !== notification) {
    setShown(notification);
    setGone(dismissed);
  }
  const dismiss = (reason: InAppBannerDismissReason) => {
    setGone(true);
    onDismiss?.(reason);
  };
  // The hit area's name says everything the card shows: the title and conversation, the time, the lead and body, the queue, then "Open".
  const heading = context ? str("titleIn", { title, context }) : title;
  const timed = time ? str("withDetail", { label: heading, detail: time }) : heading;
  const told = body ? str("withBody", { label: timed, body: lead ? str("leadBody", { lead, body }) : body }) : timed;
  const named = str("toOpen", { label: queued > 0 ? str("withDetail", { label: told, detail: str("more", { count: queued }) }) : told });

  // A swipe up follows the finger and dismisses past 30pt; short of that it settles back.
  const y = useRef(new Animated.Value(0)).current;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy < -8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => y.setValue(Math.min(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy < -30) {
            setGone(true);
            onDismiss?.("swipe");
          }
          Animated.timing(y, { toValue: 0, duration: 180, useNativeDriver: NATIVE }).start();
        },
        onPanResponderTerminate: () => y.setValue(0),
      }),
    [y, setGone, onDismiss],
  );

  // iOS has no live regions: a banner is spoken when it appears, politely, as the sender and the preview.
  const said = [title, context, body].filter(Boolean).join(". ");
  useEffect(() => {
    if (!gone && said) announce(said);
  }, [gone, said]);

  return (
    <View testID={partId(testID, "in-app-banner", "root")} {...slotProps("in-app-banner")} accessibilityLabel={str("newNotification")} {...rootProps(rest)} className={nativeClasses(c.root, className)} style={style}>
      {!gone ? (
        <Enter motion="drop" onAccessibilityEscape={() => dismiss("swipe")}>
          <Animated.View {...pan.panHandlers} style={{ transform: [{ translateY: y }] }}>
            <GlassSurface testID={partId(testID, "in-app-banner", "card")} slot="in-app-banner-card" style={[cardStyle, shadowStyle(t, "pill")]} glassStyle={{ borderWidth: 0 }}>
              <Pressable
                testID={partId(testID, "in-app-banner", "hit")}
                {...slotProps("in-app-banner-hit")}
                accessibilityRole="button"
                accessibilityLabel={named}
                accessibilityActions={[{ name: "dismiss", label: str("dismiss") }]}
                onAccessibilityAction={(e) => (e.nativeEvent.actionName === "dismiss" ? dismiss("swipe") : undefined)}
                onPress={() => onOpen?.()}
                {...press.handlers}
                className={c.hit}
                data-af-force={force}
                style={press.focused ? shadowStyle(t, "focus") : undefined}
              >
                {leading === "tile" ? (
                  <View testID={partId(testID, "in-app-banner", "tile")} {...slotProps("in-app-banner-tile")} className={tile.view}>
                    {icon ? (
                      <PartClasses.Provider value={{ icon: { slot: "in-app-banner-tile-icon", className: c.tileIcon, colorClassName: tile.text, testID: partId(testID, "in-app-banner", "tileIcon") } }}>
                        <Icon name={icon} />
                      </PartClasses.Provider>
                    ) : null}
                  </View>
                ) : (
                  <Avatar name={sender} src={avatarSrc} size="md" identity={agent ? "agent" : identity} agent={agent} />
                )}
                <View {...slotProps("in-app-banner-content")} className={c.content}>
                  <View {...slotProps("in-app-banner-head")} className={c.head}>
                    <Text testID={partId(testID, "in-app-banner", "title")} {...slotProps("in-app-banner-title")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={nativeText(card.text, c.title)}>
                      {title}
                      {context ? (
                        <Text testID={partId(testID, "in-app-banner", "context")} {...slotProps("in-app-banner-context")} maxFontSizeMultiplier={fontScale.content} className={nativeText(card.text, c.context)}> · {context}</Text>
                      ) : null}
                    </Text>
                    <Text testID={partId(testID, "in-app-banner", "time")} {...slotProps("in-app-banner-time")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={nativeText(card.text, c.time)}>
                      {time}
                    </Text>
                  </View>
                  {body ? (
                    <Text testID={partId(testID, "in-app-banner", "body")} {...slotProps("in-app-banner-body")} maxFontSizeMultiplier={fontScale.content} numberOfLines={2} className={nativeText(card.text, c.body)}>
                      {lead ? (
                        <Text testID={partId(testID, "in-app-banner", "lead")} {...slotProps("in-app-banner-lead")} maxFontSizeMultiplier={fontScale.content} className={nativeText(card.text, c.lead)}>{str("leadSuffix", { lead })}</Text>
                      ) : null}
                      {body}
                    </Text>
                  ) : null}
                  {queued > 0 ? (
                    <Text testID={partId(testID, "in-app-banner", "more")} {...slotProps("in-app-banner-more")} maxFontSizeMultiplier={fontScale.content} className={nativeText(card.text, c.more)}>
                      {str.parts("more", { count: queued })}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
              {/* Stands in for the swipe up where there is no finger (the catalogue). Hidden: the Dismiss action covers it. */}
              <Pressable testID={partId(testID, "in-app-banner", "grabber")} {...slotProps("in-app-banner-grabber")} accessibilityElementsHidden importantForAccessibility="no" hitSlop={12} onPress={() => dismiss("swipe")} className={c.grabber} />
            </GlassSurface>
          </Animated.View>
        </Enter>
      ) : null}
    </View>
  );
}
