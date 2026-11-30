import type { ComponentProps, ReactNode } from "react";
import { buttonBadgeClass, defineVariants, formatShortcut, titleBarGlass, titleBarSpec, useControllable, useDirection, useStrings, type IconActionItem, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Kbd } from "../display/kbd";
import { MenuButton } from "./menu-button";
import { Badge } from "../display/badge";

const titleBar = defineVariants(titleBarSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type TitleBarSlot = keyof typeof titleBarSpec.slots;
type Classes = Record<TitleBarSlot, string>;

export interface TitleBarProps extends Omit<ComponentProps<"div">, "children"> {
  /** False at the first place visited this session. */
  canGoBack?: boolean;
  canGoForward?: boolean;
  /** Draws the Recent history button after Back and Forward. */
  history?: boolean;
  /** Draws the search field in the middle. */
  search?: boolean;
  /** The field's text. Default: the `searchPlaceholder` string. */
  searchPlaceholder?: string;
  /** The palette shortcut, written once (`Mod+K`) and drawn per OS. */
  searchKeys?: string;
  /** macOS full screen: the system hides the traffic lights, so the 96px inset drops back to 16. */
  fullscreen?: boolean;
  /** Windows and Linux: the maximise glyph becomes restore. */
  maximized?: boolean;
  /** False while another app's window is in front: macOS greys the lights, Windows and Linux dim the caption glyphs. */
  focused?: boolean;
  /** Windows and Linux: the ☰ application menu is open. */
  menuOpen?: boolean;
  /** The nav rail is open (248px with labels). The sidebar button before Back says which way it goes. */
  sidebarExpanded?: boolean;
  /** Icon buttons before the window controls, after `trailing`. */
  actions?: IconActionItem[];
  /** Transient status before the actions, such as a recording indicator. */
  trailing?: ReactNode;
  onSidebarExpandedChange?: (sidebarExpanded: boolean) => void;
  onBack?: () => void;
  onForward?: () => void;
  onHistory?: () => void;
  onSearch?: () => void;
  onMenuOpenChange?: (menuOpen: boolean) => void;
  /** An action was pressed. */
  onAction?: (action: IconActionItem) => void;
  onMinimize?: () => void;
  /** Maximise, or restore when `maximized`. */
  onMaximize?: () => void;
  onClose?: () => void;
  /** Classes over the banner, merged over its own. */
  className?: string;
  /** Classes per part, by data-slot, merged over each part's own. */
  classNames?: Partial<Record<TitleBarSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["title-bar"]>;
}

/** Every empty pixel of the bar drags the window; controls do not carry it, so a click is never a drag. */
const drag = { "data-tauri-drag-region": "" };

type Caption = "windows" | "linux";

function CaptionButton({ kind, label, icon, close = false, onPress, p }: { kind: Caption; label: string; icon: IconName; close?: boolean; onPress: () => void; p: Classes }) {
  const slot = close ? "title-bar-caption-close" : "title-bar-caption";
  return (
    <button
      type="button"
      data-slot={slot}
      aria-label={label}
      title={label}
      // Not tab stops, as the native caption buttons are not; Alt+Space opens the window menu instead.
      tabIndex={-1}
      onClick={() => onPress()}
      className={p[slot]}
    >
      <PartClasses.Provider value={{ icon: { slot: "title-bar-caption-icon", className: p["title-bar-caption-icon"] } }}>
        {/* Windows 11 draws its glyphs thin, GNOME's are bold. */}
        <Icon name={icon} strokeWidth={kind === "windows" ? t.size.stroke.thin : t.size.stroke.bold} />
      </PartClasses.Provider>
    </button>
  );
}

export function TitleBar({
  canGoBack = true,
  canGoForward = false,
  history = false,
  search: showSearch = false,
  searchPlaceholder = "",
  searchKeys = "Mod+K",
  fullscreen = false,
  maximized = false,
  focused = true,
  menuOpen,
  sidebarExpanded,
  actions = [],
  trailing,
  onSidebarExpandedChange,
  onBack,
  onForward,
  onHistory,
  onSearch,
  onMenuOpenChange,
  onAction,
  onMinimize,
  onMaximize,
  onClose,
  className,
  classNames,
  strings,
  ...rest
}: TitleBarProps) {
  const s = useStrings("title-bar", strings);
  const { os, glass: isGlass, shortcutOs } = usePlatform();
  // macOS moves the lights to the right and Windows its caption buttons to the left in a right-to-left tree: the insets follow them.
  const dir = useDirection();
  const [open = false, setOpen] = useControllable(menuOpen, onMenuOpenChange);
  const [sidebar = false, setSidebar] = useControllable(sidebarExpanded, onSidebarExpandedChange);
  const caption: Caption | null = os === "windows" ? "windows" : os === "linux" ? "linux" : null;
  const restore = os === "windows" ? s("restoreDown") : s("restore");
  const placeholder = searchPlaceholder || s("searchPlaceholder");
  // A product's own placeholder says what the field searches, so it is the name too: the words on the field are in its name (WCAG 2.5.3).
  const searchName = searchPlaceholder || s("searchLabel");
  const c = titleBar({ focused });
  /** Each part's classes with the product's over them; macOS 26's glass capsules between the kit's and the product's. */
  const p = Object.fromEntries(
    (Object.keys(c) as TitleBarSlot[]).map((slot) => [slot, cn(c[slot], isGlass && slot in titleBarGlass && titleBarGlass[slot as keyof typeof titleBarGlass], classNames?.[slot])]),
  ) as Classes;
  /** The two button groups are glass capsules on macOS 26. */
  const glassGroup = isGlass && titleBarGlass.group;
  const hint = s("searchHint", { placeholder, keys: formatShortcut(searchKeys, shortcutOs) });
  return (
    <div
      role="banner"
      aria-label={s("windowTitleBar")}
      data-slot="title-bar"
      {...drag}
      {...rest}
      className={cn(p["title-bar"], className)}
    >
      <div {...drag} data-slot="title-bar-start" className={p["title-bar-start"]}>
        {os === "mac" && !fullscreen && (
          // Drawn by macOS over the bar; this is where they sit, hidden from the page's accessibility tree.
          <div aria-hidden data-slot="title-bar-lights" className={p["title-bar-lights"]}>
            <span data-slot="title-bar-light-close" className={p["title-bar-light-close"]} />
            <span data-slot="title-bar-light-min" className={p["title-bar-light-min"]} />
            <span data-slot="title-bar-light-max" className={p["title-bar-light-max"]} />
          </div>
        )}
        {caption && <MenuButton icon="menu" label={s("applicationMenu")} shape={caption === "linux" ? "circle" : "square"} open={open} onClick={() => setOpen(!open)} className="me-1" />}
        {/* The nav rail's own toggle lives here, outside the rail, where shadcn's sidebar puts its trigger. */}
        <div data-slot="title-bar-sidebar" className={cn(c["title-bar-sidebar"], glassGroup, classNames?.["title-bar-sidebar"])}>
          <Button size="icon-sm" variant="ghost" aria-label={sidebar ? s("collapseSidebar") : s("expandSidebar")} onClick={() => setSidebar(!sidebar)}>
            <Icon name={sidebar ? "panel-left-close" : "panel-left-open"} />
          </Button>
        </div>
        <div role="group" aria-label={s("history")} data-slot="title-bar-history" className={cn(c["title-bar-history"], glassGroup, classNames?.["title-bar-history"])}>
          <Button size="icon-sm" variant="ghost" aria-label={s("back")} onClick={() => onBack?.()} disabled={!canGoBack}>
            <Icon name={dir === "rtl" ? "arrow-right" : "arrow-left"} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label={s("forward")} onClick={() => onForward?.()} disabled={!canGoForward}>
            <Icon name={dir === "rtl" ? "arrow-left" : "arrow-right"} />
          </Button>
          {history ? (
            <Button size="icon-sm" variant="ghost" aria-label={s("recentHistory")} onClick={() => onHistory?.()}>
              <Icon name="clock" />
            </Button>
          ) : null}
        </div>
      </div>
      <div {...drag} data-slot="title-bar-search-slot" className={p["title-bar-search-slot"]}>
        {showSearch ? (
          <button type="button" data-slot="title-bar-search" aria-label={searchName} aria-haspopup="dialog" title={hint} onClick={() => onSearch?.()} className={p["title-bar-search"]}>
            <PartClasses.Provider value={{ icon: { slot: "title-bar-search-icon", className: p["title-bar-search-icon"] } }}>
              <Icon name="search" />
            </PartClasses.Provider>
            <span data-slot="title-bar-search-text" className={cn(p["title-bar-search-text"], dir === "rtl" && "text-right")}>{placeholder}</span>
            <Kbd keys={searchKeys} className="self-center" />
          </button>
        ) : null}
      </div>
      <div {...drag} data-slot="title-bar-end" className={p["title-bar-end"]}>
        {trailing ? <div data-slot="title-bar-trailing" className={p["title-bar-trailing"]}>{trailing}</div> : null}
        {actions.map((a) => (
          <Button size="icon-sm" variant="ghost" aria-label={a.badge ? s("labelWithUnread", { label: a.label, count: a.badge }) : a.label} onClick={() => onAction?.(a)} key={a.key} disabled={a.disabled}>
            <Icon name={a.icon} />
            <Badge count={a.badge} max={9} className={buttonBadgeClass} />
          </Button>
        ))}
        {caption && (
          <div data-slot="title-bar-captions" className={p["title-bar-captions"]}>
            <CaptionButton kind={caption} label={s("minimise")} icon="minus" onPress={() => onMinimize?.()} p={p} />
            <CaptionButton kind={caption} label={maximized ? restore : s("maximise")} icon={maximized ? "copy" : "square"} onPress={() => onMaximize?.()} p={p} />
            <CaptionButton kind={caption} label={s("close")} icon="x" close={caption === "windows"} onPress={() => onClose?.()} p={p} />
          </div>
        )}
      </div>
    </div>
  );
}
