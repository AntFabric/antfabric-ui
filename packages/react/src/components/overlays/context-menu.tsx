import { Children, createContext, isValidElement, useCallback, useContext, useRef, type ComponentProps, type ElementType, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { defineVariants, contextMenuSpec, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { ContextMenu as ContextMenuPrimitive } from "../../primitives/context-menu";
import { DropdownMenu as DropdownMenuPrimitive } from "../../primitives/dropdown-menu";
import { Slot } from "../../primitives/slot";
import { inlinePortal } from "../../primitives/portal-mode";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { usePicture } from "../../lib/picture";
import { cn } from "../../lib/utils";
import { usePopperLayer } from "../../lib/layer";

export type ContextMenuSide = "top" | "bottom" | "left" | "right";
export type ContextMenuAlign = "start" | "center" | "end";
export type ContextMenuItemVariant = "default" | "destructive";

const contextMenu = defineVariants(contextMenuSpec, { merge: cn });

/** What Radix's focus scope dispatches on the panel as it mounts; a listener that prevents it keeps focus where it is. */
const AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Radix's portals, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const PointerPortal = inlinePortal(ContextMenuPrimitive.Portal);
const AnchoredPortal = inlinePortal(DropdownMenuPrimitive.Portal);

/**
 * Which Radix menu draws the parts. A context menu opens where the pointer is (Radix ContextMenu); a menu the app holds open (`open` or
 * `defaultOpen`: a picture, a tour, a menu key) has no pointer, so the same Radix menu core draws it from its trigger (Radix DropdownMenu): same
 * rows, same keys, same classes.
 */
const Anchored = createContext(false);
/** The root's `strings`, for the parts that say words of their own. */
const Overrides = createContext<Partial<KitStrings["context-menu"]> | undefined>(undefined);
function useMenu(): typeof ContextMenuPrimitive {
  return (useContext(Anchored) ? DropdownMenuPrimitive : ContextMenuPrimitive) as unknown as typeof ContextMenuPrimitive;
}
function Portal({ children, container }: { children?: ReactNode; container?: HTMLElement }) {
  const Comp = useContext(Anchored) ? AnchoredPortal : PointerPortal;
  return <Comp container={container}>{children}</Comp>;
}

export interface ContextMenuProps extends ComponentProps<typeof ContextMenuPrimitive.Root> {
  /**
   * Open, when the app holds it (with `onOpenChange`). Left out, a right-click (a long-press on a touch screen) or the context-menu key opens it at
   * the pointer. Given, the menu hangs from its trigger instead, and a right-click does not open it: for a picture, a tour or a menu key.
   */
  open?: boolean;
  /** Where a menu that hangs from its trigger starts. */
  defaultOpen?: boolean;
  /** Every open and close: the pointer, a choice, Esc and a press outside. */
  onOpenChange?: (open: boolean) => void;
  /** This menu's built-in text (the panel's default name, the reactions' names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["context-menu"]>;
  /** While it is open the rest of the page is out of reach (no presses, hidden from a screen reader). Turn it off for a menu that sits beside live content. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
}

/**
 * The menu a right-click opens at the pointer: the rows of a DropdownMenu, over the thing that was pressed. Radix owns the behaviour: ↑ ↓ Home End and
 * type-ahead between rows, → into a sub-menu and ← out, Enter and Space choose, Esc closes. Compose it from its parts:
 *
 *   <ContextMenu>
 *     <ContextMenuTrigger asChild><MessageRow /></ContextMenuTrigger>
 *     <ContextMenuContent aria-label="Message actions">
 *       <ContextMenuReactions>{QUICK.map((e) => <ContextMenuReaction key={e} emoji={e} picked={mine(e)} onSelect={() => react(e)} />)}
 *         <ContextMenuReactionMore onSelect={openPicker} /></ContextMenuReactions>
 *       <ContextMenuSeparator />
 *       <ContextMenuItem onSelect={reply}><Icon name="message-square-reply" />Reply in thread</ContextMenuItem>
 *       <ContextMenuItem variant="destructive" onSelect={remove}><Icon name="trash-2" />Delete message</ContextMenuItem>
 *     </ContextMenuContent>
 *   </ContextMenu>
 */
export function ContextMenu({ modal = true, open, defaultOpen, strings, ...props }: ContextMenuProps) {
  // A picture (a catalogue page drawing many open menus) takes nothing from the page around it.
  const picture = usePicture();
  const anchored = open !== undefined || defaultOpen !== undefined;
  return (
    <Overrides.Provider value={strings}>
      <Anchored.Provider value={anchored}>
        {anchored ? <DropdownMenuPrimitive.Root modal={picture ? false : modal} open={open} defaultOpen={defaultOpen} {...props} /> : <ContextMenuPrimitive.Root modal={picture ? false : modal} {...props} />}
      </Anchored.Provider>
    </Overrides.Provider>
  );
}

export interface ContextMenuTriggerProps extends ComponentProps<typeof ContextMenuPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button, an icon Button) instead of a button of its own: the menu button. */
  asChild?: boolean;
  /** Does nothing when pressed; the menu cannot be opened. */
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The area a right-click lands on (a long-press on a touch screen, or the context-menu key with focus inside). Drawn on its child with `asChild`. */
export function ContextMenuTrigger({ asChild, disabled, children, ...props }: ContextMenuTriggerProps) {
  if (!useContext(Anchored)) return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" asChild={asChild} disabled={disabled} {...props}>{children}</ContextMenuPrimitive.Trigger>;
  // A menu that hangs from its trigger: the area is the anchor (a div, not Radix's button).
  const Comp = (asChild ? Slot.Root : "div") as ElementType;
  return (
    <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
      <Comp data-slot="context-menu-trigger" {...props}>{children}</Comp>
    </DropdownMenuPrimitive.Trigger>
  );
}

export interface ContextMenuPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the panel to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `ContextMenuContent` draws its own. */
export function ContextMenuPortal({ children, container }: ContextMenuPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface ContextMenuContentProps extends Omit<ComponentProps<typeof ContextMenuPrimitive.Content>, "ref"> {
  /** Which side of the pointer (or, for a menu that hangs from its trigger, of the trigger) the panel is on. Where that side has no room and the other has more, it flips. Default: right of the pointer, below a trigger. */
  side?: ContextMenuSide;
  /** Which edge of the trigger the panel lines up with along that side (start is the reading start). `end` suits a trigger at the window's right edge. */
  align?: ContextMenuAlign;
  /** The gap between the pointer (or the trigger) and the panel, in px. */
  sideOffset?: number;
  /** Moves the panel along its side, in px: a menu under a wide target sits where the pointer was. */
  alignOffset?: number;
  /** ↑ from the first row goes to the last and ↓ from the last to the first, as 1.2's menu did. Off, the keys stop at the ends. */
  loop?: boolean;
  /** The panel's accessible name. Default: the `actions` string ("Actions"). */
  "aria-label"?: string;
  /** The phone's panel name; on the web it is `aria-label`. */
  accessibilityLabel?: string;
  /**
   * Focus moves to the panel when it opens, and with the keyboard to its first row. Call `event.preventDefault()` to leave it where it is: a menu
   * a pointer opened, or rows beside a field that keeps the caret.
   */
  onOpenAutoFocus?: (event: Event) => void;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
  /** Classes over the panel, merged over its own: a width (`w-48`, the default is `w-62`). */
  className?: string;
}

/**
 * The panel, in a portal (in place under `AntFabricRoot portal={false}`): the card, 248px wide, popping in from the trigger, scrolling inside the
 * room there is. Focus moves in when it opens and back to the trigger when it closes; Esc and a press outside close it, the top layer first.
 */
export function ContextMenuContent({ side: sideProp, align = "start", sideOffset: gap, loop = true, className, style, children, "aria-label": ariaLabel, accessibilityLabel: _phoneName, onOpenAutoFocus, onEscapeKeyDown, onInteractOutside, ref, ...props }: ContextMenuContentProps) {
  const layer = usePopperLayer();
  const M = useMenu();
  const anchored = useContext(Anchored);
  const side = sideProp ?? (anchored ? "bottom" : "right");
  const sideOffset = gap ?? (anchored ? 6 : 2);
  const kind = anchored ? "dropdown-menu" : "context-menu";
  const picture = usePicture();
  const strings = useContext(Overrides);
  const s = useStrings("context-menu", strings);
  const { "context-menu-content": contentClass } = contextMenu();
  // Radix's menu moves focus into the panel when it opens and offers no way to say no: its focus scope announces it first (a custom event on the
  // panel), so the app's `onOpenAutoFocus` hears that, and a prevented one stops it before Radix's own listener runs. A picture is always prevented.
  const opening = useRef<(e: Event) => void>(undefined);
  opening.current = (e) => {
    onOpenAutoFocus?.(e);
    if (picture) e.preventDefault();
  };
  const listen = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const heard = (e: Event) => {
      opening.current?.(e);
      if (e.defaultPrevented) e.stopImmediatePropagation();
    };
    node.addEventListener(AUTOFOCUS_ON_MOUNT, heard);
    return () => node.removeEventListener(AUTOFOCUS_ON_MOUNT, heard);
  }, []);
  return (
    <Portal>
      <M.Content
        ref={(node) => {
          const off = listen(node);
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
          return off;
        }}
        data-slot="context-menu-content"
        aria-label={ariaLabel ?? s("actions")}
        side={side}
        align={align}
        sideOffset={sideOffset}
        loop={loop}
        className={cn(contentClass, layer, className)}
        // The room Radix measured (a long menu scrolls inside it) and where the pop grows from (the trigger's side); a class cannot read either.
        style={{ maxHeight: `var(--radix-${kind}-content-available-height, 80vh)`, transformOrigin: `var(--radix-${kind}-content-transform-origin, top left)`, ...style }}
        // A picture is closed by neither Escape nor the page around it.
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (picture) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          onInteractOutside?.(e);
          if (picture) e.preventDefault();
        }}
        {...props}
      >
        {children}
      </M.Content>
    </Portal>
  );
}

export interface ContextMenuGroupProps extends ComponentProps<typeof ContextMenuPrimitive.Group> {
  /** A `ContextMenuLabel`, then the group's rows. */
  children?: ReactNode;
  className?: string;
}

/** A group of rows under one heading. */
export function ContextMenuGroup({ className, ...props }: ContextMenuGroupProps) {
  const M = useMenu();
  const { "context-menu-group": groupClass } = contextMenu();
  return <M.Group data-slot="context-menu-group" className={cn(groupClass, className)} {...props} />;
}

export interface ContextMenuLabelProps extends ComponentProps<typeof ContextMenuPrimitive.Label> {
  /** The heading. */
  children?: ReactNode;
  /** Lines the heading up with rows that have an icon. */
  inset?: boolean;
  className?: string;
}

/** A group's heading: small, bold and faint. Not a row: the keys skip it. */
export function ContextMenuLabel({ inset = false, className, ...props }: ContextMenuLabelProps) {
  const M = useMenu();
  const { "context-menu-label": labelClass } = contextMenu({ inset });
  return <M.Label data-slot="context-menu-label" data-inset={inset || undefined} className={cn(labelClass, className)} {...props} />;
}

/** What a row's children are: its leading icons and avatars, its words, a second line, and what trails. */
interface RowParts {
  /** No words: the children are drawn as they are. */
  plain: boolean;
  leading: ReactNode[];
  words: ReactNode[];
  description: ReactNode[];
  trailing: ReactNode[];
  /** The words as text, for type-ahead and the row's tooltip. */
  text: string;
}

/**
 * Children before the first words lead the row (an `<Icon>`, an `<Avatar>`); the words are the row's label; a `ContextMenuItemDescription` is its
 * second line; anything after (a `ContextMenuShortcut`) trails.
 */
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
  return { plain: false, leading: list.slice(0, first), words, description, trailing, text: words.join("") };
}

interface RowProps {
  parts: RowParts;
  iconClass: string;
  textClass: string;
  labelClass: string;
}

/** The row's inside: leading icons in their part, the stacked words, then what trails. */
function RowContent({ parts, iconClass, textClass, labelClass }: RowProps) {
  return (
    <>
      {/* What leads the row (an <Icon>, an <Avatar>) reads the icon part: an icon is sized by it, an avatar sizes its own. */}
      {parts.leading.length > 0 && <PartClasses.Provider value={{ icon: { slot: "context-menu-item-icon", className: iconClass } }}>{parts.leading}</PartClasses.Provider>}
      <span data-slot="context-menu-item-text" className={textClass}>
        <span data-slot="context-menu-item-label" className={labelClass}>
          {parts.words}
        </span>
        {parts.description}
      </span>
      {parts.trailing}
    </>
  );
}

export interface ContextMenuItemProps extends ComponentProps<typeof ContextMenuPrimitive.Item> {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. */
  children?: ReactNode;
  /** destructive is danger-coloured text over a danger wash: Delete, Leave. Never a pill. */
  variant?: ContextMenuItemVariant;
  /** Lines the words up with rows that have an icon. */
  inset?: boolean;
  /** Faded; the keys and type-ahead skip it, and a press does nothing. */
  disabled?: boolean;
  /** Called with the row's event when it is chosen (press, Enter or Space). `event.preventDefault()` keeps the menu open. */
  onSelect?: (event: Event) => void;
  /** The text type-ahead matches, when the words are not plain text. */
  textValue?: string;
  /** The row's tooltip. Default: its words, so a truncated label can still be read. */
  title?: string;
  /** The row's accessible name when it is more than its words: "Files, None". */
  "aria-label"?: string;
  /** The phone's row name; on the web it is `aria-label`. */
  accessibilityLabel?: string;
  className?: string;
}

/** A row: its icon or avatar, its words (one line, truncated), a second line and what trails. Choosing it closes the menu. */
export function ContextMenuItem({ variant = "default", inset = false, className, children, title, textValue, accessibilityLabel: _phoneName, ...props }: ContextMenuItemProps) {
  const M = useMenu();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first row below it only.
  const forced = useForcedState();
  const { "context-menu-item": itemClass, "context-menu-item-icon": iconClass, "context-menu-item-text": textClass, "context-menu-item-label": labelClass } = contextMenu({ variant, inset });
  const parts = splitRow(children);
  return (
    <M.Item
      data-slot="context-menu-item"
      data-variant={variant}
      data-inset={inset || undefined}
      data-af-press
      data-description={parts.description.length ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      title={title ?? (parts.text || undefined)}
      textValue={textValue ?? (parts.text || undefined)}
      className={cn(itemClass, className)}
      {...props}
    >
      {parts.plain ? children : <RowContent parts={parts} iconClass={iconClass} textClass={textClass} labelClass={labelClass} />}
    </M.Item>
  );
}

export interface ContextMenuItemDescriptionProps extends ComponentProps<"span"> {
  /** The second line: what the row will do. */
  children?: ReactNode;
  className?: string;
}

/** A row's second line, muted, under its words. */
export function ContextMenuItemDescription({ className, ...props }: ContextMenuItemDescriptionProps) {
  const { "context-menu-item-description": descriptionClass } = contextMenu();
  return <span data-slot="context-menu-item-description" className={cn(descriptionClass, className)} {...props} />;
}

/** The trailing check of a checkbox or radio row: a box that fills with the brand while the row is on. */
function Indicator({ iconClass, indicatorClass }: { iconClass: string; indicatorClass: string }) {
  const M = useMenu();
  return (
    <span aria-hidden data-slot="context-menu-item-indicator" className={indicatorClass}>
      <M.ItemIndicator>
        <PartClasses.Provider value={{ icon: { slot: "context-menu-item-indicator-icon", className: iconClass } }}>
          <Icon name="check" strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      </M.ItemIndicator>
    </span>
  );
}

export interface ContextMenuCheckboxItemProps extends Omit<ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>, "onSelect"> {
  /** On or off. A toggle's state belongs to the app: pass it with `onCheckedChange`. */
  checked?: boolean;
  /** Called with the value the choice moves the row to. */
  onCheckedChange?: (checked: boolean) => void;
  /** In order: an `<Icon>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. The check trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  /** Called when the row is chosen. `event.preventDefault()` keeps the menu open, as a toggle in a long list wants. */
  onSelect?: (event: Event) => void;
  textValue?: string;
  /** The row's accessible name when it is more than its words. */
  "aria-label"?: string;
  /** The phone's row name; on the web it is `aria-label`. */
  accessibilityLabel?: string;
  className?: string;
}

/** A toggle row: the words, and a trailing check that is filled while it is on. Role `menuitemcheckbox`. */
export function ContextMenuCheckboxItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: ContextMenuCheckboxItemProps) {
  const M = useMenu();
  const forced = useForcedState();
  const { "context-menu-checkbox-item": itemClass, "context-menu-item-icon": iconClass, "context-menu-item-text": textClass, "context-menu-item-label": labelClass, "context-menu-item-indicator": indicatorClass, "context-menu-item-indicator-icon": tickClass } = contextMenu({ inset });
  const parts = splitRow(children);
  return (
    <M.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset || undefined}
      data-af-press
      data-description={parts.description.length ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      title={parts.text || undefined}
      textValue={textValue ?? (parts.text || undefined)}
      className={cn(itemClass, className)}
      {...props}
    >
      {parts.plain ? children : <RowContent parts={parts} iconClass={iconClass} textClass={textClass} labelClass={labelClass} />}
      <Indicator iconClass={tickClass} indicatorClass={indicatorClass} />
    </M.CheckboxItem>
  );
}

export interface ContextMenuRadioGroupProps extends ComponentProps<typeof ContextMenuPrimitive.RadioGroup> {
  /** The chosen row's `value`. */
  value?: string;
  /** Called with the chosen row's `value`. */
  onValueChange?: (value: string) => void;
  /** A `ContextMenuLabel`, then the `ContextMenuRadioItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A one-of-many group: the rows are radio items, and the one whose `value` matches is on. */
export function ContextMenuRadioGroup({ className, ...props }: ContextMenuRadioGroupProps) {
  const M = useMenu();
  const { "context-menu-group": groupClass } = contextMenu();
  return <M.RadioGroup data-slot="context-menu-radio-group" className={cn(groupClass, className)} {...props} />;
}

export interface ContextMenuRadioItemProps extends Omit<ComponentProps<typeof ContextMenuPrimitive.RadioItem>, "onSelect"> {
  /** What choosing the row sets the group's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>`, the words, a `ContextMenuItemDescription`, a `ContextMenuShortcut`. The check trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  /** Called when the row is chosen. `event.preventDefault()` keeps the menu open. */
  onSelect?: (event: Event) => void;
  textValue?: string;
  /** The phone's row name; on the web the row's words name it. */
  accessibilityLabel?: string;
  className?: string;
}

/** A row of a `ContextMenuRadioGroup`: the words and a trailing check that is filled while it is the chosen one. Role `menuitemradio`. */
export function ContextMenuRadioItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: ContextMenuRadioItemProps) {
  const M = useMenu();
  const forced = useForcedState();
  const { "context-menu-radio-item": itemClass, "context-menu-item-icon": iconClass, "context-menu-item-text": textClass, "context-menu-item-label": labelClass, "context-menu-item-indicator": indicatorClass, "context-menu-item-indicator-icon": tickClass } = contextMenu({ inset });
  const parts = splitRow(children);
  return (
    <M.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset || undefined}
      data-af-press
      data-description={parts.description.length ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      title={parts.text || undefined}
      textValue={textValue ?? (parts.text || undefined)}
      className={cn(itemClass, className)}
      {...props}
    >
      {parts.plain ? children : <RowContent parts={parts} iconClass={iconClass} textClass={textClass} labelClass={labelClass} />}
      <Indicator iconClass={tickClass} indicatorClass={indicatorClass} />
    </M.RadioItem>
  );
}

export interface ContextMenuSeparatorProps extends ComponentProps<typeof ContextMenuPrimitive.Separator> {
  className?: string;
}

/** The hairline between two groups. */
export function ContextMenuSeparator({ className, ...props }: ContextMenuSeparatorProps) {
  const M = useMenu();
  const { "context-menu-separator": separatorClass } = contextMenu();
  return <M.Separator data-slot="context-menu-separator" className={cn(separatorClass, className)} {...props} />;
}

export interface ContextMenuShortcutProps extends ComponentProps<"span"> {
  /** What trails the words: a count (`3`), a word (`Mentions`), or a `<Kbd variant="bare">`. */
  children?: ReactNode;
  className?: string;
}

/** What trails a row's words, muted, on the same line: a count, a word or a key hint. It is for eyes: put `aria-keyshortcuts` on the row for assistive tech. */
export function ContextMenuShortcut({ className, ...props }: ContextMenuShortcutProps) {
  const { "context-menu-shortcut": shortcutClass } = contextMenu();
  return <span data-slot="context-menu-shortcut" className={cn(shortcutClass, className)} {...props} />;
}

export interface ContextMenuSubProps extends ComponentProps<typeof ContextMenuPrimitive.Sub> {
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close of the sub-menu: → and Enter on its trigger, ← and Esc inside, the pointer resting on it. */
  onOpenChange?: (open: boolean) => void;
  /** The `ContextMenuSubTrigger` and the `ContextMenuSubContent`. */
  children?: ReactNode;
}

/** A sub-menu: a row that opens another panel beside it. */
export function ContextMenuSub(props: ContextMenuSubProps) {
  const M = useMenu();
  return <M.Sub {...props} />;
}

export interface ContextMenuSubTriggerProps extends ComponentProps<typeof ContextMenuPrimitive.SubTrigger> {
  /** In order: an `<Icon>`, the words. The chevron trails them. */
  children?: ReactNode;
  inset?: boolean;
  disabled?: boolean;
  textValue?: string;
  /** The phone's row name; on the web the row's words name it. */
  accessibilityLabel?: string;
  className?: string;
}

/** The row that opens a sub-menu: its words and a chevron. → and Enter open it, ← closes it. */
export function ContextMenuSubTrigger({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: ContextMenuSubTriggerProps) {
  const M = useMenu();
  const forced = useForcedState();
  const { "context-menu-sub-trigger": itemClass, "context-menu-item-icon": iconClass, "context-menu-item-text": textClass, "context-menu-item-label": labelClass, "context-menu-sub-icon": chevronClass } = contextMenu({ inset });
  const parts = splitRow(children);
  return (
    <M.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset || undefined}
      data-af-press
      data-description={parts.description.length ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      title={parts.text || undefined}
      textValue={textValue ?? (parts.text || undefined)}
      className={cn(itemClass, className)}
      {...props}
    >
      {parts.plain ? children : <RowContent parts={parts} iconClass={iconClass} textClass={textClass} labelClass={labelClass} />}
      <PartClasses.Provider value={{ icon: { slot: "context-menu-sub-icon", className: chevronClass } }}>
        <Icon name="chevron-right" />
      </PartClasses.Provider>
    </M.SubTrigger>
  );
}

export interface ContextMenuSubContentProps extends ComponentProps<typeof ContextMenuPrimitive.SubContent> {
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
}

/** The sub-menu's panel: the same card, as wide as its rows, beside its trigger. */
export function ContextMenuSubContent({ className, children, onEscapeKeyDown, onInteractOutside, ...props }: ContextMenuSubContentProps) {
  const layer = usePopperLayer();
  const M = useMenu();
  const picture = usePicture();
  const { "context-menu-sub-content": contentClass } = contextMenu();
  return (
    <Portal>
      <M.SubContent
        data-slot="context-menu-sub-content"
        className={cn(contentClass, layer, className)}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          if (picture) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          onInteractOutside?.(e);
          if (picture) e.preventDefault();
        }}
        {...props}
      >
        {children}
      </M.SubContent>
    </Portal>
  );
}

export interface ContextMenuReactionsProps extends ComponentProps<"div"> {
  /** The `ContextMenuReaction`s, then a `ContextMenuReactionMore`. */
  children?: ReactNode;
  className?: string;
}

/**
 * The quick reactions above the rows: a group that spreads its buttons across the panel. ← and → move across them (right-to-left aware); ↑ from the
 * first row goes into it and ↓ from it to the first row, as the menu's own arrows do.
 */
export function ContextMenuReactions({ className, onKeyDown, ...props }: ContextMenuReactionsProps) {
  const strings = useContext(Overrides);
  const s = useStrings("context-menu", strings);
  const { "context-menu-reactions": reactionsClass } = contextMenu();
  const across = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey) return;
    const list = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([data-disabled])'));
    const at = list.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    e.preventDefault();
    e.stopPropagation();
    list[(at + ((e.key === "ArrowRight") !== rtl ? 1 : -1) + list.length) % list.length]?.focus();
  };
  return <div role="group" aria-label={s("quickReactions")} data-slot="context-menu-reactions" className={cn(reactionsClass, className)} onKeyDown={across} {...props} />;
}

export interface ContextMenuReactionProps extends Omit<ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>, "checked" | "onCheckedChange" | "onSelect" | "children"> {
  /** The emoji the button draws and names. */
  emoji: string;
  /** The reaction is the person's own: it is filled, and pressing it takes it back (the button says so: "Remove your 👍️"). */
  picked?: boolean;
  /** Called when the button is chosen: add or take back the reaction. The menu closes unless `event.preventDefault()` is called. */
  onSelect?: (event: Event) => void;
  disabled?: boolean;
  className?: string;
}

/** One quick reaction: a button that reads as a menu item (role `menuitemcheckbox`, checked while it is the person's own). */
export function ContextMenuReaction({ emoji, picked = false, className, ...props }: ContextMenuReactionProps) {
  const M = useMenu();
  const strings = useContext(Overrides);
  const s = useStrings("context-menu", strings);
  const forced = useForcedState();
  const { "context-menu-reaction": reactionClass, "context-menu-reaction-emoji": emojiClass } = contextMenu();
  return (
    <M.CheckboxItem
      data-slot="context-menu-reaction"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      checked={picked}
      aria-label={s(picked ? "unreact" : "react", { emoji })}
      className={cn(reactionClass, className)}
      {...props}
    >
      <span aria-hidden data-slot="context-menu-reaction-emoji" className={emojiClass}>
        {emoji}
      </span>
    </M.CheckboxItem>
  );
}

export interface ContextMenuReactionMoreProps extends Omit<ComponentProps<typeof ContextMenuPrimitive.Item>, "children" | "onSelect"> {
  /** Called when the + is chosen: open the app's own emoji picker and react through it. The kit draws none. */
  onSelect?: (event: Event) => void;
  disabled?: boolean;
  className?: string;
}

/** The + after the quick reactions: it asks the app for more. */
export function ContextMenuReactionMore({ className, ...props }: ContextMenuReactionMoreProps) {
  const M = useMenu();
  const strings = useContext(Overrides);
  const s = useStrings("context-menu", strings);
  const forced = useForcedState();
  const { "context-menu-reaction-more": moreClass, "context-menu-reaction-more-icon": iconClass } = contextMenu();
  return (
    <M.Item data-slot="context-menu-reaction-more" data-af-press data-af-force={forced ? FORCE[forced] : undefined} aria-label={s("more")} title={s("more")} className={cn(moreClass, className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: "context-menu-reaction-more-icon", className: iconClass } }}>
        <Icon name="smile-plus" />
      </PartClasses.Provider>
    </M.Item>
  );
}
