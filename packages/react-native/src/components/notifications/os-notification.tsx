import { useState, type ReactNode } from "react";
import { Platform, Pressable, Text, TextInput, View, type TextStyle, type ViewStyle } from "react-native";
import { defineVariants, osNotificationSheet, useControllable, useStrings, type ActionItem, type KitStrings, type OS } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { useAnnounce } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { Icon, Spinner, type IconName } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots, type SlotMap } from "../../lib/slots";
import { nativeClasses, nativeText, shadowStyle } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";

/** The banner and its menu arrive with an entrance, and the glass surface takes classes, with Uniwind reading their `className`. */
const Enter = withUniwind(Entering);
const Glass = withUniwind(GlassSurface);

/** The phone's sheet: the iOS banner and the Android heads-up, as classes a view takes (the OS's colours, radii and type sizes are styles from the tokens). */
const osNotification = defineVariants(osNotificationSheet, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type OsNotificationSlot = Exclude<keyof typeof osNotificationSheet.slots, "os-notification">;

/** The classes of every part, by the part's name without `os-notification-` (`card`, `replyField`, `menuRow`). */
type Classes = SlotMap<ReturnType<typeof osNotification>, "os-notification">;

export type OsNotificationLeading = "avatar" | "tile";
export type OsNotificationReply = "none" | "typing" | "sending" | "failed";

/** A button of the banner, at most two. */
export interface OsNotificationAction extends ActionItem {
  /** Opens the inline reply instead of reporting; the text typed comes back with the press. */
  reply?: boolean;
  /** Shown before the banner is expanded, where the OS shows actions at rest. */
  rest?: boolean;
}

export interface OsNotificationProps extends RootProps {
  /** The OS whose banner is drawn: iOS's or Android's. Left out, the phone's own (one that is not iOS draws Android's). The picture is a variant of its spec, so a product's `className` for a part wins over the OS's values. */
  os?: OS;
  /** The app's name, which the OS draws in its header; its first letter is the small mark. */
  appName: string;
  /** The bold line: the sender for chat, the event for a meeting or an agent ("Design crit starts in 5 min"). */
  title: string;
  /** The server's bounded preview (140 characters, never the whole message). */
  body?: string;
  /** Whose face goes on the banner. */
  sender?: string;
  /** The sender's photo. */
  avatarSrc?: string;
  /** The colour of the sender's initials when there is no `avatarSrc`. */
  identity?: AvatarIdentity;
  /** iOS subtitle, Android sub-text. Empty for a DM. */
  context?: string;
  time?: string;
  /** avatar is the sender's face. tile is the app's own icon, for an event that has no sender. */
  leading?: OsNotificationLeading;
  /** The sender is an agent: its face, and no badge. */
  agent?: boolean;
  /** Words before the body: "Mentioned you". */
  lead?: string;
  /** The banner's buttons: the action sheet on iOS (each with its `icon`), the labels under the body on Android. The one that `reply`s opens the inline reply. */
  actions?: OsNotificationAction[];
  /** false is "Hide message previews": "New message", and no body, sender or context. */
  preview?: boolean;
  /** How many more are stacked under this one from the same conversation. */
  grouped?: number;
  /** Long-pressed on iOS (the menu under the banner), the chevron opened on Android. Pressing the banner toggles it. */
  expanded?: boolean;
  /** An inline reply typed into the notification itself. Reply opens it. */
  reply?: OsNotificationReply;
  replyText?: string;
  onOpen?: () => void;
  /** An action was pressed: the item, and for a reply the text sent with it. */
  onAction?: (action: OsNotificationAction, text?: string) => void;
  /** This banner's built-in text (the reply field, the status, the header line) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["os-notification"]>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<OsNotificationSlot, string>>;
  style?: ViewStyle;
}

type Phone = "ios" | "android";

const FACE: Record<Phone, string> = {
  ios: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Helvetica Neue\", sans-serif",
  android: "\"Google Sans Text\", Roboto, system-ui, sans-serif",
};

/**
 * The OS draws the banner in its own face, not the kit's Geist. On a device that is the system font, which
 * has every weight (unlike the app's one-file-per-weight fonts), so it takes fontWeight.
 */
const face = (os: Phone, weight: TextStyle["fontWeight"] = "400"): TextStyle => (Platform.OS === "web" ? { fontFamily: FACE[os], fontWeight: weight } : { fontWeight: weight });

/** The OS blurs what is under its banners; through React Native Web the catalogue can too. */
const blur: ViewStyle | null = Platform.OS === "web" ? ({ backdropFilter: "blur(30px)" } as ViewStyle) : null;

/** The first letter of the app's name: its mark. */
const initial = (name: string) => Array.from(name)[0] ?? "";

/** Layout no class says, and the OS's own blur; the classes are the sheet's, the colours, radii and sizes the tokens'. */
const useStyles = createStyles((t) => ({
  front: { zIndex: 1 },
  ios: { ...blur },
  content: { flex: 1, minWidth: 0, gap: 1 }, /* structural: 1px optical gap between title and body */
  headRow: { flexDirection: "row", alignItems: "baseline", gap: t.space.sm },
  avatarSlot: { flexShrink: 0, marginTop: t.border.width.hairline },
  largeIcon: { flexShrink: 0 },
  header: { flexDirection: "row", alignItems: "center", gap: t.space.sm },
  row: { flexDirection: "row", alignItems: "flex-start", gap: t.space.md },
  replyRow: { flexDirection: "row", alignItems: "center", gap: t.space.xs },
  actions: { flexDirection: "row", gap: t.space["2xl"], paddingTop: t.space["2xs"] },
  status: { flexDirection: "row", alignItems: "center", gap: t.space.xs },
  menu: { alignSelf: "flex-end", marginTop: t.space.sm },
  menuSheet: { ...blur },
  stack: { alignItems: "center", marginTop: -t.border.width.hairline },
  sliver: { borderTopWidth: 0, ...blur },
}));

function MenuRow({ label, icon, last, c, testID, onPress }: { label: string; icon?: IconName; last: boolean; c: Classes; testID?: string; onPress: () => void }) {
  const { t } = useTheme();
  const press = usePress();
  // The row's rule is its bottom edge alone; the last row has none.
  const ink = t.os.notificationFg;
  return (
    <Pressable
      testID={partId(testID, "os-notification", "menuRow")}
      {...slotProps("os-notification-menu-row")}
      accessibilityRole="menuitem"
      accessibilityLabel={label}
      onPress={() => onPress()}
      {...press.handlers}
      data-af-force={press.pressed ? "active" : undefined}
      className={c.menuRow}
      style={[{ borderBottomWidth: last ? 0 : t.osNotification.iosHairline }, press.focused ? shadowStyle(t, "focus") : undefined]}
    >
      <Text testID={partId(testID, "os-notification", "menuText")} {...slotProps("os-notification-menu-text")} numberOfLines={1} className={nativeText(c.menuText)} style={[face("ios"), { flexShrink: 1, fontSize: t.osNotification.iosHeader, color: ink }]}>
        {label}
      </Text>
      {icon ? <Icon name={icon} size={18} color={ink} /> : null}
    </Pressable>
  );
}

function ActionButton({ label, disabled = false, c, testID, onPress }: { label: string; disabled?: boolean; c: Classes; testID?: string; onPress: () => void }) {
  const { t } = useTheme();
  const press = usePress({ disabled });
  return (
    <Pressable
      testID={partId(testID, "os-notification", "action")}
      {...slotProps("os-notification-action")}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={press.disabled ? { disabled: true } : undefined}
      disabled={press.disabled}
      onPress={() => onPress()}
      {...press.handlers}
      className={c.action}
      style={[{ borderRadius: t.osNotification.iosActionRadius }, press.focused ? shadowStyle(t, "focus") : undefined, press.disabled ? { opacity: t.opacity.disabled } : undefined]}
    >
      <Text testID={partId(testID, "os-notification", "actionText")} {...slotProps("os-notification-action-text")} numberOfLines={1} className={nativeText(c.actionText)} style={face("android", "600")}>
        {label}
      </Text>
    </Pressable>
  );
}

interface ReplyProps {
  os: Phone;
  sender: string;
  value: string;
  sending: boolean;
  strings?: Partial<KitStrings["os-notification"]>;
  c: Classes;
  testID?: string;
  onChange: (text: string) => void;
  onSend: () => void;
}

function ReplyRow({ os, sender, value, sending, strings, c, testID, onChange, onSend }: ReplyProps) {
  const s = useStyles();
  const { t } = useTheme();
  const str = useStrings("os-notification", strings);
  const [focused, setFocused] = useState(false);
  const press = usePress({ disabled: !value || sending });
  const ios = os === "ios";
  const ink = ios ? t.color.text.onBrand : t.color.text.brand;
  const o = t.osNotification;
  return (
    <View style={s.replyRow}>
      <TextInput
        testID={partId(testID, "os-notification", "replyField")}
        {...slotProps("os-notification-reply-field")}
        value={value}
        placeholder={str("replyPlaceholder")}
        placeholderTextColor={t.color.text.placeholder}
        accessibilityLabel={str("replyTo", { name: sender })}
        editable={!sending}
        onChangeText={onChange}
        onSubmitEditing={() => onSend()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={nativeText(c.replyField)}
        style={[
          ios ? { borderRadius: o.iosFieldRadius, fontSize: o.iosBody } : { borderRadius: o.androidFieldRadius, fontSize: t.font.size.bodySm },
          ios ? undefined : { borderWidth: 0, borderColor: t.color.border.muted },
          focused ? { borderColor: t.color.border.strong } : undefined,
          sending ? { opacity: t.opacity.muted } : undefined,
          face(os),
        ]}
      />
      <Pressable
        testID={partId(testID, "os-notification", "sendButton")}
        {...slotProps("os-notification-send-button")}
        accessibilityRole="button"
        accessibilityLabel={str("send")}
        accessibilityState={{ disabled: press.disabled, busy: sending }}
        disabled={press.disabled}
        onPress={() => onSend()}
        {...press.handlers}
        className={c.sendButton}
        style={[press.focused ? shadowStyle(t, "focus") : undefined, press.disabled ? { opacity: t.opacity.disabled } : undefined]}
      >
        {sending ? <Spinner size={14} color={ink} label={str("sending")} /> : <Icon name="send" size={ios ? 15 : 20} color={ink} />}
      </Pressable>
    </View>
  );
}

function Status({ os, failed, appName, strings, c, testID }: { os: Phone; failed: boolean; appName: string; strings?: Partial<KitStrings["os-notification"]>; c: Classes; testID?: string }) {
  const s = useStyles();
  const { t } = useTheme();
  const str = useStrings("os-notification", strings);
  // The line is said when it arrives and when sending turns to failed (iOS has no live regions).
  useAnnounce(failed ? str("replyFailed", { app: appName }) : str("sendingText"), { initial: true });
  return (
    <View style={s.status}>
      {failed ? <PartClasses.Provider value={{ icon: { slot: "os-notification-status-icon", testID: partId(testID, "os-notification", "statusIcon"), className: c.statusIcon } }}>
          <Icon name="circle-alert" size={14} color={t.color.text.danger} />
        </PartClasses.Provider> : null}
      <Text testID={partId(testID, "os-notification", "statusText")} {...slotProps("os-notification-status-text")} className={nativeText(c.statusText)} style={[face(os), { flexShrink: 1 }]}>
        {failed ? str("replyFailed", { app: appName }) : str("sendingText")}
      </Text>
    </View>
  );
}

export function OsNotification({
  os: osProp,
  appName,
  title,
  body = "",
  sender = "",
  avatarSrc = "",
  identity = "indigo",
  context = "",
  time = "",
  leading = "avatar",
  agent = false,
  lead = "",
  actions = [],
  preview = true,
  grouped = 0,
  expanded = false,
  reply = "none",
  replyText = "",
  onOpen,
  onAction,
  strings,
  className,
  classNames,
  style,
  testID,
  ...rest
}: OsNotificationProps) {
  const { t, os: themeOs } = useTheme();
  const s = useStyles();
  const str = useStrings("os-notification", strings);
  // The OS owns these: pressing the banner reveals the actions, Reply opens the field, and nothing reports them back.
  const [open, setOpen] = useControllable(expanded);
  const [replying, setReplying] = useControllable(reply);
  const [draft, setDraft] = useControllable(replyText);
  const hit = usePress();
  const os = osProp ?? themeOs;
  const ios = os === "ios";
  const phone: Phone = ios ? "ios" : "android";
  const c = mergeSlots(osNotification({ os: phone, reply: replying }), classNames, "os-notification");
  const o = t.osNotification;

  const replyAction = actions.find((a) => a.reply);
  const showFace = preview && leading === "avatar";
  const heading = preview ? title : str("newMessage");
  const withContext = preview && context ? str("withContext", { label: heading, context }) : heading;
  const said = preview && body ? str("withBody", { label: withContext, body }) : withContext;
  const typing = !!replyAction && (replying === "typing" || replying === "sending");
  const status = !!replyAction && (replying === "sending" || replying === "failed");

  const press = (a: OsNotificationAction) => (a.reply ? setReplying("typing") : onAction?.(a));
  const send = () => {
    if (replyAction && draft && replying !== "sending") onAction?.(replyAction, draft);
  };

  const avatar = <Avatar name={sender} src={avatarSrc} size="md" identity={agent ? "agent" : identity} agent={agent} />;
  const mark = (size: number) => (
    <Text testID={partId(testID, "os-notification", "mark")} {...slotProps("os-notification-mark")} className={nativeText(c.mark)} style={{ fontSize: size, lineHeight: size }}>
      {initial(appName)}
    </Text>
  );
  const lines: TextStyle = { fontSize: o.iosBody, lineHeight: o.iosLine };
  const titleText = (
    <Text
      testID={partId(testID, "os-notification", "title")}
      {...slotProps("os-notification-title")}
      numberOfLines={1}
      className={nativeText(c.title)}
      style={[face(phone, ios ? "600" : "500"), lines, ios ? { color: t.os.notificationFg } : undefined]}
    >
      {heading}
    </Text>
  );
  const bodyText =
    preview && body ? (
      <Text
        testID={partId(testID, "os-notification", "body")}
        {...slotProps("os-notification-body")}
        numberOfLines={open ? 8 : 3}
        className={nativeText(c.body)}
        style={[face(phone), { fontSize: ios ? 15 : 14, lineHeight: o.iosLine }, ios ? { color: t.os.notificationFg } : undefined]}
      >
        {lead ? (
          <Text testID={partId(testID, "os-notification", "lead")} {...slotProps("os-notification-lead")} className={nativeText(c.lead)} style={face(phone, "500")}>
            {str("leadSuffix", { lead })}
          </Text>
        ) : null}
        {body}
      </Text>
    ) : null;
  const more =
    grouped > 0 ? (
      <Text testID={partId(testID, "os-notification", "small")} {...slotProps("os-notification-small")} className={nativeText(c.small)} style={[face(phone), { marginTop: t.space["3xs"], fontSize: ios ? 13 : 12 }]}>
        {preview && context ? str("moreFrom", { count: grouped, context }) : str("more", { count: grouped })}
      </Text>
    ) : null;
  const replyRow = typing ? <ReplyRow os={phone} sender={sender} value={draft} sending={replying === "sending"} strings={strings} c={c} testID={testID} onChange={setDraft} onSend={send} /> : null;
  const statusRow = status ? <Status os={phone} failed={replying === "failed"} appName={appName} strings={strings} c={c} testID={testID} /> : null;
  const banner = (children: ReactNode) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={said}
      onPress={() => {
        setOpen(!open);
        onOpen?.();
      }}
      {...hit.handlers}
      testID={partId(testID, "os-notification", "hit")}
      {...slotProps("os-notification-hit")}
      className={c.hit}
      style={hit.focused ? shadowStyle(t, "focus") : undefined}
    >
      {children}
    </Pressable>
  );

  if (!ios) {
    return (
      <View {...rootProps(rest)} testID={partId(testID, "os-notification", "root")} {...slotProps("os-notification")} className={nativeClasses(c.root, className)} style={style}>
        <Enter motion="drop" style={s.front}>
          <View testID={partId(testID, "os-notification", "card")} {...slotProps("os-notification-card")} className={c.card} style={[{ borderRadius: o.androidRadius }, shadowStyle(t, "float")]}>
            {banner(
              <>
                <View style={s.header}>
                  <View testID={partId(testID, "os-notification", "smallIcon")} {...slotProps("os-notification-small-icon")} aria-hidden className={c.smallIcon}>
                    {mark(10)}
                  </View>
                  <Text testID={partId(testID, "os-notification", "source")} {...slotProps("os-notification-source")} numberOfLines={1} className={nativeText(c.source)} style={[face(phone), { flex: 1 }]}>
                    {preview && context ? str("sourcePhoneIn", { app: appName, context, time }) : str("sourcePhone", { app: appName, time })}
                  </Text>
                  <Icon name={open ? "chevron-up" : "chevron-down"} size={18} color={t.color.text.muted} />
                </View>
                <View style={s.row}>
                  <View style={s.content}>
                    {titleText}
                    {bodyText}
                    {more}
                  </View>
                  {showFace ? <View style={s.largeIcon}>{avatar}</View> : null}
                </View>
              </>,
            )}
            {replyRow}
            {/* Android 12+ draws action labels as written; there is no menu, they sit under the body. */}
            {(replying === "none" || replying === "failed") && actions.length > 0 ? (
              <View style={s.actions}>
                {actions.map((a) => (
                  <ActionButton key={a.key} label={a.label} disabled={a.disabled} c={c} testID={testID} onPress={() => press(a)} />
                ))}
              </View>
            ) : null}
            {statusRow}
          </View>
        </Enter>
      </View>
    );
  }

  return (
    <View {...rootProps(rest)} testID={partId(testID, "os-notification", "root")} {...slotProps("os-notification")} className={nativeClasses(c.root, className)} style={style}>
      <Enter motion="drop" style={s.front}>
        <Glass
          testID={partId(testID, "os-notification", "card")}
          slot="os-notification-card"
          className={c.card}
          style={[s.ios, { backgroundColor: t.os.notificationBg, borderRadius: o.iosRadius }, shadowStyle(t, "raise")]}
        >
          {banner(
            <>
              {showFace ? (
                <View style={s.avatarSlot}>
                  {avatar}
                  {!agent ? (
                    <View testID={partId(testID, "os-notification", "badge")} {...slotProps("os-notification-badge")} aria-hidden className={c.badge} style={{ borderRadius: o.badgeRadius }}>
                      {mark(9)}
                    </View>
                  ) : null}
                </View>
              ) : (
                <View testID={partId(testID, "os-notification", "appIcon")} {...slotProps("os-notification-app-icon")} aria-hidden className={c.appIcon} style={{ borderRadius: o.appIconRadius }}>
                  {mark(18)}
                </View>
              )}
              <View style={s.content}>
                <View style={s.headRow}>
                  {titleText}
                  <Text testID={partId(testID, "os-notification", "time")} {...slotProps("os-notification-time")} className={nativeText(c.time)} style={[face(phone), { flexShrink: 0, fontVariant: ["tabular-nums"], fontSize: o.iosTime }]}>
                    {time}
                  </Text>
                </View>
                {preview && context ? (
                  <Text testID={partId(testID, "os-notification", "subtitle")} {...slotProps("os-notification-subtitle")} numberOfLines={1} className={nativeText(c.subtitle)} style={[face(phone, "600"), lines, { color: t.os.notificationFg }]}>
                    {context}
                  </Text>
                ) : null}
                {bodyText}
                {more}
              </View>
            </>,
          )}
          {replyRow}
          {statusRow}
        </Glass>
      </Enter>
      {/* Long-press: iOS pops a menu of the banner's actions under it. */}
      {open && replying === "none" && actions.length > 0 ? (
        <Enter motion="pop" testID={partId(testID, "os-notification", "menu")} {...slotProps("os-notification-menu")} accessibilityRole="menu" className={c.menu} style={s.menu}>
          <Glass
            testID={partId(testID, "os-notification", "menuSheet")}
            slot="os-notification-menu-sheet"
            className={c.menuSheet}
            style={[s.menuSheet, { backgroundColor: t.os.notificationBg, borderRadius: o.iosMenuRadius }, shadowStyle(t, "menu")]}
          >
            {actions.map((a, i) => (
              <MenuRow key={a.key} label={a.label} icon={a.icon} last={i === actions.length - 1} c={c} testID={testID} onPress={() => press(a)} />
            ))}
          </Glass>
        </Enter>
      ) : null}
      {grouped > 0 ? (
        <View aria-hidden style={s.stack}>
          <Glass
            testID={partId(testID, "os-notification", "sliver")}
            slot="os-notification-sliver"
            className={c.sliver}
            style={[s.sliver, { width: "93%", borderWidth: t.border.width.hairline, borderTopWidth: 0, borderColor: t.color.border.subtle, backgroundColor: t.os.notificationBg, borderBottomLeftRadius: o.sliverRadius, borderBottomRightRadius: o.sliverRadius }, shadowStyle(t, "card")]}
          />
          {grouped > 1 ? (
            <Glass
              testID={partId(testID, "os-notification", "sliverFar")}
              slot="os-notification-sliver-far"
              className={c.sliverFar}
              style={[s.sliver, { width: "86%", opacity: 0.8, borderWidth: t.border.width.hairline, borderTopWidth: 0, borderColor: t.color.border.subtle, backgroundColor: t.os.notificationBg, borderBottomLeftRadius: o.sliverFarRadius, borderBottomRightRadius: o.sliverFarRadius }, shadowStyle(t, "hairline")]}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
