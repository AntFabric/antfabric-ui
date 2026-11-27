import { createContext, useContext, useRef, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { defineVariants, itemSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { PartClasses } from "../../lib/part-classes";
import { pressRowBox, RowBox } from "../../lib/row-toggle";
import { cn } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type ItemSize = "default" | "lg";
export type ItemMediaVariant = "default" | "tile" | "tile-sm";
export type ItemLines = 1 | 2 | 3;

const item = defineVariants(itemSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:` and `disabled:` also match `[data-af-force~=…]`). */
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

const linesName = (lines: ItemLines | undefined) => (lines === undefined ? undefined : (String(lines) as "1" | "2" | "3"));

export interface ItemProps extends ComponentProps<"div"> {
  /** The row's parts: `ItemMedia`, `ItemContent` (an `ItemTitle` and an `ItemDescription`) and `ItemActions`. With `asChild`, the one link or button that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (`<Item asChild><a href="…">…</a></Item>`), so the whole row is that link or button. Use it only when the row holds no other control; a row with controls puts its link on the title (`<ItemTitle asChild>`). */
  asChild?: boolean;
  /** default is the dense 32px row; lg is the roomier one beside a tile. */
  size?: ItemSize;
  /** The open conversation: the row keeps the selected wash. Opening it is the app's, so the app also marks its link `aria-current="page"`. */
  selected?: boolean;
  /** The whole row answers the pointer (a hover wash, a deeper one while pressed, a focus ring). Left out it follows `asChild`; set it on a row whose link is stretched over it from the title. */
  interactive?: boolean;
  /** Bold title and detail in strong ink: something is new without a mention. */
  unread?: boolean;
  /** Leave, delete, remove: red title and glyphs. */
  destructive?: boolean;
  /** A hairline under the row, for card-less lists. The last row passes false. */
  divider?: boolean;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * One row in a list or a menu. The row is a plain container; compose what it holds from `ItemMedia`, `ItemContent` and `ItemActions`. A row that
 * is one link or button is `asChild`; a row that holds other controls stretches its link over itself from the title.
 *
 *   <Item asChild><a href="/c/design-crit"><ItemMedia><Icon name="hash" /></ItemMedia><ItemContent><ItemTitle>design-crit</ItemTitle></ItemContent></a></Item>
 */
export function Item({ asChild = false, size = "default", selected = false, interactive, unread = false, destructive = false, divider = false, className, children, ref, ...props }: ItemProps) {
  const forced = useForcedState();
  const live = interactive ?? asChild;
  const state: RowState = { size, selected, interactive: live, unread, destructive, divider };
  const classes = item(state);
  const { "item-icon": iconClass } = classes;
  const Comp = asChild ? Slot.Root : "div";
  // The row's box (a Checkbox in it): a press on the row's one control toggles it.
  const box = useRef<HTMLElement | null>(null);
  return (
    <ItemContext.Provider value={state}>
      <RowBox.Provider value={box}>
        <PartClasses.Provider value={{ icon: { slot: "item-icon", className: iconClass } }}>
          <Comp
            ref={ref}
            data-slot="item"
            data-af-force={forced ? FORCE[forced] : undefined}
            {...props}
            onClick={asChild ? (event: MouseEvent<HTMLDivElement>) => (props.onClick?.(event), pressRowBox(event, box.current)) : props.onClick}
            className={cn(classes.item, className)}
          >
            {children}
          </Comp>
        </PartClasses.Provider>
      </RowBox.Provider>
    </ItemContext.Provider>
  );
}

export interface ItemGroupProps extends ComponentProps<"div"> {
  /** The rows, with an `ItemSeparator` between any two. */
  children?: ReactNode;
  /** Classes over the group, merged over its own. */
  className?: string;
}

/** A list of rows. Give it `role="list"` and each row `role="listitem"` when the rows are a list to a screen reader. */
export function ItemGroup({ className, children, ...props }: ItemGroupProps) {
  const { "item-group": groupClass } = item();
  return (
    <div data-slot="item-group" {...props} className={cn(groupClass, className)}>
      {children}
    </div>
  );
}

export interface ItemSeparatorProps extends ComponentProps<"div"> {
  /** Classes over the rule, merged over its own. */
  className?: string;
}

/** The hairline between two rows. */
export function ItemSeparator({ className, ...props }: ItemSeparatorProps) {
  const { "item-separator": separatorClass } = item();
  return <div role="separator" data-slot="item-separator" {...props} className={cn(separatorClass, className)} />;
}

export interface ItemMediaProps extends ComponentProps<"div"> {
  /** An `<Icon>`, an `<Avatar>`, or any picture. */
  children?: ReactNode;
  /** default holds what it is given as it is (a face, a box); tile is a 36 muted square around a glyph, tile-sm a 32 one with a smaller glyph. */
  variant?: ItemMediaVariant;
  /** Classes over the media box, merged over its own. */
  className?: string;
}

/** What leads the row: a tile around a glyph, a face, or a box. An `<Icon>` inside a tile is sized and inked by it; a bare glyph in the row is `<Icon>` on its own. */
export function ItemMedia({ variant = "default", className, children, ...props }: ItemMediaProps) {
  const row = useContext(ItemContext);
  const classes = item({ ...row, variant });
  const { "item-media": mediaClass, "item-media-icon": mediaIconClass } = classes;
  return (
    <div data-slot="item-media" {...props} className={cn(mediaClass, className)}>
      {variant === "default" ? children : <PartClasses.Provider value={{ icon: { slot: "item-media-icon", className: mediaIconClass } }}>{children}</PartClasses.Provider>}
    </div>
  );
}

export interface ItemContentProps extends ComponentProps<"div"> {
  /** An `ItemTitle` over an `ItemDescription`. */
  children?: ReactNode;
  /** Classes over the column, merged over its own. */
  className?: string;
}

/** The column of the title over the description, taking the row's room. */
export function ItemContent({ className, children, ...props }: ItemContentProps) {
  const { "item-content": contentClass } = item();
  return (
    <div data-slot="item-content" {...props} className={cn(contentClass, className)}>
      {children}
    </div>
  );
}

export interface ItemTitleProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Draws the title on its one child (a link or a button) and stretches it over the whole row, so the row's other controls keep their own presses. Set `interactive` on the `Item`. */
  asChild?: boolean;
  /** How many lines the title may take before it ends in an ellipsis. */
  lines?: ItemLines;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** The row's name: body-small, medium; bold and strong when the row is `unread`. */
export function ItemTitle({ asChild = false, lines = 1, className, children, ...props }: ItemTitleProps) {
  const classes = item({ ...useContext(ItemContext), asChild, lines: linesName(lines) });
  const { "item-title": titleClass } = classes;
  const Comp = asChild ? Slot.Root : "div";
  const box = useContext(RowBox);
  return (
    <Comp data-slot="item-title" {...props} onClick={asChild ? (event: MouseEvent<HTMLDivElement>) => (props.onClick?.(event), pressRowBox(event, box?.current ?? null)) : props.onClick} className={cn(titleClass, className)}>
      {children}
    </Comp>
  );
}

export interface ItemDescriptionProps extends ComponentProps<"p"> {
  children?: ReactNode;
  /** How many lines the description may take before it ends in an ellipsis. */
  lines?: ItemLines;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** The line under the title, in a faint caption. */
export function ItemDescription({ lines = 1, className, children, ...props }: ItemDescriptionProps) {
  const classes = item({ ...useContext(ItemContext), lines: linesName(lines) });
  const { "item-description": descriptionClass } = classes;
  return (
    <p data-slot="item-description" {...props} className={cn(descriptionClass, className)}>
      {children}
    </p>
  );
}

export interface ItemDetailProps extends ComponentProps<"span"> {
  /** A time, a value ("Mentions only"), a size, a channel. */
  children?: ReactNode;
  /** Classes over the detail, merged over its own. */
  className?: string;
}

/** Trailing text that never shrinks: the title gives way first. Strong and semibold when the row is `unread`. */
export function ItemDetail({ className, children, ...props }: ItemDetailProps) {
  const classes = item(useContext(ItemContext));
  const { "item-detail": detailClass } = classes;
  return (
    <span data-slot="item-detail" {...props} className={cn(detailClass, className)}>
      {children}
    </span>
  );
}

export interface ItemActionsProps extends ComponentProps<"div"> {
  /** The detail, a `Badge`, a `Kbd`, a chevron or a check, and any buttons the row carries. */
  children?: ReactNode;
  /** Classes over the trailing group, merged over its own. */
  className?: string;
}

/** What trails the row. Its controls sit above a title stretched over the row, so a press on one never also presses the row. An `<Icon>` inside is the faint chevron by default. */
export function ItemActions({ className, children, ...props }: ItemActionsProps) {
  const classes = item(useContext(ItemContext));
  const { "item-actions": actionsClass, "item-actions-icon": actionsIconClass } = classes;
  return (
    <div data-slot="item-actions" {...props} className={cn(actionsClass, className)}>
      <PartClasses.Provider value={{ icon: { slot: "item-actions-icon", className: actionsIconClass } }}>{children}</PartClasses.Provider>
    </div>
  );
}
