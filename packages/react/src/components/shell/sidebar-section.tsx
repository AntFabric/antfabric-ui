import { memo, useCallback, useRef, type CSSProperties } from "react";
import { useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import type { IconName } from "../../lib/icon";
import { rootProps, type RootProps } from "../../lib/root-props";
import { Button } from "../actions/button";
import { SidebarItem, type SidebarItemProps } from "./sidebar-item";
import { SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupEmpty, SidebarGroupHeader, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuLabel, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from "./sidebar";
import { Icon } from "../../lib/icon";

/** One nested row, under a row of the list (a project's channels). */
export interface SidebarSectionSubItem {
  /** What `selected` and `onSelectedChange` name the row by. */
  key: string;
  name: string;
  /** A one-character text mark before the name ("#" for a channel). */
  glyph?: string;
  /** This is the conversation on screen, when `selected` is empty. */
  active?: boolean;
  unread?: boolean;
  muted?: boolean;
  mentions?: number;
  /** Read after the name, not drawn. */
  description?: string;
}

/**
 * One row: SidebarItem's props and a `key`, but the section decides which row is open (`selected`) and a row's press is the section's
 * `onSelectedChange`. A row's ⋮ is its own `onMenu` and `actionsVisible`, or the section's `onItemMenu`. `items` nests rows under it.
 */
export type SidebarSectionItem = Omit<SidebarItemProps, "selectedName" | "onClick"> & {
  /** What `selected`, `onSelectedChange` and `onItemMenu` name the row by. */
  key: string;
  /** Rows nested under this one: a project's channels, drawn under a connector line. */
  items?: SidebarSectionSubItem[];
};

/** The last row of a section: an action that is not a conversation ("Add channels"). */
export interface SidebarSectionFooter {
  label: string;
  /** Default: a plus. */
  icon?: IconName;
  onPress?: () => void;
}

/** A `selectedName` no row has, so that while another row is selected this one is not open. */
const NOT_OPEN = "\u0000";

export interface SidebarSectionClassNames {
  /** The header row. */
  header?: string;
  /** The label toggle. */
  label?: string;
  /** The + and ⋯ buttons' box. */
  action?: string;
  /** The room the rows sit in. */
  content?: string;
  /** The empty line. */
  empty?: string;
  /** The list of rows. */
  menu?: string;
}

export interface SidebarSectionProps extends RootProps<HTMLDivElement> {
  label: string;
  /** Drawn before the label, in the section's accent (a star for Starred). */
  icon?: IconName;
  /** Whether the rows are shown. Collapsed, the header carries the unread total and only the open row stays. */
  expanded?: boolean;
  /** The key of the row that is open. Empty falls back to each item's own `active`; pressing a row sets it. */
  selected?: string;
  /** Unread across the section's rows. Drawn only while collapsed. */
  unread?: number;
  /** The + action's name: 'Add channels', 'New message', 'Add to this section'. Default: the `add` string. */
  addLabel?: string;
  /** Draws + (with `onAdd`) and ⋯ (with `onMenu`), revealed on header hover or focus-within (opacity, so revealing never reflows). */
  actionsVisible?: boolean;
  /** A hairline above the header, parting it from the section before. Off for the first section. */
  divided?: boolean;
  /** Shown when the section has no rows, e.g. Starred before anything is starred. */
  emptyText?: string;
  items?: SidebarSectionItem[];
  /** The last row, under the others and gone while the section is collapsed: an action such as "Add channels". */
  footer?: SidebarSectionFooter;
  onExpandedChange?: (expanded: boolean) => void;
  /** A row was pressed: its `key`. */
  onSelectedChange?: (selected: string) => void;
  /** A row's options were asked for: its ⋮, the context menu on it, or Shift+F10 or the Menu key. Its `key`; the app opens the row's menu from it. */
  onItemMenu?: (key: string) => void;
  onAdd?: () => void;
  onMenu?: () => void;
  /** Classes over the section's parts, merged over their own. */
  classNames?: SidebarSectionClassNames;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["sidebar-section"]>;
  style?: CSSProperties;
}

/** A nested row: its press names its key through the section's one shared handler, and its words say what it needs from you. */
function SubRow({ item, open, onSelect, strings }: { item: SidebarSectionSubItem; open: string; onSelect: (key: string) => void; strings?: Partial<KitStrings["sidebar-section"]> }) {
  const s = useStrings("sidebar-section", strings);
  const { key, name, glyph = "", unread = false, muted = false, mentions = 0, description = "" } = item;
  const details = [description, mentions > 0 ? s("withMentions", { count: mentions }) : unread && !muted ? s("unread") : "", muted ? s("muted") : ""].filter(Boolean);
  const said = details.reduce((label, detail) => s("withDetail", { label, detail }), `${glyph}${name}`);
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton title={name} aria-label={said} glyph={glyph} isActive={open ? open === key : !!item.active} unread={unread} muted={muted} onClick={() => onSelect(key)}>
        <SidebarMenuLabel>{name}</SidebarMenuLabel>
        {mentions > 0 && <SidebarMenuBadge count={mentions} label={s("mentions")} />}
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

/** A row of the list: memoised, with a press and a menu that name its key through one shared handler each. */
const Row = memo(function Row({ itemKey, item, nested, open, selectedName, onSelect, onMenu, strings }: { itemKey: string; item: Omit<SidebarSectionItem, "key" | "items">; nested?: SidebarSectionSubItem[]; open: string; selectedName: string; onSelect: (key: string) => void; onMenu?: (key: string) => void; strings?: Partial<KitStrings["sidebar-section"]> }) {
  return (
    <SidebarItem {...item} selectedName={selectedName} onClick={() => onSelect(itemKey)} onMenu={item.onMenu ?? (onMenu ? () => onMenu(itemKey) : undefined)}>
      {nested?.length ? (
        <SidebarMenuSub>
          {nested.map((sub) => (
            <SubRow key={sub.key} item={sub} open={open} onSelect={onSelect} strings={strings} />
          ))}
        </SidebarMenuSub>
      ) : null}
    </SidebarItem>
  );
});

export function SidebarSection({
  label,
  icon = "",
  expanded,
  selected,
  unread = 0,
  addLabel = "",
  actionsVisible = true,
  divided = true,
  emptyText = "",
  items = [],
  footer,
  onExpandedChange,
  onSelectedChange,
  onItemMenu,
  onAdd,
  onMenu,
  classNames,
  strings,
  style,
  ...rest
}: SidebarSectionProps) {
  const s = useStrings("sidebar-section", strings);
  const [isOpen = true, setExpanded] = useControllable(expanded, onExpandedChange);
  const shut = !isOpen;
  const [open = "", setOpen] = useControllable(selected, onSelectedChange);
  // One handler for every row, so a memoised row is not re-rendered because its sibling was pressed.
  const latest = useRef(setOpen);
  latest.current = setOpen;
  const select = useCallback((key: string) => latest.current(key), []);
  const menuOf = useRef(onItemMenu);
  menuOf.current = onItemMenu;
  const itemMenu = useCallback((key: string) => menuOf.current?.(key), []);
  // Collapsed, the open row stays: a row, or the row a nested open row is under.
  const shown = items.filter((item) => !shut || (open ? item.key === open || !!item.items?.some((sub) => sub.key === open) : item.active));
  return (
    <SidebarGroup {...rootProps(rest)} label={label} divided={divided} expanded={isOpen} onExpandedChange={setExpanded} style={style}>
      <SidebarGroupHeader className={classNames?.header}>
        <SidebarGroupLabel icon={icon || undefined} unread={unread} className={classNames?.label}>
          {label}
        </SidebarGroupLabel>
        {/* Each is drawn only when it fires something. */}
        {actionsVisible && (onAdd || onMenu) && (
          <SidebarGroupAction showOnHover className={classNames?.action}>
            {onAdd ? <Button size="icon-sm" variant="ghost" aria-label={addLabel || s("add")} onClick={() => onAdd()}>
              <Icon name="plus" />
            </Button> : null}
            {onMenu ? <Button size="icon-sm" variant="ghost" aria-label={s("options", { label })} onClick={() => onMenu()}>
              <Icon name="ellipsis" />
            </Button> : null}
          </SidebarGroupAction>
        )}
      </SidebarGroupHeader>
      <SidebarGroupContent peek className={classNames?.content}>
        <SidebarMenu className={classNames?.menu}>
          {shown.map(({ key, items: nested, ...item }) => (
            <Row key={key} itemKey={key} item={item} nested={nested} open={nested ? open : ""} selectedName={open ? (open === key ? item.name : NOT_OPEN) : ""} onSelect={select} onMenu={onItemMenu ? itemMenu : undefined} strings={strings} />
          ))}
          {!shut && footer && (
            <SidebarMenuItem>
              <SidebarMenuButton icon={footer.icon ?? "plus"} onClick={() => footer.onPress?.()}>
                <SidebarMenuLabel>{footer.label}</SidebarMenuLabel>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
        {!shut && items.length === 0 && emptyText && <SidebarGroupEmpty className={classNames?.empty}>{emptyText}</SidebarGroupEmpty>}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
