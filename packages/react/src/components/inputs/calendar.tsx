import { createContext, useContext, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import {
  calendarSpec,
  dateOfDay,
  dayLabel,
  dayNumber,
  dayOfDate,
  defineVariants,
  isDayDisabled,
  matchesDay,
  monthLabel,
  monthStart,
  selectDay,
  useControllable,
  useDirection,
  useLocale,
  useStrings,
  useToday,
  weekdayNames,
  weekStartOf,
  type DateRange,
  type DayMatcher,
  type KitStrings,
  type Weekday,
} from "@antfabric/ui-core";
import {
  DayPicker,
  type CaptionLabelProps,
  type DayButtonProps,
  type DayProps,
  type MonthCaptionProps,
  type MonthGridProps,
  type MonthProps,
  type MonthsProps,
  type NavProps,
  type WeekdayProps,
} from "../../primitives/calendar";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type CalendarMode = "single" | "range";

const calendar = defineVariants(calendarSpec, { merge: cn });

/** What the parts (react-day-picker draws them from module-level components, so they read it here) share. */
interface Shared {
  classes: Record<"root" | "months" | "month" | "nav" | "navButton" | "navIcon" | "caption" | "grid" | "weekday" | "day" | "dayButton" | "marker", string>;
  strings?: Partial<KitStrings["calendar"]>;
  locale: string;
  modifiersClassNames: Record<string, string>;
}
const SharedContext = createContext<Shared | null>(null);
function useShared(): Shared {
  const shared = useContext(SharedContext);
  if (!shared) throw new Error("A calendar part is drawn inside a Calendar");
  return shared;
}

/** react-day-picker's root draws nothing here: the Calendar's own `<div>` is the root, so every prop of a `<div>` can pass through it. */
const Root = ({ children }: { children?: ReactNode }) => <>{children}</>;

const Months = ({ className: _c, ...props }: MonthsProps) => <div data-slot="calendar-months" className={useShared().classes.months} {...props} />;
const Month = ({ calendarMonth: _m, displayIndex: _i, className: _c, ...props }: MonthProps) => <div data-slot="calendar-month" className={useShared().classes.month} {...props} />;
const MonthCaption = ({ calendarMonth: _m, displayIndex: _i, className: _c, ...props }: MonthCaptionProps) => (
  <div data-slot="calendar-caption" className={useShared().classes.caption} {...props} />
);
/** The month's name. Not a live region (react-day-picker's is: a status that arrives holding text is not read); a change is said with `announce`. */
const CaptionLabel = ({ role: _r, "aria-live": _l, className: _c, ...props }: CaptionLabelProps) => <span {...props} />;
const MonthGrid = ({ className: _c, ...props }: MonthGridProps) => <table data-slot="calendar-grid" className={useShared().classes.grid} {...props} />;
const Weekday = ({ className: _c, ...props }: WeekdayProps) => <th data-slot="calendar-weekday" className={useShared().classes.weekday} {...props} />;
const Day = ({ day: _d, modifiers: _m, className: _c, ...props }: DayProps) => <td data-slot="calendar-day" className={useShared().classes.day} {...props} />;

/** The month buttons, drawn here rather than by react-day-picker so the chevrons mirror in right-to-left and the names are the kit's. */
function Nav({ onPreviousClick, onNextClick, previousMonth, nextMonth, className: _c, "aria-label": _a, ...props }: NavProps) {
  const { classes, strings } = useShared();
  const s = useStrings("calendar", strings);
  const rtl = useDirection() === "rtl";
  const button = (kind: "previous" | "next", to: unknown, click: NavProps["onPreviousClick"]) => (
    <button
      type="button"
      data-slot="calendar-nav-button"
      className={classes.navButton}
      aria-label={s(kind === "previous" ? "previousMonth" : "nextMonth")}
      aria-disabled={to ? undefined : true}
      tabIndex={to ? undefined : -1}
      onClick={(e) => {
        if (to) click?.(e);
      }}
    >
      <PartClasses.Provider value={{ icon: { slot: "calendar-nav-icon", className: classes.navIcon } }}>
        <Icon name={(kind === "previous") === rtl ? "chevron-right" : "chevron-left"} />
      </PartClasses.Provider>
    </button>
  );
  return (
    <nav data-slot="calendar-nav" className={classes.nav} {...props}>
      {button("previous", previousMonth, onPreviousClick)}
      {button("next", nextMonth, onNextClick)}
    </nav>
  );
}

/** A day: the button, with its state as data attributes the spec reads, and a dot when the app marked it. It takes focus when the grid's keys move it here. */
function DayButton({ day: _d, modifiers, className: _c, children, ...props }: DayButtonProps) {
  const { classes, modifiersClassNames } = useShared();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  const flag = (on: unknown) => (on ? "true" : undefined);
  const extra = Object.keys(modifiersClassNames).filter((k) => modifiers[k]).map((k) => modifiersClassNames[k]);
  return (
    <button
      ref={ref}
      data-slot="calendar-day-button"
      data-selected={flag(modifiers.selected)}
      data-today={flag(modifiers.today)}
      data-outside={flag(modifiers.outside)}
      data-range-start={flag(modifiers.range_start)}
      data-range-middle={flag(modifiers.range_middle)}
      data-range-end={flag(modifiers.range_end)}
      data-marked={flag(modifiers.marked)}
      className={cn(classes.dayButton, ...extra)}
      {...props}
    >
      {children}
      {modifiers.marked ? <span data-slot="calendar-day-marker" aria-hidden className={classes.marker} /> : null}
    </button>
  );
}

const COMPONENTS = { Root, Months, Month, MonthCaption, CaptionLabel, MonthGrid, Weekday, Day, Nav, DayButton };

/** Every prop of a `<div>` passes through to the root; the ones the docs name are spelt out here. */
export interface CalendarProps<Mode extends CalendarMode = "single"> extends Omit<ComponentProps<"div">, "children" | "onSelect" | "dir" | "lang"> {
  /** Pick one day, or a range of days. */
  mode?: Mode;
  /** The picked day as an ISO date (`"2026-11-27"`), or with `mode="range"` a `{ from, to }` of them. Left out, the calendar holds its own. */
  selected?: Mode extends "range" ? DateRange : string;
  onSelectedChange?: (selected: Mode extends "range" ? DateRange : string) => void;
  /** The month on show, as an ISO date or month (`"2026-11"`). Left out, the calendar holds its own, starting at the picked day's (else today's). */
  month?: string;
  /** The month on show changed: the first day of it, as an ISO date. */
  onMonthChange?: (month: string) => void;
  /** The earliest day that can be picked, as an ISO date. Earlier days are drawn disabled and the month buttons stop at its month. */
  min?: string;
  /** The latest day that can be picked, as an ISO date. */
  max?: string;
  /** Days that cannot be picked: a list of ISO dates, or a function asked about each day (`(day) => weekday(day) === 0`). */
  disabled?: DayMatcher;
  /** The first day of the week, 0 (Sunday) to 6. Default: the locale's. */
  weekStartsOn?: Weekday;
  /** Named sets of days to mark. `marked` draws a dot under the day's number and adds the word the strings say to its name; any other name adds `modifiersClassNames[name]` to the day. */
  modifiers?: Record<string, DayMatcher>;
  /** Classes added to a day while it is in the named modifier. */
  modifiersClassNames?: Record<string, string>;
  /** This calendar's built-in text (the month buttons, a day's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["calendar"]>;
  className?: string;
}

const matcherOf = (matcher: DayMatcher) => (date: Date) => matchesDay(dayOfDate(date), matcher);

/**
 * A month of days to pick one, or a range, from: react-day-picker's grid, focus and keys (the arrow keys move a day, Page Up and Page Down a month, Home and End
 * the week's ends) drawn from the kit's spec. Days are ISO date strings at the API, never `Date`s; the month, weekday names and day labels are in the tree's
 * locale and the grid mirrors in right-to-left.
 *
 *   <Calendar selected={due} onSelectedChange={setDue} min="2026-11-27" modifiers={{ marked: daysWithMessages }} />
 *   <Calendar mode="range" selected={range} onSelectedChange={setRange} />
 */
export function Calendar<Mode extends CalendarMode = "single">({
  mode: modeProp,
  selected,
  onSelectedChange,
  month,
  onMonthChange,
  min,
  max,
  disabled,
  weekStartsOn,
  modifiers,
  modifiersClassNames,
  strings,
  className,
  ...props
}: CalendarProps<Mode>) {
  const mode: CalendarMode = modeProp ?? "single";
  const locale = useLocale();
  const dir = useDirection();
  const s = useStrings("calendar", strings);
  const today = useToday();
  type Held = string | DateRange;
  const [held = mode === "range" ? {} : "", setHeld] = useControllable<Held | undefined>(selected as Held | undefined, onSelectedChange as ((next: Held | undefined) => void) | undefined);
  const picked = mode === "range" ? (typeof held === "object" ? held : {}) : typeof held === "string" ? held : "";
  const first = mode === "range" ? (picked as DateRange).from : (picked as string);
  const [heldMonth, setShown] = useControllable(month, onMonthChange);
  const shown = monthStart(heldMonth) ?? monthStart(first) ?? monthStart(today) ?? today;
  const start = weekStartsOn ?? weekStartOf(locale);
  const names = weekdayNames(locale, 0);
  const limits = { min, max, disabled };
  const {
    calendar: root,
    "calendar-months": months,
    "calendar-month": monthClass,
    "calendar-nav": nav,
    "calendar-nav-button": navButton,
    "calendar-nav-icon": navIcon,
    "calendar-caption": caption,
    "calendar-grid": grid,
    "calendar-weekday": weekday,
    "calendar-day": day,
    "calendar-day-button": dayButton,
    "calendar-day-marker": marker,
  } = calendar();
  const classes = { root, months, month: monthClass, nav, navButton, navIcon, caption, grid, weekday, day, dayButton, marker };

  // A month change is said once, after the first draw (the caption is not a live region).
  const drawn = useRef(false);
  useEffect(() => {
    if (drawn.current) announce(s("monthShown", { month: monthLabel(shown, locale) }));
    drawn.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const asDates = (r: DateRange) => ({ from: r.from ? dateOfDay(r.from) : undefined, to: r.to ? dateOfDay(r.to) : undefined });
  const common = {
    month: dateOfDay(shown),
    onMonthChange: (date: Date) => setShown(`${dayOfDate(date).slice(0, 8)}01`),
    startMonth: min ? dateOfDay(monthStart(min) ?? min) : undefined,
    endMonth: max ? dateOfDay(monthStart(max) ?? max) : undefined,
    today: dateOfDay(today),
    weekStartsOn: start,
    dir,
    showOutsideDays: true,
    fixedWeeks: false,
    disabled: (date: Date) => isDayDisabled(dayOfDate(date), limits),
    modifiers: Object.fromEntries(Object.entries(modifiers ?? {}).map(([name, matcher]) => [name, matcherOf(matcher)])),
    components: COMPONENTS,
    // Every UI part is drawn by the components above from the spec: no stylesheet class is wanted.
    classNames: {},
    formatters: {
      formatCaption: (date: Date) => monthLabel(dayOfDate(date), locale),
      formatWeekdayName: (date: Date) => names[date.getDay()]!.short,
      formatDay: (date: Date) => dayNumber(dayOfDate(date), locale),
    },
    labels: {
      labelDayButton: (date: Date, mods: Record<string, boolean | undefined>) => {
        const iso = dayOfDate(date);
        let label = dayLabel(iso, locale);
        if (mods.today) label = s("today", { date: label });
        if (mods.marked) label = s("marked", { date: label });
        if (mods.selected) label = s("selected", { date: label });
        return label;
      },
      labelGrid: (date: Date) => monthLabel(dayOfDate(date), locale),
      labelWeekday: (date: Date) => names[date.getDay()]!.long,
      labelNav: () => "",
    },
    onDayClick: (date: Date, mods: Record<string, boolean | undefined>) => {
      if (mods.disabled) return;
      setHeld(selectDay(mode, picked, dayOfDate(date)));
    },
  };
  return (
    <SharedContext.Provider value={{ classes, strings, locale, modifiersClassNames: modifiersClassNames ?? {} }}>
      <div data-slot="calendar" dir={dir} lang={locale} className={cn(classes.root, className)} {...props}>
        {mode === "range" ? (
          <DayPicker {...common} mode="range" selected={asDates(picked as DateRange)} />
        ) : (
          <DayPicker {...common} mode="single" selected={first ? dateOfDay(first) : undefined} />
        )}
      </div>
    </SharedContext.Provider>
  );
}
