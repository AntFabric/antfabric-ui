import { Children, createContext, isValidElement, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { comboboxSpec, defineVariants, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Command } from "../../primitives/command";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../overlays/popover";
import { joinIds, useFormField } from "./field";

export type ComboboxSize = "sm" | "md" | "lg";

const combobox = defineVariants(comboboxSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What the parts share: what is chosen, the search text, and whether the list holds one choice or many. */
interface Shared {
  /** The chosen values, always a list (a single choice is a list of one). */
  chosen: string[];
  multiple: boolean;
  choose: (value: string) => void;
  inputValue: string;
  setInputValue: (text: string) => void;
  shouldFilter: boolean;
  disabled: boolean;
  strings?: Partial<KitStrings["combobox"]>;
}
const SharedContext = createContext<Shared | null>(null);

function useShared(part: string): Shared {
  const shared = useContext(SharedContext);
  if (!shared) throw new Error(`${part} is drawn inside a Combobox`);
  return shared;
}

/** The words of a node's text children, the text search and the trigger match. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join("");

/**
 * What a `Combobox` of one choice holds is a string, and of many a list of strings; the same prop names carry both, picked by `multiple`.
 * The event is called with the same type.
 */
export interface ComboboxProps<Multiple extends boolean = false> {
  /** The parts: a `ComboboxTrigger` (with its `ComboboxValue`) and a `ComboboxContent` (with a `ComboboxInput` and a `ComboboxList`). */
  children?: ReactNode;
  /** Many choices instead of one: `value` is a list of values, a press toggles a row, and the list stays open. */
  multiple?: Multiple;
  /** The chosen row's `value`, or with `multiple` the list of them. Left out, the combobox holds its own. */
  value?: Multiple extends true ? string[] : string;
  onValueChange?: (value: Multiple extends true ? string[] : string) => void;
  /** The list is open. Left out, the combobox opens and closes itself: the trigger, a choice (one), Escape or a press outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What is typed in the search box. Left out, the combobox holds its own (and clears it as the list closes). */
  inputValue?: string;
  onInputValueChange?: (inputValue: string) => void;
  /** Whether the list narrows itself to the rows that match what is typed. Off, the app filters (rows from a server) and the list shows what it is given. */
  shouldFilter?: boolean;
  /** The name a form posts the chosen value under: a hidden input with it per chosen value. */
  name?: string;
  disabled?: boolean;
  /** This combobox's built-in text (the search's placeholder, the empty lines, the count) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["combobox"]>;
}

/**
 * Pick a value from a list you can search: a trigger that opens a panel with a search box over the rows (a Popover around cmdk's command list),
 * the trigger's width. The list narrows as you type; the arrow keys, Home and End move the highlight while focus stays in the search box, Enter
 * chooses and Escape closes. A list of a few options to point at is a Select instead.
 *
 *   <Combobox value={assignee} onValueChange={setAssignee}>
 *     <ComboboxTrigger id="assignee"><ComboboxValue placeholder="Assign to…">{name}</ComboboxValue></ComboboxTrigger>
 *     <ComboboxContent label="Assignee">
 *       <ComboboxInput placeholder="Search people" />
 *       <ComboboxList>
 *         <ComboboxEmpty />
 *         <ComboboxItem value="priya">Priya Raman<ComboboxItemDescription>@priya</ComboboxItemDescription></ComboboxItem>
 *       </ComboboxList>
 *     </ComboboxContent>
 *   </Combobox>
 */
export function Combobox<Multiple extends boolean = false>({
  children,
  multiple,
  value,
  onValueChange,
  open,
  onOpenChange,
  inputValue,
  onInputValueChange,
  shouldFilter = true,
  name,
  disabled = false,
  strings,
}: ComboboxProps<Multiple>) {
  const many = !!multiple;
  type Held = string | string[] | undefined;
  const [held, setHeld] = useControllable<Held>(value as Held, onValueChange as ((next: Held) => void) | undefined);
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const [text = "", setText] = useControllable(inputValue, onInputValueChange);
  const chosen = many ? (Array.isArray(held) ? held : []) : typeof held === "string" && held ? [held] : [];
  const choose = (next: string) => {
    if (many) setHeld(chosen.includes(next) ? chosen.filter((v) => v !== next) : [...chosen, next]);
    else {
      if (next !== held) setHeld(next);
      setOpen(false);
    }
  };
  // Closing clears the search, so the list opens whole next time.
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next && text) setText("");
  };
  return (
    <SharedContext.Provider value={{ chosen, multiple: many, choose, inputValue: text, setInputValue: setText, shouldFilter, disabled, strings }}>
      <Popover open={isOpen} onOpenChange={changeOpen}>
        {children}
      </Popover>
      {name ? chosen.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />) : null}
    </SharedContext.Provider>
  );
}

/** Every prop of a `<button>` passes through; the ones the docs name are spelt out here. */
export interface ComboboxTriggerProps extends ComponentProps<"button"> {
  /** A `ComboboxValue`, after an `<Icon>` when the chosen row has one. The trigger draws the caret itself. */
  children?: ReactNode;
  /** sm 32px toolbar · md 36px · lg 44px dialog field. */
  size?: ComboboxSize;
  /** Draws the danger edge and sets `aria-invalid`. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The id a `<Label htmlFor>` points at. Inside a Field it is the field's. */
  id?: string;
  /** The accessible name when no `<Label>` names the trigger. */
  "aria-label"?: string;
  /** Why a disabled combobox is disabled: the one case a native tooltip is the right control. */
  title?: string;
  className?: string;
}

/**
 * The field that shows the chosen value and opens the list. It is the `combobox`: name it with a `<Label htmlFor>` (or `aria-label`), which
 * lands on this button. Inside a Field it takes the field's id, label, description, error and required state.
 */
export function ComboboxTrigger({ size = "md", invalid = false, className, children, id, ...props }: ComboboxTriggerProps) {
  const shared = useShared("ComboboxTrigger");
  const form = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  const { "combobox-trigger": triggerClass, "combobox-trigger-icon": iconClass, "combobox-caret": caretClass } = combobox({ size });
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <PopoverTrigger asChild>
      <button
        type="button"
        role="combobox"
        data-slot="combobox-trigger"
        data-af-press
        data-af-force={forced ? FORCE[forced] : undefined}
        data-placeholder={shared.chosen.length ? undefined : ""}
        disabled={shared.disabled}
        id={id ?? form?.id}
        aria-labelledby={!named && form ? form.labelId : undefined}
        aria-invalid={invalid || form?.invalid || undefined}
        aria-required={form?.required || undefined}
        className={cn(triggerClass, className)}
        {...props}
        aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
      >
        <PartClasses.Provider value={{ icon: { slot: "combobox-trigger-icon", className: iconClass } }}>{children}</PartClasses.Provider>
        <PartClasses.Provider value={{ icon: { slot: "combobox-caret", className: caretClass } }}>
          <Icon name="chevron-down" />
        </PartClasses.Provider>
      </button>
    </PopoverTrigger>
  );
}

/** Every prop of a `<span>` passes through; the ones the docs name are spelt out here. */
export interface ComboboxValueProps extends ComponentProps<"span"> {
  /** Shown, in the faint ink, while nothing is chosen. */
  placeholder?: ReactNode;
  /**
   * The chosen row as the trigger shows it: its words, a `ComboboxItemDescription`. Pass it: the list is not drawn while closed, so a server
   * render cannot read the rows. Without it a multiple list says how many are chosen.
   */
  children?: ReactNode;
  className?: string;
}

/** The chosen value in the trigger, on one line, truncated; the placeholder while nothing is chosen. */
export function ComboboxValue({ placeholder, children, className, ...props }: ComboboxValueProps) {
  const shared = useShared("ComboboxValue");
  const { strings } = shared;
  const s = useStrings("combobox", strings);
  const { "combobox-value": valueClass } = combobox();
  const some = shared.chosen.length > 0;
  const said = children ?? (shared.multiple && shared.chosen.length > 1 ? s("selectedCount", { count: shared.chosen.length }) : null);
  return (
    <span data-slot="combobox-value" className={cn(valueClass, className)} {...props}>
      {some && said !== null ? said : placeholder}
    </span>
  );
}

/** Every prop of a Radix Popover's content passes through; the ones the docs name are spelt out here. */
export interface ComboboxContentProps extends Omit<ComponentProps<typeof PopoverContent>, "children"> {
  /** The `ComboboxInput` and the `ComboboxList`. */
  children?: ReactNode;
  /** The list's accessible name (the field's), which names the search box too. */
  label?: string;
  /** Where the panel opens beside the trigger. It flips to the other side when it would not fit. */
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** The gap between the trigger and the panel, in px. */
  sideOffset?: number;
  className?: string;
}

/** The open panel, in a portal (in place under `AntFabricRoot portal={false}`): the trigger's width, holding the search box and the list. */
export function ComboboxContent({ label = "", side = "bottom", align = "start", sideOffset = 6, className, style, children, ...props }: ComboboxContentProps) {
  const shared = useShared("ComboboxContent");
  const { "combobox-content": contentClass } = combobox({ multiple: shared.multiple });
  return (
    <PopoverContent asChild bare side={side} align={align} sideOffset={sideOffset} aria-label={label || undefined} className={cn(contentClass, className)} style={{ width: "var(--radix-popover-trigger-width)", ...style }} {...props}>
      <Command data-slot="combobox-content" label={label || undefined} shouldFilter={shared.shouldFilter} loop>
        {children}
      </Command>
    </PopoverContent>
  );
}

/** Every prop of cmdk's input passes through; the ones the docs name are spelt out here. */
export interface ComboboxInputProps extends Omit<ComponentProps<typeof Command.Input>, "value" | "onValueChange"> {
  /** What the empty box says. Default: the built-in "Search". */
  placeholder?: string;
  /** The accessible name when the content has no `label`. */
  "aria-label"?: string;
  className?: string;
}

/** The search box at the top of the panel. Focus stays here while the arrow keys move the highlight through the rows. */
export function ComboboxInput({ placeholder, className, ...props }: ComboboxInputProps) {
  const shared = useShared("ComboboxInput");
  const { strings } = shared;
  const s = useStrings("combobox", strings);
  const { "combobox-search": searchClass, "combobox-search-icon": iconClass, "combobox-input": inputClass } = combobox();
  return (
    <div data-slot="combobox-search" className={searchClass}>
      <PartClasses.Provider value={{ icon: { slot: "combobox-search-icon", className: iconClass } }}>
        <Icon name="search" />
      </PartClasses.Provider>
      <Command.Input
        data-slot="combobox-input"
        className={cn(inputClass, className)}
        value={shared.inputValue}
        onValueChange={shared.setInputValue}
        placeholder={placeholder ?? s("searchPlaceholder")}
        disabled={shared.disabled}
        {...props}
      />
    </div>
  );
}

/** Every prop of cmdk's list (a `role="listbox"` `<div>`) passes through. */
export interface ComboboxListProps extends ComponentProps<typeof Command.List> {
  /** A `ComboboxEmpty`, then the rows, or groups of them. */
  children?: ReactNode;
  className?: string;
}

/** The scrolling list of rows, up to 288px tall. It is the `listbox` the search box drives with `aria-activedescendant`. */
export function ComboboxList({ className, ...props }: ComboboxListProps) {
  const shared = useShared("ComboboxList");
  const { "combobox-list": listClass } = combobox();
  return <Command.List data-slot="combobox-list" aria-multiselectable={shared.multiple || undefined} className={cn(listClass, className)} {...props} />;
}

/** Every prop of cmdk's empty line passes through; the ones the docs name are spelt out here. */
export interface ComboboxEmptyProps extends ComponentProps<typeof Command.Empty> {
  /** Words of the app's own, over the built-in ones. */
  children?: ReactNode;
  className?: string;
}

/**
 * The line shown when no row matches: said once to a screen reader as it appears. cmdk counts the rows after it mounts, so a server render (or the
 * first client frame) would show the line beside rows that match: it is left out until the count is in.
 */
export function ComboboxEmpty({ className, children, ...props }: ComboboxEmptyProps) {
  const shared = useShared("ComboboxEmpty");
  const { strings } = shared;
  const s = useStrings("combobox", strings);
  const { "combobox-empty": emptyClass } = combobox();
  const [counted, setCounted] = useState(false);
  useEffect(() => setCounted(true), []);
  const words = shared.inputValue ? s("emptyFiltered", { filter: shared.inputValue }) : s("empty");
  if (!counted) return null;
  return <Command.Empty data-slot="combobox-empty" className={cn(emptyClass, className)} {...props}>{children ?? <Said words={words} />}</Command.Empty>;
}

/** The empty line's words, announced once when the line appears (it is only drawn while there is nothing to choose). */
function Said({ words }: { words: string }) {
  useEffect(() => announce(words), [words]);
  return words;
}

/** Every prop of cmdk's group passes through; the ones the docs name are spelt out here. */
export interface ComboboxGroupProps extends Omit<ComponentProps<typeof Command.Group>, "heading"> {
  /** The group's heading, which names the group. */
  heading?: ReactNode;
  /** The group's rows. */
  children?: ReactNode;
  className?: string;
}

/** Rows under one heading. A group none of whose rows match the search is left out. */
export function ComboboxGroup({ heading, className, ...props }: ComboboxGroupProps) {
  const { "combobox-group": groupClass, "combobox-label": labelClass } = combobox();
  return (
    <Command.Group
      data-slot="combobox-group"
      heading={heading ? <span data-slot="combobox-label" className={labelClass}>{heading}</span> : undefined}
      className={cn(groupClass, className)}
      {...props}
    />
  );
}

/** Every prop of cmdk's separator passes through. */
export interface ComboboxSeparatorProps extends ComponentProps<typeof Command.Separator> {
  className?: string;
}

/** The hairline between two groups; hidden while a search narrows the list. */
export function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  const { "combobox-separator": separatorClass } = combobox();
  return <Command.Separator data-slot="combobox-separator" className={cn(separatorClass, className)} {...props} />;
}

/** Every prop of cmdk's item passes through; the ones the docs name are spelt out here. */
export interface ComboboxItemProps extends Omit<ComponentProps<typeof Command.Item>, "onSelect" | "value"> {
  /** What choosing the row sets the combobox's `value` to (or adds to it, with `multiple`). Never empty. */
  value: string;
  /** In order: an `<Icon>` or an `<Avatar>` before the words, the words, a `ComboboxItemDescription` after them. */
  children?: ReactNode;
  /** Shown faded; the keys skip it, and a press does nothing. */
  disabled?: boolean;
  /** The text a search matches, when the words are not plain text. */
  textValue?: string;
  /** More words a search matches (a handle, an email), beside the row's own. */
  keywords?: string[];
  /** The row was chosen. Called after the combobox's own `onValueChange`. */
  onSelect?: () => void;
  /** The row's tooltip. Default: its words, so a truncated label can still be read. */
  title?: string;
  className?: string;
}

/** Children before the first words lead the row (an icon, an avatar); the words and what follows them are the row's text. */
function splitRow(children: ReactNode): { leading: ReactNode[]; text: ReactNode[]; words: string } {
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  const at = first < 0 ? 0 : first;
  const text = list.slice(at);
  return { leading: list.slice(0, at), text, words: wordsOf(text) };
}

/** One row: its icon or avatar, its words (on one line, truncated) and, when it is chosen, a brand dot (one choice) or a tick (many). */
export function ComboboxItem({ value, textValue, keywords, onSelect, className, children, title, ...props }: ComboboxItemProps) {
  const shared = useShared("ComboboxItem");
  const {
    "combobox-item": itemClass,
    "combobox-item-icon": iconClass,
    "combobox-item-text": textClass,
    "combobox-item-indicator": indicatorClass,
  } = combobox({ multiple: shared.multiple });
  const { leading, text, words } = splitRow(children);
  const on = shared.chosen.includes(value);
  return (
    <Command.Item
      data-slot="combobox-item"
      data-af-press
      data-state={on ? "checked" : "unchecked"}
      aria-checked={on}
      value={value}
      keywords={[textValue ?? words, ...(keywords ?? [])]}
      title={title ?? (words || undefined)}
      onSelect={() => {
        shared.choose(value);
        onSelect?.();
      }}
      className={cn(itemClass, className)}
      {...props}
    >
      {/* Only a leading <Icon> is the row's icon part; an Avatar draws its own (its agent badge's icon stays its own). */}
      {leading.map((c, i) =>
        isValidElement(c) && c.type === Icon ? (
          <PartClasses.Provider key={c.key ?? i} value={{ icon: { slot: "combobox-item-icon", className: iconClass } }}>
            {c}
          </PartClasses.Provider>
        ) : (
          c
        ),
      )}
      <span data-slot="combobox-item-text" className={textClass}>
        {text}
      </span>
      {on ? (
        shared.multiple ? (
          <PartClasses.Provider value={{ icon: { slot: "combobox-item-indicator", className: indicatorClass } }}>
            <Icon name="check" />
          </PartClasses.Provider>
        ) : (
          <span data-slot="combobox-item-indicator" className={indicatorClass} />
        )
      ) : null}
    </Command.Item>
  );
}

/** Every prop of a `<span>` passes through. */
export interface ComboboxItemDescriptionProps extends ComponentProps<"span"> {
  /** Supporting text: a handle, a count, a status. */
  children?: ReactNode;
  className?: string;
}

/** Supporting text after a row's words (or the chosen value's), muted, on the same line. */
export function ComboboxItemDescription({ className, ...props }: ComboboxItemDescriptionProps) {
  const { "combobox-item-description": descriptionClass } = combobox();
  return <span data-slot="combobox-item-description" className={cn(descriptionClass, className)} {...props} />;
}
