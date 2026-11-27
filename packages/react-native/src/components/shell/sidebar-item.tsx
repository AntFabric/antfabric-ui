import { type ViewStyle } from "react-native";
import type { ReactNode } from "react";
import { useStrings, type KitStrings } from "@antfabric/ui-core";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { Avatar, type AvatarIdentity, type AvatarPresence } from "../display/avatar";
import { SidebarMenuBadge, SidebarMenuBody, SidebarMenuButton, SidebarMenuItem, SidebarMenuLabel, SidebarMenuLine, SidebarMenuPreview, SidebarMenuSpacer } from "./sidebar";

/** Classes over the row's parts, merged over their own (through Uniwind). */
export interface SidebarItemClassNames {
  /** The row's box. */
  item?: string;
  /** The row's press. */
  button?: string;
  /** The name. */
  label?: string;
  /** The count. */
  badge?: string;
}

export interface SidebarItemProps extends RootProps {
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
  /** This is the conversation on screen: a grey fill, never coral. */
  active?: boolean;
  /** The row a surrounding list has selected. When set, this row is active exactly when it is the named one. */
  selectedName?: string;
  typing?: boolean;
  /** What the second line says while someone types, and what is read. Default: the `typing` string. */
  typingText?: string;
  /** Shared with another organisation. */
  external?: boolean;
  /** The row's own leading mark, drawn after `glyph`, `icon` and the face and before the name: a coloured square, a project's logo. */
  mark?: ReactNode;
  /** What goes under the row inside its box: a `SidebarMenuSub` of nested rows (a project's channels). */
  children?: ReactNode;
  onPress?: () => void;
  /** A long press, and the "Options" accessibility action a screen reader or Switch Control offers in its place. */
  onLongPress?: () => void;
  /** Classes over the row's box, merged over its own (through Uniwind). */
  className?: string;
  /** Classes over the row's parts, merged over their own (through Uniwind). */
  classNames?: SidebarItemClassNames;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["sidebar-item"]>;
  style?: ViewStyle;
}

export function SidebarItem({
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
  onPress,
  onLongPress,
  children: nested,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: SidebarItemProps) {
  const str = useStrings("sidebar-item", strings);
  // Current is the app's (or the surrounding section's): a press reports itself and never makes the row current on its own.
  const open = selectedName ? selectedName === name : active;
  // The row is one line, as V2 draws it today: the last message and its time need the backend, so the second line is only for someone typing.
  const twoLines = typing;
  const typed = typingText || str("typing");
  // The face's sparkle and presence dot are said in words too: an agent, or someone away, is not only a colour.
  const face = !avatar ? "" : agent ? str("agent") : presence === "active" ? str("presenceActive") : presence === "away" ? str("presenceAway") : presence === "dnd" ? str("presenceDnd") : presence === "offline" ? str("presenceOffline") : "";
  const details = [
    face,
    description,
    mentions > 0 ? str("withMentions", { count: mentions }) : unread && !muted ? str("unread") : "",
    muted ? str("muted") : "",
    draft ? str("draft") : "",
    typing ? typed : "",
    external ? str("external") : "",
  ].filter(Boolean);
  const said = details.reduce((label, detail) => str("withDetail", { label, detail }), `${glyph}${name}`);
  const bellOff = <Icon name="bell-off" />;
  const count = <SidebarMenuBadge count={mentions} label={str("mentions")} className={classNames?.badge} />;
  return (
    <SidebarMenuItem testID={testID} {...rootProps(rest)} className={[className, classNames?.item].filter(Boolean).join(" ") || undefined} style={style}>
      <SidebarMenuButton
        accessibilityLabel={said}
        isActive={open}
        unread={unread}
        muted={muted}
        size={avatar ? "lg" : "default"}
        twoLines={twoLines}
        glyph={glyph}
        icon={icon}
        className={classNames?.button}
        optionsLabel={str("options", { name })}
        onPress={() => onPress?.()}
        onLongPress={onLongPress ? () => onLongPress() : undefined}
      >
        {/* The face is not one of the row's glyphs: its sparkle keeps the Avatar's own icon. */}
        {avatar ? (
          <PartClasses.Provider value={{}}>
            <Avatar name={name} src={avatarSrc} size="md" identity={identity} presence={presence} agent={agent} />
          </PartClasses.Provider>
        ) : null}
        {mark}
        <SidebarMenuBody>
          <SidebarMenuLine>
            <SidebarMenuLabel className={classNames?.label}>{name}</SidebarMenuLabel>
            {external ? <Icon name="building-2" /> : null}
            <SidebarMenuSpacer />
            {/* A draft is the desktop's pencil; while someone types, the typing line says more. */}
            {draft && !typing ? <Icon name="pencil" /> : null}
            {muted && !twoLines ? bellOff : null}
            {mentions > 0 && !twoLines ? count : null}
          </SidebarMenuLine>
          {twoLines ? (
            <SidebarMenuLine>
              <SidebarMenuPreview>{typed}</SidebarMenuPreview>
              {muted ? bellOff : null}
              {mentions > 0 ? count : null}
            </SidebarMenuLine>
          ) : null}
        </SidebarMenuBody>
      </SidebarMenuButton>
      {nested}
    </SidebarMenuItem>
  );
}
