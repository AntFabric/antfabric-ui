import { useCallback, useEffect, useRef, type ComponentProps, type KeyboardEvent, type MutableRefObject, type ReactNode } from "react";
import {
  appMenuBarGlass,
  appMenuBarOs,
  appMenuBarSpec,
  appMenuBarVibrancy,
  defineVariants,
  menuItemKey,
  useControllable,
  useDirection,
  useForcedState,
  useStrings,
  type InteractionState,
  type KitStrings,
  type MenuItem,
} from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { Menubar as MenubarPrimitive } from "../../primitives/menubar";
import { inlinePortal } from "../../primitives/portal-mode";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { usePicture } from "../../lib/picture";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";
import { ariaShortcut, Kbd } from "../display/kbd";
import { MenuButton } from "./menu-button";

const appMenuBar = defineVariants(appMenuBarSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AppMenuBarSlot = keyof typeof appMenuBarSpec.slots;
/** What a part is drawn with the one slot, but not always the same way: a tick is shown or hidden, a chevron is dimmer, the Apple mark has air around it. */
interface Variants {
  tickOff: string;
  tickOn: string;
  chevron: string;
  apple: string;
}
/** A part's classes: the kit's (and its desk's, and the macOS material's), then the product's `classNames`. */
type Classes = Record<AppMenuBarSlot, string> & Variants;

/** An entry in a desktop menu: a `MenuItem` (its `submenu` is drawn only as a chevron). `os` limits it to macOS (`mac`) or to Windows and Linux (`other`). */
export interface AppMenuBarItem extends MenuItem {
  os?: "mac" | "other";
}

/** One menu of the bar, with the entries it opens. */
export interface AppMenuBarMenu {
  /** What `openMenu` matches. */
  key: string;
  /** The title in the bar (macOS) or the row (Windows, Linux). */
  label: string;
  items?: AppMenuBarItem[];
}

/** An entry in the web ⋯ menu: a `MenuItem`, or `type: "scheme"` for the Light / Dark / System row. `trailingIcon` ends the row. */
export type AppMenuBarWebItem = Omit<MenuItem, "type"> & { type?: MenuItem["type"] | "scheme"; trailingIcon?: IconName };

export type AppMenuBarColorScheme = "light" | "dark" | "system";

export interface AppMenuBarProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** Menus, left to right. The first is the app menu on macOS and names the bar; Windows and Linux skip it. */
  menus?: AppMenuBarMenu[];
  /** The key of the menu drawn open. Empty closes it on macOS and Windows; on Linux it shows the popover's main list. */
  openMenu?: string;
  /** The key (else the label) of the entry under the pointer or keyboard focus, for a static snapshot. */
  highlight?: string;
  /** Names the web menu and its trigger. Empty draws no header row. */
  workspace?: string;
  host?: string;
  /** The workspace tile's colour in the web menu's header. */
  workspaceIdentity?: AvatarIdentity;
  webItems?: AppMenuBarWebItem[];
  colorScheme?: AppMenuBarColorScheme;
  /** The macOS picture's clock, at the right of the bar. Empty draws none. */
  clock?: string;
  onSelect?: (item: AppMenuBarItem | AppMenuBarWebItem) => void;
  onOpenMenuChange?: (openMenu: string) => void;
  onColorSchemeChange?: (colorScheme: AppMenuBarColorScheme) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by data-slot, merged over each part's own. */
  classNames?: Partial<Record<AppMenuBarSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["app-menu-bar"]>;
}

type Desk = "mac" | "windows" | "linux";

/** Where focus goes when a menu has just opened, or when one closes: the app moves it so a keyboard user is not left on the page. */
type Focus = { focus: "first" | "last" } | { focus: "entry"; key: string };
type Pending = MutableRefObject<Focus | null>;

const ROWS = '[role="menuitem"], [role="menuitemcheckbox"]';
const NESTED_ROWS = '[role="menu"] [role="menu"] [role="menuitem"], [role="menu"] [role="menu"] [role="menuitemcheckbox"]';
const ROW = '[data-slot="app-menu-bar-row"]';
const CASCADE = '[data-slot="app-menu-bar-cascade"]';

/** A forced state by the name the variants match (`hover:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What Radix's focus scope dispatches on the panel as it mounts; a listener that prevents it keeps focus where it is. */
const AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(MenubarPrimitive.Portal);

/** The element under `root` matching `selector` whose `data-af-menu` is `key`, compared as a value, so a key holding `"` or `\` is not a selector. */
function byMenuKey(root: HTMLElement | null, selector: string, key: string): HTMLElement | undefined {
  return Array.from(root?.querySelectorAll<HTMLElement>(selector) ?? []).find((el) => el.dataset.afMenu === key);
}

/** Focus the first or last entry of the open menu `key` (the entries of its own menu, not of one nested in it). */
function focusRows(root: HTMLElement | null, key: string, how: "first" | "last"): void {
  const menu = byMenuKey(root, '[role="menu"][data-af-menu]', key) ?? root?.querySelector<HTMLElement>('[data-slot="app-menu-bar-panel"]');
  const rows = Array.from(menu?.querySelectorAll<HTMLElement>(ROWS) ?? []);
  (how === "first" ? rows[0] : rows[rows.length - 1])?.focus();
}

/** What a row's children read: a shortcut is the row's hint. */
function RowParts({ p, children }: { p: Classes; children: ReactNode }) {
  return <PartClasses.Provider value={{ kbd: { slot: "app-menu-bar-row-shortcut", className: p["app-menu-bar-row-shortcut"] } }}>{children}</PartClasses.Provider>;
}

/** The tick (its room kept while it is off) and the chevron of a row: the entry icon, faded to say what it is. */
function EntryIcon({ name, look, p }: { name: IconName; look: "tickOff" | "tickOn" | "chevron"; p: Classes }) {
  return (
    <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-entry-icon", className: p[look] } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );
}

/** The inside of a desktop entry: the tick (its room kept while it is off), the words, the shortcut and a submenu's chevron. */
function EntryContent({ item, p }: { item: AppMenuBarItem; p: Classes }) {
  const dir = useDirection();
  return (
    <RowParts p={p}>
      <EntryIcon name="check" look={item.checked ? "tickOn" : "tickOff"} p={p} />
      <span data-slot="app-menu-bar-row-label" className={cn(p["app-menu-bar-row-label"], dir === "rtl" && "text-right")}>{item.label}</span>
      {item.shortcut ? <Kbd keys={item.shortcut} variant="bare" /> : null}
      {item.submenu && <EntryIcon name={dir === "rtl" ? "chevron-left" : "chevron-right"} look="chevron" p={p} />}
    </RowParts>
  );
}

/** The entries a desk draws: a heading row has no place in a system menu, and `os` limits an entry to one family of systems. */
function shown(items: AppMenuBarItem[], mac: boolean): AppMenuBarItem[] {
  return items.filter((item) => item.type !== "label" && (!item.os || (item.os === "mac") === mac));
}

/* ---------- macOS: a picture of the system menu bar, drawn by Radix's Menubar ---------- */

function MacTitle({ menu, first, p }: { menu: AppMenuBarMenu; first: boolean; p: Classes }) {
  const forced = useForcedState();
  const slot = first ? "app-menu-bar-app-title" : "app-menu-bar-title";
  return (
    <MenubarPrimitive.Trigger data-slot={slot} data-af-force={forced ? FORCE[forced] : undefined} className={p[slot]}>
      {menu.label}
    </MenubarPrimitive.Trigger>
  );
}

function MacRow({ item, lit, choose, p }: { item: AppMenuBarItem; lit: boolean; choose: (item: AppMenuBarItem) => void; p: Classes }) {
  const forced = useForcedState();
  const { shortcutOs } = usePlatform();
  const toggle = item.checked !== undefined;
  const Row = toggle ? MenubarPrimitive.CheckboxItem : MenubarPrimitive.Item;
  const label = item.label ?? "";
  return (
    <Row
      data-slot="app-menu-bar-row"
      data-lit={lit ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      // Disabled entries stay focusable and are announced as dimmed, as the system's own are; choosing one does nothing and keeps the menu open.
      aria-label={label}
      aria-disabled={item.disabled || undefined}
      data-disabled={item.disabled ? "" : undefined}
      aria-keyshortcuts={item.shortcut ? ariaShortcut(item.shortcut, shortcutOs) : undefined}
      textValue={label}
      className={p["app-menu-bar-row"]}
      {...(toggle && { checked: item.checked })}
      onSelect={(e: Event) => {
        if (item.disabled) e.preventDefault();
        else choose(item);
      }}
    >
      <EntryContent item={item} p={p} />
    </Row>
  );
}

/** The panel of one menu: Radix places it under its title (in place, hanging from it, in a picture), and moves focus into it and back. */
function MacDropdown({ menu, highlight, choose, p }: { menu: AppMenuBarMenu; highlight: string; choose: (item: AppMenuBarItem) => void; p: Classes }) {
  const picture = usePicture();
  // A picture moves no focus and no press elsewhere on the page closes it; Radix's menu offers no way to say no to the focus it moves in, so its
  // focus scope's announcement is heard first (a prevented one never reaches Radix's own listener).
  const opening = useRef<(e: Event) => void>(undefined);
  opening.current = (e) => {
    if (picture) e.preventDefault();
  };
  const listen = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const heard = (e: Event) => {
      opening.current?.(e);
      if (e.defaultPrevented) e.stopImmediatePropagation();
    };
    node.addEventListener(AUTOFOCUS_ON_MOUNT, heard);
    return () => node.removeEventListener(AUTOFOCUS_ON_MOUNT, heard);
  }, []);
  const items = shown(menu.items ?? [], true);
  return (
    <Portal>
      <MenubarPrimitive.Content
        ref={(node) => listen(node)}
        data-slot="app-menu-bar-dropdown"
        side="bottom"
        align="start"
        sideOffset={2}
        alignOffset={0}
        loop
        className={p["app-menu-bar-dropdown"]}
        // The room Radix measured (a long menu scrolls inside it) and where the fade grows from; a class cannot read either.
        style={{ maxHeight: "var(--radix-menubar-content-available-height, 80vh)" }}
        onInteractOutside={(e) => {
          if (picture) e.preventDefault();
        }}
      >
        {items.map((item, i) =>
          item.type === "separator" ? (
            <MenubarPrimitive.Separator key={i} data-slot="app-menu-bar-separator" className={p["app-menu-bar-separator"]} />
          ) : (
            <MacRow key={i} item={item} lit={menuItemKey(item) === highlight} choose={choose} p={p} />
          ),
        )}
      </MenubarPrimitive.Content>
    </Portal>
  );
}

interface DeskProps {
  menus: AppMenuBarMenu[];
  open: string;
  setOpen: (menu: string) => void;
  highlight: string;
  choose: (item: AppMenuBarItem) => void;
  p: Classes;
  strings?: Partial<KitStrings["app-menu-bar"]>;
  /** Where focus goes next, set by a key and read once the menu has rendered. */
  pending: Pending;
}

function MacBar({ menus, open, setOpen, highlight, choose, clock, p, strings }: Omit<DeskProps, "pending"> & { clock: string }) {
  const s = useStrings("app-menu-bar", strings);
  const dir = useDirection();
  return (
    <div data-slot="app-menu-bar-screen" className={p["app-menu-bar-screen"]}>
      {/* Left and Right move along the titles (and open the neighbour while a menu is open), Down and Up open a menu, Escape closes it and returns focus to its title: Radix's keys. */}
      <MenubarPrimitive.Root
        data-slot="app-menu-bar-bar"
        aria-label={menus[0] ? s("menuBar", { app: menus[0].label }) : s("menuBarPlain")}
        value={open}
        onValueChange={setOpen}
        dir={dir}
        loop
        className={p["app-menu-bar-bar"]}
      >
        <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-sys-icon", className: p.apple } }}>
          <Icon name="apple" />
        </PartClasses.Provider>
        <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-sys-icon", className: p["app-menu-bar-sys-icon"] } }}>
          {menus.map((menu, i) => (
            <MenubarPrimitive.Menu key={menu.key} value={menu.key}>
              <div data-slot="app-menu-bar-menu" className={p["app-menu-bar-menu"]}>
                <MacTitle menu={menu} first={i === 0} p={p} />
                <MacDropdown menu={menu} highlight={highlight} choose={choose} p={p} />
              </div>
            </MenubarPrimitive.Menu>
          ))}
          <div data-slot="app-menu-bar-spacer" className={p["app-menu-bar-spacer"]} />
          <div aria-hidden data-slot="app-menu-bar-status" className={p["app-menu-bar-status"]}>
            <Icon name="circle-dot" />
            <Icon name="wifi" />
            <Icon name="battery-full" />
            {clock ? <span data-slot="app-menu-bar-clock" className={p["app-menu-bar-clock"]}>{clock}</span> : null}
          </div>
        </PartClasses.Provider>
      </MenubarPrimitive.Root>
    </div>
  );
}

/* ---------- Windows and Linux: the ☰ menu off the title bar ---------- */

interface RowProps {
  p: Classes;
  label: string;
  /** Drawn under the pointer: the `highlight` snapshot, or the open entry of a cascade. */
  lit?: boolean;
  disabled?: boolean;
  /** Opens a menu of its own. */
  popup?: boolean;
  expanded?: boolean;
  /** The menu this row opens (`popup`), so focus can come back to the row. */
  menuKey?: string;
  /** The menu's one tab stop. The others are reached with the arrows. */
  tab?: boolean;
  /** A toggle (`checked` true or false): a `menuitemcheckbox` that says whether it is on. */
  checked?: boolean;
  shortcut?: string;
  /** `byKeyboard` is true when Enter or Space made the press, so the menu it opens can take focus. */
  onPress: (byKeyboard: boolean) => void;
  children: ReactNode;
}

function MenuRow({ p, label, lit = false, disabled = false, popup = false, expanded, menuKey, tab = false, checked, shortcut, onPress, children }: RowProps) {
  const forced = useForcedState();
  const { shortcutOs } = usePlatform();
  return (
    <button
      type="button"
      data-slot="app-menu-bar-row"
      data-af-menu={menuKey}
      data-lit={lit ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      role={checked === undefined ? "menuitem" : "menuitemcheckbox"}
      aria-checked={checked}
      tabIndex={tab ? 0 : -1}
      aria-label={label}
      aria-haspopup={popup ? "menu" : undefined}
      aria-expanded={popup ? expanded : undefined}
      aria-keyshortcuts={shortcut ? ariaShortcut(shortcut, shortcutOs) : undefined}
      // Disabled entries stay focusable and are announced as dimmed.
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      onClick={(e) => !disabled && onPress(e.detail === 0)}
      className={p["app-menu-bar-row"]}
    >
      {children}
    </button>
  );
}

function Entries({ desk, items, highlight, onChoose, p, tabFirst = false }: { desk: Desk; items: AppMenuBarItem[]; highlight: string; onChoose: (item: AppMenuBarItem) => void; p: Classes; tabFirst?: boolean }) {
  return shown(items, desk === "mac").map((item, i) =>
    item.type === "separator" ? (
      <div key={i} role="separator" data-slot="app-menu-bar-separator" className={p["app-menu-bar-separator"]} />
    ) : (
      <MenuRow key={i} p={p} label={item.label ?? ""} lit={menuItemKey(item) === highlight} disabled={item.disabled} checked={item.checked} shortcut={item.shortcut} tab={tabFirst && i === 0} onPress={() => onChoose(item)}>
        <EntryContent item={item} p={p} />
      </MenuRow>
    ),
  );
}

function MenuEntry({ p, menuKey, title, open, tab, onPress }: { p: Classes; menuKey: string; title: string; open: boolean; tab: boolean; onPress: (byKeyboard: boolean) => void }) {
  const dir = useDirection();
  return (
    <MenuRow p={p} label={title} lit={open} popup expanded={open} menuKey={menuKey} tab={tab} onPress={(byKeyboard) => onPress(byKeyboard)}>
      <RowParts p={p}>
        <span data-slot="app-menu-bar-row-label" className={cn(p["app-menu-bar-row-label"], dir === "rtl" && "text-right")}>{title}</span>
        <EntryIcon name={dir === "rtl" ? "chevron-left" : "chevron-right"} look="chevron" p={p} />
      </RowParts>
    </MenuRow>
  );
}

/** The flyout of a Windows entry: Up and Down between its entries, Left or Escape back to the entry that opened it. */
function Cascade({ menu, highlight, choose, p, onClose }: { menu: AppMenuBarMenu; highlight: string; choose: (item: AppMenuBarItem) => void; p: Classes; onClose: () => void }) {
  const dir = useDirection();
  const keys = useRovingKeys<HTMLDivElement>({ items: ROWS, orientation: "vertical", typeahead: true });
  const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  return (
    <div
      ref={keys.ref}
      role="menu"
      aria-label={menu.label}
      data-af-menu={menu.key}
      data-slot="app-menu-bar-cascade"
      onKeyDown={(e) => {
        if (keys.onKeyDown(e)) return;
        if (e.key === "Escape" || e.key === back) {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      style={{ maxHeight: "80vh" }}
      className={p["app-menu-bar-cascade"]}
    >
      <Entries desk="windows" items={menu.items ?? []} highlight={highlight} onChoose={choose} p={p} />
    </div>
  );
}

function WindowsMenu({ menus, open, setOpen, highlight, choose, p, strings, pending }: DeskProps) {
  const s = useStrings("app-menu-bar", strings);
  const dir = useDirection();
  const keys = useRovingKeys<HTMLDivElement>({ items: ROWS, skip: NESTED_ROWS, orientation: "vertical", typeahead: true });
  const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const listed = menus.slice(1);
  const tabKey = listed.some((m) => m.key === open) ? open : (listed[0]?.key ?? "");
  const openBy = (key: string) => {
    pending.current = { focus: "first" };
    if (key === open) focusRows(keys.ref.current, key, "first");
    else setOpen(key);
  };
  return (
    <div
      ref={keys.ref}
      role="menu"
      aria-label={s("applicationMenu")}
      data-slot="app-menu-bar-panel"
      onKeyDown={(e) => {
        // A flyout's keys are its own.
        if ((e.target as HTMLElement).closest(CASCADE)) return;
        if (keys.onKeyDown(e)) return;
        const at = (e.target as HTMLElement).closest<HTMLElement>(ROW);
        const key = at?.dataset.afMenu;
        if (key && e.key === forward) {
          e.preventDefault();
          openBy(key);
        } else if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          pending.current = { focus: "entry", key: open };
          setOpen("");
        }
      }}
      style={{ maxHeight: "80vh" }}
      className={p["app-menu-bar-panel"]}
    >
      {/* Windows carries About and Quit under Help and File, so the app menu is skipped. */}
      {listed.map((menu) => (
        <div key={menu.key} data-slot="app-menu-bar-menu" className={p["app-menu-bar-menu"]}>
          <MenuEntry
            p={p}
            menuKey={menu.key}
            title={menu.label}
            open={menu.key === open}
            tab={menu.key === tabKey}
            onPress={(byKeyboard) => {
              if (menu.key === open) setOpen("");
              else if (byKeyboard) openBy(menu.key);
              else setOpen(menu.key);
            }}
          />
          {menu.key === open && (
            <Cascade
              menu={menu}
              highlight={highlight}
              choose={choose}
              p={p}
              onClose={() => {
                pending.current = { focus: "entry", key: menu.key };
                setOpen("");
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** GNOME's popover menu: a submenu slides in place over the main list, with a ‹ row back to it. */
function GnomeMenu({ menus, open, setOpen, highlight, choose, p, strings, pending }: DeskProps) {
  const s = useStrings("app-menu-bar", strings);
  const dir = useDirection();
  const keys = useRovingKeys<HTMLDivElement>({ items: ROWS, orientation: "vertical", typeahead: true });
  const current = menus.find((menu) => menu.key === open);
  const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  const goBack = () => {
    if (!current) return;
    pending.current = { focus: "entry", key: current.key };
    setOpen("");
  };
  return (
    <div
      ref={keys.ref}
      role="menu"
      aria-label={current ? current.label : s("applicationMenu")}
      data-slot="app-menu-bar-panel"
      onKeyDown={(e) => {
        if (keys.onKeyDown(e)) return;
        if (current && (e.key === "Escape" || e.key === back)) {
          e.preventDefault();
          e.stopPropagation();
          goBack();
        } else if (!current && e.key === forward) {
          const key = (e.target as HTMLElement).closest<HTMLElement>(ROW)?.dataset.afMenu;
          if (!key) return;
          e.preventDefault();
          pending.current = { focus: "first" };
          setOpen(key);
        }
      }}
      style={{ maxHeight: "80vh" }}
      className={p["app-menu-bar-panel"]}
    >
      {current ? (
        <div key={current.key} data-slot="app-menu-bar-slide" className={p["app-menu-bar-slide"]}>
          <MenuRow p={p} label={s("backToMain")} tab onPress={() => goBack()}>
            <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-back-icon", className: p["app-menu-bar-back-icon"] } }}>
              <Icon name={dir === "rtl" ? "chevron-right" : "chevron-left"} />
            </PartClasses.Provider>
            <span data-slot="app-menu-bar-back-label" className={p["app-menu-bar-back-label"]}>{current.label}</span>
          </MenuRow>
          <div role="separator" data-slot="app-menu-bar-separator" className={p["app-menu-bar-separator"]} />
          <Entries desk="linux" items={current.items ?? []} highlight={highlight} onChoose={choose} p={p} />
        </div>
      ) : (
        menus.slice(1).map((menu, i) => (
          <MenuEntry
            key={menu.key}
            p={p}
            menuKey={menu.key}
            title={menu.label}
            open={false}
            tab={i === 0}
            onPress={(byKeyboard) => {
              if (byKeyboard) pending.current = { focus: "first" };
              setOpen(menu.key);
            }}
          />
        ))
      )}
    </div>
  );
}

/* ---------- web: the ⋯ menu, holding only what a tab can do ---------- */

function WebRow({ item, lit, tab, onPress, p }: { item: AppMenuBarWebItem; lit: boolean; tab: boolean; onPress: () => void; p: Classes }) {
  const forced = useForcedState();
  const dir = useDirection();
  const { shortcutOs } = usePlatform();
  // The browser owns some desktop shortcuts: a web entry may say what it draws instead.
  const keys = item.webShortcut ?? item.shortcut;
  return (
    <button
      type="button"
      data-slot="app-menu-bar-web-item"
      data-lit={lit ? "" : undefined}
      data-af-force={forced ? FORCE[forced] : undefined}
      role="menuitem"
      tabIndex={tab ? 0 : -1}
      aria-label={item.label}
      aria-keyshortcuts={keys ? ariaShortcut(keys, shortcutOs) : undefined}
      aria-disabled={item.disabled || undefined}
      data-disabled={item.disabled ? "" : undefined}
      onClick={() => !item.disabled && onPress()}
      className={p["app-menu-bar-web-item"]}
    >
      <PartClasses.Provider value={{ kbd: { slot: "app-menu-bar-row-shortcut", className: p["app-menu-bar-row-shortcut"] } }}>
        {item.icon ? (
          <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-web-icon", className: p["app-menu-bar-web-icon"] } }}>
            <Icon name={item.icon} />
          </PartClasses.Provider>
        ) : null}
        <span data-slot="app-menu-bar-row-label" className={cn(p["app-menu-bar-row-label"], dir === "rtl" && "text-right")}>{item.label}</span>
        {keys ? <Kbd keys={keys} variant="bare" /> : null}
        {item.trailingIcon ? (
          <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-web-trailing", className: p["app-menu-bar-web-trailing"] } }}>
            <Icon name={item.trailingIcon} />
          </PartClasses.Provider>
        ) : null}
      </PartClasses.Provider>
    </button>
  );
}

function Segment({ label, icon, checked, onPress, p }: { label: string; icon: IconName; checked: boolean; onPress: () => void; p: Classes }) {
  const forced = useForcedState();
  return (
    <button
      type="button"
      data-slot="app-menu-bar-segment"
      data-af-force={forced ? FORCE[forced] : undefined}
      role="radio"
      // The group is one tab stop: the checked option. The arrows move between the options and check the one they reach.
      tabIndex={checked ? 0 : -1}
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={() => onPress()}
      className={p["app-menu-bar-segment"]}
    >
      <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-segment-icon", className: p["app-menu-bar-segment-icon"] } }}>
        <Icon name={icon} />
      </PartClasses.Provider>
    </button>
  );
}

/** The arrows between the Theme options, wrapping (APG radio group): the arrow checks the option it reaches. Tab leaves the row. */
function themeKeys(e: KeyboardEvent, values: AppMenuBarColorScheme[], scheme: AppMenuBarColorScheme, set: (next: AppMenuBarColorScheme) => void, dir: "ltr" | "rtl") {
  const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  const at = values.indexOf(scheme);
  let to = -1;
  if (e.key === forward || e.key === "ArrowDown") to = at + 1;
  else if (e.key === back || e.key === "ArrowUp") to = at - 1;
  else if (e.key === "Home") to = 0;
  else if (e.key === "End") to = values.length - 1;
  if (to < 0) return;
  e.preventDefault();
  e.stopPropagation();
  const index = (to + values.length) % values.length;
  set(values[index]!);
  // The option it reached takes focus now, and the tab stop once it renders as the checked one.
  e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus();
}

function WebMenu({
  workspace,
  host,
  identity,
  items,
  highlight,
  scheme,
  setScheme,
  choose,
  p,
  strings,
}: {
  workspace: string;
  host: string;
  identity: AvatarIdentity;
  items: AppMenuBarWebItem[];
  highlight: string;
  scheme: AppMenuBarColorScheme;
  setScheme: (next: AppMenuBarColorScheme) => void;
  choose: (item: AppMenuBarWebItem) => void;
  p: Classes;
  strings?: Partial<KitStrings["app-menu-bar"]>;
}) {
  const s = useStrings("app-menu-bar", strings);
  const dir = useDirection();
  // Up and Down go through the rows; the Theme row is one stop in that order (its checked option), and Left and Right inside it change the theme.
  const keys = useRovingKeys<HTMLDivElement>({ items: `${ROWS}, [role="radio"][aria-checked="true"]`, orientation: "vertical", typeahead: true });
  const named = workspace ? s("workspaceMenu", { name: workspace }) : s("menu");
  const schemes: { value: AppMenuBarColorScheme; label: string; icon: IconName }[] = [
    { value: "light", label: s("light"), icon: "sun" },
    { value: "dark", label: s("dark"), icon: "moon" },
    { value: "system", label: s("system"), icon: "monitor" },
  ];
  // The menu's tab stop: its first row, unless a Theme row comes first (then its checked option is it).
  const firstRow = items.findIndex((item) => item.type !== "separator" && item.type !== "scheme" && !!item.label);
  return (
    <div data-slot="app-menu-bar-web" className={p["app-menu-bar-web"]}>
      <MenuButton icon="ellipsis" label={named} open onPress={() => {}} />
      <div ref={keys.ref} role="menu" aria-label={named} data-slot="app-menu-bar-web-menu" onKeyDown={(e) => void keys.onKeyDown(e)} style={{ maxHeight: "80vh" }} className={p["app-menu-bar-web-menu"]}>
        {workspace ? (
          <>
            <div data-slot="app-menu-bar-header" className={p["app-menu-bar-header"]}>
              <Avatar name={workspace} shape="square" identity={identity} size="md" />
              <div data-slot="app-menu-bar-header-text" className={p["app-menu-bar-header-text"]}>
                <span data-slot="app-menu-bar-workspace-name" className={p["app-menu-bar-workspace-name"]}>{workspace}</span>
                <span data-slot="app-menu-bar-host" className={p["app-menu-bar-host"]}>{host}</span>
              </div>
            </div>
            <div data-slot="app-menu-bar-separator" className={p["app-menu-bar-separator"]} />
          </>
        ) : null}
        {items.map((item, i) =>
          item.type === "separator" ? (
            <div key={i} role="separator" data-slot="app-menu-bar-separator" className={p["app-menu-bar-separator"]} />
          ) : item.type === "scheme" ? (
            <div key={i} role="group" aria-label={s("theme")} data-slot="app-menu-bar-theme-row" className={p["app-menu-bar-theme-row"]}>
              <PartClasses.Provider value={{ icon: { slot: "app-menu-bar-web-icon", className: p["app-menu-bar-web-icon"] } }}>
                <Icon name="sun-moon" />
              </PartClasses.Provider>
              <span data-slot="app-menu-bar-row-label" className={cn(p["app-menu-bar-row-label"], dir === "rtl" && "text-right")}>{s("theme")}</span>
              <div role="radiogroup" aria-label={s("theme")} data-slot="app-menu-bar-theme-track" onKeyDown={(e) => themeKeys(e, schemes.map((o) => o.value), scheme, setScheme, dir)} className={p["app-menu-bar-theme-track"]}>
                {schemes.map((o) => (
                  <Segment key={o.value} label={o.label} icon={o.icon} checked={scheme === o.value} onPress={() => setScheme(o.value)} p={p} />
                ))}
              </div>
            </div>
          ) : item.label ? (
            <WebRow key={i} item={item} lit={(item.key ?? item.label) === highlight} tab={i === firstRow} onPress={() => choose(item)} p={p} />
          ) : null,
        )}
      </div>
    </div>
  );
}

/** Every part's classes: the kit's, its desk's and the macOS material's, then the product's `classNames`; and the few parts that are drawn more than one way. */
function partClasses(c: Record<AppMenuBarSlot, string>, desk: Desk | "web", isGlass: boolean, classNames: AppMenuBarProps["classNames"]): Classes {
  const own = appMenuBarOs[desk] as Partial<Record<AppMenuBarSlot, string>>;
  const material = (isGlass ? appMenuBarGlass : appMenuBarVibrancy) as Partial<Record<AppMenuBarSlot, string>>;
  const make = (slot: AppMenuBarSlot, ...extra: string[]) => cn(c[slot], own[slot], material[slot], ...extra, classNames?.[slot]);
  const bySlot = Object.fromEntries((Object.keys(c) as AppMenuBarSlot[]).map((slot) => [slot, make(slot)])) as Record<AppMenuBarSlot, string>;
  return {
    ...bySlot,
    tickOff: make("app-menu-bar-entry-icon", "opacity-0"),
    tickOn: make("app-menu-bar-entry-icon", "opacity-100"),
    chevron: make("app-menu-bar-entry-icon", "opacity-secondary"),
    apple: make("app-menu-bar-sys-icon", "ms-1 me-2"),
  };
}

export function AppMenuBar({
  menus = [],
  openMenu,
  highlight = "",
  workspace = "",
  host = "",
  workspaceIdentity = "ink",
  webItems = [],
  colorScheme,
  clock = "",
  onSelect,
  onOpenMenuChange,
  onColorSchemeChange,
  className,
  classNames,
  strings,
  ref: givenRef,
  ...rest
}: AppMenuBarProps) {
  const s = useStrings("app-menu-bar", strings);
  const { platform, os, glass: isGlass } = usePlatform();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pending = useRef<Focus | null>(null);
  const [open = "", setOpen] = useControllable(openMenu, onOpenMenuChange);
  const [scheme = "system", setScheme] = useControllable(colorScheme, onColorSchemeChange);
  // Choosing an entry closes the menu, as the system's own menus do.
  const choose = (item: AppMenuBarItem) => {
    onSelect?.(item);
    setOpen("");
  };
  const c = appMenuBar();
  const desk = platform === "web" ? "web" : os === "mac" ? "mac" : os === "linux" ? "linux" : "windows";
  const p = partClasses(c, desk, isGlass, classNames);
  const props: DeskProps = { menus, open, setOpen, highlight, choose, p, strings, pending };
  // A key opened or closed a menu: focus goes into it, or back to the entry that opened it, once it has rendered.
  useEffect(() => {
    const want = pending.current;
    if (!want) return;
    pending.current = null;
    const root = rootRef.current;
    if (!root) return;
    if (want.focus === "entry") byMenuKey(root, "button[data-af-menu]", want.key)?.focus();
    else focusRows(root, open, want.focus);
  }, [open]);
  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        if (typeof givenRef === "function") givenRef(el);
        else if (givenRef) (givenRef as { current: HTMLDivElement | null }).current = el;
      }}
      data-slot="app-menu-bar"
      {...rest}
      className={cn(p["app-menu-bar"], className)}
    >
      {platform === "web" ? (
        <WebMenu workspace={workspace} host={host} identity={workspaceIdentity} items={webItems} highlight={highlight} scheme={scheme} setScheme={setScheme} choose={(item) => onSelect?.(item)} p={p} strings={strings} />
      ) : os === "mac" ? (
        <MacBar {...props} clock={clock} />
      ) : (
        <div data-slot="app-menu-bar-desk" className={p["app-menu-bar-desk"]}>
          <div data-slot="app-menu-bar-strip" className={p["app-menu-bar-strip"]}>
            <MenuButton icon="menu" label={s("applicationMenu")} shape={os === "linux" ? "circle" : "square"} open onPress={() => {}} />
          </div>
          {os === "linux" ? <GnomeMenu {...props} /> : <WindowsMenu {...props} />}
        </div>
      )}
    </div>
  );
}
