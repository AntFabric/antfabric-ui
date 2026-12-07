import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { defineVariants, messageSpec, usePending, useStrings, type Attachment, type IconActionItem, type KitStrings, type MenuItem, type Person, type Reaction } from "@antfabric/ui-core";
import { useAnnounce } from "../../lib/announce";
import { withClassNames } from "../../lib/class-names";
import { Icon } from "../../lib/icon";
import { useInteraction } from "../../lib/interaction";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Avatar, type AvatarIdentity, type AvatarSize } from "../display/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../overlays/hover-card";
import { AttachmentCard } from "./attachment-card";
import { MessageActions } from "./message-actions";
import { ReactionPill } from "./reaction-pill";
import { ThreadSummary } from "./thread-summary";

export type MessageIdentity = Exclude<AvatarIdentity, "agent">;
export type MessageStatus = "sent" | "sending" | "failed" | "queued" | "deleted";
/** Whether the add-reaction pill follows the reactions: while the row is hot (`true`), whenever the message has reactions (`"always"`), or never (`false`). */
export type MessageAddReaction = boolean | "always";

/** The part names a `classNames` entry is keyed by. */
export type MessageSlot = keyof typeof messageSpec.slots;

const message = defineVariants(messageSpec, { merge: cn });

/** Drawn as a thread summary when count > 0. */
export interface MessageThread {
  count: number;
  lastReply?: string;
  participants?: Person[];
  unread?: number;
  following?: boolean;
}

export interface MessageProps extends Omit<ComponentProps<"div">, "children"> {
  /** Display name. For an agent, the agent's name. */
  author: string;
  /** The author's fallback avatar colour. */
  identity?: MessageIdentity;
  avatarSrc?: string;
  /** The avatar's size, and the gutter it stands in. */
  avatarSize?: AvatarSize;
  /** The sent time in the reader's locale and clock (10:42 AM, 10:42). */
  time?: string;
  /** The compact row's hover time, without AM/PM, so it fits the gutter. The full time is its title. */
  gutterTime?: string;
  /** The message text, plain. Left alone, it is drawn as written. */
  body?: string;
  /** The rich body, drawn under the author line and the plain `body`: Markdown, a chart, an embed, a thumbnail, an inline editor. */
  children?: ReactNode;
  /** Bare addresses in `body` (http://, https://, www.) are drawn as links. */
  links?: boolean;
  /** Draws "(edited)" after the words. */
  edited?: boolean;
  /** A "Forwarded from X" line over the words: who the message came from. */
  forwardedFrom?: string;
  /** A reply still arriving, token by token: the row is `aria-busy` and a caret ends the words. */
  streaming?: boolean;
  /** sending: dimmed with a clock. failed: Couldn't send · Retry · Delete. queued: held offline (desktop). deleted: the tombstone. */
  status?: MessageStatus;
  /** Sent by an AI agent: the agent avatar, the name in brand ink and an AI tag. */
  agent?: boolean;
  /** A continuation: no avatar and no name; the time shows in the gutter on hover. */
  compact?: boolean;
  /** Past your read mark: the soft coral unread wash. */
  unread?: boolean;
  /** Mentions you: a soft coral wash with a coral edge on the leading side. */
  mentionsYou?: boolean;
  pinned?: boolean;
  /** The message cursor, or the row you were brought to: coral bar and wash. */
  highlighted?: boolean;
  /** Draws the hover state: wash, the gutter time on a compact row, and the actions bar. */
  hovered?: boolean;
  /** In first-reacted order. A custom emoji's reaction carries its picture (`image`) and its `:shortcode:` as `emoji`. */
  reactions?: Reaction[];
  thread?: MessageThread;
  attachments?: Attachment[];
  /** The add pill after the reactions and the bar's smile-plus. `true` draws the pill while the row is hot (hover, focus inside, long press, open menu); `"always"` draws it whenever the message has reactions and is sent. */
  addReaction?: MessageAddReaction;
  /** The bar's one-press reactions, as emoji. */
  quickReactions?: string[];
  /** The bar's Reply in thread (it calls `onOpenThread`). */
  replyInThread?: boolean;
  /** The bar's Forward. */
  forward?: boolean;
  /** The product's own actions on the bar: icon buttons after Forward. */
  actions?: IconActionItem[];
  /** The bar's ⋯. */
  more?: boolean;
  /** The rows of the ⋯ menu, drawn as a DropdownMenu from the ⋯ button. */
  menuItems?: MenuItem[];
  /** The ⋯ menu is open: the bar's button stays pressed. */
  menuOpen?: boolean;
  /** What hangs from the author's name and face on hover or focus (a person's card): the content of a HoverCard. The name and face become buttons. */
  authorCard?: ReactNode;
  /** Reports the request Retry makes (sending). The row waits for the app to pass the new `status`; it never moves it. */
  onStatusChange?: (status: MessageStatus) => void;
  /** Retry was pressed on a failed message: the app posts it again. Retry spins until the app answers with `status`, or the promise settles. */
  onRetry?: () => void | Promise<unknown>;
  onDelete?: () => void;
  /** The thread summary, or Reply in thread on the actions bar. */
  onOpenThread?: () => void;
  /** A quick reaction or a reaction pill was pressed: toggle yours with this emoji. The server owns the counts: the pill is busy until the app passes the new `reactions`, or the promise settles. */
  onReact?: (emoji: string) => void | Promise<unknown>;
  /** The add pill or the bar's smile-plus was pressed: open the emoji picker at `anchor`, the button pressed. */
  onAddReaction?: (anchor: HTMLElement) => void;
  /** The bar's Forward was pressed; `anchor` is its button. */
  onForward?: (anchor: HTMLElement) => void;
  /** A product action on the bar was pressed, with `anchor`, its button. */
  onAction?: (action: IconActionItem, anchor: HTMLElement) => void;
  /** A row of the ⋯ menu was chosen (`menuItems`). */
  onMenuSelect?: (item: MenuItem) => void;
  /** Called with `menuOpen` as the press on ⋯ leaves it, and `anchor`, the ⋯ button. */
  onMenuOpenChange?: (menuOpen: boolean, anchor?: HTMLElement) => void;
  /** The author's name or face was clicked. Called with the click event: `event.currentTarget` is the one clicked, to anchor a card or menu to. */
  onAuthorClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** An attachment's card was pressed (the preview). */
  onAttachmentOpen?: (attachment: Attachment) => void;
  /** An attachment's download was pressed. */
  onAttachmentDownload?: (attachment: Attachment) => void;
  /** An attachment's cancel was pressed: an upload in progress, or a link's preview to remove. */
  onAttachmentCancel?: (attachment: Attachment) => void;
  /** A failed attachment's Retry was pressed: start its upload again. Left out, or for an attachment that is `retryable: false`, its card draws no Retry. */
  onAttachmentRetry?: (attachment: Attachment) => void;
  /** This message's built-in text (its accessible name, the status lines, the tombstone) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["message"]>;
  /** Classes per part (`message-author`, `message-body`, `message-status-line`, …), merged over each part's own. */
  classNames?: Partial<Record<MessageSlot, string>>;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** How long a finger rests on a row before the actions bar opens: the platform's long press. */
const LONG_PRESS = 450;

/** The words a status line holds that are not a part (1.2's `text` helper). */
const WORDS = "block box-border m-0 min-w-0 wrap-anywhere";

/** The aiText's tracking, which no role says. */

const URL = /\b((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)\]'"])/g;

/** `body` with its bare addresses drawn as links. */
function linked(body: string, className: string): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of body.matchAll(URL)) {
    const i = m.index ?? 0;
    if (i > at) out.push(body.slice(at, i));
    const href = m[1]!.startsWith("www.") ? `https://${m[1]}` : m[1]!;
    out.push(
      <a key={i} data-slot="message-link" href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {m[1]}
      </a>,
    );
    at = i + m[1]!.length;
  }
  if (at === 0) return body;
  if (at < body.length) out.push(body.slice(at));
  return out;
}

function StatusAction({ label, children, busy = false, onPress, classes }: { label: string; children: string; busy?: boolean; onPress: () => void; classes: Record<MessageSlot, string> }) {
  return (
    <button
      type="button"
      data-slot="message-action"
      data-af-press
      aria-label={label}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={() => !busy && onPress()}
      className={classes["message-action"]}
    >
      {children}
    </button>
  );
}

/**
 * One message in a channel, thread or DM: the author's face and name, the time, the words (plain, or a rich body as children), and whatever it carries:
 * attachments, reactions, a thread. It says when it is still sending, did not send, is waiting for the network, was deleted, or is still arriving, and marks an
 * agent's messages as AI. On hover, focus in the row or a long press it shows its actions bar.
 */
export function Message({
  author,
  identity = "indigo",
  avatarSrc = "",
  avatarSize = "md",
  time = "",
  gutterTime = "",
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
  hovered = false,
  reactions = [],
  thread = { count: 0 },
  attachments = [],
  addReaction = false,
  quickReactions = [],
  replyInThread = false,
  forward = false,
  actions = [],
  more = false,
  menuItems = [],
  menuOpen,
  authorCard,
  onStatusChange,
  onRetry,
  onDelete,
  onOpenThread,
  onReact,
  onAddReaction,
  onForward,
  onAction,
  onMenuSelect,
  onMenuOpenChange,
  onAuthorClick,
  onAttachmentOpen,
  onAttachmentDownload,
  onAttachmentCancel,
  onAttachmentRetry,
  strings,
  classNames,
  className,
  style,
  ref: rootRef,
  ...props
}: MessageProps) {
  const s = useStrings("message", strings);
  // The pointer's hover is tracked here, not styled by CSS: the row, the gutter time and the bar all follow one `hot` state.
  const ui = useInteraction();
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
  // The bar shows on hover, on focus anywhere in the row (the row is a tab stop itself, so a text-only message has one), and
  // after a long press or the context-menu key (`opened`), which is how touch and Shift+F10 reach it.
  const [within, setWithin] = useState(false);
  const [opened, setOpened] = useState(false);
  const press = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(press.current), []);
  // The ⋯ menu is anchored to the bar: while it is open the bar stays, wherever the pointer and focus have gone (into the menu).
  const [menuOwn, setMenuOwn] = useState(false);
  const menu = menuOpen ?? menuOwn;
  // A long press opens the bar on this row only: a press anywhere else puts it away, so a finger never leaves bars open on several rows.
  const self = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!opened) return;
    const away = (e: Event) => {
      if (!self.current?.contains(e.target as Node | null)) setOpened(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [opened]);
  const hot = hovered || ui.hovered || within || opened || menu;
  const deleted = state === "deleted";
  const sent = state === "sent";
  // A bar with nothing on it is not drawn.
  const hasBar = quickReactions.length > 0 || addReaction !== false || replyInThread || forward || actions.length > 0 || more;

  const c = withClassNames(message({ compact, avatarSize, hovered: hot, unread, mentionsYou, highlighted, status: state, agent }), classNames);
  // What a screen reader hears of the row's state, after who and when.
  const said = state === "sending" ? s("saidSending") : state === "failed" ? s("saidFailed") : state === "queued" ? s("saidQueued") : "";
  // A send that fails, or waits for the connection, is said when it happens (the status line is plain text): not for a message that came
  // that way, and not "Sending…" for every message sent.
  useAnnounce(state === "failed" ? s("failed") : state === "queued" ? s("queued") : "", state === "failed" ? "assertive" : "polite");

  // The hover state flips on every pointer move; the cards and pills below only depend on their data, so they are built once per
  // change of it, through handlers that read the latest props (a stable identity, which lets the memoised children skip the render).
  const on = useRef({ onReact, onAttachmentOpen, onAttachmentDownload, onAttachmentCancel, onAttachmentRetry, onAddReaction });
  on.current = { onReact, onAttachmentOpen, onAttachmentDownload, onAttachmentCancel, onAttachmentRetry, onAddReaction };
  const canRetryAttachment = !!onAttachmentRetry;
  const canReact = !!onReact;
  const react = useCallback((emoji: string) => on.current.onReact?.(emoji), []);
  const attachmentCards = useMemo(
    () =>
      attachments.map((a, i) => (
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
          downloadable={a.downloadable}
          onOpen={() => on.current.onAttachmentOpen?.(a)}
          onDownload={() => on.current.onAttachmentDownload?.(a)}
          onCancel={() => on.current.onAttachmentCancel?.(a)}
          // Retry is drawn only with a handler: none for a file that cannot be retried (`retryable: false`).
          onRetry={canRetryAttachment && a.retryable !== false ? () => on.current.onAttachmentRetry?.(a) : undefined}
        />
      )),
    [attachments, canRetryAttachment],
  );
  const reactionPills = useMemo(
    () => reactions.map((x) => <ReactionPill key={x.emoji} emoji={x.emoji} image={x.image} count={x.count} mine={x.mine ?? false} reactors={x.reactors ?? ""} disabled={!sent} onMineChange={canReact ? () => react(x.emoji) : undefined} />),
    [reactions, sent, canReact, react],
  );

  // A pressable author: the name and the face become buttons, and with `authorCard` a HoverCard hangs from each.
  const pressable = !!onAuthorClick || authorCard !== undefined;
  const wrap = (node: ReactNode, slot: "message-author-press" | "message-avatar-press") => {
    if (!pressable) return node;
    const button = (
      <button
        type="button"
        data-slot={slot}
        data-af-press
        aria-label={slot === "message-avatar-press" ? author : undefined}
        tabIndex={slot === "message-avatar-press" ? -1 : undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => onAuthorClick?.(e)}
        className={c[slot]}
      >
        {node}
      </button>
    );
    return authorCard === undefined ? (
      button
    ) : (
      <HoverCard>
        <HoverCardTrigger asChild>{button}</HoverCardTrigger>
        <HoverCardContent aria-label={author}>{authorCard}</HoverCardContent>
      </HoverCard>
    );
  };
  const name = (
    <span data-slot="message-author" className={c["message-author"]}>
      {author}
    </span>
  );
  const words = body && links ? linked(body, c["message-link"]) : body;
  const editedMark = edited ? (
    <span data-slot="message-edited" className={c["message-edited"]}>
      {s("edited")}
    </span>
  ) : null;
  const caret = streaming ? <span aria-hidden data-slot="message-caret" className={c["message-caret"]} /> : null;
  const hasChildren = children !== undefined && children !== null && children !== false;

  return (
    <div
      role="article"
      data-slot="message"
      tabIndex={0}
      aria-busy={streaming || undefined}
      aria-label={s("label", {
        author,
        ai: agent ? s("ai") : "",
        time,
        state: said,
        mention: mentionsYou ? s("mentionsYou") : "",
        unread: unread ? s("unread") : "",
        pinned: pinned ? s("pinned") : "",
        forwarded: forwardedFrom ? s("saidForwarded", { from: forwardedFrom }) : "",
        streaming: streaming ? s("saidStreaming") : "",
      })}
      {...props}
      ref={(el: HTMLDivElement | null) => {
        self.current = el;
        setRef(rootRef, el);
      }}
      // A finger "enters" on every tap, which would flash the bar: touch gets it by long press instead.
      onPointerEnter={(e: PointerEvent<HTMLDivElement>) => {
        props.onPointerEnter?.(e);
        if (e.pointerType !== "touch") ui.handlers.onPointerEnter();
      }}
      onPointerLeave={(e: PointerEvent<HTMLDivElement>) => {
        props.onPointerLeave?.(e);
        ui.handlers.onPointerLeave();
      }}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        props.onPointerDown?.(e);
        if (e.pointerType !== "touch" || !sent) return;
        clearTimeout(press.current);
        press.current = setTimeout(() => setOpened(true), LONG_PRESS);
      }}
      onPointerUp={(e: PointerEvent<HTMLDivElement>) => {
        props.onPointerUp?.(e);
        clearTimeout(press.current);
      }}
      onPointerCancel={(e: PointerEvent<HTMLDivElement>) => {
        props.onPointerCancel?.(e);
        clearTimeout(press.current);
      }}
      onContextMenu={(e: MouseEvent<HTMLDivElement>) => {
        props.onContextMenu?.(e);
        if (!sent || !hasBar) return;
        e.preventDefault();
        setOpened(true);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(e);
        if (e.key === "Escape" && opened) {
          e.stopPropagation();
          setOpened(false);
          e.currentTarget.focus();
        } else if (e.key === "F10" && e.shiftKey && sent && hasBar) {
          e.preventDefault();
          setOpened(true);
        }
      }}
      onFocus={(e: FocusEvent<HTMLDivElement>) => {
        props.onFocus?.(e);
        setWithin(true);
      }}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        props.onBlur?.(e);
        const inside = e.currentTarget.contains(e.relatedTarget as Node | null);
        setWithin(inside);
        if (!inside) setOpened(false);
      }}
      className={cn(c.message, className)}
      style={style}
    >
      <div data-slot="message-gutter" className={c["message-gutter"]}>
        {!compact && wrap(<Avatar name={author} identity={agent ? "agent" : identity} src={avatarSrc} agent={agent} shape={agent ? "square" : "circle"} size={avatarSize} decorative />, "message-avatar-press")}
        {compact && hot && (
          <span aria-hidden title={time} data-slot="message-gutter-time" className={c["message-gutter-time"]}>
            {gutterTime}
          </span>
        )}
      </div>
      <div className="flex flex-col box-border min-w-0 relative flex-1 gap-0.5">
        {!compact && (
          <div className="flex flex-row items-baseline box-border min-w-0 relative gap-2">
            {wrap(name, "message-author-press")}
            {agent && (
              <span role="img" aria-label={s("aiTagLabel")} data-slot="message-ai-tag" className={c["message-ai-tag"]}>
                <span aria-hidden data-slot="message-ai-text" className={c["message-ai-text"]}>
                  {s("aiTag")}
                </span>
              </span>
            )}
            <span data-slot="message-time" className={c["message-time"]}>
              {time}
            </span>
            {pinned && (
              <span title={s("pinnedTitle")} data-slot="message-pinned" className={c["message-pinned"]}>
                <PartClasses.Provider value={{ icon: { slot: "message-pin-icon", className: c["message-pin-icon"] } }}>
                  <Icon name="pin" />
                </PartClasses.Provider>
                <span className={cn(WORDS, "whitespace-nowrap")}>{s("pinnedTag")}</span>
              </span>
            )}
          </div>
        )}
        {forwardedFrom && !deleted && (
          <div data-slot="message-forwarded" className={c["message-forwarded"]}>
            <PartClasses.Provider value={{ icon: { slot: "message-forwarded-icon", className: c["message-forwarded-icon"] } }}>
              <Icon name="forward" />
            </PartClasses.Provider>
            <span className={WORDS}>{s("forwarded", { from: forwardedFrom })}</span>
          </div>
        )}
        {!deleted && body && (
          <p dir="auto" data-slot="message-body" className={c["message-body"]}>
            {words}
            {!hasChildren && editedMark}
            {!hasChildren && caret}
          </p>
        )}
        {!deleted && hasChildren && (
          <div data-slot="message-content" className={c["message-content"]}>
            {children}
            {!body && editedMark}
            {caret}
          </div>
        )}
        {!deleted && !body && !hasChildren && streaming && <div className={WORDS}>{caret}</div>}
        {deleted && (
          <p data-slot="message-tombstone" className={c["message-tombstone"]}>
            {s("deleted")}
          </p>
        )}
        {attachments.length > 0 && !deleted && <div className="flex flex-col box-border min-w-0 relative gap-1.5 mt-1 items-start max-w-full">{attachmentCards}</div>}
        {reactions.length > 0 && !deleted && (
          <div className="flex flex-row box-border min-w-0 relative flex-wrap gap-1 mt-1 items-end">
            {reactionPills}
            {addReaction !== false && sent && (hot || addReaction === "always") && <ReactionPill emoji="" variant="add" onClick={(e) => on.current.onAddReaction?.(e.currentTarget)} />}
          </div>
        )}
        {thread.count > 0 && (
          <ThreadSummary
            replyCount={thread.count}
            lastReply={thread.lastReply ?? ""}
            participants={thread.participants ?? []}
            unreadCount={thread.unread ?? 0}
            following={thread.following ?? false}
            onClick={() => onOpenThread?.()}
            className="mt-0.5 -ms-1.75"
          />
        )}
        {state === "sending" && (
          <div data-slot="message-status-line" className={c["message-status-line"]}>
            <PartClasses.Provider value={{ icon: { slot: "message-status-icon", className: c["message-status-icon"] } }}>
              <Icon name="clock" />
            </PartClasses.Provider>
            <span className={WORDS}>{s("sending")}</span>
          </div>
        )}
        {(state === "failed" || state === "queued") && (
          <div data-slot="message-status-line" className={c["message-status-line"]}>
            <PartClasses.Provider value={{ icon: { slot: "message-status-icon", className: c["message-status-icon"] } }}>
              <Icon name={state === "failed" ? "circle-alert" : "cloud-off"} />
            </PartClasses.Provider>
            <span className={WORDS}>{state === "failed" ? s("failed") : s("queued")}</span>
            {state === "failed" && (
              <Fragment>
                <span aria-hidden data-slot="message-status-sep" className={c["message-status-sep"]}>
                  ·
                </span>
                <StatusAction label={s("retryLabel")} busy={retrying} onPress={retry} classes={c}>
                  {s("retry")}
                </StatusAction>
              </Fragment>
            )}
            <span aria-hidden data-slot="message-status-sep" className={c["message-status-sep"]}>
              ·
            </span>
            <StatusAction label={s("deleteLabel")} onPress={() => onDelete?.()} classes={c}>
              {s("delete")}
            </StatusAction>
          </div>
        )}
      </div>
      {hot && sent && hasBar && (
        <MessageActions
          quickReactions={quickReactions}
          addReaction={addReaction !== false}
          replyInThread={replyInThread}
          forward={forward}
          actions={actions}
          more={more}
          menuItems={menuItems}
          menuOpen={menu}
          onReact={(emoji) => onReact?.(emoji)}
          onAddReaction={(anchor) => onAddReaction?.(anchor)}
          onReplyInThread={() => onOpenThread?.()}
          onForward={(anchor) => onForward?.(anchor)}
          onAction={(action, anchor) => onAction?.(action, anchor)}
          onMenuSelect={onMenuSelect}
          onMenuOpenChange={(open, anchor) => {
            if (menuOpen === undefined) setMenuOwn(open);
            onMenuOpenChange?.(open, anchor);
          }}
          className="absolute top-0.5 end-3.5"
        />
      )}
    </div>
  );
}
