import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from "react";
import { cap, defineVariants, toggleGroupSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { ToggleGroup as ToggleGroupPrimitive } from "../../primitives/toggle-group";

export type ToggleGroupType = "single" | "multiple";
export type ToggleGroupSize = "sm" | "md";

const toggleGroup = defineVariants(toggleGroupSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label's line, one step over its size (1.2 drew `lineHeight: 1.2`); the digits' line is their size. Neither names a part. */
const LABEL = "block relative box-border m-0 whitespace-nowrap leading-[1.2]";
const DIGITS = "block leading-[1] tabular-nums";

/** What the items read from the group: how it is drawn, what is chosen and the words it says. */
const GroupContext = createContext<{ type: ToggleGroupType; size: ToggleGroupSize; full: boolean; scrollable: boolean; chosen: string | string[]; slid: boolean; strings?: Partial<KitStrings["toggle-group"]>; byArrow: { current: boolean }; choose: (value: string) => void }>({ type: "single", size: "md", full: false, scrollable: false, chosen: "", slid: false, byArrow: { current: false }, choose: () => {} });

/** Where the chosen segment is in its track, in the track's own pixels: what the sliding card is placed from. */
interface Slot { x: number; y: number; w: number; h: number }

/** What an item's count reads from its item: whether it is chosen, and where it tells the item its number. */
const ItemContext = createContext<{ state: "on" | "off"; register: (count: { count: number; more: boolean } | null) => void }>({ state: "off", register: () => {} });

/** Every prop of a `<div role="group">` passes through (a single group is a `radiogroup`); the ones the docs name are spelt out here. */
export interface ToggleGroupProps<T extends ToggleGroupType = "single"> extends Omit<ComponentProps<"div">, "defaultValue" | "dir" | "onChange"> {
  /** The `ToggleGroupItem`s. */
  children?: ReactNode;
  /** `single` keeps one chosen (pressing the chosen one changes nothing), a segmented control. `multiple` lets each be on or off, a row of filters. */
  type?: T;
  /** What is chosen: an item's `value` for `single` (`""` or a value no item has, chooses none), the list of them for `multiple`. Left out, the group holds its own (start it with `defaultValue`). */
  value?: T extends "multiple" ? string[] : string;
  /** What a group that holds its own starts with. */
  defaultValue?: T extends "multiple" ? string[] : string;
  /** md is the 32px strip. sm is a 28px strip for a dense rail. */
  size?: ToggleGroupSize;
  /** Stretch the track to its column. Segments share the SPARE width, so a long label keeps its words. */
  full?: boolean;
  /** The track scrolls sideways instead of squeezing, for labels that cannot fit (localised copy, 130% text). */
  scrollable?: boolean;
  /** The whole group, for a write in flight or a person who may read but not change it. */
  disabled?: boolean;
  /** Called with what the press, or the key, chose: the item's `value` (`single`) or the list of them (`multiple`). */
  onValueChange?: (value: T extends "multiple" ? string[] : string) => void;
  /** The group's accessible name. */
  "aria-label"?: string;
  /** The id of the panel the group switches, so a screen reader can jump to it. */
  "aria-controls"?: string;
  /** Classes over the track, merged over its own. */
  className?: string;
  style?: CSSProperties;
  /** The group's built-in text (a count's spoken and written forms) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toggle-group"]>;
}

/**
 * A pill track of segments with one raised card under the chosen, sliding to the next when the choice moves. Compose it from its parts:
 *
 *   <ToggleGroup value={filter} onValueChange={setFilter} aria-label="Notifications">
 *     <ToggleGroupItem value="all">All</ToggleGroupItem>
 *     <ToggleGroupItem value="dms">DMs<ToggleGroupCount count={2} /></ToggleGroupItem>
 *   </ToggleGroup>
 */
export function ToggleGroup<T extends ToggleGroupType = "single">({ type, value, defaultValue, onValueChange, size = "md", full = false, scrollable = false, disabled = false, className, children, strings, ref, onKeyDown, ...props }: ToggleGroupProps<T>) {
  const kind: ToggleGroupType = type ?? "single";
  const none: string | string[] = kind === "multiple" ? [] : "";
  const [chosen = defaultValue ?? none, setChosen] = useControllable<string | string[] | undefined>(value, onValueChange as ((next: string | string[] | undefined) => void) | undefined);
  const { "toggle-group": groupClass, "toggle-group-card": cardClass } = toggleGroup({ type: kind, size, full, scrollable });
  const pick = (next: string | string[]) => {
    // A single group keeps one chosen: pressing the chosen one (which Radix reports as "") changes nothing.
    if (typeof next === "string" && !next) return;
    setChosen(next);
  };

  // A single group is a radiogroup, where the arrow keys choose as they move: focus that arrives by an arrow key (or Home, End) chooses its segment.
  const byArrow = useRef(false);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);
  const choose = (next: string) => pick(next);

  // ONE card travels between segments (one chosen). It is measured after mount; until then (and on the server) the chosen segment draws its own,
  // in the same place. A value that matches no segment is no card.
  const track = useRef<HTMLDivElement | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  useEffect(() => {
    const strip = track.current;
    if (!strip || kind !== "single") return;
    const measure = () => {
      const el = strip.querySelector<HTMLElement>('[data-slot="toggle-group-item"][data-state="on"]');
      const next = el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null;
      setSlot((was) => (was && next && was.x === next.x && was.y === next.y && was.w === next.w && was.h === next.h ? was : next));
    };
    measure();
    // A test DOM has no ResizeObserver: the card is measured once.
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(strip);
    return () => watch.disconnect();
  }, [chosen, kind, size, full, scrollable, children]);
  const slid = kind === "single" && slot !== null;
  return (
    <GroupContext.Provider value={{ type: kind, size, full, scrollable, chosen: chosen as string | string[], slid, strings, byArrow, choose }}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        {...({ type: kind, value: chosen, onValueChange: pick, disabled, className: cn(groupClass, className), ...props } as ComponentProps<typeof ToggleGroupPrimitive.Root>)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          // Radix moves focus a tick after the key: the flag lives until then. A modified key (Alt+Arrow, Cmd+Arrow) is not the group's.
          if (kind !== "single" || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
          byArrow.current = true;
          clearTimeout(settle.current);
          settle.current = setTimeout(() => (byArrow.current = false), 50);
        }}
        ref={(el: HTMLDivElement | null) => {
          track.current = el;
          setRef(ref as Ref<HTMLDivElement> | undefined, el);
        }}
      >
        {slot && kind === "single" && (
          <span
            aria-hidden
            data-slot="toggle-group-card"
            className={cn(cardClass, "top-0 left-0 w-(--card-w) h-(--card-h) translate-card transition-slide")}
            style={{ "--card-x": `${slot.x}px`, "--card-y": `${slot.y}px`, "--card-w": `${slot.w}px`, "--card-h": `${slot.h}px` } as CSSProperties}
          />
        )}
        {children}
      </ToggleGroupPrimitive.Root>
    </GroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<ComponentProps<typeof ToggleGroupPrimitive.Item>, "value"> {
  /** The segment's key: what the group's `value` holds and `onValueChange` reports. */
  value: string;
  /** What names the segment: its words, an `<Icon>` before them (or alone, with an `aria-label`), a `ToggleGroupCount` after. */
  children?: ReactNode;
  /** Dimmed, skipped by the arrow keys and not choosable. It stays in the group so its place is seen. */
  disabled?: boolean;
  /** Classes over the segment, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The words of the item's text children: what its name starts from. */
function wordsOf(children: ReactNode): string {
  let words = "";
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (typeof child === "string" || typeof child === "number") words += (words ? " " : "") + child;
      else if (isValidElement(child)) walk((child.props as { children?: ReactNode }).children);
    });
  walk(children);
  return words;
}

/** One segment. Its name is its words and, when it has a `ToggleGroupCount`, "Mentions, 3" (or "Assets, more than 100" for a count that is a floor). */
export function ToggleGroupItem({ value, className, children, onFocus, ...props }: ToggleGroupItemProps) {
  const { type, size, full, scrollable, chosen, slid, strings, byArrow, choose } = useContext(GroupContext);
  const s = useStrings("toggle-group", strings);
  const state = Array.isArray(chosen) ? (chosen.includes(value) ? "on" : "off") : chosen === value ? "on" : "off";
  const forced = useForcedState();
  const { "toggle-group-item": itemClass, "toggle-group-icon": iconClass, "toggle-group-card": cardClass } = toggleGroup({ type, size, full, scrollable });
  // A `ToggleGroupCount` inside tells its segment the number (through the context, so a wrapper around it still counts).
  const [counted, setCounted] = useState<{ count: number; more: boolean } | null>(null);
  const words = wordsOf(children);
  const label = counted && words ? (counted.more ? s("labelWithCountMore", { label: words, count: counted.count }) : s("labelWithCount", { label: words, count: counted.count })) : undefined;
  return (
    <ToggleGroupPrimitive.Item data-slot="toggle-group-item" data-af-press data-af-force={forced ? FORCE[forced] : undefined} value={value}
      aria-label={label}
      className={cn(itemClass, "z-1", className)}
      onFocus={(e) => {
        onFocus?.(e);
        // Selection follows focus in a single group: the arrow keys choose the segment they land on (a disabled one is never landed on).
        if (type === "single" && byArrow.current && state !== "on" && !props.disabled) choose(value);
      }}
      {...props}
    >
      {/* Before the strip is measured the chosen segment draws its own card, inset over its transparent edge. */}
      {type === "single" && state === "on" && !slid && <span aria-hidden data-slot="toggle-group-card" className={cn(cardClass, "-inset-px -z-1")} />}
      <ItemContext.Provider value={{ state, register: setCounted }}>
        <PartClasses.Provider value={{ icon: { slot: "toggle-group-icon", className: iconClass } }}>
          {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
        </PartClasses.Provider>
      </ItemContext.Provider>
    </ToggleGroupPrimitive.Item>
  );
}

/** The sliding card has no props of its own: its look is the spec's and its place is measured. */
export interface ToggleGroupCardProps extends ComponentProps<"span"> {}

export interface ToggleGroupCountProps extends ComponentProps<"span"> {
  /** How many are in the segment, never how many need you: a quiet bordered chip, never the brand colour. 0 draws none; over 99 reads 99+. */
  count: number;
  /** The count is a floor (a capped read): drawn `100+` and said "more than 100". */
  more?: boolean;
  /** Classes over the chip, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The chip of a segment's count, hidden from assistive technology: the segment's name carries the number. */
export function ToggleGroupCount({ count, more = false, className, ...props }: ToggleGroupCountProps) {
  const { type, size, full, scrollable, strings } = useContext(GroupContext);
  const s = useStrings("toggle-group", strings);
  const { state, register } = useContext(ItemContext);
  const { "toggle-group-count": countClass } = toggleGroup({ type, size, full, scrollable });
  // The segment's name joins the number to its words.
  useEffect(() => {
    if (count <= 0) return;
    register({ count, more });
    return () => register(null);
  }, [count, more, register]);
  if (count <= 0) return null;
  return (
    <span aria-hidden data-slot="toggle-group-count" data-state={state} className={cn(countClass, className)} {...props}>
      <span className={DIGITS}>{more ? s("countMore", { count }) : cap(count, 99)}</span>
    </span>
  );
}
