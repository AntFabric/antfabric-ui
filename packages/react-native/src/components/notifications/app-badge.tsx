import { Platform, Text, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { appBadgeSpec, defineVariants, useStrings, type AppMark, type KitStrings, type OS } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { Enter as Entering } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { font, fontScale } from "../../lib/type";
import { nativeClasses, nativeText, shadowStyle, splitType } from "../../lib/utils";

/** The badge arrives with an entrance, with Uniwind reading its `className`. */
const Enter = withUniwind(Entering);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). The phone reads the `ios:` and `android:` classes. */
const appBadge = defineVariants(appBadgeSpec, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AppBadgeSlot = "app-badge-container" | "app-badge-app-icon" | "app-badge-mark" | "app-badge-badge" | "app-badge-digits" | "app-badge-label";

export interface AppBadgeProps extends RootProps {
  /** The OS whose home screen is drawn: iOS's number or Android's dot. Left out, the phone's own. */
  os?: OS;
  /** The app's name: the label under the icon. Its first letter is the icon's mark when no `mark` is given. */
  appName: string;
  /** The app icon's vector mark, drawn white on the tile. Left out, the first letter of `appName`. */
  mark?: AppMark;
  /** Unread mentions and DMs — the person's whole total, never one window's. 0 clears the badge. */
  count?: number;
  /** Activity without a mention. Android launchers draw it as a dot; iOS has numbers only. */
  dot?: boolean;
  /** Notifications are paused: counts still show, the activity dot is dropped. */
  mutedAll?: boolean;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<AppBadgeSlot, string>>;
  /** This badge's built-in text (what the icon is read as) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["app-badge"]>;
  style?: ViewStyle;
}

/** A CSS gradient as a background: React Native's own on a device, the CSS property through React Native Web. */
const gradient = (css: string): ViewStyle => (Platform.OS === "web" ? { backgroundImage: css } : { experimental_backgroundImage: css }) as ViewStyle;

/** Layout and drawing no class says: the wallpaper's gradient, the tabular figures and the label's shadow; and the centring of what sits over the icon. */
const useStyles = createStyles((t) => ({
  home: gradient(`linear-gradient(160deg, ${t.color.background.identity.indigo}, ${t.color.background.identity.ink})`),
  iconWrap: { alignItems: "center", justifyContent: "center" },
  digits: { fontVariant: ["tabular-nums"] },
  label: { textShadowColor: t.os.iosLabelShadow, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }, /* structural: 1px offset of the home-screen label shadow */
}));

/** `data-slot` for react-native-svg, which draws a DOM `svg` on the web and does not take `dataSet`; nothing on a device. */
const svgSlot = (slot: string): object => (Platform.OS === "web" ? { "data-slot": slot } : {});

/** The share of the tile the mark fills on the phone app's icon. */
const MARK_FILL = 0.58;

export function AppBadge({ os: osProp, appName, mark, count: n = 0, dot = false, mutedAll = false, className, classNames, strings, style, testID, ...rest }: AppBadgeProps) {
  const { os: themeOs, t } = useTheme();
  const os = osProp ?? themeOs;
  const s = useStyles();
  const str = useStrings("app-badge", strings);
  const c = mergeSlots(appBadge({ os, mutedAll }), classNames, "app-badge");
  const type = splitType(c.root);
  const ios = os === "ios";
  const side = ios ? 60 : 56;
  const markSize = Math.round(side * MARK_FILL);
  const what = n > 0 ? str("unread", { count: n }) : dot && !mutedAll ? str("newActivity") : str("noUnread");
  return (
    <View testID={partId(testID, "app-badge", "root")} {...slotProps("app-badge")} accessible accessibilityRole="image" accessibilityLabel={mutedAll ? str("paused", { what }) : what} {...rootProps(rest)} className={nativeClasses(type.view, className)} style={style}>
      <View testID={partId(testID, "app-badge", "container")} {...slotProps("app-badge-container")} className={c.container} style={[{ borderRadius: t.osBadge.iosTileRadius }, s.home]}>
        <View style={s.iconWrap}>
          <View testID={partId(testID, "app-badge", "appIcon")} {...slotProps("app-badge-app-icon")} className={c.appIcon} style={[{ borderRadius: ios ? 14 : side / 2 }, shadowStyle(t, "card")]}>
            {/* The phone app's icon: the mark, white, at the share of the tile it fills there. */}
            {mark ? (
              <Svg testID={partId(testID, "app-badge", "mark")} {...svgSlot("app-badge-mark")} width={markSize} height={markSize} viewBox={mark.viewBox}>
                {mark.paths.map((p) => (
                  <Path key={p.d.slice(0, 12)} d={p.d} fill={t.color.text.onBrand} fillRule={p.evenOdd ? "evenodd" : "nonzero"} clipRule={p.evenOdd ? "evenodd" : "nonzero"} />
                ))}
              </Svg>
            ) : (
              <Text testID={partId(testID, "app-badge", "mark")} {...slotProps("app-badge-mark")} maxFontSizeMultiplier={fontScale.chrome} className={nativeText(type.text, c.mark)} style={{ fontSize: markSize }}>
                {Array.from(appName)[0] ?? ""}
              </Text>
            )}
          </View>
          {/* iOS draws the real number, uncapped and always red; Android launchers draw a dot from the tray. */}
          {ios && n > 0 ? (
            <Enter motion="pop" testID={partId(testID, "app-badge", "badge")} {...slotProps("app-badge-badge")} className={c.badge} style={[{ backgroundColor: t.os.badge }, shadowStyle(t, "hairline")]}>
              <Text testID={partId(testID, "app-badge", "digits")} {...slotProps("app-badge-digits")} maxFontSizeMultiplier={fontScale.chrome} className={nativeText(type.text, c.digits)} style={[{ color: t.os.onFill, fontSize: t.osBadge.iosLabel, lineHeight: t.osBadge.iosLabel }, s.digits]}>
                {n}
              </Text>
            </Enter>
          ) : null}
          {!ios && (n > 0 || (dot && !mutedAll)) ? (
            <Enter motion="pop" testID={partId(testID, "app-badge", "badge")} {...slotProps("app-badge-badge")} className={c.badge} style={{ borderColor: t.os.onFill }} />
          ) : null}
        </View>
        <Text testID={partId(testID, "app-badge", "label")} {...slotProps("app-badge-label")} maxFontSizeMultiplier={fontScale.chrome} className={nativeText(type.text, c.label)} style={[{ color: t.os.onFill }, s.label, { fontSize: ios ? 12 : 13 }]}>
          {appName}
        </Text>
      </View>
    </View>
  );
}
