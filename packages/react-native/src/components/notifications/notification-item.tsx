import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, notificationItemSheet, useControllable, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { Icon, type IconName } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, nativeText, splitType } from "../../lib/utils";
import { Button } from "../actions/button";
import { Avatar, type AvatarIdentity } from "../display/avatar";
import { bezier } from "../../lib/motion";

/** The outcome line's and the swipe tray's entrances, with Uniwind reading the outcome line's `className`. */
const Enter = withUniwind(Entering);

/** The phone's sheet of classes: the row, its hit area, the badge, the tile, the text and meta columns, the outcome line and the swipe actions. */
const notificationItem = defineVariants(notificationItemSheet, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type NotificationItemSlot = Exclude<keyof typeof notificationItemSheet.slots, "notification-item">;

export type NotificationItemLeading = "avatar" | "tile";
export type NotificationItemApproval = "pending" | "approving" | "approved" | "declined" | "expired";

export interface NotificationItemProps extends RootProps {
  /** "Who · #channel", or just "Who" for a DM. */
  title: string;
  /** Who did it — the face on the row. */
  sender?: string;
  /** The sender's photo. */
  avatarSrc?: string;
  /** The colour of the sender's initials when there is no `avatarSrc`. */
  identity?: AvatarIdentity;
  /** The server's bounded snippet. Two lines at most. */
  body?: string;
  /** "just now", "4m ago", "3h ago", "2d ago". */
  time?: string;
  read?: boolean;
  /** avatar: the sender's face with a small badge. tile: a 32pt glyph squircle, for an event that has no sender. */
  leading?: NotificationItemLeading;
  /** The badge on the face, or the tile's glyph. Left out, the face has no badge. */
  icon?: IconName;
  /** The sender is an agent: its face, and no badge. */
  agent?: boolean;
  /** Words before the body: "Replied in a thread". */
  lead?: string;
  /** Swiped open: Mark read and Clear show at the row's end. A swipe left opens it, a swipe right closes it. */
  revealed?: boolean;
  /** "" is not a request. pending shows Approve / Decline in the row. */
  approval?: "" | NotificationItemApproval;
  /** Set when the approval was answered on another device, e.g. "your phone". */
  decidedOn?: string;
  onOpen?: () => void;
  onMarkRead?: () => void;
  onClear?: () => void;
  /** Reports the request; Approve spins until the app answers with `approval` (or the returned promise settles). */
  onApprove?: () => void | Promise<unknown>;
  /** Reports the request; Decline spins until the app answers with `approval` (or the returned promise settles). */
  onDecline?: () => void | Promise<unknown>;
  /** This row's built-in text (its accessible name, Approve and Decline, the outcome line, the swipe actions) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["notification-item"]>;
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<NotificationItemSlot, string>>;
  style?: ViewStyle;
}

/** One swipe action's width; the row slides by one or two of them. */
const ACTION = 76;
const NATIVE = Platform.OS !== "web";

/** What no class says: the indent under the text column (a sum of tokens) and the swipe tray's place. */
const useStyles = createStyles((t) => {
  // Under the text column: past the gutter, the face and the gap.
  const indent = { paddingLeft: t.space.gutter.pane + t.size.avatar.md + t.space.md, paddingRight: t.space.lg, paddingBottom: t.space.mdLg };
  return {
    face: { flexShrink: 0, alignSelf: "flex-start", marginTop: t.space["3xs"] },
    time: { fontVariant: ["tabular-nums"] },
    approval: { ...indent, flexDirection: "row", gap: t.space.xs, marginTop: -t.space.xs },
    decided: indent,
    swipe: { position: "absolute", top: 0, right: 0, bottom: 0, flexDirection: "row" },
  };
});

export function NotificationItem({
  title,
  sender = "",
  avatarSrc = "",
  identity = "indigo",
  body = "",
  time = "",
  read = false,
  leading = "avatar",
  icon = "",
  agent = false,
  lead = "",
  revealed = false,
  approval = "",
  decidedOn = "",
  onOpen,
  onMarkRead,
  onClear,
  onApprove,
  onDecline,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: NotificationItemProps) {
  const { t } = useTheme();
  const s = useStyles();
  const str = useStrings("notification-item", strings);
  const press = usePress();
  // Read and revealed are the row's own look and show at once; the app's next props take over when they come.
  const [isRead, setRead] = useControllable(read);
  const [open, setOpen] = useControllable(revealed);
  // Approve and Decline report the request and spin until the app passes the answer as `approval` (or the promise settles): the row never
  // says approved before the server does.
  const decision = approval;
  const { pending, run } = usePending([approval]);
  const [asked, setAsked] = useState<"approve" | "decline">("approve");
  const waiting = decision === "approving" || pending;
  const face = leading === "avatar";
  const outcome = decision === "approved" || decision === "declined" || decision === "expired" ? decision : null;
  const where = decidedOn ? str("on", { device: decidedOn }) : "";
  const c = mergeSlots(notificationItem({ read: isRead, approval: outcome ?? "" }), classNames, "notification-item");
  // React Native has no inherited type: the row's family goes on each `Text`, and the tile's and the outcome's ink on their icons.
  const row = splitType(c.root);
  const tile = splitType(c.tile);
  const decided = splitType(c.decided);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;

  // iOS has no live regions: the answer to an approval is spoken when it arrives.
  const was = useRef(outcome);
  useEffect(() => {
    if (was.current === outcome) return;
    was.current = outcome;
    if (outcome) announce(outcome === "approved" ? str("approved", { where }) : outcome === "declined" ? str("declined", { where }) : str("expired"));
  }, [outcome]); // eslint-disable-line react-hooks/exhaustive-deps

  // The row slides left by the width of the actions behind it: two while unread, one once read.
  const reach = isRead ? ACTION : ACTION * 2;
  const target = open ? -reach : 0;
  const x = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    const run = Animated.timing(x, { toValue: target, duration: t.motion.duration.slow, easing: bezier(t.motion.easing.out), useNativeDriver: NATIVE });
    run.start();
    return () => run.stop();
  }, [target, x, t.duration, t.ease]);
  const markRead = () => {
    setRead(true);
    setOpen(false);
    onMarkRead?.();
  };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: (_, g) => x.setValue(Math.min(0, Math.max(-reach - 120, target + g.dx))),
        onPanResponderRelease: (_, g) => {
          const at = target + g.dx;
          // A full swipe clears it; past half the actions opens, short of that closes.
          if (at < -reach - 80) onClear?.();
          const next = at < -reach / 2 && at >= -reach - 80;
          if (next === open) Animated.timing(x, { toValue: target, duration: t.motion.duration.slow, useNativeDriver: NATIVE }).start();
          else setOpen(next);
        },
        onPanResponderTerminate: () => x.setValue(target),
      }),
    [x, reach, target, open, setOpen, onClear, t.motion.duration.slow],
  );

  return (
    <View {...rootProps(rest)} testID={partId(testID, "notification-item", "root")} {...slotProps("notification-item")} role="listitem" className={nativeClasses(row.view, className)} style={style}>
      <Animated.View {...pan.panHandlers} style={{ transform: [{ translateX: x }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[isRead ? "" : str("unread"), str("sentence", { text: title }), body ? str("sentence", { text: body }) : "", time].filter(Boolean).reduce((first, second) => str("followedBy", { first, second }))}
          // What a sighted person swipes for, in VoiceOver's rotor and TalkBack's actions menu.
          accessibilityActions={[...(isRead ? [] : [{ name: "markRead", label: str("markReadShort") }]), { name: "clear", label: str("clear") }]}
          onAccessibilityAction={(e) => (e.nativeEvent.actionName === "markRead" ? markRead() : e.nativeEvent.actionName === "clear" ? onClear?.() : undefined)}
          onPress={() => {
            setRead(true);
            onOpen?.();
          }}
          {...press.handlers}
          testID={partId(testID, "notification-item", "hit")}
          {...slotProps("notification-item-hit")}
          className={c.hit}
          data-af-force={force}
          style={press.focused ? { boxShadow: `inset 0 0 0 2px ${t.color.border.focus}` } : undefined}
        >
          {face ? (
            <View style={s.face}>
              <Avatar name={sender} src={avatarSrc} size="md" identity={agent ? "agent" : identity} agent={agent} />
              {!agent && icon ? (
                <View testID={partId(testID, "notification-item", "kindBadge")} {...slotProps("notification-item-kind-badge")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={splitType(c.kindBadge).view}>
                  <Icon name={icon} size={10} strokeWidth={2.5} color={isRead ? t.color.text.muted : t.color.text.onBrand} />
                </View>
              ) : null}
            </View>
          ) : (
            <View testID={partId(testID, "notification-item", "tile")} {...slotProps("notification-item-tile")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={tile.view}>
              {icon ? (
                <PartClasses.Provider value={{ icon: { slot: "notification-item-tile-icon", className: c.tileIcon, colorClassName: tile.text, testID: partId(testID, "notification-item", "tileIcon") } }}>
                  <Icon name={icon} />
                </PartClasses.Provider>
              ) : null}
            </View>
          )}
          <View testID={partId(testID, "notification-item", "text")} {...slotProps("notification-item-text")} className={c.text}>
            <Text testID={partId(testID, "notification-item", "title")} {...slotProps("notification-item-title")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={nativeText(row.text, c.title)}>
              {title}
            </Text>
            {body ? (
              <Text testID={partId(testID, "notification-item", "body")} {...slotProps("notification-item-body")} maxFontSizeMultiplier={fontScale.content} numberOfLines={2} className={nativeText(row.text, c.body)}>
                {lead ? (
                  <Text testID={partId(testID, "notification-item", "lead")} {...slotProps("notification-item-lead")} maxFontSizeMultiplier={fontScale.content} className={nativeText(row.text, c.body, c.lead)}>{str("leadSuffix", { lead })}</Text>
                ) : null}
                {body}
              </Text>
            ) : null}
          </View>
          <View testID={partId(testID, "notification-item", "meta")} {...slotProps("notification-item-meta")} className={c.meta}>
            <Text testID={partId(testID, "notification-item", "time")} {...slotProps("notification-item-time")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={nativeText(row.text, c.time)} style={s.time}>
              {time}
            </Text>
            {!isRead ? <View testID={partId(testID, "notification-item", "dot")} {...slotProps("notification-item-dot")} className={c.dot} /> : null}
          </View>
        </Pressable>
      </Animated.View>
      {approval !== "" && !outcome ? (
        <View style={s.approval}>
          <Button
            variant="ink"
            size="sm"
            loading={decision === "approving" || (pending && asked === "approve")}
            disabled={pending && asked === "decline"}
            onPress={() => {
              setAsked("approve");
              run(onApprove);
            }}
          >
            <Icon name="check" />
            {str("approve")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={pending && asked === "decline"}
            disabled={waiting && !(pending && asked === "decline")}
            onPress={() => {
              setAsked("decline");
              run(onDecline);
            }}
          >
            {str("decline")}
          </Button>
        </View>
      ) : null}
      {approval !== "" && outcome ? (
        <Enter motion="fade" testID={partId(testID, "notification-item", "decided")} {...slotProps("notification-item-decided")} className={decided.view} style={s.decided}>
          <PartClasses.Provider value={{ icon: { slot: "notification-item-decided-icon", className: c.decidedIcon, colorClassName: decided.text, testID: partId(testID, "notification-item", "decidedIcon") } }}>
            <Icon name={outcome === "approved" ? "circle-check" : outcome === "declined" ? "circle-x" : "clock"} />
          </PartClasses.Provider>
          <Text testID={partId(testID, "notification-item", "decidedText")} {...slotProps("notification-item-decided-text")} maxFontSizeMultiplier={fontScale.content} className={nativeText(row.text, decided.text, c.decidedText)}>
            {outcome === "approved" ? str("approved", { where }) : outcome === "declined" ? str("declined", { where }) : str("expired")}
          </Text>
        </Enter>
      ) : null}
      {open ? (
        <Enter motion="slide-left" style={s.swipe}>
          {!isRead ? <SwipeAction testID={testID} label={str("markReadShortLabel", { title })} icon="check" text={str("markReadShort")} classes={c} onPress={markRead} /> : null}
          <SwipeAction testID={testID} label={str("clearShortLabel", { title })} icon="trash-2" text={str("clear")} destructive classes={c} onPress={() => onClear?.()} />
        </Enter>
      ) : null}
    </View>
  );
}

function SwipeAction({ testID, label, icon, text, destructive, classes, onPress }: { testID?: string; label: string; icon: string; text: string; destructive?: boolean; classes: { swipeAction: string; swipeDanger: string; swipeIcon: string; swipeLabel: string }; onPress: () => void }) {
  const press = usePress();
  const part = destructive ? "swipeDanger" : "swipeAction";
  // The action's ink is its label's and icon's: React Native has no inherited colour.
  const action = splitType(classes[part]);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <Pressable testID={partId(testID, "notification-item", part)} {...slotProps(destructive ? "notification-item-swipe-danger" : "notification-item-swipe-action")} accessibilityRole="button" accessibilityLabel={label} onPress={() => onPress()} {...press.handlers} className={action.view} data-af-force={force}>
      <PartClasses.Provider value={{ icon: { slot: "notification-item-swipe-icon", className: classes.swipeIcon, colorClassName: action.text, testID: partId(testID, "notification-item", "swipeIcon") } }}>
        <Icon name={icon} />
      </PartClasses.Provider>
      <Text testID={partId(testID, "notification-item", "swipeLabel")} {...slotProps("notification-item-swipe-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={nativeText(action.text, classes.swipeLabel)}>
        {text}
      </Text>
    </Pressable>
  );
}
