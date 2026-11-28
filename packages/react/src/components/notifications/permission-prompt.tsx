import { useEffect, useRef, type CSSProperties } from "react";
import { defineVariants, permissionPromptSpec, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { css, row } from "../../lib/style";
import { Button } from "../actions/button";

export type PermissionPromptPermission = "default" | "granted" | "denied" | "unsupported";

/** The web's spec: the card, its bell tile (tinted by `permission`) and the blocked-tab hint. */
const permissionPrompt = defineVariants(permissionPromptSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type PermissionPromptSlot = Exclude<keyof typeof permissionPromptSpec.slots, "permission-prompt">;

export interface PermissionPromptProps extends RootProps<HTMLDivElement> {
  /** The OS's answer. default = never asked. Windows and Linux have no prompt, so default there reads as on. */
  permission?: PermissionPromptPermission;
  /** The site the browser's permission prompt names, drawn in the address-bar picture of a blocked tab. "" draws none. */
  origin?: string;
  /** Runs the OS request, from this click, never on load. Turn on spins until the app passes the answer as `permission`, or the returned promise settles. */
  onAllow?: () => void | Promise<unknown>;
  onLater?: () => void;
  onOpenSettings?: () => void;
  onTest?: () => void;
  /** Web: "Check again" was pressed after the person switched notifications on in the browser; the app re-reads `Notification.permission` and passes the new `permission`. */
  onCheckAgain?: () => void;
  /** Classes over the card, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<PermissionPromptSlot, string>>;
  /** This prompt's built-in text (titles, explanations, buttons) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["permission-prompt"]>;
  style?: CSSProperties;
}

export function PermissionPrompt({ permission = "default", origin = "", onAllow, onLater, onOpenSettings, onTest, onCheckAgain, className, classNames, strings, style, ...rest }: PermissionPromptProps) {
  const { os } = usePlatform();
  const s = useStrings("permission-prompt", strings);
  // Turn on reports the request and spins until the app passes the OS's answer as `permission` (or the promise settles): a dismissed
  // prompt leaves it as it was, and the prompt never says on before the OS does.
  const state = permission;
  const { pending, run } = usePending([permission]);
  // What the prompt says on this OS, for this answer. Windows and Linux never ask: there, not-yet-asked is already on.
  const silentOs = os === "windows" || os === "linux";
  const ask = state === "default" && !silentOs;
  const on = state === "granted" || (state === "default" && silentOs);
  const st = { ask, on };
  const titleKey =
    state === "unsupported"
      ? os === "browser"
        ? "titleUnsupportedBrowser"
        : "titleUnsupportedBuild"
      : state === "denied"
        ? os === "browser"
          ? "titleBlocked"
          : os === "linux"
            ? "titleNoServer"
            : "titleOff"
        : on
          ? "titleOn"
          : "titleAsk";
  const bodyKey = ask
    ? os === "browser"
      ? "bodyAskBrowser"
      : "bodyAskMac"
    : on
      ? os === "windows"
        ? "bodyOnWindows"
        : os === "linux"
          ? "bodyOnLinux"
          : os === "browser"
            ? "bodyOnBrowser"
            : "bodyOnMac"
      : state === "denied"
        ? os === "browser"
          ? "bodyBlockedBrowser"
          : os === "mac"
            ? "bodyBlockedMac"
            : os === "windows"
              ? "bodyBlockedWindows"
              : "bodyBlockedLinux"
        : os === "browser"
          ? "bodyUnsupportedBrowser"
          : "bodyUnsupportedBuild";
  const footKey = os === "browser" ? "footBrowser" : "footDesktop";
  const silentOn = state === "default" && silentOs;
  const blockedTab = state === "denied" && os === "browser";
  const c = mergeSlots(permissionPrompt({ permission: silentOn ? "granted" : state }), classNames, "permission-prompt");
  // Turn on goes when the answer comes: the new title is said (through the page's announcer), and focus, which was on the button that
  // went, moves to the title. Not on first draw.
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const was = useRef(state);
  useEffect(() => {
    if (was.current === state) return;
    was.current = state;
    announce(s(titleKey));
    if (!document.activeElement || document.activeElement === document.body) titleRef.current?.focus({ preventScroll: true });
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div role="region" aria-label={s("notifications")} data-slot="permission-prompt" {...rootProps(rest)} className={cn(c.root, className)} style={style}>
      <div style={css(row, { gap: t.space.md })}>
        <div aria-hidden data-slot="permission-prompt-tile" className={c.tile}>
          <PartClasses.Provider value={{ icon: { slot: "permission-prompt-tile-icon", className: c.tileIcon } }}>
            <Icon name={st.on ? "bell-ring" : state === "default" ? "bell" : "bell-off"} />
          </PartClasses.Provider>
        </div>
        <h2 ref={titleRef} tabIndex={-1} data-slot="permission-prompt-title" className={c.title}>
          {s(titleKey)}
        </h2>
      </div>
      <p data-slot="permission-prompt-body" className={c.body}>
        {s(bodyKey)}
      </p>
      {/* Where the switch is in a Chromium tab: the site button, then Notifications → Allow. */}
      {blockedTab && (
        <div aria-hidden data-slot="permission-prompt-hint" className={c.hint}>
          <div data-slot="permission-prompt-address-chip" className={c.addressChip}>
            {/* The lock's ring is the brand's, 2px: a shadow no utility spells. */}
            <div data-slot="permission-prompt-lock" className={c.lock} style={{ boxShadow: `0 0 0 2px ${t.color.background.brand.default}` }}>
              <Icon name="lock" size={13} />
            </div>
            {origin && (
              <span data-slot="permission-prompt-chip-url" className={c.chipUrl}>
                {origin}
              </span>
            )}
          </div>
          <PartClasses.Provider value={{ icon: { slot: "permission-prompt-arrow-icon", className: c.arrowIcon } }}>
            <Icon name="arrow-right" />
          </PartClasses.Provider>
          <div data-slot="permission-prompt-tab-chip" className={c.tabChip}>
            <Icon name="bell" size={13} />
            <span data-slot="permission-prompt-chip-label" className={c.chipLabel}>
              {s("notifications")}
            </span>
            <span data-slot="permission-prompt-chip-allow" className={c.chipAllow}>
              {s("allow")}
            </span>
          </div>
        </div>
      )}
      {state !== "unsupported" && (
        <div style={css(row, { flexWrap: "wrap", gap: t.space.xs, marginTop: t.space["2xs"] })}>
          {st.ask && (
            <Button
              loading={pending}
              onClick={() => run(onAllow)}
            >
              <Icon name="bell" />
              {s("turnOn")}
            </Button>
          )}
          {st.ask && <Button variant="ghost" onClick={() => onLater?.()}>{s("notNow")}</Button>}
          {/* Linux has no settings page to open when it is off: the test is how a person checks their notification server. */}
          {(st.on || (state === "denied" && os === "linux")) && <Button variant="secondary" onClick={() => onTest?.()}>{s("test")}</Button>}
          {silentOn && os === "windows" && <Button variant="ghost" onClick={() => onOpenSettings?.()}>{s("openNotificationSettings")}<Icon name="external-link" /></Button>}
          {/* Nothing reopens the browser's prompt: the app re-reads Notification.permission when this fires. */}
          {blockedTab && <Button variant="secondary" onClick={() => onCheckAgain?.()}><Icon name="refresh-cw" />{s("checkAgain")}</Button>}
          {state === "denied" && os === "mac" && <Button onClick={() => onOpenSettings?.()}>{s("openSystemSettings")}<Icon name="external-link" /></Button>}
          {state === "denied" && os === "windows" && <Button onClick={() => onOpenSettings?.()}>{s("openSettings")}<Icon name="external-link" /></Button>}
        </div>
      )}
      {st.ask && (
        <p data-slot="permission-prompt-foot" className={c.foot}>
          {s(footKey)}
        </p>
      )}
    </div>
  );
}
