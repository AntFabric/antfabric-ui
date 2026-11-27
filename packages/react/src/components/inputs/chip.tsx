import { Children, useEffect, useRef, type CSSProperties, type MouseEventHandler, type ReactNode } from "react";
import { cap, chipSpec, defineVariants, textOf, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { focusDropped } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { splitRootProps, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";

export type ChipVariant = "filter" | "suggestion" | "object";
export type ChipColor = "ink" | "indigo" | "green" | "ochre" | "red" | "agent";

const chip = defineVariants(chipSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:` also match `[data-af-force~=…]`; the row carries it). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label's line, one step over its size: text children on one line, truncated. It names no part. */
const LABEL = "block box-border m-0 min-w-0 wrap-anywhere truncate leading-[1.2]";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ChipSlot = "chip-main" | "chip-icon" | "chip-count" | "chip-dot" | "chip-remove" | "chip-remove-icon";

/** `id`, `aria-*` and `ref` name the chip's button; `className` and `data-*` go on the root (`splitRootProps`). */
export interface ChipProps extends RootProps<HTMLButtonElement> {
  /** The content, in order: an `<Icon>` before the words, then the words (one line, truncated). */
  children?: ReactNode;
  /** The chip's accessible name and tooltip. Left out, it is the words in `children`; a chip of an icon alone needs one. */
  label?: string;
  /** filter narrows what you are looking at. suggestion is a prompt under the composer. object is a saved thing (a project, a saved search) and is the only chip allowed the brand colour. */
  variant?: ChipVariant;
  /** filter: the chosen filter — ink fill. suggestion: the highlighted prompt — the hover look, never the brand colour. */
  selected?: boolean;
  /** How many are in there — a quiet number after the label, never a brand-coloured badge. 0 draws nothing unless `showZero`. */
  count?: number;
  /** Draws a count of 0 too ("DMs 0"), for a row where nothing in it is an answer. Off, 0 draws nothing. */
  showZero?: boolean;
  /** A colour marker before the words, an identity colour (the palette for a person's or thing's colour). The words still say the meaning. */
  color?: ChipColor;
  /** Adds a ✕ with its own label ("Remove From: Sam Lee") as a second target. */
  removable?: boolean;
  /** The chip has been removed and draws nothing. The ✕ only reports `onRemove`: the app drops the chip from its list, or sets this. */
  removed?: boolean;
  disabled?: boolean;
  /** Classes over the row, merged over the chip's own. */
  className?: string;
  /** Classes per part, by `data-slot` (chip-main, chip-icon, chip-count, chip-dot, chip-remove, chip-remove-icon), merged over each part's own. */
  classNames?: Partial<Record<ChipSlot, string>>;
  /** filter: called with `selected` as the press leaves it, flipped. A suggestion or object chip never changes `selected` itself. */
  onSelectedChange?: (selected: boolean) => void;
  /** The chip was clicked. Its `selected` changes through `onSelectedChange`. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onRemove?: () => void;
  /** This chip's built-in text (the ✕'s label, the count in its name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["chip"]>;
  style?: CSSProperties;
}

/**
 * A small labelled pill in three kinds: a filter that goes ink when chosen, a suggestion the app offers, an object that is a saved thing. Any can carry
 * a count or a ✕. Its children are its content (an `<Icon>` before the words); the chip and its ✕ are two sibling buttons.
 *
 *   <Chip selected onSelectedChange={…}><Icon name="hash" />Channels</Chip>
 */
export function Chip({
  children,
  label,
  variant = "filter",
  selected,
  count,
  showZero = false,
  color,
  removable = false,
  removed = false,
  disabled = false,
  className,
  classNames,
  onSelectedChange,
  onClick,
  onRemove,
  strings,
  style,
  ...rest
}: ChipProps) {
  const s = useStrings("chip", strings);
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: the row writes it on itself.
  const forced = useForcedState();
  const off = disabled || forced === "disabled";
  const [on = false, setOn] = useControllable(selected, onSelectedChange);
  const base = chip({ variant, selected: on, removable, disabled: off, color });
  const merged = (slot: keyof typeof base) => cn(base[slot], classNames?.[slot as ChipSlot]);
  const { chip: rootClass, "chip-main": mainClass, "chip-icon": iconClass, "chip-count": countClass, "chip-dot": dotClass, "chip-remove": removeClass, "chip-remove-icon": removeIconClass } = {
    chip: merged("chip"),
    "chip-main": merged("chip-main"),
    "chip-icon": merged("chip-icon"),
    "chip-count": merged("chip-count"),
    "chip-dot": merged("chip-dot"),
    "chip-remove": merged("chip-remove"),
    "chip-remove-icon": merged("chip-remove-icon"),
  };
  const rootRef = useRef<HTMLDivElement>(null);
  // The ✕ only reports: the chip stays until the app drops it (unmounts it or sets `removed`). Where focus goes then is noted at the press,
  // while the neighbours are still there, and used once the chip has gone, only if focus fell to the page with it.
  const heir = useRef<{ to: HTMLElement; holder: boolean } | null>(null);
  const drop = () => {
    const me = rootRef.current;
    if (me && me.contains(document.activeElement)) {
      const near = (el: Element | null) => el?.querySelector<HTMLElement>("button:not(:disabled)") ?? null;
      const to = near(me.nextElementSibling) ?? near(me.previousElementSibling);
      heir.current = to ? { to, holder: false } : me.parentElement ? { to: me.parentElement, holder: true } : null;
    }
    onRemove?.();
  };
  useEffect(() => {
    if (removed) return;
    // Runs once the app has set `removed` or unmounted the chip: the next chip, else the previous one, else the row that held it.
    return () => {
      const next = heir.current;
      heir.current = null;
      if (!next?.to.isConnected || !focusDropped()) return;
      if (next.holder && !next.to.hasAttribute("tabindex")) next.to.setAttribute("tabindex", "-1");
      next.to.focus({ preventScroll: true });
    };
  }, [removed]);
  if (removed) return null;
  const pass = splitRootProps(rest);
  const name = label ?? textOf(children);
  const shown = count !== undefined && (count > 0 || (showZero && count === 0));
  return (
    <div
      ref={rootRef}
      data-slot="chip"
      data-af-force={forced && forced !== "disabled" ? FORCE[forced] : undefined}
      {...pass.root}
      className={cn(rootClass, className)}
      style={style}
    >
      <button
        type="button"
        data-slot="chip-main"
        data-af-press
        aria-pressed={variant === "filter" ? on : undefined}
        aria-label={name ? (shown ? s("labelWithCount", { label: name, count: count as number }) : name) : undefined}
        title={name || undefined}
        disabled={off}
        onClick={(e) => {
          // Only a filter toggles: a suggestion's or an object's `selected` is the app's highlight, never left on by a press.
          if (variant === "filter") setOn(!on);
          onClick?.(e);
        }}
        onKeyDown={(e) => {
          if (removable && (e.key === "Backspace" || e.key === "Delete")) {
            e.preventDefault();
            // A held key repeats: one removal per press, so the chips that take focus after this one are not removed with it.
            if (!e.repeat) drop();
          }
        }}
        {...pass.control}
        className={mainClass}
      >
        {color ? <span aria-hidden data-slot="chip-dot" className={dotClass} /> : null}
        <PartClasses.Provider value={{ icon: { slot: "chip-icon", className: iconClass } }}>
          {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
        </PartClasses.Provider>
        {shown ? (
          <span aria-hidden data-slot="chip-count" className={countClass}>
            {cap(count as number, 99)}
          </span>
        ) : null}
      </button>
      {removable && (
        <button
          type="button"
          data-slot="chip-remove"
          data-af-press
          aria-label={s("remove", { label: name })}
          title={s("removeTitle")}
          disabled={off}
          onClick={drop}
          className={removeClass}
        >
          <PartClasses.Provider value={{ icon: { slot: "chip-remove-icon", className: removeIconClass } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        </button>
      )}
    </div>
  );
}
