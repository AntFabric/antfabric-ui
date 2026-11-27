import { Children, createContext, isValidElement, useContext, useEffect, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cap, defineVariants, toggleGroupSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { ToggleGroup as ToggleGroupPrimitive } from "../../primitives/toggle-group";

export type ToggleGroupType = "single" | "multiple";
export type ToggleGroupSize = "sm" | "md";

const toggleGroup = defineVariants(toggleGroupSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label's line, one step over its size (1.2 drew `lineHeight: 1.2`); the digits' line is their size. Neither names a part. */
const LABEL = "block box-border m-0 whitespace-nowrap leading-[1.2]";
const DIGITS = "block leading-[1] tabular-nums";

/** What the items read from the group: how it is drawn, what is chosen and the words it says. */
const GroupContext = createContext<{ size: ToggleGroupSize; full: boolean; scrollable: boolean; chosen: string | string[]; strings?: Partial<KitStrings["toggle-group"]> }>({ size: "md", full: false, scrollable: false, chosen: "" });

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
 * A pill track of segments with one raised card on the chosen. Compose it from its parts:
 *
 *   <ToggleGroup value={filter} onValueChange={setFilter} aria-label="Notifications">
 *     <ToggleGroupItem value="all">All</ToggleGroupItem>
 *     <ToggleGroupItem value="dms">DMs<ToggleGroupCount count={2} /></ToggleGroupItem>
 *   </ToggleGroup>
 */
export function ToggleGroup<T extends ToggleGroupType = "single">({ type, value, defaultValue, onValueChange, size = "md", full = false, scrollable = false, disabled = false, className, children, strings, ...props }: ToggleGroupProps<T>) {
  const kind: ToggleGroupType = type ?? "single";
  const none: string | string[] = kind === "multiple" ? [] : "";
  const [chosen = defaultValue ?? none, setChosen] = useControllable<string | string[] | undefined>(value, onValueChange as ((next: string | string[] | undefined) => void) | undefined);
  const { "toggle-group": groupClass } = toggleGroup({ size, full, scrollable });
  const pick = (next: string | string[]) => {
    // A single group keeps one chosen: pressing the chosen one (which Radix reports as "") changes nothing.
    if (typeof next === "string" && !next) return;
    setChosen(next);
  };
  return (
    <GroupContext.Provider value={{ size, full, scrollable, chosen: chosen as string | string[], strings }}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        {...({ type: kind, value: chosen, onValueChange: pick, disabled, className: cn(groupClass, className), ...props } as ComponentProps<typeof ToggleGroupPrimitive.Root>)}
      >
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
export function ToggleGroupItem({ value, className, children, ...props }: ToggleGroupItemProps) {
  const { size, full, scrollable, chosen, strings } = useContext(GroupContext);
  const s = useStrings("toggle-group", strings);
  const state = Array.isArray(chosen) ? (chosen.includes(value) ? "on" : "off") : chosen === value ? "on" : "off";
  const forced = useForcedState();
  const { "toggle-group-item": itemClass, "toggle-group-icon": iconClass } = toggleGroup({ size, full, scrollable });
  // A `ToggleGroupCount` inside tells its segment the number (through the context, so a wrapper around it still counts).
  const [counted, setCounted] = useState<{ count: number; more: boolean } | null>(null);
  const words = wordsOf(children);
  const label = counted && words ? (counted.more ? s("labelWithCountMore", { label: words, count: counted.count }) : s("labelWithCount", { label: words, count: counted.count })) : undefined;
  return (
    <ToggleGroupPrimitive.Item data-slot="toggle-group-item" data-af-press data-af-force={forced ? FORCE[forced] : undefined} value={value} aria-label={label} className={cn(itemClass, className)} {...props}>
      <ItemContext.Provider value={{ state, register: setCounted }}>
        <PartClasses.Provider value={{ icon: { slot: "toggle-group-icon", className: iconClass } }}>
          {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
        </PartClasses.Provider>
      </ItemContext.Provider>
    </ToggleGroupPrimitive.Item>
  );
}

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
  const { size, full, scrollable, strings } = useContext(GroupContext);
  const s = useStrings("toggle-group", strings);
  const { state, register } = useContext(ItemContext);
  const { "toggle-group-count": countClass } = toggleGroup({ size, full, scrollable });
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
