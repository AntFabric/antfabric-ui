# 2.0, P4: the agent and system patterns

28 November 2026 · for MIGRATION-2.0 · the parity reasons in `reports/parity.json` point here.

AgentSteps, ThinkingIndicator, ApprovalItem, QuestionPanel (agent) and ConnectionBanner, SessionState, UpdateBanner (system) are patterns on their own specs
(`packages/core/src/variants/agent/`, `…/system/`), read by both kits, with a `…Phone` sheet beside each where the phone's 1.2 parts wrote different geometry (a
view is already a flex column, a `Text` inherits no type). They are composed from the kit's Button, Tag, Collapsible and Icon; their look equals 1.2's except where
`parity.json` says (each key names its declarations). All seven stay in each kit's root entry.

| 1.2 | 2.0 |
|---|---|
| `styles` (per part, by recipe part) | `classNames` by `data-slot` (`question-panel-row`, `update-banner-card`, …); `className` is the root |
| `RootProps` | native props on the web root (`ComponentProps<"div">`); the phone's `RootProps` |
| recipes `agent-steps`, `thinking-indicator`, `approval-item`, `question-panel`, `connection-banner`, `session-state`, `update-banner` | `agentStepsSpec`, `thinkingIndicatorSpec` (+ `Phone`), `approvalItemSpec` (+ `Phone`), `questionPanelSpec` (+ `Phone`), `connectionBannerSpec` (+ `Phone`), `sessionStateSpec` (+ `Phone`), `updateBannerSpec` (+ `Phone`) |
| `useInteraction` focus and hover state | `focus-visible:` and `hover:` classes |
| ThinkingIndicator and AgentSteps: no finished state | `state="done"` and `elapsed` (ThinkingIndicator), `summary` and `expanded` (AgentSteps) |

## Every 1.2 behaviour, and where it is

- **AgentSteps:** the newest `max` steps (5 on the web, 3 on the phone) and "+N earlier", never a silent drop; running dot (pulses; the phone's on Animated, held under Reduce Motion), tick, cross; one line that truncates with its tooltip; "via source"; the list named Steps, a marker image named running, done or failed (the phone: one stop per step, "running: Search via Directory"); rows rise in (the phone fades); text never Markdown; nothing for no steps.
- **ThinkingIndicator:** the ripple on `animate-ripple` (648ms, each ring 135ms later; the phone's Animated sequence), the shimmer (the phone's breath), the rotating word and its interval, reduced motion followed live (web after mount, phone as it changes), the clock painted every 100ms without a re-render (the phone's in a child), `since`, the fold (a grid-rows transition on the web, 350ms; the phone unmounts), `expanded` / `onExpandedChange` through `useControllable`, the button named by its word and action with `aria-expanded`, `announce()` of what the agent is doing (not the word), the plain hidden sentence while there is no step, hit slop and Dynamic Type caps on the phone.
- **ApprovalItem:** pending, question, approved, rejected, expired and failed; Tag for the source and the outcome; Reject / Approve / Answer / Retry named with the subject (a DOM label on the web, one accessibility stop with an "activate" action on the phone); `deciding` locks the actions and spins Approve (`aria-busy`); the verify fingerprint; Show more / Show less through `useControllable` with the 120-character rule and `aria-controls`; `announce()` when a decision settles (assertive for a failure); focus to the outcome when the pressed button goes (`useFocusHandoff`, the phone's `setAccessibilityFocus`); the phone's 44pt target under Show more and its equal-width actions.
- **QuestionPanel:** the radiogroup with a roving tab stop and arrow keys (right to left aware), digits 1 to 9 inside the panel only (never from a text field, never submitting), the typed field with Enter to submit (IME-safe), type-to-confirm with the elbow, the mismatch hint, `value` / `typed` / `expanded` through `useControllable`, `usePending` for Submit (`sending`, `offline`, a returned promise), Submit as Button's `loading` (focusable), the offline line replacing the paused line and announced, `announce()` when it appears or opens, `autoFocus` to the title, the caret's focus hand-off and `aria-expanded`, the folded bar (the whole bar presses, the caret is its own labelled button), scroll regions as tab stops with a ring, the phone's scroll views and no number keys.
- **ConnectionBanner:** offline, reconnecting (the attempt count from the second, Try now moves the count on before the socket answers), back-online, syncing, degraded and the pill; `useAnnounce` as the state changes (the pill's name not on first draw); the strip slides in; the phone's card per state with `pending`.
- **SessionState:** the five states; `usePending` for Sign in and Unlock; the waiting status takes focus when Sign in turns into it (`useFocusHandoff`); the title announced when focus did not move to it; the reason or error announced; Escape cancels the waiting state on the desktop; `offline` disables Sign in; the phone's biometric and passcode, the unlocked lock, `maxFontSizeMultiplier`.
- **UpdateBanner:** the web's pill and Reload; the desktop's card and rail icon (focus follows onto the busy card, `aria-disabled` keeps the icon in the tab order while busy), `usePending` for Install and Retry, the stage said through `announce()` (a failure carries its reason); the phone's card, Check again, the store notice, Restart to apply, the sheet with its grabber, the swipe-down dismiss, Android's back button, the screen reader's escape and its focus to the sheet's title.

## Gap rows (`MISSING_COMPONENTS.md`)

- **130** (a finished-turn summary): closed. `AgentSteps summary` folds the list behind "Used N tools" (a Collapsible, `expanded` / `onExpandedChange`), and `ThinkingIndicator state="done"` rests the lattice, says "Used N tools" for the word, holds `elapsed` in the clock, announces nothing and starts folded. Each has a 'Finished turn' example.
- **240** (QuestionPanel and ThinkingIndicator rows 2px taller than the design): closed on a reading, since the file names no design value. An answer row's padding goes from 8 to 7 (36 tall with its hairline, from 38) and the lattice's gap from 2 to 1 (the head is 20, the word's line, from 22). If the design's heights are other, they are one class each (`py-1.75`, `gap-px`).
- **255** (the folded bar cannot show the tool-name chip): closed. The bar draws `question-panel-tool` between its label and the caret.

## New structural utilities (`semantic-build.ts`)

`animate-breathe` (a running step's dot), `animate-ripple` (a lattice cell, over `--ripple-delay`), `transition-turn` (a caret turning) with `transform-flipped` (the turned caret: Tailwind's `rotate-180` writes `rotate`, not 1.2's `transform`), `rounded-nub` (the cell's 1.5 corner), `grid-cols-lattice`, `grid-cols-args` and `rounded-bl-elbow` (QuestionPanel's argument grid and elbow), `leading-compact` (the banners' 1.4) and `transition-wash-base` (the update card's fill over `duration-base`). Each is the declaration 1.2 wrote inline; the ones with a Tailwind group are in tailwind-merge's config.

## New roles the themes set (`reports/2.0/semantic-tokens.md`)

`border-entry` (a typed entry's edge: QuestionPanel's fields; muted in antfabric, default in neutral), `h-action-inline` (Try now: 22, 24 in neutral on the web and desktop) and `rounded-banner` (the update pill: a pill in antfabric, 10 in neutral; **one reader**, against the rule of two: the owner decides whether it stays). Each replaces a neutral recipe override (`question-panel`, `connection-banner`, `update-banner`), which is removed.

## Proof

`~look` equals 1.2's for every part of every component except where `parity.json` names the declarations (the parts that gained names, row 240's padding, row 255's chip, the finished examples). The snapshot keys of the web and the phone hold except for the same reasons; `reports/renders.snapshot.json` is accepted only through those entries.
