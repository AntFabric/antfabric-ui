import { useEffect, useRef } from "react";
import { Pressable, Text, TextInput, View, type ViewStyle } from "react-native";
import { defineVariants, notificationScheduleSheet, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, nativeText, shadowStyle, splitType } from "../../lib/utils";
import { Button } from "../actions/button";

/** The root and the paused line arrive with an entrance, with Uniwind reading their `className`. */
const Enter = withUniwind(Entering);

/** The phone's sheet of classes: the menu is a bottom sheet with a grabber, a large heading and bigger rows. */
const notificationSchedule = defineVariants(notificationScheduleSheet, { merge: nativeClasses });

export type NotificationScheduleSurface = "menu" | "pill";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type NotificationScheduleSlot =
  | "notification-schedule-menu"
  | "notification-schedule-grabber"
  | "notification-schedule-heading"
  | "notification-schedule-active"
  | "notification-schedule-active-icon"
  | "notification-schedule-active-text"
  | "notification-schedule-divider"
  | "notification-schedule-option"
  | "notification-schedule-option-label"
  | "notification-schedule-option-detail"
  | "notification-schedule-field"
  | "notification-schedule-note-icon"
  | "notification-schedule-note-text"
  | "notification-schedule-pill"
  | "notification-schedule-pill-icon"
  | "notification-schedule-pill-text"
  | "notification-schedule-resume"
  | "notification-schedule-resume-bordered"
  | "notification-schedule-resume-text";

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

export interface NotificationScheduleProps extends RootProps {
  /** menu: the Pause notifications sheet. pill: the line that shows while paused. */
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
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<NotificationScheduleSlot, string>>;
  /** This sheet's built-in text (headings, the paused line, Resume) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["notification-schedule"]>;
  style?: ViewStyle;
}

/** Layout and drawing no class says: the rows' tabular figures, and the wrapper rows that are not parts. */
const useStyles = createStyles((t) => ({
  customRow: { flexDirection: "row", alignItems: "center", gap: t.space.xs, paddingHorizontal: t.space.sm, paddingVertical: t.space.xs },
  note: { flexDirection: "row", alignItems: "flex-start", gap: t.space.xs, paddingHorizontal: t.space.sm, paddingVertical: t.space.xs },
  optionDetail: { fontVariant: ["tabular-nums"] },
}));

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
  testID,
  ...rest
}: NotificationScheduleProps) {
  const { t } = useTheme();
  const s = useStyles();
  const str = useStrings("notification-schedule", strings);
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
  const c = mergeSlots(notificationSchedule({ paused: isPaused }), classNames, "notification-schedule");
  const type = splitType(c.root);
  // The paused line's and the pill's ink is their text's: React Native has no inherited colour.
  const active = splitType(c.active);
  const pill = splitType(c.pill);
  const status = isPaused ? str("status", { until: end }) : str("on");
  // iOS has no live regions: a pause starting, its end moving or a resume is spoken (not on first draw).
  const said = status;
  const was = useRef(said);
  useEffect(() => {
    if (said && said !== was.current) announce(said);
    was.current = said;
  }, [said]); // eslint-disable-line react-hooks/exhaustive-deps
  // The heading's letter spacing is -2% of its size, which the class cannot say: it reads the heading's resolved size.
  const headingSize = t.font.size.lead;

  const resume = (bordered: boolean) => (
    <Resume testID={testID} bordered={bordered} label={str("resumeLabel")} text={str("resume")} className={bordered ? c.resumeBordered : c.resume} textClassName={nativeText(type.text, c.resumeText)} onPress={resumeAll} />
  );
  const icon = (slot: string, testPart: string, className: string, name: string, iconStyle?: ViewStyle) => (
    <PartClasses.Provider value={{ icon: { slot, className, colorClassName: className, testID: partId(testID, "notification-schedule", testPart), style: iconStyle } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );

  return (
    <Enter key={surface} motion={surface === "menu" ? "pop" : "fade"} {...rootProps(rest)} testID={partId(testID, "notification-schedule", "root")} {...slotProps("notification-schedule")} className={nativeClasses(type.view, className)} style={style}>
      {surface === "menu" ? (
        <View testID={partId(testID, "notification-schedule", "menu")} {...slotProps("notification-schedule-menu")} role="group" accessibilityLabel={str("pause")} className={c.menu} style={shadowStyle(t, "modal")}>
          <View testID={partId(testID, "notification-schedule", "grabber")} {...slotProps("notification-schedule-grabber")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c.grabber} />
          <Text testID={partId(testID, "notification-schedule", "heading")} {...slotProps("notification-schedule-heading")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.heading)} style={{ letterSpacing: headingSize * -0.02 }}>
            {str("pause")}
          </Text>
          {isPaused ? (
            <Enter motion="fade" testID={partId(testID, "notification-schedule", "active")} {...slotProps("notification-schedule-active")} className={active.view}>
              {icon("notification-schedule-active-icon", "activeIcon", c.activeIcon, "moon")}
              <Text testID={partId(testID, "notification-schedule", "activeText")} {...slotProps("notification-schedule-active-text")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.activeText)}>
                {str.parts("pausedUntil", { until: end })}
              </Text>
              {resume(true)}
            </Enter>
          ) : null}
          {isPaused ? <View testID={partId(testID, "notification-schedule", "divider")} {...slotProps("notification-schedule-divider")} accessibilityElementsHidden importantForAccessibility="no" className={c.divider} /> : null}
          {options.map((o) => (
            <Option
              testID={testID}
              key={o.key}
              label={o.detail ? str("withDetail", { label: o.label, detail: o.detail }) : o.label}
              text={o.text ?? o.label}
              detail={o.detail}
              expanded={o.custom ? picking : undefined}
              c={{ option: c.option, label: nativeText(type.text, c.optionLabel), detail: nativeText(type.text, c.optionDetail) }}
              detailStyle={s.optionDetail}
              onPress={() => choose(o)}
            />
          ))}
          {picking ? (
            <Enter motion="fade" style={s.customRow}>
              <Field testID={testID} label={str("pauseUntilDate")} value={date} onValue={setDate} className={nativeText(type.text, c.field)} />
              <Field testID={testID} label={str("pauseUntilTime")} value={time} onValue={setTime} className={nativeText(type.text, c.field)} />
              <Button size="sm" variant="ink" disabled={!picker?.until && (!date.trim() || !time.trim())} onPress={() => pause(picker?.key ?? "custom", picker?.until ?? str("untilCustom", { date, time }), { date, time })}>{str("pauseButton")}</Button>
            </Enter>
          ) : null}
          {note || quietHours ? <View testID={partId(testID, "notification-schedule", "divider")} {...slotProps("notification-schedule-divider")} accessibilityElementsHidden importantForAccessibility="no" className={c.divider} /> : null}
          {note || quietHours ? (
            <View style={s.note}>
              {icon("notification-schedule-note-icon", "noteIcon", c.noteIcon, "clock", { marginTop: t.space["3xs"] })}
              <Text testID={partId(testID, "notification-schedule", "noteText")} {...slotProps("notification-schedule-note-text")} maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.noteText)}>
                {quietHours ? str("quietHours", { hours: quietHours }) : ""}
                {note}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <View testID={partId(testID, "notification-schedule", "pill")} {...slotProps("notification-schedule-pill")} accessibilityLabel={status} className={pill.view}>
          {icon("notification-schedule-pill-icon", "pillIcon", c.pillIcon, isPaused ? "moon" : "bell")}
          <Text testID={partId(testID, "notification-schedule", "pillText")} {...slotProps("notification-schedule-pill-text")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.pillText)}>
            {status}
          </Text>
          {isPaused ? resume(false) : null}
        </View>
      )}
    </Enter>
  );
}

function Option({ testID, label, text, detail, expanded, c, detailStyle, onPress }: { testID?: string; label: string; text: string; detail?: string; expanded?: boolean; c: { option: string; label: string; detail: string }; detailStyle: object; onPress: () => void }) {
  const press = usePress();
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <Pressable
      testID={partId(testID, "notification-schedule", "option")}
      {...slotProps("notification-schedule-option")}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={() => onPress()}
      {...press.handlers}
      className={c.option}
      data-af-force={force}
    >
      <Text testID={partId(testID, "notification-schedule", "optionLabel")} {...slotProps("notification-schedule-option-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={c.label}>
        {text}
      </Text>
      {detail ? (
        <Text testID={partId(testID, "notification-schedule", "optionDetail")} {...slotProps("notification-schedule-option-detail")} maxFontSizeMultiplier={fontScale.control} className={c.detail} style={detailStyle}>
          {detail}
        </Text>
      ) : null}
    </Pressable>
  );
}

function Resume({ testID, bordered, label, text, className, textClassName, onPress }: { testID?: string; bordered: boolean; label: string; text: string; className: string; textClassName: string; onPress: () => void }) {
  const { t } = useTheme();
  const press = usePress();
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const part = bordered ? "resumeBordered" : "resume";
  return (
    <Pressable
      testID={partId(testID, "notification-schedule", part)}
      {...slotProps(bordered ? "notification-schedule-resume-bordered" : "notification-schedule-resume")}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onPress()}
      {...press.handlers}
      className={className}
      data-af-force={force}
      style={press.focused ? shadowStyle(t, "focus") : undefined}
    >
      <Text testID={partId(testID, "notification-schedule", "resumeText")} {...slotProps("notification-schedule-resume-text")} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={textClassName}>
        {text}
      </Text>
    </Pressable>
  );
}

function Field({ testID, label, value, onValue, className }: { testID?: string; label: string; value: string; onValue: (value: string) => void; className: string }) {
  const { t } = useTheme();
  const press = usePress();
  return (
    <TextInput
      testID={partId(testID, "notification-schedule", "field")}
      {...slotProps("notification-schedule-field")}
      accessibilityLabel={label}
      value={value}
      onChangeText={onValue}
      maxFontSizeMultiplier={fontScale.control}
      onFocus={press.handlers.onFocus}
      onBlur={press.handlers.onBlur}
      className={className}
      data-af-force={press.focused ? "focus-visible" : undefined}
      style={press.focused ? [{ borderColor: t.color.border.strong }, shadowStyle(t, "focus")] : undefined}
    />
  );
}
