import { StyleSheet, View } from "react-native";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuReaction, ContextMenuReactionMore, ContextMenuReactions, ContextMenuSeparator, ContextMenuTrigger, Icon, useTheme } from "@antfabric/ui-react-native";
import { Message, MessageDivider } from "@antfabric/ui-react-native/chat";
import { MobileHeader } from "@antfabric/ui-react-native/shell";
import { messageBar, QUICK_REACTIONS } from "@antfabric/ui-docs/samples";

/** Long-press on Marcus's message: the channel dims and the actions sheet rises over it. */
export default function MobileMessageActions() {
  const { t } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.background.app }}>
      <MobileHeader variant="pushed" title="platform-eng" titleGlyph="hash" subtitle="24 members" statusBar={false} actions={[{ key: "details", icon: "info", label: "Channel details" }]} />

      <View style={{ flex: 1, minHeight: 0, overflow: "hidden", justifyContent: "flex-end", paddingVertical: t.space.sm }}>
        <MessageDivider kind="new" label="New messages" />
        <Message {...messageBar} author="Priya Raman" identity="indigo" time="10:42 AM" body="Staging is green again. @Fabric can you summarise what changed since yesterday's cut?" unread reactions={[]} />
        <Message {...messageBar}
          author="Fabric"
          agent
          time="10:43 AM"
          body="Since yesterday's cut: 14 merged PRs, 2 config changes. The only risky one is the auth token TTL change in #4821 — it has a feature flag and is off in production."
          unread
          reactions={[{ emoji: "🙏", count: 2, mine: false, reactors: "Marcus Chen and Aisha Bello reacted" }]}
        />
        <Message {...messageBar} author="You" identity="red" time="10:44 AM" body="Great — I'll take the flag off at 3 if the canary holds." status="failed" reactions={[]} />
      </View>

      {/* The sheet is drawn in place here (no overlay host in the catalogue), so a scrim of the screen's own sits under it. */}
      <View style={[StyleSheet.absoluteFill, { zIndex: t.zIndex.modal, justifyContent: "flex-end", backgroundColor: t.color.background.scrim.default }]}>
        <ContextMenu open style={{ width: "100%", maxWidth: "100%" }}>
          <ContextMenuTrigger>
            <View />
          </ContextMenuTrigger>
          <ContextMenuContent title="Message">
            <ContextMenuReactions>
              {QUICK_REACTIONS.map((emoji) => (
                <ContextMenuReaction key={emoji} emoji={emoji} picked={emoji === "👍"} />
              ))}
              <ContextMenuReactionMore />
            </ContextMenuReactions>
            <ContextMenuSeparator />
            <ContextMenuItem><Icon name="message-square-reply" />Reply in thread</ContextMenuItem>
            <ContextMenuItem><Icon name="copy" />Copy text</ContextMenuItem>
            <ContextMenuItem><Icon name="arrow-up-right" />Forward</ContextMenuItem>
            <ContextMenuItem><Icon name="pin" />Pin to channel</ContextMenuItem>
            <ContextMenuItem><Icon name="mail-check" />Mark as unread</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </View>
    </View>
  );
}
