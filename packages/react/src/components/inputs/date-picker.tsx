import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import {
  datePickerSpec,
  dayText,
  defineVariants,
  isDayDisabled,
  useControllable,
  useForcedState,
  useLocale,
  useStrings,
  type DayMatcher,
  type InteractionState,
  type KitStrings,
  type Weekday,
} from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Popover, PopoverContent, PopoverTrigger } from "../overlays/popover";
import { Calendar } from "./calendar";
import { joinIds, useFormField } from "./field";

export type DatePickerSize = "sm" | "md" | "lg";

const datePicker = defineVariants(datePickerSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What the parts share: the picked day, how to change it, what limits it, and whether the panel is open. */
interface Shared {
  value: string;
  pick: (day: string) => void;
  clear: () => void;
  min?: string;
  max?: string;
  clearable: boolean;
  disabled: boolean;
  strings?: Partial<KitStrings["date-picker"]>;
}
const SharedContext = createContext<Shared | null>(null);

function useShared(part: string): Shared {
  const shared = useContext(SharedContext);
  if (!shared) throw new Error(`${part} is drawn inside a DatePicker`);
  return shared;
}

export interface DatePickerProps {
  /** A `DatePickerTrigger` and a `DatePickerContent` (with `DatePickerPresets` in it, when the app has some). */
  children?: ReactNode;
  /** The picked day as an ISO date (`"2026-12-04"`), `""` while none is. Left out, the picker holds its own. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** The calendar is open. Left out, the picker opens and closes itself: the trigger, a pick, Escape or a press outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The earliest day that can be picked, as an ISO date. */
  min?: string;
  /** The latest day that can be picked, as an ISO date. */
  max?: string;
  /** Draws a ✕ over the trigger's end while a day is picked; it sets the value to `""`. */
  clearable?: boolean;
  /** The name a form posts the picked day under: a hidden input holding the ISO date. */
  name?: string;
  disabled?: boolean;
  /** This picker's built-in text (the placeholder, the clear button's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["date-picker"]>;
}

/**
 * Pick a day: a field that shows it and opens a Calendar in a Popover. A pick sets the value and closes the panel, giving focus back to the field. The
 * value is an ISO date string; presets (Tomorrow, Next week) are a row of buttons above the calendar.
 *
 *   <DatePicker value={due} onValueChange={setDue} min="2026-11-27" clearable>
 *     <DatePickerTrigger id="due" placeholder="No due date" />
 *     <DatePickerContent label="Due date" />
 *   </DatePicker>
 */
export function DatePicker({ children, value, onValueChange, open, onOpenChange, min, max, clearable = false, name, disabled = false, strings }: DatePickerProps) {
  const [held = "", setHeld] = useControllable(value, onValueChange);
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const pick = (day: string) => {
    if (day !== held) setHeld(day);
    setOpen(false);
  };
  return (
    <SharedContext.Provider value={{ value: held, pick, clear: () => setHeld(""), min, max, clearable, disabled, strings }}>
      <Popover open={isOpen} onOpenChange={setOpen}>
        {children}
      </Popover>
      {name ? <input type="hidden" name={name} value={held} disabled={disabled} /> : null}
    </SharedContext.Provider>
  );
}

/** Every prop of a `<button>` passes through; the ones the docs name are spelt out here. */
export interface DatePickerTriggerProps extends ComponentProps<"button"> {
  /** What the field says while no day is picked, in the faint ink. Default: the built-in "Pick a date". */
  placeholder?: string;
  /** sm 32px toolbar · md 36px · lg 44px dialog field. */
  size?: DatePickerSize;
  /** Draws the danger edge and sets `aria-invalid`. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The id a `<Label htmlFor>` points at. Inside a Field it is the field's. */
  id?: string;
  /** The accessible name when no `<Label>` names the trigger; the picked day is added to it. */
  "aria-label"?: string;
  /** Why a disabled picker is disabled: the one case a native tooltip is the right control. */
  title?: string;
  className?: string;
}

/**
 * The field: a calendar glyph and the picked day in the locale's words ("27 Nov 2026"), or the placeholder. It opens the calendar. Name it with a
 * `<Label htmlFor>` (or `aria-label`): the picked day is read after the name. Inside a Field it takes the field's id, label, description, error and
 * required state. With `clearable` and a day picked, a ✕ sits over its end.
 */
export function DatePickerTrigger({ placeholder, size = "md", invalid = false, className, id, ...props }: DatePickerTriggerProps) {
  const shared = useShared("DatePickerTrigger");
  const { strings } = shared;
  const s = useStrings("date-picker", strings);
  const locale = useLocale();
  const form = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  const showClear = shared.clearable && !!shared.value && !shared.disabled;
  const {
    "date-picker-field": field,
    "date-picker-trigger": triggerClass,
    "date-picker-trigger-icon": triggerIcon,
    "date-picker-value": valueClass,
    "date-picker-clear": clear,
    "date-picker-clear-icon": clearIcon,
  } = datePicker({ size, clearable: showClear });
  const classes = { field, trigger: triggerClass, triggerIcon, value: valueClass, clear, clearIcon };
  const text = shared.value ? dayText(shared.value, locale) : (placeholder ?? s("placeholder"));
  const own = id ?? form?.id;
  const label = props["aria-label"];
  const named = label !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <div data-slot="date-picker-field" className={classes.field}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="date-picker-trigger"
          data-af-press
          data-af-force={forced ? FORCE[forced] : undefined}
          data-placeholder={shared.value ? undefined : ""}
          disabled={shared.disabled}
          id={own}
          // The name is the label, then the picked day (the trigger's own words).
          aria-labelledby={!named && form && own ? `${form.labelId} ${own}` : undefined}
          aria-invalid={invalid || form?.invalid || undefined}
          aria-required={form?.required || undefined}
          className={cn(classes.trigger, className)}
          {...props}
          aria-label={label !== undefined ? `${label}, ${text}` : undefined}
          aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
        >
          <PartClasses.Provider value={{ icon: { slot: "date-picker-trigger-icon", className: classes.triggerIcon } }}>
            <Icon name="calendar" />
          </PartClasses.Provider>
          <span data-slot="date-picker-value" className={classes.value}>
            {text}
          </span>
        </button>
      </PopoverTrigger>
      {showClear ? (
        <button type="button" data-slot="date-picker-clear" aria-label={s("clear")} className={classes.clear} onClick={shared.clear}>
          <PartClasses.Provider value={{ icon: { slot: "date-picker-clear-icon", className: classes.clearIcon } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        </button>
      ) : null}
    </div>
  );
}

/** Every prop of a Radix Popover's content passes through; the ones the docs name are spelt out here. */
export interface DatePickerContentProps extends Omit<ComponentProps<typeof PopoverContent>, "children"> {
  /** Anything above the calendar: a `DatePickerPresets`. */
  children?: ReactNode;
  /** The panel's accessible name (the field's). */
  label?: string;
  /** Where the panel opens beside the trigger. It flips to the other side when it would not fit. */
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** The gap between the trigger and the panel, in px. */
  sideOffset?: number;
  /** The calendar's first day of the week, 0 (Sunday) to 6. Default: the locale's. */
  weekStartsOn?: Weekday;
  /** Days that cannot be picked (beyond the picker's `min` and `max`): a list of ISO dates, or a function asked about each day. */
  disabled?: DayMatcher;
  /** Days to mark in the calendar (`marked` draws a dot): named sets of ISO dates, or functions. */
  modifiers?: Record<string, DayMatcher>;
  className?: string;
}

/** The open panel, in a portal (in place under `AntFabricRoot portal={false}`): the presets, if any, then the calendar on the picked day's month (else today's). */
export function DatePickerContent({ label = "", side = "bottom", align = "start", sideOffset = 6, weekStartsOn, disabled, modifiers, className, children, onOpenAutoFocus, ...props }: DatePickerContentProps) {
  const shared = useShared("DatePickerContent");
  const { "date-picker-content": contentClass } = datePicker();
  return (
    <PopoverContent
      data-slot="date-picker-content"
      side={side}
      align={align}
      sideOffset={sideOffset}
      aria-label={label || undefined}
      className={cn(contentClass, className)}
      // Focus opens on the calendar's day (the picked one, else today), not on the first preset: the arrow keys work at once.
      onOpenAutoFocus={(e) => {
        onOpenAutoFocus?.(e);
        const day = (e.target as HTMLElement).querySelector<HTMLElement>('[data-slot="calendar-day-button"][tabindex="0"]');
        if (!e.defaultPrevented && day) {
          e.preventDefault();
          day.focus();
        }
      }}
      {...props}
    >
      {children}
      <Calendar selected={shared.value} onSelectedChange={shared.pick} min={shared.min} max={shared.max} disabled={disabled} weekStartsOn={weekStartsOn} modifiers={modifiers} />
    </PopoverContent>
  );
}

/** A preset: a button with words, and the day it sets. */
export interface DatePickerPreset {
  /** What names the preset (a stable key, not shown). */
  key: string;
  /** What the button says: "Tomorrow", "Next Monday". */
  label: string;
  /** The day it sets, as an ISO date. The app computes it ("tomorrow" is a day the app knows); a preset outside `min` and `max` is disabled. */
  value: string;
}

/** Every prop of a `<div>` passes through; the ones the docs name are spelt out here. */
export interface DatePickerPresetsProps extends Omit<ComponentProps<"div">, "children"> {
  /** The buttons, in order. */
  presets: DatePickerPreset[];
  className?: string;
}

/** The row of preset buttons above the calendar. A press picks the day, closes the panel and gives focus back to the field; the picked one is pressed. */
export function DatePickerPresets({ presets, className, ...props }: DatePickerPresetsProps) {
  const shared = useShared("DatePickerPresets");
  const { "date-picker-presets": presetsClass } = datePicker();
  return (
    <div data-slot="date-picker-presets" role="group" className={cn(presetsClass, className)} {...props}>
      {presets.map((p) => (
        <Button key={p.key} variant="secondary" size="sm" aria-pressed={shared.value === p.value} disabled={isDayDisabled(p.value, { min: shared.min, max: shared.max })} onClick={() => shared.pick(p.value)}>
          {p.label}
        </Button>
      ))}
    </div>
  );
}

