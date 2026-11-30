import { memo, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { useStrings, type KitStrings } from "@antfabric/ui-core";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { Avatar, type AvatarIdentity, type AvatarPresence } from "../display/avatar";
import { SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuLabel, SidebarMenuTyping } from "./sidebar";

/** Classes over the row's parts, merged over their own. */
export interface SidebarItemClassNames {
  /** The row's box. */
  item?: string;
  /** The row's press. */
  button?: string;
  /** The name. */
  label?: string;
  /** The count. */
  badge?: string;
  /** The ⋮. */
  action?: string;
}

export interface SidebarItemProps extends RootProps<HTMLDivElement> {
  /** The name. The row draws `glyph` before it. */
  name: string;
  /** A one-character text mark before the name, read with it ("#" for a channel). Empty draws none. */
  glyph?: string;
  /** A leading icon, not read ("lock", "users"). */
  icon?: IconName;
  /** The name's face: `avatarSrc`, `identity`, `presence` and `agent` draw it. */
  avatar?: boolean;
  /** Read after the name, not drawn ("private channel"). */
  description?: string;
  avatarSrc?: string;
  identity?: AvatarIdentity;
  presence?: AvatarPresence;
  /** A conversation with an AI agent. */
  agent?: boolean;
  /** Something new you have not read. Bold, unless muted. */
  unread?: boolean;
  /** Mentions, or every unread message in a DM. Shown even when muted. */
  mentions?: number;
  muted?: boolean;
  /** An unsent draft is waiting here. */
  draft?: boolean;
  /** This is the conversation on screen: medium weight on a grey fill, never coral. */
  active?: boolean;
  /** The row a surrounding list has selected. When set, this row is active exactly when it is the named one. */
  selectedName?: string;
  typing?: boolean;
  /** What is read while someone types. Default: the `typing` string. */
  typingText?: string;
  /** Shared with another organisation. */
  external?: boolean;
  /** The row's own leading mark, drawn after `glyph`, `icon` and the face and before the name: a coloured square, a project's logo. */
  mark?: ReactNode;
  /** What goes under the row inside its box: a `SidebarMenuSub` of nested rows (a project's channels). */
  children?: ReactNode;
  /** The row's ⋮ (Move to…, Mute, Leave), laid over its right end. Always shown when set. With `onMenu` alone it is there but transparent until the pointer is over the row or keyboard focus is in it (the room for it is reserved, so showing it never reflows the row). */
  actionsVisible?: boolean;
  /** The row was clicked: Enter, Space or a click. The app navigates and passes `active`; a press never makes the row current by itself. Called with the click event. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The row's options were asked for (web and desktop): its ⋮ was pressed, the context menu was opened on it, or Shift+F10 or the Menu key was pressed on it. The app's menu opens from it. */
  onMenu?: () => void;
  /** Classes over the row's parts, merged over their own. */
  classNames?: SidebarItemClassNames;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["sidebar-item"]>;
  style?: CSSProperties;
}

function SidebarItemView({
  name,
  glyph = "",
  icon = "",
  avatar = false,
  description = "",
  avatarSrc = "",
  identity = "indigo",
  presence = "none",
  agent = false,
  unread = false,
  mentions = 0,
  muted = false,
  draft = false,
  active = false,
  selectedName = "",
  typing = false,
  typingText = "",
  external = false,
  mark,
  actionsVisible = false,
  onClick,
  onMenu,
  classNames,
  strings,
  style,
  children,
  ...rest
}: SidebarItemProps) {
  const s = useStrings("sidebar-item", strings);
  const hasMenu = actionsVisible || !!onMenu;
  // Current is the app's (or the surrounding section's): a press reports itself and never makes the row current on its own.
  const open = selectedName ? selectedName === name : active;
  // The row's one accessible name: '#design-crit, 3 mentions, muted, draft'. Each part that applies is added through `withDetail`.
  // The face's sparkle and presence dot are said in words too: an agent, or someone away, is not only a colour.
  const face = !avatar ? "" : agent ? s("agent") : presence === "active" ? s("presenceActive") : presence === "away" ? s("presenceAway") : presence === "dnd" ? s("presenceDnd") : presence === "offline" ? s("presenceOffline") : "";
  const details = [
    face,
    description,
    mentions > 0 ? s("withMentions", { count: mentions }) : unread && !muted ? s("unread") : "",
    muted ? s("muted") : "",
    draft ? s("draft") : "",
    typing ? typingText || s("typing") : "",
    external ? s("external") : "",
  ].filter(Boolean);
  const said = details.reduce((label, detail) => s("withDetail", { label, detail }), `${glyph}${name}`);
  const meta = (named: string) => <Icon name={named} />;
  return (
    <SidebarMenuItem {...rootProps(rest)} onMenu={onMenu} style={style} className={[rest.className, classNames?.item].filter(Boolean).join(" ") || undefined}>
      <SidebarMenuButton title={name} aria-label={said} isActive={open} unread={unread} muted={muted} hasAction={hasMenu} glyph={glyph} icon={icon} className={classNames?.button} onClick={(event) => onClick?.(event)}>
        {/* The face is not one of the row's glyphs: its sparkle keeps the Avatar's own icon. */}
        {avatar ? (
          <PartClasses.Provider value={{}}>
            <Avatar name={name} src={avatarSrc} size="sm" identity={identity} presence={presence} agent={agent} />
          </PartClasses.Provider>
        ) : null}
        {mark}
        <SidebarMenuLabel className={classNames?.label}>{name}</SidebarMenuLabel>
        {external && meta("building-2")}
        {draft && !typing && meta("pencil")}
        {typing && <SidebarMenuTyping />}
        {muted && meta("bell-off")}
        {mentions > 0 && <SidebarMenuBadge count={mentions} label={s("mentions")} className={classNames?.badge} />}
      </SidebarMenuButton>
      {hasMenu && <SidebarMenuAction label={s("options", { name })} showOnHover={!actionsVisible} className={classNames?.action} onClick={() => onMenu?.()} />}
      {children}
    </SidebarMenuItem>
  );
}

/** Memoised: a list of hundreds of rows re-renders only the rows whose props changed, not all of them when one is hovered or selected. */
export const SidebarItem = memo(SidebarItemView);
