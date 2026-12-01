import { Children, createContext, isValidElement, useContext, useState, type ComponentProps, type ReactNode } from "react";
import { defineVariants, selectSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { Select as SelectPrimitive } from "../../primitives/select";
import { inlinePortal } from "../../primitives/portal-mode";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { usePopperLayer } from "../../lib/layer";
import { joinIds, useFormField } from "./field";

export type SelectSize = "sm" | "md" | "lg";
export type SelectVariant = "field" | "chip" | "link";

const select = defineVariants(selectSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Renders in place under `AntFabricRoot portal={false}` (the catalogue, the checks), through Radix's portal anywhere else. */
const Portal = inlinePortal(SelectPrimitive.Portal);

/** The scroll arrows Radix draws at the list's ends once the browser measures an overflow; no server render has one, so no spec slot holds them. */
const SCROLL_BUTTON = "flex items-center justify-center py-1 cursor-default text-foreground-faint";

/**
 * The trigger's variant, for the list: a link trigger's list is at least 200px and as wide as it needs. The trigger writes it as it renders and
 * the list, drawn after it, reads it, on the server as in the browser; a box, not state, so the trigger never re-renders its parent.
 */
const TriggerVariant = createContext<{ variant: SelectVariant }>({ variant: "field" });

/** Every prop of Radix's `Select.Root` passes through; the ones the docs name are spelt out here. */
export interface SelectProps extends ComponentProps<typeof SelectPrimitive.Root> {
  /** The parts: a `SelectTrigger` (with its `SelectValue`) and a `SelectContent` (with its `SelectItem`s). */
  children?: ReactNode;
  /** The chosen item's `value`. Left out, the select holds its own (start it with `defaultValue`). */
  value?: string;
  onValueChange?: (value: string) => void;
  /** The list is open. Left out, the select opens and closes itself: the trigger, a choice, Escape or a press outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The name a form posts the chosen value under: the select writes a hidden native `<select>` with it. */
  name?: string;
  disabled?: boolean;
  /** A form refuses to submit while nothing is chosen. */
  required?: boolean;
}

/**
 * Pick one value from a list: a trigger that opens a list drawn by this design (never the OS's own popup), the trigger's width, with the chosen
 * row marked by the brand dot. Radix owns the behaviour: the arrow keys, Home and End, type-ahead, Enter and Space, Escape and focus back on the
 * trigger, a press outside.
 *
 *   <Label htmlFor="assignee">Assignee</Label>
 *   <Select value={assignee} onValueChange={setAssignee}>
 *     <SelectTrigger id="assignee"><SelectValue placeholder="Select…">{name}</SelectValue></SelectTrigger>
 *     <SelectContent>
 *       <SelectItem value="priya">Priya Raman<SelectItemDescription>@priya</SelectItemDescription></SelectItem>
 *     </SelectContent>
 *   </Select>
 */
export function Select({ children, ...props }: SelectProps) {
  const [box] = useState<{ variant: SelectVariant }>(() => ({ variant: "field" }));
  return (
    <TriggerVariant.Provider value={box}>
      <SelectPrimitive.Root {...props}>{children}</SelectPrimitive.Root>
    </TriggerVariant.Provider>
  );
}

/** Every prop of a `<button>` passes through (Radix's `Select.Trigger`); the ones the docs name are spelt out here. */
export interface SelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  /** A `SelectValue`, after an `<Icon>` when the chosen row has one. The trigger draws the caret itself. */
  children?: ReactNode;
  /** field is the bordered box every dialog uses. chip is the ticket table's 26px recessed control. link has no box: the value and a caret. */
  variant?: SelectVariant;
  /** sm 32px toolbar · md 36px · lg 44px dialog field. */
  size?: SelectSize;
  /** Draws the danger edge and sets `aria-invalid`. Inside a FormField with an error it is on already. */
  invalid?: boolean;
  /** The id a `<Label htmlFor>` points at. Inside a FormField it is the field's. */
  id?: string;
  /** The accessible name when no `<Label>` names the trigger. */
  "aria-label"?: string;
  /** Why a disabled select is disabled: the one case a native tooltip is the right control. */
  title?: string;
  /** Classes over the trigger, merged over its own. */
  className?: string;
}

/**
 * The field that shows the chosen value and opens the list. It is the `combobox`: name it with a `<Label htmlFor>` (or `aria-label`), which
 * lands on this button, not on a wrapper. Inside a 1.2 FormField it takes the field's id, label, description, error and required state.
 */
export function SelectTrigger({ variant = "field", size = "md", invalid = false, className, children, id, ...props }: SelectTriggerProps) {
  const form = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  useContext(TriggerVariant).variant = variant;
  const { "select-trigger": triggerClass, "select-trigger-icon": iconClass, "select-caret": caretClass } = select({ variant, size });
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      id={id ?? form?.id}
      // Inside a FormField with no name of its own, the field's label names it.
      aria-labelledby={!named && form ? form.labelId : undefined}
      aria-invalid={invalid || form?.invalid || undefined}
      aria-required={form?.required || undefined}
      className={cn(triggerClass, className)}
      {...props}
      aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
    >
      <PartClasses.Provider value={{ icon: { slot: "select-trigger-icon", className: iconClass } }}>{children}</PartClasses.Provider>
      <PartClasses.Provider value={{ icon: { slot: "select-caret", className: caretClass } }}>
        <Icon name="chevron-down" />
      </PartClasses.Provider>
    </SelectPrimitive.Trigger>
  );
}

/** Every prop of Radix's `Select.Value` (a `<span>`) passes through; the ones the docs name are spelt out here. */
export interface SelectValueProps extends ComponentProps<typeof SelectPrimitive.Value> {
  /** Shown, in the faint ink, while nothing is chosen. */
  placeholder?: ReactNode;
  /**
   * The chosen row as the trigger shows it: its words, a `SelectItemDescription`. Pass it: a server render cannot read the list, which is
   * not drawn while closed, so without children the value appears only once the page is running.
   */
  children?: ReactNode;
  className?: string;
}

/**
 * The chosen value in the trigger, on one line, truncated; the placeholder while nothing is chosen. Radix's `Select.Value` drops `className`,
 * so the part is a span around it.
 */
export function SelectValue({ className, ...props }: SelectValueProps) {
  const { "select-value": valueClass } = select();
  return (
    <span data-slot="select-value" className={cn(valueClass, className)}>
      <SelectPrimitive.Value {...props} />
    </span>
  );
}

/** Every prop of Radix's `Select.Content` passes through; the ones the docs name are spelt out here. */
export interface SelectContentProps extends ComponentProps<typeof SelectPrimitive.Content> {
  /** The rows: `SelectItem`s, or `SelectGroup`s of them with a `SelectLabel` and `SelectSeparator`s between. */
  children?: ReactNode;
  /** popper (the default) opens the list under the trigger, its width; item-aligned lays the chosen row over the trigger, as macOS does. */
  position?: "popper" | "item-aligned";
  /** Where the list opens beside the trigger. It flips to the other side when it would not fit (collision handling). */
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** The gap between the trigger and the list, in px. */
  sideOffset?: number;
  className?: string;
  /** The phone's sheet title. The web's list has none: it is left out here, not drawn as a tooltip. */
  title?: string;
}

/** The open list, drawn in a portal (in place under `AntFabricRoot portal={false}`): it pops in from its top edge, up to 320px tall, and scrolls. */
export function SelectContent({ position = "popper", side = "bottom", align = "start", sideOffset = 6, className, children, title: _title, ...props }: SelectContentProps) {
  const layer = usePopperLayer();
  const { variant } = useContext(TriggerVariant);
  const popper = position === "popper";
  const { "select-content": contentClass } = select({ variant });
  return (
    <Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-variant={variant === "link" ? "link" : undefined}
        position={position}
        side={popper ? side : undefined}
        align={popper ? align : undefined}
        sideOffset={popper ? sideOffset : undefined}
        className={cn(contentClass, layer, className)}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </Portal>
  );
}

/** Every prop of Radix's `Select.Group` (a `<div role="group">`) passes through. */
export interface SelectGroupProps extends ComponentProps<typeof SelectPrimitive.Group> {
  /** A `SelectLabel`, then the group's `SelectItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A group of rows under one heading. */
export function SelectGroup({ className, ...props }: SelectGroupProps) {
  const { "select-group": groupClass } = select();
  return <SelectPrimitive.Group data-slot="select-group" className={cn(groupClass, className)} {...props} />;
}

/** Every prop of Radix's `Select.Label` passes through. */
export interface SelectLabelProps extends ComponentProps<typeof SelectPrimitive.Label> {
  /** The group's heading. */
  children?: ReactNode;
  className?: string;
}

/** A group's heading, which names the group. Not a row: the keys skip it. */
export function SelectLabel({ className, ...props }: SelectLabelProps) {
  const { "select-label": labelClass } = select();
  return <SelectPrimitive.Label data-slot="select-label" className={cn(labelClass, className)} {...props} />;
}

/** Every prop of Radix's `Select.Item` passes through; the ones the docs name are spelt out here. */
export interface SelectItemProps extends ComponentProps<typeof SelectPrimitive.Item> {
  /** What choosing the row sets the select's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>` or an `<Avatar>` before the words, the words, a `SelectItemDescription` after them. */
  children?: ReactNode;
  /** Shown faded; the keys and type-ahead skip it, and a press does nothing. */
  disabled?: boolean;
  /** The text type-ahead matches, when the words are not plain text. */
  textValue?: string;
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
  return { leading: list.slice(0, at), text, words: text.filter((c) => typeof c === "string" || typeof c === "number").join("") };
}

/** One row: its icon or avatar, its words (on one line, truncated) and the brand dot when it is the chosen one. */
export function SelectItem({ className, children, title, ...props }: SelectItemProps) {
  const { "select-item": itemClass, "select-item-icon": iconClass, "select-item-text": textClass, "select-item-indicator": indicatorClass } = select();
  const { leading, text, words } = splitRow(children);
  return (
    <SelectPrimitive.Item data-slot="select-item" data-af-press title={title ?? (words || undefined)} className={cn(itemClass, className)} {...props}>
      {/* Only a leading <Icon> is the row's icon part; an Avatar draws its own (its agent badge's icon stays its own). */}
      {leading.map((c, i) =>
        isValidElement(c) && c.type === Icon ? (
          <PartClasses.Provider key={c.key ?? i} value={{ icon: { slot: "select-item-icon", className: iconClass } }}>
            {c}
          </PartClasses.Provider>
        ) : (
          c
        ),
      )}
      {/* Radix's ItemText drops `className`: the part is the span around it, which truncates the words inside. */}
      <span data-slot="select-item-text" className={textClass}>
        <SelectPrimitive.ItemText>{text}</SelectPrimitive.ItemText>
      </span>
      <SelectPrimitive.ItemIndicator data-slot="select-item-indicator" className={indicatorClass} />
    </SelectPrimitive.Item>
  );
}

/** Every prop of a `<span>` passes through. */
export interface SelectItemDescriptionProps extends ComponentProps<"span"> {
  /** Supporting text: a handle, a count, a status. */
  children?: ReactNode;
  className?: string;
}

/** Supporting text after a row's words (or the chosen value's), muted, on the same line. */
export function SelectItemDescription({ className, ...props }: SelectItemDescriptionProps) {
  const { "select-item-description": descriptionClass } = select();
  return <span data-slot="select-item-description" className={cn(descriptionClass, className)} {...props} />;
}

/** Every prop of Radix's `Select.Separator` passes through. */
export interface SelectSeparatorProps extends ComponentProps<typeof SelectPrimitive.Separator> {
  className?: string;
}

/** The hairline between two groups. */
export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  const { "select-separator": separatorClass } = select();
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn(separatorClass, className)} {...props} />;
}

/** Every prop of Radix's `Select.ScrollUpButton` passes through. */
export interface SelectScrollUpButtonProps extends ComponentProps<typeof SelectPrimitive.ScrollUpButton> {
  className?: string;
}

/** The arrow at the top of a list that scrolls, drawn only while there is more above. `SelectContent` draws it. */
export function SelectScrollUpButton({ className, ...props }: SelectScrollUpButtonProps) {
  return (
    <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up-button" className={cn(SCROLL_BUTTON, className)} {...props}>
      <Icon name="chevron-up" />
    </SelectPrimitive.ScrollUpButton>
  );
}

/** Every prop of Radix's `Select.ScrollDownButton` passes through. */
export interface SelectScrollDownButtonProps extends ComponentProps<typeof SelectPrimitive.ScrollDownButton> {
  className?: string;
}

/** The arrow at the bottom of a list that scrolls, drawn only while there is more below. `SelectContent` draws it. */
export function SelectScrollDownButton({ className, ...props }: SelectScrollDownButtonProps) {
  return (
    <SelectPrimitive.ScrollDownButton data-slot="select-scroll-down-button" className={cn(SCROLL_BUTTON, className)} {...props}>
      <Icon name="chevron-down" />
    </SelectPrimitive.ScrollDownButton>
  );
}
