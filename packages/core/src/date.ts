/**
 * Days as the kits' Calendar and DatePicker speak them: ISO date strings (`"2026-11-27"`, a month `"2026-11"`), never a `Date`, so a day means the
 * same in every time zone and an app stores and compares it as text (ISO days sort as strings). Every function is pure; the names a person
 * reads (months, weekdays, a full date) come from `Intl` in the tree's locale, formatted at UTC so the machine's zone never moves a day.
 */
import { createContext, createElement, useContext, type ReactNode } from "react";

/** A range of days; both ends are ISO days, and `to` is left out until it is picked. */
export interface DateRange {
  from?: string;
  to?: string;
}

/** A way of naming days: a list of ISO days, or a function that is asked about each day. */
export type DayMatcher = string[] | ((day: string) => boolean);

/** 0 is Sunday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH = /^(\d{4})-(\d{2})(?:-\d{2})?$/;

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/** The year, month (1 to 12) and day an ISO day spells; `null` for anything else (a day that does not exist, `2026-02-31`, included). */
export function parseDay(iso: string | undefined): { year: number; month: number; day: number } | null {
  const m = typeof iso === "string" ? ISO_DAY.exec(iso) : null;
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const real = new Date(Date.UTC(year, month - 1, day));
  return real.getUTCFullYear() === year && real.getUTCMonth() === month - 1 && real.getUTCDate() === day ? { year, month, day } : null;
}

/** An ISO day from its parts. */
export const makeDay = (year: number, month: number, day: number): string => `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

/** The ISO day of a `Date`, in the machine's own zone (what a person means by "today"). */
export const dayOfDate = (date: Date): string => makeDay(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** A `Date` at the day's local midnight, for a library that takes one. */
export function dateOfDay(iso: string): Date {
  const p = parseDay(iso);
  return p ? new Date(p.year, p.month - 1, p.day) : new Date(NaN);
}

/** The first day of the month an ISO day or month (`"2026-11"`) is in; `null` when it is neither. */
export function monthStart(iso: string | undefined): string | null {
  const m = typeof iso === "string" ? ISO_MONTH.exec(iso) : null;
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  return `${m[1]}-${m[2]}-01`;
}

/** An ISO day moved by whole days. */
export function addDays(iso: string, days: number): string {
  const p = parseDay(iso);
  if (!p) return iso;
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days));
  return makeDay(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

/** The first day of the month `months` away from the one an ISO day is in. */
export function addMonths(iso: string, months: number): string {
  const p = parseDay(monthStart(iso) ?? iso);
  if (!p) return iso;
  const d = new Date(Date.UTC(p.year, p.month - 1 + months, 1));
  return makeDay(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

/** The weekday of an ISO day, 0 (Sunday) to 6. */
export function weekdayOf(iso: string): Weekday {
  const p = parseDay(iso);
  return (p ? new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() : 0) as Weekday;
}

/** Whether two ISO days are in the same month. */
export const sameMonth = (a: string, b: string): boolean => a.slice(0, 7) === b.slice(0, 7);

/** The weeks of the month an ISO day or month is in, each a list of seven ISO days, from the first week's start day (days of the months either side fill the ends). */
export function monthWeeks(month: string, weekStartsOn: Weekday): string[][] {
  const first = monthStart(month);
  if (!first) return [];
  const lead = (weekdayOf(first) - weekStartsOn + 7) % 7;
  const next = addMonths(first, 1);
  const length = Math.round((Date.UTC(Number(next.slice(0, 4)), Number(next.slice(5, 7)) - 1, 1) - Date.UTC(Number(first.slice(0, 4)), Number(first.slice(5, 7)) - 1, 1)) / 86400000);
  const total = Math.ceil((lead + length) / 7) * 7;
  const weeks: string[][] = [];
  for (let i = 0; i < total; i += 7) weeks.push(Array.from({ length: 7 }, (_, j) => addDays(first, i + j - lead)));
  return weeks;
}

/** Whether a day is named by a matcher. */
export const matchesDay = (day: string, matcher: DayMatcher | undefined): boolean => (matcher === undefined ? false : typeof matcher === "function" ? matcher(day) : matcher.includes(day));

/** What can rule a day out: before `min`, after `max`, or named by `disabled`. */
export interface DayLimits {
  min?: string;
  max?: string;
  disabled?: DayMatcher;
}

/** Whether a day cannot be picked. */
export const isDayDisabled = (day: string, { min, max, disabled }: DayLimits): boolean => (!!min && day < min) || (!!max && day > max) || matchesDay(day, disabled);

/**
 * What picking `day` makes of the selection. One day replaces it. A range starts at the first day, ends at the second (the earlier of the two
 * is its start), and a third day starts a new one.
 */
export function selectDay(mode: "single" | "range", selected: string | DateRange | undefined, day: string): string | DateRange {
  if (mode === "single") return day;
  const range = typeof selected === "object" && selected ? selected : {};
  if (!range.from || range.to) return { from: day };
  return day < range.from ? { from: day, to: range.from } : { from: range.from, to: day };
}

/** Whether a day is within a range (its ends included). A range with no end holds only its start. */
export const inRange = (day: string, range: DateRange | undefined): boolean => !!range?.from && day >= range.from && day <= (range.to ?? range.from);

/** The `Intl.Locale` week data's first day, 0 to 6 (Intl says 1 for Monday to 7 for Sunday). */
function intlWeekStart(locale: string): Weekday | null {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    return info ? ((info.firstDay % 7) as Weekday) : null;
  } catch {
    return null;
  }
}

const SUNDAY_FIRST = new Set(["US", "CA", "MX", "BR", "JP", "IN", "IL", "KR", "TW", "HK", "PH", "ZA", "AU", "SA", "AR", "CO", "PE", "VE", "TH", "ID", "PK", "BD"]);
const SATURDAY_FIRST = new Set(["AE", "AF", "BH", "DJ", "DZ", "EG", "IQ", "IR", "JO", "KW", "LY", "OM", "QA", "SD", "SY"]);

/**
 * The first day of the week in a locale: from `Intl` where the engine has week data, else from the region (Sunday in the Americas, Japan and
 * India, Saturday across the Gulf, Monday elsewhere). Hermes has no week data, hence the fallback.
 */
export function weekStartOf(locale: string): Weekday {
  const known = intlWeekStart(locale);
  if (known !== null) return known;
  const region = /[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(locale)?.[1]?.toUpperCase() ?? (/^(en|ja|ko|he|hi)$/i.test(locale) ? (locale.toLowerCase() === "en" ? "US" : "JP") : "");
  return SUNDAY_FIRST.has(region) ? 0 : SATURDAY_FIRST.has(region) ? 6 : 1;
}

/** A formatter at UTC, falling back to the ISO text when the engine has no such locale. */
function format(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  const p = parseDay(monthStart(iso) && !parseDay(iso) ? `${iso.slice(0, 7)}-01` : iso);
  if (!p) return iso;
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(Date.UTC(p.year, p.month - 1, p.day)));
  } catch {
    return iso;
  }
}

/** "November 2026". */
export const monthLabel = (iso: string, locale: string): string => format(iso, locale, { month: "long", year: "numeric" });
/** "Friday, 27 November 2026": a day as a screen reader says it. */
export const dayLabel = (iso: string, locale: string): string => format(iso, locale, { dateStyle: "full" });
/** "27 Nov 2026": a day as a field shows it. */
export const dayText = (iso: string, locale: string): string => format(iso, locale, { dateStyle: "medium" });
/** "27": a day's number, in the locale's digits. */
export const dayNumber = (iso: string, locale: string): string => format(iso, locale, { day: "numeric" });
/** A weekday's short name ("Fri") and its long one ("Friday"), for the ISO day given. */
export const weekdayShort = (iso: string, locale: string): string => format(iso, locale, { weekday: "short" });
export const weekdayLong = (iso: string, locale: string): string => format(iso, locale, { weekday: "long" });

/** The seven weekdays from `weekStartsOn`, each with its short and long name in the locale. */
export function weekdayNames(locale: string, weekStartsOn: Weekday): { short: string; long: string }[] {
  // 2026-11-01 is a Sunday.
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays("2026-11-01", (weekStartsOn + i) % 7);
    return { short: weekdayShort(day, locale), long: weekdayLong(day, locale) };
  });
}

const TodayContext = createContext<string | undefined>(undefined);

/** Pins the day a tree draws as today (an ISO day), so a picture or a check does not move with the clock. An app does not need it. */
export function TodayProvider({ today, children }: { today?: string; children: ReactNode }) {
  return createElement(TodayContext.Provider, { value: today }, children);
}

/** The day drawn as today: the provider's, else the machine's. */
export function useToday(): string {
  return useContext(TodayContext) ?? dayOfDate(new Date());
}
