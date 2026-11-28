import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { defineVariants, thinkingIndicatorSpec, useControllable, useStrings, type AgentStep, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { announce } from "../../lib/announce";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { visuallyHidden } from "../../lib/style";
import { cn } from "../../lib/utils";
import { AgentSteps } from "./agent-steps";

const thinkingIndicator = defineVariants(thinkingIndicatorSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ThinkingIndicatorSlot = Exclude<keyof typeof thinkingIndicatorSpec.slots, "thinking-indicator">;
export type ThinkingIndicatorState = "thinking" | "done";

export interface ThinkingIndicatorProps extends Omit<ComponentProps<"div">, "children"> {
  /** thinking: the turn is in flight. done: it finished; the lattice rests, the word says "Used 3 tools" and the clock holds the time it took. */
  state?: ThinkingIndicatorState;
  /** Every step this turn has taken, oldest first. Empty while the agent is only thinking. */
  steps?: AgentStep[];
  /** The agent's display name, for what a screen reader hears: "Invoice agent is thinking". Empty names none. */
  agentName?: string;
  /** The word beside the lattice, rotating through these every few seconds. Empty shows the strings' `word` ("Thinking") and keeps it still. */
  words?: string[];
  /** When this stretch began, in epoch ms, so the clock survives a screen switch. 0 counts from when it mounts. */
  since?: number;
  /** How long a finished turn took, in ms. Only read when `state` is done; 0 draws no clock. */
  elapsed?: number;
  /** The steps are unfolded. Only drawn once there is a step. Unfolded while thinking; folded once done. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<ThinkingIndicatorSlot, string>>;
  /** This indicator's built-in text (the word, what it announces, Show steps and Hide steps) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["thinking-indicator"]>;
  style?: CSSProperties;
}

const MOOD_MS = 2400;
/** Ring of each cell from the centre: the ripple reaches the edges last. */
const RINGS = [2, 1, 2, 1, 0, 1, 2, 1, 2];
const RING_MS = 135;

/** 4.2s under a minute, then 1m 05s. */
function formatElapsed(ms: number): string {
  const s = Math.max(0, ms) / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${String(Math.floor(s % 60)).padStart(2, "0")}s`;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

/** Whether the person asked for less motion. False on the server and on the first client render, so hydration matches; then it follows the setting, live. */
function useStill(): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.(REDUCED);
    if (!query) return;
    setStill(query.matches);
    const on = () => setStill(query.matches);
    query.addEventListener("change", on);
    return () => query.removeEventListener("change", on);
  }, []);
  return still;
}

/**
 * An agent's turn in flight, where its answer will appear: a lattice rippling in the avatar's column, a word that changes every few seconds, how long
 * it has been, and once it runs a tool, the steps folded underneath. `state="done"` is the finished turn: the lattice rests and the word says how many
 * tools were used. `thinkingIndicatorSpec` draws it.
 *
 *   <ThinkingIndicator agentName="Fabric" steps={steps} />
 */
export function ThinkingIndicator({ state = "thinking", steps = [], agentName = "", words = [], since = 0, elapsed = 0, expanded, onExpandedChange, classNames, className, strings, style, ...props }: ThinkingIndicatorProps) {
  const s = useStrings("thinking-indicator", strings);
  const done = state === "done";
  const [unfolded = !done, setUnfolded] = useControllable(expanded, onExpandedChange);
  const still = useStill();
  // A finished turn and a person who asked for less motion draw the same: the lattice rests and the word steps back.
  const calm = done || still;
  const [mood, setMood] = useState(0);
  const clock = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const started = useRef(since || Date.now());
  const c = mergeSlots(thinkingIndicator({ state: calm ? "done" : "thinking" }), classNames, "thinking-indicator");
  const hasTrace = steps.length > 0;
  const rotation = words.length > 0 ? words : [s("word")];
  const word = done ? s("done", { count: steps.length }) : s("wordShown", { word: rotation[mood % rotation.length]! });
  // What a screen reader hears: what the agent is doing now, not the word on screen.
  const current = [...steps].reverse().find((st) => st.state === "running") ?? steps[steps.length - 1];
  const step = current ? (current.source ? s("stepVia", { label: current.label, source: current.source }) : current.label) : "";
  const announcement = done
    ? s("done", { count: steps.length })
    : !current
      ? agentName
        ? s("thinkingNamed", { name: agentName })
        : s("thinking")
      : agentName
        ? s("runningNamed", { name: agentName, step })
        : s("running", { step });

  // Said as it changes (what the agent is doing), through the page's one live region: a label on a status is not read when it changes. A finished turn says nothing.
  useEffect(() => {
    if (!done) announce(announcement);
  }, [announcement, done]);

  useEffect(() => {
    if (calm || words.length === 0) return;
    const id = setInterval(() => setMood((m) => (m + 1) % rotation.length), MOOD_MS);
    return () => clearInterval(id);
  }, [calm, words.length, rotation.length]);

  // The clock paints itself every 100 ms without re-rendering the row. A finished turn holds the time it took.
  useEffect(() => {
    if (done) return;
    started.current = since || started.current;
    const id = setInterval(() => {
      if (clock.current) clock.current.textContent = formatElapsed(Date.now() - started.current);
    }, 100);
    return () => clearInterval(id);
  }, [since, done]);

  // The shimmer is drawn in the word's own colour (a theme's, or a product's on `thinking-indicator-word`): read once the word is on screen, the kit's body ink
  // until then, so a server render and the first client render match.
  const [ink, setInk] = useState<string>(t.color.text.body);
  useEffect(() => {
    if (calm) return;
    const own = wordRef.current && getComputedStyle(wordRef.current).color;
    if (own && own !== ink) setInk(own);
  });
  const sheen: CSSProperties = calm
    ? {}
    : {
        backgroundImage: `linear-gradient(100deg, color-mix(in srgb, ${ink} 45%, transparent) 30%, ${ink} 50%, color-mix(in srgb, ${ink} 45%, transparent) 70%)`,
        backgroundSize: "250% 100%",
        backgroundPosition: "125% 0",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        animation: "af-shimmer 1.8s linear infinite",
      };

  const head = (
    <>
      <span aria-hidden data-slot="thinking-indicator-mark" className={c.mark}>
        <span data-slot="thinking-indicator-lattice" className={c.lattice}>
          {RINGS.map((ring, i) => (
            <span
              key={i}
              data-slot="thinking-indicator-cell"
              className={c.cell}
              style={calm ? undefined : ({ "--ripple-delay": `${ring * RING_MS}ms` } as CSSProperties)}
            />
          ))}
        </span>
      </span>
      {/* The shimmer is the word's inner span, so a product's text colour on the word is never fought by `color: transparent`. */}
      <span aria-hidden ref={wordRef} data-slot="thinking-indicator-word" className={c.word}>
        {calm ? word : <span style={sheen}>{word}</span>}
      </span>
      {(!done || elapsed > 0) && (
        <span aria-hidden ref={clock} data-slot="thinking-indicator-clock" className={c.clock}>
          {formatElapsed(done ? elapsed : 0)}
        </span>
      )}
      {hasTrace && (
        <PartClasses.Provider value={{ icon: { slot: "thinking-indicator-chevron", className: c.chevron } }}>
          <Icon name="chevron-down" />
        </PartClasses.Provider>
      )}
    </>
  );

  return (
    <div data-slot="thinking-indicator" {...props} className={cn(c.root, className)} style={style}>
      {hasTrace ? (
        <button
          type="button"
          data-slot="thinking-indicator-toggle"
          data-af-press
          data-state={unfolded ? "open" : "closed"}
          aria-expanded={unfolded}
          aria-label={s("toggleLabel", { word, action: unfolded ? s("hideSteps") : s("showSteps") })}
          onClick={() => setUnfolded(!unfolded)}
          className={c.toggle}
        >
          {head}
        </button>
      ) : (
        <div data-slot="thinking-indicator-head" className={c.head}>
          {head}
          {/* What the drawing says, for a reader moving through the page: plain text, not a live region (the change is announced). */}
          <span style={visuallyHidden}>{announcement}</span>
        </div>
      )}
      {hasTrace && (
        <div aria-hidden={!unfolded} style={{ display: "grid", gridTemplateRows: unfolded ? "1fr" : "0fr", transition: `grid-template-rows 350ms ${t.motion.easing.out}`, alignSelf: "stretch" }}>
          <div style={{ overflow: "hidden", minHeight: 0 }}>
            <div data-slot="thinking-indicator-trace" className={c.trace}>
              <AgentSteps steps={steps} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
