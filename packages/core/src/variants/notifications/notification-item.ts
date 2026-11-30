import type { VariantSpec } from "../../variants";

/**
 * NotificationItem (2.0, a pattern): a row of the notification list. The Approve and Decline buttons are the kit's Button and the sender's face is
 * the kit's Avatar, each keeping its own `data-slot`; every other part is the row's own.
 *
 * - `notification-item`: the row, a card (the unread wash while `read` is false) closed off by a hairline at its bottom edge.
 * - `notification-item-hit`: the button that opens it, holding the leading face or tile, the `-text` column (`-title`, `-body` with its `-lead`) and the
 *   `-meta` column (`-time`, the unread `-dot`). `-kind-badge` is the small badge on the face's corner, `-tile` and `-tile-icon` the glyph squircle for an
 *   event with no sender. `read` greys the ink of each (the badge and tile go to the muted fill).
 * - `notification-item-face` is the avatar's wrapper that carries the badge (`-kind-badge`, with its `-kind-icon`); `notification-item-approval` the Approve and Decline row under the text, and
 * - `notification-item-decided` (with `-decided-icon` and `-decided-text`): the outcome line, tinted by `approval` (approved, declined, expired), fading in.
 * - Web and desktop: `notification-item-actions`, the hover bar holding the `notification-item-row-action` buttons (Mark as read, Clear).
 *
 * `notificationItemSheet` is the phone's: the row's sides are the pane gutter, the pressed row takes the hover wash, the text parts carry the weight a phone
 * `Text` needs, and it has swipe actions (`notification-item-swipe-action`, `-swipe-danger`, `-swipe-icon`, `-swipe-label`) in place of the hover bar.
 * Chosen from existing tokens, nothing new (the badge's 6px corner is `rounded-step-1.5`, a structural utility).
 */
export const notificationItemSpec = {
  slots: {
    "notification-item": "flex flex-col box-border min-w-0 relative overflow-hidden bg-card border-b border-b-border font-sans",
    "notification-item-hit":
      "flex flex-row items-center box-border min-w-0 relative appearance-none border-0 border-solid border-transparent not-data-[af-force~=hover]:[background:none] m-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left rtl:text-right no-underline cursor-pointer " +
      "w-full pt-3.5 pb-3.5 pl-4 pr-4 gap-3 transition-wash hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
    "notification-item-face": "flex flex-col box-border min-w-0 relative shrink-0 self-start mt-0.5",
    "notification-item-kind-badge":
      "flex flex-col box-border min-w-0 absolute -end-1 -bottom-1 items-center justify-center size-4.5 rounded-step-1.5 border-2 border-solid border-card bg-primary text-primary-foreground",
    "notification-item-kind-icon": "block shrink-0 size-2.5",
    "notification-item-tile": "flex flex-col box-border min-w-0 relative shrink-0 self-start mt-0.5 items-center justify-center size-8 rounded-control bg-primary-soft-hover text-primary",
    "notification-item-tile-icon": "block shrink-0 size-icon-default",
    "notification-item-text": "flex flex-col box-border min-w-0 relative flex-1 gap-0.75",
    "notification-item-title": "block box-border m-0 min-w-0 wrap-anywhere truncate text-body font-medium text-foreground-strong",
    "notification-item-body": "box-border m-0 min-w-0 wrap-anywhere line-clamp-2 text-body-sm text-muted-foreground",
    "notification-item-lead": "font-medium",
    "notification-item-meta": "flex flex-col box-border min-w-0 relative shrink-0 self-start items-end pt-0.5 gap-1.75",
    "notification-item-time": "block box-border m-0 min-w-0 wrap-anywhere leading-4 tabular-nums whitespace-nowrap text-size-caption font-medium text-foreground-faint",
    "notification-item-dot": "size-dot-default rounded-pill bg-primary",
    "notification-item-approval": "flex flex-row items-center box-border min-w-0 relative gap-1.5 -mt-1.5 ps-avatar-text-4 pe-4 pb-3.5",
    "notification-item-decided": "flex flex-row items-center box-border min-w-0 relative gap-1.5 -mt-2 ps-avatar-text-4 pe-4 pb-3.5 [outline:none] animate-af-fade",
    "notification-item-decided-icon": "block shrink-0 size-icon-md",
    "notification-item-decided-text": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption font-medium",
    "notification-item-actions": "flex flex-row items-center box-border min-w-0 absolute end-2 float-center-y gap-1 p-0.5 rounded-control bg-raised shadow-hairline animate-af-fade",
    "notification-item-row-action":
      "appearance-none m-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer whitespace-nowrap " +
      "flex flex-col box-border min-w-0 relative pt-0.75 pb-0.75 pl-1.75 pr-1.75 min-h-target-min rounded-control border border-solid border-border bg-raised text-muted-foreground text-size-micro hover:bg-accent hover:text-foreground-strong focus-visible:shadow-focus",
  },
  variants: {
    read: {
      true: {
        "notification-item-kind-badge": "bg-muted text-muted-foreground",
        "notification-item-tile": "bg-muted text-muted-foreground",
        "notification-item-title": "text-muted-foreground",
        "notification-item-body": "text-foreground-faint",
      },
      false: { "notification-item": "bg-unread" },
    },
    approval: {
      "": {},
      pending: {},
      approving: {},
      approved: { "notification-item-decided": "text-success" },
      declined: { "notification-item-decided": "text-muted-foreground" },
      expired: { "notification-item-decided": "text-foreground-faint" },
    },
  },
  defaultVariants: { read: false, approval: "" },
} as const satisfies VariantSpec;

/** The phone's row: gutters at its sides, a pressed wash, swipe actions behind it. */
export const notificationItemSheet = {
  slots: {
    "notification-item": "overflow-hidden bg-card border-b border-b-border font-sans",
    "notification-item-hit": "flex-row items-center py-3 px-gutter-pane gap-3 active:bg-accent",
    "notification-item-face": "shrink-0 self-start mt-0.5",
    "notification-item-kind-badge": "absolute -right-1 -bottom-1 items-center justify-center size-4.5 rounded-step-1.5 border-2 border-card bg-primary text-primary-foreground",
    "notification-item-tile": "items-center justify-center self-start mt-0.5 size-8 rounded-control bg-primary-soft-hover text-primary",
    "notification-item-tile-icon": "size-icon-default",
    "notification-item-text": "flex-1 mobile:min-w-0 gap-0.75",
    "notification-item-title": "text-body font-medium text-foreground-strong",
    "notification-item-body": "text-body-sm font-normal text-muted-foreground",
    "notification-item-lead": "font-medium",
    "notification-item-meta": "shrink-0 self-start items-end pt-0.5 gap-1.75",
    "notification-item-time": "tabular-nums text-caption font-medium text-foreground-faint",
    "notification-item-dot": "size-dot-default rounded-pill bg-primary",
    "notification-item-approval": "flex-row items-center gap-1.5 -mt-1.5 ps-avatar-text-3 pr-4 pb-3.5",
    "notification-item-decided": "flex-row items-center gap-1.5 -mt-2 ps-avatar-text-3 pr-4 pb-3.5",
    "notification-item-swipe": "absolute top-0 right-0 bottom-0 flex-row",
    "notification-item-decided-icon": "size-icon-md",
    "notification-item-decided-text": "text-size-caption font-medium shrink",
    "notification-item-swipe-action": "w-19 items-center justify-center gap-1 bg-inverse text-inverse-foreground active:opacity-80",
    "notification-item-swipe-danger": "w-19 items-center justify-center gap-1 bg-destructive text-destructive-foreground active:bg-destructive-hover",
    "notification-item-swipe-icon": "size-icon-default",
    "notification-item-swipe-label": "text-size-caption font-semibold",
  },
  variants: {
    read: {
      true: {
        "notification-item-kind-badge": "bg-muted text-muted-foreground",
        "notification-item-tile": "bg-muted text-muted-foreground",
        "notification-item-title": "text-muted-foreground",
        "notification-item-body": "text-foreground-faint",
      },
      false: { "notification-item": "bg-unread" },
    },
    approval: {
      "": {},
      pending: {},
      approving: {},
      approved: { "notification-item-decided": "text-success" },
      declined: { "notification-item-decided": "text-muted-foreground" },
      expired: { "notification-item-decided": "text-foreground-faint" },
    },
  },
  defaultVariants: { read: false, approval: "" },
} as const satisfies VariantSpec;
