import type { ComponentProps, CSSProperties } from "react";
import { connectionBannerSpec, defineVariants, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { useAnnounce } from "../../lib/announce";
import { Spinner } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";

const connectionBanner = defineVariants(connectionBannerSpec, { merge: cn });

export type ConnectionBannerState = "offline" | "reconnecting" | "back-online" | "syncing" | "degraded";
export type ConnectionBannerSurface = "banner" | "pill";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ConnectionBannerSlot = Exclude<keyof typeof connectionBannerSpec.slots, "connection-banner">;

export interface ConnectionBannerProps extends Omit<ComponentProps<"div">, "children"> {
  /** offline: this device has no network. reconnecting: the network is there but the service is not answering. degraded: one service (the directory) is failing. */
  state?: ConnectionBannerState;
  /** pill is the read-only Online / Offline indicator. */
  surface?: ConnectionBannerSurface;
  /** Reconnect attempt number. Shown from the second attempt. */
  attempt?: number;
  /** Try now was pressed: reconnect at once and reset the backoff. */
  onRetry?: () => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<ConnectionBannerSlot, string>>;
  /** This banner's built-in text (the messages, the pill's words and names, Try now) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["connection-banner"]>;
  style?: CSSProperties;
}

/**
 * What the app says about its connection: the amber strip with Try now (web and desktop), a degraded-service note, or the read-only Online / Offline pill.
 * What it says is spoken through the page's announcer as it changes. `connectionBannerSpec` draws it.
 *
 *   <ConnectionBanner state="reconnecting" attempt={2} onRetry={…} />
 */
export function ConnectionBanner({ state = "offline", surface = "banner", attempt: attemptProp = 1, onRetry, classNames, className, strings, style, ...props }: ConnectionBannerProps) {
  const s = useStrings("connection-banner", strings);
  const { platform } = usePlatform();
  // Try now starts a fresh attempt at once, so the count moves on before the socket reports back.
  const [attempt, setAttempt] = useControllable(attemptProp);
  const busy = state === "reconnecting" || state === "syncing";
  const c = mergeSlots(connectionBanner({ state }), classNames, "connection-banner");
  const message =
    state === "offline"
      ? platform === "web"
        ? s("offlineWeb")
        : s("offlineDesktop")
      : state === "reconnecting"
        ? `${s("reconnectingMessage")}${attempt >= 2 ? s("attempt", { count: attempt }) : ""}`
        : s("syncing");
  // What the pill says and how it reads, by what the connection is doing. How it looks is the spec's.
  const pill =
    state === "offline"
      ? { text: s("offline"), label: s("offLabel") }
      : state === "reconnecting"
        ? { text: s("reconnecting"), label: s("tryingLabel") }
        : { text: s("online"), label: s("onLabel") };
  // What the banner says is spoken through the page's announcer, as it changes: a strip mounted holding its text is not read, and the
  // way back (the strip going away) would otherwise be silent. The pill's name is spoken when it changes, not when it is first drawn.
  const spoken =
    surface !== "banner" ? "" : state === "offline" || busy ? message : state === "degraded" ? s("degraded") : state === "back-online" ? s("backOnline") : "";
  useAnnounce(spoken, "polite", { initial: true });
  useAnnounce(surface === "pill" && pill.label);
  return (
    <div data-slot="connection-banner" {...props} className={cn(c.root, className)} style={style}>
      {surface === "banner" && (state === "offline" || busy) && (
        <div data-slot="connection-banner-strip" className={c.strip}>
          {busy && (
            <PartClasses.Provider value={{ spinner: { slot: "connection-banner-spinner", className: c.spinner } }}>
              <Spinner decorative />
            </PartClasses.Provider>
          )}
          <span data-slot="connection-banner-text" className={c.text}>
            {message}
          </span>
          {state === "reconnecting" && (
            <button
              type="button"
              data-slot="connection-banner-retry"
              data-af-press
              // Named by its words (WCAG 2.5.3); the longer sentence is its description and tooltip.
              title={s("tryNowLabel")}
              onClick={() => {
                setAttempt(attempt + 1);
                onRetry?.();
              }}
              className={c.retry}
            >
              {s("tryNow")}
            </button>
          )}
        </div>
      )}
      {surface === "banner" && state === "degraded" && (
        <div data-slot="connection-banner-degraded" className={c.degraded}>
          <span data-slot="connection-banner-degraded-text" className={c.degradedText}>
            {s("degraded")}
          </span>
        </div>
      )}
      {surface === "pill" && (
        <div data-slot="connection-banner-pill" role="img" aria-label={pill.label} className={c.pill}>
          <span aria-hidden data-slot="connection-banner-dot" className={c.dot} />
          <span data-slot="connection-banner-pill-text" className={c.pillText}>
            {pill.text}
          </span>
        </div>
      )}
    </div>
  );
}
