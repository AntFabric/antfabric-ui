import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { defineVariants, sidePanelSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useOverlayFocus } from "../../lib/focus";
import { Icon, type IconName, type IconComponent } from "../../lib/icon";
import { wantsEscape } from "../../lib/modal";
import { PartClasses } from "../../lib/part-classes";
import { visuallyHidden } from "../../lib/style";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Sheet, SheetContent, SheetTitle } from "../overlays/sheet";
import { PaneAside } from "./pane";
import { ScrollArea, type ScrollAreaAxis } from "./scroll-area";

const sidePanel = defineVariants(sidePanelSpec, { merge: cn });
const classes = sidePanel();

/** Where the panel is: `auto` measures its row, `docked` always beside the content, `overlay` always over it. */
export type SidePanelMode = "auto" | "docked" | "overlay";

/** What the parts read from their panel: how to close it, and where it is. */
interface SidePanelState {
  close: () => void;
  placement: "docked" | "overlay";
  /** The header's back and close buttons' names, read from the panel's strings. */
  labels: { back: string; close: string };
}
const PanelContext = createContext<SidePanelState | null>(null);

/** Escape belongs to the field that has focus (it clears or cancels there), or to a control inside that is open. */
const keepsEscape = (e: { target: EventTarget | null }) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(?:INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};

export interface SidePanelProps extends Omit<ComponentProps<"aside">, "children"> {
  /** The header, the body and the footer. */
  children?: ReactNode;
  /** Whether the panel is drawn. Pass it with `onExpandedChange`: Escape, the ✕ and (over the content) a press on the scrim ask to close it. */
  expanded?: boolean;
  /** The panel was closed from inside it. Focus has gone back to what opened it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Where the panel is: `auto` docks it while its row is at least `dockMinWidth` wide and lays it over the content below that. */
  mode?: SidePanelMode;
  /** The width of the panel's row (the content and the panel together), in px, from which an `auto` panel docks. */
  dockMinWidth?: number;
  /** What the panel holds (`thread`, `members`): when it changes, the contents fade in, as one panel switches to another. */
  view?: string;
  /** The panel's accessible name: "Thread", "Members". */
  label?: string;
  /** This panel's built-in text (its header's back and close buttons' names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["side-panel"]>;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A panel beside the content: a thread, the pinned messages, the files, the members, a record's details. It docks (a PaneAside) while its row
 * has room and lies over the content on a scrim (a Sheet from the end edge) when it has not, measured with a ResizeObserver since a spec cannot
 * query its container. Focus moves in when it opens and back to the opener when it closes; Escape closes it unless a field has focus.
 *
 *   <SidePanel expanded={open} onExpandedChange={setOpen} label="Thread" view="thread">
 *     <SidePanelHeader title="Thread" count={12} onBack={toThreads} />
 *     <SidePanelBody>…</SidePanelBody>
 *     <SidePanelFooter><Composer mode="thread" /></SidePanelFooter>
 *   </SidePanel>
 */
export function SidePanel({ children, expanded, onExpandedChange, mode = "auto", dockMinWidth = 960, view = "", label = "", strings, className, style, ...props }: SidePanelProps) {
  const s = useStrings("side-panel", strings);
  const [shown = true, setShown] = useControllable(expanded, onExpandedChange);
  const anchor = useRef<HTMLSpanElement>(null);
  const docked = useRef<HTMLElement>(null);
  // Docked until measured: a server render, and a row that has not been laid out yet, draw it beside the content.
  const [wide, setWide] = useState(true);
  // Focus moves in only when the panel opens while the page is up, never when it is drawn open on the first render.
  const mounted = useRef(false);
  const [focusIn, setFocusIn] = useState(false);
  const [wasShown, setWasShown] = useState(shown);
  if (shown !== wasShown) {
    setWasShown(shown);
    setFocusIn(shown && mounted.current);
  }
  useEffect(() => {
    mounted.current = true;
  }, []);

  useEffect(() => {
    if (mode !== "auto") return;
    const row = (docked.current ?? anchor.current)?.parentElement;
    if (!row) return;
    const measure = () => {
      const width = row.getBoundingClientRect().width;
      // A row with no width is not laid out (a hidden tab, a test page): keep what is drawn.
      if (width > 0) setWide(width >= dockMinWidth);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(row);
    return () => watch.disconnect();
  }, [mode, dockMinWidth, shown]);

  const placement = mode === "overlay" || (mode === "auto" && !wide) ? "overlay" : "docked";
  const state: SidePanelState = { close: () => setShown(false), placement, labels: { back: s("back"), close: s("close") } };
  const contents = (
    <PanelContext.Provider value={state}>
      <div key={view} data-slot="side-panel-view" className={classes["side-panel-view"]}>
        {children}
      </div>
    </PanelContext.Provider>
  );

  if (placement === "overlay")
    return (
      <>
        <span ref={anchor} aria-hidden data-slot="side-panel-anchor" className={classes["side-panel-anchor"]} />
        <Sheet open={shown} onOpenChange={setShown}>
          <SheetContent
            side="right"
            showCloseButton={false}
            {...(props as ComponentProps<typeof SheetContent>)}
            data-slot="side-panel"
            data-placement="overlay"
            onEscapeKeyDown={(e) => {
              if (keepsEscape(e)) e.preventDefault();
            }}
            className={cn(classes["side-panel"], className)}
            style={style}
          >
            {/* The panel's name, for the dialog it is while it lies over the content. */}
            <SheetTitle style={visuallyHidden}>{label}</SheetTitle>
            {contents}
          </SheetContent>
        </Sheet>
      </>
    );
  if (!shown) return null;
  return (
    <Docked ref={docked} focusIn={focusIn} label={label} onEscape={() => setShown(false)} className={cn(classes["side-panel"], className)} style={style} {...props}>
      {contents}
    </Docked>
  );
}

interface DockedProps extends ComponentProps<"aside"> {
  focusIn: boolean;
  label: string;
  onEscape: () => void;
}

/** The docked panel: a PaneAside that takes focus when it opened, gives it back when it closes, and closes on Escape. */
function Docked({ focusIn, label, onEscape, ref, onKeyDown, children, ...props }: DockedProps) {
  const focus = useOverlayFocus<HTMLElement>({ initial: focusIn ? "first" : false, onEscape });
  return (
    <PaneAside
      ref={(el: HTMLElement | null) => {
        focus.ref.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      data-slot="side-panel"
      data-placement="docked"
      aria-label={label || undefined}
      tabIndex={-1}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || (e.key === "Escape" && (keepsEscape(e) || wantsEscape(e.nativeEvent)))) return;
        focus.onKeyDown(e);
      }}
      {...props}
    >
      {children}
    </PaneAside>
  );
}

export interface SidePanelHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  /** The panel's name, on one line. */
  title?: ReactNode;
  /** A mark before the title: a lucide name or the icon component. */
  icon?: IconName | IconComponent;
  /** How many the panel holds (replies, members, files), after the title. Zero or none draws nothing. */
  count?: number;
  /** Draws a back button first, for a panel opened from another (a thread from the list of threads). Inside a SidePanel. */
  back?: boolean;
  /** The back button was pressed. */
  onBack?: () => void;
  /** The app's buttons (icon Buttons), before the ✕. */
  actions?: ReactNode;
  /** Draws the ✕ that closes the panel. Inside a SidePanel. */
  closable?: boolean;
  /** Anything else in the strip, after the title and before the actions. */
  children?: ReactNode;
  className?: string;
}

/** The strip the panel starts with, under a hairline: back, the icon, the title and its count, the actions and the ✕. */
export function SidePanelHeader({ title, icon, count = 0, back = false, onBack, actions, closable = true, children, className, ...props }: SidePanelHeaderProps) {
  const panel = useContext(PanelContext);
  return (
    <div data-slot="side-panel-header" {...props} className={cn(classes["side-panel-header"], className)}>
      {back && panel ? (
        <Button data-slot="side-panel-back" variant="ghost" size="icon-sm" aria-label={panel.labels.back} onClick={() => onBack?.()} className={classes["side-panel-back"]}>
          <Icon name="arrow-left" />
        </Button>
      ) : null}
      {icon ? (
        <PartClasses.Provider value={{ icon: { slot: "side-panel-icon", className: classes["side-panel-icon"] } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
      ) : null}
      <h2 data-slot="side-panel-title" className={classes["side-panel-title"]}>
        {title}
      </h2>
      {count > 0 ? (
        <span data-slot="side-panel-count" className={classes["side-panel-count"]}>
          {count}
        </span>
      ) : null}
      {children}
      {actions ? (
        <div data-slot="side-panel-actions" className={classes["side-panel-actions"]}>
          {actions}
        </div>
      ) : null}
      {closable && panel ? (
        <Button data-slot="side-panel-close" variant="ghost" size="icon-sm" aria-label={panel.labels.close} onClick={panel.close} className={classes["side-panel-close"]}>
          <Icon name="x" />
        </Button>
      ) : null}
    </div>
  );
}

export interface SidePanelBodyProps extends ComponentProps<typeof ScrollArea> {
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /** The body's accessible name, since it is focusable while it scrolls. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

/** The part that scrolls: a ScrollArea that takes the height the header and the footer leave. */
export function SidePanelBody({ className, ...props }: SidePanelBodyProps) {
  return <ScrollArea data-slot="side-panel-body" className={cn(classes["side-panel-body"], className)} {...props} />;
}

export interface SidePanelFooterProps extends ComponentProps<"div"> {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Pinned under the body, over a hairline: a thread's reply composer, a row of actions. */
export function SidePanelFooter({ className, ...props }: SidePanelFooterProps) {
  return <div data-slot="side-panel-footer" className={cn(classes["side-panel-footer"], className)} {...props} />;
}
