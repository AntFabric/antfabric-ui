import { createContext, useContext, type ReactNode } from "react";
import { Animated, Pressable, Text, View, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import {
  datePickerSheet,
  datePickerSpec,
  dayText,
  defineVariants,
  isDayDisabled,
  useControllable,
  useLocale,
  useStrings,
  type DayMatcher,
  type KitStrings,
  type Weekday,
} from "@antfabric/ui-core";
import { PortalHostContext, useTheme } from "../../theme";
import { HostedScrim } from "../../lib/modal";
import { useBackHandler } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { useEnter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, phoneField as phone, shadowStyle, splitType } from "../../lib/utils";
import * as SelectPrimitive from "../../primitives/select";
import { Button } from "../actions/button";
import { Calendar } from "./calendar";
import { useFormField } from "./field";

export type DatePickerSize = "sm" | "md" | "lg";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const datePicker = defineVariants(datePickerSpec, { merge: nativeClasses });
/** The phone's sheet, through the same path as every spec. */
const sheet = defineVariants(datePickerSheet, { merge: nativeClasses })();

/** The sheet animates in (`slide-up`); Uniwind styles the Animated view from its classes. */
const SheetView = withUniwind(Animated.View);

/** What the parts share beyond the primitive's open state: the picked day, how to change it, and what limits it. */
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

export interface DatePickerProps extends RootProps {
  /** A `DatePickerTrigger` and a `DatePickerContent` (with `DatePickerPresets` in it, when the app has some). */
  children?: ReactNode;
  /** The picked day as an ISO date (`"2026-12-04"`), `""` while none is. Left out, the picker holds its own. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** The sheet is open, under the trigger. Left out, the picker opens and closes itself: the trigger, a pick, its close button or Android's back. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The earliest day that can be picked, as an ISO date. */
  min?: string;
  /** The latest day that can be picked, as an ISO date. */
  max?: string;
  /** Draws a ✕ over the trigger's end while a day is picked; it sets the value to `""`. */
  clearable?: boolean;
  /** The web's: a form posts the picked day under this name. The phone has no form to post. */
  name?: string;
  disabled?: boolean;
  /** This picker's built-in text (the placeholder, the clear and close buttons' names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["date-picker"]>;
  /** Classes over the root view, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's DatePicker: the web's parts and names. The trigger is the text field's 48pt box; it opens the hosted bottom sheet of Select with the
 * Calendar in it. A pick sets the day and closes the sheet, giving focus back to the trigger.
 */
export function DatePicker({ children, value, onValueChange, open, onOpenChange, min, max, clearable = false, name: _name, disabled = false, strings, className, style, testID, ...rest }: DatePickerProps) {
  const [held = "", setHeld] = useControllable(value, onValueChange);
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const pick = (day: string) => {
    if (day !== held) setHeld(day);
    setOpen(false);
  };
  return (
    <SharedContext.Provider value={{ value: held, pick, clear: () => setHeld(""), min, max, clearable, disabled, strings }}>
      <SelectPrimitive.Root
        testID={partId(testID, "date-picker", "root")}
        {...slotProps("date-picker")}
        open={isOpen}
        onOpenChange={setOpen}
        disabled={disabled}
        {...rootProps(rest)}
        className={cn(sheet.root, className)}
        style={style}
      >
        {children}
      </SelectPrimitive.Root>
    </SharedContext.Provider>
  );
}

export interface DatePickerTriggerProps extends RootProps {
  /** What the field says while no day is picked, in the faint ink. Default: the built-in "Pick a date". */
  placeholder?: string;
  /** The web's: the phone has one trigger, the text field's box. */
  size?: DatePickerSize;
  /** The danger edge. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The accessibility label when no Field names the trigger (the web's `aria-label`); the picked day is read as its value. */
  "aria-label"?: string;
  /** Why a disabled picker is disabled, read as its accessibility hint. */
  title?: string;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The trigger's type and state, for its value's `Text` (React Native has no inherited type). */
const TriggerText = createContext<{ classes: string; force?: string }>({ classes: "" });

/** The field: a calendar glyph and the picked day. A press opens the sheet; the screen reader hears the field's name, then the day as its value. */
export function DatePickerTrigger({ placeholder, size: _size, invalid = false, "aria-label": ariaLabel, title = "", className, style, testID, ...rest }: DatePickerTriggerProps) {
  const { t } = useTheme();
  const shared = useShared("DatePickerTrigger");
  const { strings } = shared;
  const s = useStrings("date-picker", strings);
  const locale = useLocale();
  const form = useFormField();
  const { open, disabled: rootDisabled } = SelectPrimitive.useRootContext();
  const press = usePress({ disabled: !!rootDisabled });
  const showClear = shared.clearable && !!shared.value && !shared.disabled;
  const {
    "date-picker-trigger": triggerClass,
    "date-picker-trigger-icon": triggerIcon,
    "date-picker-value": valueClass,
    "date-picker-clear": clear,
    "date-picker-clear-icon": clearIcon,
  } = datePicker({ size: "md", clearable: false });
  const classes = { trigger: triggerClass, triggerIcon, value: valueClass, clear, clearIcon };
  const root = splitType(phone(classes.trigger));
  const bad = invalid || !!form?.invalid;
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const name = rest.accessibilityLabel ?? ariaLabel ?? form?.label;
  const words = shared.value ? dayText(shared.value, locale) : "";
  const iconClass = phone(classes.triggerIcon);
  return (
    <View testID={partId(testID, "date-picker", "field")} {...slotProps("date-picker-field")} className={sheet.field}>
      <SelectPrimitive.Trigger
        testID={partId(testID, "date-picker", "trigger")}
        {...slotProps("date-picker-trigger")}
        // A button that opens a modal sheet, as the phone's pickers are.
        role="button"
        aria-expanded={undefined}
        aria-disabled={undefined}
        accessibilityState={{ disabled: press.disabled, expanded: open }}
        accessibilityValue={words ? { text: words } : undefined}
        disabled={press.disabled}
        {...press.handlers}
        {...rootProps(rest)}
        accessibilityLabel={name || undefined}
        accessibilityHint={[title, form?.hint, rest.accessibilityHint].filter(Boolean).join(". ") || undefined}
        className={nativeClasses(root.view, showClear && "pe-12", bad && "border-destructive-text focus-visible:border-destructive-text", className)}
        data-af-force={force}
        style={[shadowStyle(t, "hairline"), style]}
      >
        <PartClasses.Provider value={{ icon: { slot: "date-picker-trigger-icon", className: iconClass, colorClassName: iconClass, force, testID: partId(testID, "date-picker", "icon") } }}>
          <Icon name="calendar" />
        </PartClasses.Provider>
        <Text
          testID={partId(testID, "date-picker", words ? "value" : "placeholder")}
          {...slotProps("date-picker-value")}
          numberOfLines={1}
          maxFontSizeMultiplier={fontScale.control}
          className={nativeClasses(phone(root.text), phone(classes.value), !words && "text-foreground-faint font-medium")}
          data-af-force={force}
        >
          {words || (placeholder ?? s("placeholder"))}
        </Text>
      </SelectPrimitive.Trigger>
      {showClear ? (
        <Pressable
          testID={partId(testID, "date-picker", "clear")}
          {...slotProps("date-picker-clear")}
          role="button"
          accessibilityLabel={s("clear")}
          hitSlop={10}
          onPress={shared.clear}
          className={phone(classes.clear)}
        >
          <PartClasses.Provider value={{ icon: { slot: "date-picker-clear-icon", className: phone(classes.clearIcon), colorClassName: phone(classes.clearIcon), testID: partId(testID, "date-picker", "clear-icon") } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface DatePickerContentProps extends RootProps {
  /** Anything above the calendar: a `DatePickerPresets`. */
  children?: ReactNode;
  /** The sheet's title and accessibility label: the field's name. Inside a Field it is the field's label. */
  label?: string;
  /** The web's: the phone's sheet always rises from the bottom. */
  side?: "top" | "bottom";
  /** The web's: the phone's sheet always rises from the bottom. */
  align?: "start" | "center" | "end";
  /** The web's: the phone's sheet always rises from the bottom. */
  sideOffset?: number;
  /** The calendar's first day of the week, 0 (Sunday) to 6. Default: the locale's. */
  weekStartsOn?: Weekday;
  /** Days that cannot be picked (beyond the picker's `min` and `max`): a list of ISO dates, or a function asked about each day. */
  disabled?: DayMatcher;
  /** Days to mark in the calendar (`marked` draws a dot): named sets of ISO dates, or functions. */
  modifiers?: Record<string, DayMatcher>;
  className?: string;
  style?: ViewStyle;
}

/**
 * The sheet: a grabber, a close button, the title, the presets, then the calendar. It is modal to the screen reader, and closes by a pick, its close
 * button, the screen reader's escape gesture or Android's back button. Drawn under the trigger when no host is mounted, over the screen on a scrim
 * when one is, as Select's and Combobox's.
 */
export function DatePickerContent({ children, label, side: _s, align: _a, sideOffset: _o, weekStartsOn, disabled, modifiers, className, style, testID, ...rest }: DatePickerContentProps) {
  const { t } = useTheme();
  const shared = useShared("DatePickerContent");
  const { strings } = shared;
  const str = useStrings("date-picker", strings);
  const form = useFormField();
  const { open, onOpenChange } = SelectPrimitive.useRootContext();
  const anim = useEnter("slide-up");
  const name = label ?? form?.label ?? "";
  // Android's back button closes the sheet, not the screen.
  useBackHandler(() => onOpenChange(false), open);
  const hosted = useContext(PortalHostContext);
  if (!open) return null;
  const body = (
    <SheetView
      testID={partId(testID, "date-picker", "sheet")}
      {...slotProps("date-picker-content")}
      accessibilityViewIsModal
      accessibilityLabel={name || undefined}
      onAccessibilityEscape={() => onOpenChange(false)}
      {...rootProps(rest)}
      className={cn(sheet.content, className)}
      style={[shadowStyle(t, "modal"), anim, style]}
    >
      <View testID={partId(testID, "date-picker", "grabber")} {...slotProps("date-picker-grabber")} className={sheet.grabber} />
      {/* The way out that is not a pick: a screen reader that opened the sheet by mistake can close it. */}
      <Button
        size="icon-sm"
        variant="ghost"
        accessibilityLabel={str("close")}
        onPress={() => onOpenChange(false)}
        testID={partId(testID, "date-picker", "close")}
        style={{ position: "absolute", top: t.space.sm, end: t.space.sm, zIndex: 1 }}
      >
        <Icon name="x" />
      </Button>
      <Text testID={partId(testID, "date-picker", "title")} {...slotProps("date-picker-title")} maxFontSizeMultiplier={fontScale.content} className={sheet.title}>
        {name}
      </Text>
      {children}
      <View className={sheet.body}>
        <Calendar selected={shared.value} onSelectedChange={shared.pick} min={shared.min} max={shared.max} disabled={disabled} weekStartsOn={weekStartsOn} modifiers={modifiers} />
      </View>
    </SheetView>
  );
  // With a host (`ThemeProvider portalHost`) the sheet rises over the screen on a scrim whose backdrop closes it; the host renders it away from the
  // picker, so what the parts read from it is provided again. Without one it is drawn in place, as the check and the catalogue draw it.
  if (!hosted) return body;
  return (
    <SelectPrimitive.Portal>
      <SharedContext.Provider value={shared}>
        <HostedScrim testID={testID} onBackdropPress={() => onOpenChange(false)}>
          {body}
        </HostedScrim>
      </SharedContext.Provider>
    </SelectPrimitive.Portal>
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

export interface DatePickerPresetsProps extends RootProps {
  /** The buttons, in order. */
  presets: DatePickerPreset[];
  className?: string;
  style?: ViewStyle;
}

/** The row of preset buttons above the calendar. A tap picks the day and closes the sheet; the picked one is pressed. */
export function DatePickerPresets({ presets, className, style, testID, ...rest }: DatePickerPresetsProps) {
  const shared = useShared("DatePickerPresets");
  return (
    <View testID={partId(testID, "date-picker", "presets")} {...slotProps("date-picker-presets")} role="group" {...rootProps(rest)} className={nativeClasses(sheet.presets, className)} style={style}>
      {presets.map((p) => (
        <Button key={p.key} variant="secondary" size="sm" disabled={isDayDisabled(p.value, { min: shared.min, max: shared.max })} onPress={() => shared.pick(p.value)}>
          {p.label}
        </Button>
      ))}
    </View>
  );
}

