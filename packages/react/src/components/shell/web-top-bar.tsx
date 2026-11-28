import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { buttonBadgeClass, defineVariants, formatShortcut, useControllable, useDirection, useStrings, webTopBarSpec, type IconActionItem, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Kbd } from "../display/kbd";
import { MenuButton } from "./menu-button";
import { Badge } from "../display/badge";

const webTopBar = defineVariants(webTopBarSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type WebTopBarSlot = keyof typeof webTopBarSpec.slots;

/** An action of the bar: a ghost button with its label while the bar is not `compact` when `showLabel` is on, an icon button otherwise. */
export interface WebTopBarAction extends IconActionItem {
  showLabel?: boolean;
}

export interface WebTopBarProps extends Omit<ComponentProps<"header">, "children"> {
  /** False at the first in-app entry of this tab, even when the browser could go further back. */
  canGoBack?: boolean;
  canGoForward?: boolean;
  /** Draws the Recent history button after Back and Forward. */
  history?: boolean;
  /** Draws the search field in the middle (its magnifier alone while `compact`). */
  search?: boolean;
  /** The field's text. Default: the `searchPlaceholder` string. */
  searchPlaceholder?: string;
  /** The palette shortcut shown in the field. `/` is the fallback where the browser keeps Ctrl+K. */
  searchKeys?: string;
  /** Search collapses to its magnifier, a labelled action to its icon and Recent history leaves the bar. The bar does this itself below 768px wide; this forces it at any width. */
  compact?: boolean;
  /** Buttons before the ⋯ menu. */
  actions?: WebTopBarAction[];
  /** Names the banner and the ⋯ menu. */
  workspace?: string;
  /** The ⋯ app menu is open. */
  menuOpen?: boolean;
  /** The nav rail is open (248px with labels). The sidebar button before Back says which way it goes. */
  sidebarExpanded?: boolean;
  /** What the ⋯ button opens, drawn under it while `menuOpen`. */
  menu?: ReactNode;
  /** Transient status at the end of the bar, before the actions. */
  trailing?: ReactNode;
  onSidebarExpandedChange?: (sidebarExpanded: boolean) => void;
  onBack?: () => void;
  onForward?: () => void;
  onHistory?: () => void;
  onSearch?: () => void;
  /** An action was pressed. */
  onAction?: (action: WebTopBarAction) => void;
  onMenuOpenChange?: (menuOpen: boolean) => void;
  /** Classes over the banner, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<WebTopBarSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["web-top-bar"]>;
}

/** Below this width the bar compacts itself: the point where a labelled action and a search field no longer fit beside the menu. */
const NARROW = 768; /* structural: the docs' 768px breakpoint */

/** The ⋯ trigger and what it opens: a positioning box only while there is something to open. */
const menuBox: CSSProperties = { position: "relative", display: "flex", flexDirection: "column" };
const menuAt: CSSProperties = { position: "absolute", top: "100%", insetInlineEnd: 0, zIndex: 1 };

function Search({ placeholder, keys, label, hint, onPress, p }: { placeholder: string; keys: string; label: string; hint: string; onPress: () => void; p: Record<WebTopBarSlot, string> }) {
  const dir = useDirection();
  return (
    <button type="button" data-slot="web-top-bar-search" aria-label={label} aria-haspopup="dialog" title={hint} onClick={() => onPress()} className={p["web-top-bar-search"]}>
      <PartClasses.Provider value={{ icon: { slot: "web-top-bar-search-icon", className: p["web-top-bar-search-icon"] } }}>
        <Icon name="search" />
      </PartClasses.Provider>
      <span data-slot="web-top-bar-search-text" className={cn(p["web-top-bar-search-text"], dir === "rtl" && "text-right")}>{placeholder}</span>
      <Kbd keys={keys} className="self-center" />
    </button>
  );
}

export function WebTopBar({
  canGoBack = true,
  canGoForward = false,
  history = false,
  search: showSearch = false,
  searchPlaceholder = "",
  searchKeys = "Mod+K",
  compact = false,
  actions = [],
  workspace = "",
  menuOpen,
  sidebarExpanded,
  menu,
  trailing,
  onSidebarExpandedChange,
  onBack,
  onForward,
  onHistory,
  onSearch,
  onAction,
  onMenuOpenChange,
  className,
  classNames,
  strings,
  ref: givenRef,
  ...rest
}: WebTopBarProps) {
  const s = useStrings("web-top-bar", strings);
  const { shortcutOs } = usePlatform();
  const dir = useDirection();
  const [open = false, setOpen] = useControllable(menuOpen, onMenuOpenChange);
  const [sidebar = false, setSidebar] = useControllable(sidebarExpanded, onSidebarExpandedChange);
  const placeholder = searchPlaceholder || s("searchPlaceholder");
  // A product's own placeholder says what the field searches, so it is the name too: the words on the field are in its name (WCAG 2.5.3).
  const searchName = searchPlaceholder || s("searchLabel");
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  // Below 768px wide the bar compacts itself, so it fits a phone-width window without the app asking.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const watch = () => {
      const w = el.getBoundingClientRect().width;
      setNarrow(w > 0 && w < NARROW);
    };
    watch();
    // A test DOM (jsdom) has no ResizeObserver: the bar is measured once.
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(watch);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const small = compact || narrow;
  const c = webTopBar({ compact: small });
  /** Each part's classes with the product's over them. */
  const p = Object.fromEntries((Object.keys(c) as WebTopBarSlot[]).map((slot) => [slot, cn(c[slot], classNames?.[slot])])) as Record<WebTopBarSlot, string>;
  // The menu closes on an outside press, and on Escape with focus back on the button, as a menu button does.
  useEffect(() => {
    if (!open || !menu) return;
    const away = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, !!menu]);
  const closeOnEscape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !open) return;
    e.stopPropagation();
    setOpen(false);
    triggerRef.current?.focus();
  };
  const trigger = (
    <MenuButton ref={triggerRef} icon="ellipsis" label={workspace ? s("workspaceMenu", { name: workspace }) : s("menu")} open={open} controls={menu ? menuId : undefined} onPress={() => setOpen(!open)} />
  );
  return (
    <header
      ref={(el) => {
        headerRef.current = el;
        if (typeof givenRef === "function") givenRef(el);
        else if (givenRef) (givenRef as { current: HTMLElement | null }).current = el;
      }}
      role="banner"
      aria-label={workspace || undefined}
      data-slot="web-top-bar"
      {...rest}
      className={cn(p["web-top-bar"], className)}
    >
      <div data-slot="web-top-bar-start" className={p["web-top-bar-start"]}>
        {/* The nav rail's own toggle lives here, outside the rail, where shadcn's sidebar puts its trigger. */}
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={sidebar ? s("collapseSidebar") : s("expandSidebar")}
          onClick={() => setSidebar(!sidebar)}
        >
          <Icon name={sidebar ? "panel-left-close" : "panel-left-open"} />
        </Button>
        <div role="group" aria-label={s("history")} data-slot="web-top-bar-history" className={p["web-top-bar-history"]}>
          <Button size="icon-sm" variant="ghost" aria-label={s("back")} onClick={() => onBack?.()} disabled={!canGoBack}>
            <Icon name={dir === "rtl" ? "arrow-right" : "arrow-left"} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label={s("forward")} onClick={() => onForward?.()} disabled={!canGoForward}>
            <Icon name={dir === "rtl" ? "arrow-left" : "arrow-right"} />
          </Button>
          {history && !small ? <Button size="icon-sm" variant="ghost" aria-label={s("recentHistory")} onClick={() => onHistory?.()}>
            <Icon name="clock" />
          </Button> : null}
        </div>
      </div>
      {!small && (
        <div data-slot="web-top-bar-search-slot" className={p["web-top-bar-search-slot"]}>
          {showSearch ? (
            <Search
              placeholder={placeholder}
              keys={searchKeys}
              label={searchName}
              hint={s("searchHint", { placeholder, keys: formatShortcut(searchKeys, shortcutOs) })}
              onPress={() => onSearch?.()}
              p={p}
            />
          ) : null}
        </div>
      )}
      <div data-slot="web-top-bar-end" className={p["web-top-bar-end"]}>
        {small && showSearch ? <Button size="icon-sm" variant="ghost" aria-label={searchName} onClick={() => onSearch?.()}>
          <Icon name="search" />
        </Button> : null}
        {trailing}
        {actions.map((a) =>
          a.showLabel && !small ? (
            <Button key={a.key} variant="ghost" size="sm" disabled={a.disabled} onClick={() => onAction?.(a)}>{a.icon ? <Icon name={a.icon} /> : null}{a.label}</Button>
          ) : (
            <Button size="icon-sm" variant="ghost" aria-label={a.badge ? s("labelWithUnread", { label: a.label, count: a.badge }) : a.label} onClick={() => onAction?.(a)} key={a.key} disabled={a.disabled}>
              <Icon name={a.icon} />
              <Badge count={a.badge} max={9} className={buttonBadgeClass} />
            </Button>
          ),
        )}
        {menu ? (
          <div ref={boxRef} style={menuBox} onKeyDown={closeOnEscape}>
            {trigger}
            {open ? <div id={menuId} style={menuAt}>{menu}</div> : null}
          </div>
        ) : (
          trigger
        )}
      </div>
    </header>
  );
}
