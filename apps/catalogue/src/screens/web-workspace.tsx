import { defineTheme, themes } from "@antfabric/ui-core";
import { AntFabricRoot, Avatar, Icon, Pane, PaneBody, PaneFooter, PaneHeader, PaneMain, PaneHeaderHeading, PaneHeaderLeading, PaneHeaderTitle, SearchField } from "@antfabric/ui-react";
import { Composer, Message, MessageDivider } from "@antfabric/ui-react/chat";
import {
  Sidebar,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupHeader,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@antfabric/ui-react/shell";
import { WorkspaceShell } from "@antfabric/ui-react/templates";
import { composerTools, messageBar } from "@antfabric/ui-docs/samples";

/**
 * An app's own theme, as a product writes one: the kit's neutral with the app's brand and surfaces. It lives here, in the catalogue, to show
 * the override: the kit ships neutral, and this app (deep green, a grey canvas under white panels, rounder corners) brings its own look.
 * The muted text is the nearest grey to the design's #707070 that holds 4.5:1 on the canvas.
 */
const workspaceTheme = defineTheme({
  name: "Workspace sample",
  extends: themes.neutral,
  brand: { primary: "#18442a" },
  tokens: {
    shared: { radius: { row: 10, control: 10, input: 10, action: 10, card: 14, panel: 16, sheet: 20 } },
    schemes: {
      light: {
        color: {
          background: { chrome: "#f1f1f1", sidebar: "#ffffff", page: "#ffffff", muted: "#f6f6f6", hover: "#ebebeb", selected: "#ebebeb", recessed: "#fafafa" },
          text: { strong: "#111111", body: "#111111", subtle: "#5c5c5c", muted: "#6b6b6b", faint: "#707070" },
          border: { subtle: "#e6e6e6", muted: "#d6d6d6" },
        },
      },
    },
  },
});

/** A row of the module's sidebar, as an app writes it from the kit's parts. */
function Row({ name, glyph, icon, active, unread, mentions }: { name: string; glyph?: string; icon?: string; active?: boolean; unread?: boolean; mentions?: number }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton glyph={glyph} icon={icon} isActive={active} unread={unread}>
        <SidebarMenuLabel>{name}</SidebarMenuLabel>
        {mentions ? <SidebarMenuBadge count={mentions} label="mentions" /> : null}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function Person({ name, identity, presence }: { name: string; identity: "indigo" | "green" | "ochre" | "ink"; presence: "active" | "away" }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton>
        <Avatar name={name} size="xs" identity={identity} presence={presence} decorative />
        <SidebarMenuLabel>{name}</SidebarMenuLabel>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function Group({ label, icon, children }: { label: string; icon?: string; children: React.ReactNode }) {
  return (
    <SidebarGroup label={label}>
      <SidebarGroupHeader>
        <SidebarGroupLabel icon={icon}>{label}</SidebarGroupLabel>
      </SidebarGroupHeader>
      <SidebarGroupContent>
        <SidebarMenu tree>{children}</SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

/** The Channels module's own sidebar: search and New message, its groups with their guide lines, Add channels. */
function ChannelsSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <SearchField placeholder="Search channels and DMs" label="Search channels and DMs" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon="users">
              <SidebarMenuLabel>New message</SidebarMenuLabel>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <Group label="Starred" icon="star">
        <Row name="release-train" icon="lock" />
      </Group>
      <Group label="Channels">
        <Row name="platform-eng" glyph="#" active />
        <Row name="design-crit" glyph="#" unread mentions={3} />
        <Row name="leadership-sync" icon="lock" />
        <Row name="random" glyph="#" />
      </Group>
      <Group label="Projects">
        <SidebarMenuItem>
          <SidebarMenuButton icon="folder-kanban">
            <SidebarMenuLabel>Atlas</SidebarMenuLabel>
          </SidebarMenuButton>
          <SidebarMenuSub>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton glyph="#" unread>
                <SidebarMenuLabel>atlas-launch</SidebarMenuLabel>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton glyph="#">
                <SidebarMenuLabel>atlas-design</SidebarMenuLabel>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          </SidebarMenuSub>
        </SidebarMenuItem>
        <Row name="Beacon" icon="folder-kanban" />
      </Group>
      <Group label="Direct messages">
        <Person name="Marcus Chen" identity="green" presence="active" />
        <Person name="Aisha Bello" identity="ochre" presence="away" />
        <Person name="Kenji Watanabe" identity="ink" presence="active" />
      </Group>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon="plus">
              <SidebarMenuLabel>Add channels</SidebarMenuLabel>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

/** The open channel: its header, the messages and the composer. */
function Channel() {
  return (
    <Pane>
      <PaneMain>
      <PaneHeader>
        <PaneHeaderLeading>
          <Icon name="hash" />
        </PaneHeaderLeading>
        <PaneHeaderHeading>
          <PaneHeaderTitle>platform-eng</PaneHeaderTitle>
        </PaneHeaderHeading>
      </PaneHeader>
      <PaneBody aria-label="Messages">
        <MessageDivider kind="date" label="Yesterday" />
        <Message {...messageBar} author="Marcus Chen" identity="green" time="6:12 PM" body="Rollout plan for 2.4 is in the doc — canary at 5%, then 25% after an hour if error rate holds." reactions={[]} />
        <MessageDivider kind="new" label="New messages" />
        <Message {...messageBar} author="Priya Raman" identity="indigo" time="10:42 AM" body="Staging is green again. @Fabric can you summarise what changed since yesterday's cut?" unread reactions={[]} />
        <Message {...messageBar} author="Fabric" agent time="10:43 AM" body="Since yesterday's cut: 14 merged PRs, 2 config changes. The only risky one is the auth token TTL change in #4821, behind a feature flag." unread reactions={[]} />
      </PaneBody>
      <PaneFooter>
        <Composer {...composerTools} placeholder="Message #platform-eng" />
      </PaneFooter>
      </PaneMain>
    </Pane>
  );
}

/** The app-shell design rebuilt from the kit: the WorkspaceShell template, under an app's own theme. */
export default function WebWorkspace() {
  return (
    <AntFabricRoot platform="web" theme={workspaceTheme} css="theme" style={{ height: "100%" }}>
      <WorkspaceShell
        nav={{
          logo: "a",
          title: "AntFabric",
          search: true,
          active: "channels",
          userName: "Priya Raman",
          userDetail: "Product designer",
          destinations: [
            { key: "home", label: "Home", icon: "house", href: "#/home", group: "Workspace" },
            { key: "assistant", label: "Assistant", icon: "sparkles", href: "#/assistant", group: "Workspace" },
            { key: "channels", label: "Channels", icon: "hash", href: "#/channels", group: "Connect", badge: 4 },
            { key: "meetings", label: "Meetings", icon: "calendar", href: "#/meetings", group: "Connect" },
          ],
          profileMenu: [
            { key: "account", label: "Account", icon: "circle-user-round" },
            { key: "settings", label: "Settings", icon: "settings" },
            { type: "separator" },
            { key: "sign-out", label: "Sign out", icon: "log-out", tone: "danger" },
          ],
        }}
        title="Channels"
        actions={[
          { key: "notifications", label: "Notifications", icon: "bell" },
          { key: "help", label: "Help", icon: "circle-question-mark" },
        ]}
        sidebar={<ChannelsSidebar />}
      >
        <Channel />
      </WorkspaceShell>
    </AntFabricRoot>
  );
}
