import type { ReactNode } from "react";
import type { IconActionItem } from "@antfabric/ui-core";
import { Button, Icon, PaneHeader, PaneHeaderActions, PaneHeaderHeading, PaneHeaderLeading, PaneHeaderTitle, Row, Separator, SideColumn } from "../index";
import { AppShell, AppShellInset, AppShellTrigger, NavRail, type AppShellProps, type NavRailProps } from "../shell";

export interface WorkspaceShellProps extends Omit<AppShellProps, "children"> {
  /** The app's navigation: NavRail's props (the logo, destinations in groups with their links, search, the person and their profile menu). */
  nav?: NavRailProps;
  /** The page's name, in the module's header. */
  title?: string;
  /** The buttons at the end of the module's header (notifications, help): each a secondary icon Button named by its label. */
  actions?: IconActionItem[];
  /** One of `actions` was pressed: its item, whole. */
  onAction?: (item: IconActionItem) => void;
  /** The module's own sidebar, a Sidebar (with its SidebarHeader, groups and SidebarFooter). Left out, the module has none. */
  sidebar?: ReactNode;
  /** The module's body, beside its sidebar. */
  children?: ReactNode;
}

/**
 * The app-shell design in one import: the app's navigation (NavRail) on the canvas, and the module in an inset panel with a header (the
 * trigger that opens and closes the navigation, the page's name, its buttons), the module's own sidebar and its body. It is AppShell,
 * NavRail, AppShellInset, PaneHeader, SideColumn and Button composed and nothing else, so when an app outgrows it, it copies this file and
 * edits its copy. The width of the navigation is AppShell's (`navExpanded`, `defaultNavExpanded`, `onNavExpandedChange`).
 */
export function WorkspaceShell({ nav, title = "", actions = [], onAction, sidebar, children, ...shell }: WorkspaceShellProps) {
  return (
    <AppShell {...shell}>
      <NavRail {...nav} />
      <AppShellInset>
        <PaneHeader>
          <PaneHeaderLeading>
            <AppShellTrigger />
            <Separator orientation="vertical" decorative className="h-5" />
          </PaneHeaderLeading>
          <PaneHeaderHeading>
            <PaneHeaderTitle>{title}</PaneHeaderTitle>
          </PaneHeaderHeading>
          {actions.length > 0 ? (
            <PaneHeaderActions>
              {actions.map((item) => (
                <Button key={item.key} variant="secondary" size="icon" aria-label={item.label} disabled={item.disabled} onClick={() => onAction?.(item)}>
                  <Icon name={item.icon} />
                </Button>
              ))}
            </PaneHeaderActions>
          ) : null}
        </PaneHeader>
        <Row align="stretch" className="flex-1 min-h-0">
          {sidebar ? (
            <SideColumn width="sidebar" tone="sidebar">
              {sidebar}
            </SideColumn>
          ) : null}
          <main className="flex flex-col flex-1 min-w-0 min-h-0 overflow-auto">{children}</main>
        </Row>
      </AppShellInset>
    </AppShell>
  );
}
