import { Children, isValidElement, useCallback, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import { defineVariants, menubarSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { Menubar as MenubarPrimitive } from "../../primitives/menubar";
import { inlinePortal } from "../../primitives/portal-mode";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { usePicture } from "../../lib/picture";
import { cn } from "../../lib/utils";
import { usePopperLayer } from "../../lib/layer";

export type MenubarSide = "top" | "bottom" | "left" | "right";
export type MenubarAlign = "start" | "center" | "end";
export type MenubarItemVariant = "default" | "destructive";

const menubar = defineVariants(menubarSpec, { merge: cn });

/** What Radix's focus scope dispatches on the panel as it mounts; a listener that prevents it keeps focus where it is. */
const AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(MenubarPrimitive.Portal);

export interface MenubarProps extends Omit<ComponentProps<typeof MenubarPrimitive.Root>, "ref"> {
  /** The open menu's `value`, when the app holds it (with `onValueChange`); empty is all closed. Left out, the bar holds its own, starting from `defaultValue`. */
  value?: string;
  /** Where an uncontrolled bar starts: the `value` of the menu that is open. */
  defaultValue?: string;
  /** Called with the `value` of the menu that opened, or "" when the open one closed: the pointer, ← and → moving across, a choice, Esc and a press outside. */
  onValueChange?: (value: string) => void;
  /** ← at the first menu goes to the last and → at the last to the first. Off, the keys stop at the ends. */
  loop?: boolean;
  /** The bar's accessible name. */
  "aria-label"?: string;
  /** The `MenubarMenu`s. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  /** Classes over the bar, merged over its own. */
  className?: string;
}

/**
 * A row of menus (File, Edit, View) that share one set of keys: ← and → move across the triggers (and, with a menu open, open the neighbour's),
 * ↓ and Enter open one, Esc closes it. Once one is open, the pointer moving over another opens that. Radix owns the behaviour; compose it from parts:
 *
 *   <Menubar aria-label="Application">
 *     <MenubarMenu value="file">
 *       <MenubarTrigger>File</MenubarTrigger>
 *       <MenubarContent>
 *         <MenubarItem onSelect={newChannel}>New channel<MenubarShortcut><Kbd keys="Mod+N" variant="bare" /></MenubarShortcut></MenubarItem>
 *         <MenubarSeparator />
 *         <MenubarItem onSelect={quit}>Quit</MenubarItem>
 *       </MenubarContent>
 *     </MenubarMenu>
 *   </Menubar>
 */
export function Menubar({ className, ref, ...props }: MenubarProps) {
  const { menubar: barClass } = menubar();
  return <MenubarPrimitive.Root data-slot="menubar" ref={ref} className={cn(barClass, className)} {...props} />;
}

export interface MenubarMenuProps {
  /** What names this menu in the bar's `value`. Default: its position. */
  value?: string;
  /** The `MenubarTrigger` and the `MenubarContent`. */
  children?: ReactNode;
}

/** One menu of the bar: its trigger and its panel. */
export function MenubarMenu(props: MenubarMenuProps) {
  return <MenubarPrimitive.Menu {...props} />;
}

export interface MenubarTriggerProps extends Omit<ComponentProps<typeof MenubarPrimitive.Trigger>, "ref"> {
  /** The menu's name: File, Edit. */
  children?: ReactNode;
  /** Draws the trigger on its one child instead of a button of its own. */
  asChild?: boolean;
  /** Does nothing when pressed, and the keys skip it. */
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
}

/** A menu's name in the bar: a menuitem that says it opens a menu (`aria-haspopup`) and whether it is open. */
export function MenubarTrigger({ className, ...props }: MenubarTriggerProps) {
  const forced = useForcedState();
  const { "menubar-trigger": triggerClass } = menubar();
  return <MenubarPrimitive.Trigger data-slot="menubar-trigger" data-af-press data-af-force={forced ? FORCE[forced] : undefined} className={cn(triggerClass, className)} {...props} />;
}

export interface MenubarPortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: the document's body). Ignored when the root draws overlays in place. */
  container?: HTMLElement | null;
}

/** Moves the panel to the end of the document, out of any overflow; drawn in place under `AntFabricRoot portal={false}`. `MenubarContent` draws its own. */
export function MenubarPortal({ children, container }: MenubarPortalProps) {
  return <Portal container={container ?? undefined}>{children}</Portal>;
}

export interface MenubarContentProps extends Omit<ComponentProps<typeof MenubarPrimitive.Content>, "ref"> {
  /** Which side of the trigger the panel hangs on. Where that side has no room and the other has more, it flips. */
  side?: MenubarSide;
  /** Which edge of the trigger the panel lines up with along that side (start is the reading start). `end` suits a trigger at the window's right edge. */
  align?: MenubarAlign;
  /** The gap between the trigger and the panel, in px. */
  sideOffset?: number;
  /** Moves the panel along its side, in px (Radix's default pulls it 4px back under its trigger). */
  alignOffset?: number;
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
export function MenubarContent({ side = "bottom", align = "start", sideOffset = 6, loop = true, className, style, children, accessibilityLabel: _phoneName, onOpenAutoFocus, onEscapeKeyDown, onInteractOutside, ref, ...props }: MenubarContentProps) {
  const layer = usePopperLayer();
  const picture = usePicture();
  const { "menubar-content": contentClass } = menubar();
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
      <MenubarPrimitive.Content
        ref={(node) => {
          const off = listen(node);
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
          return off;
        }}
        data-slot="menubar-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        loop={loop}
        className={cn(contentClass, layer, className)}
        // The room Radix measured (a long menu scrolls inside it) and where the pop grows from (the trigger's side); a class cannot read either.
        style={{ maxHeight: "var(--radix-menubar-content-available-height, 80vh)", transformOrigin: "var(--radix-menubar-content-transform-origin, top left)", ...style }}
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
      </MenubarPrimitive.Content>
    </Portal>
  );
}

export interface MenubarGroupProps extends ComponentProps<typeof MenubarPrimitive.Group> {
  /** A `MenubarLabel`, then the group's rows. */
  children?: ReactNode;
  className?: string;
}

/** A group of rows under one heading. */
export function MenubarGroup({ className, ...props }: MenubarGroupProps) {
  const { "menubar-group": groupClass } = menubar();
  return <MenubarPrimitive.Group data-slot="menubar-group" className={cn(groupClass, className)} {...props} />;
}

export interface MenubarLabelProps extends ComponentProps<typeof MenubarPrimitive.Label> {
  /** The heading. */
  children?: ReactNode;
  /** Lines the heading up with rows that have an icon. */
  inset?: boolean;
  className?: string;
}

/** A group's heading: small, bold and faint. Not a row: the keys skip it. */
export function MenubarLabel({ inset = false, className, ...props }: MenubarLabelProps) {
  const { "menubar-label": labelClass } = menubar({ inset });
  return <MenubarPrimitive.Label data-slot="menubar-label" data-inset={inset || undefined} className={cn(labelClass, className)} {...props} />;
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
 * Children before the first words lead the row (an `<Icon>`, an `<Avatar>`); the words are the row's label; a `MenubarItemDescription` is its
 * second line; anything after (a `MenubarShortcut`) trails.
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
    else if (isValidElement(c) && c.type === MenubarItemDescription) description.push(c);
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
      {parts.leading.length > 0 && <PartClasses.Provider value={{ icon: { slot: "menubar-item-icon", className: iconClass } }}>{parts.leading}</PartClasses.Provider>}
      <span data-slot="menubar-item-text" className={textClass}>
        <span data-slot="menubar-item-label" className={labelClass}>
          {parts.words}
        </span>
        {parts.description}
      </span>
      {parts.trailing}
    </>
  );
}

export interface MenubarItemProps extends ComponentProps<typeof MenubarPrimitive.Item> {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `MenubarItemDescription`, a `MenubarShortcut`. */
  children?: ReactNode;
  /** destructive is danger-coloured text over a danger wash: Delete, Leave. Never a pill. */
  variant?: MenubarItemVariant;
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
export function MenubarItem({ variant = "default", inset = false, className, children, title, textValue, accessibilityLabel: _phoneName, ...props }: MenubarItemProps) {
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first row below it only.
  const forced = useForcedState();
  const { "menubar-item": itemClass, "menubar-item-icon": iconClass, "menubar-item-text": textClass, "menubar-item-label": labelClass } = menubar({ variant, inset });
  const parts = splitRow(children);
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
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
    </MenubarPrimitive.Item>
  );
}

export interface MenubarItemDescriptionProps extends ComponentProps<"span"> {
  /** The second line: what the row will do. */
  children?: ReactNode;
  className?: string;
}

/** A row's second line, muted, under its words. */
export function MenubarItemDescription({ className, ...props }: MenubarItemDescriptionProps) {
  const { "menubar-item-description": descriptionClass } = menubar();
  return <span data-slot="menubar-item-description" className={cn(descriptionClass, className)} {...props} />;
}

/** The trailing check of a checkbox or radio row: a box that fills with the brand while the row is on. */
function Indicator({ iconClass, indicatorClass }: { iconClass: string; indicatorClass: string }) {
  return (
    <span aria-hidden data-slot="menubar-item-indicator" className={indicatorClass}>
      <MenubarPrimitive.ItemIndicator>
        <PartClasses.Provider value={{ icon: { slot: "menubar-item-indicator-icon", className: iconClass } }}>
          <Icon name="check" strokeWidth={t.size.stroke.tick} />
        </PartClasses.Provider>
      </MenubarPrimitive.ItemIndicator>
    </span>
  );
}

export interface MenubarCheckboxItemProps extends Omit<ComponentProps<typeof MenubarPrimitive.CheckboxItem>, "onSelect"> {
  /** On or off. A toggle's state belongs to the app: pass it with `onCheckedChange`. */
  checked?: boolean;
  /** Called with the value the choice moves the row to. */
  onCheckedChange?: (checked: boolean) => void;
  /** In order: an `<Icon>`, the words, a `MenubarItemDescription`, a `MenubarShortcut`. The check trails them. */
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
export function MenubarCheckboxItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: MenubarCheckboxItemProps) {
  const forced = useForcedState();
  const { "menubar-checkbox-item": itemClass, "menubar-item-icon": iconClass, "menubar-item-text": textClass, "menubar-item-label": labelClass, "menubar-item-indicator": indicatorClass, "menubar-item-indicator-icon": tickClass } = menubar({ inset });
  const parts = splitRow(children);
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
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
    </MenubarPrimitive.CheckboxItem>
  );
}

export interface MenubarRadioGroupProps extends ComponentProps<typeof MenubarPrimitive.RadioGroup> {
  /** The chosen row's `value`. */
  value?: string;
  /** Called with the chosen row's `value`. */
  onValueChange?: (value: string) => void;
  /** A `MenubarLabel`, then the `MenubarRadioItem`s. */
  children?: ReactNode;
  className?: string;
}

/** A one-of-many group: the rows are radio items, and the one whose `value` matches is on. */
export function MenubarRadioGroup({ className, ...props }: MenubarRadioGroupProps) {
  const { "menubar-group": groupClass } = menubar();
  return <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" className={cn(groupClass, className)} {...props} />;
}

export interface MenubarRadioItemProps extends Omit<ComponentProps<typeof MenubarPrimitive.RadioItem>, "onSelect"> {
  /** What choosing the row sets the group's `value` to. Never empty. */
  value: string;
  /** In order: an `<Icon>`, the words, a `MenubarItemDescription`, a `MenubarShortcut`. The check trails them. */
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

/** A row of a `MenubarRadioGroup`: the words and a trailing check that is filled while it is the chosen one. Role `menuitemradio`. */
export function MenubarRadioItem({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: MenubarRadioItemProps) {
  const forced = useForcedState();
  const { "menubar-radio-item": itemClass, "menubar-item-icon": iconClass, "menubar-item-text": textClass, "menubar-item-label": labelClass, "menubar-item-indicator": indicatorClass, "menubar-item-indicator-icon": tickClass } = menubar({ inset });
  const parts = splitRow(children);
  return (
    <MenubarPrimitive.RadioItem
      data-slot="menubar-radio-item"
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
    </MenubarPrimitive.RadioItem>
  );
}

export interface MenubarSeparatorProps extends ComponentProps<typeof MenubarPrimitive.Separator> {
  className?: string;
}

/** The hairline between two groups. */
export function MenubarSeparator({ className, ...props }: MenubarSeparatorProps) {
  const { "menubar-separator": separatorClass } = menubar();
  return <MenubarPrimitive.Separator data-slot="menubar-separator" className={cn(separatorClass, className)} {...props} />;
}

export interface MenubarShortcutProps extends ComponentProps<"span"> {
  /** What trails the words: a count (`3`), a word (`Mentions`), or a `<Kbd variant="bare">`. */
  children?: ReactNode;
  className?: string;
}

/** What trails a row's words, muted, on the same line: a count, a word or a key hint. It is for eyes: put `aria-keyshortcuts` on the row for assistive tech. */
export function MenubarShortcut({ className, ...props }: MenubarShortcutProps) {
  const { "menubar-shortcut": shortcutClass } = menubar();
  return <span data-slot="menubar-shortcut" className={cn(shortcutClass, className)} {...props} />;
}

export interface MenubarSubProps extends ComponentProps<typeof MenubarPrimitive.Sub> {
  open?: boolean;
  defaultOpen?: boolean;
  /** Every open and close of the sub-menu: → and Enter on its trigger, ← and Esc inside, the pointer resting on it. */
  onOpenChange?: (open: boolean) => void;
  /** The `MenubarSubTrigger` and the `MenubarSubContent`. */
  children?: ReactNode;
}

/** A sub-menu: a row that opens another panel beside it. */
export function MenubarSub(props: MenubarSubProps) {
  return <MenubarPrimitive.Sub {...props} />;
}

export interface MenubarSubTriggerProps extends ComponentProps<typeof MenubarPrimitive.SubTrigger> {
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
export function MenubarSubTrigger({ inset = false, className, children, textValue, accessibilityLabel: _phoneName, ...props }: MenubarSubTriggerProps) {
  const forced = useForcedState();
  const { "menubar-sub-trigger": itemClass, "menubar-item-icon": iconClass, "menubar-item-text": textClass, "menubar-item-label": labelClass, "menubar-sub-icon": chevronClass } = menubar({ inset });
  const parts = splitRow(children);
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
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
      <PartClasses.Provider value={{ icon: { slot: "menubar-sub-icon", className: chevronClass } }}>
        <Icon name="chevron-right" />
      </PartClasses.Provider>
    </MenubarPrimitive.SubTrigger>
  );
}

export interface MenubarSubContentProps extends ComponentProps<typeof MenubarPrimitive.SubContent> {
  children?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
}

/** The sub-menu's panel: the same card, as wide as its rows, beside its trigger. */
export function MenubarSubContent({ className, children, onEscapeKeyDown, onInteractOutside, ...props }: MenubarSubContentProps) {
  const layer = usePopperLayer();
  const picture = usePicture();
  const { "menubar-sub-content": contentClass } = menubar();
  return (
    <Portal>
      <MenubarPrimitive.SubContent
        data-slot="menubar-sub-content"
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
      </MenubarPrimitive.SubContent>
    </Portal>
  );
}
