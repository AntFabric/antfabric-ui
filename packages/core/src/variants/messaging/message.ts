import type { VariantSpec } from "../../variants";

/**
 * Message: one message in a channel, thread or DM. Drawn from 1.2's recipe, class for class. The avatar, the reaction pills, the attachment cards, the thread
 * summary and the actions bar are their own components inside it.
 *
 * - `message`: the row. The wash is a chain, weakest first, as in 1.2: `hovered` (the pointer, focus inside, a long press or the prop), `unread`,
 *   `mentionsYou`, `highlighted`; a row that mentions you also has a 2px coral edge down its leading side, the row you were brought to a 3px one.
 *   `status="sending"` dims it. `compact` is a continuation: 1px over instead of 8.
 * - `message-gutter`: the avatar's column, as wide as the avatar (`avatarSize`); `message-gutter-time` is a compact row's hover time in it.
 * - `message-author`, `message-ai-tag`, `message-ai-text`, `message-time`, `message-pinned` and `message-pin-icon`: the line above the words.
 *   `message-author-press` and `message-avatar-press` are the buttons a product's `onAuthorPress` or `authorCard` makes of the name and the face.
 * - `message-forwarded` and `message-forwarded-icon`: the "Forwarded from" line over the words.
 * - `message-body`: the plain words; `message-link` a link in them; `message-edited` "(edited)"; `message-caret` the mark of a reply still arriving;
 *   `message-content`: the rich body a product passes as children, under the words; `message-tombstone`: a deleted message.
 * - `message-status-line`, `message-status-icon`, `message-status-sep` and `message-action`: "Sending…", "Couldn't send · Retry · Delete", "Not sent".
 *
 * The aiText's 0.06em tracking and the first line's tracking-free leading have no role, so the kit writes the tracking inline. The phone draws its own
 * geometry and type (`messagePhone`), over the same slots.
 */
const reset =
  "appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";

/** The reset again for the Retry and Delete buttons, whose weight is their own (semibold). */
const actionReset =
  "appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 [font-family:inherit] text-size-inherit [font-style:inherit] leading-[inherit] text-inherit [text-align:inherit] no-underline cursor-pointer";

export const messageSpec = {
  slots: {
    message: "flex flex-row items-start box-border min-w-0 relative w-full pr-4.5 pb-0.5 pl-4.5 gap-2.5 font-sans transition-row-wash",
    "message-gutter": "flex flex-col box-border min-w-0 relative shrink-0 items-end",
    "message-gutter-time": "block box-border m-0 min-w-0 wrap-anywhere pe-1 whitespace-nowrap select-none text-size-micro leading-5 desktop:leading-5.25 text-foreground-faint",
    "message-author": "block box-border m-0 min-w-0 wrap-anywhere truncate shrink text-body font-bold text-foreground-strong",
    "message-ai-tag": "flex flex-col box-border min-w-0 relative self-center h-4 px-1.25 justify-center shrink-0 rounded-tag bg-primary-soft border border-solid border-primary-border",
    "message-ai-text": "block box-border m-0 min-w-0 wrap-anywhere text-size-cap-sm leading-none font-bold text-primary-soft-foreground",
    "message-time": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap shrink-0 tabular-nums text-size-micro text-foreground-faint",
    "message-pinned": "flex flex-row items-center box-border min-w-0 relative self-center gap-0.75 shrink-0 text-size-micro text-link",
    "message-pin-icon": "block shrink-0 size-icon-sm",
    "message-author-press": `${reset} rounded-tag min-w-0 shrink text-start hover:underline focus-visible:shadow-focus`,
    "message-avatar-press": `${reset} flex flex-col box-border relative shrink-0 rounded-circle focus-visible:shadow-focus`,
    "message-forwarded": "flex flex-row items-center box-border min-w-0 relative gap-1 text-caption text-foreground-faint",
    "message-forwarded-icon": "block shrink-0 size-icon-sm",
    "message-body": "block box-border m-0 min-w-0 wrap-anywhere max-w-full whitespace-pre-wrap text-body text-foreground",
    "message-link": "text-link underline underline-offset-2 hover:text-primary-text focus-visible:shadow-focus rounded-tag",
    "message-edited": "ms-1.25 whitespace-nowrap text-size-micro text-foreground-faint",
    "message-caret": "inline-block align-text-bottom ms-0.5 w-0.5 h-4 bg-primary",
    "message-content": "flex flex-col box-border min-w-0 relative max-w-full gap-1 text-body text-foreground",
    "message-tombstone": "block box-border m-0 min-w-0 wrap-anywhere italic text-body text-foreground-faint",
    "message-status-line": "flex flex-row items-center box-border min-w-0 relative flex-wrap gap-1 text-caption text-foreground-faint",
    "message-status-icon": "block shrink-0 size-icon-sm",
    "message-status-sep": "block box-border m-0 min-w-0 wrap-anywhere opacity-muted",
    "message-action": `${actionReset} flex flex-col box-border min-w-0 relative underline underline-offset-2 font-semibold rounded-tag px-0.5 hover:text-foreground-strong focus-visible:shadow-focus aria-busy:cursor-progress`,
  },
  variants: {
    compact: {
      true: { message: "pt-px" },
      false: { message: "pt-2" },
    },
    avatarSize: {
      xs: { "message-gutter": "w-avatar-xs" },
      sm: { "message-gutter": "w-avatar-sm" },
      md: { "message-gutter": "w-avatar-md" },
      lg: { "message-gutter": "w-avatar-lg" },
      xl: { "message-gutter": "w-avatar-xl" },
    },
    hovered: {
      true: { message: "bg-accent" },
      false: {},
    },
    unread: {
      true: { message: "bg-unread" },
      false: {},
    },
    mentionsYou: {
      true: { message: "bg-primary-soft" },
      false: {},
    },
    highlighted: {
      true: { message: "bg-primary-soft inset-edge-bar" },
      false: {},
    },
    status: {
      sent: {},
      sending: { message: "opacity-pending" },
      failed: { "message-status-line": "text-destructive-text font-medium" },
      queued: { "message-body": "text-muted-foreground", "message-status-line": "text-warning font-medium" },
      deleted: {},
    },
    agent: {
      true: { "message-author": "text-primary-soft-foreground" },
      false: {},
    },
  },
  compoundVariants: [
    { when: { unread: true, hovered: true }, class: { message: "bg-primary-soft" } },
    { when: { mentionsYou: true, hovered: true, highlighted: false }, class: { message: "bg-primary-soft-hover" } },
    { when: { mentionsYou: true, highlighted: false }, class: { message: "inset-edge-mention" } },
  ],
  defaultVariants: { compact: false, avatarSize: "md", hovered: false, unread: false, mentionsYou: false, highlighted: false, status: "sent", agent: false },
} as const satisfies VariantSpec;

/**
 * What the phone draws (`defineVariants(messagePhone, { merge: nativeClasses })`), over the same slots: a row with the pane gutter at its sides and 8 under
 * it (no hover, no bar: the long-press sheet), bigger type and icons, regular weights, and no gutter time or "Pinned" word. The type is on each `Text`
 * (`splitType`); a status line's ink goes to its words and its icon.
 */
export const messagePhone = {
  slots: {
    message: "flex-row items-start w-full mobile:min-w-0 pb-2 gap-2 px-gutter-pane",
    "message-gutter": "shrink-0 items-end",
    "message-author": "shrink font-sans font-bold text-size-body text-foreground-strong",
    "message-ai-tag": "self-center h-4 px-1.25 justify-center shrink-0 rounded-tag bg-primary-soft border border-primary-border",
    "message-ai-text": "font-sans font-bold text-size-cap-sm leading-2.5 text-primary-soft-foreground",
    "message-time": "shrink-0 font-sans font-normal text-size-caption text-foreground-faint",
    "message-pinned": "flex-row items-center self-center gap-0.75 shrink-0",
    "message-pin-icon": "size-icon-sm",
    "message-author-press": "rounded-tag shrink min-w-0",
    "message-forwarded": "flex-row items-center gap-1 font-sans font-normal text-size-body-sm text-foreground-faint",
    "message-forwarded-icon": "size-icon-md",
    "message-body": "max-w-full font-sans font-normal text-body text-foreground",
    "message-link": "underline text-link",
    "message-edited": "font-sans font-normal text-size-micro text-foreground-faint",
    "message-caret": "ms-0.5 w-0.5 h-4 bg-primary",
    "message-content": "mobile:min-w-0 gap-1 max-w-full",
    "message-tombstone": "font-sans font-normal italic text-body text-foreground-faint",
    "message-status-line": "flex-row items-center flex-wrap gap-1 font-sans font-normal text-size-body-sm leading-5 text-foreground-faint",
    "message-status-icon": "size-icon-md",
    "message-status-sep": "leading-5 opacity-muted",
    "message-action": "justify-center min-h-target-min px-1.5 rounded-tag active:opacity-60",
    "message-action-text": "underline font-sans font-semibold text-size-body-sm leading-5",
  },
  variants: {
    compact: {
      true: { message: "pt-0" },
      false: { message: "pt-2" },
    },
    avatarSize: {
      xs: { "message-gutter": "w-avatar-xs" },
      sm: { "message-gutter": "w-avatar-sm" },
      md: { "message-gutter": "w-avatar-md" },
      lg: { "message-gutter": "w-avatar-lg" },
      xl: { "message-gutter": "w-avatar-xl" },
    },
    unread: {
      true: { message: "bg-unread" },
      false: {},
    },
    mentionsYou: {
      true: { message: "bg-primary-soft" },
      false: {},
    },
    highlighted: {
      true: { message: "bg-primary-soft" },
      false: {},
    },
    status: {
      sent: {},
      sending: { message: "opacity-pending" },
      failed: { "message-status-line": "text-destructive-text font-medium" },
      queued: { "message-body": "text-muted-foreground", "message-status-line": "text-warning font-medium" },
      deleted: {},
    },
    agent: {
      true: { "message-author": "text-primary-soft-foreground" },
      false: {},
    },
  },
  defaultVariants: { compact: false, avatarSize: "md", unread: false, mentionsYou: false, highlighted: false, status: "sent", agent: false },
} as const satisfies VariantSpec;
