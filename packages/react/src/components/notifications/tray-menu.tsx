import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { defineVariants, menuItemKey, trayMenuGlyphFilled, trayMenuGlyphRecord, trayMenuSpec, useControllable, useDirection, useStrings, type KitStrings, type MenuItem } from "@antfabric/ui-core";
import { useAutoFocus, usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { useInteraction } from "../../lib/interaction";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots, type SlotMap } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { box, css, glass, rtl, text, truncate } from "../../lib/style";

/** The web's spec: the stage, the status bar, the sheet and its rows, the taskbar, each OS's values under its own variant. */
const trayMenu = defineVariants(trayMenuSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type TrayMenuSlot = Exclude<keyof typeof trayMenuSpec.slots, "tray-menu">;

/** The classes of every part, by the part's name without `tray-menu-` (`menu`, `statusBar`, `item`). */
type Classes = SlotMap<ReturnType<typeof trayMenu>, "tray-menu">;

/** Names a child icon's slot and classes for the part it is (`PartClasses`). */
function Glyph({ slot, className, children }: { slot: string; className: string; children: ReactNode }) {
  return <PartClasses.Provider value={{ icon: { slot, className } }}>{children}</PartClasses.Provider>;
}

export type TrayMenuOs = "mac" | "windows" | "linux";
export type TrayMenuTone = "idle" | "live" | "paused" | "busy";

/** A row of the menu. A `label` row is a dimmed readout, `count` the right-hand detail (read after the label), `danger` with `filled` the record glyph. */
export interface TrayMenuItem extends MenuItem {
  /** Drawn in the row when it differs from the accessible name (`label`). */
  text?: string;
  /** The glyph is drawn solid, and smaller. */
  filled?: boolean;
  submenu?: TrayMenuItem[];
}

export interface TrayMenuProps extends RootProps<HTMLDivElement> {
  /** The app's name: the menu's accessible name. */
  appName: string;
  /** Every row, in order. */
  items?: TrayMenuItem[];
  /** The tray icon: idle is the plain dot, live the red one, paused the amber, busy the blue. */
  tone?: TrayMenuTone;
  /** Beside the macOS status item: "Recording 0:12". "" draws none. */
  statusText?: string;
  /** The picture's date: the macOS menu bar draws "date clock". */
  date?: string;
  /** The picture's clock: the macOS menu bar draws "date clock", the taskbar "clock". */
  clock?: string;
  /** The OS whose menu is drawn. Left out, the platform's own (the web draws Windows'). The picture is a variant of its spec, so a product's `className` for a part wins over the OS's values. */
  os?: TrayMenuOs;
  /** The key of the row whose submenu is open. "" is none. */
  openMenu?: string;
  /** A row was pressed (a row with a submenu opens it instead). */
  onSelect?: (item: TrayMenuItem) => void;
  /** A submenu opened or closed: the key of the open row, or "". */
  onOpenMenuChange?: (openMenu: string) => void;
  /** Classes over the stage, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<TrayMenuSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["tray-menu"]>;
  style?: CSSProperties;
}

const SF = "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", sans-serif";
const SEGOE = "\"Segoe UI Variable Text\", \"Segoe UI\", system-ui, sans-serif";
const ADWAITA = "\"Adwaita Sans\", Cantarell, \"Noto Sans\", Ubuntu, sans-serif";

const label: CSSProperties = { ...text, ...truncate(1), flex: 1 };

/** A menu's sheet: its 0.5px (Mac) edge, and Liquid Glass over it (its transparent edge included). */
function sheetProps(className: string, mac: boolean, liquid: boolean, ...inline: CSSProperties[]): { className: string; style: CSSProperties } {
  return {
    className,
    style: css(
      mac && { borderWidth: "0.5px", borderStyle: "solid", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" },
      liquid && glass(),
      ...inline,
    ),
  };
}

function Separator({ c }: { c: Classes }) {
  return <div role="separator" data-slot="tray-menu-separator" className={c.separator} />;
}

/** A dimmed row that only says something: how a native menu shows information. */
function Readout({ children, c }: { children: string; c: Classes }) {
  return (
    <div role="menuitem" aria-disabled="true" data-slot="tray-menu-readout" className={c.readout}>
      <span style={label}>{children}</span>
    </div>
  );
}

interface ItemProps {
  label: string;
  glyph?: ReactNode;
  detail?: string;
  /** Text drawn in the row when it differs from the accessible name. */
  text?: string;
  disabled?: boolean;
  /** Opens a submenu: drawn highlighted while it is open. */
  submenu?: boolean;
  open?: boolean;
  /** The row's key, so keys that move focus can find it again. */
  rowKey: string;
  /** The one row of this menu that is a Tab stop (the others are reached by the arrows). */
  tabbable: boolean;
  /** The Mac's glyph column is 14 wide, the others' 16. */
  mac: boolean;
  /** The row's classes: the spec's, the faint ink of a disabled row, the product's. */
  itemClass: (disabled: boolean) => string;
  c: Classes;
  strings?: Partial<KitStrings["tray-menu"]>;
  onPress?: () => void;
}

function Item({ label: name, glyph, detail, text: shown, disabled = false, submenu = false, open = false, rowKey, tabbable, mac, itemClass, c, strings, onPress }: ItemProps) {
  const dir = useDirection();
  const s = useStrings("tray-menu", strings);
  const ui = useInteraction({ disabled });
  // macOS highlights in the accent with white text; Windows and GNOME in a grey wash.
  const lit = open || ui.hovered || ui.focused;
  return (
    <button
      type="button"
      data-slot="tray-menu-item"
      data-af-press
      data-af-force={lit ? "hover" : undefined}
      role="menuitem"
      data-af-key={rowKey}
      tabIndex={tabbable ? 0 : -1}
      aria-label={detail ? s("withDetail", { label: name, detail }) : name}
      aria-haspopup={submenu ? "menu" : undefined}
      aria-expanded={submenu ? open : undefined}
      disabled={ui.disabled}
      onClick={() => onPress?.()}
      {...ui.handlers}
      className={itemClass(ui.disabled)}
    >
      <span style={css(box, { width: mac ? 14 : 16, flexShrink: 0, alignItems: "center", justifyContent: "center" })}>{glyph}</span>
      <span style={label}>{shown ?? name}</span>
      {detail && (
        <span data-slot="tray-menu-item-detail" className={c.itemDetail}>
          {detail}
        </span>
      )}
      {submenu && (
        <Glyph slot="tray-menu-item-chevron" className={c.itemChevron}>
          <Icon name={dir === "rtl" ? "chevron-left" : "chevron-right"} />
        </Glyph>
      )}
    </button>
  );
}

/** The enabled rows that are this menu's own: its direct buttons, and the buttons of its rows' wrappers (a submenu's rows are deeper). */
const OWN = ":scope > button[role=menuitem]:not(:disabled), :scope > [role=none] > button[role=menuitem]:not(:disabled)";

/** The row that is this menu's Tab stop: the one that last had focus, else the first one that can. */
function tabStop(list: TrayMenuItem[], cur: string): string {
  const live = list.filter((i) => i.type !== "separator" && i.type !== "label" && !i.disabled).map((i, n) => menuItemKey(i) || `row-${list.indexOf(i)}-${n}`);
  return cur && live.includes(cur) ? cur : (live[0] ?? "");
}

/** A submenu: its own arrows, Home and End, typeahead, and Escape or the back arrow to close it and give focus back to the row that opened it. */
function Submenu({
  label,
  focusIn,
  onClose,
  children,
  className,
  style,
}: {
  label: string;
  /** Opened from the keyboard or a press: focus its first row. A submenu drawn open by a prop leaves focus alone. */
  focusIn: boolean;
  onClose: () => void;
  children: (cur: string) => ReactNode;
  className: string;
  style: CSSProperties;
}) {
  const dir = useDirection();
  const allowed = useAutoFocus();
  const keys = useRovingKeys<HTMLDivElement>({ items: OWN, typeahead: true });
  const [cur, setCur] = useState("");
  useEffect(() => {
    if (focusIn && allowed) keys.focusItem(0);
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={keys.ref}
      role="menu"
      aria-label={label}
      data-af-submenu
      data-slot="tray-menu-menu"
      onFocus={(e) => {
        const k = (e.target as HTMLElement).getAttribute("data-af-key");
        if (k && (e.target as HTMLElement).closest("[role=menu]") === e.currentTarget) setCur(k);
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab") return;
        e.stopPropagation();
        if (keys.onKeyDown(e)) return;
        if (e.key === "Escape" || e.key === (dir === "rtl" ? "ArrowRight" : "ArrowLeft")) {
          e.preventDefault();
          onClose();
        }
      }}
      className={className}
      style={style}
    >
      {children(cur)}
    </div>
  );
}

export function TrayMenu({ os: osProp, appName, items = [], tone = "idle", statusText = "", date = "", clock = "", openMenu, onSelect, onOpenMenuChange, className, classNames, strings, style, ...rest }: TrayMenuProps) {
  const { os: platformOs, glass: liquid } = usePlatform();
  const os: TrayMenuOs = osProp ?? (platformOs === "mac" || platformOs === "linux" ? platformOs : "windows");
  // A submenu opens and closes on its own; the app's next `openMenu` takes over when it comes.
  const [openKey = "", setOpen] = useControllable(openMenu, onOpenMenuChange);
  const mac = os === "mac";
  const linux = os === "linux";
  const idle = tone === "idle";
  const c = mergeSlots(trayMenu({ os, tone }), classNames, "tray-menu");
  const raw = trayMenu({ os, tone });
  const rawGlyph = raw["tray-menu-glyph"];
  const itemClass = (disabled: boolean) => cn(raw["tray-menu-item"], disabled && "text-foreground-faint", classNames?.["tray-menu-item"]);
  // Under Liquid Glass the sheet's and the status item's corners are the glass's: before the product's classes, so its own still win.
  const menuClass = cn(raw["tray-menu-menu"], liquid && "rounded-(--af-os-tray-liquid-radius)", classNames?.["tray-menu-menu"]);
  const statusItemClass = cn(raw["tray-menu-status-item"], liquid && "rounded-(--af-os-tray-status-item-liquid-radius)", classNames?.["tray-menu-status-item"]);
  const parent = items.find((i) => i.submenu && menuItemKey(i) === openKey);
  const open = !!parent;
  const dir = useDirection();
  const [cur, setCur] = useState("");
  // A submenu that a press or the arrow opened takes focus; one drawn open by `openMenu` does not.
  const focusSub = useRef(false);
  const keys = useRovingKeys<HTMLDivElement>({ items: OWN, typeahead: true });
  useEffect(() => {
    focusSub.current = false;
  });
  const closeSub = (key: string) => {
    setOpen("");
    // Compared as a value, so a key holding `"` or `\` is not a selector.
    Array.from(keys.ref.current?.querySelectorAll<HTMLElement>("[data-af-key]") ?? []).find((el) => el.dataset.afKey === key)?.focus();
  };
  const trayIcon = (
    <Glyph slot="tray-menu-tray-icon" className={c.trayIcon}>
      <Icon name={idle ? "circle-dot" : "circle"} />
    </Glyph>
  );
  const glyph = (item: TrayMenuItem) =>
    item.icon ? (
      <Glyph slot="tray-menu-glyph" className={item.filled ? cn(rawGlyph, item.tone === "danger" ? trayMenuGlyphRecord : trayMenuGlyphFilled, classNames?.["tray-menu-glyph"]) : c.glyph}>
        <Icon name={item.icon} />
      </Glyph>
    ) : null;
  const detail = (item: TrayMenuItem) => (item.count === undefined || item.count === "" ? undefined : String(item.count));
  const press = (item: TrayMenuItem) => {
    if (item.submenu) {
      focusSub.current = menuItemKey(item) !== openKey;
      setOpen(menuItemKey(item) === openKey ? "" : menuItemKey(item));
    } else {
      if (openKey) setOpen("");
      onSelect?.(item);
    }
  };
  const rows = (list: TrayMenuItem[], at: string): ReactNode =>
    list.map((item, i) => {
      const key = menuItemKey(item) || `row-${i}`;
      const rowKey = menuItemKey(item) || `row-${i}-${list.slice(0, i + 1).filter((x) => x.type !== "separator" && x.type !== "label" && !x.disabled).length - 1}`;
      if (item.type === "separator") return <Separator key={key} c={c} />;
      if (item.type === "label") return <Readout key={key} c={c}>{item.label ?? ""}</Readout>;
      const entry = <Item key={key} label={item.label ?? ""} text={item.text} detail={detail(item)} glyph={glyph(item)} disabled={item.disabled} submenu={!!item.submenu} open={item.submenu ? openKey === menuItemKey(item) : false} rowKey={rowKey} tabbable={tabStop(list, at) === rowKey} mac={mac} itemClass={itemClass} c={c} strings={strings} onPress={() => press(item)} />;
      if (!item.submenu) return entry;
      return (
        <div key={key} role="none" style={box}>
          {entry}
          {openKey === menuItemKey(item) && (
            <Submenu
              label={item.label ?? ""}
              focusIn={focusSub.current}
              onClose={() => closeSub(rowKey)}
              {...sheetProps(menuClass, mac, liquid, rtl({ position: "absolute", top: t.osTray.submenuTop, left: "calc(100% + 6px)", width: t.osTray.sheetW, zIndex: 2 }, dir))}
            >
              {(subCur) => rows(item.submenu ?? [], subCur)}
            </Submenu>
          )}
        </div>
      );
    });
  const wall = [date, clock].filter(Boolean).join(" ");
  return (
    <div
      data-slot="tray-menu"
      {...rootProps(rest)}
      className={cn(c.root, className)}
      // Room for the submenu, which hangs off the menu's right edge.
      style={css(mac && { background: t.os.wallpaper }, open && rtl({ paddingRight: 216 }, dir), style)} /* structural: stage spacing that leaves room for the open submenu */
    >
      {mac && (
        <div
          aria-hidden
          data-slot="tray-menu-status-bar"
          className={c.statusBar}
          // macOS 26's menu bar is transparent; the status item is a clear glass capsule on the wallpaper.
          style={css({ fontFamily: SF }, liquid ? { background: "transparent" } : { backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)" })}
        >
          <div data-slot="tray-menu-status-item" className={statusItemClass} style={liquid ? glass("glass-clear") : undefined}>
            {trayIcon}
            {statusText && (
              <span data-slot="tray-menu-status-text" className={c.statusText}>
                {statusText}
              </span>
            )}
          </div>
          <Glyph slot="tray-menu-status-glyph" className={c.statusGlyph}>
            <Icon name="wifi" />
          </Glyph>
          {wall && (
            <span data-slot="tray-menu-status-clock" className={c.statusClock}>
              {wall}
            </span>
          )}
        </div>
      )}
      <div
        ref={keys.ref}
        role="menu"
        aria-label={appName}
        data-slot="tray-menu-menu"
        onFocus={(e) => {
          const k = (e.target as HTMLElement).getAttribute("data-af-key");
          if (k && (e.target as HTMLElement).closest("[role=menu]") === e.currentTarget) setCur(k);
        }}
        onKeyDown={(e) => {
          if (keys.onKeyDown(e)) return;
          // The arrow that points into a row's submenu opens it, from that row.
          const at = document.activeElement as HTMLElement | null;
          if (e.key === (dir === "rtl" ? "ArrowLeft" : "ArrowRight") && at?.matches("[aria-haspopup=menu]") && at.closest("[role=menu]") === e.currentTarget) {
            e.preventDefault();
            focusSub.current = true;
            setOpen(at.getAttribute("data-af-key") ?? "");
          }
        }}
        {...sheetProps(menuClass, mac, liquid, { fontFamily: mac ? SF : linux ? ADWAITA : SEGOE })}
      >
        {rows(items, cur)}
      </div>
      {(os === "windows" || linux) && (
        <div aria-hidden data-slot="tray-menu-taskbar" className={c.taskbar} style={{ fontFamily: linux ? "\"Adwaita Sans\", Cantarell, sans-serif" : SEGOE }}>
          <Glyph slot="tray-menu-status-glyph" className={c.statusGlyph}>
            {os === "windows" && <Icon name="chevron-up" />}
          </Glyph>
          <span data-slot="tray-menu-tray-chip" className={c.trayChip}>
            {trayIcon}
          </span>
          <Glyph slot="tray-menu-status-glyph" className={c.statusGlyph}>
            <Icon name="wifi" />
            <Icon name="volume-2" />
          </Glyph>
          {clock && (
            <span data-slot="tray-menu-taskbar-clock" className={c.taskbarClock}>
              {clock}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
