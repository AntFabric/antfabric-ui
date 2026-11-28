import { useEffect, useRef } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, sessionStatePhone, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { Icon, Spinner } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { Button } from "../actions/button";
import { stretch } from "../../lib/layout";

/** The phone's own geometry (`sessionStatePhone`), over the web's slots, through Uniwind. */
const sessionState = defineVariants(sessionStatePhone, { merge: nativeClasses });

/** The card's entrance, with Uniwind reading its `className`. */
const Enter = withUniwind(Entering);

export type SessionStateState = "expired" | "waiting" | "locked" | "suspended" | "signed-out";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type SessionStateSlot = Exclude<keyof typeof sessionStatePhone.slots, "session-state">;

export interface SessionStateProps extends RootProps {
  /** waiting = the sign-in sheet has them. locked = the phone's app lock. */
  state?: SessionStateState;
  /** "Face ID", "Touch ID", "Fingerprint" or "Face unlock": the OS's own name. */
  biometric?: string;
  biometricAvailable?: boolean;
  /** The lock was just passed: the tile turns to an open lock in success green and the buttons go. */
  unlocked?: boolean;
  /** Why the last attempt did not sign anyone in: the platform layer's sentence, verbatim. */
  error?: string;
  /** No backend answering: Sign in would do nothing, so the card says so. */
  offline?: boolean;
  /** Reports the request; Sign in spins until the app answers with `state` (waiting), `error` or `offline`, or the returned promise settles. */
  onSignIn?: () => void | Promise<unknown>;
  onCancel?: () => void;
  /** Reports the request; Unlock spins until the app answers with `unlocked` (or `error`), or the returned promise settles. */
  onUnlock?: () => void | Promise<unknown>;
  onSignOut?: () => void;
  /** Classes over the card, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<SessionStateSlot, string>>;
  /** This card's built-in text (the titles, the prose, the buttons) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["session-state"]>;
  style?: ViewStyle;
}

/**
 * A card that says where a session stands, with the sign-in actions under it: Sign in again (expired), the sign-in sheet has them (waiting), the app lock
 * (locked: Unlock with the OS's biometric name, then a lock that opens), suspended. `sessionStatePhone` draws it through Uniwind, composed with the kit's Button.
 */
export function SessionState({
  state = "expired",
  biometric = "Face ID",
  biometricAvailable = true,
  unlocked = false,
  error = "",
  offline = false,
  onSignIn,
  onCancel,
  onUnlock,
  onSignOut,
  classNames,
  className,
  strings,
  style,
  testID,
  ...rest
}: SessionStateProps) {
  const { t } = useTheme();
  const str = useStrings("session-state", strings);
  // Sign in and Unlock report the request and spin until the app answers with a new `state`, `unlocked`, `error` or `offline` (or the
  // promise settles): the card never shows waiting, or the open lock, before the app says so.
  const { pending, run } = usePending([state, unlocked, error, offline]);
  const open = state === "locked" && unlocked;
  const title = {
    expired: str("titleExpired"),
    waiting: str("titleWaitingPhone"),
    locked: unlocked ? str("titleUnlocked") : str("titleLocked"),
    suspended: str("titleSuspended"),
    "signed-out": str("titleSignedOut"),
  }[state];
  const body = {
    expired: str("bodyExpired"),
    waiting: str("bodyWaitingPhone"),
    locked: biometricAvailable ? str("bodyLockedBiometric", { biometric }) : str("bodyLockedPasscode"),
    suspended: str("bodySuspended"),
    "signed-out": str("bodySignedOutPhone"),
  }[state];
  const icon = {
    expired: "clock",
    waiting: "external-link",
    locked: unlocked ? "lock-open" : biometricAvailable ? "scan-face" : "lock",
    suspended: "user-x",
    "signed-out": "log-in",
  }[state];
  const c = mergeSlots(sessionState({ state, unlocked: open }), classNames, "session-state");
  const signIn = () => run(onSignIn);
  // iOS has no live regions: a change of state is spoken (the new title), and the reason or error as it arrives.
  const was = useRef(state);
  useEffect(() => {
    if (was.current === state) return;
    was.current = state;
    announce(title);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const note = offline ? str("offline") : open ? "" : error;
  useEffect(() => {
    if (note) announce(note);
  }, [note]);
  return (
    <Enter
      testID={partId(testID, "session-state", "root")}
      {...slotProps("session-state")}
      motion="pop"
      role="region"
      accessibilityLabel={title}
      {...rootProps(rest)}
      className={nativeClasses(c.root, className)}
      style={[shadowStyle(t, "card"), style]}
    >
      <View testID={partId(testID, "session-state", "tile")} {...slotProps("session-state-tile")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c.tile}>
        <PartClasses.Provider value={{ icon: { slot: "session-state-tile-icon", className: c.tileIcon, colorClassName: c.tileIcon } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
      </View>
      <Text testID={partId(testID, "session-state", "title")} {...slotProps("session-state-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={c.title} style={{ letterSpacing: t.font.size.h2 * -0.02 }}>
        {title}
      </Text>
      {open ? null : (
        <Text testID={partId(testID, "session-state", "body")} {...slotProps("session-state-body")} maxFontSizeMultiplier={fontScale.content} className={c.body}>
          {body}
        </Text>
      )}
      {state === "waiting" ? (
        <View testID={partId(testID, "session-state", "wait")} {...slotProps("session-state-wait")} accessibilityState={{ busy: true }} className={c.wait}>
          <PartClasses.Provider value={{ spinner: { slot: "session-state-spinner", className: c.spinner, colorClassName: c.spinner, testID: partId(testID, "session-state", "spinner") } }}>
            <Spinner decorative />
          </PartClasses.Provider>
          <Text testID={partId(testID, "session-state", "waitText")} {...slotProps("session-state-wait-text")} maxFontSizeMultiplier={fontScale.content} className={c.waitText}>
            {str("waitingBrowser")}
          </Text>
        </View>
      ) : null}
      {offline || (error && !open) ? (
        <Text testID={partId(testID, "session-state", "note")} {...slotProps("session-state-note")} maxFontSizeMultiplier={fontScale.content} className={c.note}>
          {offline ? str("offline") : error}
        </Text>
      ) : null}
      <View testID={partId(testID, "session-state", "actions")} {...slotProps("session-state-actions")} className={c.actions}>
        {state === "expired" || state === "signed-out" ? <Button size="lg" disabled={offline} loading={pending} onPress={signIn} style={stretch}>{str("signIn")}</Button> : null}
        {state === "waiting" ? <Button variant="ghost" size="lg" onPress={() => onCancel?.()} style={stretch}>{str("cancel")}</Button> : null}
        {state === "locked" && !unlocked ? (
          <Button
            size="lg"
            loading={pending}
            onPress={() => run(onUnlock)}
            style={stretch}
          >
            <Icon name={biometricAvailable ? "scan-face" : "keyboard"} />
            {biometricAvailable ? str("unlockWith", { biometric }) : str("usePasscode")}
          </Button>
        ) : null}
        {state === "locked" && !unlocked ? <Button variant="ghost" size="lg" onPress={() => onSignOut?.()} style={stretch}>{str("signOut")}</Button> : null}
        {state === "suspended" ? <Button variant="secondary" size="lg" onPress={() => onSignOut?.()} style={stretch}>{str("useDifferentAccount")}</Button> : null}
      </View>
    </Enter>
  );
}
