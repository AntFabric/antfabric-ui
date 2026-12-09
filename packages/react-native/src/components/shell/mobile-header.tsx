import { useEffect, useRef } from "react";
import { Platform, Pressable, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { buttonBadgeClass, defineVariants, mobileHeaderSpec, useStrings, type IconActionItem, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon, Spinner, type IconName } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { announce } from "../../lib/a11y";
import { fontScale } from "../../lib/type";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { Button } from "../actions/button";
import { Avatar, type AvatarIdentity } from "../display/avatar";
import { Badge } from "../display/badge";

const mobileHeader = defineVariants(mobileHeaderSpec, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type MobileHeaderSlot = keyof typeof mobileHeaderSpec.slots;

export type MobileHeaderVariant = "main" | "pushed";
export type MobileHeaderTitleAlign = "platform" | "start" | "center";
export type MobileHeaderConnection = "online" | "connecting" | "offline";

export interface MobileHeaderProps extends RootProps {
  /** main: a tab's large title, its actions and a photo. pushed: back + title + actions, for anything opened on top of a tab. */
  variant?: MobileHeaderVariant;
  title: string;
  /** Pushed only: '7 members'. One line, faint. */
  subtitle?: string;
  /** Pushed only: an icon 4pt before the title. */
  titleGlyph?: IconName;
  /** Names the photo on a main header's right. Empty draws no photo. */
  userName?: string;
  avatarSrc?: string;
  /** The colour of the photo's initials when there is no `avatarSrc`. */
  identity?: AvatarIdentity;
  /** A 40pt control each, `icon` and `label` (its accessible name); `badge` is a coral count. Before the photo on a main header, after the title on a pushed one. Two at most on a pushed one; more go behind ⋮. */
  actions?: IconActionItem[];
  /** Main only: one 40pt control before the large title, at the start edge (a menu button that opens the navigation). `icon` and `label` (its accessible name), as an action; a press calls `onAction` with it. A pushed header's start is its back control. */
  leadingAction?: IconActionItem;
  /** platform centres a pushed title on iOS and starts it on Android. */
  titleAlign?: MobileHeaderTitleAlign;
  /** Draws a picture of the OS status bar above, to show the safe area the header sits under. A real app has the system's own: leave it off, and pad the header by the device's top inset yourself. */
  statusBar?: boolean;
  /** The status bar's clock. */
  clock?: string;
  /** A one-line status under the header while the socket is not connected. */
  connection?: MobileHeaderConnection;
  onBack?: () => void;
  /** An action was pressed: one of `actions`, or `leadingAction`. */
  onAction?: (action: IconActionItem) => void;
  onProfile?: () => void;
  /** Classes over the header's root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MobileHeaderSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["mobile-header"]>;
  style?: ViewStyle;
}

/** The status bar's clock is the system face (SF Pro, Roboto), not the app's: it belongs to the OS. */
function clockFont(os: "ios" | "android"): TextStyle {
  const weight = os === "android" ? "500" : "600";
  if (Platform.OS !== "web") return { fontWeight: weight };
  return { fontFamily: os === "android" ? "Roboto, system-ui, sans-serif" : '-apple-system, "SF Pro Text", system-ui, sans-serif', fontWeight: weight };
}

export function MobileHeader({
  variant = "main",
  title,
  subtitle = "",
  titleGlyph = "",
  userName = "",
  avatarSrc = "",
  identity = "ink",
  actions = [],
  leadingAction,
  titleAlign = "platform",
  statusBar = false,
  clock = "9:41",
  connection = "online",
  onBack,
  onAction,
  onProfile,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: MobileHeaderProps) {
  const { t, os } = useTheme();
  const str = useStrings("mobile-header", strings);
  const me = usePress();
  const c = mobileHeader({ variant });
  /** Each part's classes with the product's over them. */
  const p = Object.fromEntries((Object.keys(c) as MobileHeaderSlot[]).map((slot) => [slot, nativeClasses(c[slot], classNames?.[slot])])) as Record<MobileHeaderSlot, string>;
  // iOS has no live regions: the connection line is said when it appears or changes, and the way back online when it goes.
  const was = useRef<MobileHeaderConnection | null>(null);
  useEffect(() => {
    const before = was.current;
    was.current = connection;
    if (before === connection) return;
    if (connection !== "online") announce(connection === "connecting" ? str("connecting") : str("offline"));
    else if (before !== null) announce(str("online"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connection]);
  const android = os === "android";
  const pushed = variant === "pushed";
  const centred = titleAlign === "center" || (titleAlign === "platform" && !android);
  const force = me.pressed ? "active" : me.focused ? "focus-visible" : undefined;
  /** The OS's own ink: no utility spells an `os.*` colour. */
  const ink = t.os.statusFg;
  const sysIcon = { slot: "mobile-header-sys-icon", color: ink, testID: partId(testID, "mobile-header", "sysIcon") };

  const titleBlock = (
    <>
      <View {...slotProps("mobile-header-title-line")} className={p["mobile-header-title-line"]}>
        {titleGlyph ? (
          <PartClasses.Provider
            value={{ icon: { slot: "mobile-header-title-glyph", className: p["mobile-header-title-glyph"], colorClassName: p["mobile-header-title-glyph"], testID: partId(testID, "mobile-header", "titleGlyph") } }}
          >
            <Icon name={titleGlyph} />
          </PartClasses.Provider>
        ) : null}
        <Text
          testID={partId(testID, "mobile-header", "title")}
          {...slotProps("mobile-header-title")}
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={fontScale.chrome}
          className={p["mobile-header-title"]}
        >
          {title}
        </Text>
      </View>
      {subtitle ? (
        <Text testID={partId(testID, "mobile-header", "subtitle")} {...slotProps("mobile-header-subtitle")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={p["mobile-header-subtitle"]}>
          {subtitle}
        </Text>
      ) : null}
    </>
  );

  const action = (a: IconActionItem) => <Button size="icon" variant="ghost" accessibilityLabel={a.badge ? str("labelWithUnread", { label: a.label, count: a.badge }) : a.label} onPress={() => onAction?.(a)} key={a.key} disabled={a.disabled}>
    <Icon name={a.icon} />
    <Badge count={a.badge} max={9} className={buttonBadgeClass} />
  </Button>;
  const buttons = actions.map(action);
  const largeTitle = (
    <Text
      testID={partId(testID, "mobile-header", "largeTitle")}
      {...slotProps("mobile-header-large-title")}
      accessibilityRole="header"
      numberOfLines={1}
      maxFontSizeMultiplier={fontScale.chrome}
      className={p["mobile-header-large-title"]}
    >
      {title}
    </Text>
  );

  return (
    <View testID={partId(testID, "mobile-header", "root")} {...slotProps("mobile-header")} {...rootProps(rest)} className={nativeClasses(p["mobile-header"], className)} style={style}>
      {statusBar ? (
        <View testID={partId(testID, "mobile-header", "statusBar")} {...slotProps("mobile-header-status-bar")} aria-hidden className={p["mobile-header-status-bar"]}>
          <Text
            testID={partId(testID, "mobile-header", "clock")}
            {...slotProps("mobile-header-clock")}
            className={p["mobile-header-clock"]}
            style={[{ fontSize: android ? 14 : 17, letterSpacing: android ? 0 : -0.17, color: ink }, clockFont(os)]}
          >
            {clock}
          </Text>
          {android ? (
            <View testID={partId(testID, "mobile-header", "punchHole")} {...slotProps("mobile-header-punch-hole")} className={p["mobile-header-punch-hole"]} style={{ backgroundColor: t.os.island }} />
          ) : (
            <View testID={partId(testID, "mobile-header", "island")} {...slotProps("mobile-header-island")} className={p["mobile-header-island"]} style={{ backgroundColor: t.os.island }} />
          )}
          <View {...slotProps("mobile-header-sys-icons")} className={p["mobile-header-sys-icons"]}>
            <PartClasses.Provider value={{ icon: sysIcon }}>
              <Icon name={android ? "wifi" : "signal"} strokeWidth={2.5} size={android ? 15 : 16} />
              <Icon name={android ? "signal" : "wifi"} strokeWidth={2.5} size={android ? 15 : 16} />
              <Icon name={android ? "battery" : "battery-full"} strokeWidth={2} size={android ? 16 : 22} />
            </PartClasses.Provider>
          </View>
        </View>
      ) : null}

      <View testID={partId(testID, "mobile-header", "header")} {...slotProps("mobile-header-header")} className={p["mobile-header-header"]}>
        {pushed ? (
          <>
            <Button size="icon" variant="ghost" accessibilityLabel={str("back")} onPress={() => onBack?.()}>
              <Icon name={android ? "arrow-left" : "chevron-left"} />
            </Button>
            {centred ? (
              <>
                <View testID={partId(testID, "mobile-header", "titleCentre")} {...slotProps("mobile-header-title-centre")} className={p["mobile-header-title-centre"]}>
                  {titleBlock}
                </View>
                <View {...slotProps("mobile-header-spacer")} className={p["mobile-header-spacer"]} />
              </>
            ) : (
              <View {...slotProps("mobile-header-title-block")} className={p["mobile-header-title-block"]}>
                {titleBlock}
              </View>
            )}
            {buttons}
          </>
        ) : (
          <>
            {leadingAction ? (
              <View testID={partId(testID, "mobile-header", "leading")} {...slotProps("mobile-header-leading")} className={p["mobile-header-leading"]}>
                {action(leadingAction)}
                {largeTitle}
              </View>
            ) : (
              largeTitle
            )}
            <View {...slotProps("mobile-header-main-actions")} className={p["mobile-header-main-actions"]}>
              {buttons}
              {userName ? (
                <Pressable
                  testID={partId(testID, "mobile-header", "me")}
                  {...slotProps("mobile-header-me")}
                  accessibilityRole="button"
                  accessibilityLabel={str("profile")}
                  onPress={() => onProfile?.()}
                  {...me.handlers}
                  className={p["mobile-header-me"]}
                  data-af-force={force}
                  style={me.focused ? shadowStyle(t, "focus") : undefined}
                >
                  <Avatar name={userName} src={avatarSrc} size="md" identity={identity} />
                </Pressable>
              ) : null}
            </View>
          </>
        )}
      </View>

      {connection !== "online" ? (
        <View testID={partId(testID, "mobile-header", "connection")} {...slotProps("mobile-header-connection")} className={p["mobile-header-connection"]}>
          <PartClasses.Provider
            value={{
              icon: { slot: "mobile-header-connection-icon", className: p["mobile-header-connection-icon"], colorClassName: p["mobile-header-connection-icon"], testID: partId(testID, "mobile-header", "connectionIcon") },
              spinner: { slot: "mobile-header-connection-icon", className: p["mobile-header-connection-icon"], colorClassName: p["mobile-header-connection-icon"], testID: partId(testID, "mobile-header", "connectionIcon") },
            }}
          >
            {connection === "connecting" ? <Spinner /> : <Icon name="cloud-off" />}
          </PartClasses.Provider>
          <Text testID={partId(testID, "mobile-header", "connectionText")} {...slotProps("mobile-header-connection-text")} maxFontSizeMultiplier={fontScale.content} className={p["mobile-header-connection-text"]}>
            {connection === "connecting" ? str("connecting") : str("offline")}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
