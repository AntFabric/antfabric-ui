import { useEffect, type ComponentProps, type CSSProperties, type ReactNode, type RefObject } from "react";
import { defineVariants, osNotificationGlass, osNotificationMaterial, osNotificationSpec, useControllable, useStrings, type ActionItem, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { announce } from "../../lib/announce";
import { useFocusHandoff } from "../../lib/focus";
import { Icon, Spinner } from "../../lib/icon";
import { isComposing } from "../../lib/keys";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots, type SlotMap } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";

/** The web's spec: the banner each OS draws (a variant per OS: the Mac's, Windows' toast, GNOME's card, the browser's frame). */
const osNotification = defineVariants(osNotificationSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type OsNotificationSlot = Exclude<keyof typeof osNotificationSpec.slots, "os-notification">;

/** The classes of every part, by the part's name without `os-notification-` (`card`, `closeButton`, `replyField`). */
type Classes = SlotMap<ReturnType<typeof osNotification>, "os-notification">;

export type OsNotificationLeading = "avatar" | "tile";
export type OsNotificationReply = "none" | "typing" | "sending" | "failed";

/** A button of the banner, at most two. */
export interface OsNotificationAction extends ActionItem {
  /** Opens the inline reply instead of reporting; the text typed comes back with the press. */
  reply?: boolean;
  /** Shown before the banner is expanded, where the OS shows actions at rest (Windows always, the browser once expanded). */
  rest?: boolean;
}

export interface OsNotificationProps extends ComponentProps<"div"> {
  /** The OS whose banner is drawn. Left out, the platform's own (one that is not mac, windows or linux draws the browser's). The picture is a variant of its spec, so a product's `className` for a part wins over the OS's values. */
  os?: "mac" | "windows" | "linux" | "browser";
  /** The app's name, which the OS draws in its header; its first letter is the small mark. */
  appName: string;
  /** The web origin a browser names beside the app: "app.example.com". "" names none. */
  origin?: string;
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
  /** macOS subtitle, Windows attribution, the browser's second line. Empty for a DM. */
  context?: string;
  time?: string;
  /** avatar is the sender's face. tile is the app's own icon, for an event that has no sender. */
  leading?: OsNotificationLeading;
  /** The sender is an agent: its face, and no badge. */
  agent?: boolean;
  /** Words before the body: "Mentioned you". */
  lead?: string;
  /** The banner's buttons. The one that `reply`s opens the inline reply (Windows always shows its field). */
  actions?: OsNotificationAction[];
  /** false is "Hide message previews": "New message", and no body, sender or context. */
  preview?: boolean;
  /** How many more are stacked under this one from the same conversation. */
  grouped?: number;
  /** The state the OS reveals the actions in. Pressing the banner toggles it. */
  expanded?: boolean;
  /** An inline reply typed into the notification itself. Reply opens it. */
  reply?: OsNotificationReply;
  replyText?: string;
  onOpen?: () => void;
  /** Web and desktop: the banner's close button (the Mac's, shown once expanded, and the other OSes' ×). */
  onClose?: () => void;
  /** Windows: the ⋯ button's notification settings. */
  onSettings?: () => void;
  /** An action was pressed: the item, and for a reply the text sent with it. */
  onAction?: (action: OsNotificationAction, text?: string) => void;
  /** This banner's built-in text (the reply field, the status, the header lines) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["os-notification"]>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<OsNotificationSlot, string>>;
  style?: CSSProperties;
}

type Desk = "mac" | "windows" | "linux" | "browser";

const SF = "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Helvetica Neue\", sans-serif";

/** What no token decides in each OS's banner: its system font stack. Everything else is the spec's. */
const FACE: Record<Desk, string> = {
  mac: SF,
  windows: "\"Segoe UI Variable Text\", \"Segoe UI\", system-ui, sans-serif",
  linux: "\"Adwaita Sans\", Cantarell, \"Noto Sans\", Ubuntu, sans-serif",
  browser: "system-ui, \"Segoe UI\", Roboto, \"Helvetica Neue\", sans-serif",
};

/** The first letter of the app's name: its mark. */
const initial = (name: string) => Array.from(name)[0] ?? "";

/** The app's mark, as the OS draws it beside its name. */
function SmallIcon({ appName, c }: { appName: string; c: Classes }) {
  return (
    <span aria-hidden data-slot="os-notification-small-icon" className={c.smallIcon}>
      <span data-slot="os-notification-mark" className={c.mark}>
        {initial(appName)}
      </span>
    </span>
  );
}

function CloseButton({ os, label, icon = "x", c, onPress }: { os: Desk; label: string; icon?: string; c: Classes; onPress: () => void }) {
  const mac = os === "mac";
  return (
    <button
      type="button"
      data-slot="os-notification-close-button"
      data-af-press
      aria-label={label}
      onClick={() => onPress()}
      className={c.closeButton}
    >
      <PartClasses.Provider value={{ icon: { slot: "os-notification-close-icon", className: c.closeIcon } }}>
        <Icon name={icon} />
      </PartClasses.Provider>
    </button>
  );
}

function ActionButton({ label, disabled = false, c, onPress }: { label: string; disabled?: boolean; c: Classes; onPress: () => void }) {
  return (
    <button type="button" data-slot="os-notification-action" data-af-press aria-label={label} disabled={disabled} onClick={() => onPress()} className={c.action}>
      <span data-slot="os-notification-action-text" className={c.actionText}>{label}</span>
    </button>
  );
}

interface ReplyProps {
  os: Desk;
  sender: string;
  placeholder: string;
  value: string;
  sending: boolean;
  strings?: Partial<KitStrings["os-notification"]>;
  c: Classes;
  onChange: (text: string) => void;
  onSend: () => void;
  /** The field, for the hand-off from Reply. */
  fieldRef?: RefObject<HTMLInputElement | null>;
}

function ReplyRow({ os, sender, placeholder, value, sending, strings, c, onChange, onSend, fieldRef }: ReplyProps) {
  const s = useStrings("os-notification", strings);
  const blocked = !value || sending;
  return (
    <div data-slot="os-notification-reply" className={c.reply}>
      <input
        ref={fieldRef}
        data-slot="os-notification-reply-field"
        data-af-input
        value={value}
        placeholder={placeholder}
        aria-label={s("replyTo", { name: sender })}
        disabled={sending}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && !isComposing(e) && onSend()}
        className={c.replyField}
      />
      <button
        type="button"
        data-slot="os-notification-send-button"
        data-af-press
        aria-label={s("send")}
        aria-busy={sending || undefined}
        disabled={blocked}
        onClick={() => onSend()}
        className={c.sendButton}
      >
        <PartClasses.Provider value={{ icon: { slot: "os-notification-send-icon", className: c.sendIcon }, spinner: { slot: "os-notification-spinner", className: c.spinner } }}>
          {sending ? <Spinner decorative /> : <Icon name="send" />}
        </PartClasses.Provider>
      </button>
    </div>
  );
}

function Status({ failed, appName, strings, c }: { failed: boolean; appName: string; strings?: Partial<KitStrings["os-notification"]>; c: Classes }) {
  const s = useStrings("os-notification", strings);
  const said = failed ? s("replyFailed", { app: appName }) : s("sendingText");
  // The line arrives holding its text, which is not read: it goes through the page's announcer (a failure at once).
  useEffect(() => {
    announce(said, failed ? "assertive" : "polite");
  }, [said, failed]);
  return (
    <div data-slot="os-notification-status" className={c.status}>
      {failed && (
        <PartClasses.Provider value={{ icon: { slot: "os-notification-status-icon", className: c.statusIcon } }}>
          <Icon name="circle-alert" />
        </PartClasses.Provider>
      )}
      <span data-slot="os-notification-status-text" className={c.statusText}>
        {said}
      </span>
    </div>
  );
}

export function OsNotification({
  os: osProp,
  appName,
  origin = "",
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
  onClose,
  onSettings,
  onAction,
  strings,
  className,
  classNames,
  style,
  ...rest
}: OsNotificationProps) {
  const { os: platformOS, glass: liquid } = usePlatform();
  const s = useStrings("os-notification", strings);
  // The OS owns these: pressing the banner reveals the actions, Reply opens the field, and nothing reports them back.
  const [open, setOpen] = useControllable(expanded);
  const [replying, setReplying] = useControllable(reply);
  const [draft, setDraft] = useControllable(replyText);
  const picked = osProp ?? platformOS;
  const os: Desk = picked === "mac" || picked === "windows" || picked === "linux" ? picked : "browser";
  const mac = os === "mac";
  // Liquid Glass is the Mac's: a banner drawn as another OS on a glass Mac stays flat. Its material (or, without it, the Mac's blur) goes before the product's classes, so its own still win.
  const glassy = mac && liquid;
  const raw = osNotification({ os, expanded: open, reply: replying });
  const material = (slot: string): string | undefined => (!mac ? undefined : glassy ? (osNotificationGlass as Record<string, string>)[slot] : (osNotificationMaterial as Record<string, string>)[slot]);
  const c = mergeSlots(Object.fromEntries(Object.entries(raw).map(([slot, cls]) => [slot, cn(cls, material(slot))])) as typeof raw, classNames, "os-notification");

  const replyAction = actions.find((a) => a.reply);
  const face = preview && leading === "avatar";
  const heading = preview ? title : s("newMessage");
  const withContext = preview && context ? s("withContext", { label: heading, context }) : heading;
  const said = preview && body ? s("withBody", { label: withContext, body }) : withContext;
  const typing = !!replyAction && (replying === "typing" || replying === "sending");
  const status = !!replyAction && (replying === "sending" || replying === "failed");
  // Reply swaps the buttons for the field: focus, fallen to the page, follows into it.
  const replyField = useFocusHandoff<HTMLInputElement>(typing);

  // The browser has no inline reply: there a reply action reports itself, and the app opens the conversation.
  const press = (a: OsNotificationAction) => (a.reply && os !== "browser" ? setReplying("typing") : onAction?.(a));
  const send = () => {
    if (replyAction && draft && replying !== "sending") onAction?.(replyAction, draft);
  };

  const avatar = <Avatar name={sender} src={avatarSrc} size="md" identity={agent ? "agent" : identity} agent={agent} />;
  const titleText = (
    <span data-slot="os-notification-title" className={c.title}>
      {heading}
    </span>
  );
  const subtitle =
    preview && context ? (
      <span data-slot="os-notification-subtitle" className={c.subtitle}>
        {context}
      </span>
    ) : null;
  const bodyText =
    preview && body ? (
      <span data-slot="os-notification-body" className={c.body}>
        {lead && (
          <span data-slot="os-notification-lead" className={c.lead}>
            {s("leadSuffix", { lead })}
          </span>
        )}
        {body}
      </span>
    ) : null;
  const more =
    grouped > 0 ? (
      <span data-slot="os-notification-small" className={c.small}>
        {preview && context ? s("moreFrom", { count: grouped, context }) : s("more", { count: grouped })}
      </span>
    ) : null;
  // Windows draws what is at rest and the browser (expanded) the same; the Mac and Linux, expanded, draw them all.
  const buttons = (shown: OsNotificationAction[], motion: boolean) =>
    shown.length > 0 && (
      <div data-slot="os-notification-actions" className={cn(c.actions, motion && c.actionsEnter)}>
        {shown.map((a) => (
          <ActionButton key={a.key} label={a.label} disabled={a.disabled} c={c} onPress={() => press(a)} />
        ))}
      </div>
    );
  const replyRow = (placeholder: string) => (
    <ReplyRow os={os} sender={sender} placeholder={placeholder} value={draft} sending={replying === "sending"} strings={strings} c={c} onChange={setDraft} onSend={send} fieldRef={replyField} />
  );

  return (
    <div data-slot="os-notification" {...rest} className={cn(c.root, className)} style={style}>
      <div data-slot="os-notification-card" className={c.card} style={{ fontFamily: FACE[os] }}>
        {mac && open && <CloseButton os={os} label={s("closeNotification")} c={c} onPress={() => onClose?.()} />}
        {os !== "mac" && (
          <div data-slot="os-notification-header" className={c.header}>
            <SmallIcon appName={appName} c={c} />
            {os === "browser" ? (
              <span data-slot="os-notification-source" className={c.source}>
                {origin ? s("sourceWeb", { app: appName, origin, time }) : s("sourceLinux", { app: appName, time })}
              </span>
            ) : (
              <>
                <span data-slot="os-notification-source" className={c.source}>
                  {os === "linux" ? s("sourceLinux", { app: appName, time }) : appName}
                </span>
              </>
            )}
            {os === "windows" && <CloseButton os={os} label={s("settings")} icon="ellipsis" c={c} onPress={() => onSettings?.()} />}
            <CloseButton os={os} label={s("closeNotification")} c={c} onPress={() => onClose?.()} />
          </div>
        )}
        <button
          type="button"
          data-slot="os-notification-hit"
          data-af-press
          aria-label={said}
          onClick={() => {
            setOpen(!open);
            onOpen?.();
          }}
          className={c.hit}
        >
          {mac && face && (
            <span data-slot="os-notification-face" className={c.face}>
              {avatar}
              {!agent && (
                <span aria-hidden data-slot="os-notification-badge" className={c.badge}>
                  <span data-slot="os-notification-mark" className={c.mark}>
                    {initial(appName)}
                  </span>
                </span>
              )}
            </span>
          )}
          {mac && !face && (
            <span aria-hidden data-slot="os-notification-app-icon" className={c.appIcon}>
              <span data-slot="os-notification-mac-mark" className={c.macMark}>
                {initial(appName)}
              </span>
            </span>
          )}
          {(os === "windows" || os === "linux") && face && <span data-slot="os-notification-face" className={c.face}>{avatar}</span>}
          <span data-slot="os-notification-content" className={c.content}>
            {mac ? (
              <span data-slot="os-notification-head" className={c.head}>
                {titleText}
                <span data-slot="os-notification-time" className={c.time}>
                  {time}
                </span>
              </span>
            ) : (
              titleText
            )}
            {os !== "windows" && subtitle}
            {bodyText}
            {more}
            {os === "windows" && preview && context !== "" && (
              <span data-slot="os-notification-context" className={c.context}>
                {context}
              </span>
            )}
          </span>
          {os === "browser" && face && <span data-slot="os-notification-face" className={c.face}>{avatar}</span>}
        </button>
        {os === "windows" ? (
          <>
            {/* A Windows toast always shows its reply box and the buttons at rest. */}
            {replyAction && replying !== "failed" && replyRow(s("typeReply"))}
            {(replying === "none" || replying === "typing" || !replyAction) && buttons(actions.filter((a) => a.rest), false)}
          </>
        ) : os === "browser" ? (
          // Browsers have no inline reply: a click that opens the conversation is the whole contract.
          open && buttons(actions.filter((a) => a.rest), true)
        ) : (
          <>
            {typing && replyRow(mac ? s("replyTo", { name: sender }) : s("replyPlaceholder"))}
            {open && replying === "none" && buttons(actions, true)}
          </>
        )}
        {os !== "browser" && status && <Status failed={replying === "failed"} appName={appName} strings={strings} c={c} />}
      </div>
      {mac && grouped > 0 && <Stack more={grouped > 1} c={c} />}
    </div>
  );
}

/** The slivers of the banners stacked under this one. */
function Stack({ more, c }: { more: boolean; c: Classes }): ReactNode {
  // The width, the fade, the blur and Liquid Glass's material are the spec's (`osNotificationMaterial`, `osNotificationGlass`).
  return (
    <div aria-hidden data-slot="os-notification-stack" className={c.stack}>
      <span data-slot="os-notification-sliver" className={c.sliver} />
      {more && <span data-slot="os-notification-sliver-far" className={c.sliverFar} />}
    </div>
  );
}
