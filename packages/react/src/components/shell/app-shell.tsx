import { createContext, useContext, useMemo, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { appShellSpec, defineVariants, useControllable, useDirection, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";

const appShell = defineVariants(appShellSpec, { merge: cn });

/** What an AppShell tells what is inside it: whether the navigation is expanded, and how to change it. */
export interface AppShellState {
  navExpanded: boolean;
  /** The words the shell was given, which its trigger reads before its own and the English defaults. */
  strings?: Partial<KitStrings["app-shell"]>;
  setNavExpanded: (expanded: boolean) => void;
  toggleNav: () => void;
}

const AppShellContext = createContext<AppShellState | null>(null);

/** The AppShell around this component: whether the navigation is expanded, and how to change it. `null` outside one. */
export function useAppShell(): AppShellState | null {
  return useContext(AppShellContext);
}

export interface AppShellProps extends ComponentProps<"div"> {
  /** The app's navigation (a NavRail), then an `AppShellInset` holding the module. */
  children?: ReactNode;
  /** Whether the navigation is expanded. Left out, the shell keeps its own, starting at `defaultNavExpanded`. */
  navExpanded?: boolean;
  /** Where an uncontrolled shell starts. The app passes what it remembered (a cookie, so the server draws the same width). */
  defaultNavExpanded?: boolean;
  /** The navigation was opened or closed (the trigger, or anything calling `setNavExpanded`): the app remembers it per device. */
  onNavExpandedChange?: (navExpanded: boolean) => void;
  className?: string;
  style?: CSSProperties;
  /** Built-in text for the shell's parts (the trigger's names). */
  strings?: Partial<KitStrings["app-shell"]>;
}

/** The app's frame: the navigation on the canvas and the module in an inset panel beside it. It never touches storage: the app remembers the width. */
export function AppShell({ navExpanded, defaultNavExpanded = true, onNavExpandedChange, className, strings, children, ...props }: AppShellProps) {
  const [expanded = defaultNavExpanded, setExpanded] = useControllable(navExpanded, onNavExpandedChange);
  const state = useMemo<AppShellState>(() => ({ navExpanded: expanded, strings, setNavExpanded: setExpanded, toggleNav: () => setExpanded(!expanded) }), [expanded, strings, setExpanded]);
  const { "app-shell": rootClass } = appShell();
  return (
    <AppShellContext.Provider value={state}>
      <div data-slot="app-shell" data-state={expanded ? "expanded" : "collapsed"} {...props} className={cn(rootClass, className)}>
        {children}
      </div>
    </AppShellContext.Provider>
  );
}

export interface AppShellInsetProps extends ComponentProps<"div"> {
  /** The module: its header (a PaneHeader), its own sidebar and its body. */
  children?: ReactNode;
  className?: string;
}

/** The module's panel: a card inset from the canvas, with its own edge and corners. */
export function AppShellInset({ className, children, ...props }: AppShellInsetProps) {
  const { "app-shell-inset": insetClass } = appShell();
  return (
    <div data-slot="app-shell-inset" {...props} className={cn(insetClass, className)}>
      {children}
    </div>
  );
}

export interface AppShellTriggerProps extends Omit<ComponentProps<typeof Button>, "children" | "size" | "variant" | "asChild" | "strings"> {
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["app-shell"]>;
}

/** The button that opens and closes the app's navigation, for a module's header. Outside an AppShell it draws nothing. */
export function AppShellTrigger({ onClick, className, strings: own, ...props }: AppShellTriggerProps) {
  const shell = useAppShell();
  // The trigger's own words over the shell's.
  const strings = shell?.strings && own ? { ...shell.strings, ...own } : (own ?? shell?.strings);
  const s = useStrings("app-shell", strings);
  const dir = useDirection();
  const { "app-shell-trigger": triggerClass } = appShell();
  if (!shell) return null;
  const open = shell.navExpanded;
  return (
    <Button
      data-slot="app-shell-trigger"
      size="icon"
      variant="ghost"
      aria-label={open ? s("collapseNav") : s("expandNav")}
      aria-expanded={open}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) shell.toggleNav();
      }}
      className={cn(triggerClass, className)}
    >
      <Icon name={open !== (dir === "rtl") ? "panel-left-close" : "panel-left-open"} />
    </Button>
  );
}
