import { Children, isValidElement, useState, type ReactNode } from "react";
import { I18nManager, Linking, Pressable, Text, View, type AccessibilityActionEvent, type ViewStyle } from "react-native";
import { defineVariants, messagePhone, usePending, useStrings, type Attachment, type KitStrings, type Person, type Reaction } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo, useAnnounce } from "../../lib/a11y";
import { withClassNames } from "../../lib/class-names";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { rootProps, partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { Avatar, type AvatarIdentity, type AvatarSize } from "../display/avatar";
import { AttachmentCard } from "./attachment-card";
import { ReactionPill } from "./reaction-pill";
import { ThreadSummary } from "./thread-summary";

export type MessageIdentity = Exclude<AvatarIdentity, "agent">;
export type MessageStatus = "sent" | "sending" | "failed" | "queued" | "deleted";
/** Whether the add-reaction pill follows the reactions. A phone has no hover, so `true` and `"always"` both draw it whenever the message has reactions and is sent; `false` never. */
export type MessageAddReaction = boolean | "always";

/** The part names a `classNames` entry is keyed by. */
export type MessageSlot = keyof typeof messagePhone.slots;

const message = defineVariants(messagePhone, { merge: nativeClasses });

/** Drawn as a thread summary when count > 0. */
export interface MessageThread {
  count: number;
  lastReply?: string;
  participants?: Person[];
  unread?: number;
  following?: boolean;
}

export interface MessageProps extends RootProps {
  /** Display name. For an agent, the agent's name. */
  author: string;
  /** The author's fallback avatar colour. */
  identity?: MessageIdentity;
  avatarSrc?: string;
  /** The avatar's size, and the gutter it stands in. */
  avatarSize?: AvatarSize;
  /** The sent time in the reader's locale and clock (10:42 AM, 10:42). */
  time?: string;
  /** The message text, plain. */
  body?: string;
  /** The rich body, drawn under the author line and the plain `body`. */
  children?: ReactNode;
  /** Bare addresses in `body` (http://, https://, www.) are drawn as links, which open the system's browser. */
  links?: boolean;
  /** Draws "(edited)" after the words. */
  edited?: boolean;
  /** A "Forwarded from X" line over the words. */
  forwardedFrom?: string;
  /** A reply still arriving: a caret ends the words and a screen reader hears that it is in progress. */
  streaming?: boolean;
  /** sending: dimmed with a clock. failed: Couldn't send · Retry · Delete. queued: held offline (desktop). deleted: the tombstone. */
  status?: MessageStatus;
  /** Sent by an AI agent: the agent avatar, the name in brand ink and an AI tag. */
  agent?: boolean;
  /** A continuation: no avatar, no name and, with no hover on a phone, no time. */
  compact?: boolean;
  /** Past your read mark: the soft coral unread wash. */
  unread?: boolean;
  /** Mentions you: a soft coral wash with a coral edge on the leading side. */
  mentionsYou?: boolean;
  pinned?: boolean;
  /** The row you were brought to: coral bar and wash. */
  highlighted?: boolean;
  /** In first-reacted order. A custom emoji's reaction carries its picture (`image`) and its `:shortcode:` as `emoji`. */
  reactions?: Reaction[];
  thread?: MessageThread;
  attachments?: Attachment[];
  /** The add pill after the reactions. With no hover on a phone, `true` and `"always"` both draw it whenever the message has reactions and is sent. */
  addReaction?: MessageAddReaction;
  /** Reports the request Retry makes (sending). The row waits for the app to pass the new `status`; it never moves it. */
  onStatusChange?: (status: MessageStatus) => void;
  /** Retry was tapped on a failed message: the app posts it again. Retry spins until the app answers with `status`, or the promise settles. */
  onRetry?: () => void | Promise<unknown>;
  onDelete?: () => void;
  onOpenThread?: () => void;
  /** A reaction pill was pressed: toggle yours with this emoji. The server owns the counts: the pill is busy until the app passes the new `reactions`, or the promise settles. */
  onReact?: (emoji: string) => void | Promise<unknown>;
  /** The add pill was pressed: open the emoji picker. */
  onAddReaction?: () => void;
  /** The author's name was pressed. */
  onAuthorPress?: () => void;
  /** Opens the message actions sheet. A message still sending ignores it. */
  onLongPress?: () => void;
  /** An attachment's card was pressed (the preview). */
  onAttachmentOpen?: (attachment: Attachment) => void;
  /** An attachment's cancel was pressed: an upload in progress. */
  onAttachmentCancel?: (attachment: Attachment) => void;
  /** A failed attachment's Retry was pressed: start its upload again. Left out, or for an attachment that is `retryable: false`, its card draws no Retry. */
  onAttachmentRetry?: (attachment: Attachment) => void;
  /** This message's built-in text (its accessible name, the status lines, the tombstone) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["message"]>;
  /** Classes per part (`message-author`, `message-body`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MessageSlot, string>>;
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

const URL = /\b((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)\]'"])/g;

/** `body` with its bare addresses drawn as links that open in the browser. */
function linked(body: string, className: string): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of body.matchAll(URL)) {
    const i = m.index ?? 0;
    if (i > at) out.push(body.slice(at, i));
    const href = m[1]!.startsWith("www.") ? `https://${m[1]}` : m[1]!;
    out.push(
      <Text key={i} {...slotProps("message-link")} accessibilityRole="link" className={className} onPress={() => void Linking.openURL(href)}>
        {m[1]}
      </Text>,
    );
    at = i + m[1]!.length;
  }
  if (at === 0) return body;
  if (at < body.length) out.push(body.slice(at));
  return out;
}

function StatusAction({ label, children, textClass, busy = false, onPress, c, testID }: { label: string; children: string; textClass: string; busy?: boolean; onPress: () => void; c: Record<MessageSlot, string>; testID?: string }) {
  const { t } = useTheme();
  const press = usePress();
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The words are a line tall: the touch area reaches 44pt without drawing more (1.2 had none, so Retry and Delete were about 17pt).
  const [box, setBox] = useState<{ h: number; w: number } | null>(null);
  return (
    <Pressable
      testID={partId(testID, "message", "action")}
      onLayout={(e) => setBox({ h: e.nativeEvent.layout.height, w: e.nativeEvent.layout.width })}
      hitSlop={box ? hitSlopTo(t.size.target.min, box.h, box.w) : undefined}
      {...slotProps("message-action")}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={busy ? { busy, disabled: busy } : undefined}
      disabled={busy}
      onPress={() => onPress()}
      {...press.handlers}
      className={c["message-action"]}
      data-af-force={force}
    >
      <Text testID={partId(testID, "message", "actionText")} {...slotProps("message-action-text")} className={nativeClasses(c["message-action-text"], textClass)}>
        {children}
      </Text>
    </Pressable>
  );
}

/**
 * The phone's Message: the same props as the web's, drawn from its own classes (`messagePhone`) through Uniwind. A long press opens the message actions
 * sheet (the app's `onLongPress`); the words are one stop for a screen reader, with rotor actions for the sheet, Retry, Delete and the thread.
 */
export function Message({
  author,
  identity = "indigo",
  avatarSrc = "",
  avatarSize = "md",
  time = "",
  body = "",
  children,
  links = false,
  edited = false,
  forwardedFrom = "",
  streaming = false,
  status: state = "sent",
  agent = false,
  compact = false,
  unread = false,
  mentionsYou = false,
  pinned = false,
  highlighted = false,
  reactions = [],
  thread = { count: 0 },
  attachments = [],
  addReaction = false,
  onStatusChange,
  onRetry,
  onDelete,
  onOpenThread,
  onReact,
  onAddReaction,
  onAuthorPress,
  onLongPress,
  onAttachmentOpen,
  onAttachmentCancel,
  onAttachmentRetry,
  strings,
  classNames,
  className,
  style,
  testID,
  ...rest
}: MessageProps) {
  const { t } = useTheme();
  const str = useStrings("message", strings);
  // Retry reports the request and goes busy until the app answers: the status is the app's, never moved here.
  const { pending: retrying, run } = usePending([state]);
  const retry = () =>
    run(
      onStatusChange || onRetry
        ? () => {
            onStatusChange?.("sending");
            return onRetry?.();
          }
        : undefined,
    );
  const deleted = state === "deleted";
  const sent = state === "sent";
  const c = withClassNames(message({ compact, avatarSize, unread, mentionsYou, highlighted, status: state, agent }), classNames);
  // The status line's type and ink go to its words; its ink alone to its icon.
  const status = splitType(c["message-status-line"]);
  const ink = state === "failed" ? "text-destructive-text" : state === "queued" ? "text-warning" : "text-foreground-faint";
  // The coral bar down the leading edge: an inset 3px (the row you were brought to) or 2px (it mentions you) shadow.
  // The leading edge is the right one in a right-to-left layout.
  const end = I18nManager.isRTL ? "-" : "";
  const bar: ViewStyle | undefined = highlighted ? { boxShadow: `inset ${end}3px 0 0 0 ${t.color.background.brand.default}` } : mentionsYou ? { boxShadow: `inset ${end}2px 0 0 0 ${t.color.border.brand}` } : undefined;

  // What a screen reader hears of the row's state, after who and when.
  const said = state === "sending" ? str("saidSending") : state === "failed" ? str("saidFailed") : state === "queued" ? str("saidQueued") : "";
  // A send that fails, or waits for the connection, is said when it happens (iOS has no live regions): not for a message that came that way.
  useAnnounce(state === "failed" ? str("failed") : state === "queued" ? str("queued") : "");
  // The message's own words are one stop for a screen reader: who, when, what state, the words, edited, and a summary of what hangs off
  // it. Its reactions, attachments and thread are stops of their own after it, so each can be reached and used.
  const named = attachments.map((a) => a.name || a.title || a.domain || "").filter(Boolean).join(", ");
  const label = [
    str("label", {
      author,
      ai: agent ? str("ai") : "",
      time,
      state: said,
      mention: mentionsYou ? str("mentionsYou") : "",
      unread: unread ? str("unread") : "",
      pinned: pinned ? str("pinned") : "",
      forwarded: forwardedFrom ? str("saidForwarded", { from: forwardedFrom }) : "",
      streaming: streaming ? str("saidStreaming") : "",
    }),
    deleted ? str("deleted") : `${body}${edited && body ? str("saidEdited") : ""}`,
    !deleted && attachments.length > 0 ? str("attachments", { count: attachments.length, names: named }) : "",
    !deleted && reactions.length > 0 ? str("reactions", { count: reactions.length }) : "",
    thread.count > 0 ? str("replies", { count: thread.count }) : "",
  ]
    .filter(Boolean)
    .join(", ");
  const actions = [
    ...(state !== "sending" ? [{ name: "longpress", label: str("actionsLabel") }] : []),
    ...(state === "failed" ? [{ name: "retry", label: str("retry") }] : []),
    ...(state === "failed" || state === "queued" ? [{ name: "delete", label: str("delete") }] : []),
    ...(thread.count > 0 ? [{ name: "thread", label: str("openThread") }] : []),
  ];
  const { accessibilityLabel: given, accessibilityHint: givenHint, ...onRoot } = rootProps(rest) as { accessibilityLabel?: string; accessibilityHint?: string } & Record<string, unknown>;
  const act = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === "longpress") onLongPress?.();
    else if (name === "retry") retry();
    else if (name === "delete") onDelete?.();
    else if (name === "thread") onOpenThread?.();
  };
  const hasChildren = Children.toArray(children).some((x) => isValidElement(x) || typeof x === "string" || typeof x === "number");
  const editedMark = edited ? (
    <Text testID={partId(testID, "message", "edited")} {...slotProps("message-edited")} className={c["message-edited"]}>
      {"  "}
      {str("edited")}
    </Text>
  ) : null;
  const caret = streaming ? <View {...slotProps("message-caret")} className={c["message-caret"]} /> : null;
  const words = body && links ? linked(body, c["message-link"]) : body;
  const name = (
    <Text testID={partId(testID, "message", "author")} {...slotProps("message-author")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={c["message-author"]} style={{ lineHeight: Math.round(t.font.size.body * 1.25) }}>
      {author}
    </Text>
  );

  return (
    <Pressable
      // The row itself is not a stop: its parts are (the words, then each reaction, attachment and the thread).
      accessible={false}
      {...onRoot}
      // A local echo has no server id yet, so it has no actions.
      onLongPress={state === "sending" ? undefined : () => onLongPress?.()}
      delayLongPress={300}
      testID={partId(testID, "message", "root")}
      {...slotProps("message")}
      className={nativeClasses(c.message, className)}
      style={[bar, style]}
    >
      <View testID={partId(testID, "message", "gutter")} {...slotProps("message-gutter")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c["message-gutter"]}>
        {!compact ? <Avatar name={author} identity={agent ? "agent" : identity} src={avatarSrc} agent={agent} shape={agent ? "square" : "circle"} size={avatarSize} decorative /> : null}
      </View>
      <View className="flex-1 mobile:min-w-0 gap-1">
        <View accessible accessibilityLabel={given ?? label} accessibilityHint={givenHint} accessibilityActions={actions} onAccessibilityAction={act} className="mobile:min-w-0 gap-1">
          {!compact ? (
            <View className="flex-row items-baseline mobile:min-w-0 gap-2">
              {onAuthorPress ? (
                <Pressable {...slotProps("message-author-press")} accessibilityRole="button" onPress={() => onAuthorPress()} className={c["message-author-press"]}>
                  {name}
                </Pressable>
              ) : (
                name
              )}
              {agent ? (
                <View testID={partId(testID, "message", "aiTag")} {...slotProps("message-ai-tag")} accessibilityLabel={str("aiTagLabel")} className={c["message-ai-tag"]}>
                  <Text testID={partId(testID, "message", "aiText")} {...slotProps("message-ai-text")} className={c["message-ai-text"]} style={{ letterSpacing: 0.8 /* the caps role, 0.08em of the 10pt cap */ }}>
                    {str("aiTag")}
                  </Text>
                </View>
              ) : null}
              <Text testID={partId(testID, "message", "time")} {...slotProps("message-time")} maxFontSizeMultiplier={fontScale.content} className={c["message-time"]} style={{ fontVariant: ["tabular-nums"] }}>
                {time}
              </Text>
              {pinned ? (
                <View testID={partId(testID, "message", "pinned")} {...slotProps("message-pinned")} className={c["message-pinned"]}>
                  <PartClasses.Provider value={{ icon: { slot: "message-pin-icon", className: c["message-pin-icon"], colorClassName: "text-link", testID: partId(testID, "message", "pinIcon") } }}>
                    <Icon name="pin" />
                  </PartClasses.Provider>
                </View>
              ) : null}
            </View>
          ) : null}
          {forwardedFrom && !deleted ? (
            <View {...slotProps("message-forwarded")} className={splitType(c["message-forwarded"]).view}>
              <PartClasses.Provider value={{ icon: { slot: "message-forwarded-icon", className: c["message-forwarded-icon"], colorClassName: splitType(c["message-forwarded"]).text } }}>
                <Icon name="forward" />
              </PartClasses.Provider>
              <Text maxFontSizeMultiplier={fontScale.content} className={splitType(c["message-forwarded"]).text}>
                {str("forwarded", { from: forwardedFrom })}
              </Text>
            </View>
          ) : null}
          {!deleted && body ? (
            <Text testID={partId(testID, "message", "body")} {...slotProps("message-body")} maxFontSizeMultiplier={fontScale.content} className={c["message-body"]}>
              {words}
              {!hasChildren ? editedMark : null}
            </Text>
          ) : null}
          {!deleted && hasChildren ? (
            <View {...slotProps("message-content")} className={c["message-content"]}>
              {children}
              {!body ? <Text maxFontSizeMultiplier={fontScale.content}>{editedMark}</Text> : null}
            </View>
          ) : null}
          {!deleted && streaming ? caret : null}
          {deleted ? (
            <Text testID={partId(testID, "message", "tombstone")} {...slotProps("message-tombstone")} maxFontSizeMultiplier={fontScale.content} className={c["message-tombstone"]}>
              {str("deleted")}
            </Text>
          ) : null}
        </View>
        {attachments.length > 0 && !deleted ? (
          <View className="gap-1.5 mt-1 items-start max-w-full">
            {attachments.map((a, i) => (
              <AttachmentCard
                key={a.key ?? `${a.name ?? a.url ?? ""}-${i}`}
                kind={a.kind}
                name={a.name}
                fileType={a.fileType}
                badge={a.badge}
                badgeIcon={a.badgeIcon}
                typeLabel={a.typeLabel}
                size={a.size}
                status={a.status}
                progress={a.progress}
                error={a.error}
                src={a.src}
                title={a.title}
                domain={a.domain}
                description={a.description}
                url={a.url}
                duration={a.duration}
                thumbnail={a.thumbnail}
                onOpen={() => onAttachmentOpen?.(a)}
                onCancel={() => onAttachmentCancel?.(a)}
                // Retry is drawn only with a handler: none for a file that cannot be retried (`retryable: false`).
                onRetry={onAttachmentRetry && a.retryable !== false ? () => onAttachmentRetry(a) : undefined}
              />
            ))}
          </View>
        ) : null}
        {reactions.length > 0 && !deleted ? (
          <View className="flex-row flex-wrap gap-1 mt-1 items-end">
            {reactions.map((x) => (
              <ReactionPill key={x.emoji} emoji={x.emoji} image={x.image} count={x.count} mine={x.mine ?? false} reactors={x.reactors ?? ""} disabled={!sent} onMineChange={onReact ? () => onReact(x.emoji) : undefined} />
            ))}
            {addReaction !== false && sent ? <ReactionPill emoji="" variant="add" onPress={() => onAddReaction?.()} /> : null}
          </View>
        ) : null}
        {thread.count > 0 ? (
          <ThreadSummary
            replyCount={thread.count}
            lastReply={thread.lastReply ?? ""}
            participants={thread.participants ?? []}
            unreadCount={thread.unread ?? 0}
            following={thread.following ?? false}
            onPress={() => onOpenThread?.()}
          />
        ) : null}
        {state === "sending" || state === "failed" || state === "queued" ? (
          <View testID={partId(testID, "message", "statusLine")} {...slotProps("message-status-line")} className={status.view}>
            <PartClasses.Provider value={{ icon: { slot: "message-status-icon", className: c["message-status-icon"], colorClassName: status.text, testID: partId(testID, "message", "statusIcon") } }}>
              <Icon name={state === "sending" ? "clock" : state === "failed" ? "circle-alert" : "cloud-off"} />
            </PartClasses.Provider>
            <Text maxFontSizeMultiplier={fontScale.content} className={status.text}>
              {state === "sending" ? str("sending") : state === "failed" ? str("failed") : str("queued")}
            </Text>
            {state !== "sending" ? (
              <>
                {state === "failed" ? (
                  <>
                    <Text testID={partId(testID, "message", "statusSep")} {...slotProps("message-status-sep")} className={nativeClasses(status.text, c["message-status-sep"])}>
                      ·
                    </Text>
                    <StatusAction label={str("retryLabel")} textClass={ink} busy={retrying} onPress={retry} c={c} testID={testID}>
                      {str("retry")}
                    </StatusAction>
                  </>
                ) : null}
                <Text testID={partId(testID, "message", "statusSep")} {...slotProps("message-status-sep")} className={nativeClasses(status.text, c["message-status-sep"])}>
                  ·
                </Text>
                <StatusAction label={str("deleteLabel")} textClass={ink} onPress={() => onDelete?.()} c={c} testID={testID}>
                  {str("delete")}
                </StatusAction>
              </>
            ) : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
