import { Children, isValidElement, useCallback, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import { defineVariants, dropdownMenuSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { DropdownMenu as DropdownMenuPrimitive } from "../../primitives/dropdown-menu";
import { inlinePortal } from "../../primitives/portal-mode";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { usePicture } from "../../lib/picture";
import { cn } from "../../lib/utils";
import { usePopperLayer } from "../../lib/layer";

export type DropdownMenuSide = "top" | "bottom" | "left" | "right";
export type DropdownMenuAlign = "start" | "center" | "end";
export type DropdownMenuItemVariant = "default" | "destructive";

const dropdownMenu = defineVariants(dropdownMenuSpec, { merge: cn });

/** What Radix's focus scope dispatches on the panel as it mounts; a listener that prevents it keeps focus where it is. */
const AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(DropdownMenuPrimitive.Portal);

export interface DropdownMenuProps extends ComponentProps<typeof DropdownMenuPrimitive.Root> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the menu holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled menu starts. */
  defaultOpen?: boolean;
  /** Every open and close: the trigger, a choice, Esc and a press outside. */
  onOpenChange?: (open: boolean) => void;
  /** While it is open the rest of the page is out of reach (no presses, hidden from a screen reader). Turn it off for a menu that sits beside live content. */
  modal?: boolean;
  /** The trigger and the content. */
  children?: ReactNode;
}

/**
 * A panel of rows a control opens: actions, toggles, a one-of-many choice and sub-menus. It floats above the page whatever its overflow, flips to
 * the other side where there is no room, and gives focus back to the trigger. Radix owns the behaviour: ↑ ↓ Home End and type-ahead between
 * rows, → into a sub-menu and ← out, Enter and Space choose, Esc closes. Compose it from its parts:
 *
 *   <DropdownMenu>
 *     <DropdownMenuTrigger asChild><Button size="icon" variant="ghost" aria-label="More actions"><Icon name="ellipsis-vertical" /></Button></DropdownMenuTrigger>
 *     <DropdownMenuContent aria-label="Channel actions">
 *       <DropdownMenuItem onSelect={copyLink}><Icon name="link" />Copy link<DropdownMenuShortcut><Kbd keys="Mod+L" variant="bare" /></DropdownMenuShortcut></DropdownMenuItem>
 *       <DropdownMenuSeparator />
 *       <DropdownMenuItem variant="destructive" onSelect={leave}><Icon name="log-out" />Leave channel</DropdownMenuItem>
 *     </DropdownMenuContent>
 *   </DropdownMenu>
 */
export function DropdownMenu({ modal = true, ...props }: DropdownMenuProps) {
  // A picture (a catalogue page drawing many open menus) takes nothing from the page around it.
  const picture = usePicture();
  return <DropdownMenuPrimitive.Root modal={picture ? false : modal} {...props} />;
}

export interface DropdownMenuTriggerProps extends ComponentProps<typeof DropdownMenuPrimitive.Trigger> {
  /** Draws the trigger on its one child (a Button, an icon Button) instead of a button of its own: the menu button. */
  asChild?: boolean;
  /** Does nothing when pressed; the menu cannot be opened. */
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}

/** The control that opens the menu. It says it opens a menu (`aria-haspopup`), whether it is open and which one (`aria-controls`). Enter, Space and ↓ open it from the keyboard. */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

export interface DropdownMenuPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the panel to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `DropdownMenuContent` draws its own. */
export function DropdownMenuPortal({ children, container }: DropdownMenuPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface DropdownMenuContentProps extends Omit<ComponentProps<typeof DropdownMenuPrimitive.Content>, "ref"> {
  /** Which side of the trigger the panel hangs on. Where that side has no room and the other has more, it flips. */
  side?: DropdownMenuSide;
  /** Which edge of the trigger the panel lines up with along that side (start is the reading start). `end` suits a trigger at the window's right edge. */
  align?: DropdownMenuAlign;
  /** The gap between the trigger and the panel, in px. */
  sideOffset?: number;
  /** ↑ from the first row goes to the last and ↓ from the last to the first, as 1.2's menu did. Off, the keys stop at the ends. */
  loop?: boolean;
  /** The panel's accessible name. Default: the trigger's. */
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
  /** Classes over the panel, merged over its own: a width (`w-48`, the default is `w-60`). */
  className?: string;
}

/**
 * The panel, in a portal (in place under `AntFabricRoot portal={false}`): the card, 240px wide, popping in from the trigger, scrolling inside the
 * room there is. Focus moves in when it opens and back to the trigger when it closes; Esc and a press outside close it, the top layer first.
 */
export function DropdownMenuContent({ side = "bottom", align = "start", sideOffset = 6, loop = true, className, style, children, accessibilityLabel: _phoneName, onOpenAutoFocus, onEscapeKeyDown, onInteractOutside, ref, ...props }: DropdownMenuContentProps) {
  const layer = usePopperLayer();
  const picture = usePicture();
  const { "dropdown-menu-content": contentClass } = dropdownMenu();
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
      <DropdownMenuPrimitive.Content
        ref={(node) => {
          const off = listen(node);
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
          return off;
        }}
        data-slot="dropdown-menu-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        loop={loop}
        className={cn(contentClass, layer, className)}
        // The room Radix measured (a long menu scrolls inside it) and where the pop grows from (the trigger's side); a class cannot read either.
        style={{ maxHeight: "var(--radix-dropdown-menu-content-available-height, 80vh)", transformOrigin: "var(--radix-dropdown-menu-content-transform-origin, top right)", ...style }}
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
      </DropdownMenuPrimitive.Content>
    </Portal>
  );
}

export interface DropdownMenuGroupProps extends ComponentProps<typeof DropdownMenuPrimitive.Group> {
  /** A `DropdownMenuLabel`, then the group's rows. */
  children?: ReactNode;
  className?: string;
}

/** A group of rows under one heading. */
export function DropdownMenuGroup({ className, ...props }: DropdownMenuGroupProps) {
  const { "dropdown-menu-group": groupClass } = dropdownMenu();
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" className={cn(groupClass, className)} {...props} />;
}

export interface DropdownMenuLabelProps extends ComponentProps<typeof DropdownMenuPrimitive.Label> {
  /** The heading. */
  children?: ReactNode;
  /** Lines the heading up with rows that have an icon. */
  inset?: boolean;
  className?: string;
}

/** A group's heading: small, bold and faint. Not a row: the keys skip it. */
export function DropdownMenuLabel({ inset = false, className, ...props }: DropdownMenuLabelProps) {
  const { "dropdown-menu-label": labelClass } = dropdownMenu({ inset });
  return <DropdownMenuPrimitive.Label data-slot="dropdown-menu-label" data-inset={inset || undefined} className={cn(labelClass, className)} {...props} />;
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
 * Children before the first words lead the row (an `<Icon>`, an `<Avatar>`); the words are the row's label; a `DropdownMenuItemDescription` is its
 * second line; anything after (a `DropdownMenuShortcut`) trails.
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
    else if (isValidElement(c) && c.type === DropdownMenuItemDescription) description.push(c);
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
      {parts.leading.length > 0 && <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-item-icon", className: iconClass } }}>{parts.leading}</PartClasses.Provider>}
      <span data-slot="dropdown-menu-item-text" className={textClass}>
        <span data-slot="dropdown-menu-item-label" className={labelClass}>
          {parts.words}
        </span>
        {parts.description}
      </span>
      {parts.trailing}
    </>
  );
}

export interface DropdownMenuItemProps extends ComponentProps<typeof DropdownMenuPrimitive.Item> {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. */
  children?: ReactNode;
  /** destructive is danger-coloured text over a danger wash: Delete, Leave. Never a pill. */
  variant?: DropdownMenuItemVariant;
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
export function DropdownMenuItem({ variant = "default", inset = false, className, children, title, textValue, accessibilityLabel: _phoneName, ...props }: DropdownMenuItemProps) {
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first row below it only.
  const forced = useForcedState();
  const { "dropdown-menu-item": itemClass, "dropdown-menu-item-icon": iconClass, "dropdown-menu-item-text": textClass, "dropdown-menu-item-label": labelClass } = dropdownMenu({ variant, inset });
  const parts = splitRow(children);
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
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
    </DropdownMenuPrimitive.Item>
  );
}

export interface DropdownMenuItemDescriptionProps extends ComponentProps<"span"> {
  /** The second line: what the row will do. */
  children?: ReactNode;
  className?: string;
}

/** A row's second line, muted, under its words. */
export function DropdownMenuItemDescription({ className, ...props }: DropdownMenuItemDescriptionProps) {
  const { "dropdown-menu-item-description": descriptionClass } = dropdownMenu();
  return <span data-slot="dropdown-menu-item-description" className={cn(descriptionClass, className)} {...props} />;
}

/** The trailing check of a checkbox or radio row: a box that fills with the brand while the row is on. */
function Indicator({ iconClass, indicatorClass }: { iconClass: string; indicatorClass: string }) {
  return (
    <span aria-hidden data-slot="dropdown-menu-item-indicator" className={indicatorClass}>
      <DropdownMenuPrimitive.ItemIndicator>
        <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-item-indicator-icon", className: iconClass } }}>
          <Icon name="check" strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
  );
}

export interface DropdownMenuCheckboxItemProps extends Omit<ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>, "onSelect"> {
  /** On or off. A toggle's state belongs to the app: pass it with `onCheckedChange`. */
  checked?: boolean;
  /** Called with the value the choice moves the row to. */
  onCheckedChange?: (checked: boolean) => void;
  /** In order: an `<Icon>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. The check trails them. */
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
export function DropdownMenuCheckboxItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: DropdownMenuCheckboxItemProps) {
  const forced = useForcedState();
  const { "dropdown-menu-checkbox-item": itemClass, "dropdown-menu-item-icon": iconClass, "dropdown-menu-item-text": textClass, "dropdown-menu-item-label": labelClass, "dropdown-menu-item-indicator": indicatorClass, "dropdown-menu-item-indicator-icon": tickClass } = dropdownMenu({ inset });
  const parts = splitRow(children);
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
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
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

export interface DropdownMenuRadioGroupProps extends ComponentProps<typeof DropdownMenuPrimitive.RadioGroup> {
  /** The chosen row's `value`. */
  value?: string;
  /** Called with the chosen row's `value`. */
  onValueChange?: (value: string) => void;
  /** A `DropdownMenuLabel`, then the `DropdownMenuRadioItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A one-of-many group: the rows are radio items, and the one whose `value` matches is on. */
export function DropdownMenuRadioGroup({ className, ...props }: DropdownMenuRadioGroupProps) {
  const { "dropdown-menu-group": groupClass } = dropdownMenu();
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" className={cn(groupClass, className)} {...props} />;
}

export interface DropdownMenuRadioItemProps extends Omit<ComponentProps<typeof DropdownMenuPrimitive.RadioItem>, "onSelect"> {
  /** What choosing the row sets the group's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>`, the words, a `DropdownMenuItemDescription`, a `DropdownMenuShortcut`. The check trails them. */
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

/** A row of a `DropdownMenuRadioGroup`: the words and a trailing check that is filled while it is the chosen one. Role `menuitemradio`. */
export function DropdownMenuRadioItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: DropdownMenuRadioItemProps) {
  const forced = useForcedState();
  const { "dropdown-menu-radio-item": itemClass, "dropdown-menu-item-icon": iconClass, "dropdown-menu-item-text": textClass, "dropdown-menu-item-label": labelClass, "dropdown-menu-item-indicator": indicatorClass, "dropdown-menu-item-indicator-icon": tickClass } = dropdownMenu({ inset });
  const parts = splitRow(children);
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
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
    </DropdownMenuPrimitive.RadioItem>
  );
}

export interface DropdownMenuSeparatorProps extends ComponentProps<typeof DropdownMenuPrimitive.Separator> {
  className?: string;
}

/** The hairline between two groups. */
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  const { "dropdown-menu-separator": separatorClass } = dropdownMenu();
  return <DropdownMenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn(separatorClass, className)} {...props} />;
}

export interface DropdownMenuShortcutProps extends ComponentProps<"span"> {
  /** What trails the words: a count (`3`), a word (`Mentions`), or a `<Kbd variant="bare">`. */
  children?: ReactNode;
  className?: string;
}

/** What trails a row's words, muted, on the same line: a count, a word or a key hint. It is for eyes: put `aria-keyshortcuts` on the row for assistive tech. */
export function DropdownMenuShortcut({ className, ...props }: DropdownMenuShortcutProps) {
  const { "dropdown-menu-shortcut": shortcutClass } = dropdownMenu();
  return <span data-slot="dropdown-menu-shortcut" className={cn(shortcutClass, className)} {...props} />;
}

export interface DropdownMenuSubProps extends ComponentProps<typeof DropdownMenuPrimitive.Sub> {
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close of the sub-menu: → and Enter on its trigger, ← and Esc inside, the pointer resting on it. */
  onOpenChange?: (open: boolean) => void;
  /** The `DropdownMenuSubTrigger` and the `DropdownMenuSubContent`. */
  children?: ReactNode;
}

/** A sub-menu: a row that opens another panel beside it. */
export function DropdownMenuSub(props: DropdownMenuSubProps) {
  return <DropdownMenuPrimitive.Sub {...props} />;
}

export interface DropdownMenuSubTriggerProps extends ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> {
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
export function DropdownMenuSubTrigger({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: DropdownMenuSubTriggerProps) {
  const forced = useForcedState();
  const { "dropdown-menu-sub-trigger": itemClass, "dropdown-menu-item-icon": iconClass, "dropdown-menu-item-text": textClass, "dropdown-menu-item-label": labelClass, "dropdown-menu-sub-icon": chevronClass } = dropdownMenu({ inset });
  const parts = splitRow(children);
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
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
      <PartClasses.Provider value={{ icon: { slot: "dropdown-menu-sub-icon", className: chevronClass } }}>
        <Icon name="chevron-right" />
      </PartClasses.Provider>
    </DropdownMenuPrimitive.SubTrigger>
  );
}

export interface DropdownMenuSubContentProps extends ComponentProps<typeof DropdownMenuPrimitive.SubContent> {
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
}

/** The sub-menu's panel: the same card, as wide as its rows, beside its trigger. */
export function DropdownMenuSubContent({ className, children, onEscapeKeyDown, onInteractOutside, ...props }: DropdownMenuSubContentProps) {
  const layer = usePopperLayer();
  const picture = usePicture();
  const { "dropdown-menu-sub-content": contentClass } = dropdownMenu();
  return (
    <Portal>
      <DropdownMenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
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
      </DropdownMenuPrimitive.SubContent>
    </Portal>
  );
}
