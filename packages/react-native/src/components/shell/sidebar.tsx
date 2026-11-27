import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { Animated, Platform, Pressable, Text, View, type ViewStyle } from "react-native";
import { defineVariants, sidebarSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Icon, type IconName } from "../../lib/icon";
import { bezier, useReducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { useTheme } from "../../theme";
import { Slot } from "../../primitives/slot";
import { Badge } from "../display/badge";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const sidebar = defineVariants(sidebarSpec, { merge: nativeClasses });

/** The words the sidebar was given (`Sidebar strings`), which every part reads before the tree's and the English defaults. */
const StringsContext = createContext<Partial<KitStrings["sidebar"]> | undefined>(undefined);

/** A part's own `strings` over the ones its `Sidebar` was given. */
function useSidebarStrings(own: Partial<KitStrings["sidebar"]> | undefined) {
  const base = useContext(StringsContext);
  return base && own ? { ...base, ...own } : (own ?? base);
}

/** What the group decided, which its label and content read. */
interface GroupState {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  label: string;
}
const GroupContext = createContext<GroupState>({ expanded: true, setExpanded: () => {}, label: "" });

/** What a button decided, which the words and marks inside it read: the name's weight and ink follow `isActive`, `unread` and `muted`. */
interface ButtonState {
  isActive: boolean;
  unread: boolean;
  muted: boolean;
}
const ButtonContext = createContext<ButtonState>({ isActive: false, unread: false, muted: false });

/** A long press and the screen reader's action for it: what 1.2's rows and group headers gave. Only with a handler: attached, a hold is taken by the long press and never becomes the press. */
function longPressProps(onLongPress: (() => void) | undefined, label: string) {
  if (!onLongPress) return {};
  return {
    onLongPress: () => onLongPress(),
    accessibilityActions: [{ name: "longpress", label }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => e.nativeEvent.actionName === "longpress" && onLongPress(),
  };
}

export interface SidebarProps extends RootProps {
  /** The groups, one under another. */
  children?: ReactNode;
  className?: string;
  /** Built-in text for the whole sidebar: its groups' hints and names. */
  strings?: Partial<KitStrings["sidebar"]>;
  style?: ViewStyle;
}

/** The sidebar's column: one `SidebarGroup` under another. */
export function Sidebar({ className, children, strings, style, testID, ...rest }: SidebarProps) {
  const { sidebar: rootClass } = sidebar();
  return (
    <StringsContext.Provider value={strings}>
      <View testID={partId(testID, "sidebar", "root")} {...slotProps("sidebar")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={style}>
        {children}
      </View>
    </StringsContext.Provider>
  );
}

export interface SidebarGroupProps extends RootProps {
  /** A `SidebarGroupHeader` and a `SidebarGroupContent`. */
  children?: ReactNode;
  /** The group's name: what the group is called, and what its label's hint and unread count say. */
  label?: string;
  /** A hairline above the group, parting it from the one before. Off for the first group. */
  divided?: boolean;
  /** Whether the group's rows are shown. Left out, the group keeps its own state. */
  expanded?: boolean;
  /** The group was opened or closed: its label was pressed. */
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
  style?: ViewStyle;
}

/** A collapsible section of the sidebar: a header over its rows. Its label folds it. */
export function SidebarGroup({ label = "", divided = false, expanded, onExpandedChange, className, children, style, testID, ...rest }: SidebarGroupProps) {
  const [isOpen = true, setExpanded] = useControllable(expanded, onExpandedChange);
  const classes = sidebar({ divided });
  const { "sidebar-group": sidebarGroupClass } = classes;
  return (
    <GroupContext.Provider value={{ expanded: isOpen, setExpanded, label }}>
      <View testID={partId(testID, "sidebar", "group")} {...slotProps("sidebar-group")} role="group" accessibilityLabel={label || undefined} {...rootProps(rest)} className={nativeClasses(sidebarGroupClass, className)} style={style}>
        {children}
      </View>
    </GroupContext.Provider>
  );
}

export interface SidebarGroupHeaderProps extends RootProps {
  /** A `SidebarGroupLabel`, then a `SidebarGroupAction`. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** The row of the group's label and its actions. */
export function SidebarGroupHeader({ className, children, style, testID, ...rest }: SidebarGroupHeaderProps) {
  const { "sidebar-group-header": headerClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "groupHeader")} {...slotProps("sidebar-group-header")} {...rootProps(rest)} className={nativeClasses(headerClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarGroupLabelProps extends RootProps {
  /** The group's name, as words. */
  children?: ReactNode;
  /** A mark before the words, in the group's accent (a star for Starred). */
  icon?: IconName;
  /** Unread across the group's rows. Drawn only while the group is collapsed. */
  unread?: number;
  onPress?: () => void;
  /** A long press on the label, and the screen reader's options action in its place: the group's menu (Rename, Sort, Move up, Delete). */
  onLongPress?: () => void;
  /** The long-press action's name. Default: the `options` string. */
  optionsLabel?: string;
  className?: string;
  /** Built-in text (the hint and the unread names) for this instance. */
  strings?: Partial<KitStrings["sidebar"]>;
  style?: ViewStyle;
}

/** The group's disclosure toggle: a chevron that turns, an optional mark, the words, and the unread count while the group is collapsed. */
export function SidebarGroupLabel({ icon, unread = 0, onPress, onLongPress, optionsLabel, className, children, strings: own, style, testID, ...rest }: SidebarGroupLabelProps) {
  const { t } = useTheme();
  const strings = useSidebarStrings(own);
  const s = useStrings("sidebar", strings);
  const group = useContext(GroupContext);
  const press = usePress();
  const reduceMotion = useReducedMotion();
  const shut = !group.expanded;
  const label = group.label;
  // The chevron turns rather than swapping glyphs; its class says no rotation (the phone animates it).
  const classes = sidebar();
  const { "sidebar-group-label": sidebarGroupLabelClass, "sidebar-group-text": sidebarGroupTextClass, "sidebar-menu-badge": sidebarMenuBadgeClass } = classes;
  const root = splitType(sidebarGroupLabelClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const turn = useRef(new Animated.Value(shut ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.timing(turn, { toValue: shut ? 1 : 0, duration: reduceMotion ? 0 : t.motion.duration.fast, easing: bezier(t.motion.easing.standard), useNativeDriver: Platform.OS !== "web" });
    run.start();
    return () => run.stop();
  }, [shut, turn, t.motion.duration.fast, t.motion.easing.standard, reduceMotion]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-90deg"] });
  const mark = (slot: "sidebar-group-chevron" | "sidebar-group-icon", id: string) => ({ icon: { slot, className: classes[slot], colorClassName: classes[slot], testID: partId(testID, "sidebar", id) } });
  return (
    <Pressable
      testID={partId(testID, "sidebar", "groupLabel")}
      {...slotProps("sidebar-group-label")}
      accessibilityRole="button"
      accessibilityLabel={label ? (shut && unread > 0 ? s("withUnread", { label, count: unread }) : label) : undefined}
      accessibilityHint={label ? (shut ? s("expandPhone", { label }) : s("collapsePhone", { label })) : undefined}
      accessibilityState={{ expanded: group.expanded }}
      onPress={() => (group.setExpanded(shut), onPress?.())}
      {...longPressProps(onLongPress, optionsLabel || s("options"))}
      {...press.handlers}
      {...rootProps(rest)}
      data-af-force={force}
      className={nativeClasses(root.view, className)}
      style={[press.focused ? shadowStyle(t, "focus") : undefined, style]}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>
        <PartClasses.Provider value={mark("sidebar-group-chevron", "chevron")}>
          <Icon name="chevron-down" />
        </PartClasses.Provider>
      </Animated.View>
      {icon ? (
        <PartClasses.Provider value={mark("sidebar-group-icon", "starIcon")}>
          <Icon name={icon} />
        </PartClasses.Provider>
      ) : null}
      <Text testID={partId(testID, "sidebar", "groupText")} {...slotProps("sidebar-group-text")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(sidebarGroupTextClass)}>
        {children}
      </Text>
      {shut && unread > 0 ? <Badge count={unread} label={s("unreadIn", { label })} className={sidebarMenuBadgeClass} /> : null}
    </Pressable>
  );
}

export interface SidebarGroupActionProps extends RootProps {
  /** The group's button: a +, an icon `Button`. The phone has no ⋯: the group's other actions are a long press on the label. */
  children?: ReactNode;
  /** Kept for the shared API: the phone has no hover, so its buttons are always there. */
  showOnHover?: boolean;
  className?: string;
  style?: ViewStyle;
}

/** The group's trailing buttons. */
export function SidebarGroupAction({ className, children, style, testID, ...rest }: SidebarGroupActionProps) {
  const { "sidebar-group-action": actionClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "groupAction")} {...slotProps("sidebar-group-action")} {...rootProps(rest)} className={nativeClasses(actionClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarGroupContentProps extends RootProps {
  /** A `SidebarMenu`, or a `SidebarGroupEmpty`. */
  children?: ReactNode;
  /** While the group is collapsed, still draw the children: for a group that keeps only the open row (`SidebarSection` does). Left out, a collapsed group hides its content. */
  peek?: boolean;
  className?: string;
  style?: ViewStyle;
}

/** The room a group's rows sit in. */
export function SidebarGroupContent({ peek = false, className, children, style, testID, ...rest }: SidebarGroupContentProps) {
  const { expanded } = useContext(GroupContext);
  const { "sidebar-group-content": contentClass } = sidebar();
  if (!expanded && !peek) return null;
  return (
    <View testID={partId(testID, "sidebar", "groupContent")} {...slotProps("sidebar-group-content")} {...rootProps(rest)} className={nativeClasses(contentClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarGroupEmptyProps extends RootProps {
  /** What the group says when it has no rows. */
  children?: ReactNode;
  className?: string;
}

/** The line a group with no rows says. */
export function SidebarGroupEmpty({ className, children, testID, ...rest }: SidebarGroupEmptyProps) {
  const { "sidebar-group-empty": emptyClass } = sidebar();
  return (
    <Text testID={partId(testID, "sidebar", "groupEmpty")} {...slotProps("sidebar-group-empty")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(emptyClass, className)}>
      {children}
    </Text>
  );
}

export interface SidebarMenuProps extends RootProps {
  /** The rows: `SidebarMenuItem`s. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** The list of rows. */
export function SidebarMenu({ className, children, style, testID, ...rest }: SidebarMenuProps) {
  const { "sidebar-menu": menuClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menu")} {...slotProps("sidebar-menu")} accessibilityRole="list" {...rootProps(rest)} className={nativeClasses(menuClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarMenuItemProps extends RootProps {
  /** The row's parts: a `SidebarMenuButton`, and a `SidebarMenuSub`. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** One row's box. */
export function SidebarMenuItem({ className, children, style, testID, ...rest }: SidebarMenuItemProps) {
  const { "sidebar-menu-item": itemClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menuItem")} {...slotProps("sidebar-menu-item")} {...rootProps(rest)} className={nativeClasses(itemClass, className)} style={style}>
      {children}
    </View>
  );
}

export type SidebarMenuButtonSize = "default" | "lg";

export interface SidebarMenuButtonProps extends RootProps {
  /** What the row holds: a face (an `Avatar`), a `SidebarMenuBody` of the name and the marks, and a `SidebarMenuBadge`. With `asChild`, the one Pressable that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (a Pressable). */
  asChild?: boolean;
  /** A one-character text mark before the name ("#" for a channel), not read. */
  glyph?: string;
  /** A leading icon, not read ("lock", "users"). */
  icon?: IconName;
  /** This is the conversation on screen: a grey wash, never coral. Sets `accessibilityState.selected`. */
  isActive?: boolean;
  /** Something new you have not read: the name is bold, unless the row is muted. */
  unread?: boolean;
  /** Dims the mark and the name. */
  muted?: boolean;
  /** default is the 44pt line; lg is the 56pt one that holds a face. */
  size?: SidebarMenuButtonSize;
  /** The row is 64pt tall: it holds a second line (someone is typing). */
  twoLines?: boolean;
  onPress?: () => void;
  /** A long press, and the screen reader's options action in its place: the row's action sheet. */
  onLongPress?: () => void;
  /** The long-press action's name. Default: the `options` string. */
  optionsLabel?: string;
  className?: string;
  /** Built-in text (the action's default name) for this instance. */
  strings?: Partial<KitStrings["sidebar"]>;
  style?: ViewStyle;
}

/** The row's press: a mark, a name and what it needs from you. A full-width line that dims under the finger. */
export function SidebarMenuButton({ asChild = false, glyph = "", icon = "", isActive = false, unread = false, muted = false, size = "default", twoLines = false, onPress, onLongPress, optionsLabel, className, children, strings: own, style, testID, ...rest }: SidebarMenuButtonProps) {
  const { t } = useTheme();
  const strings = useSidebarStrings(own);
  const s = useStrings("sidebar", strings);
  const press = usePress();
  const classes = sidebar({ isActive, unread: unread && !muted, muted, size, twoLines });
  const { "sidebar-menu-button": sidebarMenuButtonClass, "sidebar-menu-button-glyph": sidebarMenuButtonGlyphClass } = classes;
  const root = splitType(sidebarMenuButtonClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const state: ButtonState = { isActive, unread: unread && !muted, muted };
  const mark = (slot: "sidebar-menu-button-icon" | "sidebar-menu-button-meta", id: string) => ({ icon: { slot, className: classes[slot], colorClassName: classes[slot], testID: partId(testID, "sidebar", id) } });
  const Comp = asChild ? Slot : Pressable;
  return (
    <ButtonContext.Provider value={state}>
      <PartClasses.Provider value={mark("sidebar-menu-button-meta", "metaIcon")}>
        <Comp
          testID={partId(testID, "sidebar", "menuButton")}
          {...slotProps("sidebar-menu-button")}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={() => onPress?.()}
          {...longPressProps(onLongPress, optionsLabel || s("options"))}
          {...press.handlers}
          {...rootProps(rest)}
          data-af-force={force}
          className={nativeClasses(root.view, className)}
          style={[press.focused ? shadowStyle(t, "focus") : undefined, style]}
        >
          {asChild ? (
            children
          ) : (
            <>
              {glyph ? (
                <Text testID={partId(testID, "sidebar", "hash")} {...slotProps("sidebar-menu-button-glyph")} aria-hidden maxFontSizeMultiplier={fontScale.content} className={nativeClasses(sidebarMenuButtonGlyphClass)}>
                  {glyph}
                </Text>
              ) : null}
              {icon ? (
                <PartClasses.Provider value={mark("sidebar-menu-button-icon", "kindIcon")}>
                  {/* A glyph takes a size and a colour, never a class of its own spacing: the 2px at its sides are the one thing no class reaches. */}
                  <Icon name={icon} style={{ marginHorizontal: t.space["3xs"] }} />
                </PartClasses.Provider>
              ) : null}
              {children}
            </>
          )}
        </Comp>
      </PartClasses.Provider>
    </ButtonContext.Provider>
  );
}

export interface SidebarMenuBodyProps extends RootProps {
  /** One or two `SidebarMenuLine`s. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** The phone's column of a row: its name line over a second line while someone types. */
export function SidebarMenuBody({ className, children, style, testID, ...rest }: SidebarMenuBodyProps) {
  const { "sidebar-menu-body": bodyClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menuBody")} {...slotProps("sidebar-menu-body")} {...rootProps(rest)} className={nativeClasses(bodyClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarMenuLineProps extends RootProps {
  /** The name and the marks, or the preview and the marks. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** One line of a phone row: the name, the marks after it and, at the end, the draft, the bell and the count. */
export function SidebarMenuLine({ className, children, style, testID, ...rest }: SidebarMenuLineProps) {
  const { "sidebar-menu-line": lineClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menuLine")} {...slotProps("sidebar-menu-line")} {...rootProps(rest)} className={nativeClasses(lineClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarMenuSpacerProps {
  className?: string;
}

/** Takes the room left on a line, so what follows it sits at the end. */
export function SidebarMenuSpacer({ className }: SidebarMenuSpacerProps) {
  const { "sidebar-menu-spacer": spacerClass } = sidebar();
  return <View {...slotProps("sidebar-menu-spacer")} className={nativeClasses(spacerClass, className)} />;
}

export interface SidebarMenuLabelProps extends RootProps {
  /** The name. */
  children?: ReactNode;
  className?: string;
}

/**
 * The row's name: one line, an ellipsis at the end; bold when the row is unread, faint when it is muted. On the phone it keeps its own width
 * (`flex-none`): under the web's `flex-1` a name directly in the row's Pressable collapsed to nothing (proved on the iOS Simulator).
 */
export function SidebarMenuLabel({ className, children, testID, ...rest }: SidebarMenuLabelProps) {
  const state = useContext(ButtonContext);
  const { "sidebar-menu-label": labelClass } = sidebar(state);
  return (
    <Text testID={partId(testID, "sidebar", "name")} {...slotProps("sidebar-menu-label")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} {...rootProps(rest)} className={nativeClasses(labelClass, "flex-none", className)}>
      {children}
    </Text>
  );
}

export interface SidebarMenuPreviewProps extends RootProps {
  /** The second line: what someone is doing ("typing…"). */
  children?: ReactNode;
  className?: string;
}

/** The phone's second line of a row. */
export function SidebarMenuPreview({ className, children, testID, ...rest }: SidebarMenuPreviewProps) {
  const { "sidebar-menu-button-preview": previewClass } = sidebar();
  return (
    <Text testID={partId(testID, "sidebar", "preview")} {...slotProps("sidebar-menu-button-preview")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} {...rootProps(rest)} className={nativeClasses(previewClass, className)}>
      {children}
    </Text>
  );
}

export interface SidebarMenuBadgeProps {
  /** The number: mentions, or every unread message in a DM. Zero draws nothing. */
  count?: number;
  /** What the number counts, for the accessible name ("mentions"). */
  label?: string;
  className?: string;
}

/** The row's count: a coral pill that says someone asked for you. Shown even when the row is muted. */
export function SidebarMenuBadge({ className, ...props }: SidebarMenuBadgeProps) {
  const { "sidebar-menu-badge": badgeClass } = sidebar();
  return <Badge {...props} className={nativeClasses(badgeClass, className)} />;
}

export interface SidebarMenuSubProps extends RootProps {
  /** The nested rows: `SidebarMenuSubItem`s. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** The list nested under a row (a project's channels), indented. The phone draws no connector line. */
export function SidebarMenuSub({ className, children, style, testID, ...rest }: SidebarMenuSubProps) {
  const { "sidebar-menu-sub": subClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menuSub")} {...slotProps("sidebar-menu-sub")} accessibilityRole="list" {...rootProps(rest)} className={nativeClasses(subClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarMenuSubItemProps extends RootProps {
  /** A `SidebarMenuSubButton`. */
  children?: ReactNode;
  className?: string;
  style?: ViewStyle;
}

/** One nested row's box. */
export function SidebarMenuSubItem({ className, children, style, testID, ...rest }: SidebarMenuSubItemProps) {
  const { "sidebar-menu-sub-item": itemClass } = sidebar();
  return (
    <View testID={partId(testID, "sidebar", "menuSubItem")} {...slotProps("sidebar-menu-sub-item")} {...rootProps(rest)} className={nativeClasses(itemClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface SidebarMenuSubButtonProps extends RootProps {
  /** The words (a `SidebarMenuLabel`) and a count. With `asChild`, the one Pressable that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (a Pressable). */
  asChild?: boolean;
  /** A one-character text mark before the name ("#" for a channel), not read. */
  glyph?: string;
  /** This is the page on screen: a grey wash. Sets `accessibilityState.selected`. */
  isActive?: boolean;
  /** Something new you have not read: the name is bold, unless the row is muted. */
  unread?: boolean;
  /** Dims the mark and the name. */
  muted?: boolean;
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

/** A nested row: one step denser and quieter than a top-level row on the web; on the phone the same 44pt line, indented. */
export function SidebarMenuSubButton({ asChild = false, glyph = "", isActive = false, unread = false, muted = false, onPress, className, children, style, testID, ...rest }: SidebarMenuSubButtonProps) {
  const { t } = useTheme();
  const press = usePress();
  const classes = sidebar({ isActive, unread: unread && !muted, muted });
  const { "sidebar-menu-sub-button": sidebarMenuSubButtonClass, "sidebar-menu-button-meta": sidebarMenuButtonMetaClass, "sidebar-menu-button-glyph": sidebarMenuButtonGlyphClass } = classes;
  const root = splitType(sidebarMenuSubButtonClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const Comp = asChild ? Slot : Pressable;
  return (
    <ButtonContext.Provider value={{ isActive, unread: unread && !muted, muted }}>
      <PartClasses.Provider value={{ icon: { slot: "sidebar-menu-button-meta", className: sidebarMenuButtonMetaClass, colorClassName: sidebarMenuButtonMetaClass, testID: partId(testID, "sidebar", "metaIcon") } }}>
        <Comp
          testID={partId(testID, "sidebar", "menuSubButton")}
          {...slotProps("sidebar-menu-sub-button")}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          onPress={() => onPress?.()}
          {...press.handlers}
          {...rootProps(rest)}
          data-af-force={force}
          className={nativeClasses(root.view, className)}
          style={[press.focused ? shadowStyle(t, "focus") : undefined, style]}
        >
          {asChild ? (
            children
          ) : (
            <>
              {glyph ? (
                <Text aria-hidden maxFontSizeMultiplier={fontScale.content} {...slotProps("sidebar-menu-button-glyph")} className={nativeClasses(sidebarMenuButtonGlyphClass)}>
                  {glyph}
                </Text>
              ) : null}
              {children}
            </>
          )}
        </Comp>
      </PartClasses.Provider>
    </ButtonContext.Provider>
  );
}
