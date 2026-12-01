import { useEffect, useRef, type ComponentProps, type CSSProperties, type KeyboardEvent } from "react";
import { defineVariants, findBarSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useAutoFocus } from "../../platform";
import { useAnnounce } from "../../lib/announce";
import { withClassNames } from "../../lib/class-names";
import { focusNear } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { isComposing } from "../../lib/keys";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { SearchField } from "./search-field";

/** The part names a `classNames` entry is keyed by. */
export type FindBarSlot = keyof typeof findBarSpec.slots;

const findBar = defineVariants(findBarSpec, { merge: cn });

export interface FindBarProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  /** What is being found. Pass it with `onValueChange` to keep it in the app's state. */
  value?: string;
  /** The words changed: the app finds them and passes `total` (and moves `current` to the first match). */
  onValueChange?: (value: string) => void;
  /** How many matches the app found for `value`. Zero, with words in the field, says "No results". */
  total?: number;
  /** The match on show, counted from 1 (0 while there are none). Pass it with `onCurrentChange` and scroll to that match. */
  current?: number;
  /** Next or previous was asked for (Enter, Shift+Enter, the arrows), with the match to show; it wraps round at either end. */
  onCurrentChange?: (current: number) => void;
  /** Whether the bar is drawn. Pass it with `onExpandedChange`: Escape and the ✕ ask to close it. */
  expanded?: boolean;
  /** Escape or the ✕ closed the bar. Focus has gone back to what had it when the bar opened. */
  onExpandedChange?: (expanded: boolean) => void;
  /** What the field says while empty, over the built-in "Find". Say what is searched: "Find in #platform-eng". */
  placeholder?: string;
  /** The app is still finding (a long history): the glass becomes a spinner. */
  loading?: boolean;
  /** This instance's built-in text (the count, the buttons' names). */
  strings?: Partial<KitStrings["find-bar"]>;
  /** Classes per part (`find-bar-field`, `find-bar-count`, `find-bar-previous`, `find-bar-next`, `find-bar-close`), merged over each part's own. */
  classNames?: Partial<Record<FindBarSlot, string>>;
  /** Classes over the bar, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * Find in a conversation or a document: a field, where the match on show stands, previous, next and close. The app finds the words and passes
 * `total`; the bar asks for the match to show through `onCurrentChange`, and the matches are drawn by the content (RichText's `highlight`).
 * It takes focus when it appears and gives it back to what had it when it closes.
 *
 *   <FindBar value={query} onValueChange={find} total={hits.length} current={at} onCurrentChange={scrollTo} expanded={finding} onExpandedChange={setFinding} />
 */
export function FindBar({ value, onValueChange, total = 0, current, onCurrentChange, expanded, onExpandedChange, placeholder = "", loading = false, strings, classNames, className, style, onKeyDownCapture, ...props }: FindBarProps) {
  const s = useStrings("find-bar", strings);
  const [query = "", setQuery] = useControllable(value, onValueChange);
  const [at = 0, setAt] = useControllable(current, onCurrentChange);
  const [shown = true, setShown] = useControllable(expanded, onExpandedChange);
  const allowFocus = useAutoFocus();
  const c = withClassNames(findBar(), classNames);
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // What had focus when the bar appeared: it gets it back when the bar closes.
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!shown || !allowFocus) return;
    const was = document.activeElement as HTMLElement | null;
    opener.current = was && was !== document.body && !root.current?.contains(was) ? was : null;
    field.current?.focus({ preventScroll: true });
    field.current?.select();
  }, [shown, allowFocus]);

  const count = Math.max(0, Math.floor(total));
  const position = count ? Math.min(Math.max(at, 1), count) : 0;
  const words = !query ? "" : count ? s("position", { current: position, total: count }) : s("noResults");
  // Where the match stands is said as it changes, never on the first draw.
  useAnnounce(words);

  const move = (by: 1 | -1) => {
    if (!count) return;
    setAt(by === 1 ? (position >= count ? 1 : position + 1) : position <= 1 ? count : position - 1);
  };
  const close = () => {
    const to = opener.current;
    opener.current = null;
    if (to?.isConnected) to.focus({ preventScroll: true });
    else focusNear(root.current);
    setShown(false);
  };
  // Caught on the way down, before the field's own keys: Enter and Shift+Enter step through the matches, Escape closes the bar.
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(e);
    if (e.defaultPrevented || isComposing(e)) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Enter" && e.target === field.current) {
      e.preventDefault();
      e.stopPropagation();
      move(e.shiftKey ? -1 : 1);
    }
  };

  if (!shown) return null;
  return (
    <div ref={root} role="search" data-slot="find-bar" {...props} onKeyDownCapture={keys} className={cn(c["find-bar"], className)} style={style}>
      <SearchField
        ref={field}
        data-slot="find-bar-field"
        value={query}
        onValueChange={setQuery}
        placeholder={placeholder || s("placeholder")}
        loading={loading}
        className={c["find-bar-field"]}
      />
      {words ? (
        <span data-slot="find-bar-count" data-empty={!count || undefined} className={c["find-bar-count"]}>
          {words}
        </span>
      ) : null}
      <Button data-slot="find-bar-previous" variant="ghost" size="icon-sm" aria-label={s("previous")} disabled={!count} onClick={() => move(-1)} className={c["find-bar-previous"]}>
        <Icon name="chevron-up" />
      </Button>
      <Button data-slot="find-bar-next" variant="ghost" size="icon-sm" aria-label={s("next")} disabled={!count} onClick={() => move(1)} className={c["find-bar-next"]}>
        <Icon name="chevron-down" />
      </Button>
      <Button data-slot="find-bar-close" variant="ghost" size="icon-sm" aria-label={s("close")} onClick={close} className={c["find-bar-close"]}>
        <Icon name="x" />
      </Button>
    </div>
  );
}
