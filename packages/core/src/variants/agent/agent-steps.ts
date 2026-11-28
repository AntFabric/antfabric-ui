import type { VariantSpec } from "../../variants";

/**
 * AgentSteps (2.0, a pattern): the tools an agent has run this turn, newest last. Its parts are its own `data-slot`s; drawn from 1.2's recipe, class for class.
 *
 * - `agent-steps`: the list, a column 6 apart (the phone's rows sit 4 apart: its 4pt grid) in the caption's type.
 * - `agent-steps-more`: "+N earlier", the first item, faint.
 * - `agent-steps-row`: one step, a row 8 apart that rises in (`animate-af-rise`; the phone's entrance is `Enter`). `agent-steps-marker`: the 14 square the state
 *   mark sits in. `agent-steps-dot`: a running step's coral dot, breathing on `animate-breathe`. `agent-steps-done`, `agent-steps-failed`: the tick (faint) and the
 *   cross (one step darker). `agent-steps-label`: what the step is, on one line that truncates (the muted ink; the body ink while `data-state="running"`).
 *   `agent-steps-source`: "via Directory", never shrinking.
 * - `agent-steps-summary`, `agent-steps-chevron`: a finished turn's "Used 3 tools" line, a bare button that folds the list (MISSING_COMPONENTS row 130). Its
 *   caret turns over as it opens (`transition-turn`).
 *
 * The phone draws the same classes; a step's state ink is `agentStepsPhone`'s (a phone has no `data-` variants).
 */
export const agentStepsSpec = {
  slots: {
    "agent-steps": "flex flex-col box-border min-w-0 relative gap-1.5 mobile:gap-1 font-sans text-caption",
    "agent-steps-more": "block box-border m-0 min-w-0 wrap-anywhere text-caption text-foreground-faint font-normal",
    "agent-steps-row": "flex flex-row items-center box-border min-w-0 mobile:min-w-0 relative gap-2 animate-af-rise",
    "agent-steps-marker": "flex flex-row items-center justify-center box-border min-w-0 relative flex-none overflow-visible size-3.5",
    "agent-steps-dot": "size-dot-sm rounded-circle bg-primary animate-breathe",
    "agent-steps-done": "block shrink-0 size-4 text-foreground-faint",
    "agent-steps-failed": "block shrink-0 size-4 text-muted-foreground",
    "agent-steps-label": "block box-border m-0 min-w-0 wrap-anywhere truncate shrink text-caption font-normal text-muted-foreground data-[state=running]:text-foreground",
    "agent-steps-source": "block box-border m-0 min-w-0 wrap-anywhere whitespace-nowrap shrink-0 text-caption font-normal text-foreground-faint",
    "agent-steps-summary":
      "flex flex-row items-center self-start box-border min-w-0 relative appearance-none border-0 border-solid border-transparent bg-transparent m-0 p-0 gap-1.5 rounded-row font-sans text-caption text-start text-muted-foreground cursor-pointer in-data-[state=open]:mb-1.5 focus-visible:shadow-focus",
    "agent-steps-chevron": "block shrink-0 size-icon-default text-foreground-faint transform-none transition-turn in-data-[state=open]:transform-flipped",
  },
} as const satisfies VariantSpec;

/** What the phone draws its own way: the marker (a view's flex-shrink is the only flex a 1.2 phone marker wrote), a running step's label in the body ink (the phone has no `data-state:` variant), and the summary's 6 of air above the open list. */
export const agentStepsPhone = {
  slots: { "agent-steps-marker": "items-center justify-center overflow-visible size-3.5 shrink-0", "agent-steps-label": "", "agent-steps-summary": "" },
  variants: {
    running: {
      true: { "agent-steps-label": "text-foreground" },
      false: {},
    },
    open: {
      true: { "agent-steps-summary": "mb-1.5" },
      false: {},
    },
  },
  defaultVariants: { running: false, open: false },
} as const satisfies VariantSpec;
