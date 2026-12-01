import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ElementType, type KeyboardEvent, type ReactNode, type Ref, type RefObject } from "react";
import { defineVariants, sidePanelSheet, sidePanelSpec, useControllable, useDirection, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { focusDropped, useOverlayFocus } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { wantsEscape } from "../../lib/modal";
import { setRef } from "../../lib/root-props";
import { withClassNames } from "../../lib/class-names";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { ScrollArea } from "../layout/scroll-area";
import { Sheet, SheetContent } from "../overlays/sheet";

const sidePanel = defineVariants(sidePanelSpec, { merge: cn });
const { heading: headingClass, content: contentClass } = defineVariants(sidePanelSheet, { merge: cn })();

/** How the panel is drawn: `docked` in the layout beside the content, `overlay` as a Sheet from the right, `auto` by its host's width. */
export type SidePanelMode = "auto" | "docked" | "overlay";

/**
 * The parts a product styles through `classNames`, by the `data-slot` each draws (the root takes `className`). `side-panel-back` and
 * `side-panel-close` are the header's ghost icon Buttons, which keep their own `data-slot="button"`: their classes merge onto the Button.
 */
export type SidePanelSlot = Exclude<keyof typeof sidePanelSpec.slots, "side-panel"> | "side-panel-back" | "side-panel-close";

/**
 * The host width (px) at which an `auto` panel docks: a pane-aside column (`size.layout.paneAside`, 360) beside a main column of at least
 * 600, which still holds a line of a conversation or a form. Narrower, the panel opens over the content instead.
 */
const DOCK_AT = 960;

export interface SidePanelProps extends Omit<ComponentProps<"aside">, "title" | "children"> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the panel holds its own, starting closed. */
  open?: boolean;
  /** Every open and close the panel asks for: the ✕, Esc, and (as an overlay) a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The panel's name, in its header: its accessible name too. Left out, name the panel with `aria-label`. */
  title?: ReactNode;
  /** A line under the title. */
  description?: ReactNode;
  /** Draws a ‹ back button before the title, for a step back inside the panel (a reply's thread back to the list). */
  onBack?: () => void;
  /** `docked` beside the content, `overlay` as a Sheet from the right, `auto` docked while the host is at least `dockAt` wide. */
  mode?: SidePanelMode;
  /** The width (px) of the panel's host at which `auto` docks; narrower, it opens as an overlay. Measured on the host, not the window. */
  dockAt?: number;
  /** The panel's accessible name when it has no title. */
  "aria-label"?: string;
  /** What the panel holds, in its body, which scrolls. */
  children?: ReactNode;
  /** Pinned under the body (a reply box): it never scrolls away, and the body scrolls between the header and it. */
  footer?: ReactNode;
  /** Classes over the panel, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<SidePanelSlot, string>>;
  style?: CSSProperties;
  /** This panel's built-in text (the ✕'s and the ‹'s names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["side-panel"]>;
}

/**
 * Whether an `auto` panel docks: its host (the element the panel sits in, a Pane) is measured, never the window, so a panel in a narrow pane
 * of a wide window opens as an overlay. Until the host is measured (the server, the first render) it docks, so a wide layout never flashes a
 * scrim; the measure runs before the first paint.
 */
function useDocked(mode: SidePanelMode, dockAt: number, anchor: RefObject<HTMLElement | null>): boolean {
  const [wide, setWide] = useState(true);
  useLayoutEffect(() => {
    const host = anchor.current?.parentElement;
    if (mode !== "auto" || !host) return;
    // A host with no width (not laid out yet, or hidden) keeps what it drew.
    const fit = () => {
      const width = host.getBoundingClientRect().width;
      if (width > 0) setWide(width >= dockAt);
    };
    fit();
    // A test DOM (jsdom) has no ResizeObserver: the host is measured once.
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(fit);
    watch.observe(host);
    return () => watch.disconnect();
  }, [mode, dockAt, anchor]);
  return mode === "docked" || (mode === "auto" && wide);
}

interface PanelParts {
  title?: ReactNode;
  description?: ReactNode;
  onBack?: () => void;
  onClose: () => void;
  classes: Record<SidePanelSlot | "side-panel", string | undefined>;
  titleId?: string;
  descriptionId?: string;
  /** The title and the description: Radix's (which name and describe the dialog) as an overlay, plain elements docked. */
  Title: ElementType;
  Description: ElementType;
  strings?: Partial<KitStrings["side-panel"]>;
  children?: ReactNode;
  footer?: ReactNode;
}

/** The header (‹, the title over its description, ✕), the body that scrolls and the pinned footer: the same in both drawings. */
function PanelInside({ title, description, onBack, onClose, classes, titleId, descriptionId, Title, Description, strings, children, footer }: PanelParts) {
  const s = useStrings("side-panel", strings);
  const dir = useDirection();
  const hasTitle = title !== undefined && title !== null && title !== "";
  return (
    <>
      <div data-slot="side-panel-header" className={classes["side-panel-header"]}>
        {onBack ? (
          <Button size="icon-sm" variant="ghost" aria-label={s("back")} onClick={() => onBack()} className={classes["side-panel-back"]}>
            <Icon name={dir === "rtl" ? "chevron-right" : "chevron-left"} />
          </Button>
        ) : null}
        <div className={headingClass}>
          {hasTitle ? (
            <Title {...(titleId ? { id: titleId } : null)} data-slot="side-panel-title" className={classes["side-panel-title"]}>
              {title}
            </Title>
          ) : null}
          {description ? (
            <Description {...(descriptionId ? { id: descriptionId } : null)} data-slot="side-panel-description" className={classes["side-panel-description"]}>
              {description}
            </Description>
          ) : null}
        </div>
        <Button size="icon-sm" variant="ghost" aria-label={s("close")} onClick={() => onClose()} className={classes["side-panel-close"]}>
          <Icon name="x" />
        </Button>
      </div>
      <ScrollArea data-slot="side-panel-body" aria-label={typeof title === "string" && title ? title : undefined} className={classes["side-panel-body"]}>
        <div className={contentClass}>{children}</div>
      </ScrollArea>
      {footer ? (
        <div data-slot="side-panel-footer" className={classes["side-panel-footer"]}>
          {footer}
        </div>
      ) : null}
    </>
  );
}

interface DockedProps extends Omit<ComponentProps<"aside">, "title" | "children"> {
  parts: Omit<PanelParts, "Title" | "Description" | "titleId" | "descriptionId">;
  /** Focus moves into the panel when it opens (not when it is open from the start). */
  grab: boolean;
  outer?: Ref<HTMLElement>;
}

/**
 * The docked drawing: a `complementary` region in the layout, named by its title. No trap: Tab moves on past it. Focus moves in when it
 * opens, Esc closes it while focus is inside, and closing gives focus back to the opener when focus was in the panel.
 */
function DockedPanel({ parts, grab, outer, className, onKeyDown, "aria-describedby": describedBy, ...props }: DockedProps) {
  const titleId = useId();
  const descriptionId = useId();
  const hasTitle = parts.title !== undefined && parts.title !== null && parts.title !== "";
  const focus = useOverlayFocus<HTMLElement>({ initial: grab ? "panel" : false, onEscape: parts.onClose });
  return (
    <aside
      data-slot="side-panel"
      aria-labelledby={hasTitle ? titleId : undefined}
      // A product's description is read after the panel's own.
      aria-describedby={[parts.description ? descriptionId : "", describedBy].filter(Boolean).join(" ") || undefined}
      tabIndex={-1}
      {...props}
      ref={(el: HTMLElement | null) => {
        focus.ref.current = el;
        setRef(outer, el);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(e);
        // An expanded control inside (an open menu button) takes Escape first.
        if (e.key === "Escape" && wantsEscape(e.nativeEvent)) return;
        focus.onKeyDown(e);
      }}
      className={className}
    >
      <PanelInside {...parts} titleId={titleId} descriptionId={descriptionId} Title="h2" Description="p" />
    </aside>
  );
}

/**
 * A panel beside a pane's main column, with its own header (an optional ‹ back, the title, ✕) and a body that scrolls: replies to a comment,
 * a record's details, an inspector. On web and desktop it docks in the layout beside the content, as `PaneAside` does, while its host is at
 * least `dockAt` wide, and opens as the kit's Sheet from the right when it is not (`mode` forces either). The phone draws it as a full-height
 * Sheet.
 *
 *   <Pane>
 *     <PaneMain>…</PaneMain>
 *     <SidePanel open={open} onOpenChange={setOpen} title="Replies" onBack={…}>…</SidePanel>
 *   </Pane>
 */
export function SidePanel({ open, onOpenChange, title, description, onBack, mode = "auto", dockAt = DOCK_AT, className, classNames, style, children, footer, strings, ref, ...props }: SidePanelProps) {
  const [shown = false, setOpen] = useControllable(open, onOpenChange);
  const anchor = useRef<HTMLSpanElement | null>(null);
  const docked = useDocked(mode, dockAt, anchor);
  // The panel takes focus when it opens after the first render, never when it is open from the start (a panel the app restored).
  const settled = useRef(false);
  useEffect(() => {
    settled.current = true;
  }, []);
  // Who opened it, read before either drawing moves focus in. Each drawing gives focus back itself; this is for when the panel changed drawing
  // while open (a docked panel that became an overlay), so the one that closes never saw the opener and focus fell to the page.
  const opener = useRef<HTMLElement | null>(null);
  /** The drawing on the page now: the docked `<aside>` or the overlay's dialog. */
  const drawn = useRef<HTMLElement | null>(null);
  const own = (el: HTMLElement | null) => {
    drawn.current = el;
    setRef(ref, el);
  };
  useLayoutEffect(() => {
    if (!shown || typeof document === "undefined") return;
    const at = document.activeElement;
    opener.current = at instanceof HTMLElement && at !== document.body ? at : null;
  }, [shown]);
  useEffect(() => {
    if (shown) return;
    const to = opener.current;
    opener.current = null;
    // Only while focus is still the panel's: inside the drawing that is closing (an overlay stays drawn while it slides out), or fallen to the page.
    const panel = drawn.current;
    if (to?.isConnected && (focusDropped() || (panel?.isConnected && panel.contains(document.activeElement)))) to.focus({ preventScroll: true });
  }, [shown]);
  const classes: Record<SidePanelSlot | "side-panel", string | undefined> = withClassNames({ ...sidePanel({ mode: docked ? "docked" : "overlay" }), "side-panel-back": "", "side-panel-close": "" }, classNames);
  const parts = { title, description, onBack, onClose: () => setOpen(false), classes, strings, children, footer };
  return (
    <>
      {/* What an `auto` panel measures: its host, through this mark, which stays in the host's flow whichever way the panel is drawn. */}
      {mode === "auto" ? <span ref={anchor} hidden /> : null}
      {docked ? (
        shown ? (
          <DockedPanel parts={parts} grab={settled.current} outer={own} className={cn(classes["side-panel"], className)} style={style} {...props} />
        ) : null
      ) : (
        <Sheet open={shown} onOpenChange={setOpen}>
          <SheetContent
            side="right"
            showCloseButton={false}
            data-slot="side-panel"
            {...(props as ComponentProps<typeof SheetContent>)}
            ref={own}
            className={cn(classes["side-panel"], className)}
            style={style}
          >
            <PanelInside {...parts} Title={DialogPrimitive.Title} Description={DialogPrimitive.Description} />
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}
