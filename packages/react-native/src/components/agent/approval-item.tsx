import { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { approvalItemPhone, defineVariants, useControllable, useStrings, type Approval, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { Button } from "../actions/button";
import { stretch } from "../../lib/layout";
import { Tag } from "../display/tag";

/** The phone's own geometry (`approvalItemPhone`), over the web's slots, through Uniwind. */
const approvalItem = defineVariants(approvalItemPhone, { merge: nativeClasses });

/** `expired` is a request nobody decided in time; `failed` is a decision that could not be committed (a retry is offered). */
export type ApprovalItemStatus = NonNullable<Approval["status"]> | "expired" | "failed";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ApprovalItemSlot = Exclude<keyof typeof approvalItemPhone.slots, "approval-item">;

export interface ApprovalItemProps extends Omit<Approval, "key" | "status">, RootProps {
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
  /** A decision is on its way: the actions lock and Approve spins, and they report themselves busy. */
  deciding?: boolean;
  /** The context is shown in full instead of clamped to two lines. A button under a long context flips it. */
  expanded?: boolean;
  /** Called with `expanded` as the tap on Show more / Show less leaves it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Retry was tapped on a failed decision: the app commits it again. */
  onRetry?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onAnswer?: () => void;
  /** Classes over the card, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ApprovalItemSlot, string>>;
  /** This item's built-in text (the outcome words, "Needs you", Approve, Reject and Answer) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["approval-item"]>;
  style?: ViewStyle;
}

/** About two lines of context at the card's width: past it, the context may be hiding something and offers Show more. */
const LONG_CONTEXT = 120;

/**
 * One stop for a screen reader named "Approve: Send renewal proposal", so a list of buttons says which is which (the name starts with the
 * visible word). The button inside is hidden from the reader and still takes a touch; the stop runs the same press by its own action.
 */
function Named({ name, onPress, disabled = false, busy = false, className, children }: { name: string; onPress: () => void; disabled?: boolean; busy?: boolean; className: string; children: ReactNode }) {
  return (
    <View
      {...slotProps("approval-item-action")}
      accessible
      // On the web a role of button draws a <button>, which cannot hold the Button inside.
      accessibilityRole={Platform.OS === "web" ? undefined : "button"}
      accessibilityLabel={name}
      accessibilityState={{ disabled, busy }}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={() => !disabled && onPress()}
      className={className}
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {children}
      </View>
    </View>
  );
}

/**
 * One decision routed to a person, from an agent, a plugin or an external ticket. The phone's actions share the row equally (Reject beside Approve, each
 * one stop for a screen reader named with the subject). `approvalItemPhone` draws it through Uniwind, composed from the kit's Tag and Button.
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
  testID,
  ...rest
}: ApprovalItemProps) {
  const str = useStrings("approval-item", strings);
  const [more = false, setMore] = useControllable(expanded, onExpandedChange);
  const c = mergeSlots(approvalItem(), classNames, "approval-item");
  const open = status === "pending" || status === "question";
  const decided = status === "approved" || status === "rejected";
  const closed = decided || status === "expired" || status === "failed";
  const outcomeLabel = status === "approved" ? str("approved") : status === "rejected" ? str("rejected") : status === "expired" ? str("expired") : str("failed");
  const outcomeText = `${decided && decidedBy ? str("decidedBy", { outcome: outcomeLabel, name: decidedBy }) : outcomeLabel}${decided && verify ? str("verified") : ""}`;
  // Deciding takes the buttons away: the outcome is said (iOS has no live regions) and the screen reader's focus goes to it.
  const outcome = useRef<Text>(null);
  const was = useRef(status);
  useEffect(() => {
    if (was.current !== status && closed) {
      announce(str("announced", { subject, outcome: outcomeText }));
      const node = Platform.OS !== "web" && outcome.current ? findNodeHandle(outcome.current) : null;
      if (node) AccessibilityInfo.setAccessibilityFocus?.(node);
    }
    was.current = status;
    // Said when the status changes, not as its words are retyped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
  const moreClasses = splitType(c.more);
  return (
    <View {...rootProps(rest)} testID={partId(testID, "approval-item", "root")} {...slotProps("approval-item")} accessibilityState={{ busy: deciding }} className={nativeClasses(c.root, className)} style={style}>
      <View testID={partId(testID, "approval-item", "head")} {...slotProps("approval-item-head")} className={c.head}>
        {source ? (
          <Tag size="sm" tone={agent ? "brand" : "neutral"}>
            {source}
          </Tag>
        ) : null}
        {reference ? (
          <Text testID={partId(testID, "approval-item", "reference")} {...slotProps("approval-item-reference")} className={c.reference}>
            {reference}
          </Text>
        ) : null}
        {status === "question" ? (
          <Tag size="sm" tone="warning">
            {str("question")}
          </Tag>
        ) : null}
        {closed ? (
          <Tag size="sm" tone={status === "approved" ? "success" : status === "expired" ? "neutral" : "danger"}>
            {outcomeLabel}
          </Tag>
        ) : null}
        <View {...slotProps("approval-item-spacer")} className={c.spacer} />
        {time ? (
          <Text testID={partId(testID, "approval-item", "time")} {...slotProps("approval-item-time")} numberOfLines={1} className={c.time}>
            {time}
          </Text>
        ) : null}
        {open ? <View testID={partId(testID, "approval-item", "dot")} {...slotProps("approval-item-dot")} accessible accessibilityRole="image" accessibilityLabel={str("needsYou")} className={c.dot} /> : null}
      </View>
      <Text testID={partId(testID, "approval-item", "subject")} {...slotProps("approval-item-subject")} className={c.subject}>
        {subject}
      </Text>
      {context ? (
        <Text testID={partId(testID, "approval-item", "context")} {...slotProps("approval-item-context")} numberOfLines={more ? undefined : 2} maxFontSizeMultiplier={fontScale.content} className={c.context}>
          {context}
        </Text>
      ) : null}
      {context.length > LONG_CONTEXT ? (
        <Pressable testID={partId(testID, "approval-item", "more")} {...slotProps("approval-item-more")} accessibilityRole="button" accessibilityState={{ expanded: more }} onPress={() => setMore(!more)} className={moreClasses.view}>
          <Text maxFontSizeMultiplier={fontScale.control} className={moreClasses.text}>
            {more ? str("showLess") : str("showMore")}
          </Text>
        </Pressable>
      ) : null}
      {amount || requestedBy ? (
        <View testID={partId(testID, "approval-item", "meta")} {...slotProps("approval-item-meta")} className={c.meta}>
          {amount ? (
            <Text testID={partId(testID, "approval-item", "amount")} {...slotProps("approval-item-amount")} className={c.amount}>
              {amount}
            </Text>
          ) : null}
          {requestedBy ? (
            <Text testID={partId(testID, "approval-item", "from")} {...slotProps("approval-item-from")} className={c.from}>
              {str.parts("from", { name: requestedBy })}
            </Text>
          ) : null}
        </View>
      ) : null}
      {status === "pending" && verify ? (
        <Text testID={partId(testID, "approval-item", "note")} {...slotProps("approval-item-note")} className={c.note}>
          {str("verifyNote")}
        </Text>
      ) : null}
      {open ? (
        <View testID={partId(testID, "approval-item", "actions")} {...slotProps("approval-item-actions")} className={c.actions}>
          {status === "question" ? (
            <Named name={str("answerSubject", { subject })} onPress={() => onAnswer?.()} className={c.action}>
              <Button variant="primary" size="md" onPress={() => onAnswer?.()} style={stretch}>{str("answer")}</Button>
            </Named>
          ) : (
            <>
              {/* Rejecting is a peer of approving, not a quiet link. */}
              <Named name={str("rejectSubject", { subject })} disabled={deciding} onPress={() => onReject?.()} className={c.action}>
                <Button variant="secondary" size="md" disabled={deciding} onPress={() => onReject?.()}>{str("reject")}</Button>
              </Named>
              <Named name={str("approveSubject", { subject })} busy={deciding} disabled={deciding} onPress={() => onApprove?.()} className={c.action}>
                <Button variant="primary" size="md" loading={deciding} onPress={() => onApprove?.()}>{verify ? <Icon name="fingerprint" /> : null}{str("approve")}</Button>
              </Named>
            </>
          )}
        </View>
      ) : null}
      {status === "failed" ? (
        <View testID={partId(testID, "approval-item", "actions")} {...slotProps("approval-item-actions")} className={c.actions}>
          <Named name={str("retrySubject", { subject })} onPress={() => onRetry?.()} className={c.action}>
            <Button variant="secondary" size="md" onPress={() => onRetry?.()}><Icon name="rotate-ccw" />{str("retry")}</Button>
          </Named>
        </View>
      ) : null}
      {closed ? (
        <Text ref={outcome} testID={partId(testID, "approval-item", "outcome")} {...slotProps("approval-item-outcome")} maxFontSizeMultiplier={fontScale.content} className={c.outcome}>
          {outcomeText}
        </Text>
      ) : null}
    </View>
  );
}
