import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { defineVariants, notificationItemSpec, useControllable, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { announce } from "../../lib/announce";
import { Icon, type IconName } from "../../lib/icon";
import { useInteraction } from "../../lib/interaction";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Avatar, type AvatarIdentity } from "../display/avatar";

/** The web's spec: the row, its hit area, the face's badge, the tile, the text and meta columns, the outcome line and the hover actions. */
const notificationItem = defineVariants(notificationItemSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type NotificationItemSlot = Exclude<keyof typeof notificationItemSpec.slots, "notification-item">;

export type NotificationItemLeading = "avatar" | "tile";
export type NotificationItemApproval = "pending" | "approving" | "approved" | "declined" | "expired";

export interface NotificationItemProps extends ComponentProps<"div"> {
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
  /** avatar: the sender's face with a small badge. tile: a 32px glyph squircle, for an event that has no sender. */
  leading?: NotificationItemLeading;
  /** The badge on the face, or the tile's glyph. Left out, the face has no badge. */
  icon?: IconName;
  /** The sender is an agent: its face, and no badge. */
  agent?: boolean;
  /** Words before the body: "Replied in a thread". */
  lead?: string;
  /** The row's own actions are showing. They also show while the pointer is on the row or focus is inside it. */
  revealed?: boolean;
  /** "" is not a request. pending shows Approve / Decline in the row. */
  approval?: "" | NotificationItemApproval;
  /** Set when the approval was answered on another device, e.g. "your phone". */
  decidedOn?: string;
  onOpen?: () => void;
  onMarkRead?: () => void;
  /** Clear shows in the row's actions only when this is passed. */
  onClear?: () => void;
  /** Reports the request; Approve spins until the app answers with `approval` (or the returned promise settles). */
  onApprove?: () => void | Promise<unknown>;
  /** Reports the request; Decline spins until the app answers with `approval` (or the returned promise settles). */
  onDecline?: () => void | Promise<unknown>;
  /** This row's built-in text (its accessible name, Approve and Decline, the outcome line, the row actions) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["notification-item"]>;
  /** Classes over the row, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<NotificationItemSlot, string>>;
  style?: CSSProperties;
}

const DECIDED: Record<"approved" | "declined" | "expired", string> = { approved: "circle-check", declined: "circle-x", expired: "clock" };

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
  ...rest
}: NotificationItemProps) {
  const s = useStrings("notification-item", strings);
  const ui = useInteraction();
  // Read and revealed are the row's own look and show at once; the app's next props take over when they come.
  const [isRead, setRead] = useControllable(read);
  const [open, setOpen] = useControllable(revealed);
  // Approve and Decline report the request and spin until the app passes the answer as `approval` (or the promise settles): the row never
  // says approved before the server does.
  const decision = approval;
  const { pending, run } = usePending([approval]);
  const [asked, setAsked] = useState<"approve" | "decline">("approve");
  const waiting = decision === "approving" || pending;
  const [pointer, setPointer] = useState(false);
  const [within, setWithin] = useState(false);
  const face = leading === "avatar";
  // Mounted only while wanted, so they are in the tab order only for the row being used.
  // Clear is drawn only for an app that handles it; a read row with no `onClear` has nothing to offer, so draws no bar.
  const hasActions = !isRead || !!onClear;
  const actions = hasActions && (open || pointer || within || ui.hovered || ui.focused);
  const outcome = decision === "approved" || decision === "declined" || decision === "expired" ? decision : null;
  const where = decidedOn ? s("on", { device: decidedOn }) : "";
  const c = mergeSlots(notificationItem({ read: isRead, approval: outcome ?? "" }), classNames, "notification-item");
  // The hit area's hover wash and focus ring are the spec's `hover:` and `focus-visible:`; the kit writes them for a forced state and for the one it tracks.
  const force = [ui.hovered ? "hover" : "", ui.focused ? "focus-visible" : ""].filter(Boolean).join(" ") || undefined;
  // Approve and Decline go when the request is answered: the outcome is said through the page's announcer (a status that mounts holding
  // its text is not read), and focus, which was on the button that went, moves to the outcome line.
  const decidedRef = useRef<HTMLDivElement | null>(null);
  const was = useRef(outcome);
  useEffect(() => {
    if (was.current === outcome) return;
    const before = was.current;
    was.current = outcome;
    if (!outcome) return;
    announce(outcome === "approved" ? s("approved", { where }) : outcome === "declined" ? s("declined", { where }) : s("expired"));
    if (!before && (!document.activeElement || document.activeElement === document.body)) decidedRef.current?.focus({ preventScroll: true });
  }, [outcome]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div
      role="listitem"
      data-slot="notification-item"
      {...rest}
      onPointerEnter={(e) => {
        rest.onPointerEnter?.(e);
        setPointer(true);
      }}
      onPointerLeave={(e) => {
        rest.onPointerLeave?.(e);
        setPointer(false);
      }}
      onFocus={(e) => {
        rest.onFocus?.(e);
        setWithin(true);
      }}
      onBlur={(e) => {
        rest.onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setWithin(false);
      }}
      className={cn(c.root, className)}
      style={style}
    >
      <button
        type="button"
        data-slot="notification-item-hit"
        data-af-press
        data-af-force={force}
        aria-label={[isRead ? "" : s("unread"), s("sentence", { text: title }), body ? s("sentence", { text: body }) : "", time].filter(Boolean).reduce((first, second) => s("followedBy", { first, second }))}
        onClick={() => {
          setRead(true);
          setOpen(!open);
          onOpen?.();
        }}
        {...ui.handlers}
        className={c.hit}
      >
        {face ? (
          <div data-slot="notification-item-face" className={c.face}>
            <Avatar name={sender} src={avatarSrc} size="md" identity={agent ? "agent" : identity} agent={agent} />
            {!agent && icon && (
              <div aria-hidden data-slot="notification-item-kind-badge" className={c.kindBadge}>
                <PartClasses.Provider value={{ icon: { slot: "notification-item-kind-icon", className: c.kindIcon } }}>
                  <Icon name={icon} strokeWidth={t.size.stroke.bold} />
                </PartClasses.Provider>
              </div>
            )}
          </div>
        ) : (
          <div aria-hidden data-slot="notification-item-tile" className={c.tile}>
            {icon && (
              <PartClasses.Provider value={{ icon: { slot: "notification-item-tile-icon", className: c.tileIcon } }}>
                <Icon name={icon} />
              </PartClasses.Provider>
            )}
          </div>
        )}
        <div data-slot="notification-item-text" className={c.text}>
          <span data-slot="notification-item-title" className={c.title}>
            {title}
          </span>
          {body ? (
            <span data-slot="notification-item-body" className={c.body}>
              {lead && <span data-slot="notification-item-lead" className={c.lead}>{s("leadSuffix", { lead })}</span>}
              {body}
            </span>
          ) : null}
        </div>
        <div data-slot="notification-item-meta" className={c.meta}>
          <span data-slot="notification-item-time" className={c.time}>
            {time}
          </span>
          {!isRead && <span aria-hidden data-slot="notification-item-dot" className={c.dot} />}
        </div>
      </button>
      {approval !== "" && !outcome && (
        <div data-slot="notification-item-approval" className={c.approval}>
          <Button
            variant="ink"
            size="sm"
            loading={decision === "approving" || (pending && asked === "approve")}
            disabled={pending && asked === "decline"}
            onClick={() => {
              setAsked("approve");
              run(onApprove);
            }}
          >
            <Icon name="check" />
            {s("approve")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={pending && asked === "decline"}
            disabled={waiting && !(pending && asked === "decline")}
            onClick={() => {
              setAsked("decline");
              run(onDecline);
            }}
          >
            {s("decline")}
          </Button>
        </div>
      )}
      {approval !== "" && outcome && (
        <div ref={decidedRef} tabIndex={-1} data-slot="notification-item-decided" className={c.decided}>
          <PartClasses.Provider value={{ icon: { slot: "notification-item-decided-icon", className: c.decidedIcon } }}>
            <Icon name={DECIDED[outcome]} />
          </PartClasses.Provider>
          <span data-slot="notification-item-decided-text" className={c.decidedText}>
            {outcome === "approved" ? s("approved", { where }) : outcome === "declined" ? s("declined", { where }) : s("expired")}
          </span>
        </div>
      )}
      {actions && (
        <div data-slot="notification-item-actions" className={c.actions}>
          {!isRead && (
            <RowAction
              label={s("markReadLabel", { title })}
              text={s("markAsRead")}
              className={c.rowAction}
              onPress={() => {
                setRead(true);
                onMarkRead?.();
              }}
            />
          )}
          {onClear && <RowAction label={s("clearLabel", { title })} text={s("clear")} className={c.rowAction} onPress={() => onClear()} />}
        </div>
      )}
    </div>
  );
}

function RowAction({ label, text: shown, className, onPress }: { label: string; text: string; className: string; onPress: () => void }) {
  return (
    <button type="button" data-slot="notification-item-row-action" data-af-press aria-label={label} title={shown} onClick={() => onPress()} className={className}>
      {shown}
    </button>
  );
}
