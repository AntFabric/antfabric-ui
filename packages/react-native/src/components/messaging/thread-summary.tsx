import { Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, threadSummaryPhone, threadSummarySpec, useLocale, useStrings, type KitStrings, type Person } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Avatar } from "../display/avatar";

/** The following mark's entrance, with Uniwind reading its `className` (it is an Animated view). */
const Enter = withUniwind(Entering);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const threadSummary = defineVariants(threadSummarySpec, { merge: nativeClasses });
/** A view's flex-shrink is 0 already: what the web's part states for a flex item is left out, as 1.2's phone parts never wrote it. */
const unshrunk = (classes: string) => classes.split(" ").filter((c) => c !== "shrink-0").join(" ");

/** The phone's own button: no edge or fill, wrapping, one hit target tall (`threadSummaryPhone`). */
const phone = defineVariants(threadSummaryPhone, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ThreadSummarySlot =
  | "thread-summary-participants"
  | "thread-summary-unread"
  | "thread-summary-unread-dot"
  | "thread-summary-unread-text"
  | "thread-summary-replies"
  | "thread-summary-last-reply"
  | "thread-summary-following"
  | "thread-summary-following-text"
  | "thread-summary-icon";

export interface ThreadSummaryProps extends RootProps {
  /** Replies in the thread. 0 draws nothing. */
  replyCount: number;
  /** Relative time of the newest reply, formatted by the caller ("12m ago", "Yesterday"). */
  lastReply?: string;
  /** Up to three repliers, most recent first. The caller trims the list. */
  participants?: Person[];
  /** Replies you have not read, counted by the server. */
  unreadCount?: number;
  /** You follow this thread: the bell and "Following". */
  following?: boolean;
  /** Pushes the thread screen. */
  onPress?: () => void;
  /** Classes over the button, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ThreadSummarySlot, string>>;
  /** This line's built-in text (its accessible name, "replies", "Following") over the tree's and the English defaults. */
  strings?: Partial<KitStrings["thread-summary"]>;
  style?: ViewStyle;
}

/**
 * The phone's ThreadSummary: the same props and parts as the web's, from the same spec through Uniwind. The whole line is one 44pt target even though
 * the text is 20pt (`min-h-target-min` and `hitSlop`), it dims while pressed, and it wraps. The root's type goes on each `Text` (`splitType`).
 */
export function ThreadSummary({ replyCount, lastReply = "", participants = [], unreadCount = 0, following: follow = false, onPress, classNames, className, strings, style, testID, ...rest }: ThreadSummaryProps) {
  const locale = useLocale();
  const { t } = useTheme();
  const str = useStrings("thread-summary", strings);
  const press = usePress();
  const {
    "thread-summary-participants": participantsClass,
    "thread-summary-unread": unreadClass,
    "thread-summary-unread-dot": unreadDotClass,
    "thread-summary-unread-text": unreadTextClass,
    "thread-summary-replies": repliesClass,
    "thread-summary-last-reply": lastReplyClass,
    "thread-summary-following": followingClass,
    "thread-summary-following-text": followingTextClass,
    "thread-summary-icon": iconClass,
  } = threadSummary();
  const {
    "thread-summary-participants": participantsExtra,
    "thread-summary-unread": unreadExtra,
    "thread-summary-unread-dot": unreadDotExtra,
    "thread-summary-unread-text": unreadTextExtra,
    "thread-summary-replies": repliesExtra,
    "thread-summary-last-reply": lastReplyExtra,
    "thread-summary-following": followingExtra,
    "thread-summary-following-text": followingTextExtra,
    "thread-summary-icon": iconExtra,
  } = classNames ?? {};
  const root = splitType(nativeClasses(phone()["thread-summary"], className));
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const following = splitType(nativeClasses(followingClass, followingExtra));
  if (!(replyCount > 0)) return null;
  // Grouping and digits follow the reader's locale.
  const num = new Intl.NumberFormat(locale);
  const replies = str("replies", { count: num.format(replyCount) });
  const unread = num.format(unreadCount);
  const label = str("open", {
    replies,
    unread: unreadCount > 0 ? str("openUnread", { count: unread }) : "",
    last: lastReply ? str("openLast", { time: lastReply }) : "",
    following: follow ? str("openFollowing") : "",
  });
  return (
    <Pressable
      testID={partId(testID, "thread-summary", "root")}
      {...slotProps("thread-summary")}
      hitSlop={hitSlopTo(t.size.target.min, t.size.control.iconSm)}
      {...rootProps(rest)}
      accessibilityRole="button"
      accessibilityLabel={rest.accessibilityLabel ?? label}
      onPress={() => onPress?.()}
      {...press.handlers}
      className={root.view}
      data-af-force={force}
      style={[press.focused ? shadowStyle(t, "focus") : undefined, style]}
    >
      {participants.length > 0 ? (
        <View
          testID={partId(testID, "thread-summary", "participants")}
          {...slotProps("thread-summary-participants")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={nativeClasses(participantsClass, participantsExtra)}
        >
          {participants.map((p, i) => (
            <Avatar key={`${p.name}-${i}`} name={p.name} identity={p.identity ?? "indigo"} src={p.src ?? ""} agent={p.agent ?? false} size="xs" />
          ))}
        </View>
      ) : null}
      {unreadCount > 0 ? (
        <View {...slotProps("thread-summary-unread")} className={nativeClasses(unreadClass, unreadExtra)}>
          <View
            testID={partId(testID, "thread-summary", "unreadDot")}
            {...slotProps("thread-summary-unread-dot")}
            className={nativeClasses(unshrunk(unreadDotClass), unreadDotExtra)}
          />
          <Text
            testID={partId(testID, "thread-summary", "unreadText")}
            {...slotProps("thread-summary-unread-text")}
            maxFontSizeMultiplier={fontScale.content}
            numberOfLines={1}
            className={nativeClasses(root.text, unshrunk(unreadTextClass), unreadTextExtra)}
          >
            {str.parts("unread", { count: unread })}
          </Text>
        </View>
      ) : null}
      <Text
        testID={partId(testID, "thread-summary", "replies")}
        {...slotProps("thread-summary-replies")}
        maxFontSizeMultiplier={fontScale.content}
        numberOfLines={1}
        className={nativeClasses(root.text, repliesClass, repliesExtra)}
      >
        {replies}
      </Text>
      {lastReply ? (
        <Text
          testID={partId(testID, "thread-summary", "lastReply")}
          {...slotProps("thread-summary-last-reply")}
          maxFontSizeMultiplier={fontScale.content}
          numberOfLines={1}
          className={nativeClasses(root.text, lastReplyClass, lastReplyExtra)}
        >
          {str.parts("lastReply", { time: lastReply })}
        </Text>
      ) : null}
      {follow ? (
        <Enter motion="fade" {...slotProps("thread-summary-following")} className={following.view}>
          <PartClasses.Provider
            value={{
              icon: {
                slot: "thread-summary-icon",
                className: nativeClasses(iconClass, iconExtra),
                colorClassName: following.text,
                testID: partId(testID, "thread-summary", "icon"),
              },
            }}
          >
            <Icon name="bell" />
          </PartClasses.Provider>
          <Text
            testID={partId(testID, "thread-summary", "following")}
            {...slotProps("thread-summary-following-text")}
            maxFontSizeMultiplier={fontScale.content}
            numberOfLines={1}
            className={nativeClasses(root.text, following.text, followingTextClass, followingTextExtra)}
          >
            {str("following")}
          </Text>
        </Enter>
      ) : null}
    </Pressable>
  );
}
