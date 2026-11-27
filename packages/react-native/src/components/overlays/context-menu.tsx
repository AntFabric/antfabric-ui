import { Children, createContext, Fragment, isValidElement, useContext, type ComponentType, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { defineVariants, contextMenuSheet, contextMenuSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { PortalHostContext, useTheme } from "../../theme";
import * as Primitive from "../../primitives/context-menu";
import { Icon } from "../../lib/icon";
import { hitSlopTo } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { cn, nativeClasses, splitType } from "../../lib/utils";

export type ContextMenuSide = "top" | "bottom" | "left" | "right";
export type ContextMenuAlign = "start" | "center" | "end";
export type ContextMenuItemVariant = "default" | "destructive";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const contextMenu = defineVariants(contextMenuSpec, { merge: nativeClasses });

/** The entrance, with Uniwind reading its `className` (the sheet is an Animated view). */
const Enter = withUniwind(Entering);

/** The root's `strings`, for the content's backdrop name. */
const StringsContext = createContext<Partial<KitStrings["context-menu"]> | undefined>(undefined);
/** The chosen value of the enclosing `ContextMenuRadioGroup`, for its rows' check. */
const RadioValue = createContext<string | undefined>(undefined);

export interface ContextMenuProps {
  /** Open, when the app holds it (with `onOpenChange`). Left out, a long-press on the trigger opens the menu. */
  open?: boolean;
  /** Where an uncontrolled menu starts. */
  defaultOpen?: boolean;
  /** Every open and close: the long-press, a choice, a press on the backdrop and Android's back. */
  onOpenChange?: (open: boolean) => void;
  /** The web's: the phone's menu is always modal to a screen reader. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
  testID?: string;
  /** This menu's built-in text (the backdrop's name, the reactions' names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["context-menu"]>;
  /** The root view's `id` and `aria-*`. */
  id?: string;
  "aria-label"?: string;
}

/**
 * The phone's context menu: a long-press on its trigger opens a bottom sheet of rows, drawn into the app's overlay host (`ThemeProvider portalHost`)
 * over a scrim, or in place under the trigger when there is no host.
 */
export function ContextMenu({ open, defaultOpen, onOpenChange, modal: _modal, children, className, style, testID, strings, ...rest }: ContextMenuProps) {
  return (
    <StringsContext.Provider value={strings}>
      <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} testID={partId(testID, "context-menu", "root")} {...slotProps("context-menu")} {...rootProps(rest)} className={nativeClasses(contextMenuSheet.root, className)} style={style}>
        {children}
      </Primitive.Root>
    </StringsContext.Provider>
  );
}

export interface ContextMenuTriggerProps {
  /** Draws the trigger on its one child instead of a Pressable of its own. */
  asChild?: boolean;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  /** Called on a long-press, as the menu opens. */
  onLongPress?: () => void;
}

/** The area a long-press opens the menu from (a screen reader's "long press" action does too). */
export function ContextMenuTrigger({ onLongPress, ...props }: ContextMenuTriggerProps) {
  return <Primitive.Trigger {...slotProps("context-menu-trigger")} {...props} onLongPress={() => onLongPress?.()} />;
}

export interface ContextMenuPortalProps {
  children?: ReactNode;
  /** Ignored on the phone: the host is the one `ThemeProvider portalHost` mounts. */
  container?: unknown;
}

/** Into the overlay host when a `ThemeProvider portalHost` is above; in place otherwise. `ContextMenuContent` draws its own. */
export function ContextMenuPortal({ children }: ContextMenuPortalProps) {
  const hosted = useContext(PortalHostContext);
  return hosted ? <Primitive.Portal>{children}</Primitive.Portal> : <Fragment>{children}</Fragment>;
}

export interface ContextMenuContentProps {
  /** The sheet's title; also its accessible name. Empty draws none and the sheet is named by `accessibilityLabel`. */
  title?: string;
  /** The sheet's accessible name. Default: the `actions` string ("Actions"). */
  accessibilityLabel?: string;
  /** The web's: where the panel is placed. The phone's menu is a sheet at the foot of the screen. */
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
  /** The web's: focus does not move on the phone. */
  onOpenAutoFocus?: (event: Event) => void;
  children?: ReactNode;
  /** Classes over the sheet, merged over its own. */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * The sheet: a card at the foot of the screen with its grabber, an optional title with a close button, and the rows out to its edges. Hosted, it is
 * drawn over a scrim a press closes; with no host it is drawn in place, under its trigger. A hosted sheet opens from a long-press on the trigger, not
 * from `open` alone.
 */
export function ContextMenuContent({ title = "", accessibilityLabel, side: _side, align: _align, sideOffset: _offset, alignOffset: _alignOffset, onOpenAutoFocus: _focus, className, style, testID, children }: ContextMenuContentProps) {
  const { t, glass } = useTheme();
  const hosted = useContext(PortalHostContext);
  const { onOpenChange, open } = Primitive.useRootContext();
  const strings = useContext(StringsContext);
  const str = useStrings("context-menu", strings);
  const radio = useContext(RadioValue);
  if (!open) return null;
  const inside = (
    <>
      <Pressable testID={partId(testID, "context-menu", "handle")} accessibilityRole="button" accessibilityLabel={str("dismiss")} hitSlop={hitSlopTo(t.size.target.min, t.sheet.grabberHeight, t.sheet.grabberWidth)} onPress={() => onOpenChange(false)} className={contextMenuSheet.handle} />
          {title ? (
            <View className={contextMenuSheet.header}>
              <Text testID={partId(testID, "context-menu", "title")} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={contextMenuSheet.title}>
                {title}
              </Text>
            </View>
          ) : null}
          <View className={contextMenuSheet.rows}>
            <RadioValue.Provider value={radio}>{children}</RadioValue.Provider>
          </View>
          <View testID={partId(testID, "context-menu", "home")} className={contextMenuSheet.home} />
    </>
  );
  const sheet = (
    <Primitive.Content asChild disablePositioningStyle>
      <Enter
        testID={partId(testID, "context-menu", "sheet")}
        {...(glass ? null : slotProps("context-menu-content"))}
        motion="slide-up"
        accessibilityLabel={title || (accessibilityLabel ?? str("actions"))}
        className={glass ? cn("self-stretch", className) : cn(contextMenuSheet.sheet, className)}
        style={style}
      >
        {glass ? (
          // iOS 26's Liquid Glass (1.2's sheet): the panel floats in from the edges as a glass surface; the Enter keeps the slide and the naming.
          <GlassSurface
            testID={partId(testID, "context-menu", "panel")}
            slot="context-menu-content"
            style={{ paddingHorizontal: t.space.gutter.pane, paddingTop: t.space.md, gap: t.space.xs }}
            glassStyle={{ marginHorizontal: t.space.sm, marginBottom: t.space.sm, borderRadius: t.sheet.glassRadius, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet }}
          >
            {inside}
          </GlassSurface>
        ) : (
          inside
        )}
      </Enter>
    </Primitive.Content>
  );
  if (!hosted) return sheet;
  return (
    <Primitive.Portal>
      <StringsContext.Provider value={strings}>
        <Primitive.Overlay accessibilityRole="button" accessibilityLabel={str("close")} accessible style={[StyleSheet.absoluteFill, { justifyContent: "flex-end", backgroundColor: t.color.background.scrim.default }]} testID={partId(testID, "context-menu", "backdrop")} onPress={() => onOpenChange(false)}>
          {sheet}
        </Primitive.Overlay>
      </StringsContext.Provider>
    </Primitive.Portal>
  );
}

export interface ContextMenuGroupProps {
  /** A `ContextMenuLabel`, then the group's rows. */
  children?: ReactNode;
  className?: string;
}

/** Rows under one heading. */
export function ContextMenuGroup({ children, className }: ContextMenuGroupProps) {
  const { "context-menu-group": groupClass } = contextMenu();
  return (
    <Primitive.Group {...slotProps("context-menu-group")} className={nativeClasses(groupClass, className)}>
      {children}
    </Primitive.Group>
  );
}

export interface ContextMenuLabelProps {
  /** The heading. */
  children?: ReactNode;
  /** Lines the heading up with rows that have an icon. */
  inset?: boolean;
  className?: string;
  style?: TextStyle;
  testID?: string;
}

/** A group's heading: small, bold and faint. Not a row. */
export function ContextMenuLabel({ inset = false, children, className, style, testID }: ContextMenuLabelProps) {
  const { "context-menu-label": labelClass } = contextMenu({ inset });
  return (
    <Primitive.Label testID={partId(testID, "context-menu", "section")} {...slotProps("context-menu-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(labelClass, className)} style={style}>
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
    else if (isValidElement(c) && c.type === ContextMenuItemDescription) description.push(c);
    else trailing.push(c);
  }
  return { plain: false, leading: list.slice(0, first), words, description, trailing, text: wordsOf(words) };
}

interface RowViewProps {
  slot: string;
  variant?: ContextMenuItemVariant;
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
  const classes = contextMenu({ variant, inset });
  const { "context-menu-item-icon": iconClass, "context-menu-item-text": textClass, "context-menu-item-label": labelClass } = classes;
  const own = classes[slot as keyof typeof classes] as string;
  const root = splitType(own);
  const parts = splitRow(children);
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const ink = root.text;
  // A row with a second line sits its icon level with the first line.
  const twoLine = parts.description.length > 0;
  return (
    <Comp
      testID={partId(testID, "context-menu", slot.replace("context-menu-", ""))}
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
      <PartClasses.Provider value={{ icon: { slot: "context-menu-item-icon", className: nativeClasses(iconClass, twoLine && "mt-px"), colorClassName: ink, force, style: { marginTop: twoLine ? 1 : 0 /* structural: the icon sits 1pt lower beside a second line, as 1.2 drew it */ } } }}>
        {parts.plain ? (
          children
        ) : (
          <>
            {parts.leading}
            <View testID={partId(testID, "context-menu", "text")} {...slotProps("context-menu-item-text")} className={nativeClasses(textClass)}>
              <Text
                testID={partId(testID, "context-menu", "label")}
                {...slotProps("context-menu-item-label")}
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

const AsItem = Primitive.Item as unknown as ComponentType<Record<string, unknown>>;
const AsCheckbox = Primitive.CheckboxItem as unknown as ComponentType<Record<string, unknown>>;
const AsRadio = Primitive.RadioItem as unknown as ComponentType<Record<string, unknown>>;
const AsSub = Primitive.SubTrigger as unknown as ComponentType<Record<string, unknown>>;

export interface ContextMenuItemProps {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. */
  children?: ReactNode;
  /** destructive is danger-coloured text: Delete, Leave. Never a pill. */
  variant?: ContextMenuItemVariant;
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
export function ContextMenuItem({ variant, inset, disabled, onPress, onSelect: _select, textValue, accessibilityLabel, className, style, testID, children }: ContextMenuItemProps) {
  return (
    <Row slot="context-menu-item" variant={variant} inset={inset} disabled={disabled} className={className} style={style} testID={testID} textValue={textValue} accessibilityLabel={accessibilityLabel} onPress={() => onPress?.()} as={AsItem}>
      {children}
    </Row>
  );
}

export interface ContextMenuItemDescriptionProps {
  /** The second line: what the row will do. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** A row's second line, muted, under its words. */
export function ContextMenuItemDescription({ children, className, testID }: ContextMenuItemDescriptionProps) {
  const { "context-menu-item-description": descriptionClass } = contextMenu();
  return (
    <Text testID={partId(testID, "context-menu", "description")} {...slotProps("context-menu-item-description")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(descriptionClass, "mobile:font-sans", className)}>
      {children}
    </Text>
  );
}

export interface ContextMenuShortcutProps {
  /** What trails the words: a count (`3`) or a word (`Mentions`). */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** What trails a row's words, muted: a count or a word. The phone has no key hints. */
export function ContextMenuShortcut({ children, className, testID }: ContextMenuShortcutProps) {
  const { "context-menu-shortcut": shortcutClass } = contextMenu();
  return (
    <Text testID={partId(testID, "context-menu", "shortcut")} {...slotProps("context-menu-shortcut")} numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={nativeClasses(shortcutClass, "mobile:font-sans", className)}>
      {children}
    </Text>
  );
}

/** The trailing check of a checkbox or radio row: a box that fills with the brand while the row is on. */
function Indicator({ on, testID }: { on: boolean; testID?: string }) {
  const { t } = useTheme();
  const { "context-menu-item-indicator": box, "context-menu-item-indicator-icon": tickClass } = contextMenu();
  return (
    <View testID={partId(testID, "context-menu", "tick")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" {...slotProps("context-menu-item-indicator")} className={nativeClasses(box, on && contextMenuSheet.indicatorOn)}>
      {on ? (
        <PartClasses.Provider value={{ icon: { slot: "context-menu-item-indicator-icon", className: tickClass, colorClassName: splitType(box).text, testID: partId(testID, "context-menu", "tickIcon") } }}>
          <Icon name="check" strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      ) : null}
    </View>
  );
}

export interface ContextMenuCheckboxItemProps {
  /** On or off. A toggle's state belongs to the app: pass it with `onCheckedChange`. */
  checked?: boolean;
  /** Called with the value the press moves the row to. */
  onCheckedChange?: (checked: boolean) => void;
  /** In order: an `<Icon>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. The check trails them. */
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
export function ContextMenuCheckboxItem({ checked = false, onCheckedChange, onSelect: _select, onPress, inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: ContextMenuCheckboxItemProps) {
  return (
    <Row
      slot="context-menu-checkbox-item"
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
      as={AsCheckbox}
    >
      {children}
    </Row>
  );
}

export interface ContextMenuRadioGroupProps {
  /** The chosen row's `value`. */
  value?: string;
  /** Called with the chosen row's `value`. */
  onValueChange?: (value: string) => void;
  /** A `ContextMenuLabel`, then the `ContextMenuRadioItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A one-of-many group: the rows are radio items, and the one whose `value` matches is on. */
export function ContextMenuRadioGroup({ value, onValueChange, children, className }: ContextMenuRadioGroupProps) {
  const { "context-menu-group": groupClass } = contextMenu();
  return (
    <RadioValue.Provider value={value}>
      <Primitive.RadioGroup {...slotProps("context-menu-radio-group")} value={value} onValueChange={(next: string) => onValueChange?.(next)} className={nativeClasses(groupClass, className)}>
        {children}
      </Primitive.RadioGroup>
    </RadioValue.Provider>
  );
}

export interface ContextMenuRadioItemProps {
  /** What choosing the row sets the group's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. The check trails them. */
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

/** A row of a `ContextMenuRadioGroup`: the words and a trailing check that is filled while it is the chosen one. */
export function ContextMenuRadioItem({ value, onSelect: _select, onPress, inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: ContextMenuRadioItemProps) {
  const chosen = useContext(RadioValue);
  return (
    <Row
      slot="context-menu-radio-item"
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
      as={AsRadio}
    >
      {children}
    </Row>
  );
}

export interface ContextMenuSeparatorProps {
  className?: string;
  testID?: string;
}

/** The hairline between two groups. */
export function ContextMenuSeparator({ className, testID }: ContextMenuSeparatorProps) {
  const { "context-menu-separator": separatorClass } = contextMenu();
  return <Primitive.Separator testID={partId(testID, "context-menu", "separator")} {...slotProps("context-menu-separator")} className={nativeClasses(separatorClass, className)} />;
}

export interface ContextMenuSubProps {
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close of the sub-menu: a press on its trigger. */
  onOpenChange?: (open: boolean) => void;
  /** The `ContextMenuSubTrigger` and the `ContextMenuSubContent`. */
  children?: ReactNode;
}

/** A sub-menu: a row that opens another panel under it. */
export function ContextMenuSub({ open, defaultOpen, onOpenChange, children }: ContextMenuSubProps) {
  return (
    <Primitive.Sub open={open} defaultOpen={defaultOpen} onOpenChange={(next: boolean) => onOpenChange?.(next)}>
      {children}
    </Primitive.Sub>
  );
}

export interface ContextMenuSubTriggerProps {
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
export function ContextMenuSubTrigger({ inset, disabled, textValue, accessibilityLabel, className, style, testID, children }: ContextMenuSubTriggerProps) {
  const { "context-menu-sub-icon": chevronClass } = contextMenu();
  return (
    <Row
      slot="context-menu-sub-trigger"
      inset={inset}
      disabled={disabled}
      className={className}
      style={style}
      testID={testID}
      textValue={textValue}
      accessibilityLabel={accessibilityLabel}
      indicator={
        <PartClasses.Provider value={{ icon: { slot: "context-menu-sub-icon", className: chevronClass, colorClassName: chevronClass, testID: partId(testID, "context-menu", "chevron") } }}>
          <Icon name="chevron-right" />
        </PartClasses.Provider>
      }
      as={AsSub}
    >
      {children}
    </Row>
  );
}

export interface ContextMenuSubContentProps {
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The sub-menu's panel: the same card, drawn in place under its trigger. */
export function ContextMenuSubContent({ className, style, testID, children }: ContextMenuSubContentProps) {
  const { t } = useTheme();
  const radio = useContext(RadioValue);
  return (
    <Primitive.SubContent asChild>
      <Enter testID={partId(testID, "context-menu", "subPanel")} {...slotProps("context-menu-sub-content")} motion="pop" className={cn(contextMenuSheet.subContent, className)} style={[{ boxShadow: t.elevation.shadow.menu }, style]}>
        <RadioValue.Provider value={radio}>{children}</RadioValue.Provider>
      </Enter>
    </Primitive.SubContent>
  );
}

export interface ContextMenuReactionsProps {
  /** The `ContextMenuReaction`s, then a `ContextMenuReactionMore`. */
  children?: ReactNode;
  className?: string;
  testID?: string;
}

/** The quick reactions above the rows: a group that spreads its buttons across the sheet. */
export function ContextMenuReactions({ children, className, testID }: ContextMenuReactionsProps) {
  const strings = useContext(StringsContext);
  const s = useStrings("context-menu", strings);
  const { "context-menu-reactions": reactionsClass } = contextMenu();
  return (
    <View testID={partId(testID, "context-menu", "reactions")} {...slotProps("context-menu-reactions")} role="group" accessibilityLabel={s("quickReactions")} className={nativeClasses(reactionsClass, className)}>
      {children}
    </View>
  );
}

export interface ContextMenuReactionProps {
  /** The emoji the button draws and names. */
  emoji: string;
  /** The reaction is the person's own: it is filled, and pressing it takes it back. */
  picked?: boolean;
  /** The web's: the phone's buttons are pressed. */
  onSelect?: (event: Event) => void;
  /** Called when the button is pressed: add or take back the reaction. The sheet closes. */
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** One quick reaction: a button that reads as a checkbox row (checked while it is the person's own). */
export function ContextMenuReaction({ emoji, picked = false, onSelect: _select, onPress, disabled = false, className, style, testID }: ContextMenuReactionProps) {
  const strings = useContext(StringsContext);
  const s = useStrings("context-menu", strings);
  const press = usePress({ disabled });
  const { "context-menu-reaction": reactionClass, "context-menu-reaction-emoji": emojiClass } = contextMenu();
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <AsCheckbox
      testID={partId(testID, "context-menu", "reaction")}
      {...slotProps("context-menu-reaction")}
      checked={picked}
      onCheckedChange={() => undefined}
      textValue={s(picked ? "unreact" : "react", { emoji })}
      accessibilityLabel={s(picked ? "unreact" : "react", { emoji })}
      disabled={press.disabled}
      onPress={() => onPress?.()}
      {...press.handlers}
      className={nativeClasses(reactionClass, picked && contextMenuSheet.reactionOn, className)}
      data-af-force={force}
      style={style}
    >
      <Text testID={partId(testID, "context-menu", "emoji")} {...slotProps("context-menu-reaction-emoji")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(emojiClass, "mobile:font-sans")}>
        {emoji}
      </Text>
    </AsCheckbox>
  );
}

export interface ContextMenuReactionMoreProps {
  /** The web's: the phone's buttons are pressed. */
  onSelect?: (event: Event) => void;
  /** Called when the + is pressed: open the app's own emoji picker and react through it. The kit draws none. The sheet closes. */
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/** The + after the quick reactions: it asks the app for more. */
export function ContextMenuReactionMore({ onSelect: _select, onPress, disabled = false, className, style, testID }: ContextMenuReactionMoreProps) {
  const strings = useContext(StringsContext);
  const s = useStrings("context-menu", strings);
  const press = usePress({ disabled });
  const { "context-menu-reaction-more": moreClass, "context-menu-reaction-more-icon": iconClass } = contextMenu();
  const force = press.disabled ? "disabled" : press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <AsItem
      testID={partId(testID, "context-menu", "more")}
      {...slotProps("context-menu-reaction-more")}
      textValue={s("more")}
      accessibilityLabel={s("more")}
      disabled={press.disabled}
      onPress={() => onPress?.()}
      {...press.handlers}
      className={nativeClasses(moreClass, className)}
      data-af-force={force}
      style={style}
    >
      <PartClasses.Provider value={{ icon: { slot: "context-menu-reaction-more-icon", className: iconClass, colorClassName: iconClass, testID: partId(testID, "context-menu", "moreIcon") } }}>
        <Icon name="smile-plus" />
      </PartClasses.Provider>
    </AsItem>
  );
}
