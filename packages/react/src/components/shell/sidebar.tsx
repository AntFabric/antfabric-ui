import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from "react";
import { defineVariants, sidebarSpec, useControllable, useDirection, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";
import { Slot } from "../../primitives/slot";
import { Button } from "../actions/button";
import { Badge } from "../display/badge";

const sidebar = defineVariants(sidebarSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:` and `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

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

/** Whether the header's pointer or focus is over it: the group's actions are drawn transparent until it is. */
const HeaderContext = createContext<{ revealed: boolean }>({ revealed: true });

/** Whether the row is in a `SidebarMenu`: only then is it a list item to a screen reader. */
const MenuContext = createContext(false);

/** Whether the row hangs off a guide line (a `SidebarMenu` with `tree`, or a `SidebarMenuSub`): then it draws its elbow. */
const TreeContext = createContext(false);

/** What a row decided, which its button, action and nested rows read. */
const RowContext = createContext<{ shown: boolean }>({ shown: true });

/** What a button decided, which the words and marks inside it read: the name's weight and ink follow `isActive`, `unread` and `muted`. */
interface ButtonState {
  isActive: boolean;
  unread: boolean;
  muted: boolean;
}
const ButtonContext = createContext<ButtonState>({ isActive: false, unread: false, muted: false });

/** Sets one ref or both of two. */
function setRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}

/**
 * The darker branch of a guide line, from its top down to the elbow of the row that holds the open one (`aria-current`), which the spec cannot
 * know: measured after each draw from where that row sits in its list. Nothing before the page is up, and nothing when no row is open.
 */
function useBranch<T extends HTMLElement>(on: boolean) {
  const list = useRef<T | null>(null);
  const [reach, setReach] = useState<number | null>(null);
  useEffect(() => {
    const el = list.current;
    let at = on ? (el?.querySelector<HTMLElement>('[aria-current="page"]') ?? null) : null;
    while (at && at.parentElement !== el) at = at.parentElement;
    // The line starts 8 above the list and the row's elbow 1 above the row: the branch runs to just inside the elbow's top.
    const next = at ? at.offsetTop + 8 : null;
    setReach((was) => (was === next ? was : next));
  });
  return { list, reach };
}

export interface SidebarProps extends ComponentProps<"div"> {
  /** The groups, one under another. */
  children?: ReactNode;
  className?: string;
  /** Built-in text for the whole sidebar: its groups' and rows' tooltips and names. */
  strings?: Partial<KitStrings["sidebar"]>;
}

/** The sidebar's column: one `SidebarGroup` under another. */
export function Sidebar({ className, children, strings, ...props }: SidebarProps) {
  const { sidebar: rootClass } = sidebar();
  return (
    <StringsContext.Provider value={strings}>
      <div data-slot="sidebar" {...props} className={cn(rootClass, className)}>
        {children}
      </div>
    </StringsContext.Provider>
  );
}

export interface SidebarHeaderProps extends ComponentProps<"div"> {
  /** What sits above the groups: a `SearchField`, a New message row (a `SidebarMenuButton`). */
  children?: ReactNode;
  className?: string;
}

/** The rows above the groups: a search field, a New message row. Web and desktop. */
export function SidebarHeader({ className, children, ...props }: SidebarHeaderProps) {
  const { "sidebar-header": headerClass } = sidebar();
  return (
    <div data-slot="sidebar-header" {...props} className={cn(headerClass, className)}>
      {children}
    </div>
  );
}

export interface SidebarFooterProps extends ComponentProps<"div"> {
  /** What sits below the groups: an Add channels row (a `SidebarMenuButton`). */
  children?: ReactNode;
  className?: string;
}

/** The rows below the groups: an Add channels row. Web and desktop. */
export function SidebarFooter({ className, children, ...props }: SidebarFooterProps) {
  const { "sidebar-footer": footerClass } = sidebar();
  return (
    <div data-slot="sidebar-footer" {...props} className={cn(footerClass, className)}>
      {children}
    </div>
  );
}

export interface SidebarGroupProps extends ComponentProps<"div"> {
  /** A `SidebarGroupHeader` and a `SidebarGroupContent`. */
  children?: ReactNode;
  /** The group's name: what `role="group"` is called, and what its label's tooltip, unread count and hint say. */
  label?: string;
  /** A hairline above the group, parting it from the one before. Off for the first group. */
  divided?: boolean;
  /** Whether the group's rows are shown. Left out, the group keeps its own state. */
  expanded?: boolean;
  /** The group was opened or closed: the label was pressed. */
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

/** A collapsible section of the sidebar: a header over its rows. Its label folds it. */
export function SidebarGroup({ label = "", divided = false, expanded, onExpandedChange, className, children, ...props }: SidebarGroupProps) {
  const [isOpen = true, setExpanded] = useControllable(expanded, onExpandedChange);
  const classes = sidebar({ divided });
  const { "sidebar-group": sidebarGroupClass } = classes;
  return (
    <GroupContext.Provider value={{ expanded: isOpen, setExpanded, label }}>
      <div data-slot="sidebar-group" role="group" aria-label={label || undefined} data-state={isOpen ? "open" : "closed"} {...props} className={cn(sidebarGroupClass, className)}>
        {children}
      </div>
    </GroupContext.Provider>
  );
}

export interface SidebarGroupHeaderProps extends ComponentProps<"div"> {
  /** A `SidebarGroupLabel`, then a `SidebarGroupAction`. */
  children?: ReactNode;
  className?: string;
}

/** The row of the group's label and its actions. The actions are drawn transparent until the pointer is over it or focus is in it. */
export function SidebarGroupHeader({ className, children, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props }: SidebarGroupHeaderProps) {
  const [hover, setHover] = useState(false);
  const [within, setWithin] = useState(false);
  const { "sidebar-group-header": headerClass } = sidebar();
  return (
    <HeaderContext.Provider value={{ revealed: hover || within }}>
      <div
        data-slot="sidebar-group-header"
        {...props}
        onPointerEnter={(e) => (setHover(true), onPointerEnter?.(e))}
        onPointerLeave={(e) => (setHover(false), onPointerLeave?.(e))}
        onFocus={(e) => (setWithin(true), onFocus?.(e))}
        onBlur={(e) => (!e.currentTarget.contains(e.relatedTarget as Node | null) && setWithin(false), onBlur?.(e))}
        className={cn(headerClass, className)}
      >
        {children}
      </div>
    </HeaderContext.Provider>
  );
}

export interface SidebarGroupLabelProps extends ComponentProps<"button"> {
  /** The group's name, as words. */
  children?: ReactNode;
  /** A mark before the words, in the group's accent (a star for Starred). */
  icon?: IconName;
  /** Unread across the group's rows. Drawn only while the group is collapsed. */
  unread?: number;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  /** Built-in text (the tooltip and the unread names) for this instance. */
  strings?: Partial<KitStrings["sidebar"]>;
}

/** The group's disclosure toggle: an optional mark, the words, the unread count while the group is collapsed, and the chevron at its end. Pressing it opens or closes the group. */
export function SidebarGroupLabel({ icon, unread = 0, className, children, onClick, onKeyDown, strings: own, ...props }: SidebarGroupLabelProps) {
  const strings = useSidebarStrings(own);
  const s = useStrings("sidebar", strings);
  const dir = useDirection();
  const group = useContext(GroupContext);
  const forced = useForcedState();
  const shut = !group.expanded;
  const label = group.label;
  const classes = sidebar({ expanded: group.expanded });
  const { "sidebar-group-label": sidebarGroupLabelClass, "sidebar-group-chevron": sidebarGroupChevronClass, "sidebar-group-icon": sidebarGroupIconClass, "sidebar-group-text": sidebarGroupTextClass, "sidebar-menu-badge": sidebarMenuBadgeClass } = classes;
  return (
    <button
      type="button"
      data-slot="sidebar-group-label"
      data-state={group.expanded ? "open" : "closed"}
      data-af-force={forced ? FORCE[forced] : undefined}
      aria-expanded={group.expanded}
      aria-label={label ? (shut && unread > 0 ? s("withUnread", { label, count: unread }) : label) : undefined}
      title={label ? (shut ? s("expand", { label }) : s("collapse", { label })) : undefined}
      {...props}
      onClick={(event) => (onClick?.(event), group.setExpanded(shut))}
      // The tree convention: the arrow toward the start closes the group, the one toward the end opens it (swapped in right-to-left).
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const closing = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        const opening = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        if ((event.key === closing && group.expanded) || (event.key === opening && !group.expanded)) {
          event.preventDefault();
          group.setExpanded(!group.expanded);
        }
      }}
      className={cn(sidebarGroupLabelClass, className)}
    >
      {icon ? (
        <PartClasses.Provider value={{ icon: { slot: "sidebar-group-icon", className: sidebarGroupIconClass } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
      ) : null}
      <span data-slot="sidebar-group-text" className={sidebarGroupTextClass}>
        {children}
      </span>
      {shut && unread > 0 && <Badge data-slot="sidebar-menu-badge" count={unread} label={s("unreadIn", { label })} className={sidebarMenuBadgeClass} />}
      {/* At the end, lined up with the rows' counts: it points down while open and turns toward the start as the group closes. */}
      <PartClasses.Provider value={{ icon: { slot: "sidebar-group-chevron", className: sidebarGroupChevronClass } }}>
        <Icon name="chevron-down" />
      </PartClasses.Provider>
    </button>
  );
}

export interface SidebarGroupActionProps extends ComponentProps<"div"> {
  /** The group's buttons: a + and a ⋯, each an icon `Button`. */
  children?: ReactNode;
  /** Draw the actions transparent until the header is hovered or holds focus (opacity, so revealing never reflows). Off, they are always there. */
  showOnHover?: boolean;
  className?: string;
}

/** The group's trailing buttons. Each is drawn only when it does something, so a group with no actions leaves this out. */
export function SidebarGroupAction({ showOnHover = false, className, children, ...props }: SidebarGroupActionProps) {
  const { revealed } = useContext(HeaderContext);
  const { "sidebar-group-action": actionClass } = sidebar({ showOnHover: showOnHover && !revealed });
  return (
    <div data-slot="sidebar-group-action" {...props} className={cn(actionClass, className)}>
      {children}
    </div>
  );
}

export interface SidebarGroupContentProps extends ComponentProps<"div"> {
  /** A `SidebarMenu`, or a `SidebarGroupEmpty`. */
  children?: ReactNode;
  /** While the group is collapsed, still draw the children: for a group that keeps only the open row (`SidebarSection` does). Left out, a collapsed group hides its content. */
  peek?: boolean;
  className?: string;
}

/** The room a group's rows sit in. */
export function SidebarGroupContent({ peek = false, className, children, ...props }: SidebarGroupContentProps) {
  const { expanded } = useContext(GroupContext);
  const { "sidebar-group-content": contentClass } = sidebar();
  return (
    <div data-slot="sidebar-group-content" data-state={expanded ? "open" : "closed"} hidden={!expanded && !peek} {...props} className={cn(contentClass, className)}>
      {children}
    </div>
  );
}

export interface SidebarGroupEmptyProps extends ComponentProps<"span"> {
  /** What the group says when it has no rows ("Star a channel to keep it here"). */
  children?: ReactNode;
  className?: string;
}

/** The line a group with no rows says. */
export function SidebarGroupEmpty({ className, children, ...props }: SidebarGroupEmptyProps) {
  const { "sidebar-group-empty": emptyClass } = sidebar();
  return (
    <span data-slot="sidebar-group-empty" {...props} className={cn(emptyClass, className)}>
      {children}
    </span>
  );
}

export interface SidebarMenuProps extends ComponentProps<"div"> {
  /** The rows: `SidebarMenuItem`s. */
  children?: ReactNode;
  /** Hang the rows off a guide line, a rounded elbow into each, 24 in (as a `SidebarMenuSub`'s): a list of channels under its heading. */
  tree?: boolean;
  className?: string;
}

/** The list of rows. ArrowUp and ArrowDown (and Home and End) move focus between its buttons, nested ones included; every button also stays in the tab order. */
export function SidebarMenu({ tree = false, className, children, ref, onKeyDown, ...props }: SidebarMenuProps) {
  const keys = useRovingKeys<HTMLDivElement>({ items: '[data-slot="sidebar-menu-button"], [data-slot="sidebar-menu-sub-button"]', orientation: "vertical", loop: false });
  const branch = useBranch<HTMLDivElement>(tree);
  const { "sidebar-menu": menuClass, "sidebar-tree-line": lineClass, "sidebar-tree-branch": branchClass } = sidebar({ tree });
  return (
    <div
      ref={setRefs(keys.ref, branch.list, ref)}
      role="list"
      data-slot="sidebar-menu"
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && event.target instanceof HTMLElement && event.target.matches('[data-slot="sidebar-menu-button"], [data-slot="sidebar-menu-sub-button"]')) keys.onKeyDown(event);
      }}
      className={cn(menuClass, className)}
    >
      {tree ? <span aria-hidden data-slot="sidebar-tree-line" className={lineClass} /> : null}
      {tree && branch.reach !== null ? <span aria-hidden data-slot="sidebar-tree-branch" className={branchClass} style={{ height: branch.reach }} /> : null}
      <MenuContext.Provider value>
        <TreeContext.Provider value={tree}>{children}</TreeContext.Provider>
      </MenuContext.Provider>
    </div>
  );
}

export interface SidebarMenuItemProps extends ComponentProps<"div"> {
  /** The row's parts: a `SidebarMenuButton`, a `SidebarMenuAction`, a `SidebarMenuSub`. */
  children?: ReactNode;
  /** The row's options were asked for: the context menu was opened on it, or Shift+F10 or the Menu key was pressed on it. The app opens its menu (Move to…, Mute, Leave) from it. */
  onMenu?: () => void;
  /** A card around the row and what is nested under it: the project that holds the open conversation. */
  framed?: boolean;
  className?: string;
}

/** One row's box. It knows when the pointer is over the row or focus is in it, so its `SidebarMenuAction` can show; and it asks for the row's menu on a right click or Shift+F10. */
export function SidebarMenuItem({ onMenu, framed = false, className, children, onPointerEnter, onPointerLeave, onFocus, onBlur, onContextMenu, onKeyDown, ...props }: SidebarMenuItemProps) {
  const [over, setOver] = useState(false);
  const [within, setWithin] = useState(false);
  const { "sidebar-menu-item": itemClass, "sidebar-tree-elbow": elbowClass } = sidebar({ framed });
  const inMenu = useContext(MenuContext);
  const inTree = useContext(TreeContext);
  const asked = (e: KeyboardEvent) => {
    if (!onMenu || !(e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))) return;
    e.preventDefault();
    onMenu();
  };
  return (
    <RowContext.Provider value={{ shown: over || within }}>
      <div
        role={inMenu ? "listitem" : undefined}
        data-slot="sidebar-menu-item"
        {...props}
        onPointerEnter={(e) => (setOver(true), onPointerEnter?.(e))}
        onPointerLeave={(e) => (setOver(false), onPointerLeave?.(e))}
        onFocus={(e) => (setWithin(true), onFocus?.(e))}
        onBlur={(e) => (!e.currentTarget.contains(e.relatedTarget as Node | null) && setWithin(false), onBlur?.(e))}
        onContextMenu={(e) => {
          onContextMenu?.(e);
          if (!onMenu) return;
          e.preventDefault();
          onMenu();
        }}
        onKeyDown={(e) => (onKeyDown?.(e), asked(e))}
        className={cn(itemClass, className)}
      >
        {inTree ? <span aria-hidden data-slot="sidebar-tree-elbow" className={elbowClass} /> : null}
        <TreeContext.Provider value={false}>{children}</TreeContext.Provider>
      </div>
    </RowContext.Provider>
  );
}

export type SidebarMenuButtonSize = "default" | "lg";

export interface SidebarMenuButtonProps extends ComponentProps<"button"> {
  /** What the row holds: a face (an `Avatar`), the `SidebarMenuLabel`, small glyphs after it (an `<Icon>` is the faint meta glyph) and a `SidebarMenuBadge`. With `asChild`, the one link that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (`<SidebarMenuButton asChild><a href="…">…</a></SidebarMenuButton>`), so the whole row is that link. */
  asChild?: boolean;
  /** A one-character text mark before the name ("#" for a channel), not read. */
  glyph?: string;
  /** A leading icon, not read ("lock", "users"). */
  icon?: IconName;
  /** This is the conversation on screen: a grey wash and a medium weight, never coral. Sets `aria-current="page"`. */
  isActive?: boolean;
  /** Something new you have not read: the name is bold. */
  unread?: boolean;
  /** Dims the mark and the name. */
  muted?: boolean;
  /** Keeps the room of a trailing `SidebarMenuAction` at the row's end, so the action never covers the count. */
  hasAction?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

/** The row's press: a mark, a name and what it needs from you. */
export function SidebarMenuButton({ asChild = false, glyph = "", icon = "", isActive = false, unread = false, muted = false, hasAction = false, className, children, ...props }: SidebarMenuButtonProps) {
  const forced = useForcedState();
  const classes = sidebar({ isActive, unread: unread && !muted, muted, hasAction });
  const { "sidebar-menu-button": sidebarMenuButtonClass, "sidebar-menu-button-glyph": sidebarMenuButtonGlyphClass } = classes;
  const Comp = asChild ? Slot.Root : "button";
  const state: ButtonState = { isActive, unread: unread && !muted, muted };
  const { "sidebar-menu-button-meta": metaClass, "sidebar-menu-button-icon": kindClass } = classes;
  const mark = (slot: string, className: string) => ({ icon: { slot, className } });
  return (
    <ButtonContext.Provider value={state}>
      <PartClasses.Provider value={mark("sidebar-menu-button-meta", metaClass)}>
        <Comp
          type={asChild ? undefined : "button"}
          data-slot="sidebar-menu-button"
          data-af-force={forced ? FORCE[forced] : undefined}
          aria-current={isActive ? "page" : undefined}
          {...props}
          className={cn(sidebarMenuButtonClass, className)}
        >
          {asChild ? (
            children
          ) : (
            <>
              {glyph ? (
                <span aria-hidden data-slot="sidebar-menu-button-glyph" className={sidebarMenuButtonGlyphClass}>
                  {glyph}
                </span>
              ) : null}
              {icon ? (
                <PartClasses.Provider value={mark("sidebar-menu-button-icon", kindClass)}>
                  <Icon name={icon} />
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

export interface SidebarMenuLabelProps extends ComponentProps<"span"> {
  /** The name. */
  children?: ReactNode;
  className?: string;
}

/** The row's name: one line, an ellipsis at the end, bold when unread and medium when open. */
export function SidebarMenuLabel({ className, children, ...props }: SidebarMenuLabelProps) {
  const state = useContext(ButtonContext);
  const { "sidebar-menu-label": labelClass } = sidebar(state);
  return (
    <span data-slot="sidebar-menu-label" {...props} className={cn(labelClass, className)}>
      {children}
    </span>
  );
}

export interface SidebarMenuTypingProps {
  className?: string;
}

/** The dots that say someone is typing, drawn after the name (web and desktop; the phone says it on a second line). */
export function SidebarMenuTyping({ className }: SidebarMenuTypingProps) {
  const { "sidebar-menu-button-typing": typingClass } = sidebar();
  return (
    <PartClasses.Provider value={{ icon: { slot: "sidebar-menu-button-typing", className: cn(typingClass, className) } }}>
      <Icon name="ellipsis" />
    </PartClasses.Provider>
  );
}

export interface SidebarMenuActionProps extends Omit<ComponentProps<"div">, "onClick"> {
  /** The button's accessible name and tooltip: an icon is never unnamed. Default: the `options` string. */
  label?: string;
  /** The button's icon. */
  icon?: IconName;
  /** Draw the action transparent until the pointer is over the row or focus is in it; hidden, it takes no press. Off, it is always there. */
  showOnHover?: boolean;
  /** The button was pressed. */
  onClick?: () => void;
  className?: string;
  /** Built-in text (the default name) for this instance. */
  strings?: Partial<KitStrings["sidebar"]>;
}

/** The row's ⋮, laid over its end. Give the row's `SidebarMenuButton` `hasAction` so the action never covers the count. */
export function SidebarMenuAction({ label, icon = "ellipsis-vertical", showOnHover = false, onClick, className, strings: own, ...props }: SidebarMenuActionProps) {
  const strings = useSidebarStrings(own);
  const s = useStrings("sidebar", strings);
  const { shown } = useContext(RowContext);
  const { "sidebar-menu-action": actionClass } = sidebar({ showOnHover: showOnHover && !shown });
  return (
    <div data-slot="sidebar-menu-action" {...props} className={cn(actionClass, className)}>
      <Button size="icon-sm" variant="ghost" aria-label={label || s("options")} onClick={() => onClick?.()}>
        <Icon name={icon} />
      </Button>
    </div>
  );
}

export interface SidebarMenuBadgeProps extends Omit<ComponentProps<typeof Badge>, "asChild" | "children"> {
  /** The number: mentions, or every unread message in a DM. Zero draws nothing. */
  count?: number;
  /** What the number counts, for the accessible name ("mentions"). */
  label?: string;
  className?: string;
}

/** The row's count: a coral pill that says someone asked for you. Shown even when the row is muted. */
export function SidebarMenuBadge({ className, ...props }: SidebarMenuBadgeProps) {
  const { "sidebar-menu-badge": badgeClass } = sidebar();
  return <Badge data-slot="sidebar-menu-badge" {...props} className={cn(badgeClass, className)} />;
}

export interface SidebarMenuSubProps extends ComponentProps<"div"> {
  /** The nested rows: `SidebarMenuSubItem`s. */
  children?: ReactNode;
  className?: string;
}

/** The list nested under a row (a project's channels): its rows hang off a guide line from under the parent's mark, a rounded elbow into each. */
export function SidebarMenuSub({ className, children, ref, ...props }: SidebarMenuSubProps) {
  const branch = useBranch<HTMLDivElement>(true);
  const { "sidebar-menu-sub": subClass, "sidebar-tree-line": lineClass, "sidebar-tree-branch": branchClass } = sidebar();
  return (
    <div ref={setRefs(branch.list, ref)} role="list" data-slot="sidebar-menu-sub" {...props} className={cn(subClass, className)}>
      <span aria-hidden data-slot="sidebar-tree-line" className={lineClass} />
      {branch.reach !== null ? <span aria-hidden data-slot="sidebar-tree-branch" className={branchClass} style={{ height: branch.reach }} /> : null}
      {children}
    </div>
  );
}

export interface SidebarMenuSubItemProps extends ComponentProps<"div"> {
  /** A `SidebarMenuSubButton`. */
  children?: ReactNode;
  className?: string;
}

/** One nested row's box. */
export function SidebarMenuSubItem({ className, children, ...props }: SidebarMenuSubItemProps) {
  const { "sidebar-menu-sub-item": itemClass, "sidebar-tree-elbow": elbowClass } = sidebar();
  return (
    <div role="listitem" data-slot="sidebar-menu-sub-item" {...props} className={cn(itemClass, className)}>
      <span aria-hidden data-slot="sidebar-tree-elbow" className={elbowClass} />
      {children}
    </div>
  );
}

export interface SidebarMenuSubButtonProps extends ComponentProps<"button"> {
  /** The nested row's words, and any glyph. With `asChild`, the one link that holds them. */
  children?: ReactNode;
  /** Draws the row on its one child (a link). */
  asChild?: boolean;
  /** A one-character text mark before the name ("#" for a channel), not read. */
  glyph?: string;
  /** This is the page on screen: a grey wash and a medium weight. Sets `aria-current="page"`. */
  isActive?: boolean;
  /** Something new you have not read: the name is bold. */
  unread?: boolean;
  /** Dims the mark and the name. */
  muted?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

/** A nested row: the same height and washes as a top-level row, 24 in. */
export function SidebarMenuSubButton({ asChild = false, glyph = "", isActive = false, unread = false, muted = false, className, children, ...props }: SidebarMenuSubButtonProps) {
  const forced = useForcedState();
  const classes = sidebar({ isActive, unread: unread && !muted, muted });
  const { "sidebar-menu-button-meta": sidebarMenuButtonMetaClass, "sidebar-menu-sub-button": sidebarMenuSubButtonClass, "sidebar-menu-button-glyph": sidebarMenuButtonGlyphClass } = classes;
  const Comp = asChild ? Slot.Root : "button";
  return (
    <ButtonContext.Provider value={{ isActive, unread: unread && !muted, muted }}>
      <PartClasses.Provider value={{ icon: { slot: "sidebar-menu-button-meta", className: sidebarMenuButtonMetaClass } }}>
        <Comp
          type={asChild ? undefined : "button"}
          data-slot="sidebar-menu-sub-button"
          data-af-force={forced ? FORCE[forced] : undefined}
          aria-current={isActive ? "page" : undefined}
          {...props}
          className={cn(sidebarMenuSubButtonClass, className)}
        >
          {asChild ? (
            children
          ) : (
            <>
              {glyph ? (
                <span aria-hidden data-slot="sidebar-menu-button-glyph" className={sidebarMenuButtonGlyphClass}>
                  {glyph}
                </span>
              ) : null}
              {children}
            </>
          )}
        </Comp>
      </PartClasses.Provider>
    </ButtonContext.Provider>
  );
}
