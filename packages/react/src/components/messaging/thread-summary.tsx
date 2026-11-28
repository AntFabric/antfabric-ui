import type { CSSProperties } from "react";
import { defineVariants, threadSummarySpec, useForcedState, useLocale, useStrings, type KitStrings, type Person } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Avatar } from "../display/avatar";

const threadSummary = defineVariants(threadSummarySpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" } as const;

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

export interface ThreadSummaryProps extends RootProps<HTMLButtonElement> {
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
  /** Opens the thread. */
  onClick?: () => void;
  /** Classes over the button, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<ThreadSummarySlot, string>>;
  /** This line's built-in text (its accessible name, "replies", "Following") over the tree's and the English defaults. */
  strings?: Partial<KitStrings["thread-summary"]>;
  style?: CSSProperties;
}

/**
 * The line under a message that has replies: who is in the thread (`Avatar`s), how many replies, how many you have not read and when the last one
 * came. A button that opens the thread. `threadSummarySpec` draws it.
 *
 *   <ThreadSummary replyCount={4} lastReply="2h ago" participants={people} onClick={openThread} />
 */
export function ThreadSummary({ replyCount, lastReply = "", participants = [], unreadCount = 0, following: follow = false, onClick, classNames, className, strings, style, ...rest }: ThreadSummaryProps) {
  const s = useStrings("thread-summary", strings);
  const locale = useLocale();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself.
  const forced = useForcedState();
  const {
    "thread-summary": rootClass,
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
  if (!(replyCount > 0)) return null;
  // Grouping and digits follow the reader's locale, so "1,204" is "1.204" for a German reader.
  const num = new Intl.NumberFormat(locale);
  const replies = s("replies", { count: num.format(replyCount) });
  const unread = num.format(unreadCount);
  const label = s("open", {
    replies,
    unread: unreadCount > 0 ? s("openUnread", { count: unread }) : "",
    last: lastReply ? s("openLast", { time: lastReply }) : "",
    following: follow ? s("openFollowing") : "",
  });
  return (
    <button
      type="button"
      data-slot="thread-summary"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      aria-label={label}
      {...rootProps(rest)}
      onClick={() => onClick?.()}
      className={cn(rootClass, className)}
      style={style}
    >
      {participants.length > 0 && (
        <span aria-hidden data-slot="thread-summary-participants" className={cn(participantsClass, participantsExtra)}>
          {participants.map((p, i) => (
            <Avatar key={`${p.name}-${i}`} name={p.name} identity={p.identity ?? "indigo"} src={p.src ?? ""} agent={p.agent ?? false} size="xs" />
          ))}
        </span>
      )}
      {unreadCount > 0 && (
        <span data-slot="thread-summary-unread" className={cn(unreadClass, unreadExtra)}>
          <span data-slot="thread-summary-unread-dot" className={cn(unreadDotClass, unreadDotExtra)} />
          <span data-slot="thread-summary-unread-text" className={cn(unreadTextClass, unreadTextExtra)}>
            {s.parts("unread", { count: unread })}
          </span>
        </span>
      )}
      <span data-slot="thread-summary-replies" className={cn(repliesClass, repliesExtra)}>
        {replies}
      </span>
      {lastReply && (
        <span data-slot="thread-summary-last-reply" className={cn(lastReplyClass, lastReplyExtra)}>
          {s.parts("lastReply", { time: lastReply })}
        </span>
      )}
      {follow && (
        <span data-slot="thread-summary-following" className={cn(followingClass, followingExtra)}>
          <PartClasses.Provider value={{ icon: { slot: "thread-summary-icon", className: cn(iconClass, iconExtra) } }}>
            <Icon name="bell" />
          </PartClasses.Provider>
          <span data-slot="thread-summary-following-text" className={cn(followingTextClass, followingTextExtra)}>
            {s("following")}
          </span>
        </span>
      )}
    </button>
  );
}
