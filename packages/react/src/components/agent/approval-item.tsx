import { useEffect, useId, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { approvalItemSpec, defineVariants, useControllable, useStrings, type Approval, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/announce";
import { useFocusHandoff } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Tag } from "../display/tag";

const approvalItem = defineVariants(approvalItemSpec, { merge: cn });

/** `expired` is a request nobody decided in time; `failed` is a decision that could not be committed (a retry is offered). */
export type ApprovalItemStatus = NonNullable<Approval["status"]> | "expired" | "failed";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ApprovalItemSlot = Exclude<keyof typeof approvalItemSpec.slots, "approval-item">;

export interface ApprovalItemProps extends Omit<Approval, "key" | "status">, Omit<ComponentProps<"article">, "children" | "title"> {
  /** The tag's words: "Agent", "Purchase orders", "Jira". Empty draws no tag. */
  source?: string;
  /** An agent proposed it: the tag takes the brand tone. */
  agent?: boolean;
  /** The source's own id, drawn beside the tag: "PO-4821", "PROJ-217". */
  reference?: string;
  /** What is being asked, in a line. */
  subject: string;
  /** Why it is asked: what the agent drafted, what the ticket says. */
  context?: string;
  /** The amount at stake, written as the source writes it. */
  amount?: string;
  /** Who asked: the agent's or the person's name. */
  requestedBy?: string;
  /** When it was asked, already formatted. */
  time?: string;
  /** pending: waiting on this person. question: an agent asked something instead. approved and rejected: decided. expired: nobody decided in time. failed: the decision could not be committed: Retry. */
  status?: ApprovalItemStatus;
  /** Who decided, when it is decided. */
  decidedBy?: string;
  /** Pending: deciding asks the person to confirm it is them. Decided: the decision was confirmed that way. */
  verify?: boolean;
  /** A decision is on its way: the actions lock and Approve spins. The card is `aria-busy`. */
  deciding?: boolean;
  /** The context is shown in full instead of clamped to two lines. A button under a long context flips it. */
  expanded?: boolean;
  /** Called with `expanded` as the press on Show more / Show less leaves it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Retry was pressed on a failed decision: the app commits it again. */
  onRetry?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onAnswer?: () => void;
  /** Classes over the card, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<ApprovalItemSlot, string>>;
  /** This item's built-in text (the outcome words, "Needs you", Approve, Reject and Answer) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["approval-item"]>;
  style?: CSSProperties;
}

/**
 * Names the button inside it "Approve: Send renewal proposal", so a list of buttons says which one is which: the name starts with the
 * visible word, as WCAG 2.5.3 asks. Button names itself from its label, so the longer name is set on the button it draws.
 */
function Named({ name, children }: { name: string; children: ReactNode }) {
  const holder = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    holder.current?.querySelector("button")?.setAttribute("aria-label", name);
  });
  return (
    <span ref={holder} style={{ display: "contents" }}>
      {children}
    </span>
  );
}

/** About two lines of context at the card's width: past it, the context may be hiding something and offers Show more. */
const LONG_CONTEXT = 120;

/**
 * One decision routed to a person, from an agent, a plugin or an external ticket: what is asked, what is at stake, who asked, and Reject or Approve, or
 * Answer when an agent asked a question instead. Decided, it says who decided and whether they confirmed it was them. `approvalItemSpec` draws it,
 * composed from the kit's Tag and Button.
 *
 *   <ApprovalItem subject="Send renewal proposal to Acme Corp" status="pending" onApprove={…} onReject={…} />
 */
export function ApprovalItem({
  source = "",
  agent = false,
  reference = "",
  subject,
  context = "",
  amount = "",
  requestedBy = "",
  time = "",
  status = "pending",
  decidedBy = "",
  verify = false,
  deciding = false,
  expanded,
  onExpandedChange,
  onRetry,
  onApprove,
  onReject,
  onAnswer,
  classNames,
  className,
  strings,
  style,
  ...props
}: ApprovalItemProps) {
  const s = useStrings("approval-item", strings);
  const [more = false, setMore] = useControllable(expanded, onExpandedChange);
  const c = mergeSlots(approvalItem({ expanded: more }), classNames, "approval-item");
  const contextId = useId();
  const open = status === "pending" || status === "question";
  const decided = status === "approved" || status === "rejected";
  const closed = decided || status === "expired" || status === "failed";
  const outcomeLabel = status === "approved" ? s("approved") : status === "rejected" ? s("rejected") : status === "expired" ? s("expired") : s("failed");
  const outcomeText = `${decided && decidedBy ? s("decidedBy", { outcome: outcomeLabel, name: decidedBy }) : outcomeLabel}${decided && verify ? s("verified") : ""}`;
  // Deciding unmounts the button that was pressed: focus goes to the outcome, and the outcome is said, since nothing else changes for a reader.
  // Only for a decision made here: a card that arrives already decided does not take focus.
  const everOpen = useRef(open);
  if (open) everOpen.current = true;
  const outcome = useFocusHandoff<HTMLSpanElement>(closed && everOpen.current);
  const was = useRef(status);
  useEffect(() => {
    if (was.current !== status && closed) announce(s("announced", { subject, outcome: outcomeText }), status === "failed" ? "assertive" : "polite");
    was.current = status;
    // Said when the status changes, not as its words are retyped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
  return (
    <article aria-label={subject} aria-busy={deciding || undefined} data-slot="approval-item" {...props} className={cn(c.root, className)} style={style}>
      <div data-slot="approval-item-head" className={c.head}>
        {source && (
          <Tag size="sm" tone={agent ? "brand" : "neutral"}>
            {source}
          </Tag>
        )}
        {reference && (
          <span data-slot="approval-item-reference" className={c.reference}>
            {reference}
          </span>
        )}
        {status === "question" && (
          <Tag size="sm" tone="warning">
            {s("question")}
          </Tag>
        )}
        {closed && (
          <Tag size="sm" tone={status === "approved" ? "success" : status === "expired" ? "neutral" : "danger"}>
            {outcomeLabel}
          </Tag>
        )}
        <span data-slot="approval-item-spacer" className={c.spacer} />
        {time && (
          <span data-slot="approval-item-time" className={c.time}>
            {time}
          </span>
        )}
        {open && <span aria-label={s("needsYou")} role="img" data-slot="approval-item-dot" className={c.dot} />}
      </div>
      <span data-slot="approval-item-subject" className={c.subject}>
        {subject}
      </span>
      {context && (
        <span id={contextId} data-slot="approval-item-context" className={c.context}>
          {context}
        </span>
      )}
      {context.length > LONG_CONTEXT && (
        <button type="button" data-slot="approval-item-more" aria-expanded={more} aria-controls={contextId} onClick={() => setMore(!more)} className={c.more}>
          {more ? s("showLess") : s("showMore")}
        </button>
      )}
      {(amount || requestedBy) && (
        <div data-slot="approval-item-meta" className={c.meta}>
          {amount && (
            <span data-slot="approval-item-amount" className={c.amount}>
              {amount}
            </span>
          )}
          {requestedBy && (
            <span data-slot="approval-item-from" className={c.from}>
              {s.parts("from", { name: requestedBy })}
            </span>
          )}
        </div>
      )}
      {status === "pending" && verify && (
        <span data-slot="approval-item-note" className={c.note}>
          {s("verifyNote")}
        </span>
      )}
      {open && (
        <div data-slot="approval-item-actions" className={c.actions}>
          {status === "question" ? (
            <Named name={s("answerSubject", { subject })}>
              <Button variant="primary" size="sm" onClick={() => onAnswer?.()}>{s("answer")}</Button>
            </Named>
          ) : (
            <>
              <Named name={s("rejectSubject", { subject })}>
                <Button variant="secondary" size="sm" disabled={deciding} onClick={() => onReject?.()}>{s("reject")}</Button>
              </Named>
              <Named name={s("approveSubject", { subject })}>
                <Button variant="primary" size="sm" loading={deciding} onClick={() => onApprove?.()}>{verify ? <Icon name="fingerprint" /> : null}{s("approve")}</Button>
              </Named>
            </>
          )}
        </div>
      )}
      {status === "failed" && (
        <div data-slot="approval-item-actions" className={c.actions}>
          <Named name={s("retrySubject", { subject })}>
            <Button variant="secondary" size="sm" onClick={() => onRetry?.()}><Icon name="rotate-ccw" />{s("retry")}</Button>
          </Named>
        </div>
      )}
      {closed && (
        <span ref={outcome} tabIndex={-1} data-slot="approval-item-outcome" className={c.outcome}>
          {outcomeText}
        </span>
      )}
    </article>
  );
}
