import type { ComponentProps, CSSProperties } from "react";
import { defineVariants, messageDividerSpec, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { withClassNames } from "../../lib/class-names";
import { cn } from "../../lib/utils";

export type MessageDividerKind = "date" | "new";

/** The part names a `classNames` entry is keyed by. */
export type MessageDividerSlot = keyof typeof messageDividerSpec.slots;

const divider = defineVariants(messageDividerSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:` and `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

export interface MessageDividerProps extends ComponentProps<"div"> {
  /** date marks a day boundary; new marks the first message you have not read. */
  kind?: MessageDividerKind;
  /** "Today", "Yesterday", "Monday", "Monday, 27 October" — in the reader's locale and time zone. Ignored for new. Empty reads strings `today`. */
  label?: string;
  /** The floating day pill pinned to the top of the scroller: a button that opens the jump-to-day menu. */
  sticky?: boolean;
  /** The jump-to-day menu the pill opens is open: the pill reports it through `aria-expanded`. Without it, the pill says nothing about the menu's state. */
  expanded?: boolean;
  /** The heading level of a day divider (an `h3` by default), so a timeline fits the page's outline. */
  level?: number;
  /** The day pill was pressed: open the jump-to-day menu. On a day divider that is not `sticky`, passing it turns the day pill into that button; without it the divider is a heading between two rules. */
  onJump?: () => void;
  /** This divider's built-in text ("Today", "New messages", the pill's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["message-divider"]>;
  /** Classes per part (`message-divider-rule`, `message-divider-pill`, …), merged over each part's own. */
  classNames?: Partial<Record<MessageDividerSlot, string>>;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A rule across the timeline: a day in a pill between two rules, or the coral "New messages" line. Its sticky form is the day riding at the top of the
 * scroller, a button that opens the jump-to-day menu. A day is a heading (`level`), the New line a separator.
 * A day divider that is not sticky and is given `onJump` draws its day as the same button, inside the heading, so any day in the timeline can open the menu.
 */
export function MessageDivider({ kind = "date", label = "", sticky = false, expanded, level = 3, onJump, strings, classNames, className, style, ...props }: MessageDividerProps) {
  const s = useStrings("message-divider", strings);
  const forced = useForcedState();
  const date = kind === "date";
  const isNew = kind === "new";
  const classes = withClassNames(divider({ kind, sticky }), classNames);
  const shown = label || s("today");
  const rule = <div data-slot="message-divider-rule" className={classes["message-divider-rule"]} />;
  // The sticky pill is always a button; a day in the list is one only when the app handles `onJump`. Without it the day is the plain pill, as it always was.
  const button = date && (sticky || onJump !== undefined);
  return (
    <div
      data-slot="message-divider"
      role={sticky ? undefined : date ? "heading" : "separator"}
      aria-level={date && !sticky ? level : undefined}
      aria-label={sticky ? undefined : isNew ? s("newMessages") : shown}
      {...props}
      className={cn(classes["message-divider"], className)}
      style={style}
    >
      {!sticky && rule}
      {date && !sticky && !button && (
        <div data-slot="message-divider-pill" className={classes["message-divider-pill"]}>
          <span data-slot="message-divider-label" className={classes["message-divider-label"]}>
            {shown}
          </span>
        </div>
      )}
      {button && (
        <button
          type="button"
          data-slot="message-divider-sticky-pill"
          data-af-press
          data-af-force={forced ? FORCE[forced] : undefined}
          aria-label={s("jump", { label: shown })}
          aria-haspopup="menu"
          aria-expanded={expanded}
          onClick={() => onJump?.()}
          className={classes["message-divider-sticky-pill"]}
        >
          <span data-slot="message-divider-label" className={classes["message-divider-label"]}>
            {shown}
          </span>
          <PartClasses.Provider value={{ icon: { slot: "message-divider-icon", className: classes["message-divider-icon"] } }}>
            <Icon name="chevron-down" />
          </PartClasses.Provider>
        </button>
      )}
      {isNew && (
        <span data-slot="message-divider-new-label" className={classes["message-divider-new-label"]}>
          {s("newMessages")}
        </span>
      )}
      {!sticky && date && rule}
    </div>
  );
}
