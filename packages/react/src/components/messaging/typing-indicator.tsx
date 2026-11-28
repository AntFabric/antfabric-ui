import type { CSSProperties } from "react";
import { defineVariants, typingIndicatorSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { rootProps, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";

const typingIndicator = defineVariants(typingIndicatorSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type TypingIndicatorSlot = "typing-indicator-dots" | "typing-indicator-dot" | "typing-indicator-who" | "typing-indicator-verb";

export interface TypingIndicatorProps extends RootProps<HTMLDivElement> {
  /** First names of the people typing in this conversation, oldest first. Never includes you. */
  names?: string[];
  /** Classes over the row, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<TypingIndicatorSlot, string>>;
  /** This indicator's built-in text ("is typing", "Several people", the announced sentence) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["typing-indicator"]>;
  style?: CSSProperties;
}

/** Read by screen readers, hidden from sight. */
const srOnly: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };

// Under reduced motion the kit stylesheet stops the bounce, and the dots rest at these opacities.
const DOTS = [
  { at: "opacity-35", delay: 0 },
  { at: "opacity-65", delay: 160 },
  { at: "opacity-100", delay: 320 },
];

/**
 * The line that says who is writing right now: one name, two names, or "Several people", with three dots that bounce beside it (and hold still
 * under reduced motion). Not a live region: a screen reader reads the sentence when it moves to it. `typingIndicatorSpec` draws it.
 *
 *   <TypingIndicator names={["Priya"]} />
 */
export function TypingIndicator({ names = [], classNames, className, strings, style, ...rest }: TypingIndicatorProps) {
  const s = useStrings("typing-indicator", strings);
  const { "typing-indicator": rootClass, "typing-indicator-dots": dotsClass, "typing-indicator-dot": dotClass, "typing-indicator-who": whoClass, "typing-indicator-verb": verbClass } = typingIndicator();
  const { "typing-indicator-dots": dotsExtra, "typing-indicator-dot": dotExtra, "typing-indicator-who": whoExtra, "typing-indicator-verb": verbExtra } = classNames ?? {};
  if (names.length === 0) return null;
  const who = names.length === 1 ? names[0]! : names.length === 2 ? s("two", { first: names[0]!, second: names[1]! }) : s("several");
  const verb = names.length === 1 ? s("isTyping") : s("areTyping");
  return (
    <div data-slot="typing-indicator" {...rootProps(rest)} className={cn(rootClass, className)} style={style}>
      {/* Not a live region: typing changes every few seconds and would talk over the reader. */}
      <span style={srOnly}>{s("announce", { who, verb })}</span>
      <div aria-hidden data-slot="typing-indicator-dots" className={cn(dotsClass, dotsExtra)}>
        {DOTS.map((d, i) => (
          <span key={i} data-slot="typing-indicator-dot" className={cn(dotClass, d.at, dotExtra)} style={{ "--typing-delay": `${d.delay}ms` } as CSSProperties} />
        ))}
      </div>
      <span aria-hidden data-slot="typing-indicator-who" className={cn(whoClass, whoExtra)}>
        {who}
      </span>
      <span aria-hidden data-slot="typing-indicator-verb" className={cn(verbClass, verbExtra)}>
        {s.parts("verbShown", { verb })}
      </span>
    </div>
  );
}
