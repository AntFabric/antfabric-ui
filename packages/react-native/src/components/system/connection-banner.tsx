import { Text, View, type ViewStyle } from "react-native";
import { connectionBannerPhone, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { useAnnounce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";

/** The phone's own geometry (`connectionBannerPhone`), over the web's slots, through Uniwind. */
const connectionBanner = defineVariants(connectionBannerPhone, { merge: nativeClasses });

/** The card's entrance, with Uniwind reading its `className`. */
const Enter = withUniwind(Entering);

export type ConnectionBannerState = "offline" | "reconnecting" | "back-online" | "syncing" | "degraded";
export type ConnectionBannerSurface = "banner" | "pill";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ConnectionBannerSlot = Exclude<keyof typeof connectionBannerPhone.slots, "connection-banner">;

export interface ConnectionBannerProps extends RootProps {
  /** offline: this device has no network. reconnecting: the network is there but the service is not answering. degraded: one service (the directory) is failing. */
  state?: ConnectionBannerState;
  /** pill is the header's read-only Online / Offline indicator. */
  surface?: ConnectionBannerSurface;
  /** Reconnect attempt number. Shown from the second attempt. */
  attempt?: number;
  /** Things waiting to sync: changes what offline and back-online say. */
  pending?: number;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ConnectionBannerSlot, string>>;
  /** This banner's built-in text (the card's titles and messages, the pill's words and names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["connection-banner"]>;
  style?: ViewStyle;
}

/**
 * What the app says about its connection: a card (an icon, a title over a message) for each state, or the read-only Online / Offline pill. A change of state
 * is spoken (iOS has no live regions). Offline is a normal mode for a capture app: a neutral card that reassures, never an alarm. `connectionBannerPhone` draws it.
 */
export function ConnectionBanner({ state = "offline", surface = "banner", attempt = 1, pending = 0, classNames, className, strings, style, testID, ...rest }: ConnectionBannerProps) {
  const { t } = useTheme();
  const str = useStrings("connection-banner", strings);
  const c = mergeSlots(connectionBanner({ state }), classNames, "connection-banner");
  // What each state says; how it looks is the spec's.
  const card =
    state === "offline"
      ? { icon: "cloud-off", title: str("offlineTitle"), message: pending > 0 ? str("offlinePending", { count: pending }) : str("offlineBody") }
      : state === "back-online"
        ? { icon: "circle-check", title: str("backOnline"), message: pending > 0 ? str("backOnlinePending", { count: pending }) : str("upToDate") }
        : state === "syncing"
          ? { icon: "refresh-cw", title: str("syncingTitle"), message: str("syncingBody") }
          : state === "reconnecting"
            ? { icon: "wifi-off", title: str("reconnectingTitle"), message: attempt >= 2 ? str("reconnectingAttempt", { count: attempt }) : str("reconnectingBody") }
            : { icon: "user-x", title: str("degradedTitle"), message: str("degradedBody") };
  const off = state === "offline";
  const trying = state === "reconnecting";
  const pillWords = off ? str("offLabel") : trying ? str("tryingLabel") : str("onLabel");
  // iOS has no live regions: a change of state is spoken, the card's title and message or the pill's name. Not on first draw of the pill.
  const spoken = surface === "pill" ? pillWords : `${card.title}. ${card.message}`;
  useAnnounce(spoken, { initial: surface !== "pill" });
  if (surface === "pill") {
    return (
      <View {...rootProps(rest)} testID={partId(testID, "connection-banner", "root")} {...slotProps("connection-banner")} className={nativeClasses(c.root, className)} style={style}>
        <View testID={partId(testID, "connection-banner", "pill")} {...slotProps("connection-banner-pill")} accessible accessibilityLabel={pillWords} className={c.pill}>
          <View testID={partId(testID, "connection-banner", "dot")} {...slotProps("connection-banner-dot")} className={c.dot} />
          <Text testID={partId(testID, "connection-banner", "pillText")} {...slotProps("connection-banner-pill-text")} maxFontSizeMultiplier={fontScale.chrome} className={c.pillText}>
            {off ? str("offline") : trying ? str("reconnecting") : str("online")}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View {...rootProps(rest)} testID={partId(testID, "connection-banner", "root")} {...slotProps("connection-banner")} className={nativeClasses(c.root, className)} style={style}>
      <Enter testID={partId(testID, "connection-banner", "card")} {...slotProps("connection-banner-card")} motion="slide-down" accessible className={c.card}>
        <PartClasses.Provider value={{ icon: { slot: "connection-banner-card-icon", className: c.cardIcon, colorClassName: c.cardIcon, testID: partId(testID, "connection-banner", "cardIcon"), style: { marginTop: t.border.width.hairline } } }}>
          <Icon name={card.icon} />
        </PartClasses.Provider>
        <View {...slotProps("connection-banner-card-body")} className={c.cardBody}>
          <Text testID={partId(testID, "connection-banner", "cardTitle")} {...slotProps("connection-banner-card-title")} maxFontSizeMultiplier={fontScale.content} className={c.cardTitle}>
            {card.title}
          </Text>
          <Text testID={partId(testID, "connection-banner", "cardMessage")} {...slotProps("connection-banner-card-message")} maxFontSizeMultiplier={fontScale.content} className={c.cardMessage}>
            {card.message}
          </Text>
        </View>
      </Enter>
    </View>
  );
}
