import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react";
import { defineVariants, sessionStateSpec, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { announce } from "../../lib/announce";
import { useFocusHandoff } from "../../lib/focus";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";

const sessionState = defineVariants(sessionStateSpec, { merge: cn });

export type SessionStateState = "expired" | "waiting" | "locked" | "suspended" | "signed-out";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type SessionStateSlot = Exclude<keyof typeof sessionStateSpec.slots, "session-state">;

export interface SessionStateProps extends Omit<ComponentProps<"div">, "children"> {
  /** waiting = the SSO hand-off is in the browser. locked = the phone's app lock. */
  state?: SessionStateState;
  /** Where the web sends the person after sign-in: the URL they were on. */
  returnTo?: string;
  /** Why the last attempt did not sign anyone in: the platform layer's sentence, verbatim. */
  error?: string;
  /** No backend answering: Sign in would do nothing, so the card says so. */
  offline?: boolean;
  /** Reports the request; Sign in spins until the app answers with `state` (waiting), `error` or `offline`, or the returned promise settles. */
  onSignIn?: () => void | Promise<unknown>;
  onCancel?: () => void;
  onSignOut?: () => void;
  /** Classes over the card, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<SessionStateSlot, string>>;
  /** This card's built-in text (the titles, the prose, the buttons) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["session-state"]>;
  style?: CSSProperties;
}

const ICON: Record<SessionStateState, string> = {
  expired: "clock",
  waiting: "external-link",
  locked: "scan-face",
  suspended: "user-x",
  "signed-out": "log-in",
};

/**
 * A card that says where a session stands, with the sign-in actions under it: Sign in again (expired), the browser has them (waiting, with Open browser
 * again and Cancel on the desktop), suspended (Use a different account). `sessionStateSpec` draws it, composed with the kit's Button.
 *
 *   <SessionState state="expired" onSignIn={…} />
 */
export function SessionState({ state = "expired", returnTo = "", error = "", offline = false, onSignIn, onCancel, onSignOut, classNames, className, strings, style, ...props }: SessionStateProps) {
  const s = useStrings("session-state", strings);
  const { platform } = usePlatform();
  const web = platform === "web";
  // Sign in reports the request and spins until the app answers with a new `state`, `error` or `offline` (or its promise settles): the
  // card never shows waiting before the app says the browser has them.
  const { pending, run } = usePending([state, error, offline]);
  const title = {
    expired: s("titleExpired"),
    waiting: web ? s("titleWaitingWeb") : s("titleWaitingDesktop"),
    locked: s("titleLocked"),
    suspended: s("titleSuspended"),
    "signed-out": s("titleSignedOut"),
  }[state];
  const body = {
    expired: `${s("bodyExpired")}${web ? (returnTo ? ` ${s("bodyExpiredReturn", { page: returnTo })}` : "") : ` ${s("bodyExpiredDesktop")}`}`,
    waiting: web ? s("bodyWaitingWeb", { page: returnTo || s("thisPage") }) : s("bodyWaitingDesktop"),
    locked: s("bodyLockedDesktop"),
    suspended: s("bodySuspended"),
    "signed-out": s("bodySignedOut"),
  }[state];
  const c = mergeSlots(sessionState({ state }), classNames, "session-state");
  const signIn = () => run(onSignIn);
  // Sign in turns into the waiting status: focus, which was on the button that went, moves to the status.
  const waitRef = useFocusHandoff<HTMLDivElement>(state === "waiting");
  // A change of state is said once when focus did not move to it, and the reason or error as it arrives: a status that is mounted
  // holding its text is not read.
  const was = useRef(state);
  useEffect(() => {
    if (was.current === state) return;
    was.current = state;
    if (!(waitRef.current && document.activeElement === waitRef.current)) announce(title);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const note = offline ? s("offline") : error;
  useEffect(() => {
    if (note) announce(note);
  }, [note]);
  return (
    <div
      data-slot="session-state"
      role="region"
      aria-label={title}
      {...props}
      onKeyDown={(e) => {
        if (e.key === "Escape" && state === "waiting" && !web) onCancel?.();
      }}
      className={cn(c.root, className)}
      style={style}
    >
      <div aria-hidden data-slot="session-state-tile" className={c.tile}>
        <PartClasses.Provider value={{ icon: { slot: "session-state-tile-icon", className: c.tileIcon } }}>
          <Icon name={ICON[state]} />
        </PartClasses.Provider>
      </div>
      <span role="heading" aria-level={2} data-slot="session-state-title" className={c.title}>
        {title}
      </span>
      <span data-slot="session-state-body" className={c.body}>
        {body}
      </span>
      {state === "waiting" && (
        <div ref={waitRef} tabIndex={-1} aria-busy data-slot="session-state-wait" className={c.wait}>
          <PartClasses.Provider value={{ spinner: { slot: "session-state-spinner", className: c.spinner } }}>
            <Spinner decorative />
          </PartClasses.Provider>
          <span data-slot="session-state-wait-text" className={c.waitText}>
            {web ? s("redirecting") : s("waitingBrowser")}
          </span>
        </div>
      )}
      {offline ? (
        <span data-slot="session-state-note" className={c.note}>
          {s("offline")}
        </span>
      ) : error ? (
        <span data-slot="session-state-note" className={c.note}>
          {error}
        </span>
      ) : null}
      <div data-slot="session-state-actions" className={c.actions}>
        {state === "expired" && <Button size="lg" disabled={offline} loading={pending} onClick={signIn} className="self-stretch w-full">{web ? s("signInAgain") : s("signIn")}</Button>}
        {state === "signed-out" && <Button size="lg" disabled={offline} loading={pending} onClick={signIn} className="self-stretch w-full">{s("signIn")}</Button>}
        {state === "waiting" && !web && <Button variant="secondary" size="lg" onClick={() => onSignIn?.()} className="self-stretch w-full">{s("openBrowserAgain")}<Icon name="external-link" /></Button>}
        {state === "waiting" && !web && <Button variant="ghost" size="lg" onClick={() => onCancel?.()} className="self-stretch w-full">{s("cancel")}</Button>}
        {state === "suspended" && <Button variant="secondary" size="lg" onClick={() => onSignOut?.()} className="self-stretch w-full">{s("useDifferentAccount")}</Button>}
      </div>
    </div>
  );
}
