import { Children, createContext, Fragment, isValidElement, useContext, type ComponentType, type ReactNode } from "react";
import { StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { defineVariants, dropdownMenuSheet, dropdownMenuSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { PortalHostContext, useTheme } from "../../theme";
import * as Primitive from "../../primitives/dropdown-menu";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";

export type DropdownMenuSide = "top" | "bottom" | "left" | "right";
export type DropdownMenuAlign = "start" | "center" | "end";
export type DropdownMenuItemVariant = "default" | "destructive";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const dropdownMenu = defineVariants(dropdownMenuSpec, { merge: nativeClasses });

/** The entrance, with Uniwind reading its `className` (the panel is an Animated view). */
const Enter = withUniwind(Entering);

/** The root's `strings`, for the content's backdrop name. */
const StringsContext = createContext<Partial<KitStrings["dropdown-menu"]> | undefined>(undefined);
/** The chosen value of the enclosing `DropdownMenuRadioGroup`, for its rows' check. */
const RadioValue = createContext<string | undefined>(undefined);

export interface DropdownMenuProps {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the menu holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled menu starts. */
  defaultOpen?: boolean;
  /** Every open and close: the trigger, a choice, a press on the backdrop and Android's back. */
  onOpenChange?: (open: boolean) => void;
  /** The web's: while it is open the rest of the page is out of reach. The phone's menu is always modal to a screen reader. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
  /** This menu's built-in text (the backdrop's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["dropdown-menu"]>;
  /** The root view's `id` and `aria-*`. */
  id?: string;
  "aria-label"?: string;
}

/**
 * The phone's menu: a card of rows that hangs from the control that opened it, drawn into the app's overlay host (`ThemeProvider portalHost`)
 * over the screen, placed from the trigger's window position and flipped where there is no room. Without a host it is drawn in place, under its
 * trigger.
 */
export function DropdownMenu({ open, defaultOpen, onOpenChange, modal: _modal, children, className, style, testID, strings, ...rest }: DropdownMenuProps) {
  return (
    <StringsContext.Provider value={strings}>
      <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} testID={partId(testID, "dropdown-menu", "root")} {...slotProps("dropdown-menu")} {...rootProps(rest)} className={nativeClasses(dropdownMenuSheet.root, className)} style={style}>
        {children}
      </Primitive.Root>
    </StringsContext.Provider>
  );
}

export interface DropdownMenuTriggerProps {
  /** Draws the trigger on its one child (a Button, an icon Button) instead of a Pressable of its own: the menu button. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  onPress?: () => void;
}

/** The control that opens the menu; it says whether it is expanded. */
export function DropdownMenuTrigger({ onPress, ...props }: DropdownMenuTriggerProps) {
  return <Primitive.Trigger {...slotProps("dropdown-menu-trigger")} {...props} onPress={() => onPress?.()} />;
}

export interface DropdownMenuPortalProps {
  children?: ReactNode;
  /** Ignored on the phone: the host is the one `ThemeProvider portalHost` mounts. */
  container?: unknown;
}

/** Into the overlay host when a `ThemeProvider portalHost` is above; in place otherwise. `DropdownMenuContent` draws its own. */
export function DropdownMenuPortal({ children }: DropdownMenuPortalProps) {
  const hosted = useContext(PortalHostContext);
  return hosted ? <Primitive.Portal>{children}</Primitive.Portal> : <Fragment>{children}</Fragment>;
}

export interface DropdownMenuContentProps {
  /** Which side of the trigger the panel hangs on. Where that side has no room and the other has more, it flips. The phone places it above or below: `left` and `right` fall back to below. */
  side?: DropdownMenuSide;
  /** Which edge of the trigger the panel lines up with along that side. */
  align?: DropdownMenuAlign;
  /** The gap between the trigger and the panel, in points. */
  sideOffset?: number;
  /** The panel's accessible name. */
  accessibilityLabel?: string;
  /** The web's: focus does not move on the phone. */
  onOpenAutoFocus?: (event: Event) => void;
  children?: ReactNode;
  /** Classes over the panel, merged over its own (`w-48`). */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * The panel, in the host over the screen (a transparent backdrop closes it) or, with no host, in place under its trigger. A hosted panel opens
 * under its trigger (a press measures it), or centred when `open` alone opens it.
 */
export function DropdownMenuContent({ side = "bottom", align = "start", sideOffset = 6, accessibilityLabel, onOpenAutoFocus: _focus, className, style, testID, children }: DropdownMenuContentProps) {
  const { t } = useTheme();
  const hosted = useContext(PortalHostContext);
  const { onOpenChange, open, triggerPosition } = Primitive.useRootContext();
  // Opened by `open` alone, nothing was measured: the panel is centred in the host instead of waiting for a trigger.
  const unplaced = hosted && !triggerPosition;
  const strings = useContext(StringsContext);
  const str = useStrings("dropdown-menu", strings);
  const radio = useContext(RadioValue);
  if (!open) return null;
  const panel = (
    <Primitive.Content asChild side={side === "top" ? "top" : "bottom"} align={align} sideOffset={sideOffset} disablePositioningStyle={!hosted || unplaced}>
      <Enter
        testID={partId(testID, "dropdown-menu", "panel")}
        {...slotProps("dropdown-menu-content")}
        motion="pop"
        accessibilityLabel={accessibilityLabel}
        className={cn(dropdownMenuSheet.content, className)}
        // The token's shadow as a style (Uniwind 1.14 cannot draw an rgba() one).
        style={[{ boxShadow: t.elevation.shadow.menu }, style]}
      >
        <RadioValue.Provider value={radio}>{children}</RadioValue.Provider>
      </Enter>
    </Primitive.Content>
  );
  if (!hosted) return panel;
  return (
    <Primitive.Portal>
      <StringsContext.Provider value={strings}>
        <Primitive.Overlay accessibilityRole="button" accessibilityLabel={str("close")} accessible style={unplaced ? [StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }] : StyleSheet.absoluteFill} testID={partId(testID, "dropdown-menu", "backdrop")} onPress={() => onOpenChange(false)}>
          {panel}
        </Primitive.Overlay>
      </StringsContext.Provider>
    </Primitive.Portal>
  );
}

export interface DropdownMenuGroupProps {
  /** A `DropdownMenuLabel`, then the group's rows. */
  children?: ReactNode;
  className?: string;
}

/** Rows under one heading. */
export function DropdownMenuGroup({ children, className }: DropdownMenuGroupProps) {
  const { "dropdown-menu-group": groupClass } = dropdownMenu();
  return (
    <Primitive.Group {...slotProps("dropdown-menu-group")} className={nativeClasses(groupClass, className)}>
      {children}
    </Primitive.Group>
  );
}

export interface DropdownMenuLabelProps {
  /** The heading. */
  children?: ReactNode;
  /** Lines the heading up with rows that have an icon. */
  inset?: boolean;
  className?: string;
  style?: TextStyle;
  testID?: string;
}

/** A group's heading: small, bold and faint. Not a row. */
export function DropdownMenuLabel({ inset = false, children, className, style, testID }: DropdownMenuLabelProps) {
  const { "dropdown-menu-label": labelClass } = dropdownMenu({ inset });
  return (
    <Primitive.Label testID={partId(testID, "dropdown-menu", "section")} {...slotProps("dropdown-menu-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(labelClass, className)} style={style}>
      {children}
    </Primitive.Label>
  );
}

/** The words of a node's text children. */
const wordsOf = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((c): c is string | number => typeof c === "string" || typeof c === "number")
    .join(" ");

/** What a row's children are: its leading icons and avatars, its words, a second line, and what trails. */
interface RowParts {
  plain: boolean;
  leading: ReactNode[];
  words: ReactNode[];
  description: ReactNode[];
  trailing: ReactNode[];
  text: string;
}

function splitRow(children: ReactNode): RowParts {
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  if (first < 0) return { plain: true, leading: [], words: [], description: [], trailing: [], text: "" };
  const words: ReactNode[] = [];
  const description: ReactNode[] = [];
  const trailing: ReactNode[] = [];
  for (const c of list.slice(first)) {
    if (typeof c === "string" || typeof c === "number") words.push(c);
    else if (isValidElement(c) && c.type === DropdownMenuItemDescription) description.push(c);
    else trailing.push(c);
  }
  return { plain: false, leading: list.slice(0, first), words, description, trailing, text: wordsOf(words) };
}

interface RowViewProps {
  slot: string;
  variant?: DropdownMenuItemVariant;
  inset?: boolean;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
  testID?: string;
  textValue?: string;
  /** The row's accessible name: its words, then what trails. */
  accessibilityLabel?: string;
  children?: ReactNode;
  /** The check that trails the row, and the state it reads. */
  indicator?: ReactNode;
  checked?: boolean;
  /** The primitive's row: a plain item, a checkbox, a radio or a sub-menu trigger. */
  as: ComponentType<Record<string, unknown>>;
  /** What only that primitive takes (a checkbox's `checked`, a radio's `value`). */
  extra?: Record<string, unknown>;
  onPress?: () => void;
}

/** A row through whichever primitive it is: the spec's classes, split between the Pressable and its words. */
function Row({ slot, variant = "default", inset = false, disabled = false, className, style, testID, textValue, accessibilityLabel, children, indicator, as: Comp, extra, onPress }: RowViewProps) {
  const press = usePress({ disabled });
  const classes = dropdownMenu({ variant, inset });
  const { "dropdown-menu-item-icon": iconClass, "dropdown-menu-item-text": textClass, "dropdown-menu-item-label": labelClass } = classes;
  const own = classes[slot as keyof typeof classes] as string;
  const root = splitType(own);
  const parts = splitRow(children);
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const ink = root.text;
  // A row with a second line sits its icon level with the first line.
  const twoLine = parts.description.length > 0;
  return (
    <Comp
      testID={partId(testID, "dropdown-menu", slot.replace("dropdown-menu-", ""))}
      {...slotProps(slot)}
      {...extra}
      textValue={accessibilityLabel ?? textValue ?? (parts.text || undefined)}
      accessibilityLabel={accessibilityLabel}
      disabled={press.disabled}
      onPress={onPress}
      {...press.handlers}
      className={nativeClasses(root.view, twoLine && "items-start", className)}
      data-af-force={force}
      style={style}
    >
      <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-item-icon", className: nativeClasses(iconClass, twoLine && "mt-px"), colorClassName: ink, force, style: { marginTop: twoLine ? 1 : 0 /* structural: the icon sits 1pt lower beside a second line, as 1.2 drew it */ } } }}>
        {parts.plain ? (
          children
        ) : (
          <>
            {parts.leading}
            <View testID={partId(testID, "dropdown-menu", "text")} {...slotProps("dropdown-menu-item-text")} className={nativeClasses(textClass)}>
              <Text
                testID={partId(testID, "dropdown-menu", "label")}
                {...slotProps("dropdown-menu-item-label")}
                numberOfLines={1}
                maxFontSizeMultiplier={fontScale.control}
                className={nativeClasses(ink, labelClass, "mobile:font-sans")}
                data-af-force={force}
              >
                {parts.words}
              </Text>
              {parts.description}
            </View>
            {parts.trailing}
          </>
        )}
        {indicator}
      </PartClasses.Provider>
    </Comp>
  );
}

const asItem = Primitive.Item as unknown as ComponentType<Record<string, unknown>>;
const asCheckbox = Primitive.CheckboxItem as unknown as ComponentType<Record<string, unknown>>;
const asRadio = Primitive.RadioItem as unknown as ComponentType<Record<string, unknown>>;
const asSub = Primitive.SubTrigger as unknown as ComponentType<Record<string, unknown>>;

export interface DropdownMenuItemProps {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. */
  children?: ReactNode;
  /** destructive is danger-coloured text: Delete, Leave. Never a pill. */
  variant?: DropdownMenuItemVariant;
  /** Lines the words up with rows that have an icon. */
  inset?: boolean;
  /** Faded; a press does nothing. */
  disabled?: boolean;
  /** Called when the row is pressed; the menu closes. */
  onPress?: () => void;
  /** The web's: the phone's rows are pressed. */
  onSelect?: (event: Event) => void;
  textValue?: string;
  accessibilityLabel?: string;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** A row: its icon or avatar, its words (one line), a second line and what trails. A press closes the menu. */
export function DropdownMenuItem({ variant, inset, disabled, onPress, onSelect: _select, textValue, accessibilityLabel, className, style, testID, children }: DropdownMenuItemProps) {
  return (
    <Row slot="dropdown-menu-item" variant={variant} inset={inset} disabled={disabled} className={className} style={style} testID={testID} textValue={textValue} accessibilityLabel={accessibilityLabel} onPress={() => onPress?.()} as={asItem}>
      {children}
    </Row>
  );
}

export interface DropdownMenuItemDescriptionProps {
  /** The second line: what the row will do. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** A row's second line, muted, under its words. */
export function DropdownMenuItemDescription({ children, className, testID }: DropdownMenuItemDescriptionProps) {
  const { "dropdown-menu-item-description": descriptionClass } = dropdownMenu();
  return (
    <Text testID={partId(testID, "dropdown-menu", "description")} {...slotProps("dropdown-menu-item-description")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(descriptionClass, "mobile:font-sans", className)}>
      {children}
    </Text>
  );
}

export interface DropdownMenuShortcutProps {
  /** What trails the words: a count (`3`) or a word (`Mentions`). */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** What trails a row's words, muted: a count or a word. The phone has no key hints. */
export function DropdownMenuShortcut({ children, className, testID }: DropdownMenuShortcutProps) {
  const { "dropdown-menu-shortcut": shortcutClass } = dropdownMenu();
  return (
    <Text testID={partId(testID, "dropdown-menu", "shortcut")} {...slotProps("dropdown-menu-shortcut")} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(shortcutClass, "mobile:font-sans", className)}>
      {children}
    </Text>
  );
}

/** The trailing check of a checkbox or radio row: a box that fills with the brand while the row is on. */
function Indicator({ on, testID }: { on: boolean; testID?: string }) {
  const { t } = useTheme();
  const { "dropdown-menu-item-indicator": box, "dropdown-menu-item-indicator-icon": tickClass } = dropdownMenu();
  return (
    <View testID={partId(testID, "dropdown-menu", "tick")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" {...slotProps("dropdown-menu-item-indicator")} className={nativeClasses(box, on && dropdownMenuSheet.indicatorOn)}>
      {on ? (
        <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-item-indicator-icon", className: tickClass, colorClassName: splitType(box).text, testID: partId(testID, "dropdown-menu", "tickIcon") } }}>
          <Icon name="check" strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      ) : null}
    </View>
  );
}

export interface DropdownMenuCheckboxItemProps {
  /** On or off. A toggle's state belongs to the app: pass it with `onCheckedChange`. */
  checked?: boolean;
  /** Called with the value the press moves the row to. */
  onCheckedChange?: (checked: boolean) => void;
  /** In order: an `<Icon>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. The check trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  /** The web's: the phone's rows are pressed. */
  onSelect?: (event: Event) => void;
  /** Called when the row is pressed. */
  onPress?: () => void;
  textValue?: string;
  accessibilityLabel?: string;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** A toggle row: the words, and a trailing check that is filled while it is on. A press flips it and closes the menu. */
export function DropdownMenuCheckboxItem({ checked = false, onCheckedChange, onSelect: _select, onPress, inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: DropdownMenuCheckboxItemProps) {
  return (
    <Row
      slot="dropdown-menu-checkbox-item"
      inset={inset}
      disabled={disabled}
      className={className}
      style={style}
      testID={testID}
      textValue={textValue}
      accessibilityLabel={accessibilityLabel}
      indicator={<Indicator on={checked} testID={testID} />}
      onPress={() => onPress?.()}
      extra={{ checked, onCheckedChange: (next: boolean) => onCheckedChange?.(next) }}
      as={asCheckbox}
    >
      {children}
    </Row>
  );
}

export interface DropdownMenuRadioGroupProps {
  /** The chosen row's `value`. */
  value?: string;
  /** Called with the chosen row's `value`. */
  onValueChange?: (value: string) => void;
  /** A `DropdownMenuLabel`, then the `DropdownMenuRadioItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A one-of-many group: the rows are radio items, and the one whose `value` matches is on. */
export function DropdownMenuRadioGroup({ value, onValueChange, children, className }: DropdownMenuRadioGroupProps) {
  const { "dropdown-menu-group": groupClass } = dropdownMenu();
  return (
    <RadioValue.Provider value={value}>
      <Primitive.RadioGroup {...slotProps("dropdown-menu-radio-group")} value={value} onValueChange={(next: string) => onValueChange?.(next)} className={nativeClasses(groupClass, className)}>
        {children}
      </Primitive.RadioGroup>
    </RadioValue.Provider>
  );
}

export interface DropdownMenuRadioItemProps {
  /** What choosing the row sets the group's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. The check trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  /** The web's: the phone's rows are pressed. */
  onSelect?: (event: Event) => void;
  /** Called when the row is pressed. */
  onPress?: () => void;
  textValue?: string;
  accessibilityLabel?: string;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** A row of a `DropdownMenuRadioGroup`: the words and a trailing check that is filled while it is the chosen one. */
export function DropdownMenuRadioItem({ value, onSelect: _select, onPress, inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: DropdownMenuRadioItemProps) {
  const chosen = useContext(RadioValue);
  return (
    <Row
      slot="dropdown-menu-radio-item"
      inset={inset}
      disabled={disabled}
      className={className}
      style={style}
      testID={testID}
      textValue={textValue}
      accessibilityLabel={accessibilityLabel}
      indicator={<Indicator on={chosen === value} testID={testID} />}
      onPress={() => onPress?.()}
      extra={{ value }}
      as={asRadio}
    >
      {children}
    </Row>
  );
}

export interface DropdownMenuSeparatorProps {
  className?: string;
  testID?: string;
}

/** The hairline between two groups. */
export function DropdownMenuSeparator({ className, testID }: DropdownMenuSeparatorProps) {
  const { "dropdown-menu-separator": separatorClass } = dropdownMenu();
  return <Primitive.Separator testID={partId(testID, "dropdown-menu", "separator")} {...slotProps("dropdown-menu-separator")} className={nativeClasses(separatorClass, className)} />;
}

export interface DropdownMenuSubProps {
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close of the sub-menu: a press on its trigger. */
  onOpenChange?: (open: boolean) => void;
  /** The `DropdownMenuSubTrigger` and the `DropdownMenuSubContent`. */
  children?: ReactNode;
}

/** A sub-menu: a row that opens another panel under it. */
export function DropdownMenuSub({ open, defaultOpen, onOpenChange, children }: DropdownMenuSubProps) {
  return (
    <Primitive.Sub open={open} defaultOpen={defaultOpen} onOpenChange={(next: boolean) => onOpenChange?.(next)}>
      {children}
    </Primitive.Sub>
  );
}

export interface DropdownMenuSubTriggerProps {
  /** In order: an `<Icon>`, the words. The chevron trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  textValue?: string;
  accessibilityLabel?: string;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The row that opens a sub-menu: its words and a chevron. A press opens or closes it. */
export function DropdownMenuSubTrigger({ inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: DropdownMenuSubTriggerProps) {
  const { "dropdown-menu-sub-icon": chevronClass } = dropdownMenu();
  return (
    <Row
      slot="dropdown-menu-sub-trigger"
      inset={inset}
      disabled={disabled}
      className={className}
      style={style}
      testID={testID}
      textValue={textValue}
      accessibilityLabel={accessibilityLabel}
      indicator={
        <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-sub-icon", className: chevronClass, colorClassName: chevronClass, testID: partId(testID, "dropdown-menu", "chevron") } }}>
          <Icon name="chevron-right" />
        </PartClasses.Provider>
      }
      as={asSub}
    >
      {children}
    </Row>
  );
}

export interface DropdownMenuSubContentProps {
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The sub-menu's panel: the same card, drawn in place under its trigger. */
export function DropdownMenuSubContent({ className, style, testID, children }: DropdownMenuSubContentProps) {
  const { t } = useTheme();
  const radio = useContext(RadioValue);
  return (
    <Primitive.SubContent asChild>
      <Enter testID={partId(testID, "dropdown-menu", "subPanel")} {...slotProps("dropdown-menu-sub-content")} motion="pop" className={cn(dropdownMenuSheet.subContent, className)} style={[{ boxShadow: t.elevation.shadow.menu }, style]}>
        <RadioValue.Provider value={radio}>{children}</RadioValue.Provider>
      </Enter>
    </Primitive.SubContent>
  );
}
