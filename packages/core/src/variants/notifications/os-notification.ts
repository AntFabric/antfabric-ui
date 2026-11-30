import type { VariantSpec } from "../../variants";

/**
 * OsNotification (2.0, a pattern, shipped from the `./shell` entry): a notification the way each OS draws it, from one payload. The OS decides the look, so
 * the picture is a variant of the documented `os` prop (`mac`, `windows`, `linux`, `browser`, `ios`, `android`: the platform's OS unless given): each OS's
 * values sit under its own variant, with no OS in front of a class, so a product's `className` for a part still wins over the kit's by the merge. The picture is
 * the kit's drawing, not an OS surface: its parts are its own `data-slot`s, and a value only a picture has (the Mac's 16 radius, Windows' 8) is the shell's
 * private `--af-os-notification-*` variable, which the variants check lets a shell picture read (the phone's Uniwind has no such variable: its kit writes the OS
 * colours, radii and shadows as styles, and its classes are scale steps and semantic roles).
 *
 * - `os-notification`: the root, as wide as that OS's banner. `-card` is the banner (the Mac's is its translucent material, the others' a raised card).
 * - `-hit`: the button that opens it. `-small-icon` and `-source` are the header Windows, Linux, the browser and Android draw (the app's mark and its name),
 *   `-app-icon` (with `-mac-mark`) the app's own icon where the Mac and iOS draw it, `-badge` the app's mark on the sender's face. `-mark` is the first letter.
 * - `-header` (the row of the app's mark, name and buttons that Windows, Linux and the browser draw above the banner), `-face` (the sender's face and the Mac's badge on it), `-content` (the text column),
 *   `-head` (the Mac's title and time on one baseline), `-reply` and `-status` (the inline reply's row and the line under it) and `-stack` (the slivers under the Mac's banner).
 * - The words: `-title`, `-subtitle`, `-time`, `-body` (with its `-lead`), `-small` ("+2 more") and `-context` (Windows' attribution line).
 * - `-close-button` (web and desktop: the Mac's floats over the corner, the others' sit in the header), `-actions` with its `-action` buttons (the phone's labels
 *   are `-action-text`), `-reply-field` with its `-send-button`, and `-status-icon` / `-status-text` for a reply being sent or failed.
 * - Phone only: `-menu`, `-menu-sheet`, `-menu-row` and `-menu-text` (iOS's long-press menu), `-sliver` and `-sliver-far` (the banners stacked under it; the Mac
 *   draws them too).
 *
 * `expanded` opens the body to eight lines instead of three; `reply: failed` turns the status red. Chosen from existing tokens, nothing new.
 */
const PRESS =
  "flex flex-col box-border min-w-0 relative appearance-none border-0 border-solid border-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";
const PRESS_ACTION = PRESS.replace(" [font-weight:inherit]", "");
const TEXT = "block box-border m-0 min-w-0 wrap-anywhere";
const FIELD = "appearance-none box-border m-0 min-w-0 resize-none [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]";

export const osNotificationSpec = {
  slots: {
    "os-notification": "flex flex-col box-border min-w-0 relative",
    "os-notification-card": "flex flex-col box-border min-w-0 relative z-1",
    "os-notification-header": "flex flex-row items-center box-border min-w-0 relative gap-2",
    "os-notification-face": "flex flex-col box-border min-w-0 relative shrink-0",
    "os-notification-content": "flex flex-col box-border min-w-0 relative flex-1 gap-px",
    "os-notification-head": "flex flex-row box-border min-w-0 relative items-baseline gap-2",
    "os-notification-reply": "flex flex-row items-center box-border min-w-0 relative gap-1.5",
    "os-notification-status": "flex flex-row items-center box-border min-w-0 relative gap-1.5",
    "os-notification-stack": "flex flex-col box-border min-w-0 relative items-center -mt-px",
    "os-notification-small-icon": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-4 rounded-(--af-os-notification-control-radius) bg-primary",
    "os-notification-source": `${TEXT} truncate text-size-caption text-muted-foreground`,
    "os-notification-close-icon": "block shrink-0 size-3.5",
    "os-notification-send-icon": "block shrink-0 size-3.75",
    "os-notification-spinner": "inline-flex shrink-0 size-3.5",
    "os-notification-actions-enter": "animate-af-fade",
    "os-notification-close-button": `${PRESS} items-center justify-center shrink-0 size-6 rounded-(--af-os-notification-control-radius) text-muted-foreground hover:bg-accent hover:text-foreground-strong focus-visible:shadow-focus`,
    "os-notification-hit": `${PRESS} [background:none] flex-row items-start w-full text-left focus-visible:shadow-focus`,
    "os-notification-badge":
      "flex flex-col box-border min-w-0 absolute items-center justify-center size-4.25 -right-1 -bottom-1 rounded-(--af-os-notification-badge-radius) bg-primary border-choice border-solid border-raised",
    "os-notification-app-icon": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center mt-px rounded-(--af-os-notification-app-icon-radius) bg-primary",
    "os-notification-mark": `${TEXT} text-primary-foreground font-heading font-heavy text-(length:--af-os-notification-icon-label) leading-none`,
    "os-notification-mac-mark": `${TEXT} text-primary-foreground font-heading font-heavy text-(length:--af-os-notification-mac-icon-label) leading-none`,
    "os-notification-title": `${TEXT} truncate flex-1`,
    "os-notification-subtitle": `${TEXT} truncate`,
    "os-notification-time": `${TEXT} shrink-0 tabular-nums text-size-caption text-muted-foreground`,
    "os-notification-body": `${TEXT} line-clamp-3`,
    "os-notification-lead": "font-medium text-muted-foreground",
    "os-notification-small": `${TEXT} mt-0.5 text-size-caption text-muted-foreground`,
    "os-notification-context": `${TEXT} mt-1 text-size-caption text-foreground-faint`,
    "os-notification-actions": "flex flex-row items-stretch box-border min-w-0 relative",
    "os-notification-action-text": `${TEXT} truncate`,
    "os-notification-action": `${PRESS_ACTION} items-center justify-center flex-1 text-foreground-strong focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-default`,
    "os-notification-reply-field": `${FIELD} flex-1 p-0 px-2.5 h-7.5 border border-solid border-border-muted bg-card text-foreground-strong text-size-body-sm focus-visible:border-border-strong disabled:opacity-muted`,
    "os-notification-send-button": `${PRESS} items-center justify-center shrink-0 size-7.5 rounded-circle bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed disabled:aria-busy:cursor-progress`,
    "os-notification-status-icon": "block shrink-0 size-3.5 text-destructive-text",
    "os-notification-status-text": `${TEXT} text-size-caption text-muted-foreground`,
    "os-notification-sliver": "block border border-solid border-border border-t-0 shadow-card",
    "os-notification-sliver-far": "block border border-solid border-border border-t-0 shadow-hairline",
  },
  variants: {
    os: {
      mac: {
        "os-notification": "w-86",
        "os-notification-card":
          "gap-2 pl-3 pr-3 pt-2.5 pb-2.5 rounded-(--af-os-notification-mac-radius) bg-(--af-os-notification-bg) text-(color:--af-os-notification-fg) border border-solid border-border shadow-float animate-af-slide-left",
        "os-notification-close-button":
          "absolute z-2 size-5 -top-1.75 -start-1.75 rounded-circle border-fine border-border-muted bg-(--af-os-notification-bg) shadow-hairline animate-af-fade",
        "os-notification-close-icon": "size-2.75",
        "os-notification-face": "mt-px",
        "os-notification-hit": "gap-2.5",
        "os-notification-app-icon": "size-9",
        "os-notification-title": "text-size-body-sm font-bold leading-4.25",
        "os-notification-subtitle": "text-size-body-sm font-medium leading-4.25",
        "os-notification-body": "text-size-body-sm leading-4.25 text-(color:--af-os-notification-fg)",
        "os-notification-actions": "gap-1.5",
        "os-notification-action":
          "px-2.5 h-7 rounded-(--af-os-notification-mac-action-radius) bg-overlay text-size-body-sm font-medium hover:bg-accent-active",
        "os-notification-reply-field": "rounded-(--af-os-notification-mac-action-radius)",
        "os-notification-sliver":
          "h-2.25 w-93/100 opacity-100 bg-(--af-os-notification-bg) rounded-b-(--af-os-notification-sliver-radius)",
        "os-notification-sliver-far":
          "h-1.75 w-43/50 opacity-80 bg-(--af-os-notification-bg) rounded-b-(--af-os-notification-sliver-far-radius)",
      },
      windows: {
        "os-notification": "w-91",
        "os-notification-card": "bg-raised text-foreground-strong rounded-(--af-os-notification-win-radius) shadow-modal border border-solid border-border-muted animate-af-slide-left",
        "os-notification-header": "pt-2.5 pb-2.5 pl-3 pr-3",
        "os-notification-source": "flex-1",
        "os-notification-reply": "pt-0 pb-2 pl-4 pr-4",
        "os-notification-status": "pt-0 pb-3 pl-4 pr-4",
        "os-notification-send-icon": "size-4",
        "os-notification-close-button": "[background:none] size-7",
        "os-notification-hit": "gap-3 pl-4 pr-4 pb-3",
        "os-notification-title": "text-size-body font-semibold leading-5",
        "os-notification-body": "text-size-body leading-5 text-muted-foreground",
        "os-notification-actions": "gap-2 pl-4 pr-4 pt-0 pb-4",
        "os-notification-action":
          "px-2.5 h-control-sm rounded-(--af-os-notification-control-radius) bg-muted text-size-body font-normal border border-solid border-border hover:bg-accent-active",
        "os-notification-reply-field": "h-control-sm rounded-(--af-os-notification-control-radius) text-size-body border-b-2 border-b-border-emphasis focus-visible:border-b-primary",
        "os-notification-send-button": "size-8 rounded-(--af-os-notification-control-radius) bg-transparent text-primary-text hover:bg-accent",
      },
      linux: {
        "os-notification": "w-95",
        "os-notification-close-button": "[background:none]",
        "os-notification-card": "gap-2 p-3 bg-raised text-foreground-strong rounded-(--af-os-notification-linux-radius) shadow-menu border border-solid border-border animate-af-slide-left",
        "os-notification-hit": "gap-2.5",
        "os-notification-source": "flex-1",
        "os-notification-title": "text-size-body font-bold leading-4.5",
        "os-notification-subtitle": "text-size-body-sm font-medium leading-4.25",
        "os-notification-body": "text-size-body-sm leading-4.25 text-foreground",
        "os-notification-actions": "gap-1.5",
        "os-notification-action":
          "px-2.5 h-8.5 rounded-(--af-os-notification-linux-action-radius) bg-muted text-size-body-sm font-semibold hover:bg-accent-active",
        "os-notification-reply-field": "rounded-(--af-os-notification-mac-action-radius)",
      },
      browser: {
        "os-notification": "w-90",
        "os-notification-header": "pt-2.5 pl-3 pr-3 pb-1",
        "os-notification-close-button": "[background:none]",
        "os-notification-card": "bg-raised text-foreground-strong rounded-(--af-os-notification-browser-radius) shadow-modal border border-solid border-border animate-af-rise",
        "os-notification-hit": "gap-3 pt-1 pl-3 pr-3 pb-3",
        "os-notification-source": "flex-1",
        "os-notification-title": "text-size-body font-semibold leading-4.5",
        "os-notification-subtitle": "text-size-body-sm font-medium leading-4.25",
        "os-notification-body": "text-size-body-sm leading-4.25 text-muted-foreground",
        "os-notification-actions": "border-t border-t-border",
        "os-notification-action": "px-2.5 h-10 rounded-none bg-transparent text-info text-size-body-sm font-semibold hover:bg-accent-active",
        "os-notification-reply-field": "rounded-(--af-os-notification-mac-action-radius)",
      },
      // The phone draws these two from `osNotificationSheet`: this spec is the web and desktop pictures.
      ios: {},
      android: {},
    },
    expanded: {
      true: { "os-notification-body": "line-clamp-8" },
      false: {},
    },
    reply: {
      none: {},
      typing: {},
      sending: {},
      failed: { "os-notification-status-text": "text-destructive-text" },
    },
  },
  defaultVariants: { os: "mac", expanded: false, reply: "none" },
} as const satisfies VariantSpec;

/** The Mac's translucent material when the system has no Liquid Glass: the card's and the slivers' blur (30px) and the close button's (20px), 1.2's `blur()` written inline. */
export const osNotificationMaterial = {
  "os-notification-card": "backdrop-blur-step-7.5",
  "os-notification-close-button": "backdrop-blur-step-5",
  "os-notification-sliver": "backdrop-blur-step-7.5",
  "os-notification-sliver-far": "backdrop-blur-step-7.5",
} as const;

/** What macOS 26's Liquid Glass adds, for a Mac banner only (a banner drawn as another OS on a glass Mac stays flat): glass for the card and the slivers (its transparent edge replaces the
 *  hairline's colour), and for the close button the material without the edge (its hairline stays). What 1.2's `glass()` wrote inline. */
export const osNotificationGlass = {
  "os-notification-card": "bg-glass backdrop-glass shadow-glass border-transparent",
  "os-notification-close-button": "bg-glass backdrop-glass shadow-glass",
  "os-notification-sliver": "bg-glass backdrop-glass shadow-glass border-transparent",
  "os-notification-sliver-far": "bg-glass backdrop-glass shadow-glass border-transparent",
} as const;

/**
 * The phone's banner (iOS and Android), the same parts under `ios` and `android`: classes a React Native view takes (no reset, no `--af-os-*`: the kit writes the
 * OS's colours, radii, shadows and type sizes as styles from the theme's tokens, and the OS's own face). Adds the iOS long-press menu (`-menu`, `-menu-sheet`,
 * `-menu-row`, `-menu-text`) and Android's labels (`-action-text`).
 */
export const osNotificationSheet = {
  slots: {
    "os-notification": "w-90.25",
    "os-notification-enter": "z-1",
    "os-notification-card": "relative",
    "os-notification-header": "flex-row items-center gap-2",
    "os-notification-row": "flex-row items-start gap-3",
    "os-notification-face": "shrink-0",
    "os-notification-content": "flex-1 mobile:min-w-0 gap-px",
    "os-notification-head": "flex-row items-baseline gap-2",
    "os-notification-reply": "flex-row items-center gap-1.5",
    "os-notification-actions": "flex-row gap-6 pt-1",
    "os-notification-status": "flex-row items-center gap-1.5",
    "os-notification-stack": "items-center -mt-px",
    "os-notification-chevron-icon": "size-4.5",
    "os-notification-menu-icon": "size-4.5",
    "os-notification-send-icon": "size-3.75",
    "os-notification-spinner": "size-3.5",
    "os-notification-small-icon": "items-center justify-center size-5 rounded-circle bg-primary",
    "os-notification-source": "flex-1 text-size-caption text-muted-foreground",
    "os-notification-subtitle": "relative text-size-step-3.75 leading-5",
    "os-notification-hit": "relative",
    "os-notification-badge": "absolute -right-1 -bottom-1 items-center justify-center size-4.25 rounded-step-1.25 bg-primary border-choice border-raised",
    "os-notification-app-icon": "items-center justify-center mt-px size-9.5 rounded-step-2.25 bg-primary",
    "os-notification-mark": "text-primary-foreground font-heading font-black text-size-step-2.5 leading-2.5",
    "os-notification-badge-mark": "text-primary-foreground font-heading font-black text-size-step-2.25 leading-2.25",
    "os-notification-app-icon-mark": "text-primary-foreground font-heading font-black text-size-step-4.5 leading-4.5",
    "os-notification-title": "flex-1 text-size-step-3.75 leading-5",
    "os-notification-time": "shrink-0 tabular-nums text-size-step-3.25 text-muted-foreground",
    "os-notification-body": "relative leading-5",
    "os-notification-lead": "text-muted-foreground",
    "os-notification-small": "mt-0.5 text-muted-foreground",
    "os-notification-action": "items-center justify-center h-9 rounded-step-1.75 bg-transparent disabled:opacity-disabled",
    "os-notification-action-text": "text-size-body-sm text-primary-text",
    "os-notification-reply-field": "flex-1 text-foreground-strong focus-visible:border-border-strong disabled:opacity-muted",
    "os-notification-send-button": "items-center justify-center rounded-circle disabled:opacity-disabled",
    "os-notification-status-icon": "size-3.5 text-destructive-text",
    "os-notification-status-text": "shrink text-size-caption text-muted-foreground",
    "os-notification-menu": "w-62.5 self-end mt-2",
    "os-notification-menu-sheet": "overflow-hidden rounded-step-3.5",
    "os-notification-menu-row": "flex-row items-center justify-between h-target-min px-4 border-b-fine border-b-border-muted active:bg-accent-active",
    "os-notification-menu-row-last": "border-b-0",
    "os-notification-menu-text": "relative shrink text-size-step-4.25",
    "os-notification-sliver": "h-2.25 w-93/100 border border-t-0 border-border",
    "os-notification-sliver-far": "h-1.75 w-43/50 opacity-80 border border-t-0 border-border",
  },
  variants: {
    os: {
      ios: {
        "os-notification-card": "px-3.5 py-3 gap-2.5 rounded-step-6",
        "os-notification-hit": "flex-row items-start gap-2.5",
        "os-notification-face": "mt-px",
        "os-notification-body": "text-size-step-3.75",
        "os-notification-small": "text-size-step-3.25",
        "os-notification-reply-field": "h-9 px-3.5 rounded-step-4.5 text-size-step-3.75 bg-card border border-border-muted",
        "os-notification-send-button": "size-9 bg-primary",
      },
      android: {
        "os-notification-card": "p-4 gap-2 rounded-step-6 bg-raised",
        "os-notification-hit": "mobile:flex-col items-stretch gap-2",
        "os-notification-title": "text-foreground-strong",
        "os-notification-body": "text-size-step-3.5 text-muted-foreground",
        "os-notification-small": "text-size-step-3",
        "os-notification-reply-field": "h-10 px-4 rounded-step-5 text-size-body-sm bg-accent-active",
        "os-notification-send-button": "size-10 bg-transparent",
        "os-notification-send-icon": "size-5",
      },
    },
    reply: {
      none: {},
      typing: {},
      sending: {},
      failed: { "os-notification-status-text": "text-destructive-text" },
    },
  },
  defaultVariants: { os: "ios", reply: "none" },
} as const satisfies VariantSpec;
