import { Children, cloneElement, createContext, isValidElement, useContext, useRef, type ReactElement, type ReactNode } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, itemSpec, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { RowToggle } from "../../lib/row-toggle";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type ItemSize = "default" | "lg";
export type ItemMediaVariant = "default" | "tile" | "tile-sm";
export type ItemLines = 1 | 2 | 3;

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const item = defineVariants(itemSpec, { merge: nativeClasses });

/** A forced state by the name the variants match (a Pressable's own press and focus are Uniwind's). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What the row decided, which its parts read: the title's and the detail's ink follow `unread`, the glyphs' follow `destructive`. */
interface RowState {
  size: ItemSize;
  selected: boolean;
  interactive: boolean;
  unread: boolean;
  destructive: boolean;
  divider: boolean;
}
const ItemContext = createContext<RowState>({ size: "default", selected: false, interactive: false, unread: false, destructive: false, divider: false });

/** The row's toggle (a Checkbox in it puts its own there), which a press on the row's one Pressable calls. */
type RowToggleRef = { current: (() => void) | null };

/** A long press and the screen reader's action for it, for the row's one Pressable: what 1.2's ListItem gave a row with a menu. */
function longPressProps(onLongPress: (() => void) | undefined, label: string) {
  if (!onLongPress) return {};
  return {
    onLongPress: () => onLongPress(),
    accessibilityActions: [{ name: "longpress", label }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => e.nativeEvent.actionName === "longpress" && onLongPress(),
  };
}


export interface ItemProps extends RootProps {
  /** The row's parts: `ItemMedia`, `ItemContent` (an `ItemTitle` and an `ItemDescription`) and `ItemActions`. With `asChild`, the one Pressable that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (`<Item asChild><Pressable onPress={…}>…</Pressable></Item>`), so the whole row is that Pressable and dims under the finger. Use it only when the row holds no other control; a row with controls makes its title the Pressable (`<ItemTitle asChild>`). */
  asChild?: boolean;
  /** default is the 52pt row; lg is the roomier one beside a tile. */
  size?: ItemSize;
  /** The open conversation: kept for the shared API (the phone's row has no wash). */
  selected?: boolean;
  /** Kept for the shared API: the phone's pressable dims under the finger whenever the row is `asChild`. */
  interactive?: boolean;
  /** Bold title and detail in strong ink: something is new without a mention. */
  unread?: boolean;
  /** Leave, delete, remove: red title and glyphs. */
  destructive?: boolean;
  /** A hairline under the row, for card-less lists. The last row passes false. */
  divider?: boolean;
  /** Called by a long press on the row (and by the screen reader's "More actions" action), for a row's menu. Only a row that is `asChild` over a Pressable has one; a row with controls puts it on `ItemTitle`. */
  onLongPress?: () => void;
  /** The built-in text of the row (the long-press action's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["item"]>;
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/**
 * One row in a list or a menu: the web's Item, drawn from the same spec through Uniwind. The row is a plain view; compose what it holds from
 * `ItemMedia`, `ItemContent` and `ItemActions`. A row that is one press is `asChild` over a Pressable; a row that holds other controls makes its
 * title the Pressable, and its actions are their own.
 */
export function Item({ asChild = false, size = "default", selected = false, interactive, unread = false, destructive = false, divider = false, onLongPress, strings, className, children, style, testID, ...rest }: ItemProps) {
  const forced = useForcedState();
  const s = useStrings("item", strings);
  // A Checkbox in the row: a press on the row toggles it.
  const toggle = useRef<(() => void) | null>(null);
  const live = interactive ?? asChild;
  const state: RowState = { size, selected, interactive: live, unread, destructive, divider };
  const classes = item(state);
  const { "item-icon": iconClass } = classes;
  const root = splitType(classes.item).view;
  const Comp = asChild ? Slot : View;
  return (
    <ItemContext.Provider value={state}>
      <RowToggle.Provider value={toggle}>
        <PartClasses.Provider value={{ icon: { slot: "item-icon", className: iconClass, colorClassName: iconClass, testID: partId(testID, "item", "icon") } }}>
          <Comp
            testID={partId(testID, "item", "root")}
            {...slotProps("item")}
            {...(asChild ? { onPress: () => toggle.current?.(), ...longPressProps(onLongPress, s("longPress")) } : {})}
            {...rootProps(rest)}
            data-af-force={forced ? FORCE[forced] : undefined}
            className={nativeClasses(root, className)}
            style={style}
          >
            {children}
          </Comp>
        </PartClasses.Provider>
      </RowToggle.Provider>
    </ItemContext.Provider>
  );
}

export interface ItemGroupProps extends RootProps {
  /** The rows, with an `ItemSeparator` between any two. */
  children?: ReactNode;
  /** Classes over the group, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** A list of rows. */
export function ItemGroup({ className, children, style, testID, ...rest }: ItemGroupProps) {
  const { "item-group": groupClass } = item();
  return (
    <View testID={partId(testID, "item", "group")} {...slotProps("item-group")} {...rootProps(rest)} className={nativeClasses(groupClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface ItemSeparatorProps extends RootProps {
  /** Classes over the rule, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** The hairline between two rows. */
export function ItemSeparator({ className, style, testID, ...rest }: ItemSeparatorProps) {
  const { "item-separator": separatorClass } = item();
  return <View testID={partId(testID, "item", "separator")} {...slotProps("item-separator")} accessibilityRole="none" {...rootProps(rest)} className={nativeClasses(separatorClass, className)} style={style} />;
}

export interface ItemMediaProps extends RootProps {
  /** An `<Icon>`, an `<Avatar>`, or any picture. */
  children?: ReactNode;
  /** default holds what it is given as it is (a face, a box); tile is a 36 muted square around a glyph, tile-sm a 32 one with a smaller glyph. */
  variant?: ItemMediaVariant;
  /** Classes over the media box, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** What leads the row: a tile around a glyph, a face, or a box. Every glyph on the phone sits in a tile. */
export function ItemMedia({ variant = "default", className, children, style, testID, ...rest }: ItemMediaProps) {
  const row = useContext(ItemContext);
  const classes = item({ ...row, variant });
  const { "item-media": mediaClass, "item-media-icon": mediaIconClass } = classes;
  const tile = variant !== "default";
  return (
    <View testID={partId(testID, "item", "media")} {...slotProps("item-media")} {...rootProps(rest)} className={nativeClasses(mediaClass, className)} style={style}>
      {tile ? (
        <PartClasses.Provider value={{ icon: { slot: "item-media-icon", className: mediaIconClass, colorClassName: mediaClass, testID: partId(testID, "item", "mediaIcon") } }}>{children}</PartClasses.Provider>
      ) : (
        children
      )}
    </View>
  );
}

export interface ItemContentProps extends RootProps {
  /** An `ItemTitle` over an `ItemDescription`. */
  children?: ReactNode;
  /** Classes over the column, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** The column of the title over the description, taking the row's room. */
export function ItemContent({ className, children, style, testID, ...rest }: ItemContentProps) {
  const { "item-content": contentClass } = item();
  return (
    <View testID={partId(testID, "item", "content")} {...slotProps("item-content")} {...rootProps(rest)} className={nativeClasses(contentClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface ItemTitleProps extends RootProps {
  /** The words; with `asChild`, the one Pressable whose words they are. */
  children?: ReactNode;
  /** Makes the title the row's press: draws it on its one child (a Pressable), which dims under the finger. The row's other controls keep their own presses. */
  asChild?: boolean;
  /** How many lines the title may take before it ends in an ellipsis. Left out: two. */
  lines?: ItemLines;
  /** Called by a long press on the title's Pressable (and by the screen reader's "More actions" action): the row's menu, in a row with controls. Only with `asChild`. */
  onLongPress?: () => void;
  /** The built-in text of the title (the long-press action's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["item"]>;
  /** Classes over the title, merged over its own (through Uniwind). */
  className?: string;
}

/** The row's name: body, medium; bold and strong when the row is `unread`. */
export function ItemTitle({ asChild = false, lines = 2, onLongPress, strings, className, children, testID, ...rest }: ItemTitleProps) {
  const s = useStrings("item", strings);
  const toggle = useContext(RowToggle);
  const classes = item({ ...useContext(ItemContext), asChild });
  const { "item-title": titleClass } = classes;
  const type = splitType(titleClass);
  if (asChild && isValidElement(children)) {
    // The Pressable is the press and the dim; the words inside it carry the title's type, which a view does not inherit.
    const child = Children.only(children) as ReactElement<{ children?: ReactNode; className?: string; onPress?: (...args: unknown[]) => void }>;
    return cloneElement(
      child,
      {
        testID: partId(testID, "item", "title"),
        ...slotProps("item-title"),
        ...longPressProps(onLongPress, s("longPress")),
        ...rootProps(rest),
        // The app's press first, then the row's box (a Checkbox in the row) toggles.
        onPress: (...args: unknown[]) => (child.props.onPress?.(...args), toggle?.current?.()),
        className: nativeClasses(type.view, child.props.className),
      } as object,
      <Text maxFontSizeMultiplier={fontScale.content} numberOfLines={lines} className={type.text}>
        {child.props.children}
      </Text>,
    );
  }
  return (
    <Text testID={partId(testID, "item", "title")} {...slotProps("item-title")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} numberOfLines={lines} className={nativeClasses(titleClass, className)}>
      {children}
    </Text>
  );
}

export interface ItemDescriptionProps extends RootProps {
  children?: ReactNode;
  /** How many lines the description may take before it ends in an ellipsis. Left out: two. */
  lines?: ItemLines;
  /** Classes over the description, merged over its own (through Uniwind). */
  className?: string;
}

/** The line under the title, in a faint body-small. */
export function ItemDescription({ lines = 2, className, children, testID, ...rest }: ItemDescriptionProps) {
  const classes = item({ ...useContext(ItemContext) });
  const { "item-description": descriptionClass } = classes;
  return (
    <Text testID={partId(testID, "item", "description")} {...slotProps("item-description")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} numberOfLines={lines} className={nativeClasses(descriptionClass, className)}>
      {children}
    </Text>
  );
}

export interface ItemDetailProps extends RootProps {
  /** A time, a value ("Mentions only"), a size, a channel. */
  children?: ReactNode;
  /** Classes over the detail, merged over its own (through Uniwind). */
  className?: string;
}

/** Trailing text that never shrinks: the title gives way first. Strong and semibold when the row is `unread`. */
export function ItemDetail({ className, children, testID, ...rest }: ItemDetailProps) {
  const classes = item({ ...useContext(ItemContext) });
  const { "item-detail": detailClass } = classes;
  return (
    <Text testID={partId(testID, "item", "detail")} {...slotProps("item-detail")} {...rootProps(rest)} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={nativeClasses(detailClass, className)}>
      {children}
    </Text>
  );
}

export interface ItemActionsProps extends RootProps {
  /** The detail, a `Badge`, a chevron or a check, and any buttons the row carries. */
  children?: ReactNode;
  /** Classes over the trailing group, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** What trails the row. Its controls are their own presses: a press on one never also presses the row. An `<Icon>` inside is the faint chevron by default. */
export function ItemActions({ className, children, style, testID, ...rest }: ItemActionsProps) {
  const classes = item({ ...useContext(ItemContext) });
  const { "item-actions": actionsClass, "item-actions-icon": actionsIconClass } = classes;
  return (
    <View testID={partId(testID, "item", "actions")} {...slotProps("item-actions")} {...rootProps(rest)} className={nativeClasses(actionsClass, className)} style={style}>
      <PartClasses.Provider value={{ icon: { slot: "item-actions-icon", className: actionsIconClass, colorClassName: actionsIconClass, testID: partId(testID, "item", "actionsIcon") } }}>{children}</PartClasses.Provider>
    </View>
  );
}
