import { Children, createContext, Fragment, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Dimensions, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, type TextInput, type TextStyle, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { comboboxSheet, comboboxSpec, defineVariants, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { PortalHostContext, useTheme } from "../../theme";
import { HostedScrim } from "../../lib/modal";
import { announce, useBackHandler } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { useEnter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, phoneField as phone, shadowStyle, splitType } from "../../lib/utils";
import * as SelectPrimitive from "../../primitives/select";
import { Button } from "../actions/button";
import { useFormField } from "./field";
import { SearchField } from "./search-field";

export type ComboboxSize = "sm" | "md" | "lg";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const combobox = defineVariants(comboboxSpec, { merge: nativeClasses });
/** The phone's sheet, through the same path as every spec. */
const sheet = defineVariants(comboboxSheet, { merge: nativeClasses })();

/** The sheet animates in (`slide-up`); Uniwind styles the Animated view from its classes. */
const SheetView = withUniwind(Animated.View);

/** What the parts share beyond the primitive's open state: what is chosen, the search text, and the words the value shows. */
interface Shared {
  chosen: string[];
  multiple: boolean;
  choose: (value: string) => void;
  inputValue: string;
  setInputValue: (text: string) => void;
  shouldFilter: boolean;
  /** The words the trigger shows (its accessibility value). */
  words: string;
  setWords: (words: string) => void;
  strings?: Partial<KitStrings["combobox"]>;
}
const SharedContext = createContext<Shared | null>(null);

function useShared(part: string): Shared {
  const shared = useContext(SharedContext);
  if (!shared) throw new Error(`${part} is drawn inside a Combobox`);
  return shared;
}

/** Inside a `ComboboxValue`: the trigger is one line, so a row's supporting text is not drawn there. */
const InValue = createContext(false);
/** Whether a search left any row, read by `ComboboxEmpty` (the list counts its rows as it draws them). */
const Visible = createContext(true);

/** The words of a node's text children. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join(" ");

/** Whether a row's words and keywords hold every word of the search, whatever its case. */
const matches = (query: string, haystack: string[]): boolean => {
  const hay = haystack.join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

/** The row's words (what a search matches): the text after its leading icon or avatar. */
function rowWords(children: ReactNode): string {
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  return wordsOf(first < 0 ? list : list.slice(first));
}

/** How many rows a search leaves among `children`: the kit's own parts are read, a part of the app's own counts as one (its rows are not known). */
function countRows(children: ReactNode, query: string): number {
  let n = 0;
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const p = c.props as { children?: ReactNode; textValue?: string; keywords?: string[] };
    if (c.type === Fragment) n += countRows(p.children, query);
    else if (c.type === ComboboxItem) n += !query || matches(query, [p.textValue ?? rowWords(p.children), ...(p.keywords ?? [])]) ? 1 : 0;
    else if (c.type === ComboboxGroup) n += countRows(p.children, query);
    else if (c.type !== ComboboxEmpty && c.type !== ComboboxSeparator) n += 1;
  });
  return n;
}

export interface ComboboxProps<Multiple extends boolean = false> extends RootProps {
  /** The parts: a `ComboboxTrigger` (with its `ComboboxValue`) and a `ComboboxContent` (with a `ComboboxInput` and a `ComboboxList`). */
  children?: ReactNode;
  /** Many choices instead of one: `value` is a list of values, a tap toggles a row, and the sheet stays open until Done. */
  multiple?: Multiple;
  /** The chosen row's `value`, or with `multiple` the list of them. Left out, the combobox holds its own. */
  value?: Multiple extends true ? string[] : string;
  onValueChange?: (value: Multiple extends true ? string[] : string) => void;
  /** The sheet is open, under the trigger. Left out, the combobox opens and closes itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What is typed in the search box. Left out, the combobox holds its own (and clears it as the sheet closes). */
  inputValue?: string;
  onInputValueChange?: (inputValue: string) => void;
  /** Whether the sheet narrows its rows to the ones that match what is typed. Off, the app filters and the sheet shows what it is given. */
  shouldFilter?: boolean;
  disabled?: boolean;
  /** This combobox's built-in text (the search's placeholder, the empty lines, the count, Done) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["combobox"]>;
  /** Classes over the root view, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's Combobox: the web's parts and names. The trigger is the text field's 48pt box; it opens the hosted bottom sheet of Select with a
 * search field at the top, which narrows the rows as you type. A single choice closes the sheet; with `multiple` a tap toggles a row and Done closes.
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
  disabled,
  strings,
  className,
  style,
  testID,
  ...rest
}: ComboboxProps<Multiple>) {
  const many = !!multiple;
  type Held = string | string[] | undefined;
  const [held, setHeld] = useControllable<Held>(value as Held, onValueChange as ((next: Held) => void) | undefined);
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const [text = "", setText] = useControllable(inputValue, onInputValueChange);
  const [words, setWords] = useState("");
  const chosen = many ? (Array.isArray(held) ? held : []) : typeof held === "string" && held ? [held] : [];
  const choose = (next: string) => {
    if (many) setHeld(chosen.includes(next) ? chosen.filter((v) => v !== next) : [...chosen, next]);
    else {
      if (next !== held) setHeld(next);
      changeOpen(false);
    }
  };
  // Closing clears the search, so the sheet opens whole next time.
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next && text) setText("");
  };
  return (
    <SharedContext.Provider value={{ chosen, multiple: many, choose, inputValue: text, setInputValue: setText, shouldFilter, words, setWords, strings }}>
      <SelectPrimitive.Root
        testID={partId(testID, "combobox", "root")}
        {...slotProps("combobox")}
        open={isOpen}
        onOpenChange={changeOpen}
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

export interface ComboboxTriggerProps extends RootProps {
  /** A `ComboboxValue`, after an `<Icon>` when the chosen row has one. The trigger draws the caret itself. */
  children?: ReactNode;
  /** The web's: the phone has one trigger, the text field's box. */
  size?: ComboboxSize;
  /** The danger edge. Inside a Field with an error it is on already. */
  invalid?: boolean;
  /** The accessibility label when no Field names the trigger (the web's `aria-label`). */
  "aria-label"?: string;
  /** Why a disabled combobox is disabled, read as its accessibility hint. */
  title?: string;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The trigger's type and state, for its value's `Text` (React Native has no inherited type). */
const TriggerText = createContext<{ classes: string; force?: string }>({ classes: "" });

/** The field: the chosen value and a caret. A press opens the sheet; the screen reader hears the field's name, then the value. */
export function ComboboxTrigger({ children, size: _size, invalid = false, "aria-label": ariaLabel, title = "", className, style, testID, ...rest }: ComboboxTriggerProps) {
  const { t } = useTheme();
  const form = useFormField();
  const { open, disabled: rootDisabled } = SelectPrimitive.useRootContext();
  const { words } = useShared("ComboboxTrigger");
  const press = usePress({ disabled: !!rootDisabled });
  const { "combobox-trigger": triggerClass, "combobox-trigger-icon": iconClass, "combobox-caret": caretClass } = combobox({ size: "md" });
  const root = splitType(phone(triggerClass));
  const bad = invalid || !!form?.invalid;
  // The states its words and icons follow (the trigger's own are Uniwind's): pressed, focused, disabled, or a forced one.
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const name = rest.accessibilityLabel ?? ariaLabel ?? form?.label;
  return (
    <SelectPrimitive.Trigger
      testID={partId(testID, "combobox", "trigger")}
      {...slotProps("combobox-trigger")}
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
      style={[shadowStyle(t, "hairline"), style]}
    >
      <TriggerText.Provider value={{ classes: root.text, force }}>
        <PartClasses.Provider value={{ icon: { slot: "combobox-trigger-icon", className: phone(iconClass), colorClassName: phone(iconClass), force, testID: partId(testID, "combobox", "icon") } }}>{children}</PartClasses.Provider>
      </TriggerText.Provider>
      <PartClasses.Provider
        value={{ icon: { slot: "combobox-caret", className: phone(caretClass), colorClassName: phone(caretClass), force, testID: partId(testID, "combobox", "caret") } }}
      >
        <Icon name="chevron-down" />
      </PartClasses.Provider>
    </SelectPrimitive.Trigger>
  );
}

export interface ComboboxValueProps {
  /** Shown, in the faint ink, while nothing is chosen. */
  placeholder?: string;
  /** The chosen row's words as the trigger shows them (one line: a row's supporting text is left out here). Without it a multiple list says how many. */
  children?: ReactNode;
  className?: string;
  testID?: string;
  style?: TextStyle;
}

/** The chosen value in the trigger, on one line; the placeholder while nothing is chosen. */
export function ComboboxValue({ placeholder = "", children, className, testID, style }: ComboboxValueProps) {
  const shared = useShared("ComboboxValue");
  const { strings } = shared;
  const s = useStrings("combobox", strings);
  const { classes, force } = useContext(TriggerText);
  const { "combobox-value": valueClass } = combobox();
  const some = shared.chosen.length > 0;
  const count = shared.multiple && shared.chosen.length > 1 ? s("selectedCount", { count: shared.chosen.length }) : "";
  const shown = children ?? (count || null);
  const said = some ? (children !== undefined ? wordsOf(children) : count) : "";
  const { setWords } = shared;
  useEffect(() => setWords(said), [said, setWords]);
  return (
    <InValue.Provider value>
      <Text
        testID={testID ?? (some ? undefined : "combobox.placeholder")}
        {...slotProps("combobox-value")}
        numberOfLines={1}
        maxFontSizeMultiplier={fontScale.control}
        className={nativeClasses(phone(classes), phone(valueClass), !some && "text-foreground-faint font-medium", className)}
        data-af-force={force}
        style={style}
      >
        {some && shown !== null ? shown : placeholder}
      </Text>
    </InValue.Provider>
  );
}

export interface ComboboxContentProps extends RootProps {
  /** The `ComboboxInput` and the `ComboboxList`. */
  children?: ReactNode;
  /** The sheet's title and accessibility label: the field's name. Inside a Field it is the field's label. */
  label?: string;
  /** The web's: the phone's sheet always rises from the bottom. */
  side?: "top" | "bottom";
  /** The web's: the phone's sheet always rises from the bottom. */
  align?: "start" | "center" | "end";
  /** The web's: the phone's sheet always rises from the bottom. */
  sideOffset?: number;
  className?: string;
  style?: ViewStyle;
}

/**
 * The sheet: a grabber, a close button, the title, then the search box and the rows. It is modal to the screen reader, and closes by a choice
 * (one), Done (many), its close button, the screen reader's escape gesture or Android's back button. Drawn under the trigger when no host is
 * mounted, over the screen on a scrim when one is, as Select's.
 */
export function ComboboxContent({ children, label, side: _s, align: _a, sideOffset: _o, className, style, testID, ...rest }: ComboboxContentProps) {
  const { t } = useTheme();
  const shared = useShared("ComboboxContent");
  const { strings } = shared;
  const str = useStrings("combobox", strings);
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
      testID={partId(testID, "combobox", "sheet")}
      {...slotProps("combobox-content")}
      accessibilityViewIsModal
      accessibilityLabel={name || undefined}
      onAccessibilityEscape={() => onOpenChange(false)}
      {...rootProps(rest)}
      className={cn(sheet.content, className)}
      style={[shadowStyle(t, "modal"), anim, style]}
    >
      <View testID={partId(testID, "combobox", "grabber")} {...slotProps("combobox-grabber")} className={sheet.grabber} />
      {/* The way out that is not a choice: a screen reader that opened the sheet by mistake can close it. */}
      <Button
        size="icon-sm"
        variant="ghost"
        accessibilityLabel={str("close")}
        onPress={() => onOpenChange(false)}
        testID={partId(testID, "combobox", "close")}
        style={{ position: "absolute", top: t.space.sm, end: t.space.sm, zIndex: 1 }}
      >
        <Icon name="x" />
      </Button>
      <Text testID={partId(testID, "combobox", "title")} {...slotProps("combobox-title")} maxFontSizeMultiplier={fontScale.content} className={sheet.title}>
        {name}
      </Text>
      {children}
      {shared.multiple ? (
        <View testID={partId(testID, "combobox", "done")} {...slotProps("combobox-done")} className={sheet.done}>
          <Button className="self-stretch w-full" onPress={() => onOpenChange(false)}>
            {str("done")}
          </Button>
        </View>
      ) : null}
    </SheetView>
  );
  // With a host (`ThemeProvider portalHost`) the sheet rises over the screen on a scrim whose backdrop closes it; the host renders it away
  // from the combobox, so what the rows read from it is provided again. Without one it is drawn in place, as the check and the catalogue draw it.
  if (!hosted) return body;
  return (
    <SelectPrimitive.Portal>
      <SharedContext.Provider value={shared}>
        <HostedScrim testID={testID} onBackdropPress={() => onOpenChange(false)}>
          {/* Its search box takes focus on open: the sheet rises above the keyboard, as a form's sheet does (SheetContent `lift`). */}
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>{body}</KeyboardAvoidingView>
        </HostedScrim>
      </SharedContext.Provider>
    </SelectPrimitive.Portal>
  );
}

export interface ComboboxInputProps {
  /** What the empty box says. Default: the built-in "Search". */
  placeholder?: string;
  /** The accessibility label when the content has no `label`. */
  "aria-label"?: string;
  className?: string;
  testID?: string;
}

/** The search box at the top of the sheet: it takes focus when the sheet is opened by a tap (never when it is drawn open). */
export function ComboboxInput({ placeholder, "aria-label": ariaLabel, className, testID }: ComboboxInputProps) {
  const shared = useShared("ComboboxInput");
  const { strings } = shared;
  const str = useStrings("combobox", strings);
  const { triggerPosition } = SelectPrimitive.useRootContext();
  const field = useRef<TextInput>(null);
  // The trigger is measured only when it is pressed: a sheet drawn open (the catalogue, a screen's first frame) moves nothing.
  const opened = useRef(!!triggerPosition);
  useEffect(() => {
    if (opened.current) field.current?.focus();
  }, []);
  return (
    <View testID={partId(testID, "combobox", "search")} {...slotProps("combobox-search")} className={nativeClasses(sheet.search, className)}>
      <SearchField
        ref={field}
        placeholder={placeholder ?? str("searchPlaceholder")}
        label={ariaLabel}
        value={shared.inputValue}
        onValueChange={shared.setInputValue}
      />
    </View>
  );
}

export interface ComboboxListProps {
  /** A `ComboboxEmpty`, then the rows, or groups of them. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** The rows in a scroll view, as tall as they are up to 60% of the screen, then they scroll. The rows a search leaves are counted here, for the empty line. */
export function ComboboxList({ children, className, testID }: ComboboxListProps) {
  const shared = useShared("ComboboxList");
  const rows = shared.shouldFilter ? countRows(children, shared.inputValue) : countRows(children, "");
  return (
    <Visible.Provider value={rows > 0}>
      <ScrollView
        testID={partId(testID, "combobox", "list")}
        {...slotProps("combobox-list")}
        className={className}
        style={{ maxHeight: Dimensions.get("window").height * 0.6 }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </Visible.Provider>
  );
}

export interface ComboboxEmptyProps {
  /** Words of the app's own, over the built-in ones. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** The line in the sheet when no row matches. A search that left none is said once, when the list empties (iOS has no live regions). */
export function ComboboxEmpty({ children, className, testID }: ComboboxEmptyProps) {
  const shared = useShared("ComboboxEmpty");
  const { strings } = shared;
  const str = useStrings("combobox", strings);
  const visible = useContext(Visible);
  const { triggerPosition } = SelectPrimitive.useRootContext();
  const words = shared.inputValue ? str("emptyFiltered", { filter: shared.inputValue }) : str("empty");
  useEffect(() => {
    if (!visible && shared.inputValue && triggerPosition) announce(words);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, shared.inputValue]);
  if (visible) return null;
  return (
    <Text testID={partId(testID, "combobox", "empty")} {...slotProps("combobox-empty")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(sheet.empty, className)}>
      {children ?? words}
    </Text>
  );
}

export interface ComboboxGroupProps {
  /** The group's heading, which names the group. */
  heading?: ReactNode;
  /** The group's rows. */
  children?: ReactNode;
  className?: string;
}

/** Rows under one heading. A group none of whose rows match the search is left out. */
export function ComboboxGroup({ heading, children, className }: ComboboxGroupProps) {
  const shared = useShared("ComboboxGroup");
  const { "combobox-group": groupClass } = combobox();
  if (shared.shouldFilter && shared.inputValue && countRows(children, shared.inputValue) === 0) return null;
  return (
    <View role="group" accessibilityLabel={typeof heading === "string" ? heading : undefined} {...slotProps("combobox-group")} className={nativeClasses(groupClass, className)}>
      {heading ? (
        <Text {...slotProps("combobox-label")} maxFontSizeMultiplier={fontScale.content} className={sheet.label}>
          {heading}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export interface ComboboxSeparatorProps {
  className?: string;
}

/** The hairline between two groups; hidden while a search narrows the list. */
export function ComboboxSeparator({ className }: ComboboxSeparatorProps) {
  const shared = useShared("ComboboxSeparator");
  const { "combobox-separator": separatorClass } = combobox();
  if (shared.shouldFilter && shared.inputValue) return null;
  return <View {...slotProps("combobox-separator")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={nativeClasses(separatorClass, className)} />;
}

export interface ComboboxItemProps {
  /** What choosing the row sets the combobox's value to (or adds to it, with `multiple`). */
  value: string;
  /** In order: an `<Icon>` or an `<Avatar>` before the words, the words, a `ComboboxItemDescription` as the second line. */
  children?: ReactNode;
  /** Faded, and a tap does nothing. */
  disabled?: boolean;
  /** The text a search matches and the screen reader says, when the words are not plain text. */
  textValue?: string;
  /** More words a search matches (a handle, an email), beside the row's own. */
  keywords?: string[];
  /** The row was chosen. Called after the combobox's own `onValueChange`. */
  onSelect?: () => void;
  className?: string;
  testID?: string;
}

/** One row: its icon or avatar, its words and supporting text, and, when it is chosen, a brand dot (one choice) or a tick (many). */
export function ComboboxItem({ value, children, disabled = false, textValue, keywords, onSelect, className, testID }: ComboboxItemProps) {
  const shared = useShared("ComboboxItem");
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  const leading = first < 0 ? [] : list.slice(0, first);
  const rest = first < 0 ? list : list.slice(first);
  const label = textValue ?? wordsOf(rest);
  const on = shared.chosen.includes(value);
  if (shared.shouldFilter && shared.inputValue && !matches(shared.inputValue, [label, ...(keywords ?? [])])) return null;
  return (
    <Pressable
      testID={partId(testID, "combobox", "option")}
      {...slotProps("combobox-item")}
      disabled={disabled}
      // A radio in a sheet (a checkbox with many), as the phone's pickers say.
      role={shared.multiple ? "checkbox" : "radio"}
      accessibilityLabel={label || undefined}
      accessibilityState={{ checked: on, disabled }}
      onPress={() => {
        shared.choose(value);
        onSelect?.();
      }}
      className={cn(sheet.item, className)}
    >
      {/* Only a leading <Icon> is the row's icon part; an Avatar draws its own (its agent badge's icon stays its own). */}
      {leading.map((c, i) =>
        isValidElement(c) && c.type === Icon ? (
          <PartClasses.Provider
            key={c.key ?? i}
            value={{ icon: { slot: "combobox-item-icon", className: sheet.itemIcon, colorClassName: sheet.itemIcon, testID: partId(testID, "combobox", "optionIcon") } }}
          >
            {c}
          </PartClasses.Provider>
        ) : (
          c
        ),
      )}
      <View className={sheet.itemBody}>
        <Text testID={partId(testID, "combobox", "optionLabel")} {...slotProps("combobox-item-text")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={sheet.itemText}>
          {rest.filter((c) => typeof c === "string" || typeof c === "number")}
        </Text>
        {rest.filter((c) => typeof c !== "string" && typeof c !== "number")}
      </View>
      {on ? (
        shared.multiple ? (
          <PartClasses.Provider
            value={{ icon: { slot: "combobox-item-indicator", className: sheet.itemCheck, colorClassName: sheet.itemCheck, testID: partId(testID, "combobox", "dot") } }}
          >
            <Icon name="check" />
          </PartClasses.Provider>
        ) : (
          <View testID={partId(testID, "combobox", "dot")} {...slotProps("combobox-item-indicator")} className={sheet.itemIndicator} />
        )
      ) : null}
    </Pressable>
  );
}

export interface ComboboxItemDescriptionProps {
  /** Supporting text: a handle, a count, a status. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** A row's supporting text, on a second line, muted. In the trigger (one line) it is not drawn. */
export function ComboboxItemDescription({ children, className, testID }: ComboboxItemDescriptionProps) {
  if (useContext(InValue)) return null;
  return (
    <Text
      testID={testID ?? "combobox.supporting"}
      {...slotProps("combobox-item-description")}
      numberOfLines={1}
      maxFontSizeMultiplier={fontScale.content}
      className={cn(sheet.itemDescription, className)}
    >
      {children}
    </Text>
  );
}
