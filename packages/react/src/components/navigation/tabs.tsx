import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cap, defineVariants, tabsSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Tabs as TabsPrimitive } from "../../primitives/tabs";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";

export type TabsOrientation = "horizontal" | "vertical";

const tabs = defineVariants(tabsSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label's line, one step over its size (1.2 drew `lineHeight: 1.2`); the digits' line is their size. Neither names a part. */
const LABEL = "block box-border m-0 whitespace-nowrap leading-[1.2]";
const DIGITS = "block leading-[1] tabular-nums";

/** What the list and its triggers read from the root: how the strip is drawn. */
const TabsContext = createContext<{ orientation: TabsOrientation; rule: boolean; full: boolean; strings?: Partial<KitStrings["tabs"]> }>({ orientation: "horizontal", rule: true, full: false });

/** Which tab is chosen, for each trigger's bar and count (Radix puts it on the trigger as `data-state`, but the bar is a child of its own). */
const ChosenContext = createContext<string | undefined>(undefined);

/** What a trigger's parts read from their trigger: whether it is the chosen one. */
const TriggerContext = createContext<{ state: "active" | "inactive"; register: (count: { count: number; more: boolean } | null) => void }>({ state: "inactive", register: () => {} });

export interface TabsProps extends ComponentProps<typeof TabsPrimitive.Root> {
  /** The `TabsList` and a `TabsContent` for each tab. */
  children?: ReactNode;
  /** The chosen tab's `value`. Empty, or a value no tab has, chooses none: no bar, and the first tab is the one tab stop. Left out, the tabs hold their own (start it with `defaultValue`). */
  value?: string;
  /** The starting tab of tabs that hold their own. */
  defaultValue?: string;
  /** The arrow keys that move between tabs: left and right for a horizontal list (in right-to-left, the other way round), up and down for a vertical one. */
  orientation?: TabsOrientation;
  /** The tabs share the width between them, labels centred. For a narrow column such as the project rail. */
  full?: boolean;
  /** The hairline along the list. Off when the list sits on a header that already has one. */
  rule?: boolean;
  /** Called with the `value` of the tab chosen, by a click, Enter, Space or an arrow key. */
  onValueChange?: (value: string) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
  /** The tabs' built-in text (a count's spoken and written forms) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["tabs"]>;
}

/**
 * A row of labels on a hairline with one brand bar under the chosen one. Compose it from its parts:
 *
 *   <Tabs value={panel} onValueChange={setPanel}>
 *     <TabsList aria-label="Channel shelf">
 *       <TabsTrigger value="messages">Messages</TabsTrigger>
 *       <TabsTrigger value="files">Files<TabsCount count={12} /></TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="messages">…</TabsContent>
 *   </Tabs>
 */
export function Tabs({ value, defaultValue, onValueChange, orientation = "horizontal", full = false, rule = true, className, children, strings, ...props }: TabsProps) {
  const [chosen = defaultValue, setChosen] = useControllable(value, onValueChange);
  const { tabs: rootClass } = tabs({ orientation, rule, full });
  return (
    <TabsContext.Provider value={{ orientation, rule, full, strings }}>
      <ChosenContext.Provider value={chosen}>
        <TabsPrimitive.Root data-slot="tabs" value={chosen} onValueChange={(next) => setChosen(next)} orientation={orientation} className={cn(rootClass, className)} {...props}>
          {children}
        </TabsPrimitive.Root>
      </ChosenContext.Provider>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends ComponentProps<typeof TabsPrimitive.List> {
  /** The `TabsTrigger`s. */
  children?: ReactNode;
  /** The list's accessible name. */
  "aria-label"?: string;
  /** Classes over the list, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The strip of triggers: it scrolls sideways when they do not fit (no scrollbar), and the chosen one is scrolled into view when it changes. The
 * arrow keys move between the triggers and choose as they go; Home and End go to the first and last; only one trigger is in the Tab order.
 */
export function TabsList({ className, children, ref, ...props }: TabsListProps) {
  const { orientation, rule, full } = useContext(TabsContext);
  const { "tabs-list": listClass } = tabs({ orientation, rule, full });
  const list = useRef<HTMLDivElement | null>(null);
  // A long strip scrolls the chosen tab into view when it changes, so it is never left off the edge.
  useEffect(() => {
    const el = list.current;
    if (!el || typeof MutationObserver === "undefined") return;
    const seen = new MutationObserver((records) => {
      const now = records.find((r) => r.attributeName === "data-state" && (r.target as HTMLElement).getAttribute("data-state") === "active");
      (now?.target as HTMLElement | undefined)?.scrollIntoView?.({ inline: "nearest", block: "nearest" });
    });
    seen.observe(el, { attributes: true, attributeFilter: ["data-state"], subtree: true });
    return () => seen.disconnect();
  }, []);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(listClass, className)}
      ref={(el: HTMLDivElement | null) => {
        list.current = el;
        setRef(ref, el);
      }}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  );
}

export interface TabsTriggerProps extends ComponentProps<typeof TabsPrimitive.Trigger> {
  /** The tab's key: the `value` of the `TabsContent` it opens, and what `onValueChange` reports. */
  value: string;
  /** What names the tab: its words, an `<Icon>` before them, a `TabsCount` after. Anything else after the words is a trailing slot. */
  children?: ReactNode;
  /** Dimmed, skipped by the arrow keys and not choosable. It stays in the list so its place is seen. */
  disabled?: boolean;
  /** The scope, for a label that does not say it ("Files shared in this channel"): the native tooltip. */
  title?: string;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The words of the trigger's text children: what its name starts from. */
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

/** One tab. Its name is its words and, when it has a `TabsCount`, "Files, 12" (or "Assets, more than 100" for a count that is a floor). */
export function TabsTrigger({ value, className, children, ...props }: TabsTriggerProps) {
  const { orientation, rule, full, strings } = useContext(TabsContext);
  const s = useStrings("tabs", strings);
  const current = useContext(ChosenContext);
  const state = current === value ? "active" : "inactive";
  const forced = useForcedState();
  const classes = tabs({ orientation, rule, full });
  const { "tabs-trigger": triggerClass, "tabs-indicator": indicatorClass, "tabs-icon": iconClass } = classes;
  // A `TabsCount` inside tells its trigger the number (through the context, so a wrapper around it still counts).
  const [counted, setCounted] = useState<{ count: number; more: boolean } | null>(null);
  const words = wordsOf(children);
  const label = counted && words ? (counted.more ? s("labelWithCountMore", { label: words, count: counted.count }) : s("labelWithCount", { label: words, count: counted.count })) : undefined;
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      value={value}
      aria-label={label}
      className={cn(triggerClass, className)}
      {...props}
    >
      <TriggerContext.Provider value={{ state, register: setCounted }}>
        <PartClasses.Provider value={{ icon: { slot: "tabs-icon", className: iconClass } }}>
          {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
        </PartClasses.Provider>
      </TriggerContext.Provider>
      <span aria-hidden data-slot="tabs-indicator" data-state={state} className={indicatorClass} />
    </TabsPrimitive.Trigger>
  );
}

export interface TabsCountProps extends ComponentProps<"span"> {
  /** How many are in the tab, never how many need you: a quiet bordered chip, never the brand colour. 0 draws none; over 99 reads 99+. */
  count: number;
  /** The count is a floor (a capped read): drawn `100+` and said "more than 100". */
  more?: boolean;
  /** Classes over the chip, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The chip of a tab's count, hidden from assistive technology: the trigger's name carries the number. */
export function TabsCount({ count, more = false, className, ...props }: TabsCountProps) {
  const { orientation, rule, full, strings } = useContext(TabsContext);
  const s = useStrings("tabs", strings);
  const { state, register } = useContext(TriggerContext);
  const { "tabs-count": countClass } = tabs({ orientation, rule, full });
  // The trigger's name joins the number to its words.
  useEffect(() => {
    if (count <= 0) return;
    register({ count, more });
    return () => register(null);
  }, [count, more, register]);
  if (count <= 0) return null;
  return (
    <span aria-hidden data-slot="tabs-count" data-state={state} className={cn(countClass, className)} {...props}>
      <span className={DIGITS}>{more ? s("countMore", { count }) : cap(count, 99)}</span>
    </span>
  );
}

export interface TabsContentProps extends ComponentProps<typeof TabsPrimitive.Content> {
  /** The `value` of the tab that opens this panel. */
  value: string;
  /** What the tab shows. */
  children?: ReactNode;
  /** Keeps the panel drawn (hidden) while another tab is chosen. */
  forceMount?: true;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The panel a tab opens: drawn only while its tab is chosen, named by it, and a Tab stop of its own. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  const { "tabs-content": contentClass } = tabs();
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn(contentClass, className)} {...props} />;
}
