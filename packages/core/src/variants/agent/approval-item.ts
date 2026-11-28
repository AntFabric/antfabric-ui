import type { VariantSpec } from "../../variants";

/**
 * ApprovalItem (2.0, a pattern): one decision routed to a person, from an agent, a plugin or a ticket. Its parts are its own `data-slot`s, composed
 * with the kit's Tag (the source and the outcome) and Button (Reject, Approve, Answer, Retry); drawn from 1.2's recipe, class for class.
 * `approvalItemPhone` is the phone's own geometry over the same slots.
 *
 * - `approval-item`: the card. A white card with a hairline and the card radius, 12 inside and 8 between its rows.
 * - `approval-item-head`: the row of the source's Tag, the `approval-item-reference` (the source's own id, mono, muted), the spacer, the `approval-item-time` (faint) and,
 *   while it needs this person, the coral `approval-item-dot` (coral means it needs you).
 * - `approval-item-subject`: what is asked (body, semibold, strong). `approval-item-context`: why (body-small, muted), clamped to two lines until `expanded`;
 *   `approval-item-more`: the underlined "Show more" under a long one.
 * - `approval-item-meta`: the amount (`approval-item-amount`, body-small semibold) and who asked (`approval-item-from`), wrapping. `approval-item-note`: the identity check's warning.
 * - `approval-item-actions`: the buttons, at the end, 4 below the rows. `approval-item-outcome`: who decided, in place of the buttons; it takes focus when the
 *   decision removes the button that was pressed.
 */
const reset = "appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] [font-style:inherit] [text-align:inherit] cursor-pointer";
const text = "block box-border m-0 min-w-0 wrap-anywhere";

export const approvalItemSpec = {
  slots: {
    "approval-item": "flex flex-col box-border min-w-0 relative self-stretch gap-2 p-3 rounded-card border border-solid border-border bg-card font-sans",
    "approval-item-head": "flex flex-row items-center box-border min-w-0 relative gap-1.5",
    "approval-item-reference": `${text} font-mono text-caption text-muted-foreground font-normal`,
    "approval-item-spacer": "flex-1",
    "approval-item-time": `${text} whitespace-nowrap text-caption text-foreground-faint font-normal`,
    "approval-item-dot": "flex-none size-dot-default rounded-circle bg-primary",
    "approval-item-subject": `${text} text-body font-semibold text-foreground-strong`,
    "approval-item-context": `${text} text-body-sm text-muted-foreground font-normal`,
    "approval-item-more": `block flex-col box-border min-w-0 relative wrap-anywhere ${reset} self-start underline text-caption text-muted-foreground font-normal`,
    "approval-item-meta": "flex flex-row flex-wrap items-center box-border min-w-0 relative gap-1.5",
    "approval-item-amount": `${text} text-body-sm font-semibold text-foreground-strong`,
    "approval-item-from": `${text} text-caption text-foreground-subtle font-normal`,
    "approval-item-note": `${text} text-caption text-muted-foreground font-normal`,
    "approval-item-actions": "flex flex-row items-center justify-end box-border min-w-0 relative gap-2 pt-1",
    "approval-item-outcome": `${text} [outline:none] text-caption text-muted-foreground font-normal`,
  },
  variants: {
    expanded: {
      true: {},
      false: { "approval-item-context": "line-clamp-2" },
    },
  },
  defaultVariants: { expanded: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: a view is a column that is already `flex` and `border-box`, so a row says only what 1.2's phone parts said (a 44pt target under Show more, the
 * baseline-aligned meta, a button's share of the actions row), and its texts carry their own type.
 */
export const approvalItemPhone = {
  slots: {
    "approval-item": "self-stretch gap-2 p-3 rounded-card border border-border bg-card",
    "approval-item-head": "flex-row flex-wrap items-center gap-1.5",
    "approval-item-reference": "font-mono text-caption text-muted-foreground font-normal",
    "approval-item-spacer": "flex-1",
    "approval-item-time": "ms-auto text-caption text-foreground-faint font-normal",
    "approval-item-dot": "size-dot-default rounded-circle bg-primary",
    "approval-item-subject": "text-body font-semibold text-foreground-strong",
    "approval-item-context": "text-body-sm text-muted-foreground font-normal",
    "approval-item-more": "self-start justify-center min-h-target-min underline text-caption text-muted-foreground font-normal",
    "approval-item-meta": "flex-row flex-wrap items-baseline gap-1.5",
    "approval-item-amount": "text-body-sm font-semibold text-foreground-strong",
    "approval-item-from": "text-caption text-foreground-subtle font-normal",
    "approval-item-note": "text-caption text-muted-foreground font-normal",
    "approval-item-actions": "flex-row gap-2 pt-1",
    "approval-item-action": "flex-1",
    "approval-item-outcome": "text-caption text-muted-foreground font-normal",
  },
} as const satisfies VariantSpec;
