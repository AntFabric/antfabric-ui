import { useEffect, useRef } from "react";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import {
  calendarSheet,
  dayLabel,
  dayNumber,
  defineVariants,
  inRange,
  isDayDisabled,
  matchesDay,
  monthLabel,
  monthStart,
  monthWeeks,
  sameMonth,
  selectDay,
  useControllable,
  useDirection,
  useLocale,
  useStrings,
  useToday,
  weekdayNames,
  weekStartOf,
  addMonths,
  type DateRange,
  type DayMatcher,
  type KitStrings,
  type Weekday,
} from "@antfabric/ui-core";
import { announce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses } from "../../lib/utils";

export type CalendarMode = "single" | "range";

/** The phone's month, through the same path as every spec. */
const sheet = defineVariants(calendarSheet, { merge: nativeClasses })();

export interface CalendarProps<Mode extends CalendarMode = "single"> extends RootProps {
  /** Pick one day, or a range of days. */
  mode?: Mode;
  /** The picked day as an ISO date (`"2026-11-27"`), or with `mode="range"` a `{ from, to }` of them. Left out, the calendar holds its own. */
  selected?: Mode extends "range" ? DateRange : string;
  onSelectedChange?: (selected: Mode extends "range" ? DateRange : string) => void;
  /** The month on show, as an ISO date or month (`"2026-11"`). Left out, the calendar holds its own, starting at the picked day's (else today's). */
  month?: string;
  /** The month on show changed: the first day of it, as an ISO date. */
  onMonthChange?: (month: string) => void;
  /** The earliest day that can be picked, as an ISO date. */
  min?: string;
  /** The latest day that can be picked, as an ISO date. */
  max?: string;
  /** Days that cannot be picked: a list of ISO dates, or a function asked about each day. */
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
  style?: ViewStyle;
}

/**
 * The phone's Calendar: the web's props and names, drawn as the kit's own month grid (a Pressable a day, 44pt tall, so the grid fills the screen's
 * width). Each day is a button named by its full date, with its state in the accessibility state; the month buttons are the way to move on (the
 * web's arrow keys have no touch twin). The week starts where the locale's does, and the grid mirrors in right-to-left.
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
  style,
  testID,
  ...rest
}: CalendarProps<Mode>) {
  const mode: CalendarMode = modeProp ?? "single";
  const locale = useLocale();
  const rtl = useDirection() === "rtl";
  const s = useStrings("calendar", strings);
  const today = useToday();
  type Held = string | DateRange;
  const [held = mode === "range" ? {} : "", setHeld] = useControllable<Held | undefined>(selected as Held | undefined, onSelectedChange as ((next: Held | undefined) => void) | undefined);
  const picked = mode === "range" ? (typeof held === "object" ? held : {}) : typeof held === "string" ? held : "";
  const first = mode === "range" ? (picked as DateRange).from : (picked as string);
  const [heldMonth, setShown] = useControllable(month, onMonthChange);
  const shown = monthStart(heldMonth) ?? monthStart(first) ?? monthStart(today) ?? today;
  const start = weekStartsOn ?? weekStartOf(locale);
  const names = weekdayNames(locale, start);
  const limits = { min, max, disabled };
  const weeks = monthWeeks(shown, start);
  const previous = !min || monthStart(min)! < shown ? addMonths(shown, -1) : null;
  const next = !max || monthStart(max)! > shown ? addMonths(shown, 1) : null;

  // A month change is said once, after the first draw (iOS has no live regions).
  const drawn = useRef(false);
  useEffect(() => {
    if (drawn.current) announce(s("monthShown", { month: monthLabel(shown, locale) }));
    drawn.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const nav = (kind: "previous" | "next", to: string | null) => (
    <Pressable
      testID={partId(testID, "calendar", `nav-${kind}`)}
      {...slotProps("calendar-nav-button")}
      role="button"
      accessibilityLabel={s(kind === "previous" ? "previousMonth" : "nextMonth")}
      accessibilityState={{ disabled: !to }}
      disabled={!to}
      onPress={() => to && setShown(to)}
      className={cn(sheet.navButton, !to && sheet.dayDisabled)}
    >
      <PartClasses.Provider value={{ icon: { slot: "calendar-nav-icon", className: sheet.navIcon, colorClassName: sheet.navIcon, testID: partId(testID, "calendar", `nav-${kind}-icon`) } }}>
        <Icon name={(kind === "previous") === rtl ? "chevron-right" : "chevron-left"} />
      </PartClasses.Provider>
    </Pressable>
  );

  return (
    <View testID={partId(testID, "calendar", "root")} {...slotProps("calendar")} {...rootProps(rest)} className={nativeClasses(sheet.root, className)} style={style}>
      <View {...slotProps("calendar-nav")} className={sheet.header}>
        {nav("previous", previous)}
        <Text
          testID={partId(testID, "calendar", "caption")}
          {...slotProps("calendar-caption")}
          role="heading"
          maxFontSizeMultiplier={fontScale.content}
          className={sheet.caption}
        >
          {monthLabel(shown, locale)}
        </Text>
        {nav("next", next)}
      </View>
      <View role="grid" accessibilityLabel={monthLabel(shown, locale)} {...slotProps("calendar-grid")}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={sheet.weekdays}>
          {names.map((n, i) => (
            <Text key={i} {...slotProps("calendar-weekday")} maxFontSizeMultiplier={fontScale.content} className={sheet.weekday}>
              {n.short}
            </Text>
          ))}
        </View>
        {weeks.map((week) => (
          <View key={week[0]} role="row" className={sheet.week}>
            {week.map((day) => {
              const off = isDayDisabled(day, limits);
              const on = mode === "range" ? inRange(day, picked as DateRange) : day === picked;
              const range = mode === "range" ? (picked as DateRange) : undefined;
              const ends = !!range?.from && !!range.to;
              const isStart = ends && day === range!.from;
              const isEnd = ends && day === range!.to;
              const middle = ends && on && !isStart && !isEnd;
              const isToday = day === today;
              const outside = !sameMonth(day, shown);
              const marked = matchesDay(day, modifiers?.marked);
              const extra = Object.entries(modifiers ?? {}).filter(([k, m]) => k !== "marked" && matchesDay(day, m)).map(([k]) => modifiersClassNames?.[k]);
              let label = dayLabel(day, locale);
              if (isToday) label = s("today", { date: label });
              if (marked) label = s("marked", { date: label });
              if (on) label = s("selected", { date: label });
              return (
                <View key={day} role="cell" {...slotProps("calendar-day")} className={sheet.cell}>
                  <Pressable
                    testID={partId(testID, "calendar", "day")}
                    {...slotProps("calendar-day-button")}
                    role="button"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: on, disabled: off }}
                    disabled={off}
                    onPress={() => setHeld(selectDay(mode, picked, day))}
                    className={cn(sheet.day, on && sheet.daySelected, middle && sheet.dayRangeMiddle, isStart && sheet.dayRangeStart, isEnd && sheet.dayRangeEnd, off && sheet.dayDisabled, ...extra)}
                  >
                    <Text
                      maxFontSizeMultiplier={fontScale.control}
                      className={cn(sheet.dayText, isToday && sheet.dayTodayText, outside && sheet.dayOutsideText, on && !middle && sheet.daySelectedText, middle && sheet.dayRangeMiddleText, off && sheet.dayDisabledText)}
                    >
                      {dayNumber(day, locale)}
                    </Text>
                    {marked ? <View {...slotProps("calendar-day-marker")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={cn(sheet.marker, on && !middle && sheet.markerSelected)} /> : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

