import { useEffect, useRef, type CSSProperties } from "react";
import { defineVariants, notificationScheduleSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/announce";
import { focusDropped, focusables } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { css, enter, row } from "../../lib/style";
import { t } from "../../tokens";
import { Button } from "../actions/button";

/** The web's spec: the menu or the pill, its rows, the Custom picker's fields and Resume. */
const notificationSchedule = defineVariants(notificationScheduleSpec, { merge: cn });

export type NotificationScheduleSurface = "menu" | "pill";

/** A forced state by the name the variants match (`hover:`, `active:` and `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type NotificationScheduleSlot = Exclude<keyof typeof notificationScheduleSpec.slots, "notification-schedule">;

/** One way to pause: a row of the menu. */
export interface NotificationScheduleOption {
  /** What `onPause` reports. */
  key: string;
  /** The row's accessible name, with `detail` after it. Drawn too when there is no `text`. */
  label: string;
  /** What the row shows when it is not the label ("Custom…"). */
  text?: string;
  /** A trailing time: "9:00". */
  detail?: string;
  /** What "Paused until" shows once this row is chosen: "10:11", "tomorrow, 9:00". */
  until?: string;
  /** Choosing it opens the picker (the date and time fields) instead of pausing. */
  custom?: boolean;
}

/** What the Custom picker held when Pause was pressed. */
export interface NotificationScheduleCustom {
  date: string;
  time: string;
}

export interface NotificationScheduleProps extends RootProps<HTMLDivElement> {
  /** menu: the Pause notifications choices. pill: the line that shows while paused. */
  surface?: NotificationScheduleSurface;
  paused?: boolean;
  /** When the pause ends, in this device's local time: "9:00", "tomorrow, 9:00", "Mon 3 Nov, 14:30". */
  until?: string;
  /** The person's server-side quiet hours, or empty if none are set. */
  quietHours?: string;
  /** The choices, in order. */
  options?: NotificationScheduleOption[];
  /** The line under the choices ("Quiet hours are applied by the server…"); with `quietHours` it follows them. "" and no quiet hours draws no row. */
  note?: string;
  /** The Custom… picker is open. */
  custom?: boolean;
  /** The picker's date field. */
  customDate?: string;
  /** The picker's time field. */
  customTime?: string;
  /** The date field changed: what was typed. Give `customDate` too to control it. */
  onCustomDateChange?: (date: string) => void;
  /** The time field changed: what was typed. Give `customTime` too to control it. */
  onCustomTimeChange?: (time: string) => void;
  /** A choice was made: its `key`, and for the Custom picker's Pause the date and time it held. */
  onPause?: (key: string, custom?: NotificationScheduleCustom) => void;
  /** Called with `paused` as a choice or Resume leaves it. */
  onPausedChange?: (paused: boolean) => void;
  onResume?: () => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<NotificationScheduleSlot, string>>;
  /** This menu's built-in text (headings, the paused line, Resume) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["notification-schedule"]>;
  style?: CSSProperties;
}

export function NotificationSchedule({
  surface = "menu",
  paused,
  until = "",
  quietHours = "",
  options = [],
  note = "",
  custom = false,
  customDate,
  customTime,
  onCustomDateChange,
  onCustomTimeChange,
  onPause,
  onPausedChange,
  onResume,
  className,
  classNames,
  strings,
  style,
  ...rest
}: NotificationScheduleProps) {
  const s = useStrings("notification-schedule", strings);
  // A choice shows its result at once; the app's next props (from the server) take over when they come.
  const [isPaused = false, setPaused] = useControllable(paused, onPausedChange);
  const [end, setEnd] = useControllable(until);
  const [picking, setPicking] = useControllable(custom);
  // What is typed in the picker is what Pause uses, and is reported as it changes.
  const [date = "", setDate] = useControllable(customDate, onCustomDateChange);
  const [time = "", setTime] = useControllable(customTime, onCustomTimeChange);
  const pause = (key: string, at: string, typed?: NotificationScheduleCustom) => {
    if (!isPaused) setPaused(true);
    setEnd(at);
    setPicking(false);
    // The Custom picker's Pause reports what it held, so the app need not have tracked the fields through their change callbacks.
    if (typed) onPause?.(key, typed);
    else onPause?.(key);
  };
  const choose = (o: NotificationScheduleOption) => (o.custom ? setPicking(!picking) : pause(o.key, o.until ?? ""));
  const picker = options.find((o) => o.custom);
  const resumeAll = () => {
    setPaused(false);
    onResume?.();
  };
  const c = mergeSlots(notificationSchedule({ surface, paused: isPaused }), classNames, "notification-schedule");
  // The paused line arrives holding its text, which is not read: it is said when a pause starts, its end moves or it is resumed (not on
  // first draw). The pill is plain text too.
  const said = isPaused ? s("status", { until: end }) : s("on");
  const was = useRef(said);
  useEffect(() => {
    if (said && said !== was.current) announce(said);
    was.current = said;
  }, [said]); // eslint-disable-line react-hooks/exhaustive-deps
  // Resume goes when notifications resume, and the picker's Pause goes with the picker: focus, fallen to the page, moves to the menu's
  // first control (Resume in the paused line, else the first row) or, on the pill, to the pill.
  const holder = useRef<HTMLDivElement>(null);
  const step = `${isPaused} ${picking}`;
  const stepWas = useRef(step);
  useEffect(() => {
    if (stepWas.current === step) return;
    stepWas.current = step;
    if (focusDropped()) (focusables(holder.current)[0] ?? holder.current)?.focus({ preventScroll: true });
  }, [step]);
  const resume = (bordered: boolean) => <Resume bordered={bordered} label={s("resumeLabel")} text={s("resume")} className={bordered ? c.resumeBordered : c.resume} onPress={resumeAll} />;
  const icon = (slot: string, className: string, name: string) => (
    <PartClasses.Provider value={{ icon: { slot, className } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );

  return (
    <div key={surface} data-slot="notification-schedule" {...rootProps(rest)} className={cn(c.root, className)} style={style}>
      {surface === "menu" ? (
        <div ref={holder} role="group" aria-label={s("pause")} data-slot="notification-schedule-menu" className={c.menu}>
          <span data-slot="notification-schedule-heading" className={c.heading}>
            {s("pause")}
          </span>
          {isPaused && (
            <div data-slot="notification-schedule-active" className={c.active}>
              {icon("notification-schedule-active-icon", c.activeIcon, "moon")}
              <span data-slot="notification-schedule-active-text" className={c.activeText}>
                {s.parts("pausedUntil", { until: end })}
              </span>
              {resume(true)}
            </div>
          )}
          {isPaused && <div aria-hidden data-slot="notification-schedule-divider" className={c.divider} />}
          {options.map((o) => {
            const label = o.detail ? s("withDetail", { label: o.label, detail: o.detail }) : o.label;
            return <Option key={o.key} label={label} text={o.text ?? o.label} detail={o.detail} expanded={o.custom ? picking : undefined} c={c} onPress={() => choose(o)} />;
          })}
          {picking && (
            <div style={css(row, { gap: t.space.xs, padding: `${t.space.xs} ${t.space.sm}` }, enter("fade"))}>
              <Field label={s("pauseUntilDate")} value={date} onValue={setDate} className={c.field} />
              <Field label={s("pauseUntilTime")} value={time} onValue={setTime} className={c.field} />
              <Button size="sm" variant="ink" disabled={!picker?.until && (!date.trim() || !time.trim())} onClick={() => pause(picker?.key ?? "custom", picker?.until ?? s("untilCustom", { date, time }), { date, time })}>{s("pauseButton")}</Button>
            </div>
          )}
          {(note || quietHours) && <div aria-hidden data-slot="notification-schedule-divider" className={c.divider} />}
          {(note || quietHours) && (
            <div style={css(row, { alignItems: "flex-start", gap: t.space.xs, padding: `${t.space.xs} ${t.space.sm}` })}>
              {icon("notification-schedule-note-icon", c.noteIcon, "clock")}
              <span data-slot="notification-schedule-note-text" className={c.noteText}>
                {quietHours ? s("quietHours", { hours: quietHours }) : ""}
                {note}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div ref={holder} tabIndex={-1} role="group" aria-label={isPaused ? s("status", { until: end }) : s("on")} data-slot="notification-schedule-pill" className={c.pill}>
          {icon("notification-schedule-pill-icon", c.pillIcon, isPaused ? "moon" : "bell")}
          <span data-slot="notification-schedule-pill-text" className={c.pillText}>
            {isPaused ? s("status", { until: end }) : s("on")}
          </span>
          {isPaused && resume(false)}
        </div>
      )}
    </div>
  );
}

function Option({ label, text, detail, expanded, c, onPress }: { label: string; text: string; detail?: string; expanded?: boolean; c: { option: string; optionLabel: string; optionDetail: string }; onPress: () => void }) {
  const forced = useForcedState();
  return (
    <button type="button" data-slot="notification-schedule-option" data-af-press data-af-force={forced ? FORCE[forced] : undefined} aria-label={label} aria-expanded={expanded} onClick={() => onPress()} className={c.option}>
      <span data-slot="notification-schedule-option-label" className={c.optionLabel}>
        {text}
      </span>
      {detail ? (
        <span data-slot="notification-schedule-option-detail" className={c.optionDetail}>
          {detail}
        </span>
      ) : null}
    </button>
  );
}

/** Resume, in the paused line (with a border, on the soft fill) and on the pill. */
function Resume({ bordered, label, text, className, onPress }: { bordered: boolean; label: string; text: string; className: string; onPress: () => void }) {
  const forced = useForcedState();
  return (
    <button type="button" data-slot={bordered ? "notification-schedule-resume-bordered" : "notification-schedule-resume"} data-af-press data-af-force={forced ? FORCE[forced] : undefined} aria-label={label} onClick={() => onPress()} className={className}>
      {text}
    </button>
  );
}

function Field({ label, value, onValue, className }: { label: string; value: string; onValue: (value: string) => void; className: string }) {
  const forced = useForcedState();
  return <input data-slot="notification-schedule-field" data-af-input data-af-force={forced ? FORCE[forced] : undefined} aria-label={label} value={value} onChange={(e) => onValue(e.target.value)} className={className} />;
}
