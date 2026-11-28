import type { VariantSpec } from "../../variants";

/**
 * ConnectionBanner (2.0, a pattern): what the app says about its connection. Its parts are its own `data-slot`s; drawn from 1.2's recipe, class for class.
 * `connectionBannerPhone` is the phone's own: a card with a title and a message in place of the web's strip.
 *
 * - `connection-banner`: the root, full width. Two surfaces share the pill. The web and desktop's banner draws the amber `connection-banner-strip` (a row, centred,
 *   7 over and under, with a hairline warning edge, sliding down as it arrives; `syncing` is the recessed neutral one) holding the `connection-banner-spinner` (12, while
 *   it works), the `connection-banner-text` and, while the network is there but the service is not, the `connection-banner-retry` ("Try now": an underlined pill
 *   `h-action-inline` tall, `rounded-action`, the warning ink, faded to 75% under the pointer). A `degraded` service is the `connection-banner-degraded` note under it, with its
 *   `connection-banner-degraded-text`.
 * - `connection-banner-pill`: the read-only Online / Offline indicator (`surface="pill"`): a success pill, muted while `offline` or `reconnecting`, with its
 *   `connection-banner-dot` (the presence colour of the state) and `connection-banner-pill-text`.
 * - Both lines are 1.4 of their size (`leading-compact`), as 1.2 wrote them inline.
 */
export const connectionBannerSpec = {
  slots: {
    "connection-banner": "flex flex-col box-border min-w-0 relative w-full font-sans",
    "connection-banner-strip":
      "flex flex-row items-center justify-center box-border min-w-0 relative px-3.5 leading-compact text-center animate-af-slide-down gap-2 py-1.75 bg-warning-soft text-warning text-size-caption font-medium border-b border-b-warning-border",
    "connection-banner-spinner": "inline-flex shrink-0 size-3",
    "connection-banner-text": "block box-border m-0 min-w-0 wrap-anywhere",
    "connection-banner-retry":
      "flex flex-col box-border min-w-0 relative appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] text-size-inherit [font-style:inherit] leading-[inherit] [text-align:inherit] cursor-pointer " +
      "shrink-0 justify-center underline h-action-inline px-2 rounded-action font-semibold text-warning hover:opacity-75 focus-visible:shadow-focus",
    "connection-banner-degraded": "flex flex-col box-border min-w-0 relative mt-2 mx-2.5 py-2 px-2.5 animate-af-slide-down rounded-card border border-solid border-border bg-recessed",
    "connection-banner-degraded-text": "block box-border m-0 min-w-0 wrap-anywhere leading-compact text-size-caption text-muted-foreground",
    "connection-banner-pill": "flex flex-row items-center box-border min-w-0 relative self-start py-2 px-3 gap-2 rounded-pill bg-success-soft text-success",
    "connection-banner-dot": "shrink-0 size-dot-default rounded-circle bg-presence-active",
    "connection-banner-pill-text": "block box-border m-0 min-w-0 wrap-anywhere text-size-body-sm font-semibold",
  },
  variants: {
    state: {
      offline: { "connection-banner-pill": "bg-muted text-muted-foreground", "connection-banner-dot": "bg-presence-offline" },
      reconnecting: { "connection-banner-pill": "bg-muted text-muted-foreground", "connection-banner-dot": "bg-presence-away" },
      "back-online": {},
      syncing: { "connection-banner-strip": "bg-recessed text-muted-foreground" },
      degraded: {},
    },
  },
  defaultVariants: { state: "offline" },
} as const satisfies VariantSpec;

/**
 * The phone's own: a card (an icon, a title over a message, in the state's ink), 8 apart, and the same pill as the web's. Every text carries its own type; the
 * card's ink is each part's `data-af-force`-free state class (the phone has no inherited colour).
 */
export const connectionBannerPhone = {
  slots: {
    "connection-banner": "w-full",
    "connection-banner-card": "flex-row items-start gap-2 px-3 py-2 rounded-card bg-recessed",
    "connection-banner-card-icon": "size-icon-default text-muted-foreground",
    "connection-banner-card-body": "flex-1 mobile:min-w-0",
    "connection-banner-card-title": "text-body-sm font-semibold text-muted-foreground",
    "connection-banner-card-message": "text-body-sm font-normal text-muted-foreground",
    "connection-banner-pill": "flex-row items-center self-start py-2 px-3 gap-2 rounded-pill bg-success-soft",
    "connection-banner-dot": "size-dot-default rounded-circle bg-presence-active",
    "connection-banner-pill-text": "text-size-body-sm font-semibold text-success",
  },
  variants: {
    state: {
      offline: { "connection-banner-pill": "bg-muted", "connection-banner-dot": "bg-presence-offline", "connection-banner-pill-text": "text-muted-foreground" },
      reconnecting: { "connection-banner-pill": "bg-muted", "connection-banner-dot": "bg-presence-away", "connection-banner-pill-text": "text-muted-foreground" },
      "back-online": {
        "connection-banner-card": "bg-success-soft",
        "connection-banner-card-icon": "text-success",
        "connection-banner-card-title": "text-success",
      },
      syncing: {
        "connection-banner-card": "bg-info-soft",
        "connection-banner-card-icon": "text-info",
        "connection-banner-card-title": "text-info",
      },
      degraded: {},
    },
  },
  defaultVariants: { state: "offline" },
} as const satisfies VariantSpec;
