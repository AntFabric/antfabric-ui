import type { ComponentProps, CSSProperties } from "react";
import { agentStepsSpec, defineVariants, useControllable, useStrings, type AgentStep, type KitStrings } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../display/collapsible";

const agentSteps = defineVariants(agentStepsSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AgentStepsSlot = Exclude<keyof typeof agentStepsSpec.slots, "agent-steps">;

export interface AgentStepsProps extends Omit<ComponentProps<"div">, "children"> {
  /** Every step this turn has taken, oldest first. */
  steps?: AgentStep[];
  /** How many of the newest to draw; the rest are counted. 0 is the platform's own: 5 on web and desktop. */
  max?: number;
  /** A finished turn: the list folds behind one line, "Used 3 tools", that opens to the steps. */
  summary?: boolean;
  /** The summary's steps are unfolded. Only read with `summary`. */
  expanded?: boolean;
  /** Called with `expanded` as a press on the summary leaves it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Classes over the list, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<AgentStepsSlot, string>>;
  /** This list's built-in text (its name, "+N earlier", "via …", the markers' names, the summary) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["agent-steps"]>;
  style?: CSSProperties;
}

/** The newest `max` steps and how many were left out. Never drops a step silently. */
function visibleSteps(steps: AgentStep[], max: number): { shown: AgentStep[]; hidden: number } {
  const cap = Math.max(0, Math.floor(max));
  if (cap === 0) return { shown: [], hidden: steps.length };
  if (steps.length <= cap) return { shown: steps, hidden: 0 };
  return { shown: steps.slice(-cap), hidden: steps.length - cap };
}

type Slots = ReturnType<typeof slotsOf>;
const slotsOf = (classNames: AgentStepsProps["classNames"]) => mergeSlots(agentSteps(), classNames, "agent-steps");

function Step({ step, strings, c }: { step: AgentStep; strings: AgentStepsProps["strings"]; c: Slots }) {
  const s = useStrings("agent-steps", strings);
  const running = step.state === "running";
  return (
    <div role="listitem" data-slot="agent-steps-row" className={c.row}>
      <span role="img" aria-label={s(running ? "running" : step.state === "done" ? "done" : "failed")} data-slot="agent-steps-marker" className={c.marker}>
        {running && <span data-slot="agent-steps-dot" className={c.dot} />}
        {step.state === "done" && (
          <PartClasses.Provider value={{ icon: { slot: "agent-steps-done", className: c.done } }}>
            <Icon name="check" />
          </PartClasses.Provider>
        )}
        {step.state === "failed" && (
          <PartClasses.Provider value={{ icon: { slot: "agent-steps-failed", className: c.failed } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        )}
      </span>
      {/* Labels and sources are text a server named, never Markdown. */}
      <span title={step.label} data-slot="agent-steps-label" data-state={step.state} className={c.label}>
        {step.label}
      </span>
      {step.source && (
        <span title={step.source} data-slot="agent-steps-source" className={c.source}>
          {s.parts("via", { source: step.source })}
        </span>
      )}
    </div>
  );
}

/**
 * The tools an agent has run this turn, newest last: a pulsing dot while one runs, a tick when it is done, a cross when it failed, each with where
 * it ran. Past the cap the oldest are counted, never dropped silently. `summary` is a finished turn: one folded line, "Used 3 tools". `agentStepsSpec` draws it.
 *
 *   <AgentSteps steps={[{ key: "c1", label: "Recent messages", source: "Channels & messages", state: "done" }]} />
 */
export function AgentSteps({ steps = [], max = 0, summary = false, expanded, onExpandedChange, classNames, className, strings, style, ...props }: AgentStepsProps) {
  const s = useStrings("agent-steps", strings);
  const [open = false, setOpen] = useControllable(expanded, onExpandedChange);
  const c = slotsOf(classNames);
  const { shown, hidden } = visibleSteps(steps, max > 0 ? max : 5);
  if (steps.length === 0) return null;
  const list = (
    <div role="list" aria-label={s("label")} data-slot="agent-steps" {...(summary ? {} : props)} className={cn(c.root, !summary && className)} style={summary ? undefined : style}>
      {hidden > 0 && (
        <span role="listitem" data-slot="agent-steps-more" className={c.more}>
          {s.parts("earlier", { count: hidden })}
        </span>
      )}
      {shown.map((st) => (
        <Step key={st.key} step={st} strings={strings} c={c} />
      ))}
    </div>
  );
  if (!summary) return list;
  return (
    <Collapsible {...props} expanded={open} onExpandedChange={setOpen} className={className} style={style}>
      <CollapsibleTrigger data-slot="agent-steps-summary" className={c.summary}>
        {s("summary", { count: steps.length })}
        <PartClasses.Provider value={{ icon: { slot: "agent-steps-chevron", className: c.chevron } }}>
          <Icon name="chevron-down" />
        </PartClasses.Provider>
      </CollapsibleTrigger>
      <CollapsibleContent>{list}</CollapsibleContent>
    </Collapsible>
  );
}
