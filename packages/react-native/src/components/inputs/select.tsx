import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Dimensions, ScrollView, Text, View, type TextInput, type TextStyle, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { defineVariants, selectSheet, selectSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { PortalHostContext, useTheme } from "../../theme";
import { HostedScrim } from "../../lib/modal";
import { announce, useBackHandler } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { useEnter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";
import * as SelectPrimitive from "../../primitives/select";
import { IconButton } from "../actions/icon-button";
import { useFormField } from "./field";
import { SearchField } from "./search-field";

export type SelectSize = "sm" | "md" | "lg";
export type SelectVariant = "field" | "chip" | "link";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const select = defineVariants(selectSpec, { merge: nativeClasses });

/**
 * Classes of the web's trigger the phone does not draw: a fixed height (the phone's is a floor, `mobile:min-h-control-input`, so Dynamic Type
 * can grow it), the restated zero padding and start alignment, the inset ring (the phone's focus is the edge), one-line truncation (a `Text`'s
 * `numberOfLines`) and the states a phone has no way to match (hover, the trigger's ARIA and Radix data attributes, `enabled:`). The shadow
 * is the token's, as a style: Uniwind 1.14's box-shadow parser appends `px` to every number, the ones inside `rgba()` too, which a device
 * cannot draw (`parsers/boxShadow.ts`).
 */
const WEB_UTILITY = /^(?:h-|py-0$|text-start$|truncate$|inset-ring|shadow-)/;
const WEB_VARIANT = /(?:^|:)(?:hover|enabled|aria-[^:]+|in-[^:]+|not-[^:]+|data-[^:]+):/;
const phone = (classes: string) =>
  classes
    .split(" ")
    .filter((c) => c && !WEB_UTILITY.test(c.slice(c.lastIndexOf(":") + 1)) && !WEB_VARIANT.test(c))
    .join(" ");

/** The sheet animates in (`slide-up`); Uniwind styles the Animated view from its classes. */
const SheetView = withUniwind(Animated.View);

/** What the parts share beyond the primitive's state: the words the value shows (the trigger's accessibility value) and the sheet's title. */
interface Shared {
  words: string;
  setWords: (words: string) => void;
  /** The root's `strings`, for the parts that say words (the close button, the filter, the empty line). */
  strings?: Partial<KitStrings["select"]>;
}
const SharedContext = createContext<Shared>({ words: "", setWords: () => {} });
/** Inside a `SelectValue`: the trigger is one line, so a row's supporting text is not drawn there. */
const InValue = createContext(false);

/** The words of a node's text children. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join(" ");

export interface SelectProps extends RootProps {
  /** The parts: a `Label` above, a `SelectTrigger` (with its `SelectValue`) and a `SelectContent` (with its `SelectItem`s). */
  children?: ReactNode;
  /** The chosen row's value. Left out, the select holds its own. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** The sheet is open, under the trigger. Left out, the select opens and closes itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Classes over the root view, merged over its own. */
  className?: string;
  /** Overrides the built-in text (the close button's name, the filter's placeholder, the empty line) for this select's parts. */
  strings?: Partial<KitStrings["select"]>;
  style?: ViewStyle;
}

/**
 * The phone's Select: the web's parts and names on the vendored rn-primitives Select. The trigger is the text field's 48pt box; it opens a
 * bottom sheet of 52pt rows drawn under it (the screen places the Select where its sheet should appear), and a single choice closes it.
 */
export function Select({ children, value, onValueChange, open, onOpenChange, disabled, className, strings, style, testID, ...rest }: SelectProps) {
  const [words, setWords] = useState("");
  return (
    <SharedContext.Provider value={{ words, setWords, strings }}>
      <SelectPrimitive.Root
        testID={partId(testID, "select", "root")}
        {...slotProps("select")}
        // The primitive holds an option ({ value, label }); the row's label is its words, which a row reads for itself.
        value={value === undefined ? undefined : { value, label: "" }}
        onValueChange={(option) => onValueChange?.(option?.value ?? "")}
        open={open}
        onOpenChange={(next) => onOpenChange?.(next)}
        disabled={disabled}
        {...rootProps(rest)}
        className={cn(selectSheet.root, className)}
        style={style}
      >
        {children}
      </SelectPrimitive.Root>
    </SharedContext.Provider>
  );
}

export interface SelectTriggerProps extends RootProps {
  /** A `SelectValue`, after an `<Icon>` when the chosen row has one. The trigger draws the caret itself. */
  children?: ReactNode;
  /** The web's: the phone has one trigger, the text field's box. */
  variant?: SelectVariant;
  /** The web's: the phone has one trigger, the text field's box. */
  size?: SelectSize;
  /** The danger edge. Inside a FormField with an error it is on already. */
  invalid?: boolean;
  /** The accessibility label when no FormField names the trigger (the web's `aria-label`). */
  "aria-label"?: string;
  /** Why a disabled select is disabled, read as its accessibility hint. */
  title?: string;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The field: the chosen value and a caret. A press opens the sheet; the screen reader hears the field's name, then the value. */
export function SelectTrigger({
  children,
  variant: _variant,
  size: _size,
  invalid = false,
  "aria-label": ariaLabel,
  title = "",
  className,
  style,
  testID,
  ...rest
}: SelectTriggerProps) {
  const { t } = useTheme();
  const form = useFormField();
  const { open, disabled: rootDisabled } = SelectPrimitive.useRootContext();
  const { words } = useContext(SharedContext);
  const press = usePress({ disabled: !!rootDisabled });
  const { "select-trigger": triggerClass, "select-trigger-icon": iconClass, "select-caret": caretClass } = select({ variant: "field", size: "md" });
  const root = splitType(phone(triggerClass));
  const bad = invalid || !!form?.invalid;
  // The states its words and icons follow (the trigger's own are Uniwind's): pressed, focused, disabled, or a forced one.
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const name = rest.accessibilityLabel ?? ariaLabel ?? form?.label;
  return (
    <SelectPrimitive.Trigger
      testID={partId(testID, "select", "trigger")}
      {...slotProps("select-trigger")}
      // A button that opens a modal sheet, as the phone's pickers are (the primitive says combobox, the web's popup idiom).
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
      className={nativeClasses(root.view, bad && "border-destructive-text focus-visible:border-destructive-text", className)}
      data-af-force={force}
      style={[{ boxShadow: t.elevation.shadow.hairline }, style]}
    >
      <PartClasses.Provider
        value={{
          icon: { slot: "select-trigger-icon", className: phone(iconClass), colorClassName: phone(iconClass), force, testID: partId(testID, "select", "icon") },
        }}
      >
        <TriggerText.Provider value={{ classes: root.text, force }}>{children}</TriggerText.Provider>
      </PartClasses.Provider>
      <PartClasses.Provider
        value={{
          icon: { slot: "select-caret", className: phone(caretClass), colorClassName: phone(caretClass), force, testID: partId(testID, "select", "caret") },
        }}
      >
        <Icon name="chevron-down" />
      </PartClasses.Provider>
    </SelectPrimitive.Trigger>
  );
}

/** The trigger's type and state, for its value's `Text` (React Native has no inherited type). */
const TriggerText = createContext<{ classes: string; force?: string }>({ classes: "" });

export interface SelectValueProps {
  /** Shown, in the faint ink, while nothing is chosen. */
  placeholder?: string;
  /** The chosen row's words as the trigger shows them (one line: a row's supporting text is left out here). */
  children?: ReactNode;
  className?: string;
  testID?: string;
  style?: TextStyle;
}

/** The chosen value in the trigger, on one line; the placeholder while nothing is chosen. */
export function SelectValue({ placeholder = "", children, className, testID, style }: SelectValueProps) {
  const { value } = SelectPrimitive.useRootContext();
  const { setWords } = useContext(SharedContext);
  const { classes, force } = useContext(TriggerText);
  const { "select-value": valueClass } = select();
  const chosen = !!value?.value;
  const said = chosen ? wordsOf(children) : "";
  useEffect(() => setWords(said), [said, setWords]);
  return (
    <InValue.Provider value>
      <Text
        testID={testID ?? (chosen ? undefined : "select.placeholder")}
        {...slotProps("select-value")}
        numberOfLines={1}
        maxFontSizeMultiplier={fontScale.control}
        className={nativeClasses(phone(classes), phone(valueClass), !chosen && "text-foreground-faint font-medium", className)}
        data-af-force={force}
        style={style}
      >
        {chosen ? children : placeholder}
      </Text>
    </InValue.Provider>
  );
}

export interface SelectContentProps extends RootProps {
  /** The rows: `SelectItem`s, after a `SelectSearch` for a list to filter, or a `SelectEmpty` when there is nothing to choose. */
  children?: ReactNode;
  /** The sheet's title and accessibility label: the field's name. Inside a FormField it is the field's label. */
  title?: string;
  /** The web's: the phone's sheet always rises from the bottom. */
  position?: "popper" | "item-aligned";
  /** The web's: the phone's sheet always rises from the bottom. */
  side?: "top" | "bottom";
  /** The web's: the phone's sheet always rises from the bottom. */
  align?: "start" | "center" | "end";
  /** The web's: the phone's sheet always rises from the bottom. */
  sideOffset?: number;
  className?: string;
  /** Overrides the built-in text (the close button's name) for this instance. */
  strings?: Partial<KitStrings["select"]>;
  style?: ViewStyle;
}

/**
 * The sheet: a grabber, a close button, the title, then the rows in a scroll view up to 90% of the screen. It is modal to the screen reader,
 * and closes by a choice, its close button, the screen reader's escape gesture or Android's back button. Drawn under the trigger, as 1.2's was.
 * It is the kit's own view, not the primitive's Content: that one listens to `BackHandler` on every platform (React Native Web warns), and
 * lays itself out as a popover beside the trigger, which a sheet is not.
 */
export function SelectContent({
  children,
  title,
  position: _p,
  side: _s,
  align: _a,
  sideOffset: _o,
  className,
  strings: own,
  style,
  testID,
  ...rest
}: SelectContentProps) {
  const { t } = useTheme();
  const shared = useContext(SharedContext);
  const strings = own ?? shared.strings;
  const str = useStrings("select", strings);
  const form = useFormField();
  const { open, onOpenChange } = SelectPrimitive.useRootContext();
  const anim = useEnter("slide-up");
  const name = title ?? form?.label ?? "";
  // Android's back button closes the sheet, not the screen.
  useBackHandler(() => onOpenChange(false), open);
  const hosted = useContext(PortalHostContext);
  if (!open) return null;
  const sheet = (
    <SheetView
      testID={partId(testID, "select", "sheet")}
      {...slotProps("select-content")}
      accessibilityViewIsModal
      accessibilityLabel={name || undefined}
      onAccessibilityEscape={() => onOpenChange(false)}
      {...rootProps(rest)}
      className={cn(selectSheet.content, className)}
      // The token's shadow as a style (see `WEB_UTILITY`: Uniwind's parser cannot draw an rgba() shadow).
      style={[{ boxShadow: t.elevation.shadow.modal }, anim, style]}
    >
      <View testID={partId(testID, "select", "grabber")} {...slotProps("select-grabber")} className={selectSheet.grabber} />
      {/* The way out that is not a choice: a screen reader that opened the sheet by mistake can close it. */}
      <IconButton
        testID={partId(testID, "select", "close")}
        icon="x"
        label={str("close")}
        size="sm"
        onPress={() => onOpenChange(false)}
        style={{ position: "absolute", top: t.space.sm, end: t.space.sm, zIndex: 1 }}
      />
      <Text testID={partId(testID, "select", "title")} {...slotProps("select-title")} maxFontSizeMultiplier={fontScale.content} className={selectSheet.title}>
        {name}
      </Text>
      {Children.toArray(children).filter((c) => isValidElement(c) && (c.type === SelectSearch || c.type === SelectEmpty))}
      {/* As tall as its rows, up to 90% of the screen, then it scrolls. */}
      <ScrollView style={{ maxHeight: Dimensions.get("window").height * 0.9 }} keyboardShouldPersistTaps="handled">
        {Children.toArray(children).filter((c) => !(isValidElement(c) && (c.type === SelectSearch || c.type === SelectEmpty)))}
      </ScrollView>
    </SheetView>
  );
  // With a host (`ThemeProvider portalHost`) the sheet rises over the screen on a scrim whose backdrop closes it; the host renders it away
  // from the select, so what the rows read from it is provided again. Without one it is drawn in place, as the check and the catalogue draw it.
  if (!hosted) return sheet;
  return (
    <SelectPrimitive.Portal>
      <SharedContext.Provider value={shared}>
        <HostedScrim testID={testID} onBackdropPress={() => onOpenChange(false)}>
          {sheet}
        </HostedScrim>
      </SharedContext.Provider>
    </SelectPrimitive.Portal>
  );
}

export interface SelectSearchProps {
  /** What is in the filter box. Filter the rows to match: the sheet shows what it is given. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** What the empty box says. Default: the built-in "Search". */
  placeholder?: string;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["select"]>;
  testID?: string;
}

/**
 * The phone's filter row at the top of the sheet, until Combobox has a phone part: the box takes focus when the sheet is opened by a press
 * (never when it is drawn open), and the rows are the app's to filter.
 */
export function SelectSearch({ value, onValueChange, placeholder, strings: own, testID }: SelectSearchProps) {
  const shared = useContext(SharedContext);
  const strings = own ?? shared.strings;
  const str = useStrings("select", strings);
  const { triggerPosition } = SelectPrimitive.useRootContext();
  const field = useRef<TextInput>(null);
  // The trigger is measured only when it is pressed: a sheet drawn open (the catalogue, a screen's first frame) moves nothing.
  const opened = useRef(!!triggerPosition);
  useEffect(() => {
    if (opened.current) field.current?.focus();
  }, []);
  return (
    <View testID={partId(testID, "select", "search")} {...slotProps("select-search")} className={selectSheet.search}>
      <SearchField
        ref={field}
        placeholder={placeholder ?? str("searchPlaceholder")}
        value={value}
        onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
      />
    </View>
  );
}

export interface SelectEmptyProps {
  /** The filter that matched nothing: the line then says so ("Nothing matches “zzz”."). Empty: there is nothing to choose. */
  filter?: string;
  /** Words of the app's own, over the built-in ones. */
  children?: ReactNode;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["select"]>;
  testID?: string;
}

/** The line in the sheet when there are no rows. A filter that left none is said once, when the list empties (iOS has no live regions). */
export function SelectEmpty({ filter = "", children, strings: own, testID }: SelectEmptyProps) {
  const shared = useContext(SharedContext);
  const strings = own ?? shared.strings;
  const str = useStrings("select", strings);
  const { triggerPosition } = SelectPrimitive.useRootContext();
  const words = filter ? str("emptyFiltered", { filter }) : str("empty");
  useEffect(() => {
    if (filter && triggerPosition) announce(words);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);
  return (
    <Text testID={partId(testID, "select", "empty")} {...slotProps("select-empty")} maxFontSizeMultiplier={fontScale.content} className={selectSheet.empty}>
      {children ?? words}
    </Text>
  );
}

export interface SelectGroupProps {
  /** A `SelectLabel`, then the group's `SelectItem`s. */
  children?: ReactNode;
  className?: string;
}

/** Rows under one heading. */
export function SelectGroup({ children, className }: SelectGroupProps) {
  const { "select-group": groupClass } = select();
  return (
    <SelectPrimitive.Group {...slotProps("select-group")} className={nativeClasses(groupClass, className)}>
      {children}
    </SelectPrimitive.Group>
  );
}

export interface SelectLabelProps {
  /** The group's heading. */
  children?: ReactNode;
  className?: string;
}

/** A group's heading. */
export function SelectLabel({ children, className }: SelectLabelProps) {
  const { "select-label": labelClass } = select();
  return (
    <SelectPrimitive.Label
      {...slotProps("select-label")}
      maxFontSizeMultiplier={fontScale.content}
      className={nativeClasses(labelClass, "mobile:px-gutter-pane", className)}
    >
      {children}
    </SelectPrimitive.Label>
  );
}

export interface SelectItemProps {
  /** What choosing the row sets the select's value to. */
  value: string;
  /** In order: an `<Icon>` or an `<Avatar>` before the words, the words, a `SelectItemDescription` as the second line. */
  children?: ReactNode;
  /** Faded, and a tap does nothing. */
  disabled?: boolean;
  /** The words the screen reader says, when they are not plain text. */
  textValue?: string;
  className?: string;
  testID?: string;
}

/** One row: a radio in the sheet, its icon or avatar, its words and supporting text, and the brand dot when it is the chosen one. */
export function SelectItem({ value, children, disabled = false, textValue, className, testID }: SelectItemProps) {
  const { value: chosen } = SelectPrimitive.useRootContext();
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  const leading = first < 0 ? [] : list.slice(0, first);
  const rest = first < 0 ? list : list.slice(first);
  const label = textValue ?? wordsOf(rest);
  const on = chosen?.value === value;
  return (
    <SelectPrimitive.Item
      testID={partId(testID, "select", "option")}
      {...slotProps("select-item")}
      value={value}
      label={label}
      disabled={disabled}
      // A radio in a sheet, as the phone's pickers say (the primitive says option, the web's listbox idiom).
      role="radio"
      aria-selected={undefined}
      aria-disabled={undefined}
      accessibilityState={{ checked: on, disabled }}
      className={cn(selectSheet.item, className)}
    >
      {/* Only a leading <Icon> is the row's icon part; an Avatar draws its own (its agent badge's icon stays its own). */}
      {leading.map((c, i) =>
        isValidElement(c) && c.type === Icon ? (
          <PartClasses.Provider
            key={c.key ?? i}
            value={{
              icon: {
                slot: "select-item-icon",
                className: selectSheet.itemIcon,
                colorClassName: selectSheet.itemIcon,
                testID: partId(testID, "select", "optionIcon"),
              },
            }}
          >
            {c}
          </PartClasses.Provider>
        ) : (
          c
        ),
      )}
      <View className={selectSheet.itemBody}>
        <SelectPrimitive.ItemText
          testID={partId(testID, "select", "optionLabel")}
          {...slotProps("select-item-text")}
          numberOfLines={1}
          maxFontSizeMultiplier={fontScale.content}
          className={selectSheet.itemText}
        />
        {rest.filter((c) => typeof c !== "string" && typeof c !== "number")}
      </View>
      <SelectPrimitive.ItemIndicator
        testID={partId(testID, "select", "dot")}
        {...slotProps("select-item-indicator")}
        role={undefined}
        className={selectSheet.itemIndicator}
      />
    </SelectPrimitive.Item>
  );
}

export interface SelectItemDescriptionProps {
  /** Supporting text: a handle, a count, a status. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** A row's supporting text, on a second line, muted. In the trigger (one line) it is not drawn. */
export function SelectItemDescription({ children, className, testID }: SelectItemDescriptionProps) {
  if (useContext(InValue)) return null;
  return (
    <Text
      testID={testID ?? "select.supporting"}
      {...slotProps("select-item-description")}
      numberOfLines={1}
      maxFontSizeMultiplier={fontScale.content}
      className={cn(selectSheet.itemDescription, className)}
    >
      {children}
    </Text>
  );
}

export interface SelectSeparatorProps {
  className?: string;
}

/** The hairline between two groups. */
export function SelectSeparator({ className }: SelectSeparatorProps) {
  const { "select-separator": separatorClass } = select();
  return <SelectPrimitive.Separator {...slotProps("select-separator")} decorative className={nativeClasses(separatorClass, className)} />;
}

/** The web's: a sheet scrolls by touch, with no arrows. Drawn as nothing. */
export function SelectScrollUpButton(_: { className?: string }) {
  return null;
}

/** The web's: a sheet scrolls by touch, with no arrows. Drawn as nothing. */
export function SelectScrollDownButton(_: { className?: string }) {
  return null;
}
