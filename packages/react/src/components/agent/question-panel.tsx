import { useEffect, useId, useRef, type ComponentProps, type CSSProperties, type KeyboardEvent } from "react";
import { defineVariants, questionPanelSpec, useControllable, useDirection, usePending, useStrings, type KitStrings, type QuestionOption, type ToolArg } from "@antfabric/ui-core";
import { useAutoFocus } from "../../platform";
import { announce, useAnnounce } from "../../lib/announce";
import { isComposing } from "../../lib/keys";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

const questionPanel = defineVariants(questionPanelSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type QuestionPanelSlot = Exclude<keyof typeof questionPanelSpec.slots, "question-panel">;

export interface QuestionPanelProps extends Omit<ComponentProps<"div">, "children" | "title" | "onSubmit" | "autoFocus" | "placeholder"> {
  /** "Approve this action?", "Choose one", "Type your answer". */
  title: string;
  /** The agent's display name, for the waiting bar and the paused line: "Invoice agent is paused until you answer." Empty names none. */
  agentName?: string;
  /** The collapsed bar's words. Empty reads the strings' `waiting` (or `waitingNamed` with an `agentName`). */
  waitingLabel?: string;
  /** The region's accessible name. Collapsing hides the question; it keeps this name. Empty reads the strings' `region`. */
  regionLabel?: string;
  /** The tool's own name, drawn as a chip, in the open panel and in the folded bar. Only a gated tool call has one. */
  toolName?: string;
  /** What will happen, or what the question is about. Plain text, never Markdown. */
  details?: string;
  /** The tool call's arguments, printed whole as plain text; a long list scrolls. */
  args?: ToolArg[];
  /** The answer rows, numbered 1 to 9. List refusal first. */
  options?: QuestionOption[];
  /** A typed answer instead of rows. */
  field?: boolean;
  /** The typed answer's example. Empty reads the strings' `placeholder`. */
  placeholder?: string;
  /** Type-to-confirm: the row `confirmOption` arms only once this is typed exactly. */
  confirmText?: string;
  /** The key of the row type-to-confirm guards. Empty guards none. */
  confirmOption?: string;
  /** The chosen row's key. Nothing is chosen at first. */
  value?: string;
  /** What has been typed: the answer, or the confirm text. */
  typed?: string;
  /** Moves focus to the question when it appears or expands: for a question that blocks the turn. The title is the focus target. Off by default; either way the question is announced. */
  autoFocus?: boolean;
  /** The question is shown. False folds it to a bar that says the agent is waiting. */
  expanded?: boolean;
  /** Submit waits: an answer given offline has nowhere to go. */
  offline?: boolean;
  /** The answer is on its way. A press on Submit shows the same until the app answers; the app removes the panel once the answer lands. */
  loading?: boolean;
  onValueChange?: (value: string) => void;
  onTypedChange?: (typed: string) => void;
  onExpandedChange?: (expanded: boolean) => void;
  /** The chosen row's key, or the typed answer, trimmed. Submit shows Sending… until the app answers with `loading` or `offline`, or the returned promise settles. */
  onSubmit?: (answer: string) => void | Promise<unknown>;
  /** Classes over the card (or the folded bar), merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<QuestionPanelSlot, string>>;
  /** This panel's built-in text (the waiting bar, the paused and offline lines, the confirm field's words, Submit) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["question-panel"]>;
  style?: CSSProperties;
}

const KEYED = 9;

/** A key typed into one of these is text, not a choice. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);

type Slots = ReturnType<typeof slotsOf>;
const slotsOf = (open: boolean, offline: boolean, classNames: QuestionPanelProps["classNames"]) => mergeSlots(questionPanel({ expanded: open, offline }), classNames, "question-panel");

interface RowProps {
  option: QuestionOption;
  index: number;
  id: string;
  chosen: boolean;
  tabbable: boolean;
  disabled: boolean;
  c: Slots;
  onChoose: (index: number, focus: boolean) => void;
  onMove: (index: number) => void;
  setRef: (el: HTMLButtonElement | null) => void;
}

function Row({ option, index, id, chosen, tabbable, disabled, c, onChoose, onMove, setRef }: RowProps) {
  const keyed = index < KEYED;
  const dir = useDirection();
  const keys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const prev = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const step = e.key === "ArrowDown" || e.key === next ? 1 : e.key === "ArrowUp" || e.key === prev ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    onMove(step);
  };
  return (
    <button
      ref={setRef}
      type="button"
      role="radio"
      aria-checked={chosen}
      aria-label={option.label}
      aria-describedby={option.detail ? `${id}-${index}-d` : undefined}
      tabIndex={tabbable ? 0 : -1}
      disabled={disabled}
      data-slot="question-panel-row"
      data-af-press
      onClick={() => onChoose(index, false)}
      onKeyDown={keys}
      className={c.row}
    >
      <span data-slot="question-panel-row-text" className={c.rowText}>
        <span data-slot="question-panel-row-label" className={c.rowLabel}>
          {option.label}
        </span>
        {option.detail ? (
          <span id={`${id}-${index}-d`} data-slot="question-panel-row-detail" className={c.rowDetail}>
            {option.detail}
          </span>
        ) : null}
      </span>
      {keyed && (
        <span aria-hidden data-slot="question-panel-key" className={c.key}>
          {index + 1}
        </span>
      )}
    </button>
  );
}

/**
 * The one panel every question an agent asks is answered in, docked above the composer: a title, an optional tool chip, what will happen (or the
 * tool call's arguments), then answer rows or a typed field, and a footer that says the agent is paused, beside Submit. Folded (`expanded` false) it is
 * a bar that says the agent is waiting, and names the tool. `questionPanelSpec` draws it.
 *
 *   <QuestionPanel title="Approve this action?" options={[{ key: "yes", label: "Yes" }, { key: "no", label: "No" }]} onSubmit={…} />
 */
export function QuestionPanel({
  title,
  agentName = "",
  waitingLabel = "",
  regionLabel = "",
  toolName = "",
  details = "",
  args = [],
  options = [],
  field = false,
  placeholder = "",
  confirmText = "",
  confirmOption = "",
  value,
  typed,
  expanded,
  autoFocus = false,
  offline = false,
  loading = false,
  onValueChange,
  onTypedChange,
  onExpandedChange,
  onSubmit,
  classNames,
  className,
  strings,
  style,
  ...props
}: QuestionPanelProps) {
  const s = useStrings("question-panel", strings);
  const id = useId();
  const [chosen = "", setChosen] = useControllable(value, onValueChange);
  const [entry = "", setEntry] = useControllable(typed, onTypedChange);
  const [open = true, setOpen] = useControllable(expanded, onExpandedChange);
  const shut = !open;
  // Submit reports the answer and waits: `loading` is the app's, and a press waits through usePending until the app answers (a new
  // `loading` or `offline`, or the promise onSubmit returns settling), so a failed send comes back to Submit.
  const { pending, run } = usePending([loading, offline]);
  const busy = loading || pending;
  const allowFocus = useAutoFocus();
  const heading = useRef<HTMLSpanElement | null>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const caret = useRef<HTMLButtonElement | null>(null);
  const toggled = useRef(false);
  const c = slotsOf(open, offline, classNames);
  const region = regionLabel || s("region");
  const waiting = waitingLabel || (agentName ? s("waitingNamed", { name: agentName }) : s("waiting"));

  const index = options.findIndex((o) => o.key === chosen);
  // Only the guarded row asks for the typing; refusing never does.
  const guarded = !field && confirmText !== "" && index >= 0 && confirmOption !== "" && chosen === confirmOption;
  const matches = entry.trim() === confirmText;
  const armed = field ? entry.trim() !== "" : index >= 0 && (!guarded || matches);
  const canSubmit = armed && !offline && !busy;

  const choose = (at: number, focusRow: boolean) => {
    if (busy) return;
    setChosen(options[at]!.key);
    if (focusRow) rows.current[at]?.focus();
  };
  const move = (step: number) => choose(((index < 0 ? 0 : index) + step + options.length) % options.length, true);
  const submit = () => {
    if (!canSubmit) return;
    const answer = field ? entry.trim() : chosen;
    run(onSubmit && (() => onSubmit(answer)));
  };
  const toggle = (to: boolean) => {
    toggled.current = true;
    setOpen(!to);
  };

  // 1 to 9 choose a row while focus is inside the panel (never from the page, and never from a text field); they never submit.
  const digits = (e: KeyboardEvent<HTMLDivElement>) => {
    if (shut || busy || field || options.length === 0) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
    const at = Number(e.key) - 1;
    if (at >= Math.min(options.length, KEYED) || isTyping(e.target)) return;
    e.preventDefault();
    setChosen(options[at]!.key);
    rows.current[at]?.focus();
  };

  // Going offline while the question waits is said (the footer line is plain text).
  useAnnounce(!shut && offline && s("offline"));
  // A question that blocks the turn is said when it appears or opens, and takes focus when the product asks it to.
  useEffect(() => {
    if (shut || busy) return;
    announce(s("asking", { region, title }), "assertive");
    if (autoFocus && allowFocus) heading.current?.focus({ preventScroll: true });
    // On mount and each time it opens, not on every change of its words.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shut]);

  // The caret that was pressed unmounts with its state; focus moves to the one that replaces it.
  useEffect(() => {
    if (!toggled.current) return;
    toggled.current = false;
    caret.current?.focus();
  }, [shut]);
  // The caret's state, on the button icon Button draws: it says whether the question is open, whatever its label says.
  useEffect(() => {
    caret.current?.setAttribute("aria-expanded", String(!shut));
  });

  if (shut) {
    return (
      <div role="region" aria-label={region} data-slot="question-panel" {...props} onClick={() => toggle(false)} className={cn(c.root, className)} style={style}>
        <span data-slot="question-panel-bar-label" className={c.barLabel}>
          {waiting}
        </span>
        {toolName && (
          <code data-slot="question-panel-tool" className={c.tool}>
            {toolName}
          </code>
        )}
        <span ref={(el) => void (caret.current = el?.querySelector("button") ?? null)} onClick={(e) => e.stopPropagation()}>
          <Button size="icon-sm" variant="ghost" aria-label={s("expand")} onClick={() => toggle(false)}>
            <Icon name="chevron-up" />
          </Button>
        </span>
      </div>
    );
  }

  return (
    <div role="region" aria-label={region} data-slot="question-panel" {...props} onKeyDown={digits} className={cn(c.root, className)} style={style}>
      <div data-slot="question-panel-header" className={c.header}>
        <span ref={heading} tabIndex={-1} id={`${id}-title`} data-slot="question-panel-title" className={c.title}>
          {title}
        </span>
        <span ref={(el) => void (caret.current = el?.querySelector("button") ?? null)}>
          <Button size="icon-sm" variant="ghost" aria-label={s("collapse")} onClick={() => toggle(true)}>
            <Icon name="chevron-down" />
          </Button>
        </span>
      </div>

      {(toolName || details || args.length > 0) && (
        <div data-slot="question-panel-body" className={c.body}>
          {toolName && (
            <code data-slot="question-panel-tool" className={c.tool}>
              {toolName}
            </code>
          )}
          {details && (
            <p data-slot="question-panel-details" role="region" aria-label={s("detailsLabel")} tabIndex={0} className={c.details}>
              {details}
            </p>
          )}
          {args.length > 0 && (
            <dl data-slot="question-panel-args" role="group" aria-label={s("argsLabel")} tabIndex={0} className={c.args}>
              {args.map((a, i) => (
                <div key={i} style={{ display: "contents" }}>
                  <dt data-slot="question-panel-arg-name" className={c.argName}>
                    {a.name}
                  </dt>
                  <dd data-slot="question-panel-arg-value" className={c.argValue}>
                    {a.value || s("noValue")}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {field ? (
        <input
          data-slot="question-panel-field"
          data-af-input
          value={entry}
          disabled={busy}
          placeholder={placeholder || s("placeholder")}
          aria-labelledby={`${id}-title`}
          onChange={(e) => setEntry(e.target.value)}
          onKeyDown={(e) => {
            // Enter submits here, and only here: on a row it chooses. An IME's Enter commits its candidate instead.
            if (e.key !== "Enter" || isComposing(e)) return;
            e.preventDefault();
            submit();
          }}
          className={c.field}
        />
      ) : (
        <div role="radiogroup" aria-labelledby={`${id}-title`} data-slot="question-panel-rows" className={c.rows}>
          {options.map((o, i) => (
            <Row
              key={i}
              option={o}
              index={i}
              id={id}
              chosen={i === index}
              tabbable={i === (index < 0 ? 0 : index)}
              disabled={busy}
              c={c}
              onChoose={choose}
              onMove={move}
              setRef={(el) => void (rows.current[i] = el)}
            />
          ))}
        </div>
      )}

      {guarded && (
        <div data-slot="question-panel-confirm" className={c.confirm}>
          <span aria-hidden data-slot="question-panel-elbow" className={c.elbow} />
          <div data-slot="question-panel-confirm-body" className={c.confirmBody}>
            <span data-slot="question-panel-confirm-caption" className={c.confirmCaption}>
              {s("irreversible")}
            </span>
            <input
              data-slot="question-panel-confirm-field"
              data-af-input
              value={entry}
              disabled={busy}
              placeholder={s("confirmLabel", { text: confirmText })}
              aria-label={s("confirmLabel", { text: confirmText })}
              aria-describedby={entry !== "" && !matches ? `${id}-hint` : undefined}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setEntry(e.target.value)}
              className={c.confirmField}
            />
            {entry !== "" && !matches && (
              <span id={`${id}-hint`} data-slot="question-panel-hint" className={c.hint}>
                {s("mismatch")}
              </span>
            )}
          </div>
        </div>
      )}

      <div data-slot="question-panel-footer" className={c.footer}>
        {/* Offline replaces the paused line rather than sitting beside it. */}
        <span data-slot="question-panel-status" className={c.status}>
          {offline ? s("offline") : agentName ? s("pausedNamed", { name: agentName }) : s("paused")}
        </span>
        {/* Sending is Button's `loading`: blocked but still focusable, so a keyboard press on Submit keeps its place. */}
        <Button variant="primary" size="md" loading={busy} disabled={!canSubmit && !busy} onClick={submit}>{busy ? s("sending") : s("submit")}</Button>
      </div>
    </div>
  );
}
